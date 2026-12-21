import mongoose from "mongoose";
import { Event } from "../models/Event.js";
import { Task } from "../models/Task.js";
import { ApiError } from "../middleware/errorHandler.js";
import { createTaskSchema, updateTaskSchema } from "../validators/taskValidator.js";

function assertValidObjectId(id, label = "ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}: '${id}'`);
  }
}

export async function listEventTasks(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    const tasks = await Task.find({ event_id: id }).sort({
      due_date: 1,
      created_at: 1,
    });
    res.json(tasks.map((t) => t.toJSON()));
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "event ID");

    const event = await Event.findById(id);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    const payload = createTaskSchema.parse(req.body);
    const task = await Task.create({
      ...payload,
      event_id: event._id,
    });

    res.status(201).json(task.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "task ID");

    const payload = updateTaskSchema.parse(req.body);
    const updated = await Task.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new ApiError(404, "Task not found");
    }

    res.json(updated.toJSON());
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, "task ID");

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(404, "Task not found");
    }

    res.json({ message: "Task deleted successfully", id });
  } catch (err) {
    next(err);
  }
}
