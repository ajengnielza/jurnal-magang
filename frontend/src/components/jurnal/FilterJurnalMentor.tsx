
import type { FilterStatus } from "../../utils/parameter";
import type { Arah, SortJurnal } from "../../utils/paramJurnal";
import Button from "../ui/Button";
import { KELAS_INPUT } from "../ui/kelasInput";
import FilterStatusJurnal from "./FilterStatusJurnal";

interface FilterJurnalMentorProps {
  status: FilterStatus;
  dari: string | undefined;
  sampai: string | undefined;
  urut: SortJurnal;
  arah: Arah;
  adaFilter: boolean;
  onStatus: (nilai: FilterStatus) => void;
  onDari: (nilai: string) => void;
  onSampai: (nilai: string) => void;
  onUrutArah: (urut: SortJurnal, arah: Arah) => void;
  onReset: () => void;
}

export default function FilterJurnalMentor({
  status,
  dari,
  sampai,
  urut,
  arah,
  adaFilter,
  onStatus,
  onDari,
  onSampai,
  onUrutArah,
  onReset,
}: FilterJurnalMentorProps) {
  return (
    <div
      role="group"
      aria-label="Filter jurnal"
      className="flex flex-wrap items-end gap-4"
    >
      <FilterStatusJurnal nilai={status} onUbah={onStatus} />

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Dari tanggal
        <input
          type="date"
          className={KELAS_INPUT}
          value={dari ?? ""}
          max={sampai}
          onChange={(e) => onDari(e.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Sampai tanggal
        <input
          type="date"
          className={KELAS_INPUT}
          value={sampai ?? ""}
          min={dari}
          onChange={(e) => onSampai(e.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Urut berdasarkan
        <select
          className={KELAS_INPUT}
          value={urut}
          onChange={(e) =>
            onUrutArah(e.target.value as SortJurnal, arah)
          }
        >
          <option value="createdAt">Tanggal</option>
          <option value="statusReview">Status</option>
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Arah urutan
        <select
          className={KELAS_INPUT}
          value={arah}
          onChange={(e) =>
            onUrutArah(urut, e.target.value as Arah)
          }
        >
          <option value="desc">Terbaru / Menurun</option>
          <option value="asc">Terlama / Menaik</option>
        </select>
      </label>

      {adaFilter && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset filter
        </Button>
      )}
    </div>
  );
}
