import { NextFunction, Request, Response } from "express";
import { services } from "./service.service";

export const serviceController = {
  async createService(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const newService = await services.createService(data);

      return res.status(201).json({
        message: "Layanan berhasil ditambahkan",
        data: newService,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAllService(req: Request, res: Response, next: NextFunction) {
    try {
      const allService = await services.getAllService();

      if (allService.length === 0) {
        return res.status(404).json({
          message: "Layanan belum tersedia",
        });
      }

      return res.status(200).json({
        message: "Layanan berhasil diambil",
        data: allService,
      });
    } catch (error) {
      next(error);
    }
  },

  async getServiceById(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const id = req.params.id;
      const service = await services.getServiceById(id);

      return res.status(200).json({
        message: "Layanan berhasil diambil",
        data: service,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateService(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const id = req.params.id;
      const data = req.body;

      const updatedService = await services.updateService(id, data);

      return res.status(200).json({
        message: "Layanan berhasil diupdate",
        data: updatedService,
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteService(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const id = req.params.id;

      await services.deleteService(id);

      return res.status(200).json({
        message: "Layanan berhasil dihapus",
      });
    } catch (error) {
      next(error);
    }
  },
};
