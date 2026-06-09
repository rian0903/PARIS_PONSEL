<template>
  <div class="cart-view container">
    <div class="cart-header animate-fade-in">
      <div>
        <span class="section-tag">Keranjang Belanja</span>
        <h1 class="page-title">Ringkasan <span style="color:var(--primary)">Pesanan</span></h1>
      </div>
      <router-link to="/" class="btn-outline">
        <span class="material-symbols-outlined">arrow_back</span>
        Belanja Lagi
      </router-link>
    </div>

    <!-- Empty State -->
    <div v-if="cartItems.length === 0" class="empty-cart card animate-fade-in">
      <span class="material-symbols-outlined empty-icon">shopping_cart</span>
      <h3>Keranjang Masih Kosong</h3>
      <p>Temukan smartphone impian Anda dan tambahkan ke keranjang belanja.</p>
      <router-link to="/" class="btn-primary">Mulai Belanja</router-link>
    </div>

    <!-- Cart Content -->
    <div v-else class="cart-content animate-fade-in">
      <div class="cart-items">
        <div v-for="item in cartItems" :key="item.id" class="cart-item card">
          <div class="item-img-wrap">
            <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" class="item-img" />
            <img v-else-if="item.image_url" :src="item.image_url" :alt="item.name" class="item-img" />
            <div v-else class="item-img-placeholder">
              <span class="material-symbols-outlined">phone_iphone</span>
            </div>
          </div>
          <div class="item-info">
            <h4>{{ item.name }}</h4>
            <p>{{ item.description?.substring(0, 60) }}...</p>
            <div class="item-controls">
              <button class="ctrl-btn" @click="decreaseQty(item.id)">−</button>
              <span class="qty">{{ item.qty }}</span>
              <button class="ctrl-btn" @click="addToCart(item)">+</button>
            </div>
          </div>
          <div class="item-price-col">
            <div class="item-unit-price">Rp {{ formatPrice(item.price) }} / unit</div>
            <div class="item-subtotal">Rp {{ formatPrice(item.price * item.qty) }}</div>
            <button class="remove-btn" @click="removeFromCart(item.id)">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Available Bundles for Cross-selling -->
      <div v-if="bundles && bundles.length" class="bundles-section mt-5 animate-fade-in">
        <h3 style="font-weight:700;margin-bottom:1.25rem;">🎁 Paket Hemat Bundling</h3>
        <div class="bundles-grid">
          <div v-for="b in bundles" :key="b.id" class="bundle-card card">
            <h4 style="font-size:1rem;font-weight:700;color:var(--primary);">{{ b.name }}</h4>
            <p class="bundle-desc mt-2">{{ b.description }}</p>
            <div class="bundle-footer mt-4">
              <div class="bundle-price-box">
                <span class="bundle-label">Harga Paket:</span>
                <span class="bundle-price font-headline">Rp {{ formatPrice(b.packagePrice) }}</span>
              </div>
              <button class="btn-primary btn-sm" @click="addBundleToCart(b)">
                Beli Paket
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Summary Sidebar -->
      <div class="order-summary">
        <div class="summary-card card">
          <h3 class="summary-title">Ringkasan Pembayaran</h3>
          <div class="summary-rows">
            <div v-for="item in cartItems" :key="item.id" class="summary-row">
              <span class="summary-item-name">{{ item.name }} ×{{ item.qty }}</span>
              <span class="summary-item-sub">Rp {{ formatPrice(item.price * item.qty) }}</span>
            </div>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-total">
            <span>Total</span>
            <strong class="text-primary">Rp {{ formatPrice(cartTotal) }}</strong>
          </div>
          <button class="btn-primary checkout-btn" @click="handleCheckout" :disabled="isLoading">
            {{ isLoading ? 'Memproses...' : (user ? 'Lanjut ke Pembayaran' : 'Login untuk Checkout') }}
            <span class="material-symbols-outlined">arrow_forward</span>
          </button>
          <button class="btn-clear" @click="showClearConfirm = true">Kosongkan Keranjang</button>
        </div>
      </div>
    </div>

    <!-- Clear Cart Confirmation Modal -->
    <Transition name="modal-fade">
      <div v-if="showClearConfirm" class="confirm-overlay" @click.self="showClearConfirm = false">
        <div class="confirm-modal card">
          <span class="material-symbols-outlined confirm-icon">delete_sweep</span>
          <h3>Kosongkan Keranjang?</h3>
          <p>Semua item pilihan smartphone Anda akan dihapus dari daftar belanja.</p>
          <div class="confirm-actions">
            <button class="btn-outline btn-cancel-confirm" @click="showClearConfirm = false">Batal</button>
            <button class="btn-confirm-del" @click="confirmClear">Ya, Hapus</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="toast.show" class="toast-notif" :class="toast.type">
        <span class="material-symbols-outlined">{{ toast.type === 'success' ? 'check_circle' : 'error' }}</span>
        {{ toast.message }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { cartItems, cartTotal, addToCart, removeFromCart, decreaseQty, clearCart } = useCart()
const { user } = useAuth()
const isLoading = ref(false)
const showClearConfirm = ref(false)
const toast = ref({ show: false, message: '', type: 'success' })

const bundles = ref([])

const fetchBundles = async () => {
  try {
    const res = await fetch('/api/bundles')
    if (res.ok) bundles.value = await res.json()
  } catch (err) { console.error('Failed to load bundles:', err) }
}

const addBundleToCart = async (bundle) => {
  try {
    const productIds = JSON.parse(bundle.productIds)
    const fetchedProducts = []
    for (const pid of productIds) {
      const res = await fetch(`/api/products/${pid}`)
      if (res.ok) {
        fetchedProducts.push(await res.json())
      }
    }
    
    if (fetchedProducts.length === 0) return
    
    // Calculate prorated price factors
    const totalOriginalPrice = fetchedProducts.reduce((sum, p) => sum + p.price, 0)
    const factor = bundle.packagePrice / totalOriginalPrice
    
    fetchedProducts.forEach(p => {
      const customPrice = Math.round(p.price * factor)
      addToCart(p, null, customPrice)
    })
    
    showToast(`Paket Bundling "${bundle.name}" ditambahkan!`)
  } catch (err) {
    console.error('Failed to add bundle to cart:', err)
    showToast('Gagal menambahkan paket bundling.', 'error')
  }
}

onMounted(() => {
  fetchBundles()
})

const formatPrice = (val) => Number(val).toLocaleString('id-ID')

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => { toast.value.show = false }, 3500)
}

const confirmClear = () => {
  clearCart()
  showClearConfirm.value = false
  showToast('Keranjang berhasil dikosongkan.')
}

const handleCheckout = () => {
  if (isLoading.value) return 
  if (!user.value) {
    router.push('/login?redirect=/checkout')
    return
  }
  isLoading.value = true
  router.push('/checkout')
}
</script>

<style scoped>
.cart-view {
  padding-top: 2rem;
  padding-bottom: 5rem;
}
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
}
.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-top: 0.25rem;
}

.empty-cart {
  text-align: center;
  padding: 5rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.empty-icon {
  font-size: 4.5rem;
  color: var(--primary);
  opacity: 0.8;
}
.empty-cart h3 {
  font-size: 1.5rem;
  font-weight: 700;
}
.empty-cart p {
  color: var(--on-surface-variant);
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.cart-item {
  display: flex;
  gap: 1.25rem;
  align-items: center;
  padding: 1.25rem;
  border-radius: 16px;
}
@media (max-width: 500px) {
  .cart-item { flex-wrap: wrap; }
  .item-price-col { width: 100%; flex-direction: row; justify-content: space-between; align-items: center; }
}

.item-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--outline-variant);
}
.item-img-placeholder {
  width: 80px;
  height: 80px;
  background: var(--surface-container);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--on-surface-muted);
  font-size: 2rem;
}

.item-info { flex: 1; }
.item-info h4 { font-size: 0.9rem; font-weight: 600; margin-bottom: 0.25rem; }
.item-info p { font-size: 0.78rem; color: var(--on-surface-variant); margin-bottom: 0.75rem; }

.item-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.ctrl-btn {
  width: 30px; height: 30px;
  background: var(--surface-container);
  border: 1.5px solid var(--outline-variant);
  border-radius: 8px;
  color: var(--on-surface);
  font-size: 1rem;
  font-weight: bold;
  display: flex; align-items: center; justify-content: center;
  transition: var(--transition-smooth);
}
.ctrl-btn:hover {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
.qty {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 1rem;
  min-width: 1.5rem;
  text-align: center;
}

.item-price-col {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.3rem;
}
.item-unit-price { font-size: 0.72rem; color: var(--on-surface-variant); }
.item-subtotal {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--primary);
}
.remove-btn {
  background: none;
  border: none;
  color: var(--secondary);
  padding: 0.25rem;
  border-radius: 8px;
  transition: background 0.2s ease;
}
.remove-btn:hover { background: var(--secondary-light); }

.cart-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
}
@media(min-width: 1024px) {
  .cart-content { grid-template-columns: 1.1fr 0.9fr; }
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.cart-item {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  padding: 1.5rem;
}

.item-img-wrap {
  flex-shrink: 0;
}
.item-img {
  width: 90px;
  height: 90px;
  object-fit: cover;
  border-radius: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.item-img-placeholder {
  width: 90px;
  height: 90px;
  background: var(--surface-container-lowest);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--on-surface-variant);
  font-size: 2.5rem;
  opacity: 0.2;
}

.item-info {
  flex: 1;
}
.item-info h4 {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.35rem;
}
.item-info p {
  font-size: 0.8rem;
  color: var(--on-surface-variant);
  margin-bottom: 1rem;
}
.item-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.ctrl-btn {
  width: 2.25rem;
  height: 2.25rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--outline-variant);
  border-radius: 50%;
  color: var(--on-surface);
  font-size: 1.15rem;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition-smooth);
}
.ctrl-btn:hover {
  background: var(--primary);
  color: var(--on-primary);
  border-color: var(--primary);
}
.qty {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 1.1rem;
  min-width: 1.5rem;
  text-align: center;
}

.item-price-col {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.4rem;
}
.item-unit-price {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.item-subtotal {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--primary);
}
.remove-btn {
  background: none;
  border: none;
  color: #ff6b6b;
  padding: 0.35rem;
  border-radius: 0.5rem;
  transition: var(--transition-smooth);
}
.remove-btn:hover {
  background: rgba(255, 107, 107, 0.1);
}

/* Order Summary */
.summary-card {
  position: sticky;
  top: 7rem;
  padding: 2.5rem 2rem;
}
.summary-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}
.summary-rows {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
}
.summary-item-name {
  color: var(--on-surface-variant);
  max-width: 70%;
}
.summary-item-sub {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
}
.summary-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.05);
  margin: 1.25rem 0;
}
.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
.summary-total span {
  font-size: 0.875rem;
  color: var(--on-surface-variant);
}
.summary-total strong {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
}
.checkout-btn {
  width: 100%;
  margin-bottom: 1rem;
  justify-content: center;
}
.btn-clear {
  width: 100%;
  background: none;
  border: 1px solid rgba(255, 107, 107, 0.25);
  color: #ff6b6b;
  padding: 0.875rem;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.05em;
  transition: var(--transition-smooth);
}
.btn-clear:hover {
  background: rgba(255, 107, 107, 0.08);
  border-color: #ff6b6b;
}

/* Confirm Modal */
.confirm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1.5rem;
}
.confirm-modal {
  padding: 3rem 2.5rem;
  text-align: center;
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.confirm-icon {
  font-size: 4rem;
  color: #ff6b6b;
}
.confirm-modal h3 {
  font-size: 1.5rem;
  font-weight: 700;
}
.confirm-modal p {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
  margin-bottom: 1.5rem;
}
.confirm-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  width: 100%;
}
.btn-cancel-confirm {
  flex: 1;
  justify-content: center;
}
.btn-confirm-del {
  flex: 1;
  padding: 0.875rem;
  border: none;
  border-radius: 0.5rem;
  background: rgba(255, 107, 107, 0.15);
  border: 1px solid rgba(255, 107, 107, 0.4);
  color: #ff6b6b;
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: var(--transition-smooth);
}
.btn-confirm-del:hover {
  background: #ff6b6b;
  color: white;
}

.modal-fade-enter-active, .modal-fade-leave-active { transition: var(--transition-smooth); }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

/* Bundles Cross-selling Styles */
.bundles-section {
  width: 100%;
}
.bundles-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}
@media (min-width: 640px) {
  .bundles-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
.bundle-card {
  padding: 1.75rem;
  border: 1px solid var(--glass-border);
  background: linear-gradient(135deg, rgba(28, 27, 29, 0.45) 0%, rgba(14, 14, 16, 0.6) 100%);
  display: flex;
  flex-direction: column;
}
.bundle-card h4 {
  font-size: 1.1rem;
  font-weight: 700;
}
.bundle-desc {
  font-size: 0.8rem;
  color: var(--on-surface-variant);
  line-height: 1.5;
  flex-grow: 1;
}
.bundle-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 1rem;
}
.bundle-price-box {
  display: flex;
  flex-direction: column;
}
.bundle-label {
  font-size: 0.65rem;
  color: var(--on-surface-variant);
}
.bundle-price {
  font-size: 1.2rem;
  color: var(--primary);
  font-weight: 700;
}
.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  border-radius: 0.35rem;
}
</style>
