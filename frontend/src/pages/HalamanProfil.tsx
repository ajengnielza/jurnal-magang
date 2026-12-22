
import { useProfil } from "../hooks/useProfil";
import styles from "./HalamanProfil.module.css";

export default function HalamanProfil() {
  const query = useProfil();

  if (query.status === "pending") {
    return (
      <div className={styles.halaman}>
        <p role="status" className={styles.status}>
          Memuat profil...
        </p>
      </div>
    );
  }

  if (query.status === "error") {
    return (
      <div className={styles.halaman}>
        <section className={styles.kartuError}>
          <h1>Profil</h1>
          <p role="alert">{query.error.message}</p>
          <button type="button" onClick={() => query.refetch()}>
            Coba lagi
          </button>
        </section>
      </div>
    );
  }

  const profil = query.data;

  return (
    <div className={styles.halaman}>
      <section className={styles.hero}>
        <span className={styles.label}>AKUN SAYA</span>
        <h1>Profil Saya</h1>
        <p>Informasi akun dan identitas pengguna.</p>
      </section>

      <section className={styles.kartu}>
        <div className={styles.avatar}>
          {profil.nama.charAt(0).toUpperCase()}
        </div>

        <h2>{profil.nama}</h2>
        <span className={styles.role}>{profil.role}</span>

        <div className={styles.detail}>
          <div className={styles.item}>
            <span className={styles.labelDetail}>Nama Lengkap</span>
            <strong>{profil.nama}</strong>
          </div>

          <div className={styles.item}>
            <span className={styles.labelDetail}>Email</span>
            <strong>{profil.email}</strong>
          </div>

          <div className={styles.item}>
            <span className={styles.labelDetail}>Peran Akun</span>
            <strong>{profil.role}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
