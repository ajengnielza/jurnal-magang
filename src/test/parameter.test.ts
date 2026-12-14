
import { describe, expect, it } from "vitest";
import {
  bacaBilanganPositif,
  bacaFilterStatus,
  bacaHalaman,
  bacaId,
} from "../utils/parameter";

describe("bacaBilanganPositif", () => {
  it.each([
    ["1", 1],
    ["10", 10],
    ["5", 5],
  ])("menerima %s sampai batas 10", (teks, harapan) => {
    expect(bacaBilanganPositif(teks, 10)).toBe(harapan);
  });

  it.each([
    "11",
    "0",
    "-1",
    "1.5",
    "1e3",
    "007",
    " 5",
    "abc",
    "",
  ])("menolak %j", (teks) => {
    expect(bacaBilanganPositif(teks, 10)).toBeNull();
  });

  it("menolak null dan undefined", () => {
    expect(bacaBilanganPositif(null, 10)).toBeNull();
    expect(bacaBilanganPositif(undefined, 10)).toBeNull();
  });
});

describe("bacaId", () => {
  it("menerima batas atas integer PostgreSQL", () => {
    expect(bacaId("2147483647")).toBe(2147483647);
  });

  it("menolak satu di atas batas", () => {
    expect(bacaId("2147483648")).toBeNull();
  });
});

describe("bacaHalaman", () => {
  it("tanpa parameter jatuh ke 1", () => {
    expect(bacaHalaman(null)).toBe(1);
  });

  it("menerima halaman valid", () => {
    expect(bacaHalaman("2")).toBe(2);
  });
});

describe("bacaFilterStatus", () => {
  it.each(["belum", "disetujui", "revisi"])(
    "mengenali status %s",
    (status) => {
      expect(bacaFilterStatus(status)).toBe(status);
    },
  );

  it.each([null, "admin", "semua", "toString", ""])(
    "nilai %j berarti semua",
    (nilai) => {
      expect(bacaFilterStatus(nilai)).toBe("semua");
    },
  );
});
