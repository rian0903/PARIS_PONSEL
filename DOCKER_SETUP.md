# 🐳 Menjalankan Project dengan Docker di WSL

## Prasyarat

Pastikan sudah terinstall di WSL:

```bash
# 1. Cek apakah Docker sudah terinstall
docker --version
docker compose version

# Jika belum, install Docker Engine di WSL (Ubuntu):
sudo apt update
sudo apt install -y ca-certificates curl gnupg
curl -fsSL https://get.docker.com | bash
sudo usermod -aG docker $USER
# Logout & login kembali ke WSL agar group docker aktif
```

---

## Langkah-langkah Menjalankan

### 1. Masuk ke folder project di WSL

Akses drive Windows dari WSL lewat `/mnt/c/`:

```bash
cd "/mnt/c/Users/ASUS/Documents/test pertama react/website js"
```

### 2. Buat file `.env` dari template

```bash
cp .env.docker .env
```

Edit jika ada value yang perlu diubah:

```bash
nano .env
```

### 3. Build & jalankan semua service

```bash
docker compose up --build
```

Pertama kali akan makan waktu beberapa menit untuk mengunduh images dan build.

### 4. Jalankan migrasi database (sekali saja, pertama kali)

Di terminal lain:

```bash
# Masuk ke container backend
docker exec -it paris-ponsel-backend sh

# Di dalam container, jalankan migrasi
npx prisma migrate deploy

# (Optional) Isi data awal / seed
node prisma/seed.js

# Keluar dari container
exit
```

### 5. Akses aplikasi

| Service  | URL                   |
|----------|-----------------------|
| Frontend | http://localhost      |
| Backend  | http://localhost:3000 |

---

## Perintah-perintah Berguna

```bash
# Menjalankan di background (detached mode)
docker compose up -d --build

# Melihat log semua service
docker compose logs -f

# Melihat log backend saja
docker compose logs -f backend

# Menghentikan semua container
docker compose down

# Menghentikan dan hapus volume (HATI-HATI: data akan terhapus!)
docker compose down -v

# Rebuild ulang setelah ada perubahan kode
docker compose up --build

# Masuk ke shell container backend
docker exec -it paris-ponsel-backend sh

# Cek status container
docker compose ps
```

---

## Struktur File yang Dibuat

```
website js/
├── docker-compose.yml       ← Orkestrasi semua service
├── .env.docker              ← Template environment variables
├── .env                     ← File env aktif (salin dari .env.docker)
├── backend/
│   ├── Dockerfile           ← Build image backend (Node + Prisma)
│   └── .dockerignore
└── frontend/
    ├── Dockerfile           ← Build image frontend (Vite build → Nginx)
    ├── nginx.conf           ← Konfigurasi Nginx (proxy ke backend)
    └── .dockerignore
```

---

## Cara Kerja Arsitektur Docker

```
Browser
  │
  ▼
[Frontend - Nginx :80]
  │  /api/*   → proxy_pass → [Backend - Express :3000]
  │  /uploads → proxy_pass → [Backend - Express :3000]
  │
  ▼ (file statis Vue)
Served langsung dari Nginx
```

- **SQLite database** disimpan di Docker volume `paris-ponsel-db` → data tetap ada walau container di-restart
- **File upload** (gambar produk dll) disimpan di volume `paris-ponsel-uploads`
- Frontend dan backend berkomunikasi lewat internal Docker network `paris-ponsel-network`

---

## Troubleshooting

### Error: `permission denied while trying to connect to the Docker daemon`
```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Frontend tidak bisa akses API
Pastikan backend sudah healthy dulu:
```bash
docker compose ps
# Status backend harus "healthy"
```

### Perubahan kode tidak ter-reflect
```bash
docker compose up --build
```

### Reset database (mulai dari nol)
```bash
docker compose down -v
docker compose up --build
# Kemudian jalankan ulang migrasi
```
