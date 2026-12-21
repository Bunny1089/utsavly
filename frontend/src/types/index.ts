export const APP_NAME = "Utsavly";

export type EventType = "wedding" | "birthday" | "community";
export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type VendorStatus = "researching" | "contacted" | "negotiating" | "booked" | "rejected";
export type IdeaKind = "decor" | "menu" | "entertainment" | "invites" | "gifts";
export type IdeaEffort = "low" | "medium" | "high";

export interface Event {
  id: string;
  type: EventType;
  title: string;
  date: string;
  city: string;
  guest_count: number;
  total_budget: number;
  theme?: string;
  culture?: string;
  priorities: string[];
  created_at?: string;
}

export interface BudgetItem {
  id: string;
  event_id: string;
  category: string;
  planned: number;
  actual: number;
  notes?: string;
  percentage?: number;
}

export interface BudgetOverview {
  event_id: string;
  total_budget: number;
  planned_total: number;
  actual_total: number;
  contingency_amount: number;
  contingency_percentage: number;
  is_overspend: boolean;
  items: BudgetItem[];
}

export interface Task {
  id: string;
  event_id: string;
  title: string;
  description?: string;
  due_date: string;
  category: string;
  status: TaskStatus;
  priority: TaskPriority;
}

export interface Vendor {
  id: string;
  event_id: string;
  category: string;
  name: string;
  contact?: string;
  quote: number;
  advance_paid: number;
  status: VendorStatus;
  notes?: string;
}

export interface VendorAiGuidance {
  vendor_id: string;
  category: string;
  questions_to_ask: string[];
  red_flags: string[];
}

export interface Idea {
  id: string;
  event_id: string;
  kind: IdeaKind;
  title: string;
  description: string;
  est_cost: number;
  effort: IdeaEffort;
  saved: boolean;
}

export interface HealthAlert {
  type: "info" | "warning" | "danger" | "success";
  message: string;
}

export interface HealthScore {
  score: number;
  rating: string;
  days_left: number;
  alerts: HealthAlert[];
  metrics: {
    budget_spent_pct: number;
    tasks_completed_pct: number;
    overdue_tasks_count: number;
    booked_vendors_count: number;
    total_vendors_count: number;
  };
}

export interface CopilotAction {
  tool: string;
  details: Record<string, unknown>;
}

export interface CopilotResponse {
  reply: string;
  actions_taken: CopilotAction[];
}
