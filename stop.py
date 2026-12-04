#!/usr/bin/env python3
"""Stop the MARGIN Vite frontend, Express backend, and managed MongoDB process/service."""

from __future__ import annotations

import argparse
import json
import os
import signal
import socket
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
STATE_FILE = ROOT_DIR / ".margin_processes.json"

DEFAULT_PORTS = {
    "frontend": 3000,
    "backend": 5000,
}


def is_port_open(port: int, host: str | None = None, timeout: float = 0.4) -> bool:
    """Check IPv4 and IPv6 loopback so Vite's ::1 listener is detected."""
    hosts = [host] if host else ["127.0.0.1", "::1"]
    for candidate in hosts:
        try:
            with socket.create_connection((candidate, port), timeout=timeout):
                return True
        except OSError:
            continue
    return False


def kill_pid(pid: int) -> tuple[bool, str]:
    if pid <= 0:
        return False, "invalid PID"

    if os.name == "nt":
        res = subprocess.run(
            ["taskkill", "/PID", str(pid), "/T", "/F"],
            capture_output=True,
            text=True,
        )
        if res.returncode == 0:
            return True, f"terminated PID {pid}"
        err = (res.stderr or res.stdout).strip()
        if "not found" in err.lower():
            return False, f"PID {pid} already stopped"
        return False, err or f"failed to stop PID {pid}"

    try:
        os.killpg(os.getpgid(pid), signal.SIGTERM)
        return True, f"sent SIGTERM to process group of PID {pid}"
    except ProcessLookupError:
        return False, f"PID {pid} already stopped"
    except PermissionError as exc:
        return False, str(exc)


def find_pids_on_port(port: int) -> list[int]:
    if os.name == "nt":
        res = subprocess.run(
            [
                "powershell",
                "-NoProfile",
                "-Command",
                f"(Get-NetTCPConnection -LocalPort {port} -State Listen -ErrorAction SilentlyContinue).OwningProcess",
            ],
            capture_output=True,
            text=True,
        )
        pids = []
        for line in res.stdout.splitlines():
            line = line.strip()
            if line.isdigit():
                pids.append(int(line))
        return sorted(set(pids))

    res = subprocess.run(
        ["lsof", "-ti", f"tcp:{port}"],
        capture_output=True,
        text=True,
    )
    return sorted({int(line.strip()) for line in res.stdout.splitlines() if line.strip().isdigit()})


def stop_service_entry(name: str, entry: dict | None, fallback_port: int | None) -> None:
    stopped_any = False

    if entry and isinstance(entry.get("pid"), int):
        ok, msg = kill_pid(entry["pid"])
        print(f"[{name}] {msg}")
        stopped_any = ok

    port = entry.get("port") if isinstance(entry, dict) else fallback_port
    if isinstance(port, int):
        # Query listeners directly; ports may be bound only on ::1 (Vite).
        pids = find_pids_on_port(port)
        for pid in pids:
            ok, msg = kill_pid(pid)
            print(f"[{name}] Port {port} cleanup: {msg}")
            stopped_any = stopped_any or ok
        if not stopped_any and not pids:
            print(f"[{name}] Not running")
    elif not stopped_any:
        print(f"[{name}] Not running")


def stop_windows_mongo_service(service_name: str = "MongoDB") -> None:
    res = subprocess.run(
        ["powershell", "-NoProfile", "-Command", f"Stop-Service -Name '{service_name}' -ErrorAction Stop"],
        capture_output=True,
        text=True,
    )
    if res.returncode == 0:
        print(f"[MongoDB] Stopped Windows service '{service_name}'")
    else:
        err = (res.stderr or res.stdout).strip()
        print(
            f"[MongoDB] Could not stop Windows service '{service_name}' "
            f"(may require Administrator privileges): {err}"
        )


def stop_mongodb(mongo_entry: dict | None, stop_all: bool) -> None:
    if mongo_entry:
        if isinstance(mongo_entry.get("pid"), int):
            ok, msg = kill_pid(mongo_entry["pid"])
            print(f"[MongoDB] {msg}")
            return

        if mongo_entry.get("service"):
            stop_windows_mongo_service(str(mongo_entry["service"]))
            return

        if mongo_entry.get("already_running") and not stop_all:
            print(
                "[MongoDB] Was already running prior to start.py — leaving external service active "
                "(pass --all to attempt stopping it)."
            )
            return

    if stop_all:
        if os.name == "nt":
            stop_windows_mongo_service("MongoDB")
        for pid in find_pids_on_port(27017):
            ok, msg = kill_pid(pid)
            print(f"[MongoDB] Port 27017 cleanup: {msg}")
    else:
        print("[MongoDB] No managed MongoDB process recorded.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Stop MARGIN services.")
    parser.add_argument(
        "--all",
        action="store_true",
        help="Also attempt to stop an externally running MongoDB service/process on port 27017.",
    )
    args = parser.parse_args()

    state: dict = {}
    if STATE_FILE.exists():
        try:
            state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            state = {}

    print("=== Stopping MARGIN Workspace ===")
    stop_service_entry("Frontend", state.get("frontend"), DEFAULT_PORTS["frontend"])
    stop_service_entry("Backend", state.get("backend"), DEFAULT_PORTS["backend"])
    stop_mongodb(state.get("mongodb"), stop_all=args.all)

    if STATE_FILE.exists():
        STATE_FILE.unlink()
        print(f"[Cleanup] Removed {STATE_FILE.name}")

    print("MARGIN stopped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
