
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Peserta } from "../../api/types";
import { useAuth } from "../../auth/useAuth";
import { penggunaUji } from "../../test/data";
import AppShell from "./AppShell";

vi.mock("../../auth/useAuth");

function aturAuth(
  role: Peserta["role"],
  keluar = vi.fn().mockResolvedValue(undefined),
) {
  vi.mocked(useAuth).mockReturnValue({
    auth: {
      status: "masuk",
      pengguna: penggunaUji(role),
    },
    masuk: vi.fn(),
    keluar,
  });

  return keluar;
}

function renderShell() {
  return render(
    <MemoryRouter initialEntries={["/jurnal"]}>
      <Routes>
        <Route path="/login" element={<p>Halaman login</p>} />

        <Route element={<AppShell />}>
          <Route path="jurnal" element={<p>Isi halaman</p>} />
          <Route path="profil" element={<p>Halaman profil</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("AppShell", () => {
  beforeEach(() => {
    aturAuth("peserta");
  });

  it("menu ponsel tertutup di awal, lalu terbuka dan tertutup lagi", async () => {
    const user = userEvent.setup();
    renderShell();

    const tombol = screen.getByRole("button", { name: "Buka menu" });

    expect(tombol).toHaveAttribute("aria-expanded", "false");

    await user.click(tombol);

    expect(
      screen.getByRole("button", { name: "Tutup menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Tutup menu" }));

    expect(
      screen.getByRole("button", { name: "Buka menu" }),
    ).toBeInTheDocument();
  });

  it("menu tertutup setelah tautan dipilih dan halaman berpindah", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Buka menu" }));
    await user.click(screen.getByRole("link", { name: "Profil" }));

    expect(screen.getByText("Halaman profil")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Buka menu" }),
    ).toBeInTheDocument();
  });

  it("menyediakan tautan lompat yang menuju konten", () => {
    renderShell();

    expect(
      screen.getByRole("link", { name: "Lompat ke konten" }),
    ).toHaveAttribute("href", "#konten");

    expect(screen.getByRole("main")).toHaveAttribute("id", "konten");
  });

  it("menampilkan isi halaman di dalam konten utama", () => {
    renderShell();

    expect(
      within(screen.getByRole("main")).getByText("Isi halaman"),
    ).toBeInTheDocument();
  });

  it("menampilkan nama pengguna yang sedang masuk", () => {
    renderShell();

    expect(screen.getByText("Peserta Uji")).toBeInTheDocument();
  });

  it("peserta tidak melihat menu Panel Mentor", () => {
    renderShell();

    expect(
      screen.queryByRole("link", { name: "Panel Mentor" }),
    ).not.toBeInTheDocument();
  });

  it("mentor melihat menu Panel Mentor", () => {
    aturAuth("mentor");
    renderShell();

    expect(
      screen.getByRole("link", { name: "Panel Mentor" }),
    ).toBeInTheDocument();
  });

  it("Keluar memanggil keluar lalu menuju halaman login", async () => {
    const user = userEvent.setup();
    const keluar = aturAuth("peserta");

    renderShell();

    await user.click(screen.getByRole("button", { name: "Keluar" }));

    expect(keluar).toHaveBeenCalledTimes(1);

    expect(
      await screen.findByText("Halaman login"),
    ).toBeInTheDocument();
  });

  it("navigasi utama memiliki nama yang aksesibel", () => {
    renderShell();

    expect(
      screen.getByRole("navigation", { name: "Utama" }),
    ).toBeInTheDocument();
  });
});
