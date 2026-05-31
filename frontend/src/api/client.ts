const API_BASE_URL = "http://localhost:8000";

export type Scenario = "family" | "friends";

export interface PlanRequest {
  scenario: Scenario;
  message: string;
}

export interface PlanStop {
  address: string;
  avg_price?: number;
  distance_km: number;
  duration_minutes?: number;
  kind: "activity" | "restaurant";
  name: string;
  queue_minutes?: number;
  tags: string[];
  time: string;
  why_recommended: string;
}

export interface TripPlan {
  home_area: string;
  notes: string[];
  plan_id: string;
  scenario: Scenario;
  stops: PlanStop[];
  time_window: string;
  title: string;
}

export interface PlanResponse {
  intent: Record<string, unknown>;
  trace: string[];
  plan: TripPlan;
}

export interface ExecuteRequest {
  plan_id: string;
  plan: TripPlan;
}

export interface ExecuteAction {
  action_type: "message_notification" | "restaurant_booking" | "ticket_purchase";
  confirmation_no: string;
  content?: string;
  detail: string;
  status: "success";
  target: string;
}

export interface ExecuteResponse {
  actions: ExecuteAction[];
  status: "success";
  summary: {
    activity: string;
    completed_action_count: number;
    message: string;
    notification_target: string;
    plan_id: string;
    restaurant: string;
    title: string;
  };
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
    throw new Error(`请求失败（${response.status}）`);
  }

  return response.json() as Promise<T>;
}

export function createPlan(payload: PlanRequest) {
  return request<PlanResponse>("/api/plan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function executePlan(payload: ExecuteRequest) {
  return request<ExecuteResponse>("/api/execute", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
