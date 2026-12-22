# KarirReady

CV premium Rp29.000 per dokumen. Pilih salah satu dari lima template, isi bagian CV, dan tempel deskripsi lowongan. Tombol EN/ID mengubah antarmuka utama dan judul bagian, tanpa menerjemahkan isi yang ditulis pengguna.

Estimasi ATS adalah persentase kata unik lowongan yang juga muncul di CV setelah normalisasi kapitalisasi dan penyaringan kata umum. Ini bukan prediksi kelulusan rekrutmen. AI mengusulkan ringkasan atau surat lamaran berdasarkan data formulir. Tinjau hasil sebelum memilih Gunakan dan Simpan. Surat tersimpan terpisah dari isi PDF.

Setelah pembayaran disetujui, buka Dashboard → Edit / PDF → Unduh PDF. Server memeriksa pemilik dan pembayaran. PDF menggunakan font standar Latin. Gunakan Cetak / Simpan PDF untuk aksara lain dan nonaktifkan header/footer browser. Dokumen berbayar dapat terus diedit dan diekspor.

## Menjalankan proyek

Gunakan Node.js 24.6+ dan npm. Aplikasi memakai Next.js App Router, TypeScript, Tailwind CSS, Input yang diadaptasi dari shadcn/ui, Supabase, dan OpenAI Responses API.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Ikuti [DEPLOYMENT.md](DEPLOYMENT.md) untuk konfigurasi. Tanpa Supabase hanya halaman awal dan editor lokal yang bisa digunakan. Tidak ada transaksi atau akun contoh. Data belum tersimpan hingga Simpan berhasil.

## Pengujian

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Tes memakai Node test runner. Pemeriksaan akses API menyimulasikan respons Supabase secara terisolasi. Pengujian staging tetap diperlukan untuk SQL, Storage, verifikasi email dan pembayaran.

## Struktur

- `app/page.tsx` mengelola editor, akun, dashboard dan checkout.
- `app/core.ts` menyimpan aturan validasi serta harga voucher.
- `app/api/route.ts` memeriksa token dan akses, memproses unggahan, pembayaran dan permintaan AI.
- `supabase/migrations` berisi tabel, indeks, fungsi, RLS dan bucket.

## Playwright

Jalankan `npm ci` lalu `npm run test:contracts` untuk pengujian API tanpa browser dan tanpa koneksi eksternal. Respons layanan disimulasikan dalam proses tes.

Job Playwright di GitHub Actions menyiapkan Chromium dan Supabase sementara dari migrasi repo. Tes desktop, tablet, dan ponsel memakai Chromium dengan lebar 1440, 768, dan 390 piksel. Unduh artefak playwright-report dari Actions untuk melihat hasil, screenshot dan trace kegagalan. Artefak dapat berisi sesi uji lokal. Jangan publikasikan trace.

Untuk menjalankan alur browser dari mesin pengembangan, gunakan database Supabase CLI lokal baru dan kosong di port standar dengan konfirmasi email lokal dimatikan. Terapkan migrasi repo, ekspor NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 serta NEXT_PUBLIC_SUPABASE_ANON_KEY dan SUPABASE_SERVICE_ROLE_KEY dari stack tersebut. Kosongkan variabel OpenAI. Jalankan `npx playwright install chromium`, `npm run build`, lalu `npm run test:e2e`. Tes dapat mengubah pengaturan, membuat akun, dan menyetujui transaksi simulasi di stack sementara. Jangan gunakan kredensial atau database produksi. Gunakan stack kosong baru untuk setiap pengulangan.

Pengiriman email eksternal, transaksi bank asli, pemutaran musik di perangkat fisik, dan respons OpenAI berbayar berada di luar cakupan tes ini.
