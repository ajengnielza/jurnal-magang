
import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../utils/paramJurnal";
import BarisTabelJurnal from "./BarisTabelJurnal";
import KepalaUrut from "./HeaderUrutanJurnal";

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
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label="Tabel jurnal, dapat digulir ke samping"
      tabIndex={0}
    >
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">
          Daftar jurnal peserta
        </caption>

        <thead className="bg-slate-100">
          <tr>
            <KepalaUrut
              label="Tanggal"
              aktif={urut === "createdAt"}
              arah={arah}
              onUrut={() => onUrut("createdAt")}
            />

            <th scope="col" className="px-3 py-2 font-semibold">
              Peserta
            </th>

            <th scope="col" className="px-3 py-2 font-semibold">
              Kegiatan
            </th>

            <KepalaUrut
              label="Status"
              aktif={urut === "statusReview"}
              arah={arah}
              onUrut={() => onUrut("statusReview")}
            />

            <th scope="col" className="px-3 py-2 font-semibold">
              Aksi
            </th>
          </tr>
        </thead>

        <tbody>
          {daftar.map((j) => (
            <BarisTabelJurnal key={j.id} jurnal={j} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
