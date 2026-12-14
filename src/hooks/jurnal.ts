
import {
  keepPreviousData,
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ambilJurnal,
  ambilJurnalSaya,
  ambilSemuaJurnal,
  buatJurnal,
  hapusJurnal,
  reviewJurnal,
} from "../api/jurnal";

import type { FilterJurnalApi } from "../api/jurnal";
import { kunciJurnal } from "../api/kunci";

import type {
  JurnalBaru,
  ReviewJurnalRequest,
} from "../api/types";

// 1. Opsi query jurnal milik pengguna
export const jurnalSayaOptions = (halaman: number) =>
  queryOptions({
    queryKey: kunciJurnal.saya(halaman),
    queryFn: ({ signal }) => ambilJurnalSaya({ halaman, signal }),
  });

// 2. Opsi query jurnal mentor
export const jurnalMentorOptions = (filter: FilterJurnalApi) =>
  queryOptions({
    // Semua parameter filter masuk ke query key
    queryKey: kunciJurnal.mentor(filter),

    // Mengambil jurnal sesuai filter URL
    queryFn: ({ signal }) =>
      ambilSemuaJurnal(filter, { signal }),
  });

// 3. Opsi query detail jurnal
export const jurnalDetailOptions = (id: number | null) =>
  queryOptions({
    queryKey: kunciJurnal.detail(id),
    queryFn:
      id === null
        ? skipToken
        : ({ signal }) => ambilJurnal(id, { signal }),
  });

// 4. Hook jurnal milik pengguna
export function useJurnalSaya(halaman: number) {
  return useQuery({
    ...jurnalSayaOptions(halaman),
    placeholderData: keepPreviousData,
  });
}

// 5. Hook jurnal mentor
export function useJurnalMentor(filter: FilterJurnalApi) {
  return useQuery({
    ...jurnalMentorOptions(filter),
    placeholderData: keepPreviousData,
  });
}

// 6. Hook detail jurnal
export function useJurnal(id: number | null) {
  return useQuery(jurnalDetailOptions(id));
}

// 7. Mutation tambah jurnal
export function useBuatJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: JurnalBaru) => buatJurnal(data),

    onSuccess: async () => {
      // Tandai semua query jurnal sebagai basi
      await queryClient.invalidateQueries({
        queryKey: kunciJurnal.semua,
      });

      // Perbarui halaman pertama jurnal milik pengguna
      await queryClient.refetchQueries({
        queryKey: kunciJurnal.saya(1),
        stale: true,
      });
    },
  });
}

// 8. Mutation hapus jurnal
export function useHapusJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => hapusJurnal(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kunciJurnal.semua,
      });
    },
  });
}

// 9. Mutation review jurnal
export function useReviewJurnal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      review,
    }: {
      id: number;
      review: ReviewJurnalRequest;
    }) => reviewJurnal(id, review),

    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.detail(variables.id),
        }),
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.mentorSemua,
        }),
      ]);
    },
  });
}

// 10. Review detail dengan pembaruan optimistis
export function useReviewDetailOptimistis(id: number) {
  const queryClient = useQueryClient();
  const opsi = jurnalDetailOptions(id);

  return useMutation({
    mutationFn: (review: ReviewJurnalRequest) =>
      reviewJurnal(id, review),

    onMutate: async (review) => {
      // 1. Hentikan query yang sedang berjalan
      await queryClient.cancelQueries({
        queryKey: opsi.queryKey,
      });

      // 2. Simpan data lama untuk rollback
      const sebelumnya = queryClient.getQueryData(opsi.queryKey);

      // 3. Ubah cache sebelum server menjawab
      queryClient.setQueryData(opsi.queryKey, (lama) =>
        lama
          ? {
              ...lama,
              statusReview: review.statusReview,
              catatanMentor:
                review.statusReview === "belum"
                  ? null
                  : review.catatan,
            }
          : lama,
      );

      return { sebelumnya };
    },

    // 4. Jika server gagal, kembalikan data lama
    onError: (_error, _review, konteks) => {
      if (konteks) {
        queryClient.setQueryData(
          opsi.queryKey,
          konteks.sebelumnya,
        );
      }
    },

    // 5. Sinkronkan kembali dengan data server
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: opsi.queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: kunciJurnal.mentorSemua,
        }),
      ]);
    },
  });
}
