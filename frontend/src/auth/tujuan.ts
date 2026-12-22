
const BAWAAN = "/jurnal";

function adalahPathInternal(teks: string): boolean {
  if (!teks.startsWith("/")) return false;
  if (teks.startsWith("//") || teks.startsWith("/\\")) return false;
  if (teks.startsWith("/login")) return false;

  return !Array.from(teks).some((c) => {
    const kode = c.charCodeAt(0);
    return kode < 32 || kode === 127;
  });
}

export function ambilTujuan(state: unknown, bawaan = BAWAAN): string {
  if (typeof state !== "object" || state === null || !("dari" in state)) {
    return bawaan;
  }

  const { dari } = state;

  if (typeof dari !== "string" || !adalahPathInternal(dari)) {
    return bawaan;
  }

  return dari;
}

export function adalahSesiBerakhir(state: unknown): boolean {
  return (
    typeof state === "object" &&
    state !== null &&
    "sesiBerakhir" in state &&
    state.sesiBerakhir === true
  );
}
