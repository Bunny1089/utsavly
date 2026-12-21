import mongoose from "mongoose";
import { Event } from "../models/Event.js";
import { BudgetItem } from "../models/BudgetItem.js";
import { ApiError } from "../middleware/errorHandler.js";
import {
  createBudgetItemSchema,
  updateBudgetItemSchema,
} from "../validators/budgetValidator.js";

function assertValidObjectId(id, label = "ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}: '${id}'`);
  }
}

function formatBudgetOverview(event, items) {
  const totalBudget = event.total_budget || 0;
  const plannedTotal = items.reduce((sum, item) => sum + item.planned, 0);
  const actualTotal = items.reduce((sum, item) => sum + item.actual, 0);

  const contingencyItem = items.find((i) =>
    i.category.toLowerCase().includes("contingency")
  );
  const contingencyAmount = contingencyItem ? contingencyItem.planned : 0;
  const contingencyPct =
    totalBudget > 0
      ? Number(((contingencyAmount / totalBudget) * 100).toFixed(1))
      : 0;

  const formattedItems = items.map((item) => {
    const json = item.toJSON();
    return {
      ...json,
      percentage:
        totalBudget > 0
          ? Number(((item.planned / totalBudget) * 100).toFixed(1))
          : 0,
    };
  });

  return {
    event_id: event._id.toString(),
    total_budget: totalBudget,
    planned_total: plannedTotal,
    actual_total: actualTotal,
    contingency_amount: contingencyAmount,
    contingency_percentage: contingencyPct,
    is_overspend: actualTotal > totalBudget,
    items: formattedItems,
  };
}

export async function getEventBudget(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    const items = await BudgetItem.find({ event_id: id }).sort({ created_at: 1 });
    res.json(formatBudgetOverview(event, items));
  } catch (err) {
    next(err);
  }
}

export async function createBudgetItem(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    const payload = createBudgetItemSchema.parse(req.body);
    const item = await BudgetItem.create({
      ...payload,
      event_id: event._id,
    });

    const json = item.toJSON();
    const percentage =
      event.total_budget > 0
        ? Number(((item.planned / event.total_budget) * 100).toFixed(1))
        : 0;

    res.status(201).json({ ...json, percentage });
  } catch (err) {
    next(err);
  }
}

export async function generateEventBudget(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    const templates = {
      wedding: [
        { category: "Venue & Catering", pct: 0.38, notes: "Hall, mandap & banquet" },
        { category: "Decor & Floral", pct: 0.18, notes: "Stage, lighting & floral" },
        { category: "Photography & Film", pct: 0.12, notes: "Candid, traditional & reels" },
        { category: "Attire & Makeup", pct: 0.11, notes: "Bridal, groom & styling" },
        { category: "Music & Entertainment", pct: 0.07, notes: "DJ, sangeet & dhol" },
        { category: "Invites & Hospitality", pct: 0.05, notes: "Cards, hampers & logistics" },
        { category: "Contingency Reserve", pct: 0.09, notes: "Buffer for last-minute needs" },
      ],
      birthday: [
        { category: "Venue & Catering", pct: 0.4, notes: "Party hall & menu" },
        { category: "Decor & Theme", pct: 0.2, notes: "Backdrop, balloons & lights" },
        { category: "Entertainment & Music", pct: 0.15, notes: "DJ, host & games" },
        { category: "Cake & Desserts", pct: 0.08, notes: "Custom cake & dessert bar" },
        { category: "Photography", pct: 0.08, notes: "Event photo coverage" },
        { category: "Contingency Reserve", pct: 0.09, notes: "Buffer for extras" },
      ],
      community: [
        { category: "Venue & Staging", pct: 0.32, notes: "Grounds, tenting & AV" },
        { category: "Prasad & Catering", pct: 0.28, notes: "Community dining & water" },
        { category: "Decor & Lighting", pct: 0.16, notes: "Pandals, diyas & illumination" },
        { category: "Cultural & Sound", pct: 0.1, notes: "Performers & PA system" },
        { category: "Logistics & Security", pct: 0.05, notes: "Permits & crowd management" },
        { category: "Contingency Reserve", pct: 0.09, notes: "Emergency reserve" },
      ],
    };

    const split = templates[event.type] || templates.wedding;
    await BudgetItem.deleteMany({ event_id: event._id });

    let allocated = 0;
    const docs = split.map((entry, idx) => {
      const planned =
        idx === split.length - 1
          ? Math.max(0, Math.round(event.total_budget - allocated))
          : Math.round(event.total_budget * entry.pct);
      allocated += planned;
      return {
        event_id: event._id,
        category: entry.category,
        planned,
        actual: 0,
        notes: entry.notes,
      };
    });

    const created = await BudgetItem.insertMany(docs);
    res.status(201).json(formatBudgetOverview(event, created));
  } catch (err) {
    next(err);
  }
}

export async function updateBudgetItem(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "budget item ID");

    const payload = updateBudgetItemSchema.parse(req.body);
    const updated = await BudgetItem.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new ApiError(404, "Budget item not found");
    }

    res.json(updated.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function deleteBudgetItem(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "budget item ID");

    const deleted = await BudgetItem.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, "Budget item not found");
    }

    res.json({ message: "Budget item deleted successfully", id });
  } catch (err) {
    next(err);
  }
}
