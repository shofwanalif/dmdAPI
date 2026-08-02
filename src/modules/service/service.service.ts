import { prisma } from "../../config/db";
import type { CreateServiceDTO, UpdateServiceDTO } from "./service.schema";

export const services = {
  async createService(data: CreateServiceDTO) {
    const exist = await prisma.service.findFirst({
      where: {
        name: data.name,
      },
    });

    if (exist) {
      throw new Error("Layanan sudah tersedia");
    }

    const newService = await prisma.service.create({ data });

    return newService;
  },

  async getAllService() {
    const allService = await prisma.service.findMany();
    return allService;
  },

  async getServiceById(id: string) {
    const service = await prisma.service.findUnique({
      where: {
        id: id,
      },
    });

    if (!service) {
      throw new Error("Layanan tidak ditemukan");
    }

    return service;
  },

  async updateService(id: string, data: UpdateServiceDTO) {
    const exist = await prisma.service.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new Error("Layanan tidak ditemukan");
    }

    const updatedService = await prisma.service.update({
      where: {
        id: id,
      },
      data: data,
    });

    return updatedService;
  },

  async deleteService(id: string) {
    const exist = await prisma.service.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new Error("Layanan tidak ditemukan");
    }

    const deleteService = await prisma.service.delete({
      where: {
        id: id,
      },
    });

    return deleteService;
  },
};
