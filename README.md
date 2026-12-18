# Magang-Web

Frontend aplikasi **Jurnal Magang** untuk mengelola jurnal harian peserta magang dan proses review oleh mentor. Proyek ini dikembangkan menggunakan React, TypeScript, Vite, dan React Router serta terintegrasi dengan REST API backend.

Aplikasi menyediakan autentikasi berbasis access token dan refresh token, pengelolaan jurnal peserta, halaman profil, serta panel mentor untuk melihat dan memberikan review terhadap jurnal peserta.

## Daftar Isi

1. Fitur
2. Teknologi
3. Cara Menjalankan
4. Akun Uji
5. Arsitektur Autentikasi
6. Alur Pemulihan Sesi
7. Integrasi API
8. Hak Akses dan Routing
9. Pengelolaan Jurnal
10. Panel Mentor dan Review
11. Penanganan Error
12. Peta Kode Error
13. Keputusan Desain
14. Pengujian
15. Temuan Integrasi Minggu 20
16. Catatan Pembelajaran
17. Arsitektur Data (TanStack Query)
18. Aturan Validasi di Tiga Tempat
19. Jawaban dan Refleksi Minggu 21
20. Penutup

---

## 1. Fitur

### Autentikasi
- Login menggunakan email dan password.
- Access token disimpan sementara di memori aplikasi.
- Refresh token disimpan menggunakan HttpOnly Cookie.
- Pemulihan sesi secara otomatis ketika aplikasi dibuka atau dimuat ulang.
- Penyegaran access token secara otomatis ketika token kedaluwarsa.
- Logout dengan menghapus sesi melalui API.
- Penanganan sesi berakhir dan gangguan server.

### Jurnal Peserta
- Menampilkan daftar jurnal milik peserta.
- Menambahkan jurnal melalui formulir dengan validasi.
- Menghapus jurnal dengan konfirmasi.
- Menampilkan detail jurnal.
- Menggunakan pagination dari server.
- Menampilkan status loading, error, data kosong, dan data berhasil.

### Profil
- Menampilkan informasi profil pengguna.
- Menampilkan nama, sekolah, email, fase, role, dan nomor telepon.
- Menampilkan tanda `-` apabila nomor telepon kosong.

### Panel Mentor
- Menampilkan daftar jurnal peserta.
- Menggunakan pagination.
- Menyediakan filter berdasarkan status review.
- Menyimpan filter dan halaman pada URL.
- Memberikan review dengan status belum direview, disetujui, atau revisi.
- Memvalidasi catatan mentor sebelum dikirim.
- Memuat ulang data setelah review berhasil.

### Fitur Pendukung
- Protected route berdasarkan autentikasi dan role.
- Halaman akses ditolak (403).
- Halaman tidak ditemukan (404).
- Validasi parameter URL.
- Penanganan pesan error yang ramah.
- Penggunaan AbortController untuk membatalkan request ketika diperlukan.

---

## 2. Teknologi

| Teknologi | Kegunaan |
|---|---|
| React 19 | Membangun antarmuka aplikasi |
| TypeScript 7 | Menjaga keamanan tipe data |
| Vite 8 | Development server dan build |
| React Router | Routing dan navigasi |
| CSS Modules | Pengelolaan styling komponen |
| TanStack Query | Pengelolaan server state dan cache |
| React Hook Form | Pengelolaan formulir |
| Zod | Validasi data |
| REST API | Komunikasi frontend dan backend |
| Node.js | Runtime backend |
| Express | Framework backend |
| PostgreSQL | Database |
| Oxlint | Pemeriksaan kode |

---

## 3. Cara Menjalankan

### Prasyarat
- Node.js
- npm
- Repository backend API Magang
- PostgreSQL yang telah dikonfigurasi untuk backend

### 3.1 Menjalankan Backend

Buka terminal pertama:

```bash
cd E:\Api-magang
npm install
npm run dev
```

Pastikan backend berjalan di:

```text
http://localhost:3000
```

### 3.2 Menjalankan Frontend

Buka terminal kedua:

```bash
cd E:\magang-web-ajeng
npm install
npm run dev
```

Buka alamat berikut melalui browser:

```text
http://localhost:5173
```

Frontend menggunakan proxy Vite untuk meneruskan request `/api` ke backend. Dengan demikian, browser menggunakan satu origin untuk komunikasi aplikasi.

---

## 4. Akun Uji

Akun berikut digunakan khusus untuk kebutuhan pengembangan dan pengujian.

| Peran | Email | Password |
|---|---|---|
| Peserta | `dewi@test.com` | `passwordAman123` |
| Peserta tanpa jurnal | `kosong@test.com` | `passwordAman123` |
| Mentor | `mentor@test.com` | `mentor123` |

**Catatan:** Jangan menggunakan akun dan password pengujian ini untuk lingkungan produksi.

---

## 5. Arsitektur Autentikasi

Aplikasi menggunakan dua jenis token dengan fungsi dan tempat penyimpanan berbeda.

| Token | Penyimpanan | Masa Berlaku | Fungsi |
|---|---|---|---|
| Access token | Memori aplikasi (`client.ts`) | Singkat, sekitar 15 menit sesuai konfigurasi | Mengakses endpoint API yang membutuhkan autentikasi |
| Refresh token | HttpOnly Cookie | 7 hari sesuai konfigurasi | Memperoleh access token baru |

### Ketentuan Refresh Token

Cookie refresh token menggunakan konfigurasi:

- `httpOnly`
- `SameSite=Strict`
- `Path=/api/v1/auth`
- `Secure` disesuaikan dengan lingkungan deployment.

JavaScript tidak dapat membaca refresh token secara langsung.

### Alur Login

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: POST /auth/login
    S-->>B: 200 accessToken + Set-Cookie
    B->>B: Simpan access token di memori
    B->>S: GET /me
    S-->>B: 200 Data profil
```

### Alur Penyegaran Token

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: GET /me/jurnal
    S-->>B: 401 TOKEN_EXPIRED

    B->>S: POST /auth/refresh
    Note over B,S: Refresh token dikirim otomatis melalui cookie
    S-->>B: 200 Access token baru

    B->>S: GET /me/jurnal (diulang satu kali)
    S-->>B: 200 Data jurnal
```

### Alur Logout

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: POST /auth/logout
    S-->>B: 204 Cookie dihapus
    B->>B: Hapus access token dari memori
    B->>B: Perbarui status autentikasi
```

---

## 6. Pemulihan Sesi

Ketika aplikasi pertama kali dibuka atau halaman dimuat ulang, aplikasi melakukan pemulihan sesi melalui:

1. Memanggil `POST /auth/refresh`.
2. Menerima access token baru apabila refresh token masih valid.
3. Memanggil `GET /me` untuk mengambil informasi pengguna.
4. Memperbarui status autentikasi menjadi masuk atau keluar.

Status autentikasi dibedakan menjadi empat keadaan:

| Status | Keterangan |
|---|---|
| `memeriksa` | Aplikasi sedang memulihkan sesi |
| `keluar` | Pengguna tidak memiliki sesi yang valid |
| `masuk` | Pengguna berhasil terautentikasi |
| `galat` | Terjadi gangguan jaringan atau server ketika memulihkan sesi |

Status `memeriksa` digunakan agar halaman tidak langsung menampilkan tampilan login sebelum proses pemulihan sesi selesai.

### Single-flight Refresh

Aplikasi menggunakan mekanisme single-flight agar beberapa request yang mengalami token kedaluwarsa secara bersamaan tidak memicu banyak request refresh.

Contohnya, lima request yang mengalami `TOKEN_EXPIRED` secara bersamaan cukup menggunakan satu proses refresh yang sama.

---

## 7. Integrasi API

Seluruh komunikasi HTTP dikelola melalui `client.ts`. Komponen React tidak memanggil `fetch` secara langsung.

Endpoint utama yang digunakan:

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/v1/auth/login` | Login pengguna |
| POST | `/api/v1/auth/refresh` | Memperbarui access token |
| POST | `/api/v1/auth/logout` | Mengakhiri sesi |
| GET | `/api/v1/me` | Mengambil profil pengguna |
| GET | `/api/v1/me/jurnal` | Mengambil jurnal milik peserta |
| POST | `/api/v1/jurnal` | Menambahkan jurnal |
| DELETE | `/api/v1/jurnal/:id` | Menghapus jurnal |
| GET | `/api/v1/jurnal/:id` | Mengambil detail jurnal |
| GET | `/api/v1/mentor/jurnal` | Mengambil daftar jurnal untuk mentor |
| PATCH | `/api/v1/jurnal/:id/review` | Menyimpan review mentor |

Endpoint mengikuti kontrak API backend yang digunakan oleh frontend.

### Pembaruan Tipe API

Tipe TypeScript frontend mengikuti dokumentasi OpenAPI backend.

Jika dokumentasi API mengalami perubahan, tipe frontend dapat diperbarui menggunakan:

```bash
npm run api:types
```

Pastikan backend atau sumber dokumentasi OpenAPI tersedia sesuai konfigurasi perintah tersebut.

---

## 8. Hak Akses dan Routing

Aplikasi menggunakan protected route untuk membatasi akses berdasarkan status autentikasi dan role pengguna.

### Daftar Rute

| Rute | Fungsi | Hak Akses |
|---|---|---|
| `/login` | Halaman login | Pengguna belum login |
| `/jurnal` | Daftar jurnal peserta | Peserta |
| `/jurnal/baru` | Form jurnal baru | Peserta |
| `/jurnal/:id` | Detail jurnal | Pengguna sesuai aturan kepemilikan |
| `/profil` | Profil pengguna | Pengguna yang sudah login |
| `/mentor/jurnal` | Panel mentor | Mentor |
| `/403` | Halaman akses ditolak | Umum |
| `*` | Halaman 404 | Umum |

### Pembatasan Berdasarkan Role

- Peserta dapat mengakses halaman jurnal dan profil sesuai hak aksesnya.
- Mentor dapat mengakses panel mentor.
- Peserta yang mencoba membuka panel mentor melalui frontend diarahkan ke halaman 403.
- Backend tetap memeriksa hak akses setiap request, sehingga pembatasan frontend bukan satu-satunya lapisan keamanan.

### Redirect Setelah Login

Aplikasi menyimpan tujuan halaman internal yang ingin dibuka pengguna sebelum login.

Contohnya:

```text
/jurnal?halaman=2
```

Setelah login berhasil, pengguna diarahkan kembali ke tujuan tersebut.

Validasi tujuan redirect dilakukan melalui `ambilTujuan` untuk mencegah open redirect ke alamat eksternal.

---

## 9. Pengelolaan Jurnal

Peserta dapat melihat, menambahkan, dan menghapus jurnal harian.

Setiap jurnal dapat menampilkan:

- Tanggal pembuatan.
- Kegiatan.
- Hambatan.
- Catatan mentor.
- Lampiran.
- Link commit.
- Status review.

### Status Review

| Status | Keterangan |
|---|---|
| `belum` | Belum direview mentor |
| `disetujui` | Jurnal disetujui |
| `revisi` | Jurnal perlu diperbaiki |

Daftar jurnal menggunakan pagination dari server. Data tidak dibuat secara statis di frontend, melainkan diambil dari API.

### Form Jurnal Baru

Form jurnal baru menggunakan React Hook Form dan Zod untuk mengelola input dan validasi.

Halaman `/jurnal/baru` dibuat terpisah dari halaman daftar jurnal agar pengguna dapat membuka halaman formulir secara langsung dan kembali ke daftar jurnal setelah penyimpanan berhasil.

Setelah jurnal berhasil dibuat:

1. Mutation mengirim data ke backend.
2. Query jurnal yang berkaitan ditandai sebagai stale.
3. Halaman pertama jurnal milik peserta diperbarui.
4. Pengguna kembali ke daftar jurnal.

Jika penyimpanan gagal, isian formulir tetap dipertahankan agar pengguna tidak perlu mengulang seluruh input.

---

## 10. Panel Mentor dan Review

Panel mentor digunakan untuk melihat jurnal peserta dan memberikan hasil review.

### Filter dan Pagination

Filter status review tersedia dengan pilihan:

- Semua.
- Belum direview.
- Disetujui.
- Perlu revisi.

Filter dan halaman disimpan pada query parameter URL.

Contoh:

```text
/mentor/jurnal?status=belum
```

```text
/mentor/jurnal?status=disetujui&halaman=2
```

Parameter URL divalidasi sebelum digunakan.

### Validasi Review

Ketentuan pengisian review:

| Status Review | Ketentuan Catatan |
|---|---|
| Belum direview | Catatan boleh dikosongkan |
| Disetujui | Wajib diisi, minimal 5 karakter |
| Revisi | Wajib diisi, minimal 5 karakter |

Catatan maksimal 1000 karakter.

Apabila validasi gagal, aplikasi menampilkan pesan pada formulir dan tidak mengirim request ke server.

### Proses Review

1. Mentor membuka jurnal peserta.
2. Mentor memilih tombol Review.
3. Mentor menentukan status review.
4. Mentor mengisi catatan apabila statusnya disetujui atau revisi.
5. Frontend melakukan validasi.
6. Data dikirim ke endpoint review.
7. Jika berhasil, daftar jurnal dan detail yang berkaitan diperbarui melalui invalidasi query.

Server tetap menjadi sumber kebenaran data. Karena itu, perubahan status jurnal mengikuti respons terbaru dari API.

---

## 11. Penanganan Error

Aplikasi memetakan error API menjadi pesan yang lebih mudah dipahami pengguna.

Beberapa kondisi yang ditangani:

- `TOKEN_EXPIRED`: menjalankan proses refresh secara otomatis.
- `UNAUTHORIZED`: sesi tidak valid atau refresh gagal sehingga pengguna perlu login kembali.
- `FORBIDDEN`: pengguna tidak memiliki izin untuk melakukan aksi.
- `422 Validation Error`: menampilkan pesan validasi pada kolom formulir.
- `429 Rate Limited`: menampilkan pesan ketika terlalu banyak permintaan.
- `NETWORK_ERROR`: menampilkan pesan ketika koneksi ke server bermasalah.
- `BAD_RESPONSE`: menampilkan pesan ketika respons server tidak dikenali.

Pesan error teknis tidak langsung ditampilkan kepada pengguna. Aplikasi menggunakan utilitas pemetaan pesan agar informasi yang ditampilkan lebih ramah.

### Penanganan Error Form

Error validasi dari server dengan status 422 dipetakan ke kolom formulir melalui `terapkanErrorServer`.

- Error dengan nama field yang dikenal ditampilkan di bawah kolom terkait.
- Field yang tidak dikenal, misalnya `lampiran.0.url`, diarahkan ke pesan umum.
- Error jaringan, 403, dan 500 ditampilkan melalui `errors.root.server`.
- Pesan umum dapat disertai kode laporan untuk membantu penelusuran masalah.
- Isian formulir tidak dihapus ketika request gagal.

---

## 12. Peta Kode Error ke Perilaku

| Kode Error | Perilaku Frontend |
|---|---|
| `TOKEN_EXPIRED` | Melakukan refresh token dan mengulang request satu kali |
| `UNAUTHORIZED` | Mengakhiri sesi apabila penyegaran gagal dan mengarahkan pengguna ke login |
| `FORBIDDEN` | Menampilkan halaman atau pesan akses ditolak |
| `VALIDATION_ERROR` | Menampilkan pesan validasi sesuai kolom |
| `429` | Menampilkan pesan pembatasan permintaan |
| `NETWORK_ERROR` | Menampilkan pesan gangguan koneksi |
| `BAD_RESPONSE` | Menampilkan pesan kesalahan respons server |
| `INTERNAL_ERROR` | Menampilkan pesan kesalahan server dan menyediakan tindakan mencoba kembali |

---

## 13. Keputusan Desain

1. **Satu klien API.** Seluruh request HTTP dikelola melalui `client.ts`, sehingga komponen tidak perlu menangani komunikasi HTTP secara langsung.

2. **Access token di memori.** Access token disimpan sementara dan tidak disimpan di `localStorage` maupun URL.

3. **Refresh token menggunakan HttpOnly Cookie.** Refresh token tidak dapat dibaca langsung oleh JavaScript.

4. **Refresh menggunakan `kirim`.** Fungsi `refreshSekali` menggunakan fungsi `kirim`, bukan `request`, agar kegagalan refresh tidak memicu proses refresh berulang.

5. **Hanya TOKEN_EXPIRED yang memicu refresh.** Tidak semua respons 401 dianggap sebagai token kedaluwarsa.

6. **Single-flight refresh.** Beberapa request yang membutuhkan refresh secara bersamaan menggunakan satu proses refresh.

7. **Protected route berdasarkan role.** Frontend mengatur pengalaman navigasi, sedangkan backend tetap menegakkan hak akses.

8. **Redirect hanya ke path internal.** Tujuan redirect divalidasi untuk mencegah open redirect.

9. **Filter dan pagination di URL.** Parameter halaman dan filter dapat dipertahankan ketika halaman dimuat ulang atau dibagikan.

10. **Validasi frontend dan backend.** Validasi frontend membantu pengguna, sedangkan backend tetap menjadi penentu validitas data.

11. **Penanganan request.** AbortController digunakan ketika request perlu dibatalkan, misalnya ketika komponen tidak lagi membutuhkan hasilnya.

12. **Server state dikelola TanStack Query.** Data dari server disimpan di cache query, bukan disalin ke `useState`.

13. **Query key terpusat.** Kunci query didefinisikan di satu tempat agar penggunaan query, prefetch, invalidasi, dan pembaruan optimistis konsisten.

---

## 14. Pengujian

Pengujian akhir dilakukan untuk memastikan integrasi frontend dan backend berjalan sesuai kebutuhan.

### Daftar Pengujian

| No. | Fitur | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|---|
| 1 | Routing | Membuka seluruh rute aplikasi | Halaman sesuai rute dan hak akses |
| 2 | Login | Email tidak valid dan password salah | Pesan validasi atau error sesuai kondisi |
| 3 | Rate limit | Salah login sebanyak 11 kali | Pesan pembatasan login |
| 4 | Login berhasil | Menggunakan akun yang benar | Pengguna berhasil masuk |
| 5 | Pemulihan sesi | Login lalu reload halaman | Sesi dipulihkan tanpa login ulang |
| 6 | Refresh token | Access token kedaluwarsa | Refresh berhasil dan request diulang |
| 7 | Logout | Keluar lalu menekan Back | Sesi berakhir dan halaman terlindungi tidak menampilkan data lama |
| 8 | Redirect | Membuka rute privat sebelum login | Setelah login kembali ke tujuan awal |
| 9 | Profil | Membuka `/profil` | Informasi profil tampil sesuai data API |
| 10 | Panel mentor | Login sebagai mentor | Daftar jurnal dan pagination tampil |
| 11 | Filter | Memilih status review | URL mengikuti filter yang dipilih |
| 12 | Review | Menyimpan review dengan catatan tidak valid | Validasi ditampilkan dan request tidak dikirim |
| 13 | Review berhasil | Menyimpan catatan valid | Data tersimpan dan daftar diperbarui |
| 14 | Review belum direview | Memilih status belum direview | Catatan dikosongkan |
| 15 | Error review | Server dimatikan saat menyimpan | Pesan error ditampilkan dan tombol kembali aktif |
| 16 | FORBIDDEN | Peserta mengakses endpoint mentor | Backend mengembalikan 403 |
| 17 | Role peserta | Peserta membuka `/mentor/jurnal` | Dialihkan ke halaman 403 |

### Pengujian Minggu 21: TanStack Query

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Pagination tanpa layar berkedip | Berhasil |
| 2 | Prefetch halaman berikutnya | Berhasil, request halaman berikutnya muncul di Network |
| 3 | Empty state peserta tanpa jurnal | Berhasil |
| 4 | Backend tidak tersedia dan tombol Coba lagi | Berhasil setelah backend dinyalakan kembali |
| 5 | Menyimpan jurnal baru | Berhasil dan jurnal muncul pada daftar |
| 6 | Error 422 dipetakan ke field formulir | Berhasil |
| 7 | `/jurnal/abc` menampilkan halaman 404 | Berhasil |
| 8 | Detail jurnal tidak ditemukan | Berhasil, pesan NOT_FOUND ditampilkan |
| 9 | Akses jurnal milik peserta lain | Berhasil ditolak dengan FORBIDDEN |
| 10 | Filter dan pagination mentor | Berhasil, parameter URL bertahan setelah reload |
| 11 | Review tanpa catatan wajib | Berhasil ditolak oleh validasi frontend |
| 12 | Review dengan catatan valid | Berhasil |
| 13 | Data daftar dan detail setelah review | Berhasil diperbarui |
| 14 | Cache setelah logout | Berhasil dikosongkan |
| 15 | Retry error 403 | Satu request, tidak diulang |
| 16 | Retry error 500 | Tiga request: satu request awal dan dua retry |
| 17 | staleTime 30 detik | Data diambil kembali setelah stale ketika pengguna kembali ke tab |
| 18 | Centralized Query Keys | Tidak ditemukan query key array yang ditulis langsung |
| 19 | Audit useEffect | Tidak ditemukan fetching data halaman yang menggunakan useEffect |

### Catatan Subtes yang Belum Dikonfirmasi

Beberapa pengujian masih perlu konfirmasi lebih lanjut:

- Indikator kecil `Memperbarui...` belum teramati secara langsung.
- Error selain 422 pada formulir jurnal belum diuji langsung.
- Pemeriksaan bahwa `/jurnal/abc` tidak mengirim request API belum dikonfirmasi melalui Network.
- Kepemilikan data akun B setelah login belum dikonfirmasi dari isi daftar.
- Error 422 pada formulir review belum diuji langsung.

---

## 15. Temuan Integrasi Minggu 20

Selama integrasi dan pengujian aplikasi, ditemukan beberapa perbedaan antara dokumentasi lama dan kondisi implementasi terbaru.

| No. | Temuan | Kondisi Sebelumnya | Penyesuaian / Kondisi Terbaru |
|---|---|---|---|
| 1 | Penyimpanan access token | Dokumentasi lama menyebutkan sesi akan hilang setelah reload | Access token tetap disimpan di memori, tetapi sesi dapat dipulihkan menggunakan refresh token |
| 2 | Refresh token | Belum dijelaskan sebagai bagian dari frontend | Menggunakan HttpOnly Cookie dan endpoint `/auth/refresh` |
| 3 | Pemulihan sesi | Pengguna dianggap harus login ulang setelah reload | Aplikasi melakukan pemulihan sesi ketika pertama kali dibuka |
| 4 | Status autentikasi | Belum membedakan gangguan server dan kondisi logout | Menggunakan status `memeriksa`, `keluar`, `masuk`, dan `galat` |
| 5 | Request bersamaan | Belum memiliki penjelasan single-flight | Beberapa request yang membutuhkan refresh menggunakan satu proses penyegaran |
| 6 | Hak akses | Pembatasan halaman hanya dilihat dari sisi frontend | Backend tetap memeriksa role dan mengembalikan `403 FORBIDDEN` jika akses tidak diizinkan |
| 7 | Redirect login | Tujuan halaman perlu divalidasi | Menggunakan `ambilTujuan` agar redirect hanya menuju path internal |
| 8 | Navigasi | Penggunaan elemen `<a>` untuk navigasi internal dapat memuat ulang dokumen | Menggunakan `Link` dan `NavLink` dari React Router untuk navigasi internal |
| 9 | Review jurnal | Tipe review lama tidak sesuai dengan kontrak API | Menggunakan `ReviewJurnalRequest` agar status belum direview dapat dikirim tanpa catatan |
| 10 | Panel mentor | Tampilan awal hanya berupa halaman sederhana | Dikembangkan menjadi halaman dengan filter, daftar jurnal, pagination, dan formulir review |
| 11 | Identitas peserta | Daftar mentor menampilkan ID peserta | Nama peserta belum ditampilkan; perlu memastikan API menyediakan data nama peserta |
| 12 | Tampilan antarmuka | Beberapa halaman belum rapi | Panel Mentor dan Profil masih memerlukan penyempurnaan tampilan |

### Pembelajaran dari Temuan Integrasi

Integrasi frontend dan backend tidak cukup hanya memastikan request berhasil. Struktur tipe data, aturan autentikasi, status respons, hak akses, dan perilaku aplikasi ketika terjadi error juga harus sesuai dengan kontrak API.

Perubahan pada kontrak API perlu diikuti dengan penyesuaian tipe TypeScript dan komponen yang menggunakan data tersebut.

---

## 16. Catatan Pembelajaran

### Refleksi Minggu 20: Link vs Elemen `<a>`

Elemen `<a>` digunakan untuk berpindah halaman dengan memuat ulang seluruh dokumen. Akibatnya, JavaScript dijalankan kembali dari awal dan state aplikasi yang tersimpan di memori dapat hilang.

Sementara itu, `Link` dan `NavLink` dari React Router memungkinkan perpindahan halaman tanpa memuat ulang seluruh dokumen. Dengan begitu, state React dan access token yang tersimpan di memori tetap terjaga.

Oleh karena itu, tautan untuk berpindah halaman di dalam aplikasi sebaiknya menggunakan `Link` atau `NavLink`, sedangkan elemen `<a>` digunakan untuk membuka tautan di luar aplikasi.

### SOAL 2: Tabel Penyimpanan Token

| Jenis Penyimpanan | Cocok untuk Apa? | Kekurangan |
|---|---|---|
| Memory | Menyimpan access token sementara selama aplikasi berjalan | Token hilang ketika halaman dimuat ulang atau ditutup |
| localStorage | Menyimpan data yang tetap tersedia setelah browser ditutup | Dapat dibaca JavaScript dan berisiko dicuri melalui XSS |
| sessionStorage | Menyimpan data sementara selama sesi tab browser berlangsung | Dapat dibaca JavaScript dan berisiko dicuri melalui XSS |
| HttpOnly Cookie | Menyimpan refresh token agar tidak dapat dibaca langsung oleh JavaScript | Membutuhkan konfigurasi cookie dan perlindungan tambahan seperti SameSite dan Secure |

### Mengapa Access Token Disimpan di Memory, Sedangkan Refresh Token Tidak di localStorage?

Access token disimpan di memory karena memiliki masa berlaku singkat. Token ini juga hilang ketika halaman dimuat ulang sehingga pengguna perlu memperoleh token baru melalui mekanisme pemulihan sesi.

Sebaliknya, refresh token memiliki masa berlaku lebih lama dan dapat digunakan untuk menerbitkan access token baru. Jika disimpan di `localStorage`, token dapat dibaca oleh JavaScript sehingga berisiko dicuri melalui serangan XSS.

Karena itu, refresh token disimpan dalam HttpOnly Cookie agar tidak dapat diakses secara langsung oleh JavaScript.

### Refleksi: Keamanan Refresh Token dan XSS

Penggunaan cookie `httpOnly` membantu melindungi refresh token agar tidak bisa dibaca langsung oleh JavaScript. Namun, perlindungan ini belum sepenuhnya mengatasi serangan XSS.

Skrip berbahaya yang berhasil berjalan di halaman tetap dapat mengirim request refresh menggunakan cookie yang dikirim otomatis oleh browser.

Dengan demikian, cookie `httpOnly` membatasi risiko pencurian refresh token, tetapi pencegahan XSS tetap diperlukan. Beberapa hal yang perlu diperhatikan adalah menggunakan mekanisme escape bawaan React, menghindari penggunaan `dangerouslySetInnerHTML`, serta memvalidasi URL sebelum menampilkannya sebagai tautan.

### Refleksi: Context dan Status Auth

React Context digunakan untuk mengelola data yang dibutuhkan oleh banyak komponen tanpa harus meneruskan props secara berulang melalui banyak komponen (*prop drilling*).

Status autentikasi tidak cukup jika hanya menggunakan nilai boolean seperti `sudahLogin`. Aplikasi perlu membedakan empat kondisi, yaitu `memeriksa`, `keluar`, `masuk`, dan `galat`.

Selain itu, `AuthContext`, `AuthProvider`, dan custom hook `useAuth` digunakan untuk mengelola autentikasi. `useMemo` dan `useCallback` membantu menjaga identitas nilai Context agar tidak berubah ketika dependensinya masih sama.

### Pembaruan Minggu 20: Autentikasi dan Hak Akses

Pada minggu ini dilakukan pengembangan sistem autentikasi dan pembatasan hak akses pada aplikasi Jurnal Magang menggunakan React dan TypeScript.

Aktivitas pengembangan meliputi:

- Menerapkan mekanisme refresh token menggunakan HttpOnly Cookie.
- Mengelola access token di memori aplikasi.
- Membuat protected route.
- Menambahkan validasi tujuan redirect setelah login.
- Menerapkan pembatasan halaman berdasarkan role peserta dan mentor.
- Menambahkan halaman akses ditolak (403).
- Mengembangkan menu dan halaman Panel Mentor.
- Menambahkan filter status review dan pagination melalui URL.
- Membuat formulir review dengan validasi catatan mentor.
- Menyesuaikan tipe data komponen dengan kontrak API.

Pemeriksaan TypeScript dilakukan menggunakan `npx tsc -b` dan berhasil tanpa error setelah penyesuaian tipe data.

Pengujian fungsional dilakukan secara bertahap. Beberapa pengujian telah berhasil, sedangkan pengujian autentikasi, refresh token, logout, dan skenario review masih perlu diselesaikan.

---

## 17. Arsitektur Data (TanStack Query)

Server state dikelola oleh TanStack Query, sedangkan komponen bertugas membaca dan menampilkan data. Data dari server tidak disalin ke `useState` sebagai sumber data kedua.

Dengan pendekatan ini, cache menjadi tempat penyimpanan server state yang dapat digunakan kembali oleh beberapa komponen.

### 17.1 Kunci Query

Semua kunci query berasal dari `src/api/kunci.ts`. Kunci memuat seluruh parameter yang memengaruhi hasil query.

| Kunci | Data | Dipakai di |
|---|---|---|
| `["jurnal","saya",{halaman}]` | Daftar jurnal milik sendiri | `/jurnal` |
| `["jurnal","mentor",{halaman,status}]` | Daftar jurnal untuk mentor | `/mentor/jurnal` |
| `["jurnal","detail",id]` | Satu jurnal | `/jurnal/:id` |
| `["profil"]` | Profil pengguna | `/profil` |

Kunci bersifat hierarkis:

- `["jurnal"]` mencakup seluruh query jurnal.
- `["jurnal","mentor"]` hanya mencakup query daftar jurnal mentor.
- `["jurnal","detail",id]` mengidentifikasi detail berdasarkan ID jurnal.

Opsi query dibagi melalui `queryOptions` pada `src/hooks/jurnal.ts`. Dengan begitu, hook, prefetch, dan pembaruan optimistis dapat menggunakan kunci yang sama.

### 17.2 staleTime dan Alasannya

Konfigurasi `staleTime` menentukan berapa lama data dianggap masih segar.

| Data | staleTime | Alasan |
|---|---|---|
| Daftar jurnal dan detail | 30 detik (bawaan) | Data dapat berubah karena mentor melakukan review atau peserta menambahkan jurnal |
| Profil | 5 menit | Data profil relatif jarang berubah |
| `0` | Tidak digunakan | Data langsung stale sehingga dapat memicu permintaan berulang ketika komponen muncul |
| `Infinity` | Tidak digunakan | Data tidak otomatis stale sehingga perubahan jurnal atau hasil review dapat terlambat terlihat |

Setelah mutation berhasil, invalidasi query digunakan agar data yang berkaitan diperbarui tanpa harus menunggu `staleTime` berakhir.

### 17.3 Kebijakan Retry

Kebijakan retry diatur secara global melalui `src/lib/queryClient.ts`.

| Jenis Error | Kebijakan |
|---|---|
| Error 4xx | Tidak diulang |
| Error 5xx | Maksimal 2 kali retry |
| Network error | Maksimal 2 kali retry |
| Mutation | Tidak diulang otomatis |

Dengan maksimal dua retry, sebuah query dapat menghasilkan maksimal tiga percobaan: satu request awal dan dua pengulangan.

Alasannya:

- Error 4xx biasanya menunjukkan permintaan yang tidak dapat dipenuhi, sehingga pengulangan tidak akan mengubah hasil.
- Error 5xx dapat bersifat sementara sehingga masih layak dicoba kembali.
- Gangguan jaringan dapat bersifat sementara sehingga dapat dicoba kembali.
- Mutation tidak diulang otomatis karena request pertama mungkin sudah diproses server walaupun responsnya tidak diterima oleh frontend.

### 17.4 Mutation dan Invalidasi

Mutation digunakan untuk operasi yang mengubah data di server.

| Mutation | Menginvalidasi | Alasan |
|---|---|---|
| `useBuatJurnal` | `["jurnal"]` dan halaman pertama jurnal sendiri disegarkan | Jurnal baru perlu muncul pada daftar peserta dan daftar mentor |
| `useReviewJurnal` | `["jurnal","mentor"]` dan `["jurnal","detail",id]` | Daftar mentor dan detail jurnal perlu mengikuti hasil review terbaru |
| `useReviewDetailOptimistis` | `setQueryData`, lalu `onSettled` menginvalidasi detail dan daftar mentor | Memperbarui tampilan lebih awal, melakukan rollback jika gagal, lalu menyinkronkan kembali dengan server |

### 17.5 Cache dan Keamanan

`queryClient.clear()` dipanggil ketika:

- Pengguna login.
- Pengguna logout.
- Sesi pengguna berakhir.

Cache disimpan berdasarkan query key, bukan otomatis dipisahkan berdasarkan pengguna.

Karena itu, cache harus dibersihkan ketika pergantian akun atau sesi terjadi. Tanpa pembersihan tersebut, akun berikutnya yang menggunakan komputer yang sama berisiko melihat data dari cache akun sebelumnya.

### 17.6 Alur Form dan Error

Form menggunakan React Hook Form dan skema Zod yang berada di `src/schema`.

Tipe data form diperoleh melalui `z.infer` agar tipe TypeScript mengikuti skema validasi.

Alur penanganan error:

1. Pengguna mengisi formulir.
2. React Hook Form menjalankan validasi berdasarkan skema Zod.
3. Jika valid, data dikirim ke backend melalui mutation.
4. Jika server mengembalikan 422, error dipetakan ke field melalui `terapkanErrorServer`.
5. Field yang dikenal menampilkan pesan di bawah kolom terkait.
6. Field yang tidak dikenal dan error selain validasi field ditampilkan melalui `errors.root.server`.
7. Isian formulir tetap dipertahankan ketika request gagal.

### 17.7 Pengecualian Terdokumentasi: useEffect

Penggunaan `useEffect` untuk mengambil data halaman tidak digunakan. Pengambilan data server dikelola melalui TanStack Query.

Dua pengecualian yang berkaitan dengan pengelolaan data dan sesi adalah:

| Tempat | Fungsi | Alasan |
|---|---|---|
| `HalamanJurnal` dan `HalamanMentorJurnal` | Prefetch halaman berikutnya | Menyiapkan data ke cache, bukan menyalin data query ke state |
| `AuthProvider` | Memulihkan sesi saat aplikasi dibuka | Proses boot autentikasi yang menentukan status pengguna |

Penggunaan `useEffect` lainnya tetap diperbolehkan jika memang mengelola efek samping non-fetching, misalnya:

- `PencarianJurnal`: memasang dan membersihkan event listener keyboard.
- `useLocalStorage`: menyimpan perubahan nilai ke localStorage.
- `EfekStrictMode`: latihan untuk mengamati siklus efek React.

### 17.8 Hasil Audit Arsitektur Data

Pemeriksaan dilakukan melalui pengujian aplikasi dan pencarian kode.

| Pemeriksaan | Hasil |
|---|---|
| Pagination menggunakan data sebelumnya selama berpindah halaman | Berhasil |
| Prefetch halaman berikutnya | Berhasil |
| Query key terpusat | Berhasil |
| Retry 403 hanya satu request | Berhasil |
| Retry 500 maksimal tiga request | Berhasil |
| staleTime 30 detik | Berhasil |
| Cache dibersihkan saat logout | Berhasil |
| Data akun sebelumnya tidak terbawa pada query cache setelah login berikutnya | Query baru terbentuk; kepemilikan isi data masih perlu dikonfirmasi |
| Tidak ada fetching data halaman menggunakan useEffect | Berhasil berdasarkan audit kode |

---

## 18. Aturan Validasi di Tiga Tempat

Validasi data diterapkan pada tiga lapisan:

1. DTO backend.
2. Dokumentasi OpenAPI.
3. Skema Zod frontend.

Ketiganya harus mengikuti aturan validasi yang sama agar data yang diterima frontend, dokumentasi API, dan backend tetap konsisten.

| Lapisan | Tanggung Jawab |
|---|---|
| DTO Backend | Memvalidasi data yang benar-benar diterima server |
| OpenAPI | Mendokumentasikan kontrak dan aturan data API |
| Zod Frontend | Memvalidasi input pengguna sebelum dikirim ke server |

### Tabel Aturan Validasi

**Bagian ini perlu dilengkapi menggunakan tabel asli dari SOAL 6 Kamis.**

| Field | Aturan DTO Backend | Aturan OpenAPI | Aturan Zod Frontend |
|---|---|---|---|
| Lengkapi berdasarkan hasil SOAL 6 Kamis | — | — | — |

Validasi frontend membantu pengguna mendapatkan umpan balik lebih awal. Namun, validasi backend tetap diperlukan karena request dapat dikirim tanpa melalui antarmuka frontend.

---

## 19. Jawaban dan Refleksi Minggu 21

### Refleksi: Status vs FetchStatus dan Server State

Pada minggu ini, saya mempelajari perbedaan `status` dan `fetchStatus` pada TanStack Query.

`status` digunakan untuk mengetahui kondisi data, apakah masih menunggu, berhasil dimuat, atau mengalami error. Sementara itu, `fetchStatus` menunjukkan apakah aplikasi sedang mengambil data dari server atau tidak.

Saya juga memahami bahwa keduanya bisa memiliki kondisi yang berbeda. Contohnya, ketika kembali ke tab aplikasi setelah data menjadi stale, data lama tetap ditampilkan sambil aplikasi mengambil data terbaru di latar belakang. Dengan begitu, pengguna tidak perlu melihat halaman memuat ulang seluruhnya.

Selain itu, saya belajar bahwa menyimpan salinan data dari server ke `useState` dapat menimbulkan dua sumber data yang berbeda. Salinan tersebut bisa tidak sesuai dengan data terbaru dan harus diperbarui secara manual.

Dengan TanStack Query, pengelolaan server state menjadi lebih teratur karena data disimpan dalam cache dan dapat digunakan oleh beberapa komponen tanpa harus melakukan permintaan API berulang kali.

### Refleksi: Query vs Mutation

Query digunakan untuk membaca data. Query dapat berjalan otomatis, hasilnya disimpan di cache, dan dapat diulang ketika diperlukan.

Mutation digunakan untuk mengubah data. Mutation hanya berjalan ketika dipanggil, tidak menyimpan hasil sebagai query cache, dan tidak diulang otomatis.

Menambah jurnal tidak boleh diulang secara diam-diam karena permintaan pertama bisa saja sudah diproses server sementara jawabannya hilang di jaringan. Jika request diulang, pengguna berisiko membuat dua jurnal.

Sebaliknya, mengambil daftar jurnal boleh diulang karena operasi tersebut hanya membaca data dan tidak mengubah apa pun di server.

Saya juga mempelajari bahwa pembaruan optimistis memiliki risiko. Pengguna dapat melihat perubahan seolah-olah berhasil, padahal server belum memberikan konfirmasi. Jika server menolak permintaan, data harus dikembalikan melalui rollback.

Karena itu, pembaruan optimistis perlu memiliki mekanisme rollback dan sinkronisasi akhir dengan server melalui `onSettled`.

## Aturan Layout

1. **Lebar konten maksimum `max-w-5xl`** dengan `px-4` dan `mx-auto`, ditetapkan satu kali di `AppShell`. Halaman di dalamnya tidak mengatur lebar konten utama sendiri.
2. **Jarak antar elemen menggunakan skala Tailwind**, seperti `gap-4`, `gap-6`, atau `space-y-4`, bukan nilai piksel bebas.
3. **Menggunakan pendekatan mobile-first**: kelas tanpa awalan digunakan untuk tampilan ponsel, sedangkan awalan seperti `md:` digunakan untuk menyesuaikan tampilan layar yang lebih lebar.

## Tema dan Aksesibilitas

### Tema

Tiga pilihan: terang, gelap, dan ikuti sistem (bawaan). Pilihan disimpan di `localStorage` (kunci `tema`, nilai teks polos).

Ini satu-satunya penggunaan `localStorage` di aplikasi: preferensi non-rahasia. Token tidak pernah disimpan di storage.

Tema ditentukan oleh skrip kecil di `index.html` SEBELUM React berjalan, supaya tidak ada kilatan putih.

Kelas `dark` di `<html>` mengendalikan `dark:` (lewat `@custom-variant`).

Komponen CSS Modules yang belum dimigrasi ikut gelap lewat penimpaan token di `:root.dark`.

### Audit Aksesibilitas

Audit dilakukan menggunakan keyboard dan Lighthouse. Pengujian Lighthouse menggunakan kategori Accessibility.

| Halaman | Lighthouse terang | Lighthouse gelap | axe |
|---|---:|---:|---|
| /jurnal | 100 | 100 | Belum dijalankan |
| /mentor/jurnal | 100 | 100 | Belum dijalankan |

**Hasil pemeriksaan keyboard:**
- Navigasi menggunakan tombol `Tab` berhasil.
- Elemen interaktif dapat difokuskan.
- Tombol dan tautan dapat dioperasikan menggunakan `Enter`.

Skor hanyalah sebagian bukti: alat otomatis tidak menangkap seluruh masalah aksesibilitas. Pemeriksaan manual tambahan tetap diperlukan.

### Temuan dan Perbaikan

| Temuan | Lapis | Tingkat | Perbaikan |
|---|---|---|---|
| Tampilan beberapa komponen CSS Modules belum mengikuti tema gelap dengan benar | Tema | Sedang | Menambahkan penimpaan token pada `:root.dark` agar komponen seperti `FormJurnal`, `FormReview`, dan `FormLogin` mengikuti tema gelap. |
| Navigasi keyboard perlu diperiksa | 1 (Keyboard) | Selesai diuji | Memastikan elemen interaktif dapat difokuskan dengan `Tab` dan dioperasikan menggunakan `Enter`. |
| Aksesibilitas halaman perlu diverifikasi | 2 (Lighthouse) | Selesai diuji | Menjalankan Lighthouse pada halaman `/jurnal` dan `/mentor/jurnal` dalam mode terang dan gelap. Seluruh pengujian memperoleh skor 100. |

### Keterbatasan

- Beberapa komponen masih menggunakan CSS Modules, yaitu `FormLogin`, `FilterJurnal`, `FormJurnal`, `FormReview`, `RingkasanJurnal`, dan `PesertaCard`. Penyesuaian tema gelap dilakukan melalui token pada `:root.dark`.
- Penggunaan `localStorage` terdapat pada hook `useLocalStorage.ts` untuk penyimpanan preferensi tema. Perlu dipastikan tidak digunakan untuk menyimpan token autentikasi.
- Beberapa `console.log` masih ditemukan pada komponen aplikasi dan latihan. Log debug yang tidak diperlukan perlu dibersihkan sebelum rilis.
### 11. Mengapa Fungsi Murni Lebih Mudah Diuji daripada Komponen?

Fungsi murni lebih mudah diuji karena hasilnya hanya bergantung pada input yang diberikan. Pengujiannya tidak memerlukan tampilan, DOM, jaringan, maupun state tambahan. Hasil pengujian juga lebih mudah diprediksi dan prosesnya lebih cepat.

Berbeda dengan pengujian komponen yang membutuhkan lingkungan seperti jsdom, provider, dan proses render. Oleh karena itu, pengujian fungsi murni lebih sederhana dan mudah dilakukan.

## Langkah 7: Sesi Rusakkan Kodeku

Melakukan percobaan dengan sengaja membuat bug pada kode untuk mengetahui apakah pengujian otomatis dapat mendeteksinya.

| No. | Bug yang Dibuat | File | Hasil Pengujian |
|---|---|---|---|
| 1 | Menu tidak menutup setelah tautan diklik | `src/components/layout/AppShell.tsx` | Terdeteksi (1 tes gagal) |
| 2 | Teks status belum dan revisi tertukar | `src/components/jurnal/StatusBadge.tsx` | Terdeteksi (2 tes gagal) |
| 3 | Status memeriksa diarahkan ke halaman login | `src/auth/RutePrivat.tsx` | Terdeteksi (6 tes gagal) |
| 4 | Ikon panah pengurutan terbalik | `src/components/jurnal/KepalaUrut.tsx` | Terdeteksi (2 tes gagal) |

### Kesimpulan

Seluruh 4 bug berhasil dideteksi oleh pengujian otomatis. Setelah setiap percobaan, kode dikembalikan ke kondisi semula menggunakan `git restore`. Pemeriksaan terakhir menunjukkan working tree bersih.

## Penutup

Pada akhir pengembangan hingga Minggu 21, aplikasi Jurnal Magang telah menggunakan integrasi REST API, autentikasi access token dan refresh token, pemulihan sesi, pembatasan hak akses berdasarkan role, pengelolaan jurnal peserta, panel mentor, serta pengelolaan server state menggunakan TanStack Query.

Pengembangan Minggu 21 berfokus pada pengelolaan query dan mutation, penggunaan query key terpusat, prefetch halaman berikutnya, invalidasi cache, retry, staleTime, serta penanganan kondisi loading, error, dan data sebelumnya.

Pengujian yang telah dilakukan menunjukkan bahwa pagination, prefetch, invalidasi data setelah mutation, pembersihan cache, retry error, dan pemulihan data stale berjalan sesuai hasil yang diharapkan.

Pemeriksaan kode juga menunjukkan bahwa query key menggunakan konfigurasi terpusat dan tidak ada fetching data halaman yang dilakukan melalui useEffect.

Beberapa subtes masih memerlukan konfirmasi, terutama pengujian error formulir selain 422, error 422 pada review, serta beberapa pemeriksaan tambahan pada cache dan Network.

Penyempurnaan berikutnya difokuskan pada penyelesaian pengujian yang belum dikonfirmasi, penyempurnaan tampilan halaman Profil dan Panel Mentor, serta peningkatan informasi identitas peserta pada daftar jurnal.
