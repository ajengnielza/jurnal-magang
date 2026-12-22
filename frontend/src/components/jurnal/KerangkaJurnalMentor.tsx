
import BarisSkeleton from "../ui/BarisSkeleton";
import KartuSkeleton from "../ui/KartuSkeleton";

const KOLOM = ["Tanggal", "Peserta", "Kegiatan", "Status", "Aksi"];

export default function KerangkaJurnalMentor() {
  return (
    <div aria-hidden="true">
      <table className="hidden w-full text-left text-sm md:table">
        <thead className="bg-slate-100 dark:bg-slate-700">
          <tr>
            {KOLOM.map((label) => (
              <th key={label} scope="col" className="px-3 py-2 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <BarisSkeleton kolom={KOLOM.length} baris={5} />
        </tbody>
      </table>

      <div className="md:hidden">
        <KartuSkeleton jumlah={4} />
      </div>
    </div>
  );
}
