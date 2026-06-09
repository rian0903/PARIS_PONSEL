<template>
  <div class="legal-page">
    <div class="legal-glow-1"></div>
    <div class="legal-glow-2"></div>
    <div class="container legal-container animate-fade-in">

      <div class="legal-breadcrumb">
        <router-link to="/" class="breadcrumb-link">Home</router-link>
        <span class="breadcrumb-sep">›</span>
        <span class="breadcrumb-current">Privacy Policy</span>
      </div>

      <div class="legal-header">
        <span class="legal-tag font-headline">Legal</span>
        <h1 class="legal-title font-headline">Privacy <span class="text-gradient">Policy</span></h1>
        <p class="legal-subtitle">Terakhir diperbarui: 1 Januari 2024</p>
      </div>

      <div class="legal-body glass-card">

        <section class="legal-section">
          <h2>1. Informasi yang Kami Kumpulkan</h2>
          <p>Paris Ponsel mengumpulkan informasi yang Anda berikan secara langsung saat mendaftarkan akun, melakukan pembelian, atau menghubungi layanan pelanggan kami. Informasi tersebut mencakup:</p>
          <ul>
            <li>Nama lengkap dan alamat email</li>
            <li>Nomor telepon dan alamat pengiriman</li>
            <li>Informasi pembayaran (diproses secara aman melalui Midtrans)</li>
            <li>Riwayat transaksi dan preferensi produk</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>2. Cara Kami Menggunakan Informasi Anda</h2>
          <p>Informasi yang Anda berikan digunakan untuk:</p>
          <ul>
            <li>Memproses dan mengirimkan pesanan Anda</li>
            <li>Mengirimkan notifikasi status pesanan melalui email</li>
            <li>Memberikan layanan pelanggan dan dukungan teknis</li>
            <li>Meningkatkan pengalaman belanja Anda di platform kami</li>
            <li>Mematuhi kewajiban hukum yang berlaku</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>3. Keamanan Data</h2>
          <p>Kami menggunakan enkripsi SSL/TLS standar industri untuk melindungi data pribadi Anda selama transmisi. Data disimpan di server yang aman dan hanya dapat diakses oleh personel yang berwenang. Kami tidak pernah menjual informasi pribadi Anda kepada pihak ketiga untuk keperluan pemasaran.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>4. Cookie & Teknologi Pelacakan</h2>
          <p>Paris Ponsel menggunakan cookie esensial untuk menjaga sesi login Anda dan menyimpan preferensi keranjang belanja. Anda dapat menonaktifkan cookie melalui pengaturan browser, namun hal ini dapat memengaruhi beberapa fitur platform.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>5. Hak Anda</h2>
          <p>Anda memiliki hak untuk mengakses, memperbarui, atau menghapus informasi pribadi Anda kapan saja melalui halaman profil akun Anda atau dengan menghubungi tim kami di <a href="mailto:support@parisponsel.com" class="legal-link">support@parisponsel.com</a>.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>6. Perubahan Kebijakan</h2>
          <p>Kebijakan Privasi ini dapat diperbarui dari waktu ke waktu. Perubahan signifikan akan diberitahukan melalui email terdaftar Anda atau notifikasi di platform. Penggunaan layanan kami setelah perubahan berlaku berarti Anda menyetujui kebijakan yang diperbarui.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>7. Hubungi Kami</h2>
          <p>Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini, silakan hubungi kami:</p>
          <div class="contact-info-block">
            <div class="contact-info-item">
              <span class="material-symbols-outlined">email</span>
              <span>support@parisponsel.com</span>
            </div>
            <div class="contact-info-item">
              <span class="material-symbols-outlined">location_on</span>
              <span>Jakarta, Indonesia</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  </div>
</template>

<script setup>
// No logic needed for static page
</script>

<style scoped>
.legal-page {
  position: relative;
  min-height: 100vh;
  padding: 6rem 0 8rem;
  overflow: hidden;
}
.legal-glow-1 {
  position: absolute;
  top: 0; left: -15%;
  width: 40%; height: 40%;
  background: radial-gradient(circle, var(--primary-light) 0%, transparent 70%);
  filter: blur(80px);
  pointer-events: none;
}
.legal-glow-2 {
  position: absolute;
  bottom: 10%; right: -10%;
  width: 35%; height: 35%;
  background: radial-gradient(circle, var(--secondary-light) 0%, transparent 70%);
  filter: blur(80px);
  pointer-events: none;
}
.legal-container {
  position: relative;
  z-index: 10;
  max-width: 860px;
}
.legal-breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 2.5rem;
  font-size: 0.8rem;
}
.breadcrumb-link {
  color: var(--primary);
  text-decoration: none;
  transition: var(--transition-smooth);
}
.breadcrumb-link:hover { opacity: 0.75; }
.breadcrumb-sep { color: var(--on-surface-variant); }
.breadcrumb-current { color: var(--on-surface-variant); }

.legal-header {
  margin-bottom: 3rem;
}
.legal-tag {
  font-size: 0.72rem;
  color: var(--primary);
  letter-spacing: 0.15em;
  font-weight: 700;
  text-transform: uppercase;
  display: block;
  margin-bottom: 0.5rem;
}
.legal-title {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 0.75rem;
}
.legal-subtitle {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
}

.legal-body {
  padding: 3rem;
  border-radius: 1.25rem;
}
.legal-section h2 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 1rem;
}
.legal-section p {
  color: var(--on-surface-variant);
  font-size: 0.9rem;
  line-height: 1.75;
  margin-bottom: 0.75rem;
}
.legal-section ul {
  list-style: none;
  padding: 0;
  margin: 0.5rem 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.legal-section ul li {
  color: var(--on-surface-variant);
  font-size: 0.9rem;
  padding-left: 1.25rem;
  position: relative;
}
.legal-section ul li::before {
  content: '›';
  position: absolute;
  left: 0;
  color: var(--primary);
  font-weight: 700;
}
.legal-divider {
  height: 1px;
  background: var(--outline-variant);
  margin: 2rem 0;
}
.legal-link {
  color: var(--primary);
  text-decoration: none;
}
.legal-link:hover { text-decoration: underline; }

.contact-info-block {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1rem;
}
.contact-info-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--on-surface-variant);
  font-size: 0.9rem;
}
.contact-info-item .material-symbols-outlined {
  color: var(--primary);
  font-size: 1.2rem;
}
</style>
