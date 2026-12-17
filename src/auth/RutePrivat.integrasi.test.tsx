
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { sesiAktif } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import RutePrivat from "./RutePrivat";

function renderApp() {
  return renderDenganProvider(
    <Routes>
      <Route path="/login" element={<p>Halaman Login</p>} />

      <Route element={<RutePrivat />}>
        <Route path="/jurnal" element={<p>Isi Jurnal</p>} />
      </Route>
    </Routes>,
    { rute: "/jurnal", denganAuth: true },
  );
}

describe("RutePrivat + AuthProvider asli", () => {
  it("memulihkan sesi saat halaman dibuka: refresh lalu me, tanpa terlempar ke login", async () => {
    server.use(...sesiAktif("peserta"));

    renderApp();

    expect(
      await screen.findByText("Isi Jurnal"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Halaman Login"),
    ).not.toBeInTheDocument();
  });

  it("tanpa sesi, pengguna diarahkan ke login", async () => {
    // Handler refresh bawaan menjawab 401.
    renderApp();

    expect(
      await screen.findByText("Halaman Login"),
    ).toBeInTheDocument();
  });
});
