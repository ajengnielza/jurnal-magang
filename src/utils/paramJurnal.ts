
import type { FilterJurnalApi } from "../api/jurnal";
import type { StatusReview } from "../api/types";
import { bacaFilterStatus, bacaHalaman } from "./parameter";

export const SORT_JURNAL = ["createdAt", "statusReview"] as const;
export const ARAH = ["asc", "desc"] as const;

export type SortJurnal = (typeof SORT_JURNAL)[number];
export type Arah = (typeof ARAH)[number];

export const BATAS_HALAMAN = 10;

export interface ParamJurnal {
  halaman: number;
  urut: SortJurnal;
  arah: Arah;
  status?: StatusReview;
  dari?: string;
  sampai?: string;
}

function anggota<T extends string>(
  daftar: readonly T[],
  nilai: string | null,
): nilai is T {
  return nilai !== null && daftar.some((d) => d === nilai);
}

function tanggalValid(nilai: string | null): string | undefined {
  if (nilai === null || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return undefined;
  }

  const d = new Date(`${nilai}T00:00:00.000Z`);

  if (Number.isNaN(d.getTime())) {
    return undefined;
  }

  return d.toISOString().startsWith(nilai) ? nilai : undefined;
}

export function bacaParamJurnal(p: URLSearchParams): ParamJurnal {
  const urut = p.get("urut");
  const arah = p.get("arah");
  const status = bacaFilterStatus(p.get("status"));

  let dari = tanggalValid(p.get("dari"));
  let sampai = tanggalValid(p.get("sampai"));

  if (dari !== undefined && sampai !== undefined && dari > sampai) {
    dari = undefined;
    sampai = undefined;
  }

  return {
    halaman: bacaHalaman(p.get("halaman")),
    urut: anggota(SORT_JURNAL, urut) ? urut : "createdAt",
    arah: anggota(ARAH, arah) ? arah : "desc",
    status: status === "semua" ? undefined : status,
    dari,
    sampai,
  };
}

type KunciParam = "halaman" | "urut" | "arah" | "status" | "dari" | "sampai";

type Perubahan = Partial<Record<KunciParam, string | undefined>>;

export function ubahParam(
  lama: URLSearchParams,
  perubahan: Perubahan,
  opsi: { resetHalaman?: boolean } = {},
): URLSearchParams {
  const baru = new URLSearchParams(lama);

  for (const [kunci, nilai] of Object.entries(perubahan)) {
    if (nilai === undefined || nilai === "") {
      baru.delete(kunci);
    } else {
      baru.set(kunci, nilai);
    }
  }

  if (opsi.resetHalaman) {
    baru.delete("halaman");
  }

  return baru;
}

export function keFilterApi(p: ParamJurnal): FilterJurnalApi {
  return {
    page: p.halaman,
    limit: BATAS_HALAMAN,
    sortBy: p.urut,
    order: p.arah === "asc" ? "ASC" : "DESC",
    statusReview: p.status,
    from: p.dari,
    to: p.sampai,
  };
}
