
import { bacaFilterStatus } from "../../utils/parameter";
import type { FilterStatus } from "../../utils/parameter";
import { KELAS_INPUT } from "../ui/kelasInput";

interface FilterStatusJurnalProps {
  nilai: FilterStatus;
  onUbah: (nilai: FilterStatus) => void;
}

export default function FilterStatusJurnal({
  nilai,
  onUbah,
}: FilterStatusJurnalProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      Status review

      <select
        className={KELAS_INPUT}
        value={nilai}
        onChange={(e) => onUbah(bacaFilterStatus(e.target.value))}
      >
        <option value="semua">Semua</option>
        <option value="belum">Belum direview</option>
        <option value="disetujui">Disetujui</option>
        <option value="revisi">Perlu revisi</option>
      </select>
    </label>
  );
}
