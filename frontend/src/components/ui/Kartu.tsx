
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

interface KartuProps {
  judul: string;
  className?: string;
  children: ReactNode;
}

export default function Kartu({
  judul,
  className,
  children,
}: KartuProps) {
  return (
    <section
      className={cn(
        "mb-5 rounded-lg border border-neutral-200 bg-white p-5 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
        className,
      )}
    >
      <h2 className="mb-4 text-[1.1rem] font-semibold text-slate-900 dark:text-slate-100">
        {judul}
      </h2>

      <div>{children}</div>
    </section>
  );
}
