
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export type BadgeVariasi = "netral" | "sukses" | "peringatan" | "bahaya";

const GAYA_VARIAN: Record<BadgeVariasi, string> = {
  netral: "bg-[#e5e7eb] text-[#1f2937]",
  sukses: "bg-[#dcfce7] text-[#166534]",
  peringatan: "bg-[#fef3c7] text-[#92400e]",
  bahaya: "bg-[#fee2e2] text-[#991b1b]",
};

interface BadgeProps {
  variasi?: BadgeVariasi;
  children: ReactNode;
}

export default function Badge({
  variasi = "netral",
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
        GAYA_VARIAN[variasi],
      )}
    >
      {children}
    </span>
  );
}
