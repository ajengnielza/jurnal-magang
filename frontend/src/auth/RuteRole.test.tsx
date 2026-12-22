
import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import HalamanMentorJurnal from "../pages/HalamanMentorJurnal";
import Halaman403 from "../pages/Halaman403";
import { penggunaUji } from "../test/data";
import { API, daftarRespons } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import RuteRole from "./RuteRole";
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

function renderRuteMentor() {
  return renderDenganProvider(
    <Routes>
      <Route path="/403" element={<Halaman403 />} />

      <Route element={<RuteRole peran={["mentor"]} />}>
        <Route
          path="/mentor/jurnal"
          element={<HalamanMentorJurnal />}
        />
      </Route>
    </Routes>,
    { rute: "/mentor/jurnal" },
  );
}

describe("RuteRole", () => {
  it("peserta yang membuka rute mentor melihat halaman 403", async () => {
    aturAuth({
      status: "masuk",
      pengguna: penggunaUji("peserta"),
    });

    renderRuteMentor();

    expect(
      await screen.findByRole("heading", { name: /akses ditolak/i }),
    ).toBeInTheDocument();

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("konten mentor tidak meminta data untuk peserta", async () => {
    let jumlahPermintaan = 0;

    server.use(
      http.get(`${API}/jurnal`, () => {
        jumlahPermintaan += 1;
        return HttpResponse.json(daftarRespons([]));
      }),
    );

    aturAuth({
      status: "masuk",
      pengguna: penggunaUji("peserta"),
    });

    renderRuteMentor();

    expect(
      await screen.findByRole("heading", { name: /akses ditolak/i }),
    ).toBeInTheDocument();

    expect(jumlahPermintaan).toBe(0);
  });

  it("mentor boleh membuka halaman mentor", async () => {
    aturAuth({
      status: "masuk",
      pengguna: penggunaUji("mentor"),
    });

    renderRuteMentor();

    expect(
      await screen.findByRole("heading", { name: /panel mentor/i }),
    ).toBeInTheDocument();
  });
});
