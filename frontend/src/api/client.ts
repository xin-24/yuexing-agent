const API_BASE_URL = "http://localhost:8000";

export type Scenario = "family" | "friends";

export interface PlanRequest {
  scenario: Scenario;
  message: string;
}

export interface ExecuteRequest {
  plan_id: string;
  plan: unknown;
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function createPlan(payload: PlanRequest) {
  return request("/api/plan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function executePlan(payload: ExecuteRequest) {
  return request("/api/execute", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
