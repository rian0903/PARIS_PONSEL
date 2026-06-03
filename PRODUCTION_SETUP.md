# 🚀 Panduan Deployment Tahap Production - Paris Ponsel

Panduan ini berisi langkah-langkah lengkap untuk men-deploy aplikasi **Paris Ponsel** ke server produksi (Home Server atau VPS) menggunakan **Docker Compose**, **Cloudflare Tunnel**, dan **Single Domain** (`https://parisponsel.shop`).

---

## 🌐 Arsitektur Jaringan (Single Domain)

Seluruh sistem di-deploy di bawah satu domain tunggal tanpa domain/subdomain tambahan untuk API backend. 

```text
Pengunjung (Internet)
       │
       ▼ (HTTPS)
[ Cloudflare Tunnel ] (parisponsel.shop)
       │
       ▼ (Akses Tunnel Lokal ke port 5185)
[ Nginx (Frontend Container) ] (Port 5185 -> 80)
       ├── /api/*      ──► Proxy ke [ Express.js Backend (Port 3085) ]
       ├── /admin/*    ──► Proxy ke [ Static Admin Portal (Backend) ]
       ├── /uploads/*  ──► Proxy ke [ Static Assets / Uploads (Backend) ]
       └── / (Lainnya) ──► Melayani aset statis Vue.js Frontend (Vue SPA)
```

---

## 📋 Prasyarat Server

Sebelum memulai, pastikan server Anda sudah terinstal perangkat lunak berikut:
1.  **Docker & Docker Compose**:
    ```bash
    docker --version
    docker compose version
    ```
2.  **Cloudflare Tunnel (`cloudflared`)**: Terinstal dan terhubung ke akun Cloudflare Anda.

---

## 🚀 Langkah-Langkah Deployment

### Langkah 1: Persiapan Repositori & Berkas
Clone repositori ke dalam server produksi Anda dan masuk ke direktori proyek:
```bash
git clone git@github.com:rian0903/PARIS_PONSEL.git
cd PARIS_PONSEL
```

### Langkah 2: Konfigurasi Environment Variables
Salin templat berkas `.env.docker` menjadi `.env` di root folder proyek:
```bash
cp .env.docker .env
```

Edit berkas `.env` menggunakan editor teks (seperti `nano`):
```bash
nano .env
```

Sesuaikan nilai-nilai berikut untuk tahap produksi:
```ini
# ---- PORT SISTEM ----
# Tetap biarkan default jika tidak berbenturan dengan aplikasi lain
FRONTEND_PORT=5185
BACKEND_PORT=3085

# ---- SETTING APLIKASI ----
# WAJIB ubah ke domain asli Anda agar CORS & callback pembayaran bekerja
FRONTEND_URL=https://parisponsel.shop

# WAJIB ubah dengan string acak yang panjang dan aman
JWT_SECRET=buat_jwt_secret_acak_anda_disini

# ---- LAYANAN EMAIL (GMAIL SMTP) ----
EMAIL_USER=email_anda@gmail.com
EMAIL_PASS=sandi_aplikasi_gmail_anda

# ---- GOOGLE OAUTH ----
GOOGLE_CLIENT_ID=client_id_google_production_anda
GOOGLE_CLIENT_SECRET=client_secret_google_production_anda

# ---- PAYMENT GATEWAY (MIDTRANS) ----
MIDTRANS_SERVER_KEY=server_key_production_midtrans_anda
MIDTRANS_CLIENT_KEY=client_key_production_midtrans_anda
MIDTRANS_IS_PRODUCTION=true # Set ke true untuk mode pembayaran asli

# ---- ONGKOS KIRIM (RAJAONGKIR) ----
RAJAONGKIR_API_KEY=api_key_rajaongkir_anda
```

### Langkah 3: Build & Jalankan Kontainer
Build image Docker dan jalankan semua kontainer di background (*detached mode*):
```bash
docker compose up -d --build
```

Periksa apakah semua kontainer telah berjalan dengan normal:
```bash
docker compose ps
```
*Pastikan kontainer `paris-ponsel-backend` berstatus `Up (healthy)`.*

### Langkah 4: Migrasi & Seeding Database
Jalankan migrasi skema database Prisma di dalam kontainer backend:
```bash
docker compose exec backend npx prisma migrate deploy
```

Jalankan perintah pengisian data awal (seeding) untuk membuat akun Admin dan data produk default:
```bash
docker compose exec backend node prisma/seed.js
```

> [!WARNING]
> Perintah seed di atas akan menghapus database lama Anda jika dijalankan ulang. Jalankan perintah ini **hanya satu kali saja** saat pertama kali men-deploy aplikasi di server Anda.

### Langkah 5: Konfigurasi Cloudflare Tunnel
Konfigurasikan Cloudflare Tunnel Anda untuk mengarahkan domain `parisponsel.shop` ke alamat lokal server Anda:

*   **Public Hostname**: `parisponsel.shop`
*   **Service Type**: `HTTP`
*   **URL**: `http://192.168.1.2:5185` *(Sesuaikan IP dengan IP lokal Home Server Anda)*

---

## 👥 Akun Default Production (Hasil Seeding)
Setelah melakukan langkah seeding di atas, akun default berikut sudah terbuat dan siap digunakan:

1.  **Akun Admin**:
    *   **URL Akses**: `https://parisponsel.shop/admin`
    *   **Email**: `admin@parisponsel.com`
    *   **Password**: `admin123`
2.  **Akun Customer**:
    *   **Email**: `customer@parisponsel.com`
    *   **Password**: `customer123`

---

## 🛠 Panduan Pemeliharaan (Maintenance)

*   **Melihat Log Backend**:
    ```bash
    docker compose logs -f backend
    ```
*   **Melihat Log Nginx / Frontend**:
    ```bash
    docker compose logs -f frontend
    ```
*   **Mematikan Aplikasi**:
    ```bash
    docker compose down
    ```
*   **Melakukan Update Versi Terbaru**:
    ```bash
    git pull origin main
    docker compose up -d --build
    ```
