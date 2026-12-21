import { Router } from "express";
import {
  updateBudgetItem,
  deleteBudgetItem,
} from "../controllers/budgetController.js";

const router = Router();

router
  .route("/:id")
  .put(updateBudgetItem)
  .patch(updateBudgetItem)
  .delete(deleteBudgetItem);

export default router;
