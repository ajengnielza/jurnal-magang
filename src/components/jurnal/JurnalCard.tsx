
import { useState } from "react";
import { useNavigate } from "react-router";
import type { Jurnal } from "../../api/types";
import { formatTanggal } from "../../utils/format";
import { adalahUrlHttp } from "../../utils/url";
import Button from "../ui/Button";
import StatusBadge from "./StatusBadge";

interface JurnalCardProps {
  jurnal: Jurnal;
  onHapus?: (id: number) => void;
}

export default function JurnalCard({
  jurnal,
  onHapus,
}: JurnalCardProps) {
  const [terbuka, setTerbuka] = useState(false);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);

  const navigate = useNavigate();

  const jumlahLampiran = jurnal.lampiran?.length ?? 0;

  const link =
    jurnal.linkCommit !== null && adalahUrlHttp(jurnal.linkCommit)
      ? jurnal.linkCommit
      : null;

  // Data turunan, bukan state.
  const adaDetail =
    Boolean(jurnal.hambatan) ||
    Boolean(jurnal.catatanMentor) ||
    jumlahLampiran > 0 ||
    link !== null;

  const detailTampil = terbuka && adaDetail;

  return (
    <article className="mb-3 rounded-lg border border-slate-200 bg-white p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
      <div className="mb-3 flex items-start justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
        <time dateTime={jurnal.createdAt}>
          {formatTanggal(jurnal.createdAt)}
        </time>

        <StatusBadge status={jurnal.statusReview} />
      </div>

      <p className="whitespace-pre-wrap wrap-break-word">
        {jurnal.kegiatan}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {adaDetail && (
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={detailTampil}
            onClick={() => setTerbuka((t) => !t)}
          >
            {detailTampil ? "Sembunyikan detail" : "Tampilkan detail"}
          </Button>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/jurnal/${jurnal.id}`)}
        >
          Buka halaman
        </Button>

        {onHapus && !konfirmasiHapus && (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setKonfirmasiHapus(true)}
          >
            Hapus
          </Button>
        )}
      </div>

      {onHapus && konfirmasiHapus && (
        <div
          role="group"
          aria-label="Konfirmasi hapus jurnal"
          className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200"
        >
          <span>Yakin menghapus jurnal ini?</span>

          <Button
            variant="danger"
            size="sm"
            onClick={() => onHapus(jurnal.id)}
          >
            Ya, hapus
          </Button>

          <Button
            variant="secondary"
            size="sm"
            autoFocus
            onClick={() => setKonfirmasiHapus(false)}
          >
            Batal
          </Button>
        </div>
      )}

      {detailTampil && (
        <div className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
          {jurnal.hambatan && (
            <p>Hambatan: {jurnal.hambatan}</p>
          )}

          {jurnal.catatanMentor && (
            <p>Catatan mentor: {jurnal.catatanMentor}</p>
          )}

          {(jumlahLampiran > 0 || link !== null) && (
            <p className="text-slate-600 dark:text-slate-400">
              {jumlahLampiran > 0 && (
                <span>Lampiran ({jumlahLampiran})</span>
              )}

              {jumlahLampiran > 0 && link !== null && " · "}

              {link !== null && (
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand dark:text-blue-300"
                >
                  Lihat commit
                </a>
              )}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
