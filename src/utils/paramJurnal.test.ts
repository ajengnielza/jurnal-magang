import { describe, expect, it } from "vitest";
import { BATAS_HALAMAN, bacaParamJurnal, keFilterApi, ubahParam } from "./paramJurnal";
import type { ParamJurnal } from "./paramJurnal";

const baca = (query: string) => bacaParamJurnal(new URLSearchParams(query));

describe("bacaParamJurnal", () => {
  it("memakai nilai bawaan saat URL kosong", () => {
    expect(baca("")).toEqual({
      halaman: 1,
      urut: "createdAt",
      arah: "desc",
      status: undefined,
      dari: undefined,
      sampai: undefined,
    });
  });


  it("menerima halaman yang valid", () => {
    expect(baca("halaman=3").halaman).toBe(3);
  });


it.each(["1e3", "007", " 3", "1000001"])(
  "halaman=%s (kasus batas) jatuh ke 1",
  (nilai) => {
    expect(baca(`halaman=${nilai}`).halaman).toBe(1);
  },
);

it("halaman tepat di batas atas (1000000) diterima", () => {
  expect(baca("halaman=1000000").halaman).toBe(1000000);
});


  it.each(["-5", "abc", "2.5", "0", ""])("halaman=%s jatuh ke 1", (nilai) => {
    expect(baca(`halaman=${nilai}`).halaman).toBe(1);
  });

  it("menolak kolom urut di luar whitelist", () => {
    expect(baca("urut=password").urut).toBe("createdAt");
  });

  it("menerima kolom urut yang sah", () => {
    expect(baca("urut=statusReview").urut).toBe("statusReview");
  });

  it("menolak arah di luar whitelist", () => {
    expect(baca("arah=sideways").arah).toBe("desc");
  });

  it("menerima arah yang sah", () => {
    expect(baca("arah=asc").arah).toBe("asc");
  });

  it("menolak status di luar whitelist", () => {
    expect(baca("status=admin").status).toBeUndefined();
  });

  it("menerima status yang sah", () => {
    expect(baca("status=revisi").status).toBe("revisi");
  });

  it("status 'semua' berarti tanpa filter", () => {
    expect(baca("status=semua").status).toBeUndefined();
  });

  it("parameter ganda: yang pertama dipakai", () => {
    expect(baca("status=revisi&status=disetujui").status).toBe("revisi");
  });

  it.each(["2026-02-31", "2026-02-29", "bukan-tanggal", "2026-13-01"])(
    "tanggal tidak nyata %s ditolak",
    (nilai) => {
      expect(baca(`dari=${nilai}`).dari).toBeUndefined();
    },
  );

  it.each(["2026-03-01", "2028-02-29"])("tanggal nyata %s diterima", (nilai) => {
    expect(baca(`dari=${nilai}`).dari).toBe(nilai);
  });

  it("rentang terbalik (dari setelah sampai) mengabaikan keduanya", () => {
    const hasil = baca("dari=2026-03-31&sampai=2026-03-01");
    expect(hasil.dari).toBeUndefined();
    expect(hasil.sampai).toBeUndefined();
  });

  it("rentang satu hari (dari sama dengan sampai) diterima", () => {
    const hasil = baca("dari=2026-03-15&sampai=2026-03-15");
    expect(hasil.dari).toBe("2026-03-15");
    expect(hasil.sampai).toBe("2026-03-15");
  });

  it("satu ujung tanggal tidak valid: ujung yang valid tetap dipakai", () => {
    const hasil = baca("dari=2026-03-01&sampai=bukan-tanggal");
    expect(hasil.dari).toBe("2026-03-01");
    expect(hasil.sampai).toBeUndefined();
  });
});

describe("ubahParam", () => {
  it("menghapus kunci saat nilainya undefined", () => {
    const hasil = ubahParam(new URLSearchParams("status=revisi&halaman=3"), { status: undefined });
    expect(hasil.toString()).toBe("halaman=3");
  });

  it("menghapus kunci saat nilainya string kosong", () => {
    const hasil = ubahParam(new URLSearchParams("dari=2026-03-01"), { dari: "" });
    expect(hasil.toString()).toBe("");
  });

  it("resetHalaman menghapus halaman", () => {
    const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "revisi" }, { resetHalaman: true });
    expect(hasil.toString()).toBe("status=revisi");
  });

  it("tanpa resetHalaman, halaman dipertahankan", () => {
    const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "revisi" });
    expect(hasil.get("halaman")).toBe("3");
  });

  it("tidak mengubah objek asal", () => {
    const lama = new URLSearchParams("halaman=3");
    ubahParam(lama, { halaman: "4" });
    expect(lama.get("halaman")).toBe("3");
  });
});

describe("keFilterApi", () => {
  const dasar: ParamJurnal = {
    halaman: 2,
    urut: "statusReview",
    arah: "asc",
    status: "revisi",
    dari: "2026-03-01",
    sampai: "2026-03-31",
  };

  it("menerjemahkan nama parameter URL ke nama parameter API", () => {
    expect(keFilterApi(dasar)).toEqual({
      page: 2,
      limit: BATAS_HALAMAN,
      sortBy: "statusReview",
      order: "ASC",
      statusReview: "revisi",
      from: "2026-03-01",
      to: "2026-03-31",
    });
  });

  it("arah desc menjadi order DESC", () => {
    expect(keFilterApi({ ...dasar, arah: "desc" }).order).toBe("DESC");
  });

  it("filter yang tidak diisi tidak dikirim", () => {
    const hasil = keFilterApi({ halaman: 1, urut: "createdAt", arah: "desc" });
    expect(hasil.statusReview).toBeUndefined();
    expect(hasil.from).toBeUndefined();
    expect(hasil.to).toBeUndefined();
  });
});