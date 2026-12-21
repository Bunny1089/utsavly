// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { WizardModal } from "../components/WizardModal";
import { BudgetView } from "../components/BudgetView";
import { Header } from "../components/Header";
import { api } from "../services/api";
import type { Event, BudgetOverview } from "../types";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => <div />,
  Cell: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />
}));

const sampleEvent: Event = {
  id: "65f000000000000000000001",
  type: "wedding",
  title: "Meera & Aarav Wedding",
  date: "2027-02-14",
  city: "Jaipur",
  guest_count: 250,
  total_budget: 1500000,
  theme: "Royal",
  culture: "Hindu",
  priorities: ["Venue"]
};

const sampleBudget: BudgetOverview = {
  event_id: sampleEvent.id,
  total_budget: 1500000,
  planned_total: 500000,
  actual_total: 100000,
  contingency_amount: 0,
  contingency_percentage: 0,
  is_overspend: false,
  items: [
    {
      id: "65f000000000000000000010",
      event_id: sampleEvent.id,
      category: "Venue & Catering",
      planned: 500000,
      actual: 100000,
      notes: "Advance paid",
      percentage: 33.3
    }
  ]
};

describe("Event & Budget CRUD UI", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders Edit and Delete event controls in Header", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(
      <Header
        events={[sampleEvent]}
        activeEvent={sampleEvent}
        onSelectEvent={vi.fn()}
        isDark={true}
        onToggleTheme={vi.fn()}
        onOpenWizard={vi.fn()}
        onEditEvent={onEdit}
        onDeleteEvent={onDelete}
      />
    );

    fireEvent.click(screen.getByLabelText("Edit active celebration"));
    expect(onEdit).toHaveBeenCalledWith(sampleEvent);

    fireEvent.click(screen.getByLabelText("Delete active celebration"));
    expect(onDelete).toHaveBeenCalledWith(sampleEvent);
  });

  it("pre-fills WizardModal in edit mode and submits updated event", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <WizardModal
        isOpen={true}
        initialEvent={sampleEvent}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByText("Edit Celebration")).toBeTruthy();
    const titleInput = screen.getByDisplayValue("Meera & Aarav Wedding");
    fireEvent.change(titleInput, { target: { value: "Meera & Aarav Grand Wedding" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Meera & Aarav Grand Wedding",
          city: "Jaipur",
          guest_count: 250
        })
      );
    });
  });

  it("creates and deletes a budget item with confirmation in BudgetView", async () => {
    const createSpy = vi.spyOn(api, "createBudgetItem").mockResolvedValue({
      id: "65f000000000000000000011",
      event_id: sampleEvent.id,
      category: "Live Band",
      planned: 75000,
      actual: 0,
      percentage: 5
    });
    const deleteSpy = vi.spyOn(api, "deleteBudgetItem").mockResolvedValue({
      message: "Deleted",
      id: "65f000000000000000000010"
    });
    const onRefresh = vi.fn().mockResolvedValue(undefined);

    render(<BudgetView event={sampleEvent} budget={sampleBudget} onRefresh={onRefresh} />);

    // Create budget item
    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));
    fireEvent.change(screen.getByPlaceholderText("e.g. Live Band & Sound"), {
      target: { value: "Live Band" }
    });
    const numberInputs = screen.getAllByRole("spinbutton");
    fireEvent.change(numberInputs[0], { target: { value: "75000" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Budget Item/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(sampleEvent.id, {
        category: "Live Band",
        planned: 75000,
        actual: 0,
        notes: undefined
      });
      expect(onRefresh).toHaveBeenCalled();
    });

    // Delete budget item requires confirmation
    fireEvent.click(screen.getByLabelText("Delete Venue & Catering"));
    expect(deleteSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith("65f000000000000000000010");
    });
  });
});
