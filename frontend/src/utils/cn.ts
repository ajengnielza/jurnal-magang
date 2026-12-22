
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// clsx merangkai kelas dengan kondisi.
// twMerge menyelesaikan bentrokan kelas Tailwind.
// Kelas dari CSS Modules tetap dilewatkan apa adanya.
export function cn(...input: ClassValue[]): string {
  return twMerge(clsx(input));
}
