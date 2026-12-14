
import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../utils/paramJurnal";
import BarisTabelJurnal from "./BarisTabelJurnal";

interface TabelJurnalMentorProps {
  daftar: readonly Jurnal[];
  urut: SortJurnal;
  arah: Arah;
  onUrut: (kolom: SortJurnal) => void;
}

export default function TabelJurnalMentor({
  daftar,
  urut,
  arah,
  onUrut,
}: TabelJurnalMentorProps) {
  const ikonUrut = (kolom: SortJurnal) => {
    if (urut !== kolom) return "↕";
    return arah === "asc" ? "▲" : "▼";
  };

  const ariaSort = (kolom: SortJurnal) => {
    if (urut !== kolom) return "none";
    return arah === "asc" ? "ascending" : "descending";
  };

  return (
    <div
      className="hidden overflow-x-auto md:block"
      role="region"
      aria-label="Tabel jurnal"
      tabIndex={0}
    >
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">
          Daftar jurnal peserta
        </caption>

        <thead className="bg-slate-100 dark:bg-slate-700">
          <tr>
            <th
              scope="col"
              aria-sort={ariaSort("createdAt")}
              className="px-3 py-2 text-left"
            >
              <button
                type="button"
                onClick={() => onUrut("createdAt")}
                className="inline-flex items-center gap-1 font-semibold hover:text-brand dark:hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Tanggal
                <span aria-hidden="true">
                  {ikonUrut("createdAt")}
                </span>
              </button>
            </th>

            <th scope="col" className="px-3 py-2 font-semibold">
              Peserta
            </th>

            <th scope="col" className="px-3 py-2 font-semibold">
              Kegiatan
            </th>

            <th
              scope="col"
              aria-sort={ariaSort("statusReview")}
              className="px-3 py-2 text-left"
            >
              <button
                type="button"
                onClick={() => onUrut("statusReview")}
                className="inline-flex items-center gap-1 font-semibold hover:text-brand dark:hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Status
                <span aria-hidden="true">
                  {ikonUrut("statusReview")}
                </span>
              </button>
            </th>

            <th scope="col" className="px-3 py-2 font-semibold">
              Aksi
            </th>
          </tr>
        </thead>

        <tbody>
          {daftar.map((jurnal) => (
            <BarisTabelJurnal
              key={jurnal.id}
              jurnal={jurnal}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
