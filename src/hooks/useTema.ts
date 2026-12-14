
import { useEffect, useState } from "react";

export type Tema = "terang" | "gelap" | "sistem";

const KUNCI = "tema";

export function adalahTema(nilai: unknown): nilai is Tema {
  return nilai === "terang" || nilai === "gelap" || nilai === "sistem";
}

function bacaTema(): Tema {
  try {
    const simpan = localStorage.getItem(KUNCI);
    return adalahTema(simpan) ? simpan : "sistem";
  } catch {
    return "sistem";
  }
}

export function useTema() {
  const [tema, setTemaState] = useState<Tema>(bacaTema);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const terapkan = () => {
      const gelap = tema === "gelap" || (tema === "sistem" && mq.matches);
      document.documentElement.classList.toggle("dark", gelap);
    };

    terapkan();
    mq.addEventListener("change", terapkan);

    return () => mq.removeEventListener("change", terapkan);
  }, [tema]);

  function setTema(baru: Tema) {
    setTemaState(baru);

    try {
      localStorage.setItem(KUNCI, baru);
    } catch {
      // Pilihan tetap berlaku selama sesi ini.
    }
  }

  return [tema, setTema] as const;
}
