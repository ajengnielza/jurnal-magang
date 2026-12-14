import { adalahTema, useTema } from "../../hooks/useTema";
import { cn } from "../../utils/cn";
import { KELAS_INPUT } from "../ui/kelasInput";

export default function PilihTema() {
  const [tema, setTema] = useTema();

  return (
    <label className="text-sm">
      <span className="sr-only">Tema tampilan</span>
      <select
        value={tema}
        onChange={(e) => {
          const nilai = e.target.value;

          if (adalahTema(nilai)) {
            setTema(nilai);
          }
        }}
        className={cn(KELAS_INPUT, "py-1")}
      >
        <option value="sistem">Ikuti sistem</option>
        <option value="terang">Terang</option>
        <option value="gelap">Gelap</option>
      </select>
    </label>
  );
}