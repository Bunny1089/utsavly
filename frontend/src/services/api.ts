import type {
  Event,
  BudgetOverview,
  BudgetItem,
  Task,
  Vendor,
  VendorAiGuidance,
  Idea,
  HealthScore,
  CopilotResponse
} from "../types";

const rawBase = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:5000";
export const API_BASE = rawBase.replace(/\/+$/, "").endsWith("/api")
  ? rawBase.replace(/\/+$/, "")
  : `${rawBase.replace(/\/+$/, "")}/api`;

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    if (data?.error && typeof data.error === "object" && typeof data.error.message === "string") {
      return data.error.message;
    }
    if (typeof data?.message === "string") return data.message;
    if (typeof data?.error === "string") return data.error;
    return fallback;
  } catch {
    return fallback;
  }
}

export const api = {
  // Events
  async getEvents(): Promise<Event[]> {
    const res = await fetch(`${API_BASE}/events`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to fetch events"));
    const payload = await res.json();
    return Array.isArray(payload) ? payload : payload.data || [];
  },

  async getEvent(id: string): Promise<Event> {
    const res = await fetch(`${API_BASE}/events/${id}`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to fetch event"));
    return res.json();
  },

  async createEvent(event: Omit<Event, "id">): Promise<Event> {
    const res = await fetch(`${API_BASE}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to create event"));
    return res.json();
  },

  async updateEvent(id: string, patch: Partial<Omit<Event, "id">>): Promise<Event> {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to update event"));
    return res.json();
  },

  async deleteEvent(id: string): Promise<{ message: string; id: string }> {
    const res = await fetch(`${API_BASE}/events/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to delete event"));
    return res.json();
  },

  // Budget
  async getBudget(eventId: string): Promise<BudgetOverview> {
    const res = await fetch(`${API_BASE}/events/${eventId}/budget`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to fetch budget"));
    return res.json();
  },

  async createBudgetItem(
    eventId: string,
    item: { category: string; planned: number; actual?: number; notes?: string }
  ): Promise<BudgetItem> {
    const res = await fetch(`${API_BASE}/events/${eventId}/budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to create budget item"));
    return res.json();
  },

  async generateBudget(eventId: string): Promise<BudgetOverview> {
    const res = await fetch(`${API_BASE}/events/${eventId}/budget/generate`, {
      method: "POST"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to generate budget"));
    return res.json();
  },

  async updateBudgetItem(itemId: string, patch: Partial<BudgetItem>): Promise<BudgetItem> {
    const res = await fetch(`${API_BASE}/budget/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to update budget item"));
    return res.json();
  },

  async deleteBudgetItem(itemId: string): Promise<{ message: string; id: string }> {
    const res = await fetch(`${API_BASE}/budget/${itemId}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to delete budget item"));
    return res.json();
  },

  // Tasks / Timeline
  async getTasks(eventId: string): Promise<Task[]> {
    const res = await fetch(`${API_BASE}/events/${eventId}/tasks`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to fetch tasks"));
    return res.json();
  },

  async createTask(
    eventId: string,
    task: Omit<Task, "id" | "event_id">
  ): Promise<Task> {
    const res = await fetch(`${API_BASE}/events/${eventId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to create task"));
    return res.json();
  },

  async generateTimeline(eventId: string): Promise<{ event_id: string; tasks: Task[] }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/timeline/generate`, {
      method: "POST"
    });
    if (!res.ok) throw new Error("Timeline AI generation is not yet migrated to the Express API");
    return res.json();
  },

  async updateTask(taskId: string, patch: Partial<Task>): Promise<Task> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to update task"));
    return res.json();
  },

  async deleteTask(taskId: string): Promise<{ message: string; id: string }> {
    const res = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to delete task"));
    return res.json();
  },

  async rescheduleTimeline(eventId: string, newDate: string): Promise<Task[]> {
    const res = await fetch(`${API_BASE}/events/${eventId}/timeline/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_date: newDate })
    });
    if (!res.ok) throw new Error("Timeline module is not yet migrated to the Express API");
    return res.json();
  },

  async getVendors(eventId: string): Promise<Vendor[]> {
    const res = await fetch(`${API_BASE}/events/${eventId}/vendors`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Vendors module is coming soon"));
    return res.json();
  },

  async createVendor(eventId: string, vendor: Omit<Vendor, "id" | "event_id">): Promise<Vendor> {
    const res = await fetch(`${API_BASE}/events/${eventId}/vendors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendor)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Vendors module is coming soon"));
    return res.json();
  },

  async updateVendor(vendorId: string, patch: Partial<Vendor>): Promise<Vendor> {
    const res = await fetch(`${API_BASE}/vendors/${vendorId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Vendors module is coming soon"));
    return res.json();
  },

  async getVendorAiGuidance(vendorId: string): Promise<VendorAiGuidance> {
    const res = await fetch(`${API_BASE}/vendors/${vendorId}/ai-questions`, {
      method: "POST"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Vendor AI guidance is coming soon"));
    return res.json();
  },

  async getIdeas(eventId: string): Promise<Idea[]> {
    const res = await fetch(`${API_BASE}/events/${eventId}/ideas`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Ideas module is coming soon"));
    return res.json();
  },

  async generateIdeas(eventId: string): Promise<{ event_id: string; ideas: Idea[] }> {
    const res = await fetch(`${API_BASE}/events/${eventId}/ideas/generate`, {
      method: "POST"
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Ideas module is coming soon"));
    return res.json();
  },

  async toggleIdeaSaved(ideaId: string, saved: boolean): Promise<Idea> {
    const res = await fetch(`${API_BASE}/ideas/${ideaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ saved })
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Ideas module is coming soon"));
    return res.json();
  },

  async getHealth(eventId: string): Promise<HealthScore> {
    const res = await fetch(`${API_BASE}/events/${eventId}/health`);
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Health Score module is coming soon"));
    return res.json();
  },

  async sendCopilotMessage(eventId: string, message: string): Promise<CopilotResponse> {
    const res = await fetch(`${API_BASE}/events/${eventId}/copilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "Planner Copilot is coming soon"));
    return res.json();
  }
};
