
import type { UseQueryResult } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import type { ApiError } from "../../api/errors";
import { kodeLaporan, pesanUntukPengguna } from "../../api/pesan";
import type { Jurnal } from "../../api/types";
import { formatTanggal } from "../../utils/format";
import { adalahUrlHttp } from "../../utils/url";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import StatusBadge from "./StatusBadge";

interface DetailJurnalProps {
  query: UseQueryResult<Jurnal, ApiError>;
}

export default function DetailJurnal({ query }: DetailJurnalProps) {
  const navigate = useNavigate();

  switch (query.status) {
    case "pending":
      return <p role="status">Memuat jurnal...</p>;

    case "error": {
      const laporan = kodeLaporan(query.error);

      return (
        <Alert tipe="bahaya">
          <p>{pesanUntukPengguna(query.error)}</p>

          {laporan && <p>{laporan}</p>}

          <Button size="sm" onClick={() => query.refetch()}>
            Coba lagi
          </Button>{" "}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate("/jurnal")}
          >
            ← Kembali ke daftar
          </Button>
        </Alert>
      );
    }

    case "success": {
      const j = query.data;

      const link =
        j.linkCommit !== null && adalahUrlHttp(j.linkCommit)
          ? j.linkCommit
          : null;

      return (
        <article>
          <p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/jurnal")}
            >
              ← Kembali ke daftar
            </Button>
          </p>

          <h1>Jurnal #{j.id}</h1>

          <p>
            <time dateTime={j.createdAt}>
              {formatTanggal(j.createdAt)}
            </time>{" "}
            <StatusBadge status={j.statusReview} />
          </p>

          <p>{j.kegiatan}</p>

          {j.hambatan && <p>Hambatan: {j.hambatan}</p>}

          {j.catatanMentor && (
            <p>Catatan mentor: {j.catatanMentor}</p>
          )}

          {link !== null && (
            <p>
              <a href={link} target="_blank" rel="noreferrer">
                Lihat commit
              </a>
            </p>
          )}

          {j.lampiran && j.lampiran.length > 0 && (
            <>
              <h2>Lampiran</h2>

              <ul>
                {j.lampiran.map((l, i) => (
                  <li key={`${i}:${l.url}`}>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        navigate(`/jurnal/${j.id}/lampiran/${i + 1}`)
                      }
                    >
                      Lampiran {i + 1}
                    </Button>

                    {l.keterangan && ` · ${l.keterangan}`}
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>
      );
    }
  }
}
