<template>
  <div id="app">
    <header class="nav-header">
      <a href="#" @click.prevent="goToHome" class="nav-logo glow-logo">
        PARIS PONSEL
      </a>
      <nav class="nav-links">
        <a href="#" @click.prevent="goToHome" class="nav-item">HOME</a>
        <a href="#" @click.prevent="goToCatalog" class="nav-item">CATALOG</a>
        <router-link v-if="user" to="/my-orders" active-class="active" class="nav-item">ORDERS</router-link>
        <router-link v-if="user" to="/profile" active-class="active" class="nav-item">PROFILE</router-link>
        <router-link v-if="user && user.role === 'admin'" to="/admin" active-class="active" class="nav-item admin-link-glow">ADMIN</router-link>
      </nav>
      <div class="nav-profile">
        <!-- Search Icon Button -->
        <button @click="focusSearch" class="search-icon-btn" aria-label="Cari Produk">
          <span class="material-symbols-outlined">search</span>
        </button>

        <!-- Cart Icon -->
        <router-link to="/cart" class="cart-icon-btn" aria-label="Keranjang Belanja">
          <span class="material-symbols-outlined">shopping_cart</span>
          <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
        </router-link>

        <div v-if="user" class="user-menu">
           <span class="user-email font-headline">{{ truncateEmail(user.email) }}</span>
           <button @click="logout" class="btn-logout" title="Keluar">
              <span class="material-symbols-outlined">logout</span>
           </button>
        </div>
        <router-link v-else to="/login" class="btn-login">Masuk</router-link>
      </div>
    </header>

    <main>
      <router-view></router-view>
    </main>

    <!-- Obsidian Footer Realignment -->
    <footer class="footer-section">
      <div class="container footer-content">
        <div class="footer-info-col">
          <h2 class="footer-logo font-headline">PARIS PONSEL</h2>
          <p class="footer-tagline">Ketika inovasi tercanggih bertemu dengan desain yang presisi, di situlah standar baru dimulai. Kami menghadirkan deretan smartphone dan perangkat premium pilihan untuk kamu yang enggan berkompromi soal performa dan penampilan. Saatnya rasakan pengalaman teknologi di level tertinggi.</p>
        </div>
        
        <div class="footer-links-col">
          <h3 class="footer-section-title font-headline">LEGAL & SUPPORT</h3>
          <ul class="footer-links">
            <li><router-link to="/privacy-policy">Privacy Policy</router-link></li>
            <li><router-link to="/terms-of-service">Terms of Service</router-link></li>
            <li><router-link to="/shipping-info">Shipping Info</router-link></li>
            <li><router-link to="/contact-us">Contact Us</router-link></li>
          </ul>
        </div>
      </div>
      
      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <span class="copyright">© 2024 PARIS PONSEL. All rights reserved.</span>
        </div>
      </div>
    </footer>

    <!-- Smart Trigger Coupon Pop-up -->
    <Transition name="fade">
      <div v-if="showCouponPopup" class="spopup-overlay" @click.self="showCouponPopup = false">
        <div class="spopup-card glass-card text-center animate-fade-in">
          <button class="spopup-close" @click="showCouponPopup = false">
            <span class="material-symbols-outlined">close</span>
          </button>
          
          <div class="spopup-badge font-headline">💥 PENAWARAN EKSKLUSIF</div>
          <h2 class="font-headline mt-3">Spesial Untukmu Hari Ini!</h2>
          <p class="spopup-desc mt-2">Dapatkan potongan ongkos kirim ke seluruh Indonesia menggunakan kode kupon di bawah ini:</p>
          
          <div class="coupon-box mt-4">
            <span class="coupon-code font-headline">ONGKIRGRATIS</span>
            <button class="btn-copy" @click="copyCoupon">
              <span class="material-symbols-outlined">{{ copied ? 'check' : 'content_copy' }}</span>
              <span>{{ copied ? 'Tersalin' : 'Salin' }}</span>
            </button>
          </div>
          
          <div class="spopup-actions mt-4">
            <button class="btn-primary" @click="showCouponPopup = false">Klaim Kupon</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth'
import { useCart } from './composables/useCart'

const router = useRouter()
const { user, logout } = useAuth()
const { cartCount, cartItems } = useCart()

// Theme State & Logic
const fetchTheme = async () => {
  try {
    const res = await fetch('/api/theme')
    if (res.ok) {
      const theme = await res.json()
      applyTheme(theme)
    }
  } catch (err) {
    console.error('Failed to load theme:', err)
  }
}

const applyTheme = (theme) => {
  if (!theme) return
  const root = document.documentElement
  if (theme.primaryColor) {
    root.style.setProperty('--primary', theme.primaryColor)
  }
  if (theme.secondaryColor) {
    root.style.setProperty('--secondary', theme.secondaryColor)
  }
  
  // Set season body class
  const body = document.body
  body.className = body.className.replace(/\btheme-\S+/g, '')
  if (theme.seasonTheme && theme.seasonTheme !== 'default') {
    body.classList.add(`theme-${theme.seasonTheme}`)
  }
}

// Cart Analytics / Abandoned Cart Logic
const syncCartAnalytics = async (newItems) => {
  try {
    const itemsData = newItems.map(item => ({
      productId: item.productId,
      variantId: item.variantId || null,
      quantity: item.qty,
      price: item.price
    }))
    
    await fetch('/api/analytics/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userEmail: user.value ? user.value.email : null,
        items: itemsData
      })
    })
  } catch (err) {
    console.error('Failed to sync cart analytics:', err)
  }
}

watch(cartItems, (newItems) => {
  syncCartAnalytics(newItems)
}, { deep: true })

watch(user, (val) => {
  if (val && cartItems.value.length > 0) {
    syncCartAnalytics(cartItems.value)
  }
})

// Smart Trigger Pop-up Logic
const showCouponPopup = ref(false)
const copied = ref(false)
let inactivityTimer = null

const copyCoupon = () => {
  navigator.clipboard.writeText('ONGKIRGRATIS')
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

const triggerPopup = () => {
  if (sessionStorage.getItem('coupon_popup_shown')) return
  showCouponPopup.value = true
  sessionStorage.setItem('coupon_popup_shown', 'true')
  clearTimeout(inactivityTimer)
  document.removeEventListener('mouseleave', handleExitIntent)
}

const handleExitIntent = (e) => {
  if (e.clientY < 50) {
    triggerPopup()
  }
}

const resetInactivityTimer = () => {
  clearTimeout(inactivityTimer)
  if (!sessionStorage.getItem('coupon_popup_shown')) {
    inactivityTimer = setTimeout(triggerPopup, 15000) // 15 seconds inactivity
  }
}

onMounted(() => {
  fetchTheme()
  
  // Inactivity tracking
  window.addEventListener('mousemove', resetInactivityTimer)
  window.addEventListener('keypress', resetInactivityTimer)
  resetInactivityTimer()

  // Exit intent tracking
  document.addEventListener('mouseleave', handleExitIntent)
})

onUnmounted(() => {
  clearTimeout(inactivityTimer)
  window.removeEventListener('mousemove', resetInactivityTimer)
  window.removeEventListener('keypress', resetInactivityTimer)
  document.removeEventListener('mouseleave', handleExitIntent)
})

const goToHome = () => {
  if (window.location.pathname === '/') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    router.push('/')
  }
}

const goToCatalog = () => {
  if (window.location.pathname === '/') {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
  } else {
    router.push('/').then(() => {
      setTimeout(() => {
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 150)
    })
  }
}

const focusSearch = () => {
  goToCatalog()
  setTimeout(() => {
    const searchInput = document.querySelector('.search-input')
    if (searchInput) {
      searchInput.focus()
    }
  }, 350)
}

const truncateEmail = (email) => {
  if (!email) return ''
  const [local, domain] = email.split('@')
  if (local.length > 8) return local.substring(0, 8) + '...' + '@' + domain
  return email
}
</script>

<style>
.nav-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.user-menu {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.user-email {
  font-size: 0.7rem;
  color: var(--on-surface-variant);
  font-weight: 700;
}
.btn-logout {
  background: none;
  border: none;
  color: var(--error);
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: var(--transition-smooth);
  padding: 0.35rem;
  border-radius: 50%;
}
.btn-logout:hover {
  background: rgba(255, 180, 171, 0.1);
  transform: scale(1.1);
}
.btn-login {
  color: var(--primary);
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-decoration: none;
  border: 1px solid var(--primary);
  padding: 0.5rem 1.25rem;
  border-radius: 0.5rem;
  transition: var(--transition-smooth);
}
.btn-login:hover {
  background: var(--primary);
  color: var(--on-primary);
  box-shadow: var(--shadow-neon);
}
.cart-icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: var(--on-surface);
  padding: 0.5rem;
  border-radius: 50%;
  transition: var(--transition-smooth);
}
.cart-icon-btn:hover { 
  background: rgba(255, 255, 255, 0.03); 
  color: var(--primary); 
}
.cart-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 0.6rem;
  font-weight: 800;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  animation: pop 0.3s ease;
  box-shadow: 0 0 8px rgba(0, 229, 255, 0.4);
}
@keyframes pop {
  0% { transform: scale(0); }
  70% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* Realignment Styles */
.glow-logo {
  text-shadow: 0 0 10px rgba(0, 229, 255, 0.4);
  color: var(--primary);
  font-weight: 800;
  letter-spacing: 0.05em;
  font-size: 1.25rem;
  text-decoration: none;
}
.nav-item {
  color: var(--on-surface-variant);
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  letter-spacing: 0.08em;
  transition: var(--transition-smooth);
}
.nav-item:hover, .nav-item.active {
  color: var(--primary);
  text-shadow: 0 0 8px rgba(0, 229, 255, 0.3);
}

.search-icon-btn {
  background: none;
  border: none;
  color: var(--on-surface);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 50%;
  transition: var(--transition-smooth);
}
.search-icon-btn:hover {
  background: rgba(255, 255, 255, 0.03);
  color: var(--primary);
}

/* Footer Realignment Styles */
.footer-section {
  background: rgba(14, 14, 16, 0.95);
  backdrop-filter: blur(12px);
  border-top: 1px solid rgba(255, 255, 255, 0.03);
  padding: 5rem 0 0;
  margin-top: 6rem;
}
.footer-content {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding-bottom: 4rem;
}
@media(min-width: 768px) {
  .footer-content {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }
}
.footer-info-col {
  max-width: 320px;
}
.footer-logo {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--on-surface);
  margin-bottom: 1rem;
}
.footer-tagline {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
}
.footer-links-col {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.footer-section-title {
  font-size: 0.75rem;
  color: var(--primary);
  font-weight: 700;
  letter-spacing: 0.1em;
}
.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.footer-links a {
  color: var(--on-surface-variant);
  text-decoration: none;
  font-size: 0.85rem;
  transition: var(--transition-smooth);
}
.footer-links a:hover {
  color: var(--primary);
}
.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.03);
  padding: 2rem 0;
}
.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}

.admin-link-glow {
  color: var(--primary) !important;
  text-shadow: 0 0 10px rgba(0, 229, 255, 0.4);
}

/* Smart Trigger Popup Styling */
.spopup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(10px);
  padding: 1.5rem;
}
.spopup-card {
  max-width: 480px;
  width: 100%;
  position: relative;
  border: 1px solid rgba(0, 229, 255, 0.25);
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 229, 255, 0.1);
  background: linear-gradient(135deg, rgba(28, 27, 29, 0.95) 0%, rgba(14, 14, 16, 0.98) 100%);
  padding: 3rem 2rem;
  border-radius: 1.5rem;
}
.spopup-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  color: var(--on-surface-variant);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--outline-variant);
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.spopup-close:hover {
  background: rgba(255, 107, 107, 0.1);
  border-color: #ff6b6b;
  color: #ff6b6b;
}
.spopup-badge {
  background: rgba(0, 229, 255, 0.15);
  color: var(--primary);
  border: 1px solid rgba(0, 229, 255, 0.3);
  display: inline-block;
  padding: 0.3rem 0.75rem;
  font-size: 0.7rem;
  font-weight: 800;
  border-radius: 4px;
}
.spopup-desc {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
}
.coupon-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(0, 229, 255, 0.03);
  border: 2px dashed rgba(0, 229, 255, 0.3);
  border-radius: 0.5rem;
  padding: 0.75rem 1.25rem;
}
.coupon-code {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
}
.btn-copy {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--primary);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* Seasonal Visual Asset Overlays */
body.theme-ramadhan {
  background-image: 
    radial-gradient(at 0% 0%, rgba(251, 191, 36, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.08) 0px, transparent 50%) !important;
}
body.theme-ramadhan::before {
  content: '🌙';
  position: fixed;
  top: 90px;
  right: 20px;
  font-size: 2rem;
  opacity: 0.15;
  pointer-events: none;
  z-index: 1000;
}
body.theme-harbolnas {
  background-image: 
    radial-gradient(at 0% 0%, rgba(239, 68, 68, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(245, 158, 11, 0.08) 0px, transparent 50%) !important;
}
body.theme-harbolnas::before {
  content: '⚡';
  position: fixed;
  top: 90px;
  right: 20px;
  font-size: 2rem;
  opacity: 0.2;
  pointer-events: none;
  z-index: 1000;
}
body.theme-akhir-tahun, body.theme-newyear {
  background-image: 
    radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(255, 255, 255, 0.05) 0px, transparent 50%) !important;
}
body.theme-akhir-tahun::before {
  content: '❄️';
  position: fixed;
  top: 90px;
  right: 20px;
  font-size: 2rem;
  opacity: 0.15;
  pointer-events: none;
  z-index: 1000;
}
</style>
