
import type { StatusReview } from "../../api/types";
import { cn } from "../../utils/cn";

const GAYA: Record<StatusReview, { kelas: string; teks: string }> = {
  belum: {
    kelas: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
    teks: "Belum direview",
  },
  disetujui: {
    kelas: "bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-200",
    teks: "Disetujui",
  },
  revisi: {
    kelas: "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-200",
    teks: "Perlu revisi",
  },
};

interface StatusBadgeProps {
  status: StatusReview;
  className?: string;
}

export default function StatusBadge({
  status,
  className,
}: StatusBadgeProps) {
  const g = GAYA[status];

  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
        g.kelas,
        className
      )}
    >
      {g.teks}
    </span>
  );
}
