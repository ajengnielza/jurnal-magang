
import { useState } from "react";
import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import { formatTanggal } from "../../utils/format";
import Button from "../ui/Button";
import FormReview from "./FormReview";
import StatusBadge from "./StatusBadge";

interface KartuJurnalMentorProps {
  jurnal: Jurnal;
}

export default function KartuJurnalMentor({ jurnal }: KartuJurnalMentorProps) {
  const [sedangReview, setSedangReview] = useState(false);
  const idReview = `review-kartu-${jurnal.id}`;

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-start justify-between gap-2">
        <time
          dateTime={jurnal.createdAt}
          className="text-sm text-slate-600 dark:text-slate-400"
        >
          {formatTanggal(jurnal.createdAt)}
        </time>

        <StatusBadge status={jurnal.statusReview} />
      </div>

      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Peserta #{jurnal.pesertaId}
      </p>

      <p className="mt-2 line-clamp-3">{jurnal.kegiatan}</p>

      <p className="mt-3 flex flex-wrap items-center gap-3">
        <Link to={`/jurnal/${jurnal.id}`}>Detail</Link>

        <Button
          variant="secondary"
          size="sm"
          aria-expanded={sedangReview}
          aria-controls={sedangReview ? idReview : undefined}
          onClick={() => setSedangReview((s) => !s)}
        >
          {sedangReview ? "Tutup" : "Review"}
        </Button>
      </p>

      {sedangReview && (
        <div id={idReview} className="mt-3">
          <FormReview
            jurnal={jurnal}
            onSelesai={() => setSedangReview(false)}
            onBatal={() => setSedangReview(false)}
          />
        </div>
      )}
    </li>
  );
}
