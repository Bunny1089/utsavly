import { Router } from "express";
import {
  listEvents,
  createEvent,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";
import {
  getEventBudget,
  createBudgetItem,
  generateEventBudget,
} from "../controllers/budgetController.js";

const router = Router();

router.route("/").get(listEvents).post(createEvent);

router
  .route("/:id")
  .get(getEventById)
  .put(updateEvent)
  .patch(updateEvent)
  .delete(deleteEvent);

router.route("/:id/budget").get(getEventBudget).post(createBudgetItem);
router.post("/:id/budget/generate", generateEventBudget);

export default router;
