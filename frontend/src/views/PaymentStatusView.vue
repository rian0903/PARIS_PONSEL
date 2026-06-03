<template>
  <div class="status-view container">
    <!-- Loading State -->
    <div v-if="isLoading" class="status-card glass-card animate-fade-in">
      <div class="status-spinner"></div>
      <p class="loading-text font-headline">Memeriksa status pembayaran Anda...</p>
    </div>

    <!-- Success -->
    <div v-else-if="status === 'success'" class="status-card success glass-card animate-fade-in">
      <div class="status-icon success-icon">
        <span class="material-symbols-outlined">check_circle</span>
      </div>
      <h1 class="status-title font-headline">Pembayaran Berhasil!</h1>
      <p class="status-desc">Terima kasih! Pesanan Anda telah dikonfirmasi dan sedang kami siapkan.</p>
      <div v-if="orderData" class="order-info-box">
        <div class="order-info-row">
          <span>No. Pesanan</span>
          <strong class="font-headline">{{ orderData.orderId || orderData.order_id }}</strong>
        </div>
        <div class="order-info-row">
          <span>Total Bayar</span>
          <strong class="text-primary font-headline">Rp {{ formatPrice(orderData.totalAmount || orderData.total_amount) }}</strong>
        </div>
        <div class="order-info-row">
          <span>Status Order</span>
          <span class="badge badge-primary">{{ orderData.status }}</span>
        </div>
      </div>
      <div class="status-actions">
        <router-link to="/" class="btn-primary">Lanjut Belanja</router-link>
      </div>
    </div>

    <!-- Pending -->
    <div v-else-if="status === 'pending'" class="status-card pending glass-card animate-fade-in">
      <div class="status-icon pending-icon">
        <span class="material-symbols-outlined">pending</span>
      </div>
      <h1 class="status-title font-headline">Menunggu Pembayaran</h1>
      <p class="status-desc">Pesanan Anda sudah dibuat. Selesaikan pembayaran sebelum waktu kedaluwarsa habis.</p>
      <div v-if="orderData" class="order-info-box">
        <div class="order-info-row">
          <span>No. Pesanan</span>
          <strong class="font-headline">{{ orderData.orderId || orderData.order_id }}</strong>
        </div>
        <div class="order-info-row">
          <span>Total Bayar</span>
          <strong class="text-primary font-headline">Rp {{ formatPrice(orderData.totalAmount || orderData.total_amount) }}</strong>
        </div>
      </div>
      <div class="status-actions">
        <router-link to="/" class="btn-primary">Kembali ke Beranda</router-link>
      </div>
    </div>

    <!-- Error / Not Found -->
    <div v-else class="status-card error glass-card animate-fade-in">
      <div class="status-icon error-icon">
        <span class="material-symbols-outlined">cancel</span>
      </div>
      <h1 class="status-title font-headline">Pembayaran Gagal</h1>
      <p class="status-desc">Terjadi kendala saat memproses transaksi pembayaran Anda. Silakan coba beberapa saat lagi.</p>
      <div class="status-actions">
        <router-link to="/cart" class="btn-primary">Kembali ke Keranjang</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isLoading = ref(true)
const status = ref('error')
const orderData = ref(null)

const formatPrice = (val) => Number(val).toLocaleString('id-ID')

onMounted(async () => {
  const orderId = route.query.order_id
  const statusParam = route.query.status // 'success' | 'pending'

  if (!orderId) {
    status.value = 'error'
    isLoading.value = false
    return
  }

  status.value = statusParam || 'error'

  try {
    const res = await fetch(`/api/payment/status/${orderId}`)
    if (res.ok) {
      const data = await res.json()
      orderData.value = data
      if (data.paymentStatus === 'paid' || data.payment_status === 'paid') status.value = 'success'
      else if (data.paymentStatus === 'pending' || data.payment_status === 'pending') status.value = 'pending'
      else if (statusParam === 'success') status.value = 'success'
    }
  } catch (err) {
    console.warn('Tidak bisa fetch status dari backend:', err)
  } finally {
    isLoading.value = false
  }
})
</script>

<style scoped>
.status-view {
  padding-top: 8rem;
  padding-bottom: 8rem;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-card {
  padding: 3rem 2.5rem;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Icons */
.status-icon {
  width: 80px; 
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
}
.status-icon .material-symbols-outlined { 
  font-size: 2.5rem; 
}
.success-icon { 
  background: rgba(0, 229, 255, 0.15); 
  color: var(--primary); 
  border: 1px solid rgba(0, 229, 255, 0.3); 
  box-shadow: var(--shadow-neon);
}
.pending-icon { 
  background: rgba(220, 184, 255, 0.15); 
  color: var(--secondary); 
  border: 1px solid rgba(220, 184, 255, 0.3); 
  box-shadow: var(--shadow-neon-purple);
}
.error-icon { 
  background: rgba(255, 180, 171, 0.15); 
  color: var(--error); 
  border: 1px solid rgba(255, 180, 171, 0.3); 
}

.status-title {
  font-size: 1.75rem;
  font-weight: 800;
  margin-bottom: 0.75rem;
}
.status-desc {
  color: var(--on-surface-variant);
  font-size: 0.875rem;
  line-height: 1.6;
  margin-bottom: 2rem;
  text-align: center;
}

/* Order Info Box */
.order-info-box {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: 0.75rem;
  padding: 1.5rem;
  margin-bottom: 2.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  width: 100%;
}
.order-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
}
.order-info-row span:first-child { 
  color: var(--on-surface-variant); 
}
.order-info-row strong { 
  font-weight: 700; 
  color: var(--on-surface);
}

.status-actions { 
  display: flex; 
  gap: 1rem; 
  justify-content: center; 
  width: 100%;
}
.status-actions a {
  width: 100%;
  justify-content: center;
}

/* Loading spinner */
.status-spinner {
  width: 48px; 
  height: 48px;
  border: 3px solid rgba(0, 229, 255, 0.1);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1.5rem;
}
.loading-text {
  font-size: 1rem;
  color: var(--on-surface-variant);
  font-weight: 700;
}

@keyframes spin { 
  to { transform: rotate(360deg); } 
}
</style>
