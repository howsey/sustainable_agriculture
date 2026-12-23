# AquaScore — Penilaian Keberlanjutan Tambak Udang (ASC & BAP)

Aplikasi web full-stack ter-Dockerisasi dengan arsitektur **3-tier** (`frontend/`, `backend/`, `database/`) untuk evaluasi keberlanjutan tambak udang berbasis standar **ASC & BAP** (4 aspek, 23 indikator) dengan visualisasi **Bola 3D Spider-Web**, **Grafik 4 Sudut**, cetak PDF, dan dashboard **Admin & Export CSV**.

## Struktur Folder

```text
sustainable_agriculture/
├── frontend/               # React + TypeScript + Vite + Tailwind + Nginx Dockerfile
│   ├── src/
│   ├── nginx.conf          # SPA server & reverse proxy /api -> backend:4000
│   └── Dockerfile
├── backend/                # Node.js + Express + TypeScript REST API
│   ├── src/
│   │   ├── index.ts
│   │   ├── db.ts
│   │   └── routes/assessments.ts
│   └── Dockerfile
├── database/               # PostgreSQL 16 schema + Firebase rules (opsional)
│   ├── init/01_init.sql
│   ├── firestore.rules
│   └── Dockerfile
├── docker-compose.yml      # Orkestrasi database + backend + frontend
└── .env.example
```

## Menjalankan dengan Docker (Disarankan)

1. Pastikan **Docker Desktop** sudah terpasang dan berjalan.
2. (Opsional) Salin `.env.example` menjadi `.env` jika ingin mengubah port, password database, PIN Admin, atau menambahkan Firebase.
3. Jalankan seluruh layanan (`database`, `backend`, `frontend`):

```bash
docker compose up --build -d
```

4. Akses aplikasi:
   - **Web App (Frontend)**: http://localhost:8080
   - **Health Check API (Backend)**: http://localhost:4000/api/health
   - **PostgreSQL (Database)**: `localhost:5432` (`aquascore_db`)

Untuk menghentikan layanan:
```bash
docker compose down
```

## Pengiriman Laporan PDF Otomatis ke Email

Saat responden menyelesaikan evaluasi, `backend/` otomatis membuat file **PDF laporan hasil** (ringkasan skor, grafik spider-web 4 aspek, keunggulan & fokus perbaikan, tabel bobot, dan rincian 23 indikator) lalu mengirimkannya langsung ke alamat email yang diisi responden.

Untuk mengaktifkan pengiriman email otomatis, salin `.env.example` menjadi `.env` lalu isi kredensial SMTP Anda (misalnya **Gmail App Password**, **Brevo**, atau **Resend SMTP**):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=emailanda@gmail.com
SMTP_PASS=xxxx-xxxx-xxxx-xxxx
SMTP_FROM="AquaScore <emailanda@gmail.com>"
```

> **Tips Gmail**: Aktifkan *2-Step Verification* pada akun Google Anda lalu buat **App Password** 16 karakter di pengaturan Keamanan Google, kemudian masukkan ke `SMTP_PASS`.

## Menjalankan Tanpa Docker (Mode Development)

### 1. Backend (`backend/`)
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```

> **Catatan Penyimpanan**: Frontend otomatis menyimpan ke **PostgreSQL** via `/api/assessments` saat backend aktif. Jika juga mengisi variabel `VITE_FIREBASE_*`, data dapat disinkronkan ke **Firebase Firestore**, dan jika berjalan offline tetap aman dengan fallback penyimpanan lokal browser.
