
import { Navigate, useLocation } from "react-router";
import { adalahSesiBerakhir, ambilTujuan } from "../auth/tujuan";
import { useAuth } from "../auth/useAuth";
import FormLogin from "../components/auth/FormLogin";
import LayarGalat from "../components/auth/LayarGalat";
import Alert from "../components/ui/Alert";
import Kartu from "../components/ui/Kartu";

export default function HalamanLogin() {
  const { auth } = useAuth();
  const lokasi = useLocation();

  if (auth.status === "memeriksa") {
    return (
      <main>
        <p role="status">Memeriksa sesi...</p>
      </main>
    );
  }

  if (auth.status === "galat") {
    return <LayarGalat error={auth.error} />;
  }

  if (auth.status === "masuk") {
    return <Navigate to={ambilTujuan(lokasi.state)} replace />;
  }

  return (
    <main>
      <h1>Jurnal Magang</h1>

      {adalahSesiBerakhir(lokasi.state) && (
        <Alert tipe="info">Sesimu berakhir, silakan login kembali.</Alert>
      )}

      <Kartu judul="Masuk">
        <FormLogin />
      </Kartu>
    </main>
  );
}
