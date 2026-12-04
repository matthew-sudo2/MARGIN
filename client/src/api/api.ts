import type { Experiment, Note, Paper, Project, WorkspaceData } from "../data";
import { demoData, loadData as loadLocalData, saveData as saveLocalData } from "../data";

const API_BASE = "/api";
const AUTH_TOKEN_KEY = "margin-auth-token";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

export async function apiLogin(
  email: string,
  password: string,
): Promise<{ token: string; user: AuthUser }> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("Unable to reach the server. Make sure the backend is running.");
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Unable to sign in. Please try again.");
  }

  setAuthToken(payload.token);
  return payload as { token: string; user: AuthUser };
}

export async function apiRegister(
  name: string,
  email: string,
  password: string,
): Promise<{ token: string; user: AuthUser }> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
  } catch {
    throw new Error("Unable to reach the server. Make sure the backend is running.");
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Unable to create your account. Please try again.");
  }

  setAuthToken(payload.token);
  return payload as { token: string; user: AuthUser };
}

export async function apiCurrentUser(): Promise<AuthUser | null> {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearAuthToken();
      return null;
    }
    const payload = await res.json();
    return (payload.user as AuthUser) ?? null;
  } catch {
    return null;
  }
}

export async function apiLogout(): Promise<void> {
  const token = getAuthToken();
  try {
    if (token) {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch {
    // Sign out locally even if the network request fails.
  } finally {
    clearAuthToken();
  }
}

// Check backend connectivity
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchWorkspaceData(): Promise<{ data: WorkspaceData; isBackendConnected: boolean }> {
  try {
    const [papersRes, notesRes, projectsRes, experimentsRes] = await Promise.all([
      fetch(`${API_BASE}/papers`),
      fetch(`${API_BASE}/notes`),
      fetch(`${API_BASE}/projects`),
      fetch(`${API_BASE}/experiments`),
    ]);

    if (papersRes.ok && notesRes.ok && projectsRes.ok && experimentsRes.ok) {
      const papers = await papersRes.json();
      const notes = await notesRes.json();
      const projects = await projectsRes.json();
      const experiments = await experimentsRes.json();

      const backendData: WorkspaceData = {
        papers: Array.isArray(papers) ? papers : [],
        notes: Array.isArray(notes) ? notes : [],
        projects: Array.isArray(projects) ? projects : [],
        experiments: Array.isArray(experiments) ? experiments : [],
      };

      // Also keep local storage cache updated
      saveLocalData(backendData);
      return { data: backendData, isBackendConnected: true };
    }
  } catch (err) {
    console.warn("Backend unavailable, using local client storage:", err);
  }

  return { data: loadLocalData(), isBackendConnected: false };
}

// Papers API
export async function apiCreatePaper(paper: Paper): Promise<Paper> {
  try {
    const res = await fetch(`${API_BASE}/papers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paper),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to create paper on backend, falling back to local:", err);
  }
  return paper;
}

export async function apiUpdatePaper(id: string, paper: Paper): Promise<Paper> {
  try {
    const res = await fetch(`${API_BASE}/papers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paper),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to update paper on backend, falling back to local:", err);
  }
  return paper;
}

export async function apiDeletePaper(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/papers/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.warn("Failed to delete paper on backend:", err);
    return false;
  }
}

// Notes API
export async function apiCreateNote(note: Note): Promise<Note> {
  try {
    const res = await fetch(`${API_BASE}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to create note on backend:", err);
  }
  return note;
}

export async function apiUpdateNote(id: string, note: Note): Promise<Note> {
  try {
    const res = await fetch(`${API_BASE}/notes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to update note on backend:", err);
  }
  return note;
}

export async function apiDeleteNote(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/notes/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.warn("Failed to delete note on backend:", err);
    return false;
  }
}

// Projects API
export async function apiCreateProject(project: Project): Promise<Project> {
  try {
    const res = await fetch(`${API_BASE}/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to create project on backend:", err);
  }
  return project;
}

export async function apiUpdateProject(id: string, project: Project): Promise<Project> {
  try {
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to update project on backend:", err);
  }
  return project;
}

export async function apiDeleteProject(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/projects/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.warn("Failed to delete project on backend:", err);
    return false;
  }
}

// Experiments API
export async function apiCreateExperiment(experiment: Experiment): Promise<Experiment> {
  try {
    const res = await fetch(`${API_BASE}/experiments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(experiment),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to create experiment on backend:", err);
  }
  return experiment;
}

export async function apiUpdateExperiment(id: string, experiment: Experiment): Promise<Experiment> {
  try {
    const res = await fetch(`${API_BASE}/experiments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(experiment),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn("Failed to update experiment on backend:", err);
  }
  return experiment;
}

export async function apiDeleteExperiment(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/experiments/${id}`, { method: "DELETE" });
    return res.ok;
  } catch (err) {
    console.warn("Failed to delete experiment on backend:", err);
    return false;
  }
}

// Reset API
export async function apiResetWorkspace(): Promise<WorkspaceData> {
  try {
    const res = await fetch(`${API_BASE}/reset`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      saveLocalData(data);
      return data;
    }
  } catch (err) {
    console.warn("Backend reset failed, using local reset:", err);
  }
  const reset = demoData();
  saveLocalData(reset);
  return reset;
}

export type ArxivPaper = {
  id: string;
  arxivId: string;
  title: string;
  authors: string;
  year: number;
  domain: string;
  abstract: string;
  venue: string;
  url: string;
  pdfUrl: string;
  published: string;
  primaryCategory: string;
  categories: string[];
  comment: string;
};

export type ArxivSearchResponse = {
  query: string;
  count: number;
  papers: ArxivPaper[];
};

export type ArxivImportResponse = {
  imported: number;
  skipped: number;
  skippedIds: string[];
  papers: Paper[];
};

export async function apiArxivSearch(params: {
  q?: string;
  maxResults?: number;
  sortBy?: "submittedDate" | "relevance";
}): Promise<ArxivSearchResponse> {
  const searchParams = new URLSearchParams();
  if (params.q?.trim()) searchParams.set("q", params.q.trim());
  if (params.maxResults) searchParams.set("maxResults", String(params.maxResults));
  if (params.sortBy) searchParams.set("sortBy", params.sortBy);

  const query = searchParams.toString();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/arxiv/search${query ? `?${query}` : ""}`);
  } catch {
    throw new Error("Unable to reach the server. Make sure the backend is running.");
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Unable to search arXiv right now.");
  }
  return payload as ArxivSearchResponse;
}

export async function apiArxivImport(papers: ArxivPaper[]): Promise<ArxivImportResponse> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/arxiv/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ papers }),
    });
  } catch {
    throw new Error("Unable to reach the server. Make sure the backend is running.");
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Unable to import arXiv papers.");
  }
  return payload as ArxivImportResponse;
}

