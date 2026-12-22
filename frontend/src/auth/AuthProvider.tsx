
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { login, logout, pulihkanSesi } from "../api/auth";
import { setSesiBerakhirHandler } from "../api/client";
import { keApiError } from "../api/errors";
import { queryClient } from "../lib/queryClient";
import { AuthContext } from "./context";
import type { NilaiAuth, StatusAuth } from "./context";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [auth, setAuth] = useState<StatusAuth>({ status: "memeriksa" });

  // Memulihkan sesi ketika aplikasi pertama kali dibuka.
  useEffect(() => {
    let dibatalkan = false;

    pulihkanSesi()
      .then((pengguna) => {
        if (!dibatalkan) {
          setAuth(
            pengguna
              ? { status: "masuk", pengguna }
              : { status: "keluar" }
          );
        }
      })
      .catch((err: unknown) => {
        if (!dibatalkan) {
          setAuth({ status: "galat", error: keApiError(err) });
        }
      });

    return () => {
      dibatalkan = true;
    };
  }, []);

  // Membersihkan cache ketika sesi berakhir.
  useEffect(() => {
    setSesiBerakhirHandler(() => {
      queryClient.clear();
      setAuth({ status: "keluar", sesiBerakhir: true });
    });

    return () => setSesiBerakhirHandler(null);
  }, []);

  // Login dan membersihkan cache akun sebelumnya.
  const masuk = useCallback(async (email: string, password: string) => {
    queryClient.clear();

    const pengguna = await login(email, password);
    setAuth({ status: "masuk", pengguna });
  }, []);

  // Logout dan membersihkan seluruh cache.
  const keluar = useCallback(async () => {
    try {
      await logout();
    } catch {
      // Sesi di sisi client tetap diakhiri meskipun server tidak terjangkau.
    }

    queryClient.clear();
    setAuth({ status: "keluar" });
  }, []);

  const nilai = useMemo<NilaiAuth>(
    () => ({ auth, masuk, keluar }),
    [auth, masuk, keluar]
  );

  return <AuthContext value={nilai}>{children}</AuthContext>;
}
