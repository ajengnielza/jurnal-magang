
import { useJurnalSaya } from "../../hooks/jurnal";

export default function LencanaJumlahJurnal() {
  const query = useJurnalSaya(1);

  if (query.status !== "success") return null;

  return <span>({query.data.meta.total} jurnal)</span>;
}
