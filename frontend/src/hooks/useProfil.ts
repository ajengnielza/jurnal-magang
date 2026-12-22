
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ambilProfil } from "../api/auth";
import { kunciProfil } from "../api/kunci";

// Opsi query untuk mengambil profil pengguna
export const profilOptions = queryOptions({
  queryKey: kunciProfil.saya,
  queryFn: ({ signal }) => ambilProfil({ signal }),

  // Data profil dianggap masih segar selama 5 menit
  staleTime: 5 * 60_000,
});

// Hook untuk menggunakan data profil
export function useProfil() {
  return useQuery(profilOptions);
}
