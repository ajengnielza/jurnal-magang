
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { keApiError } from "../../api/errors";
import type { Jurnal } from "../../api/types";
import { useReviewDetailOptimistis } from "../../hooks/jurnal";
import { keBodyReview, skemaFormReview } from "../../schema/review";
import type { NilaiFormReview } from "../../schema/review";
import { terapkanErrorServer } from "../../utils/errorForm";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "./FormReview.module.css";

const KOLOM = ["statusReview", "catatan"] as const;

interface FormReviewProps {
  jurnal: Jurnal;
  onSelesai: () => void;
  onBatal: () => void;
}

export default function FormReview({
  jurnal,
  onSelesai,
  onBatal,
}: FormReviewProps) {
 const review = useReviewDetailOptimistis(jurnal.id);
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NilaiFormReview>({
    resolver: zodResolver(skemaFormReview),
    defaultValues: {
      statusReview: jurnal.statusReview,
      catatan: jurnal.catatanMentor ?? "",
    },
  });

  const status = useWatch({ control, name: "statusReview" });
  const perluCatatan = status !== "belum";

  const idStatus = `status-${jurnal.id}`;
  const idCatatan = `catatan-${jurnal.id}`;
  const idError = `catatan-error-${jurnal.id}`;

  const kirim = handleSubmit(async (nilai) => {
    if (review.isPending) return;

    try {
      await review.mutateAsync(keBodyReview(nilai));
      onSelesai();
    } catch (err) {
      terapkanErrorServer(keApiError(err), setError, KOLOM);
    }
  });

  return (
    <form className={styles.form} onSubmit={kirim} noValidate>
      {errors.root?.server && (
        <Alert tipe="bahaya">
          <p>{errors.root.server.message}</p>
        </Alert>
      )}

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor={idStatus}>
          Status review
        </label>

        <select
          id={idStatus}
          className={styles.input}
          {...register("statusReview")}
        >
          <option value="belum">Belum direview</option>
          <option value="disetujui">Disetujui</option>
          <option value="revisi">Perlu revisi</option>
        </select>
      </div>

      {perluCatatan ? (
        <div className={styles.kolom}>
          <label className={styles.label} htmlFor={idCatatan}>
            Catatan mentor (wajib, minimal 5 karakter)
          </label>

          <textarea
            id={idCatatan}
            rows={3}
            className={styles.input}
            aria-invalid={errors.catatan ? true : undefined}
            aria-describedby={errors.catatan ? idError : undefined}
            {...register("catatan")}
          />

          {errors.catatan && (
            <p id={idError} role="alert" className={styles.error}>
              {errors.catatan.message}
            </p>
          )}
        </div>
      ) : (
        <p className={styles.petunjuk}>
          Catatan mentor akan dikosongkan saat jurnal dikembalikan ke belum
          direview.
        </p>
      )}

      <div className={styles.aksi}>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting || review.isPending}
        >
          {isSubmitting || review.isPending
            ? "Menyimpan..."
            : "Simpan review"}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          disabled={isSubmitting || review.isPending}
          onClick={onBatal}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}
