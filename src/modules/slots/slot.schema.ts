import { z } from "zod";

// create
export const createSlotSchema = z.object({
  time: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):([0-5]\d)$/,
      "Format waktu salah, gunakan format yang benar (contoh: 08:00)",
    ),
  serviceType: z.enum(["CAR", "MOTORCYCLE"], "Tipe layanan harus diisi"),

  order: z.number().int().positive({
    message: "Nomor urut (order) harus berupa angka positif",
  }),

  isActive: z.boolean().optional(),
});
export type CreateSlotDTO = z.infer<typeof createSlotSchema>;

export const createBulkSlotSchema = z
  .array(createSlotSchema)
  .min(1, "Minimal harus ada 1 slot");
export type CreateBulkSlotDTO = z.infer<typeof createBulkSlotSchema>;

// read (get all slot)
export const getSlotQuerySchema = z.object({
  date: z
    .string()
    .date("Format tanggal tidak valid. Gunakan YYYY-MM-DD")
    .refine(
      (dateStr) => {
        const inputDate = new Date(dateStr); // UTC midnight otomatis

        const today = new Date();
        const todayUTC = new Date(
          Date.UTC(
            today.getUTCFullYear(),
            today.getUTCMonth(),
            today.getUTCDate(),
          ),
        );

        const maxDate = new Date(todayUTC);
        maxDate.setUTCDate(maxDate.getUTCDate() + 5);

        return inputDate >= todayUTC && inputDate <= maxDate;
      },
      {
        message:
          "Tidak bisa mencari jadwal untuk tanggal yang sudah lewat atau lebih dari 5 hari kedepan.",
      },
    ),
  type: z.enum(["CAR", "MOTORCYCLE"]),
});
export type GetSlotQueryDTO = z.infer<typeof getSlotQuerySchema>;

export const getAdminSlotQuerySchema = getSlotQuerySchema.partial();
export type GetAdminSlotQueryDTO = z.infer<typeof getAdminSlotQuerySchema>;

// update
export const updateSlotSchema = createSlotSchema.partial();
export type UpdateSlotDTO = z.infer<typeof updateSlotSchema>;
