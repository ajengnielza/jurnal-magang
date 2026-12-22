
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { keApiError } from "../../api/errors";
import type { JurnalBaru } from "../../api/types";
import { useBuatJurnal } from "../../hooks/jurnal";
import { skemaFormJurnal } from "../../schema/jurnal";
import type { NilaiFormJurnal } from "../../schema/jurnal";
import { terapkanErrorServer } from "../../utils/errorForm";

import Alert from "../ui/Alert";
import Button from "../ui/Button";
import styles from "./FormJurnal.module.css";

interface FormJurnalProps {
  onBerhasil?: () => void;
}

const KOLOM = ["kegiatan", "hambatan", "linkCommit"] as const;

function keJurnalBaru(nilai: NilaiFormJurnal): JurnalBaru {
  return {
    kegiatan: nilai.kegiatan,
    hambatan: nilai.hambatan === "" ? undefined : nilai.hambatan,
    linkCommit: nilai.linkCommit === "" ? undefined : nilai.linkCommit,
  };
}

export default function FormJurnal({ onBerhasil }: FormJurnalProps) {
  console.log("render FormJurnal");

  const buat = useBuatJurnal();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NilaiFormJurnal>({
    resolver: zodResolver(skemaFormJurnal),
    defaultValues: {
      kegiatan: "",
      hambatan: "",
      linkCommit: "",
    },
  });

  const kirim = handleSubmit(async (nilai) => {
    if (buat.isPending) return;

    try {
      await buat.mutateAsync(keJurnalBaru(nilai));
      reset();
      onBerhasil?.();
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
        <label className={styles.label} htmlFor="kegiatan">
          Kegiatan hari ini
        </label>
        <textarea
          id="kegiatan"
          rows={3}
          className={styles.input}
          {...register("kegiatan")}
          aria-invalid={errors.kegiatan ? true : undefined}
          aria-describedby={errors.kegiatan ? "kegiatan-error" : undefined}
        />
        {errors.kegiatan && (
          <p id="kegiatan-error" role="alert" className={styles.error}>
            {errors.kegiatan.message}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="hambatan">
          Hambatan (opsional)
        </label>
        <textarea
          id="hambatan"
          rows={2}
          className={styles.input}
          {...register("hambatan")}
          aria-invalid={errors.hambatan ? true : undefined}
          aria-describedby={errors.hambatan ? "hambatan-error" : undefined}
        />
        {errors.hambatan && (
          <p id="hambatan-error" role="alert" className={styles.error}>
            {errors.hambatan.message}
          </p>
        )}
      </div>

      <div className={styles.kolom}>
        <label className={styles.label} htmlFor="linkCommit">
          Link commit (opsional)
        </label>
        <input
          id="linkCommit"
          className={styles.input}
          {...register("linkCommit")}
          aria-invalid={errors.linkCommit ? true : undefined}
          aria-describedby={errors.linkCommit ? "linkCommit-error" : undefined}
        />
        {errors.linkCommit && (
          <p id="linkCommit-error" role="alert" className={styles.error}>
            {errors.linkCommit.message}
          </p>
        )}
      </div>

      <div>
        <Button type="submit" disabled={isSubmitting || buat.isPending}>
          {isSubmitting || buat.isPending ? "Menyimpan..." : "Simpan jurnal"}
        </Button>
      </div>
    </form>
  );
}
