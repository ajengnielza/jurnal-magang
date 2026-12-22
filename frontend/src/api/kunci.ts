
import type { FilterJurnalApi } from "./jurnal";

// Kumpulan kunci untuk semua data jurnal
export const kunciJurnal = {
  semua: ["jurnal"] as const,

  // Kunci awalan jurnal milik sendiri
  sayaSemua: ["jurnal", "saya"] as const,

  saya: (halaman: number) =>
    ["jurnal", "saya", { halaman }] as const,

  // Kunci awalan jurnal mentor
  mentorSemua: ["jurnal", "mentor"] as const,

  // Seluruh filter masuk ke query key
  mentor: (filter: FilterJurnalApi) =>
    ["jurnal", "mentor", filter] as const,

  detail: (id: number | null) =>
    ["jurnal", "detail", id] as const,
};

export const kunciProfil = {
  saya: ["profil"] as const,
};
