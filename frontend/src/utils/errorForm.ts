
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "../api/errors";
import { kodeLaporan, pesanUntukPengguna } from "../api/pesan";

function pesanDenganLaporan(error: ApiError): string {
  const laporan = kodeLaporan(error);
  return laporan
    ? `${pesanUntukPengguna(error)} ${laporan}`
    : pesanUntukPengguna(error);
}

export function terapkanErrorServer<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  kolomDikenal: readonly Path<T>[]
): void {
  if (error.kode !== "VALIDATION_ERROR") {
    setError("root.server", { message: pesanDenganLaporan(error) });
    return;
  }

  const umum: string[] = [];
  let adaKolom = false;

  for (const d of error.detail) {
    const kolom = kolomDikenal.find((k) => k === d.field);

    if (kolom !== undefined) {
      setError(
        kolom,
        { type: "server", message: d.pesan },
        { shouldFocus: !adaKolom }
      );
      adaKolom = true;
    } else {
      umum.push(`${d.field}: ${d.pesan}`);
    }
  }

  if (umum.length > 0) {
    setError("root.server", { message: umum.join("; ") });
  } else if (!adaKolom) {
    setError("root.server", { message: pesanDenganLaporan(error) });
  }
}
