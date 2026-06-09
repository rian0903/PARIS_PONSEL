<template>
  <div class="legal-page">
    <div class="legal-glow-1"></div>
    <div class="legal-glow-2"></div>
    <div class="container legal-container animate-fade-in">

      <div class="legal-breadcrumb">
        <router-link to="/" class="breadcrumb-link">Home</router-link>
        <span class="breadcrumb-sep">›</span>
        <span class="breadcrumb-current">Shipping Info</span>
      </div>

      <div class="legal-header">
        <span class="legal-tag font-headline">Layanan</span>
        <h1 class="legal-title font-headline">Informasi <span class="text-gradient">Pengiriman</span></h1>
        <p class="legal-subtitle">Kami berkomitmen mengantarkan perangkat premium Anda dengan aman dan tepat waktu.</p>
      </div>

      <!-- Stats Row -->
      <div class="shipping-stats">
        <div class="stat-card glass-card">
          <span class="material-symbols-outlined stat-icon">local_shipping</span>
          <div class="stat-val">1–3</div>
          <div class="stat-label">Hari Pengiriman</div>
        </div>
        <div class="stat-card glass-card">
          <span class="material-symbols-outlined stat-icon">inventory_2</span>
          <div class="stat-val">Premium</div>
          <div class="stat-label">Kemasan Aman</div>
        </div>
        <div class="stat-card glass-card">
          <span class="material-symbols-outlined stat-icon">location_on</span>
          <div class="stat-val">Seluruh</div>
          <div class="stat-label">Indonesia</div>
        </div>
        <div class="stat-card glass-card">
          <span class="material-symbols-outlined stat-icon">verified_user</span>
          <div class="stat-val">100%</div>
          <div class="stat-label">Diasuransikan</div>
        </div>
      </div>

      <div class="legal-body glass-card">

        <section class="legal-section">
          <h2>Mitra Ekspedisi</h2>
          <p>Paris Ponsel bekerja sama dengan mitra ekspedisi terpercaya untuk memastikan setiap paket tiba dengan aman:</p>
          <div class="courier-grid">
            <div class="courier-card">
              <span class="material-symbols-outlined courier-icon">local_shipping</span>
              <div>
                <div class="courier-name">JNE</div>
                <div class="courier-time">1–4 hari kerja</div>
              </div>
            </div>
            <div class="courier-card">
              <span class="material-symbols-outlined courier-icon">local_shipping</span>
              <div>
                <div class="courier-name">J&T Express</div>
                <div class="courier-time">1–3 hari kerja</div>
              </div>
            </div>
            <div class="courier-card">
              <span class="material-symbols-outlined courier-icon">local_shipping</span>
              <div>
                <div class="courier-name">SiCepat</div>
                <div class="courier-time">1–3 hari kerja</div>
              </div>
            </div>
            <div class="courier-card">
              <span class="material-symbols-outlined courier-icon">rocket_launch</span>
              <div>
                <div class="courier-name">Same Day</div>
                <div class="courier-time">Khusus area Jabodetabek</div>
              </div>
            </div>
          </div>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>Estimasi Waktu Pengiriman</h2>
          <div class="shipping-table">
            <div class="table-row table-header">
              <span>Wilayah Tujuan</span>
              <span>Estimasi Tiba</span>
              <span>Biaya Pengiriman</span>
            </div>
            <div class="table-row">
              <span>Pulau Jawa</span>
              <span>1–2 hari kerja</span>
              <span>Mulai Rp 15.000</span>
            </div>
            <div class="table-row">
              <span>Sumatra & Bali</span>
              <span>2–4 hari kerja</span>
              <span>Mulai Rp 20.000</span>
            </div>
            <div class="table-row">
              <span>Kalimantan & Sulawesi</span>
              <span>3–5 hari kerja</span>
              <span>Mulai Rp 25.000</span>
            </div>
            <div class="table-row">
              <span>Papua & Indonesia Timur</span>
              <span>5–7 hari kerja</span>
              <span>Mulai Rp 40.000</span>
            </div>
          </div>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>Pengemasan Premium</h2>
          <p>Setiap produk dikemas secara khusus menggunakan material perlindungan berlapis untuk mencegah kerusakan selama perjalanan. Produk bernilai tinggi (di atas Rp 3.000.000) dikemas dengan:</p>
          <ul>
            <li>Bubble wrap anti-guncangan berlapis ganda</li>
            <li>Kotak kardus rigid berkualitas tinggi</li>
            <li>Segel keamanan resmi Paris Ponsel</li>
            <li>Asuransi pengiriman penuh</li>
          </ul>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>Pelacakan Pesanan</h2>
          <p>Setelah pesanan diproses, Anda akan menerima nomor resi pengiriman via email. Gunakan nomor resi tersebut untuk melacak status pengiriman Anda secara real-time di website mitra ekspedisi kami, atau pantau langsung melalui halaman <router-link to="/my-orders" class="legal-link">Pesanan Saya</router-link>.</p>
        </section>

        <div class="legal-divider"></div>

        <section class="legal-section">
          <h2>Paket Tidak Diterima?</h2>
          <p>Jika pesanan tidak diterima dalam estimasi waktu yang ditentukan, segera hubungi tim kami. Kami akan membantu investigasi dan jika diperlukan, mengirimkan ulang pesanan atau memberikan pengembalian dana penuh.</p>
          <div class="contact-info-block">
            <div class="contact-info-item">
              <span class="material-symbols-outlined">email</span>
              <span>support@parisponsel.com</span>
            </div>
            <div class="contact-info-item">
              <span class="material-symbols-outlined">support_agent</span>
              <span>Customer Support 24/7</span>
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
  max-width: 900px;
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
  font-size: 0.9rem;
  max-width: 42rem;
  line-height: 1.6;
}

/* Stats Row */
.shipping-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}
@media(min-width: 768px) {
  .shipping-stats { grid-template-columns: repeat(4, 1fr); }
}
.stat-card {
  padding: 1.75rem 1rem;
  border-radius: 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.stat-icon {
  font-size: 1.75rem;
  color: var(--primary);
}
.stat-val {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--on-surface);
}
.stat-label {
  font-size: 0.72rem;
  color: var(--on-surface-variant);
  font-weight: 600;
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

/* Courier Grid */
.courier-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 1rem;
}
@media(min-width: 640px) {
  .courier-grid { grid-template-columns: repeat(4, 1fr); }
}
.courier-card {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: 0.75rem;
  padding: 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
}
.courier-icon {
  font-size: 1.5rem;
  color: var(--primary);
}
.courier-name {
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--on-surface);
}
.courier-time {
  font-size: 0.72rem;
  color: var(--on-surface-variant);
  margin-top: 0.1rem;
}

/* Shipping Table */
.shipping-table {
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid var(--outline-variant);
  margin-top: 1rem;
}
.table-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  padding: 0.9rem 1.25rem;
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  border-bottom: 1px solid var(--outline-variant);
  gap: 0.5rem;
}
.table-row:last-child { border-bottom: none; }
.table-header {
  background: var(--primary-light);
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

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
