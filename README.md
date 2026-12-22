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
