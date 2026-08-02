import { z } from "zod";

export const CreateServiceSchema = z.object({
  name: z.string().min(1, "Nama layanan harus diisi"),
  type: z.enum(["CAR", "MOTORCYCLE"], "Tipe layanan harus diisi"),
  price: z
    .number()
    .positive("Harga tidak boleh negatif")
    .max(99999999, "Harga melebihi batas maksimal"),
  durationMinutes: z
    .number("Durasi harus berupa angka")
    .positive("Durasi tidak boleh negatif"),
});

export type CreateServiceDTO = z.infer<typeof CreateServiceSchema>;

export const UpdateServiceSchema = CreateServiceSchema.partial();
export type UpdateServiceDTO = z.infer<typeof UpdateServiceSchema>;
