
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import PilihTema from "./PilihTema";

function aturSistemGelap(gelap: boolean) {
  window.matchMedia = (query: string) =>
    ({
      matches: gelap,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

afterEach(() => {
  aturSistemGelap(false);
});

describe("PilihTema", () => {
  it("memilih Gelap memasang kelas dark dan menyimpan pilihan", async () => {
    const user = userEvent.setup();
    render(<PilihTema />);

    await user.selectOptions(
      screen.getByLabelText("Tema tampilan"),
      "gelap",
    );

    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("tema")).toBe("gelap");
  });

  it("memilih Terang setelah Gelap menghapus kelas dark", async () => {
    const user = userEvent.setup();
    render(<PilihTema />);

    await user.selectOptions(
      screen.getByLabelText("Tema tampilan"),
      "gelap",
    );

    await user.selectOptions(
      screen.getByLabelText("Tema tampilan"),
      "terang",
    );

    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("memulihkan pilihan tersimpan saat dibuka", () => {
    localStorage.setItem("tema", "gelap");
    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("gelap");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("nilai tersimpan yang tidak dikenal jatuh ke Ikuti sistem", () => {
    localStorage.setItem("tema", "lalala");
    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("sistem");
  });

  it("Ikuti sistem mengikuti preferensi gelap dari sistem", () => {
    aturSistemGelap(true);
    render(<PilihTema />);

    expect(screen.getByLabelText("Tema tampilan")).toHaveValue("sistem");
    expect(document.documentElement).toHaveClass("dark");
  });
});
