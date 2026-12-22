
import { render, screen } from "@testing-library/react";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/errors";
import { penggunaUji } from "../test/data";
import RutePrivat from "./RutePrivat";
import { useAuth } from "./useAuth";

vi.mock("./useAuth");

type StatusUji = ReturnType<typeof useAuth>["auth"];

function aturAuth(auth: StatusUji) {
  vi.mocked(useAuth).mockReturnValue({
    auth,
    masuk: vi.fn(),
    keluar: vi.fn(),
  });
}

function HalamanLoginUji() {
  const lokasi = useLocation();
  const dari =
    (lokasi.state as { dari?: string } | null)?.dari ?? "-";

  return <p>Halaman Login, dari: {dari}</p>;
}

function renderRute(awal = "/jurnal") {
  return render(
    <MemoryRouter initialEntries={[awal]}>
      <Routes>
        <Route path="/login" element={<HalamanLoginUji />} />

        <Route element={<RutePrivat />}>
          <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RutePrivat", () => {
  it("mengarahkan ke login saat belum masuk", () => {
    aturAuth({ status: "keluar" });

    renderRute();

    expect(screen.getByText(/halaman login/i)).toBeInTheDocument();
    expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
  });

  it("mengingat tujuan awal termasuk query saat mengarahkan ke login", () => {
    aturAuth({ status: "keluar" });

    renderRute("/jurnal?halaman=2");

    expect(
      screen.getByText(/dari: \/jurnal\?halaman=2/i),
    ).toBeInTheDocument();
  });

  it("menampilkan isi saat sudah masuk", () => {
    aturAuth({
      status: "masuk",
      pengguna: penggunaUji("peserta"),
    });

    renderRute();

    expect(screen.getByText("Isi Jurnal")).toBeInTheDocument();
  });

  it("tidak mengarahkan ke login selagi sesi masih diperiksa", () => {
    aturAuth({ status: "memeriksa" });

    renderRute();

    expect(screen.queryByText(/halaman login/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Isi Jurnal")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/memeriksa sesi/i);
  });

  it("menampilkan layar galat saat pemeriksaan sesi gagal", () => {
    aturAuth({
      status: "galat",
      error: new ApiError(
        "Gagal memeriksa sesi",
        0,
        "NETWORK_ERROR",
      ),
    });

    renderRute();

    expect(
      screen.getByRole("button", { name: /muat ulang/i }),
    ).toBeInTheDocument();

    expect(screen.queryByText(/halaman login/i)).not.toBeInTheDocument();
  });
});
