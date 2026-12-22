
import { useParams } from "react-router";
import { useAuth } from "../auth/useAuth";
import DetailJurnal from "../components/jurnal/DetailJurnal";
import ReviewCepatDetail from "../components/jurnal/ReviewCepatDetail";
import { useJurnal } from "../hooks/jurnal";
import { bacaId } from "../utils/parameter";
import Halaman404 from "./Halaman404";

export default function HalamanDetailJurnal() {
  const { auth } = useAuth();
  const { id } = useParams<{ id: string }>();
  const nomor = bacaId(id);

  // Hook tetap dipanggil sebelum return awal.
  // Jika nomor null, query menggunakan skipToken.
  const query = useJurnal(nomor);

  if (nomor === null) {
    return <Halaman404 />;
  }

  const mentor =
    auth.status === "masuk" &&
    auth.pengguna.role === "mentor";

  return (
    <>
      <DetailJurnal query={query} />

      {import.meta.env.DEV && mentor && (
        <ReviewCepatDetail id={nomor} />
      )}
    </>
  );
}
