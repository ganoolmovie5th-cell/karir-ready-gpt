# Deployment Vercel

1. Gunakan proyek Free bersama janjikita-karirready. Auth dipakai bersama. Jalankan kedua migrasi dari masing-masing repo hanya sekali, 001 untuk JanjiKita dan 002 untuk KarirReady. Jangan gunakan versi lama KarirReady dengan proyek bersama. Kunci server dapat mengakses kedua aplikasi. Batasi ke server produksi tepercaya. Izinkan kedua origin HTTPS di Auth > URL Configuration. Jalankan seluruh `supabase/migrations/002_cv_store.sql` sekali di SQL Editor. Pastikan bucket cv_proofs privat dan cv_media publik. Jangan menambahkan kebijakan tulis langsung bagi pengguna.
2. Aktifkan Auth email/password dan konfirmasi email. Konfigurasikan SMTP, batas percobaan login, Site URL dan redirect yang sesuai dengan domain deployment. Gunakan proyek terpisah untuk staging.
3. Isi variabel berikut di .env.local untuk pengembangan dan di Environment Variables proyek Vercel untuk deployment. Jangan menyimpan berkas rahasia dalam Git.

| Variabel | Isi |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | URL proyek |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Kunci anon atau publishable |
| SUPABASE_SERVICE_ROLE_KEY | Kunci service_role khusus server |
| OPENAI_API_KEY | Kunci server dengan batas pengeluaran |
| OPENAI_MODEL | ID model dengan akses Responses API yang telah diuji pada akun tersebut |

4. Push main ke origin, impor repo sebagai proyek Next.js di Vercel, gunakan Node 24 dan perintah build npm run build. Deploy ulang setelah perubahan variabel publik. Pastikan proxy tidak mempercayai alamat IP yang dikirim bebas oleh klien. API menggunakan x-vercel-forwarded-for lalu x-real-ip. Di lokal semua klien berbagi kuota bila header kosong.
5. Daftarkan dan verifikasi akun operator. Cocokkan UUID di Supabase Auth. Jalankan perintah berikut di SQL Editor setelah mengganti placeholder. Keluar lalu masuk ulang.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"cv_role":"admin"}'::jsonb
where id = '<UUID_OPERATOR>'::uuid;
```

6. Melalui Admin, isi rekening beserta pemilik dan/atau unggah QRIS resmi. Verifikasi nominal dan QRIS sendiri sebelum menerima transaksi. Voucher berbentuk objek JSON kode ke persen bulat 1–99, misalnya `{"HEMAT":10}`. Gunakan `{}` untuk menonaktifkan. Kode berlaku berulang sampai dihapus. Harga final disimpan saat bukti dikirim.
7. Cocokkan bukti dengan mutasi rekening, jumlah, waktu dan referensi unik di pihak bank. Hanya pilih paid setelah dana diterima dan belum dipakai untuk transaksi lain. Pilih rejected agar pelanggan dapat mengirim ulang. Statistik menjumlahkan pembayaran paid. Tautan bukti privat berlaku 120 detik.

## Sebelum menerima pelanggan

- Uji dua akun pelanggan, satu admin dan jendela anonim. Pastikan pelanggan kedua tidak dapat membaca atau mengubah dokumen maupun bukti pelanggan pertama melalui API atau REST langsung.
- Uji voucher salah, perubahan harga, unggahan tidak sah, pengiriman ulang, penolakan, persetujuan dan akses premium sebelum/sesudah verifikasi. Unggahan maksimum 3 MB per berkas (JPEG, PNG, WebP atau MP3 untuk musik).
- Uji satu panggilan AI dengan data nonpribadi. Kuota aplikasi 10 panggilan per akun per jam dan 500 per hari secara global. Pastikan mode tanpa kunci menampilkan pesan kesalahan.
- Periksa tampilan ponsel dan desktop, tautan keluar, hasil premium, konfirmasi email dan log tanpa data sensitif. Siapkan kebijakan privasi, retensi bukti, penghapusan media tak terpakai dan backup. Media publik dapat diakses oleh siapa saja yang mengetahui URL.
- Untuk rollback aplikasi, promosikan deployment Vercel sebelumnya yang kompatibel dengan skema. Jangan hapus tabel produksi. Pulihkan backup terpisah bila diperlukan.
