
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

type Tipe = "info" | "sukses" | "peringatan" | "bahaya";

const GAYA_TIPE: Record<Tipe, string> = {
  info: "border-brand/30 bg-brand-50 text-brand-dark dark:border-blue-400/40 dark:bg-blue-950/40 dark:text-blue-200",
  sukses:
    "border-green-300 bg-green-50 text-green-900 dark:border-green-400/40 dark:bg-green-950/40 dark:text-green-200",
  peringatan:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200",
  bahaya:
    "border-danger/30 bg-danger/10 text-danger-dark dark:border-red-400/40 dark:bg-red-950/40 dark:text-red-200",
};

interface AlertProps {
  tipe: Tipe;
  children: ReactNode;
}

export default function Alert({ tipe, children }: AlertProps) {
  return (
    <div
      role={tipe === "bahaya" ? "alert" : "status"}
      className={cn(
        "mb-2.5 rounded-lg border px-3.5 py-2.5",
        GAYA_TIPE[tipe],
      )}
    >
      {children}
    </div>
  );
}
