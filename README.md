# lpk_smkn1cirebon

Portal Resmi Seleksi & Peminatan Program Kerja & Magang ke Jepang (SO, Tokutei Ginou, IM Japan) — Bursa Kerja Khusus (BKK) SMK Negeri 1 Cirebon.

## Fitur Utama
- **Portal Pemilihan Siswa Kelas XII**: Validasi NIS, pemilihan jalur program (SO, TG, IM Japan), pilihan LPK mitra resmi, serta penerbitan bukti peminatan ber-barcode/kode referensi yang terkunci permanen.
- **Backend & Database**: Terintegrasi penuh dengan database MySQL Laragon (`lpk_jepang_smkn1`) dan REST API PHP (`api/index.php`).
- **Dashboard Admin BKK**: Manajemen kuota LPK, kelola data siswa (dukung Excel import & manual), pemantauan statistik peminatan secara real-time, serta export laporan lengkap (.xlsx dan cetak PDF resmi ber-kop dinas).

## Menjalankan Proyek
1. Pastikan **Laragon** (Apache & MySQL) aktif.
2. Jalankan perintah:
```bash
npm install
npm run dev
```
Buka browser di `http://localhost:5173/` untuk Portal Siswa atau `http://localhost:5173/#/admin` untuk Admin (password: `admin123`).
