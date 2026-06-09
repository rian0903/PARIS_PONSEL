<template>
  <div class="legal-page">
    <div class="legal-glow-1"></div>
    <div class="legal-glow-2"></div>
    <div class="container legal-container animate-fade-in">

      <div class="legal-breadcrumb">
        <router-link to="/" class="breadcrumb-link">Home</router-link>
        <span class="breadcrumb-sep">›</span>
        <span class="breadcrumb-current">Terms of Service</span>
      </div>

      <div class="legal-header">
        <span class="legal-tag font-headline">Legal</span>
        <h1 class="legal-title font-headline">Terms of <span class="text-gradient">Service</span></h1>
        <p class="legal-subtitle">Terakhir diperbarui: 1 Januari 2024</p>
      </div>

      <div class="legal-body glass-card">

        <section class="legal-section">
          <h2>1. Penerimaan Syarat</h2>
          <p>Dengan mengakses dan menggunakan platform Paris Ponsel, Anda menyatakan bahwa Anda telah membaca, memahami, dan menyetujui untuk terikat oleh Syarat dan Ketentuan ini. Jika Anda tidak setuju dengan ketentuan ini, harap tidak menggunakan layanan kami.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>2. Produk & Layanan</h2>
          <p>Paris Ponsel menyediakan platform jual beli perangkat elektronik premium termasuk smartphone, tablet, laptop, konsol game, dan aksesoris. Semua produk yang tersedia di platform kami telah melalui proses inspeksi dan sertifikasi kualitas oleh tim teknis kami.</p>
          <ul>
            <li>Setiap produk dilengkapi deskripsi dan spesifikasi yang akurat</li>
            <li>Harga produk dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya</li>
            <li>Ketersediaan stok dapat berubah tergantung kondisi inventori</li>
            <li>Gambar produk bersifat ilustratif dan mungkin sedikit berbeda dari produk asli</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>3. Pembuatan Akun</h2>
          <p>Untuk melakukan pembelian, Anda perlu membuat akun di platform kami. Anda bertanggung jawab untuk:</p>
          <ul>
            <li>Memberikan informasi yang akurat dan lengkap saat pendaftaran</li>
            <li>Menjaga kerahasiaan kata sandi akun Anda</li>
            <li>Memberitahu kami segera jika terjadi akses tidak sah ke akun Anda</li>
            <li>Semua aktivitas yang terjadi melalui akun Anda</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>4. Pembayaran</h2>
          <p>Semua transaksi pembayaran diproses melalui gateway pembayaran Midtrans yang telah tersertifikasi PCI DSS. Paris Ponsel tidak menyimpan informasi kartu kredit Anda. Pembayaran dianggap berhasil setelah mendapat konfirmasi dari sistem pembayaran.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>5. Kebijakan Pembatalan & Pengembalian</h2>
          <p>Pesanan yang telah dikonfirmasi dapat dibatalkan dalam waktu 1 jam setelah pemesanan jika barang belum diproses untuk pengiriman. Pengembalian barang dapat dilakukan dalam kondisi:</p>
          <ul>
            <li>Produk cacat atau rusak saat diterima (lapor dalam 48 jam)</li>
            <li>Produk tidak sesuai dengan deskripsi yang tertera</li>
            <li>Produk salah dikirim</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>6. Batasan Tanggung Jawab</h2>
          <p>Paris Ponsel tidak bertanggung jawab atas kerugian tidak langsung, insidental, atau konsekuensial yang timbul dari penggunaan layanan kami. Total tanggung jawab kami tidak akan melebihi nilai transaksi yang bersangkutan.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>7. Hukum yang Berlaku</h2>
          <p>Syarat dan Ketentuan ini diatur oleh hukum yang berlaku di Indonesia. Setiap sengketa akan diselesaikan melalui musyawarah, dan jika tidak tercapai kesepakatan, akan diselesaikan melalui pengadilan yang berwenang di Jakarta, Indonesia.</p>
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

.legal-header { margin-bottom: 3rem; }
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
</style>
