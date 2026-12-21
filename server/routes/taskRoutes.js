import { Router } from "express";
import { updateTask, deleteTask } from "../controllers/taskController.js";

const router = Router();

router
  .route("/:id")
  .put(updateTask)
  .patch(updateTask)
  .delete(deleteTask);

export default router;
