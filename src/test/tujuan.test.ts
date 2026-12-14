
import { describe, expect, it } from "vitest";
import { adalahSesiBerakhir, ambilTujuan } from "../auth/tujuan";

describe("ambilTujuan", () => {
  it.each([
    [{ dari: "/jurnal?halaman=2" }, "/jurnal?halaman=2"],
    [{ dari: "/jurnal?x=1" }, "/jurnal?x=1"],
    [undefined, "/jurnal"],
    [{}, "/jurnal"],
    [{ dari: "" }, "/jurnal"],
    [{ dari: 42 }, "/jurnal"],
    [{ dari: "//evil.com" }, "/jurnal"],
    [{ dari: "https://evil.com" }, "/jurnal"],
    [{ dari: "/\\evil.com" }, "/jurnal"],
    [{ dari: "/login" }, "/jurnal"],
    [{ dari: "/\t/evil.com" }, "/jurnal"],
  ])("state %j menghasilkan %s", (state, harapan) => {
    expect(ambilTujuan(state)).toBe(harapan);
  });
});

describe("adalahSesiBerakhir", () => {
  it("benar hanya bila sesiBerakhir tepat true", () => {
    expect(adalahSesiBerakhir({ sesiBerakhir: true })).toBe(true);
    expect(adalahSesiBerakhir({ sesiBerakhir: "true" })).toBe(false);
    expect(adalahSesiBerakhir(undefined)).toBe(false);
  });
});
