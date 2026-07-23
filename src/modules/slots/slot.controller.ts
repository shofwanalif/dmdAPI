import { NextFunction, Request, Response } from "express";
import { slotServices } from "./slot.service";
import { getSlotQuerySchema, getAdminSlotQuerySchema } from "./slot.schema";

export const slotController = {
  async createSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;

      const newSlot = await slotServices.createSlot(data);

      return res.status(201).json({
        message: "Slot berhasil dibuat",
        data: newSlot,
      });
    } catch (error) {
      next(error);
    }
  },

  async createBulkSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;

      const bulkSlot = await slotServices.createBulkSlot(data);

      return res.status(201).json({
        message: "Slot berhasil ditambahkan",
        data: bulkSlot,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAvailableSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const query = getSlotQuerySchema.safeParse(req.query);

      if (!query.success) {
        return res.status(400).json({ errors: query.error.flatten() });
      }

      const availableSlot = await slotServices.getAvailableSlot(query.data);

      if (availableSlot.length === 0) {
        return res.status(400).json({
          message: "Slot tidak tersedia",
        });
      }

      return res.status(200).json({
        message: "Slot berhasil diambil",
        data: availableSlot,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAdminSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const query = getAdminSlotQuerySchema.safeParse(req.query);

      if (!query.success) {
        return res.status(400).json({ errors: query.error.flatten() });
      }

      const adminSlot = await slotServices.getAdminSlot(query.data);

      if (adminSlot.length === 0) {
        return res.status(400).json({
          message: "Slot tidak tersedia",
        });
      }

      return res.status(200).json({
        message: "Slot berhasil diambil",
        data: adminSlot,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateSlot(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const id = req.params.id;
      const data = req.body;

      const updatedSlot = await slotServices.updateSlot(id, data);

      return res.status(200).json({
        message: "Slot berhasil diupdate",
        data: updatedSlot,
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteSlot(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const id = req.params.id;

      await slotServices.deleteSlot(id);

      res.status(200).json({ message: "slot dihapus" });
    } catch (error) {
      next(error);
    }
  },
};
