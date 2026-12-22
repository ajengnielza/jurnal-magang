
import type { Jurnal } from "../../api/types";
import type { Arah, SortJurnal } from "../../utils/paramJurnal";
import KartuJurnalMentor from "./KartuJurnalMentor";
import TabelJurnalMentor from "./TabelJurnalMentor";

interface DaftarJurnalMentorProps {
  daftar: readonly Jurnal[];
  urut: SortJurnal;
  arah: Arah;
  onUrut: (kolom: SortJurnal) => void;
}

export default function DaftarJurnalMentor({
  daftar,
  urut,
  arah,
  onUrut,
}: DaftarJurnalMentorProps) {
  return (
    <>
      <TabelJurnalMentor
        daftar={daftar}
        urut={urut}
        arah={arah}
        onUrut={onUrut}
      />

      <ul className="space-y-3 md:hidden">
        {daftar.map((j) => (
          <KartuJurnalMentor key={j.id} jurnal={j} />
        ))}
      </ul>
    </>
  );
}
