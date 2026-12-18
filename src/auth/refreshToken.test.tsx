
import { screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ambilJurnalSaya, ambilSemuaJurnal } from "../api/jurnal";
import HalamanMentorJurnal from "../pages/HalamanMentorJurnal";
import {
  API,
  daftarRespons,
  jurnalContoh,
  responError,
  responMe,
  responRefresh,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import RutePrivat from "./RutePrivat";

const kedaluwarsa = () =>
  HttpResponse.json(
    responError("TOKEN_EXPIRED", "Token kedaluwarsa"),
    { status: 401 },
  );

describe("refresh token otomatis", () => {
  it("memperbarui token lalu mengulang permintaan dengan token baru", async () => {
    let jumlahRefresh = 0;
    let credentials: RequestCredentials | undefined;
    const header: { nilai?: string | null } = {};

    const fetchAsli = globalThis.fetch;

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((input, init) => {
        credentials = init?.credentials;
        return fetchAsli(input, init);
      });

    try {
      server.use(
        http.get(`${API}/jurnal`, kedaluwarsa, { once: true }),
        http.get(`${API}/jurnal`, ({ request }) => {
          header.nilai = request.headers.get("Authorization");

          return HttpResponse.json(
            daftarRespons([
              jurnalContoh({ kegiatan: "Jurnal setelah refresh" }),
            ]),
          );
        }),
        http.post(`${API}/auth/refresh`, () => {
          jumlahRefresh += 1;

          return HttpResponse.json(responRefresh("token-baru"));
        }),
      );

      renderDenganProvider(<HalamanMentorJurnal />, {
        rute: "/mentor/jurnal",
      });

      const tabel = await screen.findByRole("table");

      expect(
        await within(tabel).findByText("Jurnal setelah refresh"),
      ).toBeInTheDocument();

      expect(jumlahRefresh).toBe(1);
      expect(header.nilai).toBe("Bearer token-baru");
      expect(credentials).toBe("include");
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("401 selain TOKEN_EXPIRED tidak memicu refresh", async () => {
    let jumlahRefresh = 0;

    server.use(
      http.get(`${API}/jurnal`, () =>
        HttpResponse.json(
          responError("INVALID_TOKEN", "Token tidak valid"),
          { status: 401 },
        ),
      ),
      http.post(`${API}/auth/refresh`, () => {
        jumlahRefresh += 1;
        return HttpResponse.json(responRefresh());
      }),
    );

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: "/mentor/jurnal",
    });

    await screen.findByRole("alert");

    expect(jumlahRefresh).toBe(0);
  });

  it("kembali ke login saat refresh juga gagal", async () => {
    let jumlahRefresh = 0;

    server.use(
      http.post(`${API}/auth/refresh`, () => {
        jumlahRefresh += 1;

        return jumlahRefresh === 1
          ? HttpResponse.json(responRefresh())
          : HttpResponse.json(
              responError("REFRESH_TOKEN_INVALID", "Sesi berakhir"),
              { status: 401 },
            );
      }),
      http.get(`${API}/me`, () =>
        HttpResponse.json(responMe("mentor")),
      ),
      http.get(`${API}/jurnal`, kedaluwarsa),
    );

    renderDenganProvider(
      <Routes>
        <Route path="/login" element={<p>Halaman Login</p>} />
        <Route element={<RutePrivat />}>
          <Route
            path="/mentor/jurnal"
            element={<HalamanMentorJurnal />}
          />
        </Route>
      </Routes>,
      {
        rute: "/mentor/jurnal",
        denganAuth: true,
      },
    );

    expect(
      await screen.findByText("Halaman Login"),
    ).toBeInTheDocument();

    expect(jumlahRefresh).toBe(2);
  });

  it("dua permintaan serentak yang kedaluwarsa hanya memicu satu pemanggilan refresh", async () => {
    let jumlahRefresh = 0;

    server.use(
      http.get(`${API}/jurnal`, kedaluwarsa, { once: true }),
      http.get(`${API}/me/jurnal`, kedaluwarsa, { once: true }),
      http.post(`${API}/auth/refresh`, async () => {
        jumlahRefresh += 1;

        await delay(50);

        return HttpResponse.json(responRefresh());
      }),
    );

    const [mentor, saya] = await Promise.all([
      ambilSemuaJurnal({ page: 1, limit: 10 }),
      ambilJurnalSaya({ halaman: 1, batas: 5 }),
    ]);

    expect(mentor.daftar).toHaveLength(2);
    expect(saya.daftar).toHaveLength(2);
    expect(jumlahRefresh).toBe(1);
  });
});
