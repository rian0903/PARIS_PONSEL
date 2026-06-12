<template>
  <div id="app" :data-theme="currentTheme">
    <!-- ===== TOP HEADER BAR (desktop only) ===== -->
    <div class="top-header hide-mobile">
      <div class="container top-header-inner">
        <div class="top-header-left">
          <span class="material-symbols-outlined" style="font-size:14px">location_on</span>
          <span>Jl. T.Panglima Polem No.10 Peunayong, Banda Aceh · <strong>Buka 09.30–21.30</strong></span>
          <span class="top-separator">|</span>
          <span>Gratis Ongkir min. Rp 200.000</span>
        </div>
        <div class="top-header-right">
          <router-link v-if="!user" to="/login" class="top-link">Masuk</router-link>
          <router-link v-if="!user" to="/login" class="top-link">Daftar</router-link>
          <router-link v-if="user" to="/my-orders" class="top-link">Pesanan Saya</router-link>
          <router-link v-if="user && user.role === 'admin'" to="/admin" class="top-link admin-link">
            <span class="material-symbols-outlined" style="font-size:13px">admin_panel_settings</span>
            Admin
          </router-link>
          <span v-if="user" class="top-link user-hello">
            Halo, {{ truncateEmail(user.email) }}!
          </span>
          <button v-if="user" @click="logout" class="top-link top-logout">Keluar</button>
        </div>
      </div>
    </div>

    <!-- ===== MAIN NAVBAR ===== -->
    <header class="main-navbar" :class="{ 'scrolled': isScrolled }">
      <div class="container navbar-inner">
        <!-- Logo -->
        <a href="#" @click.prevent="goToHome" class="nav-logo" id="nav-logo">
          <span class="logo-icon material-symbols-outlined">phone_android</span>
          <span class="logo-text">PARIS<span class="logo-accent">PONSEL</span></span>
        </a>

        <!-- Search Bar (center) -->
        <div class="navbar-search" id="navbar-search">
          <span class="material-symbols-outlined search-icon-nav">search</span>
          <input
            type="text"
            v-model="navSearchQuery"
            placeholder="Cari smartphone, laptop, aksesoris..."
            class="navbar-search-input"
            @keyup.enter="handleNavSearch"
            @focus="searchFocused = true"
            @blur="searchFocused = false"
            id="main-search-input"
            autocomplete="off"
          />
          <button v-if="navSearchQuery" @click="navSearchQuery = ''" class="search-clear-btn">
            <span class="material-symbols-outlined" style="font-size:16px">close</span>
          </button>
          <button class="search-submit-btn" @click="handleNavSearch">Cari</button>
        </div>

        <!-- Right Icons -->
        <div class="navbar-icons">
          <!-- Theme Toggle -->
          <button v-if="showThemeSwitcher" class="theme-toggle-btn" @click="toggleTheme" :title="isDark ? 'Switch ke Bright Mode' : 'Switch ke Dark Mode'" id="theme-toggle-btn">
            <div class="theme-toggle-track" :class="{ 'dark-active': isDark }">
              <div class="theme-toggle-thumb">
                <span class="material-symbols-outlined theme-icon">{{ isDark ? 'dark_mode' : 'light_mode' }}</span>
              </div>
            </div>
          </button>

          <!-- Wishlist (desktop) -->
          <button class="nav-icon-btn hide-mobile" aria-label="Wishlist" id="wishlist-btn">
            <span class="material-symbols-outlined">favorite_border</span>
          </button>

          <!-- Cart -->
          <router-link to="/cart" class="nav-icon-btn cart-btn" aria-label="Keranjang" id="cart-btn">
            <span class="material-symbols-outlined">shopping_cart</span>
            <span v-if="cartCount > 0" class="cart-badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
          </router-link>

          <!-- Profile / Login -->
          <div v-if="user" class="user-dropdown-wrap" @mouseenter="showUserDropdown = true" @mouseleave="showUserDropdown = false">
            <button class="nav-icon-btn user-btn" id="user-btn">
              <span class="material-symbols-outlined">account_circle</span>
            </button>
            <Transition name="dropdown">
              <div v-if="showUserDropdown" class="user-dropdown">
                <div class="dropdown-header">
                  <span class="material-symbols-outlined">account_circle</span>
                  <div>
                    <div class="dropdown-name">{{ truncateEmail(user.email) }}</div>
                    <div class="dropdown-email">{{ user.email }}</div>
                  </div>
                </div>
                <div class="dropdown-divider"></div>
                <router-link to="/profile" class="dropdown-item">
                  <span class="material-symbols-outlined">manage_accounts</span> Profil Saya
                </router-link>
                <router-link to="/my-orders" class="dropdown-item">
                  <span class="material-symbols-outlined">receipt_long</span> Pesanan Saya
                </router-link>
                <router-link v-if="user.role === 'admin'" to="/admin" class="dropdown-item admin-item">
                  <span class="material-symbols-outlined">admin_panel_settings</span> Admin Panel
                </router-link>
                <div class="dropdown-divider"></div>
                <button @click="logout" class="dropdown-item logout-item">
                  <span class="material-symbols-outlined">logout</span> Keluar
                </button>
              </div>
            </Transition>
          </div>
          <router-link v-else to="/login" class="btn-login-nav" id="login-nav-btn">
            <span class="material-symbols-outlined">login</span>
            <span class="hide-mobile">Masuk</span>
          </router-link>

          <!-- Hamburger (mobile) -->
          <button class="hamburger-btn hide-desktop" @click="mobileMenuOpen = !mobileMenuOpen" :class="{ 'active': mobileMenuOpen }" id="hamburger-btn" aria-label="Menu">
            <span class="ham-bar"></span>
            <span class="ham-bar"></span>
            <span class="ham-bar"></span>
          </button>
        </div>
      </div>
    </header>

    <!-- ===== CATEGORY NAVIGATION ===== -->
    <nav class="category-nav" id="category-nav">
      <div class="container">
        <div class="category-nav-list" id="category-nav-list">
          <a v-for="cat in categoryNavItems" :key="cat.key"
            href="#"
            class="cat-nav-item"
            :class="{ 'active': activeCategoryFilter === cat.key }"
            @click.prevent="handleCategoryNav(cat.key)"
            :id="`cat-nav-${cat.key}`"
          >
            <span class="material-symbols-outlined cat-nav-icon">{{ cat.icon }}</span>
            <span>{{ cat.label }}</span>
          </a>
        </div>
      </div>
    </nav>

    <!-- ===== MOBILE DRAWER ===== -->
    <Transition name="drawer">
      <div v-if="mobileMenuOpen" class="mobile-drawer-overlay" @click.self="mobileMenuOpen = false">
        <div class="mobile-drawer">
          <div class="drawer-header">
            <span class="drawer-logo">PARIS<span class="logo-accent">PONSEL</span></span>
            <button @click="mobileMenuOpen = false" class="drawer-close-btn">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <div v-if="user" class="drawer-user-info">
            <span class="material-symbols-outlined" style="font-size:2rem;color:var(--primary)">account_circle</span>
            <div>
              <div style="font-weight:600;font-size:0.9rem;">{{ truncateEmail(user.email) }}</div>
              <div style="font-size:0.75rem;color:var(--on-surface-variant)">{{ user.email }}</div>
            </div>
          </div>

          <nav class="drawer-nav">
            <a href="#" @click.prevent="goToHome(); mobileMenuOpen = false" class="drawer-nav-item">
              <span class="material-symbols-outlined">home</span> Beranda
            </a>
            <a href="#" @click.prevent="goToCatalog(); mobileMenuOpen = false" class="drawer-nav-item">
              <span class="material-symbols-outlined">grid_view</span> Katalog
            </a>
            <router-link v-if="user" to="/my-orders" @click="mobileMenuOpen = false" class="drawer-nav-item">
              <span class="material-symbols-outlined">receipt_long</span> Pesanan Saya
            </router-link>
            <router-link v-if="user" to="/profile" @click="mobileMenuOpen = false" class="drawer-nav-item">
              <span class="material-symbols-outlined">manage_accounts</span> Profil
            </router-link>
            <router-link v-if="user && user.role === 'admin'" to="/admin" @click="mobileMenuOpen = false" class="drawer-nav-item admin-drawer-item">
              <span class="material-symbols-outlined">admin_panel_settings</span> Admin Panel
            </router-link>
          </nav>

          <div class="drawer-categories">
            <div class="drawer-section-title">Kategori</div>
            <div class="drawer-cat-grid">
              <a v-for="cat in categoryNavItems" :key="cat.key"
                href="#"
                class="drawer-cat-item"
                @click.prevent="handleCategoryNav(cat.key); mobileMenuOpen = false"
              >
                <span class="material-symbols-outlined" style="font-size:1.5rem;color:var(--primary)">{{ cat.icon }}</span>
                <span>{{ cat.label }}</span>
              </a>
            </div>
          </div>

          <div class="drawer-footer">
            <!-- Theme Toggle in Drawer -->
            <div v-if="showThemeSwitcher" class="drawer-theme-toggle">
              <span style="font-size:0.85rem;font-weight:600;">Tema</span>
              <button class="theme-toggle-btn" @click="toggleTheme">
                <div class="theme-toggle-track" :class="{ 'dark-active': isDark }">
                  <div class="theme-toggle-thumb">
                    <span class="material-symbols-outlined theme-icon">{{ isDark ? 'dark_mode' : 'light_mode' }}</span>
                  </div>
                </div>
              </button>
            </div>
            <router-link v-if="!user" to="/login" @click="mobileMenuOpen = false" class="btn-primary w-100" style="justify-content:center;margin-top:1rem;">
              Masuk / Daftar
            </router-link>
            <button v-if="user" @click="logout(); mobileMenuOpen = false" class="btn-outline w-100" style="margin-top:1rem;">
              <span class="material-symbols-outlined">logout</span> Keluar
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ===== MAIN CONTENT ===== -->
    <main class="main-content">
      <router-view></router-view>
    </main>

    <!-- ===== FOOTER ===== -->
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <!-- Col 1: Tentang -->
          <div class="footer-col">
            <div class="footer-brand">
              <span class="material-symbols-outlined" style="font-size:1.5rem;color:var(--primary)">phone_android</span>
              <span class="footer-brand-name">PARIS<span style="color:var(--primary)">PONSEL</span></span>
            </div>
            <p class="footer-desc">
              {{ footerData.aboutText }}
            </p>
            <div class="footer-social">
              <a v-if="footerData.instagram" :href="footerData.instagram" target="_blank" class="social-btn" aria-label="Instagram">
                <span class="material-symbols-outlined">photo_camera</span>
              </a>
              <a v-if="footerData.whatsapp" :href="footerData.whatsapp" target="_blank" class="social-btn" aria-label="WhatsApp">
                <span class="material-symbols-outlined">chat</span>
              </a>
              <a v-if="footerData.facebook" :href="footerData.facebook" target="_blank" class="social-btn" aria-label="Facebook">
                <span class="material-symbols-outlined">group</span>
              </a>
              <a v-if="footerData.twitter" :href="footerData.twitter" target="_blank" class="social-btn" aria-label="Twitter">
                <span class="material-symbols-outlined">share</span>
              </a>
            </div>
          </div>

          <!-- Col 2: Bantuan -->
          <div class="footer-col">
            <h3 class="footer-col-title">Bantuan</h3>
            <ul class="footer-links">
              <li><router-link to="/shipping-info">Info Pengiriman</router-link></li>
              <li><router-link to="/privacy-policy">Kebijakan Privasi</router-link></li>
              <li><router-link to="/terms-of-service">Syarat & Ketentuan</router-link></li>
              <li><router-link to="/contact-us">Hubungi Kami</router-link></li>
            </ul>
          </div>

          <!-- Col 3: Kategori -->
          <div class="footer-col">
            <h3 class="footer-col-title">Kategori</h3>
            <ul class="footer-links">
              <li><a href="#" @click.prevent="handleCategoryNav('phones')">Smartphone</a></li>
              <li><a href="#" @click.prevent="handleCategoryNav('tablet')">Tablet</a></li>
              <li><a href="#" @click.prevent="handleCategoryNav('laptop')">Laptop</a></li>
              <li><a href="#" @click.prevent="handleCategoryNav('accessories')">Aksesoris</a></li>
              <li><a href="#" @click.prevent="handleCategoryNav('console')">Gaming</a></li>
            </ul>
          </div>

          <!-- Col 4: Customer Service -->
          <div class="footer-col">
            <h3 class="footer-col-title">Customer Service</h3>
            <ul class="footer-links footer-contact">
              <li>
                <span class="material-symbols-outlined" style="font-size:16px">support_agent</span>
                <span>WhatsApp: <a href="https://wa.me/6282272002493" target="_blank" style="color:var(--footer-text);text-decoration:none;">0822-7200-2493</a></span>
              </li>
              <li>
                <span class="material-symbols-outlined" style="font-size:16px">schedule</span>
                <span>Buka: 09.30–21.30</span>
              </li>
              <li>
                <span class="material-symbols-outlined" style="font-size:16px">mail</span>
                <span>ponselparis701@gmail.com</span>
              </li>
              <li>
                <span class="material-symbols-outlined" style="font-size:16px">location_on</span>
                <span style="font-size: 11px; line-height: 1.4;">PARIS Cellular, Jl. T.Panglima Polem No.10 Peunayong, Banda Aceh</span>
              </li>
            </ul>
          </div>
        </div>
        <!-- Store Map Section -->
        <div class="footer-map-section" style="margin-top: 2.5rem; margin-bottom: 1rem;">
          <h3 class="footer-col-title" style="margin-bottom: 1rem;">Lokasi Toko Kami</h3>
          <MapComponent />
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <span class="copyright">© {{ new Date().getFullYear() }} Paris Ponsel. All rights reserved.</span>
          <div class="payment-icons">
            <span class="pay-badge">BCA</span>
            <span class="pay-badge">Mandiri</span>
            <span class="pay-badge">GoPay</span>
            <span class="pay-badge">OVO</span>
            <span class="pay-badge">QRIS</span>
          </div>
        </div>
      </div>
    </footer>

    <!-- ===== MOBILE BOTTOM NAVIGATION ===== -->
    <nav class="mobile-bottom-nav hide-desktop" id="mobile-bottom-nav">
      <a href="#" @click.prevent="goToHome" class="bottom-nav-item" :class="{ 'active': $route.path === '/' }">
        <span class="material-symbols-outlined">home</span>
        <span>Beranda</span>
      </a>
      <a href="#" @click.prevent="openCategories" class="bottom-nav-item">
        <span class="material-symbols-outlined">grid_view</span>
        <span>Kategori</span>
      </a>
      <a href="#" @click.prevent="scrollToProducts" class="bottom-nav-item">
        <span class="material-symbols-outlined">favorite_border</span>
        <span>Wishlist</span>
      </a>
      <router-link to="/cart" class="bottom-nav-item" :class="{ 'active': $route.path === '/cart' }">
        <span class="material-symbols-outlined">shopping_cart</span>
        <span v-if="cartCount > 0" class="cart-badge-bottom">{{ cartCount }}</span>
        <span>Keranjang</span>
      </router-link>
      <router-link :to="user ? '/profile' : '/login'" class="bottom-nav-item" :class="{ 'active': $route.path === '/profile' }">
        <span class="material-symbols-outlined">account_circle</span>
        <span>Profil</span>
      </router-link>
    </nav>

    <!-- ===== COUPON POPUP ===== -->
    <Transition name="fade">
      <div v-if="showCouponPopup && promoPopupData.show" class="popup-overlay" @click.self="showCouponPopup = false">
        <div class="popup-card animate-fade-in">
          <button class="popup-close-btn" @click="showCouponPopup = false">
            <span class="material-symbols-outlined">close</span>
          </button>
          <div class="popup-badge" v-if="promoPopupData.badgeText">{{ promoPopupData.badgeText }}</div>
          <h2 class="popup-title" v-if="promoPopupData.title">{{ promoPopupData.title }}</h2>
          <p class="popup-desc" v-if="promoPopupData.desc">{{ promoPopupData.desc }}</p>
          <div class="coupon-box" v-if="promoPopupData.couponCode">
            <span class="coupon-code">{{ promoPopupData.couponCode }}</span>
            <button class="coupon-copy-btn" @click="copyCoupon">
              <span class="material-symbols-outlined">{{ copied ? 'check' : 'content_copy' }}</span>
              {{ copied ? 'Tersalin!' : 'Salin' }}
            </button>
          </div>
          <button class="btn-primary w-100" style="justify-content:center;margin-top:1.5rem;" @click="showCouponPopup = false">
            Klaim Sekarang
          </button>
        </div>
      </div>
    </Transition>

    <!-- ===== TOAST NOTIFICATION ===== -->
    <Transition name="toast">
      <div v-if="globalToast.show" class="global-toast" :class="globalToast.type">
        <span class="material-symbols-outlined">{{ globalToast.type === 'success' ? 'check_circle' : 'info' }}</span>
        <span>{{ globalToast.message }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, provide } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from './composables/useAuth'
import { useCart } from './composables/useCart'
import { useTheme } from './composables/useTheme'
import MapComponent from './components/ui/MapComponent.vue'

const router = useRouter()
const route = useRoute()
const { user, logout } = useAuth()
const { cartCount, cartItems } = useCart()
const { currentTheme, isDark, toggleTheme } = useTheme()

// Navigation state
const isScrolled = ref(false)
const mobileMenuOpen = ref(false)
const showUserDropdown = ref(false)
const navSearchQuery = ref('')
const searchFocused = ref(false)
const activeCategoryFilter = ref('all')

// Popup state
const showCouponPopup = ref(false)
const copied = ref(false)

// Toast state
const globalToast = ref({ show: false, message: '', type: 'success' })

const showThemeSwitcher = ref(true)
const footerData = ref({
  aboutText: 'Marketplace elektronik terpercaya dengan deretan smartphone, laptop, tablet dan aksesoris premium pilihan. Original & bergaransi resmi.',
  facebook: '',
  instagram: '',
  twitter: '',
  whatsapp: ''
})

const promoPopupData = ref({
  show: true,
  badgeText: '💥 PENAWARAN EKSKLUSIF',
  title: 'Spesial Untukmu Hari Ini!',
  desc: 'Dapatkan gratis ongkos kirim ke seluruh Indonesia dengan kode kupon:',
  couponCode: 'ONGKIRGRATIS'
})

const getWhatsappDisplay = (link) => {
  if (!link) return '0812-3456-7890'
  const match = link.match(/wa\.me\/([0-9]+)/)
  if (match) {
    const num = match[1]
    if (num.startsWith('62')) {
      return '0' + num.substring(2)
    }
    return num
  }
  return link
}

const rawCategoriesMap = {
  all: { label: 'Semua', icon: 'apps' },
  phones: { label: 'Smartphone', icon: 'smartphone' },
  tablet: { label: 'Tablet', icon: 'tablet' },
  laptop: { label: 'Laptop', icon: 'laptop' },
  smartwatch: { label: 'Smartwatch', icon: 'watch' },
  audio: { label: 'Audio', icon: 'headphones' },
  console: { label: 'Gaming', icon: 'sports_esports' },
  accessories: { label: 'Aksesoris', icon: 'cable' },
  smarthome: { label: 'Smart Home', icon: 'home_iot_device' }
}

// Category navigation items
const categoryNavItems = ref([
  { key: 'all', label: 'Semua', icon: 'apps' },
  { key: 'phones', label: 'Smartphone', icon: 'smartphone' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'laptop', label: 'Laptop', icon: 'laptop' },
  { key: 'smartwatch', label: 'Smartwatch', icon: 'watch' },
  { key: 'audio', label: 'Audio', icon: 'headphones' },
  { key: 'console', label: 'Gaming', icon: 'sports_esports' },
  { key: 'accessories', label: 'Aksesoris', icon: 'cable' },
  { key: 'smarthome', label: 'Smart Home', icon: 'home_iot_device' },
])

// Provide category filter to child components
provide('activeCategoryFilter', activeCategoryFilter)
provide('showGlobalToast', (msg, type = 'success') => {
  globalToast.value = { show: true, message: msg, type }
  setTimeout(() => { globalToast.value.show = false }, 3000)
})

// Scroll handling
const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

// Theme fetch & apply from backend
const fetchTheme = async () => {
  try {
    const res = await fetch('/api/theme')
    if (res.ok) {
      const theme = await res.json()
      
      if (theme.showThemeSwitcher !== undefined) {
        showThemeSwitcher.value = theme.showThemeSwitcher
      }

      // Default theme if no localStorage exists
      const hasLocalTheme = localStorage.getItem('paris_ponsel_theme') !== null
      if (!hasLocalTheme && theme.defaultTheme) {
        currentTheme.value = theme.defaultTheme
      }

      if (theme.primaryColor) {
        document.documentElement.style.setProperty('--primary', theme.primaryColor)
      }
      if (theme.secondaryColor) {
        document.documentElement.style.setProperty('--secondary', theme.secondaryColor)
      }

      // Dynamic category navigation
      if (theme.categoryNavigation && Array.isArray(theme.categoryNavigation)) {
        const navKeys = theme.categoryNavigation
        categoryNavItems.value = [
          { key: 'all', ...rawCategoriesMap.all },
          ...navKeys.map(key => ({ key, ...rawCategoriesMap[key] })).filter(item => item.label)
        ]
      }

      // Footer
      if (theme.footer) {
        footerData.value = { ...footerData.value, ...theme.footer }
      }

      // Promo Popup
      if (theme.promoPopup) {
        promoPopupData.value = { ...promoPopupData.value, ...theme.promoPopup }
      }

      // Set season body class
      const body = document.body
      body.className = body.className.replace(/\btheme-\S+/g, '')
      if (theme.seasonTheme && theme.seasonTheme !== 'default') {
        body.classList.add(`theme-${theme.seasonTheme}`)
      }
    }
  } catch (err) {
    console.error('Failed to load theme:', err)
  }
}

// Cart Analytics
const syncCartAnalytics = async (newItems) => {
  try {
    const res = await fetch('/api/analytics/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cartActivityId: localStorage.getItem('paris_ponsel_cart_activity_id') || null,
        userEmail: user.value ? user.value.email : null,
        items: newItems.map(item => ({
          productId: item.productId,
          variantId: item.variantId || null,
          quantity: item.qty,
          price: item.price
        }))
      })
    })
    if (res.ok) {
      const data = await res.json()
      if (data && data.id) {
        localStorage.setItem('paris_ponsel_cart_activity_id', data.id)
      }
    }
  } catch (err) { /* non-critical */ }
}

watch(cartItems, (newItems) => { syncCartAnalytics(newItems) }, { deep: true })
watch(user, (val) => {
  if (val && cartItems.value.length > 0) syncCartAnalytics(cartItems.value)
})

// Navigation
const goToHome = () => {
  if (route.path === '/') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } else {
    router.push('/')
  }
}

const goToCatalog = () => {
  if (route.path === '/') {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
  } else {
    router.push('/').then(() => {
      setTimeout(() => {
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 200)
    })
  }
}

const scrollToProducts = () => goToCatalog()

const openCategories = () => {
  goToCatalog()
}

const handleCategoryNav = (key) => {
  activeCategoryFilter.value = key
  if (route.path !== '/') {
    router.push('/').then(() => {
      setTimeout(() => {
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 200)
    })
  } else {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
  }
}

const handleNavSearch = () => {
  if (navSearchQuery.value.trim()) {
    goToCatalog()
    // Pass query to home view via URL or event
    setTimeout(() => {
      const searchInput = document.querySelector('.search-input')
      if (searchInput) {
        searchInput.value = navSearchQuery.value
        searchInput.dispatchEvent(new Event('input'))
        searchInput.focus()
      }
    }, 300)
  }
}

// Coupon Popup
const copyCoupon = () => {
  navigator.clipboard.writeText(promoPopupData.value.couponCode || 'ONGKIRGRATIS')
  copied.value = true
  setTimeout(() => { copied.value = false }, 2500)
}

// Smart Trigger Popup
let inactivityTimer = null

const triggerPopup = () => {
  if (!promoPopupData.value.show) return
  if (sessionStorage.getItem('coupon_popup_shown')) return
  showCouponPopup.value = true
  sessionStorage.setItem('coupon_popup_shown', 'true')
  clearTimeout(inactivityTimer)
  document.removeEventListener('mouseleave', handleExitIntent)
}

const handleExitIntent = (e) => {
  if (e.clientY < 50) triggerPopup()
}

const resetInactivityTimer = () => {
  clearTimeout(inactivityTimer)
  if (!sessionStorage.getItem('coupon_popup_shown')) {
    inactivityTimer = setTimeout(triggerPopup, 20000)
  }
}

const truncateEmail = (email) => {
  if (!email) return ''
  const [local, domain] = email.split('@')
  if (local.length > 8) return local.substring(0, 8) + '…'
  return local
}

onMounted(() => {
  fetchTheme()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('mousemove', resetInactivityTimer, { passive: true })
  window.addEventListener('keypress', resetInactivityTimer, { passive: true })
  document.addEventListener('mouseleave', handleExitIntent)
  resetInactivityTimer()
})

onUnmounted(() => {
  clearTimeout(inactivityTimer)
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('mousemove', resetInactivityTimer)
  window.removeEventListener('keypress', resetInactivityTimer)
  document.removeEventListener('mouseleave', handleExitIntent)
})
</script>

<style>
/* ===================================================
   TOP HEADER
   =================================================== */
.top-header {
  background: var(--navbar-top-bg);
  color: var(--navbar-top-text);
  font-size: 0.75rem;
  height: 40px;
  display: flex;
  align-items: center;
  z-index: 200;
  position: relative;
}
.top-header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
.top-header-left, .top-header-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.top-header-left {
  color: rgba(255,255,255,0.7);
  gap: 0.5rem;
}
.top-separator {
  color: rgba(255,255,255,0.2);
  margin: 0 0.25rem;
}
.top-link {
  color: rgba(255,255,255,0.75);
  text-decoration: none;
  font-size: 0.75rem;
  transition: color 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.top-link:hover { color: #fff; }
.admin-link { color: #60a5fa !important; }
.user-hello { color: rgba(255,255,255,0.9); font-weight: 500; }
.top-logout {
  background: none;
  border: none;
  color: rgba(255,255,255,0.6);
  font-size: 0.75rem;
  cursor: pointer;
  transition: color 0.2s ease;
  font-family: 'Poppins', sans-serif;
}
.top-logout:hover { color: #fca5a5; }

/* ===================================================
   MAIN NAVBAR
   =================================================== */
.main-navbar {
  position: sticky;
  top: 0;
  z-index: 150;
  background: var(--navbar-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: var(--navbar-shadow);
  transition: box-shadow 0.3s ease, background 0.3s ease;
  height: 72px;
  display: flex;
  align-items: center;
}
.main-navbar.scrolled {
  box-shadow: 0 4px 24px rgba(0,0,0,0.12);
}
.navbar-inner {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  width: 100%;
}

/* Logo */
.nav-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  flex-shrink: 0;
}
.logo-icon {
  font-size: 1.75rem;
  color: var(--primary);
}
.logo-text {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--on-surface);
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.logo-accent {
  color: var(--primary);
}

/* Search Bar */
.navbar-search {
  flex: 1;
  display: flex;
  align-items: center;
  background: var(--search-bg);
  border: 1.5px solid var(--search-border);
  border-radius: 50px;
  padding: 0 0.5rem 0 1rem;
  height: 46px;
  max-width: 600px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  gap: 0.5rem;
}
.navbar-search:focus-within {
  border-color: var(--search-focus-border);
  box-shadow: 0 0 0 3px var(--primary-light);
}
.search-icon-nav {
  color: var(--on-surface-variant);
  font-size: 1.25rem;
  flex-shrink: 0;
}
.navbar-search-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-family: 'Poppins', sans-serif;
  font-size: 0.875rem;
  color: var(--on-surface);
  min-width: 0;
}
.navbar-search-input::placeholder { color: var(--on-surface-muted); }
.search-clear-btn {
  background: none;
  border: none;
  color: var(--on-surface-variant);
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 0.25rem;
}
.search-submit-btn {
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 50px;
  padding: 0 1.25rem;
  height: 34px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}
.search-submit-btn:hover { opacity: 0.88; }

/* Navbar Icons */
.navbar-icons {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.nav-icon-btn {
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--on-surface);
  cursor: pointer;
  transition: var(--transition-smooth);
  text-decoration: none;
  flex-shrink: 0;
}
.nav-icon-btn:hover {
  background: var(--surface-container);
  color: var(--primary);
}
.nav-icon-btn .material-symbols-outlined { font-size: 1.5rem; }

/* Cart Badge */
.cart-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background: var(--secondary);
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
  animation: pop 0.3s ease;
  border: 2px solid var(--navbar-bg);
}

/* Theme Toggle */
.theme-toggle-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
}
.theme-toggle-track {
  width: 52px;
  height: 28px;
  border-radius: 14px;
  background: #E5E7EB;
  position: relative;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  padding: 3px;
}
.theme-toggle-track.dark-active {
  background: #1e40af;
}
.theme-toggle-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.2);
  transition: transform 0.3s cubic-bezier(0.4,0,0.2,1), background 0.3s ease;
  position: absolute;
  left: 3px;
}
.dark-active .theme-toggle-thumb {
  transform: translateX(24px);
  background: #1e3a5f;
}
.theme-icon {
  font-size: 14px !important;
  color: #f59e0b;
}
.dark-active .theme-icon {
  color: #60a5fa;
}

/* Login Button */
.btn-login-nav {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0 1rem;
  height: 38px;
  background: var(--primary);
  color: #fff;
  border-radius: 10px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.2s ease;
  flex-shrink: 0;
}
.btn-login-nav:hover { opacity: 0.88; }
.btn-login-nav .material-symbols-outlined { font-size: 1.1rem; }

/* User Dropdown */
.user-dropdown-wrap { position: relative; }
.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: 16px;
  min-width: 220px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  overflow: hidden;
  z-index: 200;
}
.dropdown-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--surface-container);
}
.dropdown-header .material-symbols-outlined { font-size: 2rem; color: var(--primary); }
.dropdown-name { font-weight: 600; font-size: 0.875rem; }
.dropdown-email { font-size: 0.72rem; color: var(--on-surface-variant); margin-top: 0.1rem; }
.dropdown-divider { height: 1px; background: var(--outline-variant); }
.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--on-surface);
  text-decoration: none;
  font-size: 0.85rem;
  transition: background 0.15s ease;
  width: 100%;
  text-align: left;
  font-family: 'Poppins', sans-serif;
  border: none;
  background: none;
  cursor: pointer;
}
.dropdown-item:hover { background: var(--surface-container); color: var(--primary); }
.admin-item { color: var(--primary); font-weight: 600; }
.logout-item:hover { color: var(--secondary); background: var(--secondary-light); }
.dropdown-enter-active, .dropdown-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-8px); }

/* Hamburger */
.hamburger-btn {
  width: 42px; height: 42px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 5px; background: none; border: none; cursor: pointer; padding: 8px; border-radius: 8px;
  transition: background 0.2s ease;
}
.hamburger-btn:hover { background: var(--surface-container); }
.ham-bar {
  width: 20px; height: 2px;
  background: var(--on-surface);
  border-radius: 2px;
  transition: all 0.3s ease;
}
.hamburger-btn.active .ham-bar:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger-btn.active .ham-bar:nth-child(2) { opacity: 0; transform: scaleX(0); }
.hamburger-btn.active .ham-bar:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ===================================================
   CATEGORY NAVIGATION
   =================================================== */
.category-nav {
  background: var(--category-nav-bg);
  border-bottom: 1px solid var(--outline-variant);
  position: sticky;
  top: 72px;
  z-index: 140;
  height: 48px;
  display: flex;
  align-items: center;
}
.category-nav .container { overflow: hidden; }
.category-nav-list {
  display: flex;
  gap: 0;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  padding: 0 0 4px;
}
.category-nav-list::-webkit-scrollbar { display: none; }
.cat-nav-item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 1rem;
  height: 44px;
  white-space: nowrap;
  text-decoration: none;
  color: var(--on-surface-variant);
  font-size: 0.8rem;
  font-weight: 500;
  transition: var(--transition-smooth);
  border-bottom: 2px solid transparent;
  flex-shrink: 0;
}
.cat-nav-item:hover {
  color: var(--primary);
  background: var(--primary-light);
}
.cat-nav-item.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: 600;
}
.cat-nav-icon { font-size: 1rem !important; }

/* ===================================================
   MOBILE DRAWER
   =================================================== */
.mobile-drawer-overlay {
  position: fixed;
  inset: 0;
  background: var(--overlay-bg);
  z-index: 500;
  backdrop-filter: blur(4px);
}
.mobile-drawer {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(320px, 85vw);
  background: var(--surface);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 24px rgba(0,0,0,0.15);
}
.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.25rem;
  border-bottom: 1px solid var(--outline-variant);
}
.drawer-logo {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--on-surface);
}
.drawer-close-btn {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: var(--surface-container);
  border: none;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--on-surface); transition: background 0.2s ease;
}
.drawer-close-btn:hover { background: var(--surface-container-high); }
.drawer-user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  background: var(--surface-container);
  border-bottom: 1px solid var(--outline-variant);
}
.drawer-nav {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--outline-variant);
}
.drawer-nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.25rem;
  color: var(--on-surface);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background 0.15s ease;
}
.drawer-nav-item:hover, .drawer-nav-item.active { background: var(--surface-container); color: var(--primary); }
.admin-drawer-item { color: var(--primary); font-weight: 600; }
.drawer-categories {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--outline-variant);
  flex: 1;
}
.drawer-section-title {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--on-surface-variant);
  margin-bottom: 0.75rem;
}
.drawer-cat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}
.drawer-cat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.75rem 0.5rem;
  background: var(--surface-container);
  border-radius: 12px;
  text-decoration: none;
  color: var(--on-surface);
  font-size: 0.7rem;
  font-weight: 500;
  text-align: center;
  transition: var(--transition-smooth);
}
.drawer-cat-item:hover { background: var(--primary-light); color: var(--primary); }
.drawer-footer {
  padding: 1.25rem;
  border-top: 1px solid var(--outline-variant);
}
.drawer-theme-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

/* Drawer animation */
.drawer-enter-active, .drawer-leave-active { transition: opacity 0.25s ease; }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-active .mobile-drawer, .drawer-leave-active .mobile-drawer { transition: transform 0.3s cubic-bezier(0.4,0,0.2,1); }
.drawer-enter-from .mobile-drawer { transform: translateX(-100%); }
.drawer-leave-to .mobile-drawer { transform: translateX(-100%); }

/* ===================================================
   MAIN CONTENT
   =================================================== */
.main-content {
  min-height: calc(100vh - 72px - 40px);
  padding-bottom: 5rem; /* Space for mobile bottom nav */
}
@media (min-width: 768px) {
  .main-content { padding-bottom: 0; }
}

/* ===================================================
   SITE FOOTER
   =================================================== */
.site-footer {
  background: var(--footer-bg);
  padding: 4rem 0 0;
  margin-top: 4rem;
}
.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
  padding-bottom: 3rem;
}
@media (min-width: 640px) {
  .footer-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1024px) {
  .footer-grid { grid-template-columns: 2fr 1fr 1fr 1.5fr; }
}
.footer-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.footer-brand-name {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--footer-heading);
}
.footer-desc {
  font-size: 0.85rem;
  color: var(--footer-text);
  line-height: 1.7;
  margin-bottom: 1.5rem;
  max-width: 300px;
}
.footer-social {
  display: flex;
  gap: 0.75rem;
}
.social-btn {
  width: 38px; height: 38px;
  border-radius: 10px;
  background: rgba(255,255,255,0.08);
  display: flex; align-items: center; justify-content: center;
  color: var(--footer-text);
  text-decoration: none;
  transition: var(--transition-smooth);
}
.social-btn:hover {
  background: var(--primary);
  color: #fff;
  transform: translateY(-2px);
}
.footer-col-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--footer-heading);
  margin-bottom: 1.25rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.footer-links a {
  color: var(--footer-text);
  text-decoration: none;
  font-size: 0.85rem;
  transition: color 0.2s ease;
}
.footer-links a:hover { color: var(--primary); }
.footer-contact li {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  color: var(--footer-text);
  font-size: 0.85rem;
}
.footer-contact .material-symbols-outlined { color: var(--primary); flex-shrink: 0; margin-top: 2px; }
.footer-bottom {
  border-top: 1px solid rgba(255,255,255,0.08);
  padding: 1.25rem 0;
}
.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.copyright { font-size: 0.78rem; color: var(--footer-text); }
.payment-icons { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.pay-badge {
  background: rgba(255,255,255,0.08);
  color: var(--footer-text);
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  border: 1px solid rgba(255,255,255,0.1);
}

/* ===================================================
   MOBILE BOTTOM NAVIGATION
   =================================================== */
.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: var(--bottom-nav-bg);
  border-top: 1px solid var(--bottom-nav-border);
  display: flex;
  align-items: center;
  z-index: 300;
  box-shadow: 0 -4px 16px rgba(0,0,0,0.08);
  padding-bottom: env(safe-area-inset-bottom, 0);
}
.bottom-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  text-decoration: none;
  color: var(--bottom-nav-text);
  font-size: 0.62rem;
  font-weight: 500;
  transition: color 0.2s ease;
  padding: 0.5rem 0;
  position: relative;
}
.bottom-nav-item.active,
.bottom-nav-item:hover {
  color: var(--bottom-nav-active);
}
.bottom-nav-item .material-symbols-outlined { font-size: 1.4rem !important; }
.cart-badge-bottom {
  position: absolute;
  top: 4px;
  left: calc(50% + 4px);
  background: var(--secondary);
  color: #fff;
  font-size: 0.55rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
}

/* ===================================================
   COUPON POPUP
   =================================================== */
.popup-overlay {
  position: fixed;
  inset: 0;
  background: var(--overlay-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(8px);
  padding: 1.5rem;
}
.popup-card {
  background: var(--surface);
  border-radius: 24px;
  padding: 2.5rem 2rem;
  max-width: 460px;
  width: 100%;
  position: relative;
  box-shadow: 0 24px 64px rgba(0,0,0,0.2);
  border: 1px solid var(--outline-variant);
  text-align: center;
}
.popup-close-btn {
  position: absolute;
  top: 1rem; right: 1rem;
  width: 32px; height: 32px;
  border-radius: 50%;
  background: var(--surface-container);
  border: none;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; color: var(--on-surface-variant);
  transition: var(--transition-smooth);
}
.popup-close-btn:hover { background: var(--surface-container-high); }
.popup-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.85rem;
  background: var(--secondary-light);
  color: var(--secondary);
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  margin-bottom: 1rem;
}
.popup-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 0.75rem;
}
.popup-desc {
  font-size: 0.875rem;
  color: var(--on-surface-variant);
  margin-bottom: 1.25rem;
  line-height: 1.6;
}
.coupon-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--primary-light);
  border: 2px dashed var(--primary);
  border-radius: 12px;
  padding: 0.875rem 1.25rem;
}
.coupon-code {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
  letter-spacing: 0.05em;
}
.coupon-copy-btn {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.85rem;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Poppins', sans-serif;
  transition: opacity 0.2s ease;
}
.coupon-copy-btn:hover { opacity: 0.88; }

/* ===================================================
   GLOBAL TOAST
   =================================================== */
.global-toast {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--on-surface);
  color: var(--surface);
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 9999;
  box-shadow: 0 4px 24px rgba(0,0,0,0.2);
  white-space: nowrap;
}
.global-toast.success .material-symbols-outlined { color: #22c55e; }
.global-toast.error .material-symbols-outlined { color: #f87171; }
@media (min-width: 768px) {
  .global-toast { bottom: 2rem; }
}

/* ===================================================
   TRANSITION ANIMATIONS
   =================================================== */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(1rem); }

@keyframes pop {
  0% { transform: scale(0); }
  70% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* ===================================================
   SEASONAL THEMES
   =================================================== */
[data-theme="dark"] body.theme-ramadhan {
  background-image:
    radial-gradient(at 0% 0%, rgba(251, 191, 36, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.08) 0px, transparent 50%) !important;
}
[data-theme="dark"] body.theme-harbolnas {
  background-image:
    radial-gradient(at 0% 0%, rgba(239, 68, 68, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(245, 158, 11, 0.08) 0px, transparent 50%) !important;
}

/* ===================================================
   RESPONSIVE ADJUSTMENTS
   =================================================== */
@media (max-width: 767px) {
  .main-navbar { height: 60px; }
  .category-nav { top: 60px; }
  .navbar-inner { gap: 0.75rem; }
  .navbar-search { display: none; }
  .logo-text { font-size: 1rem; }
  .logo-icon { font-size: 1.4rem; }
}

@media (max-width: 400px) {
  .logo-text { font-size: 0.875rem; }
}
</style>
