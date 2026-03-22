const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function apiPostFormData<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export interface HealthStatus {
  database: "connected" | "disconnected";
  ai: "ready" | "failed";
}

export interface AnalysisResult {
  problem: string;
  confidence: number;
  steps: string[];
}

export interface DefectResult {
  defect_type: string;
  explanation: string;
}

export interface TroubleshootingStep {
  step_number: number;
  instruction: string;
}

export interface HistoryCase {
  id: string;
  problem: string;
  parameters: Record<string, string | number>;
  solution: string;
  date: string;
}
