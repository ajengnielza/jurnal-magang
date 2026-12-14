
import { useState } from "react";
import { Link } from "react-router";
import type { Jurnal } from "../../api/types";
import { formatTanggal } from "../../utils/format";
import Button from "../ui/Button";
import FormReview from "./FormReview";
import StatusBadge from "./StatusBadge";

interface BarisTabelJurnalProps {
  jurnal: Jurnal;
}

export default function BarisTabelJurnal({ jurnal }: BarisTabelJurnalProps) {
  const [sedangReview, setSedangReview] = useState(false);
  const idReview = `review-baris-${jurnal.id}`;

  return (
    <>
      <tr className="border-t border-slate-200 align-top dark:border-slate-700">
        <td className="whitespace-nowrap px-3 py-2">
          {formatTanggal(jurnal.createdAt)}
        </td>

        <td className="px-3 py-2">
          Peserta #{jurnal.pesertaId}
        </td>

        <td className="px-3 py-2">
          <span className="line-clamp-2 max-w-md">
            {jurnal.kegiatan}
          </span>{" "}
          <Link to={`/jurnal/${jurnal.id}`}>Detail</Link>
        </td>

        <td className="px-3 py-2">
          <StatusBadge status={jurnal.statusReview} />
        </td>

        <td className="px-3 py-2">
          <Button
            variant="secondary"
            size="sm"
            aria-expanded={sedangReview}
            aria-controls={sedangReview ? idReview : undefined}
            onClick={() => setSedangReview((s) => !s)}
          >
            {sedangReview ? "Tutup" : "Review"}
          </Button>
        </td>
      </tr>

      {sedangReview && (
        <tr id={idReview}>
          <td
            colSpan={5}
            className="bg-slate-50 px-3 py-3 dark:bg-slate-800/50"
          >
            <FormReview
              jurnal={jurnal}
              onSelesai={() => setSedangReview(false)}
              onBatal={() => setSedangReview(false)}
            />
          </td>
        </tr>
      )}
    </>
  );
}
