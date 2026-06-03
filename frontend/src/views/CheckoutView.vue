<template>
  <div class="checkout-view container">
    <div class="checkout-header animate-fade-in">
      <div>
        <span class="eyebrow font-headline">Pembayaran</span>
        <h1 class="title font-headline">Selesaikan <span class="text-gradient">Pesanan Anda</span></h1>
      </div>
      <router-link to="/cart" class="btn-outline">
        <span class="material-symbols-outlined">arrow_back</span>
        Kembali Ke Keranjang
      </router-link>
    </div>

    <div v-if="cartItems.length === 0" class="empty-state glass-card animate-fade-in">
      <span class="material-symbols-outlined empty-icon">shopping_cart_off</span>
      <h3 class="font-headline">Keranjang Kosong</h3>
      <router-link to="/" class="btn-primary">Mulai Belanja</router-link>
    </div>

    <div v-else class="checkout-grid animate-fade-in">
      <!-- ===== LEFT COLUMN: FORM ===== -->
      <div class="checkout-form-col">

        <!-- Buyer Information -->
        <div class="form-card glass-card">
          <h3 class="section-title font-headline">
            <span class="material-symbols-outlined">person</span> 
            Informasi Pembeli
          </h3>
          <div class="form-group">
            <label class="form-label" for="c-name">Nama Lengkap *</label>
            <input id="c-name" v-model="form.name" type="text" placeholder="Masukkan nama penerima" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label" for="c-email">Alamat Email</label>
            <input id="c-email" v-model="form.email" type="email" readonly class="form-input readonly-input" />
          </div>
          <div class="form-group">
            <label class="form-label" for="c-phone">Nomor WhatsApp *</label>
            <input id="c-phone" v-model="form.phone" type="tel" placeholder="Contoh: 081234567890" class="form-input" />
          </div>
        </div>

        <!-- Shipping Address -->
        <div class="form-card glass-card">
          <h3 class="section-title font-headline">
            <span class="material-symbols-outlined">location_on</span> 
            Alamat Pengiriman
          </h3>
          <div class="form-group">
            <label class="form-label" for="c-address">Alamat Lengkap (Nama Jalan, No. Rumah, RT/RW) *</label>
            <textarea id="c-address" v-model="form.address" rows="3" placeholder="Masukkan alamat pengiriman selengkap mungkin" class="form-input"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="c-province">Provinsi *</label>
              <select id="c-province" v-model="selectedProvince" @change="onProvinceChange" class="form-input select-input">
                <option value="">-- Pilih Provinsi --</option>
                <option v-for="p in provinces" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="c-city">Kota / Kabupaten *</label>
              <select id="c-city" v-model="selectedCity" @change="onCityChange" :disabled="!selectedProvince || loadingCities" class="form-input select-input">
                <option value="">{{ loadingCities ? 'Memuat Kota...' : '-- Pilih Kota --' }}</option>
                <option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="c-postal">Kode Pos *</label>
              <input id="c-postal" v-model="form.postal" type="text" placeholder="12345" maxlength="5" class="form-input" />
            </div>
            <div class="form-group">
              <label class="form-label" for="c-notes">Catatan Pengiriman (opsional)</label>
              <input id="c-notes" v-model="form.notes" type="text" placeholder="Contoh: Titip tetangga jika rumah kosong" class="form-input" />
            </div>
          </div>
        </div>

        <!-- Courier Selector -->
        <div class="form-card glass-card" v-if="selectedCity">
          <h3 class="section-title font-headline">
            <span class="material-symbols-outlined">local_shipping</span> 
            Pilihan Pengiriman
          </h3>

          <div class="courier-tabs">
            <button
              v-for="c in couriers" :key="c.code"
              class="courier-tab"
              :class="{ active: selectedCourier === c.code }"
              @click="selectCourier(c.code)"
            >{{ c.name }}</button>
          </div>

          <!-- Loading shipping services -->
          <div v-if="loadingShipping" class="shipping-loading">
            <div class="mini-spinner"></div> Menghitung ongkos kirim ke lokasi Anda...
          </div>

          <!-- Error loading cost -->
          <div v-else-if="shippingError" class="shipping-error">
            <span class="material-symbols-outlined">error</span> {{ shippingError }}
          </div>

          <!-- Services Available -->
          <div v-else-if="shippingServices.length > 0" class="shipping-services">
            <label
              v-for="svc in shippingServices"
              :key="svc.service"
              class="service-option"
              :class="{ selected: selectedService?.service === svc.service }"
            >
              <input type="radio" name="shipping-service" :value="svc" v-model="selectedService" />
              <div class="service-info">
                <span class="service-code font-headline">{{ selectedCourier.toUpperCase() }} {{ svc.service }}</span>
                <span class="service-desc">{{ svc.description }}</span>
                <span class="service-etd">⏱ Estimasi: {{ svc.etd }}</span>
              </div>
              <span class="service-price">Rp {{ formatPrice(svc.cost) }}</span>
            </label>
          </div>

          <div v-else-if="!loadingShipping && !shippingError && selectedCourier" class="shipping-empty">
            Layanan kurir ini tidak tersedia untuk kota tujuan terpilih.
          </div>
        </div>

      </div>

      <!-- ===== RIGHT COLUMN: SUMMARY ===== -->
      <div class="summary-col">
        <div class="summary-card glass-card">
          <h3 class="font-headline summary-title">Ringkasan Pesanan</h3>

          <div class="summary-items">
            <div v-for="item in cartItems" :key="item.id" class="s-item">
              <div class="s-img">
                <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" />
                <img v-else-if="item.image_url" :src="item.image_url" :alt="item.name" />
                <span v-else class="material-symbols-outlined">phone_iphone</span>
              </div>
              <div class="s-info">
                <p class="s-name font-headline">{{ item.name }}</p>
                <p class="s-qty">×{{ item.qty }} ({{ formatWeight(item.qty) }})</p>
              </div>
              <span class="s-price">Rp {{ formatPrice(item.price * item.qty) }}</span>
            </div>
          </div>

          <!-- Accessory Recommendations (Cross-selling) -->
          <div v-if="accessoryRecommendations.length" class="recommendations-box mt-4 border-top pt-3">
            <h4 class="font-headline text-xs text-primary mb-2">Tambah Aksesoris Pelengkap?</h4>
            <div class="rec-items">
              <div v-for="p in accessoryRecommendations" :key="p.id" class="rec-item d-flex align-items-center justify-content-between mb-2">
                <div class="d-flex align-items-center gap-2">
                  <div class="rec-img">
                    <img v-if="p.imageUrl" :src="p.imageUrl" :alt="p.name" />
                    <span v-else class="material-symbols-outlined">devices</span>
                  </div>
                  <div class="rec-info">
                    <span class="rec-name font-headline text-xs">{{ p.name }}</span>
                    <span class="rec-price">Rp {{ formatPrice(p.price) }}</span>
                  </div>
                </div>
                <button class="btn-add-rec btn-sm px-2 py-1" @click="addAccessoryToCart(p)">
                  + Tambah
                </button>
              </div>
            </div>
          </div>

          <div class="divider"></div>

          <div class="summary-rows">
            <div class="summary-row">
              <span>Subtotal Smartphone</span>
              <span>Rp {{ formatPrice(cartTotal) }}</span>
            </div>
            <div class="summary-row">
              <span>Biaya Pengiriman</span>
              <span v-if="selectedService" class="text-primary font-headline">Rp {{ formatPrice(selectedService.cost) }}</span>
              <span v-else class="text-muted">Pilih lokasi & kurir</span>
            </div>
            <div class="summary-row" v-if="appliedCoupon">
              <span class="text-primary">Diskon Kupon ({{ appliedCoupon.code }})</span>
              <span class="text-primary font-headline">- Rp {{ formatPrice(couponDiscount) }}</span>
            </div>
          </div>

          <div class="divider"></div>

          <!-- Coupon Input Section -->
          <div class="coupon-section mb-4">
            <label class="form-label text-xs">Punya Kupon Promo?</label>
            <div class="coupon-input-wrap mt-1">
              <input type="text" v-model="couponCodeInput" placeholder="Masukkan kode kupon" class="form-input text-xs flex-1 uppercase" :disabled="appliedCoupon" />
              <button v-if="!appliedCoupon" class="btn-outline btn-sm px-3 ml-2" @click="applyCoupon" :disabled="!couponCodeInput.trim()">Gunakan</button>
              <button v-else class="btn-clear-coupon btn-sm px-3 ml-2" @click="removeCoupon">Hapus</button>
            </div>
            <div v-if="couponMessage" class="coupon-message mt-2" :class="couponStatus">
              {{ couponMessage }}
            </div>
          </div>

          <div class="divider"></div>

          <div class="summary-total">
            <span>Total Pembayaran</span>
            <strong class="text-primary font-headline">Rp {{ formatPrice(grandTotal) }}</strong>
          </div>

          <div v-if="errorMsg" class="error-box">
            <span class="material-symbols-outlined">error</span> {{ errorMsg }}
          </div>

          <button
            id="btn-bayar-sekarang"
            class="btn-primary pay-btn"
            @click="handlePay"
            :disabled="isLoading || !canPay"
          >
            <span v-if="isLoading" class="btn-spinner"></span>
            <span v-else class="material-symbols-outlined">payment</span>
            {{ isLoading ? 'Memproses Transaksi...' : 'Bayar Sekarang' }}
          </button>

          <p v-if="!selectedService && selectedCity" class="pay-hint">Pilih jenis layanan pengiriman terlebih dahulu</p>

          <p class="secure-note">
            <span class="material-symbols-outlined">lock</span>
            Sistem pembayaran terenkripsi & aman oleh Midtrans
          </p>

          <div class="divider"></div>

          <!-- Payment Badges -->
          <div class="methods-section">
            <p class="methods-label font-headline">Channel Pembayaran Didukung</p>
            <div class="methods-grid">
              <span v-for="m in ['GoPay','OVO','DANA','QRIS','BCA VA','BNI VA','Mandiri VA','Alfamart']" :key="m" class="method-badge">{{ m }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { cartItems, cartTotal, clearCart, addToCart } = useCart()
const { user, isAuthReady, getToken } = useAuth()

const form = ref({ name: '', email: '', phone: '', address: '', postal: '', notes: '' })

// Coupon State & Calculation
const couponCodeInput = ref('')
const appliedCoupon = ref(null)
const couponMessage = ref('')
const couponStatus = ref('') // 'success' | 'error'

const couponDiscount = computed(() => {
  if (!appliedCoupon.value) return 0
  if (appliedCoupon.value.discountType === 'percentage') {
    return Math.floor(cartTotal.value * (appliedCoupon.value.discountValue / 100))
  }
  return appliedCoupon.value.discountValue
})

const applyCoupon = async () => {
  if (!couponCodeInput.value.trim()) return
  try {
    const res = await fetch('/api/coupons/apply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: couponCodeInput.value.toUpperCase().trim(),
        totalSpend: cartTotal.value
      })
    })
    const data = await res.json()
    if (res.ok) {
      appliedCoupon.value = data
      couponMessage.value = `Berhasil menggunakan kupon! Potongan ${data.discountType === 'percentage' ? data.discountValue + '%' : 'Rp' + formatPrice(data.discountValue)}`
      couponStatus.value = 'success'
    } else {
      couponMessage.value = data.error || 'Gagal menerapkan kupon.'
      couponStatus.value = 'error'
    }
  } catch (err) {
    console.error('Failed to apply coupon:', err)
    couponMessage.value = 'Gagal memproses kupon.'
    couponStatus.value = 'error'
  }
}

const removeCoupon = () => {
  appliedCoupon.value = null
  couponCodeInput.value = ''
  couponMessage.value = ''
  couponStatus.value = ''
}

// Accessories Recommendations
const accessoryRecommendations = ref([])

const fetchAccessoryRecommendations = async () => {
  try {
    const res = await fetch('/api/products')
    if (res.ok) {
      const all = await res.json()
      accessoryRecommendations.value = all
        .filter(p => p.category === 'accessories' && !cartItems.value.some(item => item.productId === p.id))
        .slice(0, 3)
    }
  } catch (err) {
    console.error('Failed to load accessory recommendations:', err)
  }
}

const addAccessoryToCart = (product) => {
  addToCart(product)
  fetchAccessoryRecommendations()
}

const provinces = ref([])
const cities = ref([])
const selectedProvince = ref('')
const selectedCity = ref('')
const selectedCityName = ref('')
const selectedCourier = ref('jne')
const shippingServices = ref([])
const selectedService = ref(null)
const loadingCities = ref(false)
const loadingShipping = ref(false)
const shippingError = ref('')

const isLoading = ref(false)
const errorMsg = ref('')

const couriers = [
  { code: 'jne', name: 'JNE Express' },
  { code: 'tiki', name: 'TIKI' },
  { code: 'pos', name: 'POS Indonesia' },
]

const totalWeight = computed(() =>
  cartItems.value.reduce((sum, i) => sum + (i.weight_gram || 500) * i.qty, 0)
)

const grandTotal = computed(() => {
  const delivery = selectedService.value?.cost || 0
  const base = cartTotal.value + delivery - couponDiscount.value
  return Math.max(0, base)
})

const isValidPhone = (phone) => /^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(phone.replace(/\s/g, ''))
const isValidPostal = (postal) => /^\d{5}$/.test(postal)

const canPay = computed(() =>
  form.value.name.trim().length >= 3 &&
  isValidPhone(form.value.phone) &&
  form.value.address.trim().length >= 10 &&
  isValidPostal(form.value.postal) &&
  selectedCity.value &&
  selectedService.value
)

const formatPrice = (v) => Number(v).toLocaleString('id-ID')
const formatWeight = (qty) => `${((500 * qty) / 1000).toFixed(1)} kg`

onMounted(async () => {
  if (!isAuthReady.value) {
    await new Promise(resolve => {
      const stop = watch(isAuthReady, (ready) => {
        if (ready) { stop(); resolve(); }
      })
    })
  }

  if (!user.value) {
    router.push('/login?redirect=/checkout')
    return
  }
  form.value.email = user.value.email
  form.value.name = user.value.name || user.value.email.split('@')[0]
  form.value.phone = user.value.user_metadata?.phone || ''
  form.value.address = user.value.user_metadata?.address || ''

  if (!document.getElementById('snap-js')) {
    const s = document.createElement('script')
    s.id = 'snap-js'
    s.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    s.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY || '')
    document.head.appendChild(s)
  }

  try {
    const res = await fetch('/api/shipping/provinces')
    provinces.value = await res.json()
  } catch (e) {
    console.warn('Gagal load provinsi:', e)
  }
  
  fetchAccessoryRecommendations()
})

const onProvinceChange = async () => {
  selectedCity.value = ''
  selectedCityName.value = ''
  selectedService.value = null
  shippingServices.value = []
  cities.value = []
  if (!selectedProvince.value) return
  loadingCities.value = true
  try {
    const res = await fetch(`/api/shipping/cities?province_id=${selectedProvince.value}`)
    cities.value = await res.json()
  } catch (e) {
    console.warn('Gagal load kota:', e)
  } finally {
    loadingCities.value = false
  }
}

const onCityChange = () => {
  selectedService.value = null
  shippingServices.value = []
  const cityObj = cities.value.find(c => c.id === selectedCity.value || c.id === Number(selectedCity.value))
  if (cityObj) selectedCityName.value = cityObj.name
  if (selectedCity.value) fetchShippingCost()
}

const selectCourier = (code) => {
  selectedCourier.value = code
  selectedService.value = null
  if (selectedCity.value) fetchShippingCost()
}

const fetchShippingCost = async () => {
  if (!selectedCity.value) return
  loadingShipping.value = true
  shippingError.value = ''
  shippingServices.value = []
  try {
    const res = await fetch('/api/shipping/cost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: selectedCity.value,
        weight: totalWeight.value,
        courier: selectedCourier.value,
      })
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Gagal menghitung ongkir')
    shippingServices.value = Array.isArray(data) ? data : []
    if (shippingServices.value.length === 0) shippingError.value = 'Tidak ada layanan kurir tersedia untuk rute tujuan.'
  } catch (e) {
    shippingError.value = e.message
  } finally {
    loadingShipping.value = false
  }
}

const handlePay = async () => {
  if (!canPay.value) {
    errorMsg.value = 'Mohon lengkapi semua bidang isian bertanda * dan pilih kurir pengiriman.'
    return
  }
  errorMsg.value = ''
  isLoading.value = true
  try {
    const token = await getToken()

    const transactionItems = cartItems.value.map(i => ({
      id: i.id,
      name: i.name,
      qty: i.qty,
      price: i.price
    }))
    
    if (appliedCoupon.value) {
      transactionItems.push({
        id: `COUPON-${appliedCoupon.value.code}`,
        name: `Kupon ${appliedCoupon.value.code}`,
        qty: 1,
        price: -couponDiscount.value
      })
    }

    const res = await fetch('/api/payment/create-transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        customerName: form.value.name,
        customerEmail: form.value.email,
        customerPhone: form.value.phone,
        shippingAddress: `${form.value.address}, ${selectedCityName.value} ${form.value.postal}`.trim(),
        notes: form.value.notes,
        totalAmount: grandTotal.value,
        items: transactionItems,
        shippingCost: selectedService.value.cost,
        shippingCourier: selectedCourier.value,
        shippingService: selectedService.value.service,
        shippingEtd: selectedService.value.etd,
        destinationCity: selectedCityName.value,
        couponCode: appliedCoupon.value ? appliedCoupon.value.code : null
      })
    })

    const result = await res.json()
    if (!res.ok) throw new Error(result.error || 'Gagal mendaftarkan transaksi ke server.')

    isLoading.value = false
    window.snap.pay(result.token, {
      onSuccess: () => { clearCart(); router.push(`/payment-status?order_id=${result.order_id}&status=success`) },
      onPending: () => { clearCart(); router.push(`/payment-status?order_id=${result.order_id}&status=pending`) },
      onError: () => { errorMsg.value = 'Pembayaran Anda gagal diproses. Silakan coba kembali.' },
      onClose: () => { console.log('Proses pembayaran ditangguhkan oleh pengguna') }
    })
  } catch (e) {
    errorMsg.value = e.message || 'Terjadi kesalahan sistem.'
    isLoading.value = false
  }
}
</script>

<style scoped>
.checkout-view {
  padding-top: 8rem;
  padding-bottom: 8rem;
}
.eyebrow {
  display: block;
  font-size: 0.75rem;
  color: var(--secondary);
  letter-spacing: 0.15em;
  font-weight: 700;
  margin-bottom: 0.5rem;
}
.checkout-header {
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

.checkout-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
}
@media(min-width: 1024px) {
  .checkout-grid { grid-template-columns: 1.15fr 0.85fr; }
}

.form-card {
  padding: 2rem;
  margin-bottom: 1.5rem;
}
.section-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--on-surface);
}
.section-title .material-symbols-outlined {
  color: var(--primary);
  font-size: 1.35rem;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}
@media(max-width: 500px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}

.readonly-input {
  opacity: 0.5;
  cursor: not-allowed;
}

.select-input {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23bac9cc'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.25rem;
  padding-right: 2.5rem;
}

/* Courier Selection */
.courier-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}
.courier-tab {
  padding: 0.6rem 1.25rem;
  border-radius: 0.5rem;
  border: 1px solid var(--outline-variant);
  background: var(--surface-container-lowest);
  color: var(--on-surface-variant);
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.courier-tab.active {
  border-color: var(--primary);
  color: var(--primary);
  background: rgba(0, 229, 255, 0.08);
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.1);
}
.courier-tab:hover:not(.active) {
  border-color: var(--primary);
  color: var(--primary);
}

.shipping-loading {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  padding: 1rem 0;
}
.mini-spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(0, 229, 255, 0.2);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.shipping-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--error);
  padding: 0.75rem 1rem;
  background: rgba(255, 180, 171, 0.08);
  border: 1px solid rgba(255, 180, 171, 0.2);
  border-radius: 0.5rem;
}
.shipping-empty {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  font-style: italic;
}

.shipping-services {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.service-option {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--outline-variant);
  border-radius: 0.75rem;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.service-option:hover {
  border-color: rgba(0, 229, 255, 0.3);
}
.service-option.selected {
  border-color: var(--primary);
  background: rgba(0, 229, 255, 0.04);
}
.service-option input[type="radio"] {
  display: none;
}
.service-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.service-code {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--on-surface);
}
.service-desc {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.service-etd {
  font-size: 0.72rem;
  color: var(--secondary);
  font-weight: 600;
}
.service-price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--primary);
}

/* Summary Col */
.summary-col {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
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
.summary-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.s-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.s-img {
  width: 48px;
  height: 48px;
  border-radius: 0.5rem;
  background: var(--surface-container-lowest);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  color: var(--on-surface-variant);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.s-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.s-info {
  flex: 1;
}
.s-name {
  font-size: 0.85rem;
  font-weight: 700;
}
.s-qty {
  font-size: 0.72rem;
  color: var(--on-surface-variant);
}
.s-price {
  font-size: 0.9rem;
  font-weight: 700;
  font-family: 'Space Grotesk', sans-serif;
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.05);
  margin: 1.25rem 0;
}

.summary-rows {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--on-surface-variant);
}
.text-muted {
  font-style: italic;
  font-size: 0.8rem;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.75rem;
}
.summary-total span {
  font-size: 0.875rem;
  color: var(--on-surface-variant);
}
.summary-total strong {
  font-size: 1.625rem;
  font-weight: 700;
}

.error-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 180, 171, 0.08);
  border: 1px solid rgba(255, 180, 171, 0.2);
  border-radius: 0.5rem;
  padding: 0.875rem 1rem;
  font-size: 0.8rem;
  color: var(--error);
  margin-bottom: 1.25rem;
}

.pay-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
}
.pay-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(0, 0, 0, 0.2);
  border-top-color: black;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.pay-hint {
  text-align: center;
  font-size: 0.75rem;
  color: var(--secondary);
  margin-bottom: 0.5rem;
}

.secure-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  color: var(--on-surface-variant);
}
.secure-note .material-symbols-outlined {
  font-size: 0.9rem;
  color: var(--primary);
}

/* Methods Section inside Summary Card */
.methods-section {
  margin-top: 1rem;
}
.methods-label {
  font-size: 0.7rem;
  color: var(--on-surface-variant);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.75rem;
}
.methods-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.method-badge {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: 0.35rem;
  padding: 0.35rem 0.65rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--on-surface-variant);
}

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
  color: var(--on-surface-variant);
  opacity: 0.3;
}
.empty-state h3 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Coupon Section Styles */
.coupon-section {
  background: rgba(255, 255, 255, 0.01);
  padding: 1.25rem;
  border-radius: 0.75rem;
  border: 1px solid var(--glass-border);
}
.coupon-input-wrap {
  display: flex;
  align-items: center;
}
.coupon-message {
  font-size: 0.75rem;
  font-weight: 600;
}
.coupon-message.success {
  color: var(--primary);
}
.coupon-message.error {
  color: var(--error);
}
.uppercase {
  text-transform: uppercase;
}
.btn-clear-coupon {
  background: none;
  border: 1px solid rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: var(--transition-smooth);
}
.btn-clear-coupon:hover {
  background: rgba(255, 107, 107, 0.1);
}

/* Recommendations Styles */
.recommendations-box {
  background: rgba(255, 255, 255, 0.01);
  margin-top: 1.5rem;
}
.rec-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.rec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid var(--glass-border);
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.02);
}
.rec-img {
  width: 36px;
  height: 36px;
  border-radius: 0.25rem;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.05);
  background: var(--surface-container-lowest);
}
.rec-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.rec-info {
  display: flex;
  flex-direction: column;
}
.rec-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--on-surface);
}
.rec-price {
  font-size: 0.75rem;
  color: var(--primary);
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
}
.btn-add-rec {
  background: rgba(0, 229, 255, 0.15);
  border: 1px solid var(--primary);
  color: var(--primary);
  border-radius: 0.35rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.btn-add-rec:hover {
  background: var(--primary);
  color: var(--on-primary);
}
.ml-2 {
  margin-left: 0.5rem;
}
</style>
