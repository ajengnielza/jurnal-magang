
import { useId, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import type { Peran } from "../../auth/context";
import { useAuth } from "../../auth/useAuth";
import { cn } from "../../utils/cn";
import Button from "../ui/Button";
import PilihTema from "./PilihTema";

interface ItemMenu {
  ke: string;
  label: string;
}

const MENU_UMUM: readonly ItemMenu[] = [
  { ke: "/jurnal", label: "Jurnal Saya" },
  { ke: "/profil", label: "Profil" },
];

const MENU_MENTOR: readonly ItemMenu[] = [
  { ke: "/mentor/jurnal", label: "Panel Mentor" },
];

// Menu berdasarkan role pengguna
function menuUntuk(role: Peran): readonly ItemMenu[] {
  return role === "mentor"
    ? [...MENU_UMUM, ...MENU_MENTOR]
    : MENU_UMUM;
}

export default function AppShell() {
  const [terbuka, setTerbuka] = useState(false);
  const idMenu = useId();

  const { auth, keluar } = useAuth();
  const navigate = useNavigate();

  const menu =
    auth.status === "masuk"
      ? menuUntuk(auth.pengguna.role)
      : MENU_UMUM;

  const nama =
    auth.status === "masuk"
      ? auth.pengguna.nama
      : null;

  async function tekanKeluar() {
    setTerbuka(false);
    await keluar();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Tautan lompat untuk pengguna keyboard */}
      <a
        href="#konten"
       className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow dark:focus:bg-slate-800"
      >
        Lompat ke konten
      </a>

      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3 md:flex-nowrap">
          <span className="font-semibold text-brand dark:text-blue-300">
            Jurnal Magang
          </span>

          <button
            type="button"
            className="rounded p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:hidden"
            aria-expanded={terbuka}
            aria-controls={idMenu}
            onClick={() => setTerbuka((t) => !t)}
          >
            <span className="sr-only">
              {terbuka ? "Tutup menu" : "Buka menu"}
            </span>

            <span aria-hidden="true">
              {terbuka ? "✕" : "☰"}
            </span>
          </button>

          <nav
            id={idMenu}
            aria-label="Utama"
            className={cn(
              "w-full flex-col gap-1 pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-4 md:pt-0",
              terbuka ? "flex" : "hidden",
            )}
          >
            {menu.map((m) => (
              <NavLink
                key={m.ke}
                to={m.ke}
                onClick={() => setTerbuka(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded px-3 py-2 text-sm no-underline hover:bg-brand-50 dark:hover:bg-slate-700",
                    isActive
                      ? "font-semibold text-brand"
                      : "text-slate-700 dark:text-slate-300",
                  )
                }
              >
                {m.label}
              </NavLink>
            ))}

            {nama && (
                <span className="px-3 py-2 text-sm text-slate-600 dark:text-slate-400">
                {nama}
              </span>
            )}

            <PilihTema />

            <Button
              variant="ghost"
              size="sm"
              onClick={tekanKeluar}
            >
              Keluar
            </Button>
          </nav>
        </div>
      </header>

      <main
        id="konten"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-4 py-6 focus:outline-none"
      >
        <Outlet />
      </main>
    </div>
  );
}
