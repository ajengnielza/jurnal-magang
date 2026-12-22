
import { z } from "zod";
import { adalahUrlHttp } from "../utils/url";

export const skemaFormJurnal = z.object({
  kegiatan: z
    .string()
    .trim()
    .min(10, "Kegiatan minimal 10 karakter")
    .max(2000, "Kegiatan maksimal 2000 karakter"),

  hambatan: z
    .string()
    .trim()
    .max(2000, "Hambatan maksimal 2000 karakter"),

  linkCommit: z
  .string()
  .trim()
  .max(500, "Link commit maksimal 500 karakter")
  .refine(
    (nilai) =>
      nilai === "" ||
      (adalahUrlHttp(nilai) && new URL(nilai).hostname.includes(".")),
    "Link commit harus berupa URL http atau https yang valid"
  ),
});

export type NilaiFormJurnal = z.infer<typeof skemaFormJurnal>;
