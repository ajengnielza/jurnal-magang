import type { Peserta } from "../api/types";

export function penggunaUji(role: Peserta["role"]): Peserta {
  return {
    id: 1,
    nama: "Peserta Uji",
    sekolah: "SMK Uji",
    email: "uji@test.com",
    fase: 1,
    status: "aktif",
    role,
    telepon: null,
    createdAt: "2026-03-01T00:00:00.000Z",
    updatedAt: "2026-03-01T00:00:00.000Z",
  };
}