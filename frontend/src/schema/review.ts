
import { z } from "zod";
import type { ReviewJurnalRequest } from "../api/types";

export const skemaFormReview = z
  .object({
    statusReview: z.enum(["belum", "disetujui", "revisi"]),
    catatan: z.string().trim(),
  })
  .superRefine((nilai, ctx) => {
    if (nilai.statusReview === "belum") return;

    if (nilai.catatan.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["catatan"],
        message: "Catatan wajib diisi, minimal 5 karakter",
      });
    } else if (nilai.catatan.length > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["catatan"],
        message: "Catatan maksimal 1000 karakter",
      });
    }
  });

export type NilaiFormReview = z.infer<typeof skemaFormReview>;

export function keBodyReview(
  nilai: NilaiFormReview
): ReviewJurnalRequest {
  if (nilai.statusReview === "belum") {
    return { statusReview: "belum" };
  }

  return {
    statusReview: nilai.statusReview,
    catatan: nilai.catatan,
  };
}
