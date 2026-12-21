import mongoose from "mongoose";
import { Event } from "../models/Event.js";
import { BudgetItem } from "../models/BudgetItem.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createEventSchema, updateEventSchema } from "../validators/eventValidator.js";

function assertValidObjectId(id, label = "event ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}: '${id}'`);
  }
}

export async function listEvents(_req, res, next) {
  try {
    const events = await Event.find().sort({ created_at: -1 });
    res.json(events.map((ev) => ev.toJSON()));
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const payload = createEventSchema.parse(req.body);
    const event = await Event.create(payload);
    res.status(201).json(event.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }
    res.json(event.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const payload = updateEventSchema.parse(req.body);
    const updated = await Event.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new ApiError(404, "Event not found");
    }
    res.json(updated.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, "Event not found");
    }

    await Promise.all([
      BudgetItem.deleteMany({ event_id: id }),
      Task.deleteMany({ event_id: id }),
    ]);
    res.json({ message: "Event deleted successfully", id });
  } catch (err) {
    next(err);
  }
}
