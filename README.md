# Paris Ponsel Premium - E-Commerce & Repair Services

Ini adalah proyek *Full-Stack* Website Toko Elektronik dan Layanan Perbaikan Perangkat Pintar (*Phone Sales & Repair Services*), yang dibangun menggunakan **Vue.js 3** (Frontend) dan **Node.js + Express** (Backend). Seluruh sistem penyimpanan data telah dimigrasikan sepenuhnya dari Supabase ke database lokal **SQLite** menggunakan **Prisma ORM**.

Antarmuka website dirancang dengan estetika premium bergaya *Obsidian Dark Mode* & *Glassmorphism* menggunakan Vanilla CSS murni.

---

## 🚀 Panduan Deployment Cepat
*   **Untuk Development Lokal (Manual)**: Baca panduan di bawah ini.
*   **Untuk Production (Docker + Cloudflare Tunnel + Single Domain)**: Silakan baca panduan lengkap di [PRODUCTION_SETUP.md](file:///home/nanda_riansyah/PARIS_PONSEL/PRODUCTION_SETUP.md).

---

## 🛠 Teknologi yang Digunakan

- **Frontend**:
  - Vue.js 3 (Composition API)
  - Vite (Build Tool & Dev Server)
  - Vue Router (Sistem Perutean)
  - Vanilla CSS (Glassmorphism, custom neon gradients)
- **Backend**:
  - Node.js & Express.js (REST API Server)
  - Prisma ORM (Object-Relational Mapping)
  - JSON Web Tokens (JWT) & Bcrypt (Autentikasi Lokal Aman)
  - Midtrans Snap API (Gateway Pembayaran Otomatis)
  - RajaOngkir API (Perhitungan Ongkos Kirim Real-time)
- **Database**:
  - SQLite (Penyimpanan data lokal cepat berbasis file)

---

## 📋 Prasyarat

Pastikan perangkat lunak berikut telah terpasang di komputer Anda sebelum menjalankan proyek:
- [Node.js](https://nodejs.org/) (Versi 18.x atau yang terbaru)
- NPM (Secara otomatis terpasang bersama Node.js)

---

## 🚀 Cara Menjalankan Proyek di Komputer Lokal

Karena proyek ini bersifat *full-stack*, Anda perlu menjalankan **dua terminal secara bersamaan**: satu untuk server Backend dan satu untuk server Frontend.

### 1. Konfigurasi Backend & Database (Node.js + Prisma)

Buka terminal baru dan arahkan ke direktori `backend/`:

```bash
# 1. Masuk ke folder backend
cd backend

# 2. Instal semua modul dependensi backend
npm install

# 3. Buat file .env di folder backend dan sesuaikan konfigurasinya:
# (Contoh isi file .env tersedia di bagian bawah panduan ini)

# 4. Jalankan migrasi Prisma untuk membuat tabel database SQLite
npx prisma migrate dev --name init

# 5. Jalankan script seeding untuk mengisi data produk, katalog, dan jadwal toko
node prisma/seed.js

# 6. Jalankan server backend
node server.js
```

> Server backend akan berjalan pada **http://localhost:3000**.

---

### 2. Menjalankan Frontend (Vue.js + Vite)

Buka tab terminal baru (biarkan terminal backend tetap menyala) dan arahkan ke direktori `frontend/`:

```bash
# 1. Masuk ke folder frontend
cd frontend

# 2. Instal semua modul dependensi frontend
npm install

# 3. Jalankan server development Vite
npm run dev
```

> Aplikasi frontend akan berjalan di alamat **http://localhost:5173/**.

---

## 📂 Struktur Direktori Proyek Utama

```text
📦 website js
 ┣ 📂 backend           # Server Side (Node.js & Express)
 ┃ ┣ 📂 data            # Folder database SQLite (dev.db)
 ┃ ┣ 📂 prisma          # Skema Prisma & Script Seeding (schema.prisma, seed.js)
 ┃ ┣ 📜 package.json    # Konfigurasi dependensi Backend
 ┃ ┗ 📜 server.js       # File utama pembuka port API 3000
 ┃
 ┣ 📂 frontend          # Client Side (Vue.js + Vite)
 ┃ ┣ 📂 src             # Kode sumber aplikasi Vue
 ┃ ┃ ┣ 📂 components    # Komponen-komponen UI modular
 ┃ ┃ ┣ 📂 composables   # Fungsi logika reusable (useAuth, useCart)
 ┃ ┃ ┣ 📂 router        # Konfigurasi rute halaman Vue Router
 ┃ ┃ ┣ 📂 views         # Halaman utama aplikasi (Home, Cart, Checkout, Auth, dsb)
 ┃ ┃ ┣ 📜 App.vue       # Komponen Root Vue 
 ┃ ┃ ┣ 📜 main.js       # Titik masuk eksekusi (Entry point) Vue
 ┃ ┃ ┗ 📜 style.css     # Desain Styling Utama Vanilla CSS
 ┃ ┣ 📜 package.json    # Konfigurasi dependensi Frontend
 ┃ ┗ 📜 vite.config.js  # Konfigurasi proxy server untuk mencegah isu CORS
 ┃
 ┗ 📜 README.md         # File panduan ini
```

---

## ✨ Fitur-Fitur Premium

1. **Obsidian Glassmorphism Theme**: Desain antarmuka futuristik berbasis warna gelap dengan efek kaca blur (`backdrop-filter`) dan aksen warna neon.
2. **Katalog Produk Interaktif**: Memungkinkan penyaringan kategori handphone & aksesoris secara instan.
3. **Autentikasi Lokal JWT**: Proses daftar dan masuk akun langsung disimpan ke SQLite dengan password terenkripsi bcrypt.
4. **Keranjang Belanja Fleksibel**: Perhitungan total belanjaan instan dan visualisasi item yang menawan.
5. **Checkout Terintegrasi**: Pengambilan data provinsi & kota dari RajaOngkir secara dinamis untuk menentukan biaya ongkir (JNE, TIKI, POS).
6. **Integrasi Gerbang Pembayaran Midtrans**: Proses pembayaran interaktif dengan Snap Popup.
7. **Timelines History & Tiket Servis**: Lacak status perbaikan perangkat Anda dengan timeline visual yang interaktif.

---

## 📝 Contoh Konfigurasi `.env` (Direktori `backend/`)

Buat file bernama `.env` di dalam folder `backend/` dan masukkan variabel berikut:

```env
# Database URL untuk SQLite
DATABASE_URL="file:./data/dev.db"

# JWT Secret Key untuk enkripsi token login
JWT_SECRET="paris-ponsel-super-secret-key-12345"

# Konfigurasi RajaOngkir (Tipe Starter/Pro)
RAJAONGKIR_API_KEY="masukkan_api_key_rajaongkir_anda"

# Konfigurasi Midtrans
MIDTRANS_SERVER_KEY="masukkan_server_key_midtrans_anda"
MIDTRANS_CLIENT_KEY="masukkan_client_key_midtrans_anda"
MIDTRANS_IS_PRODUCTION=false

# Konfigurasi Notifikasi Email Gmail (Opsional)
EMAIL_USER="email_anda@gmail.com"
EMAIL_PASS="sandi_aplikasi_gmail_anda"
```
