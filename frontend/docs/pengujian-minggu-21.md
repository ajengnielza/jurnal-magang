### SOAL 6: Satu Sumber Aturan

Perbandingan aturan validasi antara Backend DTO, OpenAPI, dan Frontend Zod:

| Field | Backend DTO | OpenAPI | Frontend Zod |
|---|---|---|---|
| `kegiatan` | Wajib, minimal 10 dan maksimal 2000 karakter | Wajib, `minLength: 10`, `maxLength: 2000` | Wajib, minimal 10 dan maksimal 2000 karakter |
| `hambatan` | Opsional, maksimal 2000 karakter | Opsional, `maxLength: 2000` | Opsional, maksimal 2000 karakter |
| `linkCommit` | Opsional, URL valid, maksimal 500 karakter | Opsional, `format: uri`, `maxLength: 500` | Opsional, URL HTTP/HTTPS dengan hostname yang mengandung titik, maksimal 500 karakter |
| `catatan` | Wajib minimal 5 dan maksimal 1000 karakter untuk status disetujui atau revisi | Menggunakan `oneOf`: wajib 5–1000 karakter untuk disetujui/revisi; diabaikan untuk status belum | Wajib minimal 5 dan maksimal 1000 karakter jika status bukan `belum` |

**Ketidaksesuaian yang ditemukan:**

Pada pengujian sebelumnya, frontend menerima URL `http://localhost:3000/x`, tetapi backend menolaknya. Artinya, aturan validasi URL antara frontend dan backend belum sesuai.

**Perbaikan:**

Validasi `linkCommit` pada schema Zod diperketat dengan menambahkan pemeriksaan hostname yang harus mengandung titik.

Pengujian setelah perbaikan:

| Input | Hasil |
|---|---|
| `http://localhost:3000/x` | Ditolak oleh frontend |
| `https://github.com/username/repo` | Diterima oleh frontend |
| `npx tsc -b` | Berhasil tanpa error |

**Kesimpulan:**

Validasi frontend dan backend perlu mengikuti aturan yang konsisten agar pengguna mendapatkan pesan kesalahan sebelum data dikirim ke server. Backend tetap menjadi sumber kebenaran utama dalam menentukan validitas data.