# Paris Ponsel - E-Commerce 

Ini adalah proyek *Full-Stack* Website Toko Elektronik (Phone & Accessories Sales), yang dibangun menggunakan **Vue.js 3** (Frontend) dan **Node.js + Express** (Backend). Seluruh sistem penyimpanan data telah dimigrasikan sepenuhnya dari Supabase ke database lokal **SQLite** menggunakan **Prisma ORM**.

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

## 👤 Kredensial Akun Default (Login)

Setelah menjalankan proses seeding database (`node prisma/seed.js`), Anda dapat menggunakan akun bawaan berikut untuk masuk ke sistem:

1. **Akun Admin** (Untuk mengelola dasbor `/admin`):
   * **Email**: `admin@parisponsel.com`
   * **Password**: `admin123`
   * **Akses Dasbor**: Buka tautan `http://localhost:5173/admin` atau klik menu **Admin** di navbar setelah berhasil login.

2. **Akun Pelanggan (Customer)**:
   * **Email**: `customer@parisponsel.com`
   * **Password**: `customer123`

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

## 🔄 Alur Kerja & Fitur Utama Sistem

Sistem **Paris Ponsel** dirancang secara terintegrasi antara Frontend, Backend API, Database SQLite (via Prisma), serta API Pihak Ketiga (Midtrans & RajaOngkir). Berikut adalah penjelasan alur kerja sistem dari setiap fitur utama:

### 1. Alur Autentikasi Pengguna & Manajemen Sesi (Authentication Flow)
```mermaid
sequenceDiagram
    participant User as Pelanggan / Admin
    participant FE as Frontend (Vue.js)
    participant BE as Backend (Express.js)
    participant DB as SQLite (Prisma)
    participant Google as Google Auth API

    alt Registrasi / Login Lokal
        User->>FE: Isi Form Email & Password
        FE->>BE: POST /api/auth/register ATAU /api/auth/login
        BE->>DB: Cari User berdasarkan Email
        DB-->>BE: Data User (Ada/Tidak)
        Note over BE: Register: Enkripsi Bcrypt<br/>Login: Cocokkan Hash Password
        BE->>BE: Generate JWT Token
        BE-->>FE: Response Token & Metadata User (Nama, Role)
        FE->>FE: Simpan Token di LocalStorage (paris_ponsel_session)
    else Login Google OAuth
        User->>FE: Klik tombol "Login Google"
        FE->>Google: Autentikasi Akun Google
        Google-->>FE: Kembalikan ID Token (Credential)
        FE->>BE: POST /api/auth/google-login { credential }
        BE->>Google: Verifikasi token ke API Google Tokeninfo
        Google-->>BE: Token valid & kirim data email/nama
        BE->>DB: Cari / Buat User baru (jika belum terdaftar)
        DB-->>BE: Data User
        BE->>BE: Generate JWT Token
        BE-->>FE: Response Token & Metadata User
        FE->>FE: Simpan Token di LocalStorage
    end
```
* **Registrasi & Login Lokal**: Data kredensial pengguna diproses secara aman. Kata sandi dienkripsi dengan algoritma `bcrypt` sebelum disimpan ke database SQLite lokal. Sesi diatur menggunakan JSON Web Token (JWT).
* **Google OAuth**: Memungkinkan pengguna masuk dengan cepat tanpa mengetik kata sandi. Backend melakukan panggilan verifikasi token Google secara langsung dan aman.

---

### 2. Alur Transaksi E-Commerce (E-Commerce Checkout & Payment Flow)
```mermaid
graph TD
    A[Pelanggan Telusuri Katalog Produk] -->|Filter Kategori & Carian| B(Pilih Produk & Varian)
    B --> C{Cek Ketersediaan Stok}
    C -->|Stok Habis| D[Tampilkan Indikator Habis]
    C -->|Stok Tersedia| E[Tambah ke Keranjang Belanja]
    E --> F[Halaman Checkout]
    F -->|RajaOngkir API| G[Hitung Ongkos Kirim Dinamis]
    G -->|Pilih Kurir JNE/TIKI/POS & Terapkan Kupon| H[Simpan Detail Pesanan / POST /api/orders]
    H -->|Prisma DB| I[Kurangi Stok Produk/Varian Otomatis]
    I --> J[Panggil API Midtrans Snap]
    J -->|Dapatkan snap_token| K[Tampilkan Pop-up Snap Midtrans di Frontend]
    K -->|Pembayaran Berhasil| L[Update Status Pembayaran di DB & Kirim Notifikasi]
```
* **Katalog Produk Dinamis**: Penyaringan produk berdasarkan kategori (*phones*, *accessories*) secara instan dengan tag kurasi (*best-seller*, *recommended*).
* **Manajemen Keranjang Belanja**: Menghitung total belanja secara real-time dan menyimpan histori aktivitas keranjang untuk keperluan analitik.
* **Perhitungan Ongkir Dinamis (RajaOngkir)**: Mengambil data provinsi dan kota dari RajaOngkir secara real-time untuk menghitung ongkos kirim berdasarkan berat barang dan opsi ekspedisi (JNE, TIKI, POS).
* **Gerbang Pembayaran Midtrans Snap**: Proses pembayaran aman dengan popup interaktif. Ketika transaksi dibuat, stok produk/varian dikurangi secara otomatis, dan status pembayaran diubah setelah Midtrans mengirimkan status sukses.

---

### 3. Alur Tukar Tambah / Jual Gadget (Trade-in / Sell Device Flow)
```mermaid
sequenceDiagram
    participant User as Pelanggan
    participant FE as Frontend (Vue.js)
    participant BE as Backend (Express.js)
    participant DB as SQLite (Prisma)
    participant Admin as Panel Admin

    User->>FE: Masuk menu Jual / Tukar Tambah HP
    User->>FE: Isi detail HP (Merk, Model, Kapasitas, Kondisi, Catatan & Foto)
    FE->>BE: POST /api/sells (Multer upload image + JWT Token)
    BE->>BE: Simpan file foto ke /public/uploads/
    BE->>DB: Simpan data SellRequest dengan status "Pending"
    DB-->>BE: Konfirmasi penyimpanan
    BE-->>FE: Response sukses
    FE-->>User: Tampilkan status "Menunggu Penawaran" di profil
    
    Note over Admin: Admin memantau daftar pengajuan
    Admin->>BE: PUT /api/sells/:id/offer { offered_price }
    BE->>DB: Update status ke "Offered" & harga penawaran
    DB-->>BE: Konfirmasi perubahan
    BE-->>Admin: Penawaran berhasil dikirim
    
    User->>FE: Buka Riwayat Jual di halaman Profil
    FE->>BE: GET /api/my-sells
    BE-->>FE: Kirim data pengajuan & harga ditawarkan
    FE-->>User: Tampilkan nominal penawaran dari toko
```
* **Pengajuan Tukar Tambah**: Pengguna dapat menawarkan ponsel lama mereka dengan menyertakan foto dan deskripsi kondisi fisik untuk mendapatkan taksiran harga.
* **Penilaian & Penawaran Toko**: Admin meninjau data pengajuan dari dasbor dan mengirimkan penawaran harga beli (`offeredPrice`) secara langsung ke halaman profil pengguna.

---

### 4. Alur Manajemen & Dasbor Admin (Admin Control Dashboard Flow)
```mermaid
graph LR
    Admin[Admin Login] --> Panel[Akses Dasbor /admin]
    Panel --> Stats[Lihat Statistik Utama: Omset, Total Produk, Kupon Aktif]
    Panel --> Products[Kelola Katalog: CRUD Produk & Varian serta Stok]
    Panel --> Orders[Pantau Pesanan: Proses Transaksi & Input Status Pengiriman]
    Panel --> Themes[Tema Dinamis: Ganti Warna Aksen & Season Theme Ramadhan/Harbolnas/Tahun Baru]
    Panel --> Promos[Kelola Promosi: Atur Kode Kupon & Pop-Up Promo]
    Panel --> Reviews[Moderasi Ulasan: Setujui/Tolak Ulasan Pelanggan]
```
* **Statistik & Analitik Toko**: Menyediakan visualisasi KPI seperti jumlah total produk, total transaksi berhasil, total pengajuan tukar tambah pending, dan kupon aktif.
* **Kustomisasi Tema Visual Dinamis**: Admin dapat mengubah warna primer/sekunder dan tema musiman (contoh: tema Ramadhan, Harbolnas, Tahun Baru) secara instan tanpa perlu mengubah kode sumber.
* **Pengelolaan Kupon & Pop-up**: Mengatur kode kupon diskon (persentase/nominal tetap), limit minimal belanja, kuota kupon, serta trigger pop-up promosi berbasis waktu ketidakaktifan atau *exit intent*.
* **Moderasi Ulasan**: Ulasan yang diberikan pelanggan disaring terlebih dahulu oleh admin agar ulasan yang tampil di website utama tetap bersih dan relevan.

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
