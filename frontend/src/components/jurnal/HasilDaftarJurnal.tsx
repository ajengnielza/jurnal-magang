
import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { ApiError } from "../../api/errors";
import type { HasilJurnal } from "../../api/jurnal";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { cn } from "../../utils/cn";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import KartuSkeleton from "../ui/KartuSkeleton";
import KeadaanKosong from "../ui/KeadaanKosong";
import DaftarJurnal from "./DaftarJurnal";

type HasilQuery = UseQueryResult<HasilJurnal, ApiError>;

interface HasilDaftarJurnalProps {
  query: HasilQuery;
  onGantiHalaman: (halaman: number) => void;
  onHapus?: (id: number) => void;
  kerangka?: ReactNode;
  kosong?: ReactNode;
  tampilkan?: (daftar: readonly Jurnal[]) => ReactNode;
}

function pesanStatus(query: HasilQuery): string {
  if (query.status === "pending") {
    return query.fetchStatus === "paused" ? "Menunggu koneksi." : "Memuat jurnal.";
  }
  if (query.fetchStatus === "paused") return "Menunggu koneksi. Menampilkan data terakhir.";
  if (query.status === "success") {
    return query.isFetching
      ? "Memperbarui jurnal."
      : `Menampilkan ${query.data.daftar.length} dari ${query.data.meta.total} jurnal.`;
  }
  return "";
}

function IsiHasil({
  query,
  onGantiHalaman,
  onHapus,
  kerangka,
  kosong,
  tampilkan,
}: HasilDaftarJurnalProps) {
  switch (query.status) {
    case "pending":
      return (
        <div aria-hidden="true">
          {kerangka ?? <KartuSkeleton jumlah={3} />}
        </div>
      );

    case "error": {
      const laporan = kodeLaporan(query.error);
      return (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(query.error)}</p>
          {laporan && <p>{laporan}</p>}
          <Button size="sm" onClick={() => query.refetch()}>
            Coba lagi
          </Button>
        </Alert>
      );
    }

    case "success": {
      const { daftar, meta } = query.data;

      if (daftar.length === 0) {
        if (meta.total === 0) {
          return <>{kosong ?? <KeadaanKosong judul="Belum ada jurnal" />}</>;
        }

        return (
          <KeadaanKosong judul="Halaman ini kosong">
            <Button size="sm" variant="secondary" onClick={() => onGantiHalaman(1)}>
              Ke halaman pertama
            </Button>
          </KeadaanKosong>
        );
      }

      const sedangBerpindah = query.isPlaceholderData;

      return (
        <>
          {(query.isFetching || query.fetchStatus === "paused") && (
            <p
              aria-hidden="true"
              className="mb-2 text-sm text-slate-500 dark:text-slate-400"
            >
              {query.fetchStatus === "paused"
                ? "Menunggu koneksi..."
                : "Memperbarui..."}
            </p>
          )}

          <div
            className={cn(sedangBerpindah && "opacity-60 transition-opacity")}
            aria-busy={sedangBerpindah}
          >
            {tampilkan ? tampilkan(daftar) : <DaftarJurnal jurnal={daftar} onHapus={onHapus} />}
          </div>

          <nav
            aria-label="Halaman"
            className="mt-4 flex items-center justify-between gap-2"
          >
            <Button
              size="sm"
              variant="secondary"
              disabled={sedangBerpindah || !meta.hasPrev}
              onClick={() => onGantiHalaman(meta.page - 1)}
            >
              Sebelumnya
            </Button>

            <span className="text-sm">
              Halaman {meta.page} dari {meta.totalPages}
            </span>

            <Button
              size="sm"
              variant="secondary"
              disabled={sedangBerpindah || !meta.hasNext}
              onClick={() => onGantiHalaman(meta.page + 1)}
            >
              Berikutnya
            </Button>
          </nav>
        </>
      );
    }
  }
}

export default function HasilDaftarJurnal(props: HasilDaftarJurnalProps) {
  return (
    <>
      <div role="status" className="sr-only">
        {pesanStatus(props.query)}
      </div>
      <IsiHasil {...props} />
    </>
  );
}
