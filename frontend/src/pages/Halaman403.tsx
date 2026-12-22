import { Link } from "react-router";

export default function Halaman403() {
  return (
    <main>
      <h1>Akses ditolak</h1>
      <p>Kamu tidak punya izin untuk membuka halaman ini.</p>
      <p>
        <Link to="/jurnal">Kembali ke daftar jurnal</Link>
      </p>
    </main>
  );
}