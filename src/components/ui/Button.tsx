
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type Varian = "primary" | "secondary" | "danger" | "ghost";
type Ukuran = "sm" | "md";

const GAYA_VARIAN: Record<Varian, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-brand bg-transparent text-brand hover:bg-brand-50 dark:border-blue-300 dark:text-blue-300 dark:hover:bg-slate-700",
  danger: "bg-danger text-white hover:bg-danger-dark",
  ghost: "bg-transparent text-brand hover:bg-brand-50 dark:text-blue-300 dark:hover:bg-slate-700",
};

const GAYA_UKURAN: Record<Ukuran, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Varian;
  size?: Ukuran;
}

export default function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...sisa
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-semibold",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "disabled:cursor-not-allowed disabled:opacity-50",
        GAYA_UKURAN[size],
        GAYA_VARIAN[variant],
        className,
      )}
      {...sisa}
    />
  );
}
