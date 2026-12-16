import { screen, within, waitFor} from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, daftarRespons, responError,  jurnalContoh, } from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import HalamanMentorJurnal from "./HalamanMentorJurnal";

const RUTE = "/mentor/jurnal";
const kosong = daftarRespons([]);

// Menangkap URL permintaan ke API. Pakai objek penampung, bukan `let`:
// TypeScript menganggap `let x: URL | undefined` yang diisi dari fungsi lain sebagai `never` setelah await.
function tangkapPermintaan() {
  const tangkap: { url?: URL } = {};
  server.use(
    http.get(`${API}/jurnal`, ({ request }) => {
      tangkap.url = new URL(request.url);
      return HttpResponse.json(kosong);
    }),
  );
  return tangkap;
}

describe("HalamanMentorJurnal", () => {

it("judul 200 karakter tetap tampil utuh di DOM", async () => {
  const panjang = "Kegiatan".repeat(25);

  server.use(
    http.get(`${API}/jurnal`, () =>
      HttpResponse.json(daftarRespons([jurnalContoh({ kegiatan: panjang })])),
    ),
  );

  renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

  const tabel = await screen.findByRole("table");
  expect(await within(tabel).findByText(panjang)).toBeInTheDocument();
});

it("keadaan memuat bertahan selama respons lambat", async () => {
  server.use(
    http.get(`${API}/jurnal`, async () => {
      await delay(300);
      return HttpResponse.json(daftarRespons([jurnalContoh()]));
    }),
  );

  renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

  expect(screen.getByRole("status")).toHaveTextContent(/memuat jurnal/i);
  expect(screen.queryByRole("table")).not.toBeInTheDocument();

  expect(
    await screen.findByRole("table", {}, { timeout: 3000 }),
  ).toBeInTheDocument();
});

  it("menampilkan data dari API", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    // Tabel dan daftar kartu sama-sama ada di DOM (jsdom tidak menyembunyikan lewat CSS),
    // jadi cari di dalam tabel supaya hanya satu elemen yang cocok
    const tabel = await screen.findByRole("table");
    expect(await within(tabel).findByText("Latihan MSW untuk API palsu")).toBeInTheDocument();
    expect(within(tabel).getByText("Perlu revisi")).toBeInTheDocument();
  });

  it("menampilkan keadaan memuat lebih dulu, lalu hasilnya diumumkan", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    // belum ada await: yang diperiksa adalah keadaan SEBELUM respons datang
    expect(screen.getByRole("status")).toHaveTextContent(/memuat jurnal/i);

    // selesaikan apa yang dimulai, supaya tidak ada permintaan yang menggantung saat tes berakhir
    await screen.findByRole("table");
    expect(screen.getByRole("status")).toHaveTextContent("Menampilkan 2 dari 2 jurnal.");
  });

  it("menampilkan pesan error beserta kode laporan dan tombol coba lagi saat server gagal", async () => {
    server.use(
      http.get(`${API}/jurnal`, () =>
        HttpResponse.json(responError("INTERNAL_ERROR", "Gagal"), { status: 500 }),
      ),
    );

    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    const peringatan = await screen.findByRole("alert");
    expect(peringatan).toHaveTextContent(/kesalahan di server/i);
    expect(peringatan).toHaveTextContent("req-uji-1"); // kode laporan dari requestId
    expect(within(peringatan).getByRole("button", { name: /coba lagi/i })).toBeInTheDocument();
  });

  it("menampilkan pesan akses ditolak saat server menjawab 403", async () => {
    server.use(
      http.get(`${API}/jurnal`, () =>
        HttpResponse.json(responError("FORBIDDEN", "Dilarang"), { status: 403 }),
      ),
    );

    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    expect(await screen.findByRole("alert")).toHaveTextContent(/tidak memiliki akses/i);
  });

  it("tombol coba lagi mengambil ulang dan menampilkan data", async () => {
    // jawaban pertama gagal (sekali saja), permintaan berikutnya memakai handler bawaan
    server.use(
      http.get(
        `${API}/jurnal`,
        () => HttpResponse.json(responError("INTERNAL_ERROR", "Gagal"), { status: 500 }),
        { once: true },
      ),
    );

    const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    await user.click(await screen.findByRole("button", { name: /coba lagi/i }));

    const tabel = await screen.findByRole("table");
    expect(await within(tabel).findByText("Latihan MSW untuk API palsu")).toBeInTheDocument();
  });

  it("membedakan kosong karena filter dari kosong total", async () => {
    server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(kosong)));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: `${RUTE}?status=revisi` });

    expect(await screen.findByText(/tidak ada jurnal yang cocok/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /hapus filter/i })).toBeInTheDocument();
  });

  it("menampilkan keadaan kosong biasa saat memang belum ada data", async () => {
    server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(kosong)));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    expect(await screen.findByText(/belum ada jurnal/i)).toBeInTheDocument();
    expect(screen.queryByText(/tidak ada jurnal yang cocok/i)).not.toBeInTheDocument();
  });

  it("mengirim filter URL ke API dengan nama parameter milik API", async () => {
    const tangkap = tangkapPermintaan();

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?status=revisi&urut=statusReview&arah=asc&halaman=2&dari=2026-03-01&sampai=2026-03-31`,
    });
    await screen.findByText(/tidak ada jurnal yang cocok/i);

    const p = tangkap.url?.searchParams;
    expect(p?.get("statusReview")).toBe("revisi");
    expect(p?.get("sortBy")).toBe("statusReview");
    expect(p?.get("order")).toBe("ASC");
    expect(p?.get("page")).toBe("2");
    expect(p?.get("limit")).toBe("10");
    expect(p?.get("from")).toBe("2026-03-01");
    expect(p?.get("to")).toBe("2026-03-31");
  });

  it("parameter URL berbahaya tidak sampai ke API", async () => {
    const tangkap = tangkapPermintaan();

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?urut=password&status=admin&halaman=-5&dari=2026-02-31`,
    });
    await screen.findByText(/belum ada jurnal|tidak ada jurnal yang cocok/i);

    const p = tangkap.url?.searchParams;
    expect(p?.get("sortBy")).toBe("createdAt");
    expect(p?.get("order")).toBe("DESC");
    expect(p?.get("statusReview")).toBeNull();
    expect(p?.get("from")).toBeNull();
    expect(p?.get("page")).toBe("1");
  });

it("review: mengirim body yang benar, menutup form, dan mengambil ulang daftar", async () => {
  let jumlahDaftar = 0;
  const kirim: { body?: unknown } = {};

  server.use(
    http.get(`${API}/jurnal`, () => {
      jumlahDaftar += 1;
      return HttpResponse.json(daftarRespons([jurnalContoh()]));
    }),
    http.patch(`${API}/jurnal/1/review`, async ({ request }) => {
      kirim.body = await request.json();

      return HttpResponse.json({
        sukses: true,
        pesan: "Review tersimpan",
        data: jurnalContoh({
          statusReview: "disetujui",
          catatanMentor: "Sudah bagus sekali",
        }),
      });
    }),
  );

  const { user } = renderDenganProvider(<HalamanMentorJurnal />, {
    rute: RUTE,
  });

  const tabel = await screen.findByRole("table");

  await user.click(
    await within(tabel).findByRole("button", { name: /review/i }),
  );

  await user.selectOptions(
    within(tabel).getByLabelText("Status review"),
    "disetujui",
  );

  await user.type(
    within(tabel).getByLabelText(/catatan mentor/i),
    "Sudah bagus sekali",
  );

  await user.click(
    within(tabel).getByRole("button", { name: "Simpan review" }),
  );

  await waitFor(() => {
    expect(kirim.body).toEqual({
      statusReview: "disetujui",
      catatan: "Sudah bagus sekali",
    });
  });

  await waitFor(() => {
    expect(jumlahDaftar).toBe(2);
  });

  expect(
    within(tabel).queryByRole("button", { name: "Simpan review" }),
  ).not.toBeInTheDocument();
});

});