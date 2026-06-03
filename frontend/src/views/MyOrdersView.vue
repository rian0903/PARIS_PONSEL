<template>
  <div class="myorders-view container">
    <div class="page-header animate-fade-in">
      <div>
        <span class="eyebrow font-headline">Akun Saya</span>
        <h1 class="title font-headline">Daftar <span class="text-gradient">Pesanan Anda</span></h1>
      </div>
      <router-link to="/" class="btn-outline">
        <span class="material-symbols-outlined">shopping_bag</span>
        Mulai Belanja
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="orders-list">
      <div v-for="n in 3" :key="n" class="order-card glass-card skeleton-card">
        <div class="skeleton-line wide" style="height:1.2rem; width:40%; margin-bottom:0.75rem;"></div>
        <div class="skeleton-line medium" style="height:0.9rem; width:60%;"></div>
        <div class="skeleton-line narrow" style="height:0.9rem; width:30%; margin-top:0.5rem;"></div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="isError" class="empty-state glass-card animate-fade-in">
      <span class="material-symbols-outlined error-icon">wifi_off</span>
      <h3 class="font-headline">Gagal Memuat Pesanan</h3>
      <p>Terjadi gangguan koneksi. Harap periksa jaringan internet Anda.</p>
      <button class="btn-primary" @click="fetchMyOrders">Coba Lagi</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="orders.length === 0" class="empty-state glass-card animate-fade-in">
      <span class="material-symbols-outlined empty-icon">receipt_long</span>
      <h3 class="font-headline">Belum Ada Pesanan</h3>
      <p>Transaksi smartphone atau aksesoris yang Anda beli akan terdaftar di sini.</p>
      <router-link to="/" class="btn-primary">Telusuri Produk</router-link>
    </div>

    <!-- Orders List -->
    <div v-else class="orders-list animate-fade-in">
      <div v-for="order in orders" :key="order.orderId || order.order_id" class="order-card glass-card">
        <div class="order-top">
          <div class="order-id-wrap">
            <span class="order-id font-headline">{{ order.orderId || order.order_id }}</span>
            <span class="order-date">{{ formatDate(order.date || order.createdAt) }}</span>
          </div>
          <span class="badge" :class="getStatusClass(order.paymentStatus || order.payment_status)">
            {{ getStatusLabel(order.paymentStatus || order.payment_status) }}
          </span>
        </div>

        <div class="order-divider"></div>

        <!-- Items -->
        <div class="order-items">
          <div v-for="item in (order.items || [])" :key="item.id" class="order-item">
            <div class="item-img-wrap">
              <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" />
              <img v-else-if="item.image_url" :src="item.image_url" :alt="item.name" />
              <span v-else class="material-symbols-outlined">phone_iphone</span>
            </div>
            <div class="item-detail">
              <span class="item-name font-headline">{{ item.name }}</span>
              <span class="item-qty">Qty: {{ item.qty || item.quantity }}</span>
            </div>
            <span class="item-price">Rp {{ formatPrice((item.price) * (item.qty || item.quantity)) }}</span>
          </div>
        </div>

        <div class="order-divider"></div>

        <!-- Footer -->
        <div class="order-footer">
          <div class="shipping-info" v-if="order.shippingCourier || order.shipping_courier">
            <span class="material-symbols-outlined">local_shipping</span>
            <span>
              {{ (order.shippingCourier || order.shipping_courier).toUpperCase() }} 
              {{ order.shippingService || order.shipping_service }} · 
              {{ order.destinationCity || order.destination_city }}
            </span>
          </div>
          <div class="order-total">
            <span>Total Pembayaran</span>
            <strong class="text-primary font-headline">Rp {{ formatPrice(order.totalAmount || order.total_amount) }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { user, isAuthReady, getToken } = useAuth()

const orders = ref([])
const isLoading = ref(true)
const isError = ref(false)

const formatPrice = (val) => Number(val).toLocaleString('id-ID')

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const getStatusLabel = (status) => {
  const map = { paid: 'Lunas', pending: 'Menunggu Bayar', cancel: 'Dibatalkan', expire: 'Kedaluwarsa', deny: 'Ditolak' }
  return map[status] || status || 'Diproses'
}

const getStatusClass = (status) => {
  if (status === 'paid') return 'badge-primary'
  if (status === 'pending') return 'badge-secondary'
  return 'badge-error'
}

const fetchMyOrders = async () => {
  isLoading.value = true
  isError.value = false
  try {
    const token = await getToken()
    if (!token) { router.push('/login?redirect=/my-orders'); return }

    const res = await fetch('/api/my-orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    orders.value = await res.json()
  } catch (err) {
    console.error('Failed to load orders:', err)
    isError.value = true
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  if (!isAuthReady.value) {
    await new Promise(resolve => {
      const stop = watch(isAuthReady, (ready) => { if (ready) { stop(); resolve() } })
    })
  }
  if (!user.value) { router.push('/login?redirect=/my-orders'); return }
  fetchMyOrders()
})
</script>

<style scoped>
.myorders-view {
  padding-top: 8rem;
  padding-bottom: 8rem;
  max-width: 860px;
}
.eyebrow {
  display: block;
  font-size: 0.75rem;
  color: var(--secondary);
  letter-spacing: 0.15em;
  font-weight: 700;
  margin-bottom: 0.5rem;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 3.5rem;
  flex-wrap: wrap;
  gap: 1.5rem;
}
.title {
  font-size: 2.25rem;
  font-weight: 800;
}

/* Empty / Error State */
.empty-state {
  text-align: center;
  padding: 5rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.empty-icon {
  font-size: 4rem;
  color: var(--primary);
  opacity: 0.8;
}
.error-icon {
  font-size: 4rem;
  color: var(--error);
}
.empty-state h3 {
  font-size: 1.5rem;
  font-weight: 700;
}
.empty-state p {
  color: var(--on-surface-variant);
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

/* Orders List */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.order-card {
  padding: 2rem;
}

.order-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}
.order-id-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.order-id {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--on-surface);
}
.order-date {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}

.badge-error {
  background: rgba(255, 180, 171, 0.15);
  color: var(--error);
  border: 1px solid rgba(255, 180, 171, 0.3);
}

.order-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.05);
  margin: 1.5rem 0;
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.order-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.item-img-wrap {
  width: 48px;
  height: 48px;
  border-radius: 0.5rem;
  background: var(--surface-container-lowest);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  font-size: 1.5rem;
  color: var(--on-surface-variant);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.item-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.item-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.item-name {
  font-size: 0.95rem;
  font-weight: 700;
}
.item-qty {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.item-price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  white-space: nowrap;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.shipping-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--on-surface-variant);
}
.shipping-info .material-symbols-outlined {
  font-size: 1.1rem;
  color: var(--primary);
}
.order-total {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.15rem;
}
.order-total span {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.order-total strong {
  font-size: 1.35rem;
  font-weight: 700;
}

/* Skeleton Loading */
.skeleton-card {
  border: 1px solid rgba(255, 255, 255, 0.03);
}
.skeleton-line {
  background: linear-gradient(90deg, var(--surface-container) 25%, var(--surface-container-high) 50%, var(--surface-container) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  border-radius: 0.25rem;
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
</style>
