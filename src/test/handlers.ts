
import { http, HttpResponse } from "msw";
import type { Jurnal, PaginationMeta, Peserta } from "../api/types";
import { penggunaUji } from "./data";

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
  opsi: { requestId?: string; detail?: unknown[] } = {},
) {
  return {
    sukses: false,
    error: { kode, pesan, detail: opsi.detail ?? [] },
    requestId: opsi.requestId ?? "req-uji-1",
  };
}

export function responLogin(role: Peserta["role"] = "peserta") {
  return {
    sukses: true,
    pesan: "Login berhasil",
    data: {
      accessToken: "token-palsu",
      peserta: penggunaUji(role),
    },
  };
}

export function responRefresh(token = "token-baru") {
  return {
    sukses: true,
    pesan: "Token diperbarui",
    data: { accessToken: token },
  };
}

export function responMe(role: Peserta["role"] = "peserta") {
  return {
    sukses: true,
    pesan: "Berhasil",
    data: penggunaUji(role),
  };
}

// Sesi aktif untuk pengujian autentikasi.
export function sesiAktif(role: Peserta["role"] = "peserta") {
  return [
    http.post(`${API}/auth/refresh`, () =>
      HttpResponse.json(responRefresh()),
    ),
    http.get(`${API}/me`, () =>
      HttpResponse.json(responMe(role)),
    ),
  ];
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
  // Bawaan: pengguna belum memiliki sesi.
  http.post(`${API}/auth/refresh`, () =>
    HttpResponse.json(
      responError("REFRESH_TOKEN_INVALID", "Sesi tidak ditemukan"),
      { status: 401 },
    ),
  ),

  http.get(`${API}/jurnal`, () =>
    HttpResponse.json(daftarRespons(dua())),
  ),

    http.get(`${API}/me/jurnal`, () =>
    HttpResponse.json(daftarRespons(dua(), { limit: 5 })),
  ),
];
