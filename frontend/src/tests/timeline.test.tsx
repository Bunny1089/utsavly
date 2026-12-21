// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { TimelineView } from "../components/TimelineView";
import { api } from "../services/api";
import type { Event, Task } from "../types";

const sampleEvent: Event = {
  id: "65f000000000000000000001",
  type: "wedding",
  title: "Meera & Aarav Wedding",
  date: "2027-02-14",
  city: "Jaipur",
  guest_count: 250,
  total_budget: 1500000,
  priorities: []
};

const sampleTask: Task = {
  id: "65f000000000000000000020",
  event_id: sampleEvent.id,
  title: "Book Sangeet DJ",
  description: "Confirm sound setup",
  due_date: "2027-01-20",
  category: "Entertainment",
  status: "todo",
  priority: "high"
};

describe("TimelineView Tasks CRUD", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("creates a new milestone task via api.createTask", async () => {
    const createSpy = vi.spyOn(api, "createTask").mockResolvedValue({
      ...sampleTask,
      id: "65f000000000000000000021",
      title: "Finalize Mandap Florals"
    });
    const onRefresh = vi.fn().mockResolvedValue(undefined);

    render(<TimelineView event={sampleEvent} tasks={[sampleTask]} onRefresh={onRefresh} />);

    fireEvent.click(screen.getByRole("button", { name: /Add Milestone/i }));
    fireEvent.change(screen.getByPlaceholderText("e.g., Finalize mandap florals"), {
      target: { value: "Finalize Mandap Florals" }
    });
    fireEvent.click(screen.getByRole("button", { name: /Save Milestone/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        sampleEvent.id,
        expect.objectContaining({
          title: "Finalize Mandap Florals",
          status: "todo"
        })
      );
      expect(onRefresh).toHaveBeenCalled();
    });
  });

  it("advances task status and deletes task with confirmation", async () => {
    const updateSpy = vi.spyOn(api, "updateTask").mockResolvedValue({
      ...sampleTask,
      status: "in_progress"
    });
    const deleteSpy = vi.spyOn(api, "deleteTask").mockResolvedValue({
      message: "Deleted",
      id: sampleTask.id
    });
    const onRefresh = vi.fn().mockResolvedValue(undefined);

    render(<TimelineView event={sampleEvent} tasks={[sampleTask]} onRefresh={onRefresh} />);

    fireEvent.click(screen.getByRole("button", { name: /Advance/i }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(sampleTask.id, { status: "in_progress" });
    });

    fireEvent.click(screen.getByLabelText("Delete Book Sangeet DJ"));
    expect(deleteSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith(sampleTask.id);
    });
  });
});
