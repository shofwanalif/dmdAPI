import { prisma } from "../../config/db";
import { Prisma } from "../../generated/prisma/client";
import type {
  CreateBookingDTO,
  UpdateBookingDTO,
  GetAllBookingQueryDTO,
} from "./booking.schema";
import { generateBookingCode } from "../../utils/generate-bookingcode";
import {
  BookingCodeGenerationError,
  SlotNotFoundError,
  SlotInactiveError,
  ServiceNotFoundError,
  ServiceTypeMismatchError,
  SlotConflictError,
  BookingNotFoundError,
} from "../../utils/domain-errors";

const MAX_CODE_ATTEMPTS = 5;

export const bookingServices = {
  async createBooking(data: CreateBookingDTO) {
    const targetDate = new Date(data.bookingDate);

    return prisma.$transaction(async (tx) => {
      const slot = await tx.masterSlot.findUnique({
        where: { id: data.slotId },
      });

      if (!slot) throw new SlotNotFoundError("Slot tidak ditemukan");
      if (!slot.isActive)
        throw new SlotInactiveError("Slot sedang tidak aktif");

      const service = await tx.service.findUnique({
        where: { id: data.serviceId },
      });

      if (!service) throw new ServiceNotFoundError("Layanan tidak ditemukan");
      if (service.type !== slot.serviceType) {
        throw new ServiceTypeMismatchError(
          "Jenis layanan tidak sesuai dengan slot yang dipilih",
        );
      }

      let attempt = 0;

      while (attempt < MAX_CODE_ATTEMPTS) {
        const bookingCode = generateBookingCode();

        try {
          const newBooking = await tx.booking.create({
            data: {
              bookingCode,
              customerName: data.customerName,
              waNumber: data.waNumber,
              licensePlate: data.licensePlate,
              serviceId: data.serviceId,
              bookingDate: targetDate,
              slotId: data.slotId,
              paymentMethod: data.paymentMethod,
            },
            include: {
              service: { select: { name: true, price: true } },
              masterSlot: { select: { time: true } },
            },
          });

          return {
            bookingCode: newBooking.bookingCode,
            customerName: newBooking.customerName,
            licensePlate: newBooking.licensePlate,
            serviceName: newBooking.service.name,
            totalHarga: newBooking.service.price,
            bookingDate: newBooking.bookingDate,
            bookingTime: newBooking.masterSlot.time,
            paymentMethod: newBooking.paymentMethod,
            paymentStatus: newBooking.paymentStatus,
            bookingStatus: newBooking.bookingStatus,
            waNumber: newBooking.waNumber,
          };
        } catch (err: any) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2002"
          ) {
            const target = (err.meta?.target as string[]) ?? [];

            if (target.includes("bookingCode")) {
              attempt++;
              continue;
            }

            if (target.includes("bookingDate") || target.includes("slotId")) {
              throw new SlotConflictError(
                "Slot ini baru saja dibooking orang lain, silakan pilih slot lain",
              );
            }
          }
          throw err;
        }
      }

      throw new BookingCodeGenerationError(
        "Gagal generate kode booking, coba lagi",
      );
    });
  },

  async getAllBooking(query: GetAllBookingQueryDTO) {
    const {
      search,
      bookingStatus,
      paymentStatus,
      dateFrom,
      dateTo,
      page,
      limit,
    } = query;

    const where: Prisma.BookingWhereInput = {
      ...(bookingStatus && { bookingStatus }),
      ...(paymentStatus && { paymentStatus }),
      ...(search && {
        OR: [
          { bookingCode: { contains: search } },
          { customerName: { contains: search } },
        ],
      }),
      ...((dateFrom || dateTo) && {
        bookingDate: {
          ...(dateFrom && { gte: new Date(dateFrom) }),
          ...(dateTo && { lte: new Date(dateTo) }),
        },
      }),
    };

    const [data, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          service: { select: { name: true, type: true } },
          masterSlot: { select: { time: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getBookingByCode(bookingCode: string) {
    const booking = await prisma.booking.findUnique({
      where: { bookingCode },
      include: {
        service: { select: { name: true, price: true } },
        masterSlot: { select: { time: true } },
      },
    });

    if (!booking) {
      throw new BookingNotFoundError("Booking tidak ditemukan");
    }

    return {
      bookingCode: booking.bookingCode,
      customerName: booking.customerName,
      licensePlate: booking.licensePlate,
      serviceName: booking.service.name,
      totalHarga: booking.service.price,
      bookingDate: booking.bookingDate,
      bookingTime: booking.masterSlot.time,
      waNumber: booking.waNumber,
    };
  },

  async updateBooking(id: string, data: UpdateBookingDTO) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.booking.findUnique({ where: { id } });

      if (!existing) {
        throw new BookingNotFoundError("Booking tidak ditemukan");
      }

      // kalau bookingDate atau slotId diubah, validasi ulang slot barunya
      if (data.slotId || data.bookingDate) {
        const newSlotId = data.slotId ?? existing.slotId;

        const slot = await tx.masterSlot.findUnique({
          where: { id: newSlotId },
        });

        if (!slot) throw new SlotNotFoundError("Slot tidak ditemukan");
        if (!slot.isActive)
          throw new SlotInactiveError("Slot sedang tidak aktif");

        const service = await tx.service.findUnique({
          where: { id: existing.serviceId },
        });
        if (service && service.type !== slot.serviceType) {
          throw new ServiceTypeMismatchError(
            "Jenis layanan tidak sesuai dengan slot yang dipilih",
          );
        }
      }

      try {
        const updated = await tx.booking.update({
          where: { id },
          data: {
            ...(data.bookingDate && {
              bookingDate: new Date(data.bookingDate),
            }),
            ...(data.slotId && { slotId: data.slotId }),
            ...(data.bookingStatus && { bookingStatus: data.bookingStatus }),
            ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
          },
          select: {
            id: true,
            bookingCode: true,
            bookingStatus: true,
            paymentStatus: true,
            bookingDate: true,
            slotId: true,
            updatedAt: true,
          },
        });

        return updated;
      } catch (err) {
        if (
          err instanceof Prisma.PrismaClientKnownRequestError &&
          err.code === "P2002"
        ) {
          throw new SlotConflictError(
            "Slot tujuan sudah dibooking orang lain, silakan pilih slot lain",
          );
        }
        throw err;
      }
    });
  },
};
