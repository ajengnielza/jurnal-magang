
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";

import HasilDaftarJurnal from "../components/jurnal/HasilDaftarJurnal";
import Kartu from "../components/ui/Kartu";
import KeadaanKosong from "../components/ui/KeadaanKosong";

import {
  jurnalSayaOptions,
  useJurnalSaya,
  useHapusJurnal,
} from "../hooks/jurnal";

import { bacaHalaman } from "../utils/parameter";

export default function HalamanJurnal() {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();

  const halaman = bacaHalaman(params.get("halaman"));
  const query = useJurnalSaya(halaman);
  const hapus = useHapusJurnal();

  // Prefetch halaman berikutnya setelah halaman ini selesai dimuat.
  const adaBerikutnya =
    !query.isPlaceholderData && query.data?.meta.hasNext === true;

  useEffect(() => {
    if (adaBerikutnya) {
      void queryClient.prefetchQuery(
        jurnalSayaOptions(halaman + 1)
      );
    }
  }, [adaBerikutnya, halaman, queryClient]);

  function gantiHalaman(tujuan: number) {
    setParams({ halaman: String(tujuan) });
  }

  return (
    <>
      <h1>Jurnal saya</h1>

      <p>
        <Link to="/jurnal/baru">Tulis jurnal baru</Link>
      </p>

      <Kartu judul="Daftar jurnal">
        <HasilDaftarJurnal
          query={query}
          onGantiHalaman={gantiHalaman}
          onHapus={(id) => hapus.mutate(id)}
          kosong={
            <KeadaanKosong judul="Belum ada jurnal">
              <Link to="/jurnal/baru">
                Tulis jurnal pertamamu
              </Link>
            </KeadaanKosong>
          }
        />
      </Kartu>
    </>
  );
}
