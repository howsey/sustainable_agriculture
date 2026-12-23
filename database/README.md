# Database Layer (`database/`)

Folder ini berisi skema inisialisasi PostgreSQL untuk Docker Compose serta referensi aturan keamanan Firebase Firestore (opsional).

## Struktur
- `init/01_init.sql` — Dieksekusi otomatis oleh container `postgres:16-alpine` saat volume pertama kali dibuat. Membentuk tabel `sustainability_assessments` dengan kolom terindeks untuk pelaporan cepat (`nama_lengkap`, `nama_instansi`, `produk_tambak`, `kondisi_tambak`, `composite_score`, `category`) serta kolom `JSONB` (`profile`, `scores`, `result`) untuk rincian 23 indikator.
- `firestore.rules` — Referensi aturan keamanan jika ingin sekaligus menghubungkan Firebase Firestore.
