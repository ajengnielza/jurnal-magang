
import { request } from "./client";
import type {
  Jurnal,
  JurnalBaru,
  JurnalListResponse,
  JurnalResponse,
  PaginationMeta,
  ReviewJurnalRequest,
  StatusReview,
} from "./types";

// Bentuk hasil daftar jurnal yang digunakan hook dan komponen
export interface HasilJurnal {
  daftar: Jurnal[];
  meta: PaginationMeta;
}

// Filter dengan nama dan nilai yang diterima API
export interface FilterJurnalApi {
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "statusReview";
  order?: "ASC" | "DESC";
  statusReview?: StatusReview;
  from?: string;
  to?: string;
}

interface OpsiDaftar {
  halaman?: number;
  batas?: number;
  signal?: AbortSignal;
}

// Khusus mentor: mengambil semua jurnal dengan pagination,
// urutan, dan filter.
export async function ambilSemuaJurnal(
  filter: FilterJurnalApi = {},
  { signal }: { signal?: AbortSignal } = {},
): Promise<HasilJurnal> {
  const body = await request<JurnalListResponse>("GET", "/jurnal", {
    query: { ...filter },
    signal,
  });

  return {
    daftar: body.data,
    meta: body.meta,
  };
}

// Mengambil jurnal milik peserta yang sedang login
export async function ambilJurnalSaya({
  halaman,
  batas = 5,
  signal,
}: OpsiDaftar = {}): Promise<HasilJurnal> {
  const body = await request<JurnalListResponse>("GET", "/me/jurnal", {
    query: { page: halaman, limit: batas },
    signal,
  });

  return {
    daftar: body.data,
    meta: body.meta,
  };
}

// Mengambil satu jurnal berdasarkan ID
export async function ambilJurnal(
  id: number,
  { signal }: { signal?: AbortSignal } = {},
) {
  const body = await request<JurnalResponse>("GET", `/jurnal/${id}`, {
    signal,
  });

  return body.data;
}

// Membuat jurnal baru
export async function buatJurnal(data: JurnalBaru) {
  const body = await request<JurnalResponse>("POST", "/jurnal", {
    body: data,
  });

  return body.data;
}

// Mengirim hasil review jurnal oleh mentor
export async function reviewJurnal(
  id: number,
  data: ReviewJurnalRequest,
) {
  const body = await request<JurnalResponse>(
    "PATCH",
    `/jurnal/${id}/review`,
    { body: data },
  );

  return body.data;
}

// Menghapus jurnal
export async function hapusJurnal(id: number) {
  await request<void>("DELETE", `/jurnal/${id}`);
}
