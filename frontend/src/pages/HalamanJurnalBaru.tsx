
import { Link, useNavigate } from "react-router";
import FormJurnal from "../components/jurnal/FormJurnal";
import Kartu from "../components/ui/Kartu";

export default function HalamanJurnalBaru() {
  const navigate = useNavigate();

  return (
    <>
      <h1>Tulis jurnal</h1>
      <Kartu judul="Jurnal baru">
        <FormJurnal
          onBerhasil={() => navigate("/jurnal", { replace: true })}
        />
      </Kartu>
      <p>
        <Link to="/jurnal">Batal, kembali ke daftar</Link>
      </p>
    </>
  );
}
