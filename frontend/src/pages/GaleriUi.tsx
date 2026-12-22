
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import StatusBadge from "../components/jurnal/StatusBadge";

export default function GaleriUi() {
  return (
    <main>
      <h1 className="text-brand">
        Galeri UI (hanya development)
      </h1>

      <section>
        <h2>Tombol</h2>
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Nonaktif</Button>
          <Button size="sm">Kecil</Button>
        </div>
      </section>

      <section>
        <h2>Alert</h2>
        <div className="space-y-2">
          <Alert tipe="info">Informasi</Alert>
          <Alert tipe="bahaya">Bahaya</Alert>
          <Alert tipe="sukses">Berhasil</Alert>
        </div>
      </section>

      <section>
        <h2>Badge</h2>
        <div className="flex gap-2">
          <StatusBadge status="belum" />
          <StatusBadge status="disetujui" />
          <StatusBadge status="revisi" />
        </div>
      </section>
    </main>
  );
}
