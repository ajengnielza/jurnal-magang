
import { BASE_URL } from "../config";
import { ApiError, adalahKode, bacaErrorBody } from "./errors";
import type { RefreshResponse } from "./types";

type Metode = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type NilaiQuery = string | number | boolean | undefined;

interface OpsiRequest {
  body?: unknown;
  query?: Record<string, NilaiQuery>;
  signal?: AbortSignal;
}

// Access token hanya disimpan di memori.
// Refresh token disimpan di HttpOnly Cookie.
let accessToken: string | null = null;

// Promise refresh yang sedang berjalan dibagikan ke semua permintaan.
let sedangRefresh: Promise<string> | null = null;

// Handler untuk memberi tahu AuthProvider ketika sesi berakhir.
let tanganiSesiBerakhir: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setSesiBerakhirHandler(
  fn: (() => void) | null,
): void {
  tanganiSesiBerakhir = fn;
}

function buatUrl(
  path: string,
  query?: Record<string, NilaiQuery>,
): string {
  const url = new URL(BASE_URL + path, window.location.origin);

  for (const [kunci, nilai] of Object.entries(query ?? {})) {
    if (nilai !== undefined) {
      url.searchParams.set(kunci, String(nilai));
    }
  }

  return url.toString();
}

// Mengirim satu permintaan tanpa mekanisme pengulangan.
async function kirim<T>(
  metode: Metode,
  path: string,
  opsi: OpsiRequest = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json, */*",
  };

  if (opsi.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (accessToken !== null) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res: Response;

  try {
    console.log("CREDENTIALS YANG DIKIRIM:", "include");
    res = await fetch(buatUrl(path, opsi.query), {
      method: metode,
      headers,
      body:
        opsi.body !== undefined
          ? JSON.stringify(opsi.body)
          : undefined,
      signal: opsi.signal,
      credentials: "include",
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }

    throw new ApiError(
      "Tidak dapat terhubung ke server",
      0,
      "NETWORK_ERROR",
    );
  }

  const requestId = res.headers.get("X-Request-Id") ?? undefined;
  const teks = await res.text();

  let json: unknown = null;

  if (teks !== "") {
    try {
      json = JSON.parse(teks);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const info = bacaErrorBody(json);

    throw new ApiError(
      info?.pesan ?? "Respons server tidak dikenali",
      res.status,
      info?.kode ?? "BAD_RESPONSE",
      info?.detail ?? [],
      info?.requestId ?? requestId,
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  if (json === null) {
    throw new ApiError(
      "Server tidak mengirim JSON yang valid",
      res.status,
      "BAD_RESPONSE",
      [],
      requestId,
    );
  }

  return json as T;
}

// Single-flight: semua permintaan yang membutuhkan refresh
// akan menunggu Promise yang sama.
export function refreshSekali(): Promise<string> {
  if (sedangRefresh === null) {
    sedangRefresh = (async () => {
      try {
        const body = await kirim<RefreshResponse>(
          "POST",
          "/auth/refresh",
        );

        accessToken = body.data.accessToken;

        return body.data.accessToken;
      } finally {
        sedangRefresh = null;
      }
    })();
  }

  return sedangRefresh;
}

// Mengirim permintaan dan mengulangnya maksimal satu kali
// jika server mengembalikan TOKEN_EXPIRED.
export async function request<T>(
  metode: Metode,
  path: string,
  opsi: OpsiRequest = {},
): Promise<T> {
  try {
    return await kirim<T>(metode, path, opsi);
  } catch (err) {
    // Hanya TOKEN_EXPIRED yang boleh memicu penyegaran.
    if (!adalahKode(err, "TOKEN_EXPIRED")) {
      throw err;
    }

    try {
      await refreshSekali();
    } catch (errRefresh) {
      // Hanya respons 401 yang berarti sesi benar-benar berakhir.
      if (
        errRefresh instanceof ApiError &&
        errRefresh.status === 401
      ) {
        accessToken = null;
        tanganiSesiBerakhir?.();
      }

      throw errRefresh;
    }

    // Ulangi permintaan awal tepat satu kali.
    return kirim<T>(metode, path, opsi);
  }
}
