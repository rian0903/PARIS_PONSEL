<template>
  <div class="checkout-view container">
    <div class="checkout-header animate-fade-in">
      <div>
        <span class="section-tag">Pembayaran</span>
        <h1 class="page-title">Selesaikan <span style="color:var(--primary)">Pesanan Anda</span></h1>
      </div>
      <router-link to="/cart" class="btn-outline">
        <span class="material-symbols-outlined">arrow_back</span>
        Kembali Ke Keranjang
      </router-link>
    </div>

    <div v-if="cartItems.length === 0" class="empty-state card animate-fade-in">
      <span class="material-symbols-outlined empty-icon">shopping_cart_off</span>
      <h3>Keranjang Kosong</h3>
      <router-link to="/" class="btn-primary">Mulai Belanja</router-link>
    </div>

    <div v-else class="checkout-grid animate-fade-in">
      <!-- ===== LEFT COLUMN: FORM ===== -->
      <div class="checkout-form-col">

        <!-- Buyer Information -->
        <div class="form-card card">
          <h3 class="card-section-title">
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
        <div class="form-card card">
          <h3 class="card-section-title">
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
          <h3 class="card-section-title">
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
          <Alert v-else-if="shippingError" variant="destructive" appearance="light" style="margin-bottom: 1rem;">
            {{ shippingError }}
          </Alert>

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
        <div class="summary-card card">
          <h3 class="summary-title">Ringkasan Pesanan</h3>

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
            <Alert v-if="couponMessage" :variant="couponStatus === 'success' ? 'success' : 'destructive'" appearance="light" style="margin-top: 0.5rem;">
              {{ couponMessage }}
            </Alert>
          </div>

          <div class="divider"></div>

          <div class="summary-total">
            <span>Total Pembayaran</span>
            <strong class="text-primary font-headline">Rp {{ formatPrice(grandTotal) }}</strong>
          </div>

          <Alert v-if="errorMsg" variant="destructive" appearance="light" style="margin-bottom: 1rem;">
            {{ errorMsg }}
          </Alert>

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
import Alert from '../components/ui/Alert.vue'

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
  padding-top: 2rem;
  padding-bottom: 5rem;
}
.checkout-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}
.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-top: 0.25rem;
}
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.empty-icon { font-size: 4rem; color: var(--primary); opacity: 0.7; }

.checkout-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}
@media(min-width: 1024px) {
  .checkout-grid { grid-template-columns: 1.15fr 0.85fr; }
}

.form-card {
  padding: 1.75rem;
  margin-bottom: 1.25rem;
  border-radius: 16px;
}
.card-section-title {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--on-surface);
}
.card-section-title .material-symbols-outlined {
  color: var(--primary);
  font-size: 1.2rem;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
@media(max-width: 500px) {
  .form-row { grid-template-columns: 1fr; }
}
.readonly-input {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Courier tabs */
.courier-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}
.courier-tab {
  padding: 0.5rem 1.1rem;
  border-radius: 10px;
  border: 1.5px solid var(--outline-variant);
  background: var(--surface-container);
  color: var(--on-surface-variant);
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.courier-tab.active {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-light);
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
  padding: 0.75rem 0;
}
.mini-spinner {
  width: 16px; height: 16px;
  border: 2px solid var(--primary-light);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

.shipping-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  color: var(--error);
  padding: 0.75rem 1rem;
  background: var(--secondary-light);
  border: 1px solid var(--secondary);
  border-radius: 10px;
}
.shipping-empty {
  font-size: 0.82rem;
  color: var(--on-surface-variant);
  font-style: italic;
  padding: 0.5rem 0;
}

.shipping-services {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.service-option {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  border: 1.5px solid var(--outline-variant);
  border-radius: 12px;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.service-option:hover { border-color: var(--primary); background: var(--primary-light); }
.service-option.selected { border-color: var(--primary); background: var(--primary-light); }
.service-option input[type="radio"] { display: none; }
.service-info { flex: 1; display: flex; flex-direction: column; gap: 0.15rem; }
.service-code { font-size: 0.875rem; font-weight: 700; color: var(--on-surface); }
.service-desc { font-size: 0.72rem; color: var(--on-surface-variant); }
.service-etd { font-size: 0.7rem; color: var(--success); font-weight: 600; }
.service-price { font-family: 'Space Grotesk', sans-serif; font-size: 1rem; font-weight: 700; color: var(--primary); }

/* Summary */
.summary-col { display: flex; flex-direction: column; gap: 1.25rem; }
.summary-card { position: sticky; top: 8rem; padding: 2rem 1.75rem; border-radius: 16px; }
.summary-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--on-surface); }

.summary-items { display: flex; flex-direction: column; gap: 0.875rem; margin-bottom: 1rem; }
.s-item { display: flex; align-items: center; gap: 0.75rem; }
.s-img {
  width: 44px; height: 44px;
  border-radius: 8px;
  background: var(--surface-container);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; overflow: hidden;
  color: var(--on-surface-variant);
  border: 1px solid var(--outline-variant);
}
.s-img img { width: 100%; height: 100%; object-fit: cover; }
.s-info { flex: 1; }
.s-name { font-size: 0.8rem; font-weight: 600; line-height: 1.3; margin-bottom: 0.1rem; }
.s-qty { font-size: 0.68rem; color: var(--on-surface-variant); }
.s-price { font-size: 0.875rem; font-weight: 700; font-family: 'Space Grotesk', sans-serif; color: var(--primary); }

.divider { height: 1px; background: var(--outline-variant); margin: 1rem 0; }

.summary-rows { display: flex; flex-direction: column; gap: 0.6rem; }
.summary-row { display: flex; justify-content: space-between; font-size: 0.82rem; }
.summary-row span:first-child { color: var(--on-surface-variant); }

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}
.summary-total span { font-size: 0.875rem; color: var(--on-surface-variant); }
.summary-total strong {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
}

/* Coupon section */
.coupon-section { }
.coupon-input-wrap { display: flex; gap: 0.5rem; align-items: center; }
.coupon-input-wrap .form-input { flex: 1; font-size: 0.82rem; }
.coupon-message { font-size: 0.78rem; padding: 0.4rem 0.75rem; border-radius: 8px; }
.coupon-message.success { color: var(--success); background: #f0fdf4; border: 1px solid #bbf7d0; }
.coupon-message.error { color: var(--error); background: var(--secondary-light); border: 1px solid var(--secondary); }
.btn-clear-coupon {
  padding: 0 0.875rem;
  height: 38px;
  border: 1.5px solid var(--secondary);
  background: var(--secondary-light);
  color: var(--secondary);
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Poppins', sans-serif;
  transition: var(--transition-smooth);
  white-space: nowrap;
}
.btn-clear-coupon:hover { background: var(--secondary); color: #fff; }

/* Pay button */
.pay-btn {
  width: 100%;
  height: 52px;
  justify-content: center;
  font-size: 0.95rem;
  border-radius: 14px;
  margin-bottom: 0.75rem;
  margin-top: 0.5rem;
}
.btn-spinner {
  width: 18px; height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

.pay-hint { font-size: 0.75rem; color: var(--on-surface-variant); text-align: center; margin-bottom: 0.75rem; }
.secure-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  color: var(--on-surface-muted);
  margin-bottom: 1rem;
}
.secure-note .material-symbols-outlined { font-size: 1rem !important; color: var(--success); }

.error-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: var(--secondary-light);
  color: var(--error);
  border: 1px solid var(--secondary);
  border-radius: 10px;
  font-size: 0.82rem;
  margin-bottom: 1rem;
}

/* Payment methods */
.methods-section { }
.methods-label { font-size: 0.72rem; font-weight: 700; color: var(--on-surface-variant); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.75rem; }
.methods-grid { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.method-badge {
  padding: 0.25rem 0.6rem;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--on-surface-variant);
}

/* Recommendations */
.rec-item { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.75rem; }
.rec-img {
  width: 36px; height: 36px;
  border-radius: 8px;
  background: var(--surface-container);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; flex-shrink: 0;
  border: 1px solid var(--outline-variant);
}
.rec-img img { width: 100%; height: 100%; object-fit: cover; }
.rec-info { flex: 1; }
.rec-name { display: block; font-size: 0.78rem; font-weight: 600; }
.rec-price { display: block; font-size: 0.7rem; color: var(--primary); font-weight: 600; }
.btn-add-rec {
  display: flex;
  align-items: center;
  padding: 0.35rem 0.7rem;
  background: var(--primary-light);
  border: 1.5px solid var(--primary);
  color: var(--primary);
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  font-family: 'Poppins', sans-serif;
  transition: var(--transition-smooth);
  white-space: nowrap;
  flex-shrink: 0;
}
.btn-add-rec:hover { background: var(--primary); color: #fff; }

.select-input {
  cursor: pointer;
  appearance: none;
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.1rem;
  padding-right: 2.25rem;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
