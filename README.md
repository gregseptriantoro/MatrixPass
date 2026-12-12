# MatrixPass — Simulasi Brute-Force Password Email & Analisis Entropi

**MatrixPass** adalah aplikasi web edukatif interaktif yang memvisualisasikan cara kerja serangan *brute-force* terhadap password akun email secara *real-time*. Aplikasi ini memadukan efek terminal Matrix gelap beraksen hijau fosfor, slot dekoder karakter langsung, tiga strategi serangan otomatis, serta grafik kurva tingkat kesulitan password berbasis entropi.

> **Catatan Edukasi & Privasi:** Seluruh proses simulasi berjalan **100% secara lokal di browser Anda**. Aplikasi tidak pernah mengirimkan data kredensial ke server mana pun dan tidak melakukan serangan jaringan ke layanan email eksternal.

---

## Fitur Utama

- **Terminal Matrix & Hujan Karakter Real-Time**
  - Latar kanvas *Matrix Rain* berbasis Canvas 2D yang kecepatannya bereaksi terhadap status simulasi (serta mendukung `prefers-reduced-motion`).
  - Aliran log terminal langsung yang menampilkan nomor percobaan, tag strategi, kandidat password, serta status eksplisit `COCOK` atau `DITOLAK`.
- **Visualisasi Slot Dekoder Karakter**
  - Menampilkan setiap posisi karakter target yang berkedip saat pemindaian berlangsung dan terkunci secara visual ketika karakter atau kombinasi cocok.
- **Tiga Strategi Serangan Interaktif**
  - **Dictionary Attack**: Menguji potongan nama akun email target dan daftar kata populer yang umum bocor.
  - **Karakter Acak (Brute-Force)**: Menyusun kombinasi karakter secara sistematis berdasarkan himpunan aktif (`a-z`, `A-Z`, `0-9`, `!@#`).
  - **Hybrid Attack**: Memutasikan kata kamus dengan huruf kapital, substitusi *leet-speak* (`a → 4`, `e → 3`, `i → 1`, `o → 0`), dan akhiran tahun/simbol.
- **Mode Realistis vs Demonstrasi Visual**
  - **Mode Realistis**: Menjalankan pencarian nyata dan menghentikan serangan ketika kamus habis atau ruang kunci terlalu besar—menunjukkan secara jujur ketahanan password kuat.
  - **Demonstrasi Visual**: Menampilkan animasi penguncian karakter demi karakter dari kiri ke kanan agar proses dekode tetap dapat diamati pada password panjang.
- **Grafik Tingkat Kesulitan Password (Kurva Logaritmik)**
  - Memetakan posisi entropi efektif password Anda terhadap kurva estimasi waktu retas (milidetik hingga miliaran tahun), dilengkapi perbandingan ketahanan tiap mode, rincian komposisi karakter, dan titik tolok ukur yang dapat diklik untuk langsung diuji.
- **Panduan Cepat & Dokumentasi Interaktif**
  - Dilengkapi toggle **Cara Pakai Simulasi** di atas panggung utama dengan tombol uji instan 1-klik, penjelasan inline di panel kontrol, serta bagian dokumentasi terstruktur lengkap.

---

## Cara Penggunaan Simulasi

1. **Siapkan Target Email & Password**
   - Pilih salah satu **Preset Skenario** (`Kamus Populer`, `PIN 4 Digit`, `Mutasi Hybrid`, `Kombinasi Kuat`), atau ketikkan alamat email dan password kustom Anda sendiri di panel kontrol kanan.
   - Anda juga dapat menekan **Buat Password Kuat** atau **Uji Skenario Acak** di bilah atas.
2. **Pilih Strategi & Perilaku Simulasi**
   - Pilih tab strategi **Dictionary**, **Karakter Acak**, atau **Hybrid**.
   - Pilih **Mode Realistis** untuk uji ketahanan nyata, atau **Demonstrasi Visual** untuk melihat animasi penguncian slot karakter.
   - Pada mode **Karakter Acak**, aktifkan atau nonaktifkan himpunan karakter (`a-z`, `A-Z`, `0-9`, `!@#`) sesuai kebutuhan.
3. **Atur Kecepatan & Kendalikan Eksekusi**
   - Geser slider kecepatan antara `5` hingga `240` percobaan per detik.
   - Tekan **Mulai Simulasi** untuk menjalankan, **Jeda** untuk menghentikan sementara, **Langkah** untuk menguji tepat 1 kandidat per klik, atau **Reset** untuk mengulang dari awal.
4. **Analisis Grafik Kesulitan**
   - Gulir ke bagian **Grafik Tingkat Kesulitan Password** untuk melihat skor, bit entropi efektif, estimasi waktu retas tiap mode serangan, serta saran perbaikan password.

---

## Menjalankan Proyek Secara Lokal

### Prasyarat

- **Node.js** versi `20` atau `22` (disarankan LTS)
- **npm**

### Langkah Instalasi & Pengembangan

```bash
# 1. Klon repositori
git clone https://github.com/<username>/<nama-repo>.git
cd <nama-repo>

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan (port 3000)
npm run dev
```

### Validasi Kode & Build Produksi

```bash
# Pemeriksaan tipe TypeScript
npm run lint

# Build bundel produksi ke folder dist/
npm run build

# Pratinjau hasil build produksi secara lokal
npm run preview
```

---

## CI/CD GitHub Actions & GitHub Pages

Repositori ini dilengkapi pipeline otomatis di `.github/workflows/ci-cd.yml` yang berjalan pada setiap `push` dan `pull_request` ke branch `main` atau `master`:

1. **Job `ci` (Lint, Typecheck & Build)**
   - Memasang dependensi Node.js, menjalankan `npm run lint` (`tsc --noEmit`), mengatur `VITE_BASE_PATH` secara otomatis sesuai nama repositori untuk GitHub Pages, lalu menjalankan `npm run build`.
2. **Job `deploy` (Deploy ke GitHub Pages)**
   - Berjalan otomatis setelah job `ci` lolos pada `push` ke `main`/`master` dan mempublikasikan isi `dist/` ke lingkungan `github-pages`.

### Cara Mengaktifkan GitHub Pages di Repositori Anda

1. Buka repositori Anda di GitHub, lalu masuk ke **Settings** → **Pages**.
2. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
3. Push kode ke branch `main` (atau jalankan workflow **CI/CD & Deploy ke GitHub Pages** secara manual melalui tab **Actions**).

---

## Pembaruan Deskripsi & Topics Repositori GitHub

Sumber metadata repositori tersimpan di `.github/repo-metadata.json`.

### Draf Deskripsi & Topics Siap Pakai

- **Deskripsi Singkat:**
  > Simulasi interaktif brute-force password email secara real-time dengan efek terminal Matrix, tiga mode serangan (Dictionary, Karakter Acak, Hybrid), dan grafik tingkat kesulitan berbasis entropi.
- **Topics:**
  `brute-force-simulator`, `password-strength`, `cybersecurity-education`, `matrix-terminal`, `entropy-analysis`, `react`, `typescript`, `vite`, `tailwindcss`

### Opsi A: Sinkronisasi Otomatis via GitHub Actions

Workflow `.github/workflows/sync-repo-metadata.yml` akan menyinkronkan deskripsi, URL homepage GitHub Pages, dan topics dari `.github/repo-metadata.json`:

1. Buat *Fine-grained Personal Access Token* di GitHub dengan izin **Administration: Read and write** untuk repositori terkait.
2. Simpan token tersebut di **Settings → Secrets and variables → Actions** dengan nama secret `REPO_METADATA_TOKEN`.
3. Jalankan workflow **Sinkronisasi Deskripsi & Topics Repo GitHub** melalui tab **Actions** (atau otomatis saat `.github/repo-metadata.json` diperbarui).

### Opsi B: Sinkronisasi Sekali Jalan dari Terminal Lokal (`gh CLI`)

Jika Anda sudah login menggunakan [GitHub CLI (`gh`)](https://cli.github.com/), jalankan skrip berikut dari root repositori:

```bash
bash scripts/sync-github-repo.sh <username>/<nama-repo>
```

Atau jalankan perintah langsung:

```bash
gh repo edit <username>/<nama-repo> \
  --description "Simulasi interaktif brute-force password email secara real-time dengan efek terminal Matrix, tiga mode serangan (Dictionary, Karakter Acak, Hybrid), dan grafik tingkat kesulitan berbasis entropi." \
  --homepage "https://<username>.github.io/<nama-repo>/" \
  --add-topic brute-force-simulator,password-strength,cybersecurity-education,matrix-terminal,entropy-analysis,react,typescript,vite,tailwindcss
```

---

## Teknologi yang Digunakan

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React**
- **HTML5 Canvas 2D & SVG Kustom**
