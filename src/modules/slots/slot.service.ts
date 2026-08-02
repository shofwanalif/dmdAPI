import { prisma } from '../../config/db';
import { CreateSlotDTO, CreateBulkSlotDTO, UpdateSlotDTO, GetSlotQueryDTO, GetAdminSlotQueryDTO } from './slot.schema';
import { BookingStatus } from '../../generated/prisma/enums';

export const slotServices = {
  async createSlot(data: CreateSlotDTO) {
    const exist = await prisma.masterSlot.findUnique({
      where: {
        time_serviceType: {
          time: data.time,
          serviceType: data.serviceType,
        },
      },
    });

    if (exist) {
      throw new Error('Slot sudah tersedia');
    }

    const newSlot = await prisma.masterSlot.create({ data });

    return newSlot;
  },

  async createBulkSlot(data: CreateBulkSlotDTO) {
    const bulkSlot = await prisma.masterSlot.createMany({
      data,
      skipDuplicates: true,
    });

    return bulkSlot;
  },

  async getAdminSlot(query: GetAdminSlotQueryDTO) {
    const { date, type } = query;
    const targetDate = date ? new Date(date) : undefined;

    const slot = await prisma.masterSlot.findMany({
      where: { ...(type && { serviceType: type }) },
      orderBy: [{ serviceType: 'asc' }, { order: 'asc' }],
      include: {
        bookings: targetDate
          ? {
              where: {
                bookingDate: targetDate,
                bookingStatus: { not: BookingStatus.CANCELLED },
              },
              select: { id: true, customerName: true },
            }
          : false, // literally exclude relation
      },
    });

    return slot.map((s: any) => ({
      ...s,
      bookings: 'bookings' in s ? s.bookings : [],
    }));
  },

  // async getAvailableSlot(query: GetSlotQueryDTO) {
  //   const { date, type } = query;
  //   const targetDate = new Date(date);

  //   const slots = await prisma.masterSlot.findMany({
  //     where: {
  //       serviceType: type,
  //       isActive: true, // Pastikan jam tersebut tidak sedang dinonaktifkan admin
  //     },
  //     orderBy: {
  //       order: "asc", // Urutkan dari pagi ke sore
  //     },
  //     include: {
  //       bookings: {
  //         where: {
  //           bookingDate: targetDate,
  //           // Opsional: Jika pelanggan batal, anggap slot kosong kembali
  //           bookingStatus: {
  //             not: "CANCELLED",
  //           },
  //         },
  //         select: {
  //           id: true,
  //         },
  //       },
  //     },
  //   });

  //   const availableSlot = slots.map((slot: any) => {
  //     const isAvailable = slot.bookings.length === 0;

  //     return {
  //       id: slot.id,
  //       time: slot.time,
  //       serviceType: slot.serviceType,
  //       order: slot.order,
  //       isAvailable: isAvailable,
  //     };
  //   });

  //   return availableSlot;
  // },

  async getAvailableSlot(query: GetSlotQueryDTO) {
    const { date, type } = query;
    const targetDate = new Date(date);

    const slots = await prisma.masterSlot.findMany({
      where: {
        serviceType: type,
        isActive: true,
      },
      orderBy: {
        order: 'asc',
      },
      include: {
        bookings: {
          where: {
            bookingDate: targetDate,
            bookingStatus: {
              not: 'CANCELLED',
            },
          },
          select: {
            id: true,
          },
        },
      },
    });

    const now = new Date();
    const isToday = targetDate.toDateString() === now.toDateString();

    const availableSlot = slots.map((slot) => {
      const hasBooking = slot.bookings.length > 0;

      let isPast = false;
      if (isToday) {
        const [hours = 0, minutes = 0] = slot.time.split(':').map(Number);
        const slotDateTime = new Date(targetDate);
        slotDateTime.setHours(hours, minutes, 0, 0);
        isPast = slotDateTime < now;
      }

      return {
        id: slot.id,
        time: slot.time,
        serviceType: slot.serviceType,
        order: slot.order,
        isAvailable: !hasBooking && !isPast,
      };
    });

    return availableSlot;
  },

  async updateSlot(id: string, data: UpdateSlotDTO) {
    const exist = await prisma.masterSlot.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new Error('Slot tidak ditemukan');
    }

    const updatedSlot = await prisma.masterSlot.update({
      where: {
        id: id,
      },
      data: data,
    });

    return updatedSlot;
  },

  async deleteSlot(id: string) {
    const exist = await prisma.masterSlot.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new Error('Slot tidak ditemukan');
    }

    const deleteSlot = await prisma.masterSlot.delete({
      where: {
        id: id,
      },
    });

    return deleteSlot;
  },
};
