import type { StatusReview } from "../api/types";

export type FilterStatus = "semua" | StatusReview;

const STATUS: Record<StatusReview, true> = {
  belum: true,
  disetujui: true,
  revisi: true,
};

function adalahStatus(teks: string): teks is StatusReview {
  return Object.hasOwn(STATUS, teks);
}

export function bacaFilterStatus(teks: string | null): FilterStatus {
  if (teks === null) return "semua";
  return adalahStatus(teks) ? teks : "semua";
}

export function bacaBilanganPositif(
  teks: string | null | undefined,
  maks: number
): number | null {
  if (teks === null || teks === undefined) return null;
  if (!/^[1-9]\d*$/.test(teks)) return null;

  const nilai = Number(teks);
  return Number.isSafeInteger(nilai) && nilai <= maks ? nilai : null;
}

export function bacaId(teks: string | null | undefined): number | null {
  return bacaBilanganPositif(teks, 2147483647);
}

export function bacaHalaman(teks: string | null): number {
  return bacaBilanganPositif(teks, 1000000) ?? 1;
}
