#!/usr/bin/env python3
"""Start MongoDB, the Express backend, and the Vite frontend for MARGIN."""

from __future__ import annotations

import glob
import json
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
SERVER_DIR = ROOT_DIR / "server"
CLIENT_DIR = ROOT_DIR / "client"
LOGS_DIR = ROOT_DIR / "logs"
STATE_FILE = ROOT_DIR / ".margin_processes.json"
MONGO_DATA_DIR = ROOT_DIR / ".mongodb_data"

BACKEND_PORT = 5000
FRONTEND_PORT = 3000
MONGO_HOST = "127.0.0.1"
MONGO_PORT = 27017


def detached_process_options() -> dict:
    """Start services without visible console windows on Windows."""
    if os.name != "nt":
        return {"start_new_session": True}

    startupinfo = subprocess.STARTUPINFO()
    startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
    startupinfo.wShowWindow = subprocess.SW_HIDE
    return {
        "creationflags": subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.CREATE_NO_WINDOW,
        "startupinfo": startupinfo,
    }


def is_port_open(port: int, host: str | None = None, timeout: float = 0.5) -> bool:
    """Check IPv4 and IPv6 loopback so Vite's ::1 listener is detected."""
    hosts = [host] if host else ["127.0.0.1", "::1"]
    for candidate in hosts:
        try:
            with socket.create_connection((candidate, port), timeout=timeout):
                return True
        except OSError:
            continue
    return False


def wait_for_port(port: int, host: str | None = None, timeout: float = 15.0) -> bool:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if is_port_open(port, host):
            return True
        time.sleep(0.3)
    return False


def wait_for_http(url: str, timeout: float = 20.0) -> tuple[bool, dict | None]:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as resp:
                if 200 <= resp.status < 400:
                    body = resp.read().decode("utf-8", errors="ignore")
                    try:
                        return True, json.loads(body)
                    except json.JSONDecodeError:
                        return True, None
        except (urllib.error.URLError, TimeoutError, OSError):
            pass
        time.sleep(0.4)
    return False, None


def find_npm() -> str:
    candidates = ["npm.cmd", "npm"] if os.name == "nt" else ["npm"]
    for candidate in candidates:
        found = shutil.which(candidate)
        if found:
            return found
    raise FileNotFoundError("npm was not found in PATH. Please install Node.js and npm.")


def find_mongod() -> str | None:
    found = shutil.which("mongod")
    if found:
        return found
    if os.name == "nt":
        patterns = [
            r"C:\Program Files\MongoDB\Server\*\bin\mongod.exe",
            r"C:\Program Files (x86)\MongoDB\Server\*\bin\mongod.exe",
        ]
        for pattern in patterns:
            matches = sorted(glob.glob(pattern), reverse=True)
            if matches:
                return matches[0]
    return None


def start_windows_mongo_service() -> tuple[bool, str]:
    """Attempt to start the MongoDB Windows service."""
    result = subprocess.run(
        ["powershell", "-NoProfile", "-Command", "Start-Service -Name MongoDB"],
        capture_output=True,
        text=True,
    )
    if result.returncode == 0:
        return True, "Started Windows service 'MongoDB'"
    err = (result.stderr or result.stdout).strip()
    return False, err or "Unable to start Windows service 'MongoDB'"


def ensure_mongodb() -> dict:
    if is_port_open(MONGO_PORT, MONGO_HOST):
        print(f"[MongoDB] Already running on {MONGO_HOST}:{MONGO_PORT}")
        return {"port": MONGO_PORT, "managed": False, "already_running": True}

    if os.name == "nt":
        ok, msg = start_windows_mongo_service()
        if ok and wait_for_port(MONGO_PORT, MONGO_HOST, timeout=12.0):
            print(f"[MongoDB] {msg} (listening on {MONGO_HOST}:{MONGO_PORT})")
            return {
                "port": MONGO_PORT,
                "managed": True,
                "service": "MongoDB",
                "already_running": False,
            }
        print(f"[MongoDB] Windows service start skipped ({msg}); trying mongod binary...")

    mongod_bin = find_mongod()
    if not mongod_bin:
        print(
            "[MongoDB] Warning: 'mongod' executable not found and service is not running.\n"
            "          Backend will fall back to in-memory mode if CONNECT_DB=true fails."
        )
        return {"port": MONGO_PORT, "managed": False, "already_running": False}

    MONGO_DATA_DIR.mkdir(parents=True, exist_ok=True)
    LOGS_DIR.mkdir(parents=True, exist_ok=True)
    mongo_log = open(LOGS_DIR / "mongodb.log", "a", encoding="utf-8")

    proc = subprocess.Popen(
        [
            mongod_bin,
            "--dbpath",
            str(MONGO_DATA_DIR),
            "--port",
            str(MONGO_PORT),
            "--bind_ip",
            MONGO_HOST,
        ],
        cwd=str(ROOT_DIR),
        stdout=mongo_log,
        stderr=subprocess.STDOUT,
        **detached_process_options(),
    )

    if wait_for_port(MONGO_PORT, MONGO_HOST, timeout=15.0):
        print(f"[MongoDB] Started mongod (PID {proc.pid}) on {MONGO_HOST}:{MONGO_PORT}")
    else:
        print(f"[MongoDB] Warning: mongod (PID {proc.pid}) did not open port {MONGO_PORT} in time.")

    return {
        "pid": proc.pid,
        "port": MONGO_PORT,
        "managed": True,
        "already_running": False,
    }


def start_node_service(
    name: str,
    cwd: Path,
    npm_cmd: str,
    script: str,
    log_name: str,
    port: int,
) -> dict:
    if is_port_open(port):
        print(f"[{name}] Already listening on http://localhost:{port}")
        return {"port": port, "managed": False, "already_running": True}

    LOGS_DIR.mkdir(parents=True, exist_ok=True)
    log_file = open(LOGS_DIR / log_name, "a", encoding="utf-8")

    proc = subprocess.Popen(
        [npm_cmd, "run", script],
        cwd=str(cwd),
        stdout=log_file,
        stderr=subprocess.STDOUT,
        **detached_process_options(),
    )
    print(f"[{name}] Starting (PID {proc.pid}) -> logs/{log_name}")
    return {
        "pid": proc.pid,
        "port": port,
        "managed": True,
        "already_running": False,
    }


def main() -> int:
    try:
        npm_cmd = find_npm()
    except FileNotFoundError as exc:
        print(f"[Error] {exc}")
        return 1

    print("=== Starting MARGIN Workspace ===")

    mongo_info = ensure_mongodb()
    backend_info = start_node_service(
        name="Backend",
        cwd=SERVER_DIR,
        npm_cmd=npm_cmd,
        script="dev",
        log_name="backend.log",
        port=BACKEND_PORT,
    )
    frontend_info = start_node_service(
        name="Frontend",
        cwd=CLIENT_DIR,
        npm_cmd=npm_cmd,
        script="dev",
        log_name="frontend.log",
        port=FRONTEND_PORT,
    )

    state = {
        "mongodb": mongo_info,
        "backend": backend_info,
        "frontend": frontend_info,
        "started_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    }
    STATE_FILE.write_text(json.dumps(state, indent=2), encoding="utf-8")

    backend_ok, health = wait_for_http(f"http://localhost:{BACKEND_PORT}/api/health", timeout=20.0)
    if backend_ok:
        mode = health.get("mode", "unknown") if isinstance(health, dict) else "online"
        print(f"[Backend] Ready on http://localhost:{BACKEND_PORT} ({mode})")
    else:
        print(f"[Backend] Warning: health check timed out. Check logs/backend.log")

    frontend_ok, _ = wait_for_http(f"http://localhost:{FRONTEND_PORT}", timeout=20.0)
    if frontend_ok:
        print(f"[Frontend] Ready on http://localhost:{FRONTEND_PORT}")
    else:
        print(f"[Frontend] Warning: dev server timed out. Check logs/frontend.log")

    print("\nMARGIN is running:")
    print(f"  Frontend: http://localhost:{FRONTEND_PORT}")
    print(f"  Backend:  http://localhost:{BACKEND_PORT}/api/health")
    print(f"  MongoDB:  mongodb://{MONGO_HOST}:{MONGO_PORT}")
    print("Run `python stop.py` (or `npm stop`) to shut everything down.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
