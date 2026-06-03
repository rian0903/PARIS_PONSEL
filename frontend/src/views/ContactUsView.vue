<template>
  <div class="contact-page">
    <div class="legal-glow-1"></div>
    <div class="legal-glow-2"></div>
    <div class="container legal-container animate-fade-in">

      <div class="legal-breadcrumb">
        <router-link to="/" class="breadcrumb-link">Home</router-link>
        <span class="breadcrumb-sep">›</span>
        <span class="breadcrumb-current">Contact Us</span>
      </div>

      <div class="legal-header">
        <span class="legal-tag font-headline">Dukungan</span>
        <h1 class="legal-title font-headline">Hubungi <span class="text-gradient">Kami</span></h1>
        <p class="legal-subtitle">Tim kami siap membantu Anda 24/7. Pilih cara yang paling nyaman untuk menghubungi kami.</p>
      </div>

      <!-- Contact Cards -->
      <div class="contact-cards">
        <div class="contact-card glass-card">
          <div class="contact-card-icon">
            <span class="material-symbols-outlined">email</span>
          </div>
          <h3 class="contact-card-title font-headline">Email</h3>
          <p class="contact-card-desc">Kirim pertanyaan atau laporan masalah lewat email kami. Kami merespons dalam 2–4 jam kerja.</p>
          <a href="mailto:support@parisponsel.com" class="contact-card-link">support@parisponsel.com</a>
        </div>

        <div class="contact-card glass-card">
          <div class="contact-card-icon">
            <span class="material-symbols-outlined">chat</span>
          </div>
          <h3 class="contact-card-title font-headline">Live Chat</h3>
          <p class="contact-card-desc">Hubungi kami secara langsung melalui live chat WhatsApp untuk respons tercepat.</p>
          <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" class="contact-card-link">+62 812-3456-7890</a>
        </div>

        <div class="contact-card glass-card">
          <div class="contact-card-icon">
            <span class="material-symbols-outlined">location_on</span>
          </div>
          <h3 class="contact-card-title font-headline">Kantor</h3>
          <p class="contact-card-desc">Kunjungi kantor kami di Jakarta untuk konsultasi langsung dan melihat demo produk.</p>
          <span class="contact-card-link">Jl. Teknologi No. 88, Jakarta Selatan</span>
        </div>
      </div>

      <!-- Contact Form -->
      <div class="contact-form-wrap glass-card">
        <div class="form-header">
          <h2 class="font-headline form-title">Kirim Pesan</h2>
          <p class="form-subtitle">Isi formulir di bawah ini dan tim kami akan menghubungi Anda secepatnya.</p>
        </div>

        <form @submit.prevent="submitForm" class="contact-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Nama Lengkap *</label>
              <input
                v-model="form.name"
                type="text"
                class="form-input"
                placeholder="Masukkan nama lengkap Anda"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">Alamat Email *</label>
              <input
                v-model="form.email"
                type="email"
                class="form-input"
                placeholder="email@contoh.com"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Topik *</label>
            <select v-model="form.topic" class="form-input form-select" required>
              <option value="" disabled>Pilih topik pertanyaan</option>
              <option value="order">Status Pesanan</option>
              <option value="product">Informasi Produk</option>
              <option value="payment">Pembayaran</option>
              <option value="return">Pengembalian Barang</option>
              <option value="shipping">Pengiriman</option>
              <option value="other">Lainnya</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Pesan *</label>
            <textarea
              v-model="form.message"
              class="form-input form-textarea"
              placeholder="Tulis pertanyaan atau laporan Anda di sini..."
              rows="5"
              required
            ></textarea>
          </div>

          <button type="submit" class="btn-submit btn-primary" :disabled="isSubmitting">
            <span class="material-symbols-outlined">send</span>
            {{ isSubmitting ? 'Mengirim...' : 'Kirim Pesan' }}
          </button>
        </form>

        <!-- Success State -->
        <Transition name="toast">
          <div v-if="submitSuccess" class="submit-success">
            <span class="material-symbols-outlined">check_circle</span>
            <div>
              <strong>Pesan terkirim!</strong>
              <p>Tim kami akan menghubungi Anda di <strong>{{ form.email }}</strong> dalam waktu dekat.</p>
            </div>
          </div>
        </Transition>
      </div>

      <!-- FAQ Section -->
      <div class="faq-section">
        <h2 class="faq-title font-headline">Pertanyaan yang Sering Ditanyakan</h2>
        <div class="faq-list">
          <div
            v-for="(faq, i) in faqs"
            :key="i"
            class="faq-item glass-card"
            @click="toggleFaq(i)"
          >
            <div class="faq-question">
              <span>{{ faq.q }}</span>
              <span class="material-symbols-outlined faq-icon" :class="{ rotated: openFaq === i }">expand_more</span>
            </div>
            <Transition name="faq-expand">
              <p v-if="openFaq === i" class="faq-answer">{{ faq.a }}</p>
            </Transition>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const form = ref({ name: '', email: '', topic: '', message: '' })
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const openFaq = ref(null)

const faqs = [
  {
    q: 'Berapa lama waktu pengiriman produk?',
    a: 'Waktu pengiriman bervariasi tergantung lokasi. Untuk Pulau Jawa biasanya 1–2 hari kerja, sedangkan luar Jawa 3–7 hari kerja tergantung ekspedisi yang dipilih.'
  },
  {
    q: 'Apakah produk yang dijual original dan bergaransi?',
    a: 'Ya, seluruh produk di Paris Ponsel adalah original dan telah melalui inspeksi ketat oleh tim teknis kami. Setiap produk dilengkapi garansi toko minimal 12 bulan.'
  },
  {
    q: 'Bagaimana cara melacak status pesanan saya?',
    a: 'Setelah pesanan diproses, Anda akan menerima email konfirmasi beserta nomor resi. Anda juga dapat memantau status pesanan di halaman "Pesanan Saya" pada akun Anda.'
  },
  {
    q: 'Apakah bisa melakukan pengembalian barang?',
    a: 'Ya, pengembalian dapat dilakukan dalam 48 jam setelah barang diterima jika produk cacat, rusak, atau tidak sesuai deskripsi. Hubungi tim kami segera untuk proses lebih lanjut.'
  },
  {
    q: 'Metode pembayaran apa saja yang tersedia?',
    a: 'Kami menerima berbagai metode pembayaran melalui Midtrans: transfer bank, kartu kredit/debit, e-wallet (GoPay, OVO, Dana, ShopeePay), dan QRIS.'
  }
]

const submitForm = async () => {
  isSubmitting.value = true
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500))
  isSubmitting.value = false
  submitSuccess.value = true
  // Reset form
  setTimeout(() => {
    form.value = { name: '', email: '', topic: '', message: '' }
    submitSuccess.value = false
  }, 5000)
}

const toggleFaq = (i) => {
  openFaq.value = openFaq.value === i ? null : i
}
</script>

<style scoped>
.contact-page {
  position: relative;
  min-height: 100vh;
  padding: 6rem 0 8rem;
  overflow: hidden;
}
.legal-glow-1 {
  position: absolute;
  top: 0; left: -15%;
  width: 40%; height: 40%;
  background: radial-gradient(circle, rgba(0,229,255,0.07) 0%, transparent 70%);
  filter: blur(80px);
  pointer-events: none;
}
.legal-glow-2 {
  position: absolute;
  bottom: 10%; right: -10%;
  width: 35%; height: 35%;
  background: radial-gradient(circle, rgba(119,1,208,0.09) 0%, transparent 70%);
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

/* Contact Cards */
.contact-cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
  margin-bottom: 2.5rem;
}
@media(min-width: 640px) {
  .contact-cards { grid-template-columns: repeat(3, 1fr); }
}
.contact-card {
  padding: 2rem 1.5rem;
  border-radius: 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  transition: var(--transition-smooth);
}
.contact-card:hover {
  transform: translateY(-4px);
  border-color: rgba(0,229,255,0.2);
}
.contact-card-icon {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.75rem;
  background: rgba(0,229,255,0.1);
  border: 1px solid rgba(0,229,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.contact-card-icon .material-symbols-outlined {
  font-size: 1.35rem;
  color: var(--primary);
}
.contact-card-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--on-surface);
}
.contact-card-desc {
  font-size: 0.82rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
  flex: 1;
}
.contact-card-link {
  font-size: 0.82rem;
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
  transition: var(--transition-smooth);
}
.contact-card-link:hover { opacity: 0.8; }

/* Contact Form */
.contact-form-wrap {
  padding: 2.5rem 3rem;
  border-radius: 1.25rem;
  margin-bottom: 3rem;
}
.form-header { margin-bottom: 2rem; }
.form-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.4rem;
}
.form-subtitle {
  color: var(--on-surface-variant);
  font-size: 0.85rem;
}
.contact-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}
@media(min-width: 640px) {
  .form-row { grid-template-columns: 1fr 1fr; }
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.form-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--on-surface-variant);
  letter-spacing: 0.04em;
}
.form-input {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 0.6rem;
  padding: 0.75rem 1rem;
  color: var(--on-surface);
  font-family: inherit;
  font-size: 0.9rem;
  transition: var(--transition-smooth);
  outline: none;
  width: 100%;
  box-sizing: border-box;
}
.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(0,229,255,0.08);
}
.form-input::placeholder { color: var(--on-surface-variant); opacity: 0.6; }
.form-select { cursor: pointer; appearance: none; }
.form-select option { background: #1c1b1d; }
.form-textarea { resize: vertical; min-height: 120px; }

.btn-submit {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.85rem 2rem;
  font-size: 0.9rem;
  font-weight: 700;
  border-radius: 0.6rem;
  align-self: flex-start;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

.submit-success {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-top: 1.5rem;
  padding: 1.25rem 1.5rem;
  background: rgba(0,229,255,0.07);
  border: 1px solid rgba(0,229,255,0.25);
  border-radius: 0.75rem;
  color: var(--on-surface);
}
.submit-success .material-symbols-outlined {
  font-size: 1.5rem;
  color: var(--primary);
  flex-shrink: 0;
}
.submit-success p {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  margin-top: 0.25rem;
}

/* FAQ */
.faq-section { margin-top: 1rem; }
.faq-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.faq-item {
  padding: 1.25rem 1.5rem;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.faq-item:hover { border-color: rgba(0,229,255,0.15); }
.faq-question {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--on-surface);
}
.faq-icon {
  font-size: 1.25rem;
  color: var(--primary);
  transition: transform 0.3s ease;
  flex-shrink: 0;
}
.faq-icon.rotated { transform: rotate(180deg); }
.faq-answer {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.7;
  margin-top: 0.9rem;
  padding-top: 0.9rem;
  border-top: 1px solid rgba(255,255,255,0.05);
}

/* Transitions */
.faq-expand-enter-active,
.faq-expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.faq-expand-enter-from,
.faq-expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.faq-expand-enter-to,
.faq-expand-leave-from {
  opacity: 1;
  max-height: 200px;
}
.toast-enter-active, .toast-leave-active { transition: all 0.4s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
