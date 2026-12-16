import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, daftarRespons, jurnalContoh, responError } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import HalamanJurnal from "./HalamanJurnal";

describe("HalamanJurnal (jurnal saya)", () => {
  it("menampilkan keadaan memuat lebih dulu, lalu daftar jurnal", async () => {
    renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

    expect(screen.getByRole("status")).toHaveTextContent(/memuat/i);

    expect(await screen.findByText("Belajar Vitest dan Testing Library")).toBeInTheDocument();
    expect(screen.getByText("Latihan MSW untuk API palsu")).toBeInTheDocument();
  });

  it("menampilkan error dan tombol coba lagi saat server gagal", async () => {
    server.use(
      http.get(`${API}/me/jurnal`, () =>
        HttpResponse.json(responError("INTERNAL_ERROR", "Gagal"), { status: 500 }),
      ),
    );

    renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

    expect(await screen.findByRole("alert")).toHaveTextContent(/kesalahan di server/i);
    expect(screen.getByRole("button", { name: /coba lagi/i })).toBeInTheDocument();
  });

  it("menampilkan ajakan menulis jurnal pertama saat belum ada data", async () => {
    server.use(http.get(`${API}/me/jurnal`, () => HttpResponse.json(daftarRespons([]))));

    renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal" });

    expect(await screen.findByText(/belum ada jurnal/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /tulis jurnal pertamamu/i })).toBeInTheDocument();
  });

  it("mengirim nomor halaman dan batas ke API", async () => {
    const tangkap: { url?: URL } = {};
    server.use(
      http.get(`${API}/me/jurnal`, ({ request }) => {
        tangkap.url = new URL(request.url);
        return HttpResponse.json(daftarRespons([jurnalContoh()], { page: 2, limit: 5 }));
      }),
    );

    renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal?halaman=2" });
    await screen.findByText("Belajar Vitest dan Testing Library");

    expect(tangkap.url?.searchParams.get("page")).toBe("2");
    expect(tangkap.url?.searchParams.get("limit")).toBe("5");
  });

  it("nomor halaman yang tidak masuk akal jatuh ke halaman 1", async () => {
    const tangkap: { url?: URL } = {};
    server.use(
      http.get(`${API}/me/jurnal`, ({ request }) => {
        tangkap.url = new URL(request.url);
        return HttpResponse.json(daftarRespons([jurnalContoh()]));
      }),
    );

    renderDenganProvider(<HalamanJurnal />, { rute: "/jurnal?halaman=abc" });
    await screen.findByText("Belajar Vitest dan Testing Library");

    expect(tangkap.url?.searchParams.get("page")).toBe("1");
  });
});