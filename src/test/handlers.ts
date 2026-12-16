
import { http, HttpResponse } from "msw";
import type { Jurnal, PaginationMeta } from "../api/types";

export const API = "http://localhost:3000/api/v1";

export function jurnalContoh(sisa: Partial<Jurnal> = {}): Jurnal {
  return {
    id: 1,
    pesertaId: 2,
    reviewerId: null,
    kegiatan: "Belajar Vitest dan Testing Library",
    hambatan: null,
    linkCommit: null,
    statusReview: "belum",
    catatanMentor: null,
    lampiran: null,
    createdAt: "2026-03-02T08:00:00.000Z",
    ...sisa,
  };
}

export function daftarRespons(
  items: Jurnal[],
  meta: Partial<PaginationMeta> = {},
) {
  return {
    sukses: true,
    pesan: "Berhasil",
    data: items,
    meta: {
      page: 1,
      limit: 10,
      total: items.length,
      totalPages: items.length === 0 ? 0 : 1,
      hasNext: false,
      hasPrev: false,
      ...meta,
    },
  };
}

export function responError(
  kode: string,
  pesan: string,
  requestId = "req-uji-1",
) {
  return {
    sukses: false,
    error: { kode, pesan, detail: [] },
    requestId,
  };
}

const dua = () => [
  jurnalContoh(),
  jurnalContoh({
    id: 2,
    kegiatan: "Latihan MSW untuk API palsu",
    statusReview: "revisi",
  }),
];

export const handlers = [
  http.get(`${API}/jurnal`, () =>
    HttpResponse.json(daftarRespons(dua())),
  ),
  http.get(`${API}/me/jurnal`, () =>
    HttpResponse.json(daftarRespons(dua(), { limit: 5 })),
  ),
];
