
import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import {
  API,
  responError,
  responLogin,
} from "../test/handlers";
import { renderDenganProvider } from "../test/render";
import { server } from "../test/server";
import HalamanLogin from "./HalamanLogin";

function renderLogin() {
  return renderDenganProvider(
    <Routes>
      <Route path="/login" element={<HalamanLogin />} />
      <Route path="/jurnal" element={<p>Halaman Jurnal</p>} />
    </Routes>,
    { rute: "/login", denganAuth: true },
  );
}

async function isiLaluKirim(
  user: UserEvent,
  email: string,
  password: string,
) {
  await user.type(await screen.findByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole("button", { name: /masuk/i }));
}

describe("HalamanLogin", () => {
  it("menampilkan pesan umum ketika login gagal karena email atau password salah", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          responError("UNAUTHORIZED", "Email atau password salah"),
          { status: 401 },
        ),
      ),
    );

    const { user } = renderLogin();

    await isiLaluKirim(user, "peserta@contoh.id", "rahasia123");

    expect(
      await screen.findByText("Email atau password salah."),
    ).toBeInTheDocument();
  });

  it("berpindah ke halaman jurnal setelah login berhasil", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(responLogin("peserta")),
      ),
    );

    const { user } = renderLogin();

    await isiLaluKirim(user, "peserta@contoh.id", "rahasia123");

    expect(
      await screen.findByText("Halaman Jurnal"),
    ).toBeInTheDocument();
  });

  it("menolak format email tidak valid tanpa mengirim request login", async () => {
    let jumlahLogin = 0;

    server.use(
      http.post(`${API}/auth/login`, () => {
        jumlahLogin += 1;
        return HttpResponse.json(responLogin());
      }),
    );

    const { user } = renderLogin();

    await user.type(
      await screen.findByLabelText(/email/i),
      "bukan-email",
    );
    await user.type(
      screen.getByLabelText(/password/i),
      "rahasia123",
    );
    await user.click(screen.getByRole("button", { name: /masuk/i }));

    expect(jumlahLogin).toBe(0);
  });
});
