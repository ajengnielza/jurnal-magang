import type { ReactNode } from "react";

interface KeadaanKosongProps {
  judul: string;
  children?: ReactNode;
}

export default function KeadaanKosong({
  judul,
  children,
}: KeadaanKosongProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center dark:border-slate-600">
      <p className="font-medium">{judul}</p>

      {children && (
        <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {children}
        </div>
      )}
    </div>
  );
}