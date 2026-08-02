import { z } from "zod";

const bookingDateSchema = z
  .string()
  .date("Format tanggal tidak valid. Gunakan YYYY-MM-DD")
  .refine(
    (dateStr) => {
      const inputDate = new Date(dateStr);
      const todayUTC = new Date(
        Date.UTC(
          new Date().getUTCFullYear(),
          new Date().getUTCMonth(),
          new Date().getUTCDate(),
        ),
      );
      const maxDate = new Date(todayUTC);
      maxDate.setUTCDate(maxDate.getUTCDate() + 5);
      return inputDate >= todayUTC && inputDate <= maxDate;
    },
    {
      message:
        "Tanggal booking tidak valid, sudah lewat atau lebih dari 5 hari kedepan.",
    },
  );

export const createBookingSchema = z.object({
  customerName: z.string().min(3, "Nama minimal 3 karakter").max(100),
  waNumber: z
    .string()
    .regex(/^(\+62|62|0)8[1-9][0-9]{6,10}$/, "Format nomor WA tidak valid")
    .optional(),
  licensePlate: z.string().min(4).max(15),
  serviceId: z.string().uuid("serviceId tidak valid"),
  bookingDate: bookingDateSchema,
  slotId: z.string().uuid("slotId tidak valid"),
  paymentMethod: z.enum(["ON_SITE", "ONLINE"]),
});

export type CreateBookingDTO = z.infer<typeof createBookingSchema>;

export const getAllBookingQuerySchema = z.object({
  search: z.string().min(1).max(50).optional(), // cari by bookingCode atau customerName
  bookingStatus: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["UNPAID", "PAID"]).optional(),
  dateFrom: z.string().date().optional(),
  dateTo: z.string().date().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20), // cap wajib
});

export type GetAllBookingQueryDTO = z.infer<typeof getAllBookingQuerySchema>;

export const updateBookingSchema = z
  .object({
    bookingDate: bookingDateSchema.optional(),
    slotId: z.string().uuid("slotId tidak valid").optional(),
    bookingStatus: z
      .enum(["PENDING", "COMPLETED", "CANCELLED"])
      .optional(),
    paymentStatus: z.enum(["UNPAID", "PAID"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu field harus diisi untuk update",
  });

export type UpdateBookingDTO = z.infer<typeof updateBookingSchema>;
