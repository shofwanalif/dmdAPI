import { Router } from "express";
import { validate } from "../../middleware/validate";
import { authenticate } from "../../middleware/authmiddleware";
import { slotController } from "./slot.controller";
import {
  createSlotSchema,
  createBulkSlotSchema,
  updateSlotSchema,
} from "./slot.schema";

const slotRoute = Router();

slotRoute.post(
  "/create",
  authenticate,
  validate(createSlotSchema),
  slotController.createSlot,
);

slotRoute.post(
  "/create/bulk",
  authenticate,
  validate(createBulkSlotSchema),
  slotController.createBulkSlot,
);

slotRoute.get("/available", slotController.getAvailableSlot);

slotRoute.get("/admin/available", authenticate, slotController.getAdminSlot);

slotRoute.put(
  "/update/:id",
  authenticate,
  validate(updateSlotSchema),
  slotController.updateSlot,
);

slotRoute.delete("/delete/:id", authenticate, slotController.deleteSlot);

export default slotRoute;
