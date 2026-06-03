<template>
  <div class="home">
    <!-- Hero Section with Obsidian Glass styling & Quick Tracking Widget -->
    <!-- Hero Section with Obsidian Glass styling & Quick Tracking Widget -->
    <section class="hero-section">
      <div class="hero-glow-1"></div>
      <div class="hero-glow-2"></div>
      <div class="container hero-content animate-fade-in">
        <div class="hero-text-col">
          <div class="badge-new-arrival">
            <span class="badge-dot">•</span>
            <span class="badge-text-arrival">NEW ARRIVALS 2024</span>
          </div>
          <h1 class="font-headline hero-title">
            The Future of <br/>
            Mobile, <br/>
            <span class="text-gradient">Curated for You.</span>
          </h1>
          <p class="hero-desc">
            Experience unparalleled performance and elite aesthetics. Discover our handpicked selection of next-generation flagship devices designed for the modern visionary.
          </p>
          
          <div class="hero-actions-row">
            <a href="#" @click.prevent="scrollToProducts" class="btn-explore">
              EXPLORE CATALOG
              <span class="material-symbols-outlined">arrow_forward</span>
            </a>
            
            <div class="hero-quick-search">
              <span class="material-symbols-outlined search-icon">search</span>
              <input type="text" v-model="searchQuery" placeholder="Quick search..." class="quick-search-input" @focus="scrollToProducts" />
            </div>
          </div>
        </div>
        
        <div class="hero-img-col">
          <!-- Banner Slider (Dynamic Content Management) -->
          <div v-if="banners && banners.length" class="banner-slider glass-card animate-fade-in">
            <div class="slider-wrapper" :style="{ transform: `translateX(-${activeBannerIndex * 100}%)` }">
              <div v-for="b in banners" :key="b.id" class="slider-slide" @click="b.linkUrl && router.push(b.linkUrl)">
                <img :src="b.imageUrl" :alt="b.title" class="slider-img" />
                <div class="slider-overlay" v-if="b.title">
                  <h3 class="font-headline text-gradient">{{ b.title }}</h3>
                  <span class="slider-action-btn" v-if="b.linkUrl">Lihat Detail →</span>
                </div>
              </div>
            </div>
            <!-- Slider Dots -->
            <div class="slider-dots" v-if="banners.length > 1">
              <span 
                v-for="(b, idx) in banners" 
                :key="idx" 
                :class="['slider-dot', { active: activeBannerIndex === idx }]"
                @click="activeBannerIndex = idx"
              ></span>
            </div>
          </div>

          <!-- Premium Floating Phone Device Frame (Fallback) -->
          <div v-else class="device-mockup">
            <div class="device-screen">
              <div class="device-glow-bg"></div>
              <img class="device-img" src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600" alt="Abstract Tech Ecosystem">
              <div class="device-overlay">
                <div class="capsule-container">
                  <div class="capsule-btn"></div>
                  <div class="capsule-btn"></div>
                  <div class="capsule-btn"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SELECT ECOSYSTEM Section -->
    <section class="ecosystem-selector-section animate-fade-in">
      <div class="container">
        <h3 class="ecosystem-tag-label font-headline">SELECT ECOSYSTEM</h3>
        <div class="ecosystem-cards-row">
          <div v-for="eco in ecosystems" :key="eco.id"
            class="ecosystem-card glass-card"
            :class="{ active: activeBrand === eco.brand }"
            @click="toggleEcosystem(eco.brand)"
          >
            <span class="material-symbols-outlined eco-icon">{{ eco.icon }}</span>
            <span class="eco-name font-headline">{{ eco.name }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- FLASH SALE SECTION (Marketing Tools) -->
    <section v-if="activeFlashSale" class="flash-sale-section animate-fade-in">
      <div class="container">
        <div class="flash-sale-card glass-card">
          <div class="flash-info">
            <div class="flash-badge font-headline">⚡ FLASH SALE AKTIF</div>
            <h2 class="font-headline mt-2">{{ activeFlashSale.product?.name }}</h2>
            <p class="flash-desc">{{ activeFlashSale.product?.description?.substring(0, 150) }}...</p>
            <div class="flash-prices mt-3">
              <span class="flash-price font-headline">Rp {{ formatPrice(activeFlashSale.flashPrice) }}</span>
              <span class="original-price">Rp {{ formatPrice(activeFlashSale.product?.price) }}</span>
            </div>
            <button class="btn-primary mt-4" @click="addFlashSaleToCart">
              <span class="material-symbols-outlined">shopping_bag</span> BELI SEKARANG
            </button>
          </div>
          <div class="flash-timer-wrapper">
            <h4>PENAWARAN BERAKHIR DALAM</h4>
            <div class="timer-grid">
              <div class="timer-box">
                <span class="timer-num">{{ flashCountdown.hours }}</span>
                <span class="timer-label">JAM</span>
              </div>
              <div class="timer-colon">:</div>
              <div class="timer-box">
                <span class="timer-num">{{ flashCountdown.minutes }}</span>
                <span class="timer-label">MENIT</span>
              </div>
              <div class="timer-colon">:</div>
              <div class="timer-box">
                <span class="timer-num">{{ flashCountdown.seconds }}</span>
                <span class="timer-label">DETIK</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Products & Ecosystem Section -->
    <section id="products-section" class="featured-section">
      <div class="container">
        <div class="featured-header">
          <div>
            <span class="section-tag font-headline">Koleksi Terkini</span>
            <h2 class="font-headline featured-title">Ecosystem Products</h2>
            <div class="primary-dash"></div>
          </div>
          <p class="featured-desc">Setiap produk telah melalui sertifikasi 45 langkah kelayakan oleh spesialis kami.</p>
        </div>

        <!-- Ecosystem Filters -->
        <div class="filter-bar">
          <div class="search-wrap">
            <span class="material-symbols-outlined search-ico">search</span>
            <input type="text" v-model="searchQuery" placeholder="Cari produk..." class="search-input" />
          </div>
          <div class="category-tabs">
            <button v-for="cat in categoryOptions" :key="cat.key"
              :class="{ 'cat-active': activeCategory === cat.key }"
              class="cat-btn"
              @click="activeCategory = cat.key">
              {{ cat.name }}
            </button>
          </div>
        </div>

        <!-- Loading / Skeleton -->
        <div v-if="isLoading" class="product-grid">
          <div v-for="n in 4" :key="n" class="product-card skeleton-card">
            <div class="skeleton-img"></div>
            <div class="skeleton-content">
              <div class="skeleton-line wide"></div>
              <div class="skeleton-line medium"></div>
              <div class="skeleton-line narrow"></div>
            </div>
          </div>
        </div>

        <!-- Products Grid Grouped by Category & Brand -->
        <div v-else-if="groupedProducts.length" class="ecosystem-groups animate-fade-in">
          <div v-for="catGroup in groupedProducts" :key="catGroup.categoryKey" class="category-group">
            <h2 class="category-group-title font-headline text-gradient">{{ catGroup.categoryName }}</h2>
            <div class="category-divider"></div>
            
            <div v-for="brandGroup in catGroup.brands" :key="brandGroup.brandName" class="brand-group">
              <h3 class="brand-group-title font-headline">{{ brandGroup.brandName }}</h3>
              
              <div class="product-grid">
                <div v-for="product in brandGroup.products" :key="product.id" class="product-card" @click="openProductModal(product)">
                  <div class="product-badge">TERSEDIA</div>
                  <div class="product-image" v-if="product.imageUrl">
                    <img :src="product.imageUrl" :alt="product.name">
                  </div>
                  <div class="product-image" v-else-if="product.image_url">
                    <img :src="product.image_url" :alt="product.name">
                  </div>
                  <div class="product-image placeholder-img" v-else>
                    <span class="material-symbols-outlined">devices</span>
                  </div>
                  <div class="product-info">
                    <span class="product-cat">{{ categoryDisplayNames[product.category] || product.category }}</span>
                    <h3>{{ product.name }}</h3>
                    <p>{{ product.description?.substring(0,65) }}...</p>
                    <div class="price">Rp {{ formatPrice(product.price) }}</div>
                    <div class="card-actions">
                      <button class="btn-detail" @click.stop="openProductModal(product)">
                        <span class="material-symbols-outlined">info</span>
                        Detail
                      </button>
                      <button class="btn-add" @click.stop="addToCartAndNotify(product)">
                        <span class="material-symbols-outlined">add_shopping_cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty Search -->
        <div v-else class="empty-search">
          <span class="material-symbols-outlined" style="font-size:3rem; opacity:0.3; color: var(--primary);">search_off</span>
          <p>Tidak ada produk yang cocok dengan pencarian dan filter Anda.</p>
        </div>
      </div>
    </section>

    <!-- TESTIMONIALS SECTION (Social Proof) -->
    <section v-if="homeReviews && homeReviews.length" class="testimonials-section animate-fade-in">
      <div class="container">
        <div class="featured-header text-center d-flex flex-column align-items-center">
          <span class="section-tag font-headline">Testimoni</span>
          <h2 class="font-headline featured-title text-gradient">Apa Kata Pembeli Kami</h2>
          <div class="primary-dash mx-auto mb-4"></div>
        </div>

        <div class="testimonials-slider-wrapper">
          <div class="testimonial-card glass-card">
            <div class="testimonial-content">
              <span class="material-symbols-outlined quote-icon">format_quote</span>
              <p class="testimonial-comment font-headline">
                "{{ homeReviews[activeReviewIndex].comment }}"
              </p>
              <div class="testimonial-author mt-4">
                <div class="author-info">
                  <span class="author-name font-headline">{{ homeReviews[activeReviewIndex].customerName }}</span>
                  <span class="product-reviewed" v-if="homeReviews[activeReviewIndex].product">
                    Membeli: <strong>{{ homeReviews[activeReviewIndex].product.name }}</strong>
                  </span>
                </div>
                <div class="testimonial-stars">
                  <span v-for="n in homeReviews[activeReviewIndex].rating" :key="n" class="material-symbols-outlined star-icon">star</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Slider Dots -->
          <div class="slider-dots mt-4" v-if="homeReviews.length > 1">
            <span 
              v-for="(r, idx) in homeReviews" 
              :key="idx" 
              :class="['slider-dot', { active: activeReviewIndex === idx }]"
              @click="activeReviewIndex = idx"
            ></span>
          </div>
        </div>
      </div>
    </section>

    <!-- Toast Notification -->
    <Transition name="toast">
      <div v-if="toast.show" class="toast-notif">
        <span class="material-symbols-outlined">check_circle</span>
        <div>
          <strong>{{ toast.productName }}</strong> ditambahkan!
          <router-link to="/cart" class="toast-link">Lihat Keranjang →</router-link>
        </div>
      </div>
    </Transition>

    <!-- Product Detail Modal -->
    <Transition name="modal-fade">
      <div v-if="selectedProduct" class="pmodal-overlay" @click.self="closeProductModal">
        <div class="pmodal">
          <button class="pmodal-close" @click="closeProductModal">
            <span class="material-symbols-outlined">close</span>
          </button>

          <!-- Image Col -->
          <div class="pmodal-img-col">
            <img v-if="currentImageUrl" :src="currentImageUrl" :alt="selectedProduct.name" class="pmodal-img" />
            <div v-else class="pmodal-img-placeholder">
              <span class="material-symbols-outlined">phone_iphone</span>
            </div>
          </div>

          <!-- Info Col -->
          <div class="pmodal-info-col">
            <span class="pmodal-cat">{{ categoryDisplayNames[selectedProduct.category] || selectedProduct.category }}</span>
            <h2 class="pmodal-title">{{ selectedProduct.name }}</h2>
            <div class="pmodal-price">Rp {{ formatPrice(currentPrice) }}</div>
            
            <!-- Scarcity Indicator (Stok Menipis) -->
            <div v-if="currentStock <= selectedProduct.lowStockLimit" class="scarcity-warning animate-pulse">
              <span class="material-symbols-outlined">warning</span>
              <span>Hampir Habis! Sisa {{ currentStock }} unit lagi!</span>
            </div>
            <div v-else class="stock-info">
              Stok Tersedia: {{ currentStock }} unit
            </div>
            
            <div class="pmodal-divider"></div>

            <!-- Product Variants Selection -->
            <div v-if="selectedProduct.variants && selectedProduct.variants.length > 0" class="pmodal-variants-section mb-4">
              <h4 class="pmodal-section-label">Pilih Varian</h4>
              <div class="variant-chips mt-2">
                <button 
                  v-for="v in selectedProduct.variants" 
                  :key="v.id"
                  :class="['variant-chip', { active: selectedVariant && selectedVariant.id === v.id }]"
                  @click="selectVariantAction(v)"
                >
                  {{ v.name }}
                </button>
              </div>
            </div>

            <h4 class="pmodal-section-label">Deskripsi Lengkap</h4>
            <p class="pmodal-desc">{{ selectedProduct.description }}</p>

            <div class="pmodal-meta mb-4">
              <div class="meta-item">
                <span class="material-symbols-outlined">verified</span>
                <span>Original & Bergaransi Toko</span>
              </div>
              <div class="meta-item">
                <span class="material-symbols-outlined">local_shipping</span>
                <span>Kemasan Premium & Pengiriman Aman</span>
              </div>
              <div class="meta-item">
                <span class="material-symbols-outlined">support_agent</span>
                <span>Layanan Customer Support 24/7</span>
              </div>
            </div>

            <div class="pmodal-actions mb-4">
              <button class="btn-primary pmodal-buy" @click="addToCartFromModal" :disabled="currentStock === 0">
                <span class="material-symbols-outlined">add_shopping_cart</span>
                {{ currentStock === 0 ? 'Stok Habis' : 'Beli Sekarang' }}
              </button>
              <router-link to="/cart" class="btn-go-cart">Buka Keranjang</router-link>
            </div>

            <!-- Reviews Section inside Modal (Social Proof) -->
            <div class="pmodal-reviews-section border-top pt-4">
              <h4 class="pmodal-section-label mb-3">Ulasan Pembeli ({{ reviews.length }})</h4>
              
              <!-- Review List -->
              <div class="reviews-list mb-4">
                <div v-for="rev in reviews" :key="rev.id" class="review-item-mini glass-card mb-2">
                  <div class="d-flex justify-content-between align-items-center">
                    <strong class="text-primary">{{ rev.customerName }}</strong>
                    <div class="stars">
                      <span v-for="n in rev.rating" :key="n" class="material-symbols-outlined star-mini">star</span>
                    </div>
                  </div>
                  <p class="review-comment mt-1">"{{ rev.comment }}"</p>
                </div>
                <p v-if="reviews.length === 0" class="text-muted text-center py-2" style="font-size: 0.8rem;">Belum ada ulasan untuk produk ini.</p>
              </div>

              <!-- Add Review Form -->
              <h5>Tulis Ulasan</h5>
              <form @submit.prevent="submitReview" class="add-review-form mt-2">
                <div class="form-row">
                  <div class="form-group col-6">
                    <input v-model="newReviewForm.customerName" type="text" required placeholder="Nama Anda" class="form-input text-xs" />
                  </div>
                  <div class="form-group col-6">
                    <input v-model="newReviewForm.customerEmail" type="email" required placeholder="Email Anda" class="form-input text-xs" />
                  </div>
                </div>
                <div class="form-group mt-2">
                  <label class="form-label text-xs">Rating:</label>
                  <select v-model="newReviewForm.rating" class="form-input text-xs">
                    <option :value="5">⭐⭐⭐⭐⭐ 5 Bintang</option>
                    <option :value="4">⭐⭐⭐⭐ 4 Bintang</option>
                    <option :value="3">⭐⭐⭐ 3 Bintang</option>
                    <option :value="2">⭐⭐ 2 Bintang</option>
                    <option :value="1">⭐ 1 Bintang</option>
                  </select>
                </div>
                <div class="form-group mt-2">
                  <textarea v-model="newReviewForm.comment" rows="2" required placeholder="Tulis komentar Anda..." class="form-input text-xs"></textarea>
                </div>
                <button type="submit" class="btn-primary btn-sm mt-3" :disabled="submittingReview">Kirim Ulasan</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'

const router = useRouter()
const { addToCart } = useCart()

const products = ref([])
const selectedProduct = ref(null)
const isLoading = ref(true)
const isError = ref(false)
const searchQuery = ref('')
const activeCategory = ref('Semua')
const activeBrand = ref('Semua')

// Banners State
const banners = ref([])
const activeBannerIndex = ref(0)
let bannerInterval = null

// Flash Sales State
const activeFlashSale = ref(null)
const flashCountdown = ref({ hours: '00', minutes: '00', seconds: '00' })
let countdownInterval = null

// Variants State
const selectedVariant = ref(null)

// Homepage Testimonials State
const homeReviews = ref([])
const activeReviewIndex = ref(0)
let reviewInterval = null

// Reviews State
const reviews = ref([])
const newReviewForm = ref({ rating: 5, comment: '', customerName: '', customerEmail: '', imageUrl: '' })
const submittingReview = ref(false)

const currentImageUrl = computed(() => {
  if (!selectedProduct.value) return ''
  if (selectedVariant.value && selectedVariant.value.imageUrl) return selectedVariant.value.imageUrl
  return selectedProduct.value.imageUrl || selectedProduct.value.image_url || ''
})

const currentPrice = computed(() => {
  if (!selectedProduct.value) return 0
  if (selectedVariant.value && selectedVariant.value.price) return selectedVariant.value.price
  return selectedProduct.value.price
})

const currentStock = computed(() => {
  if (!selectedProduct.value) return 0
  if (selectedVariant.value) return selectedVariant.value.stock
  return selectedProduct.value.stock
})

const ecosystems = [
  { id: 'apple', name: 'Apple', brand: 'Apple', icon: 'phone_iphone' },
  { id: 'samsung', name: 'Samsung', brand: 'Samsung', icon: 'phone_android' },
  { id: 'xiaomi', name: 'Xiaomi', brand: 'Xiaomi', icon: 'devices' },
  { id: 'rog', name: 'ROG', brand: 'ROG', icon: 'sports_esports' },
  { id: 'asus', name: 'Asus', brand: 'ASUS', icon: 'laptop_mac' }
]

const toggleEcosystem = (brand) => {
  if (activeBrand.value === brand) {
    activeBrand.value = 'Semua'
  } else {
    activeBrand.value = brand
    scrollToProducts()
  }
}

const formatPrice = (val) => Number(val).toLocaleString('id-ID')
const toast = ref({ show: false, productName: '' })

const categoryOptions = [
  { key: 'Semua', name: 'Semua' },
  { key: 'phones', name: 'Handphone' },
  { key: 'tablet', name: 'Tablet' },
  { key: 'laptop', name: 'Laptop' },
  { key: 'console', name: 'Konsol Game' },
  { key: 'accessories', name: 'Aksesoris' }
]

const categoryDisplayNames = {
  'phones': 'Handphone',
  'tablet': 'Tablet',
  'laptop': 'Laptop',
  'console': 'Konsol Game',
  'accessories': 'Aksesoris',
  'other': 'Lainnya'
}

const brandOptions = computed(() => {
  let list = products.value
  if (activeCategory.value !== 'Semua') {
    list = list.filter(p => p.category === activeCategory.value)
  }
  const brands = [...new Set(list.map(p => p.brand).filter(Boolean))]
  brands.sort()
  return ['Semua', ...brands]
})

watch(activeCategory, () => {
  activeBrand.value = 'Semua'
})

const closeProductModal = () => {
  selectedProduct.value = null
  document.body.style.overflow = ''
}

const scrollToProducts = () => {
  const el = document.getElementById('products-section')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

const groupedProducts = computed(() => {
  let list = products.value

  // Apply search filter
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description?.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q))
    )
  }

  // Apply category filter
  if (activeCategory.value !== 'Semua') {
    list = list.filter(p => p.category === activeCategory.value)
  }

  // Apply brand filter
  if (activeBrand.value !== 'Semua') {
    if (activeBrand.value === 'ROG') {
      list = list.filter(p => p.brand === 'ROG' || (p.brand === 'ASUS' && p.name.toLowerCase().includes('rog')))
    } else if (activeBrand.value === 'ASUS') {
      list = list.filter(p => p.brand === 'ASUS' && !p.name.toLowerCase().includes('rog'))
    } else {
      list = list.filter(p => p.brand === activeBrand.value)
    }
  }

  // Group by category, then by brand
  const categoryMap = {}
  list.forEach(p => {
    const catKey = p.category || 'other'
    const brandKey = p.brand || 'Lainnya'

    if (!categoryMap[catKey]) {
      categoryMap[catKey] = {}
    }
    if (!categoryMap[catKey][brandKey]) {
      categoryMap[catKey][brandKey] = []
    }
    categoryMap[catKey][brandKey].push(p)
  })

  const categoryOrder = ['phones', 'tablet', 'laptop', 'console', 'accessories', 'other']
  const result = []

  categoryOrder.forEach(catKey => {
    if (categoryMap[catKey]) {
      const brandsArray = []
      Object.keys(categoryMap[catKey]).forEach(brandKey => {
        brandsArray.push({
          brandName: brandKey,
          products: categoryMap[catKey][brandKey]
        })
      })

      // Sort brands alphabetically, "Lainnya" last
      brandsArray.sort((a, b) => {
        if (a.brandName === 'Lainnya') return 1
        if (b.brandName === 'Lainnya') return -1
        return a.brandName.localeCompare(b.brandName)
      })

      result.push({
        categoryKey: catKey,
        categoryName: categoryDisplayNames[catKey] || 'Lainnya',
        brands: brandsArray
      })
    }
  })

  return result
})

const addToCartAndNotify = (product, variant = null, customPrice = null) => {
  addToCart(product, variant, customPrice)
  toast.value = { show: true, productName: variant ? `${product.name} (${variant.name})` : product.name }
  setTimeout(() => { toast.value.show = false }, 3000)
}

const fetchBanners = async () => {
  try {
    const res = await fetch('/api/banners')
    if (res.ok) banners.value = await res.json()
  } catch (err) { console.error('Failed to load banners:', err) }
}

const startBannerSlider = () => {
  if (bannerInterval) clearInterval(bannerInterval)
  if (banners.value.length > 1) {
    bannerInterval = setInterval(() => {
      activeBannerIndex.value = (activeBannerIndex.value + 1) % banners.value.length
    }, 5000)
  }
}

watch(banners, () => {
  startBannerSlider()
})

const fetchActiveFlashSale = async () => {
  try {
    const res = await fetch('/api/flash-sales')
    if (res.ok) {
      const data = await res.json()
      if (data && data.length > 0) {
        activeFlashSale.value = data[0]
        startCountdown()
      } else {
        activeFlashSale.value = null
      }
    }
  } catch (err) { console.error('Failed to load flash sale:', err) }
}

const startCountdown = () => {
  if (countdownInterval) clearInterval(countdownInterval)
  countdownInterval = setInterval(() => {
    if (!activeFlashSale.value) return
    const end = new Date(activeFlashSale.value.endTime).getTime()
    const now = new Date().getTime()
    const diff = end - now
    if (diff <= 0) {
      clearInterval(countdownInterval)
      activeFlashSale.value = null
      return
    }
    const h = Math.floor(diff / (1000 * 60 * 60))
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const s = Math.floor((diff % (1000 * 60)) / 1000)
    flashCountdown.value = {
      hours: String(h).padStart(2, '0'),
      minutes: String(m).padStart(2, '0'),
      seconds: String(s).padStart(2, '0')
    }
  }, 1000)
}

const addFlashSaleToCart = () => {
  if (!activeFlashSale.value) return
  addToCartAndNotify(activeFlashSale.value.product, null, activeFlashSale.value.flashPrice)
}

const loadReviews = async (productId) => {
  try {
    const res = await fetch(`/api/products/${productId}/reviews`)
    if (res.ok) reviews.value = await res.json()
  } catch (err) { console.error(err) }
}

const fetchHomeReviews = async () => {
  try {
    const res = await fetch('/api/reviews')
    if (res.ok) {
      homeReviews.value = await res.json()
      startReviewSlider()
    }
  } catch (err) { console.error('Failed to load homepage reviews:', err) }
}

const startReviewSlider = () => {
  if (reviewInterval) clearInterval(reviewInterval)
  if (homeReviews.value.length > 1) {
    reviewInterval = setInterval(() => {
      activeReviewIndex.value = (activeReviewIndex.value + 1) % homeReviews.value.length
    }, 6000)
  }
}

const submitReview = async () => {
  if (!selectedProduct.value) return
  submittingReview.value = true
  try {
    const res = await fetch(`/api/products/${selectedProduct.value.id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReviewForm.value)
    })
    if (res.ok) {
      alert('Ulasan Anda telah dikirim dan menunggu persetujuan admin. Terima kasih!')
      newReviewForm.value = { rating: 5, comment: '', customerName: '', customerEmail: '', imageUrl: '' }
    } else {
      alert('Gagal mengirimkan ulasan.')
    }
  } catch (e) { console.error(e) }
  submittingReview.value = false
}

const selectVariantAction = (v) => {
  selectedVariant.value = v
}

// Modify modal handlers
const openProductModal = (product) => {
  selectedProduct.value = product
  selectedVariant.value = (product.variants && product.variants.length > 0) ? product.variants[0] : null
  loadReviews(product.id)
  document.body.style.overflow = 'hidden'
}

const addToCartFromModal = () => {
  if (!selectedProduct.value) return
  addToCartAndNotify(selectedProduct.value, selectedVariant.value)
  closeProductModal()
}

const fetchProducts = async () => {
  isLoading.value = true
  isError.value = false
  try {
    const res = await fetch('/api/products')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    products.value = data
  } catch (error) {
    console.error('Failed to fetch products', error)
    isError.value = true
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchProducts()
  fetchBanners()
  fetchActiveFlashSale()
  fetchHomeReviews()
})

onUnmounted(() => {
  if (bannerInterval) clearInterval(bannerInterval)
  if (countdownInterval) clearInterval(countdownInterval)
  if (reviewInterval) clearInterval(reviewInterval)
})
</script>

<style scoped>
/* Banner Slider (Dynamic Content Management) */
.banner-slider {
  width: 100%;
  max-width: 500px;
  aspect-ratio: 16/9;
  border-radius: 1.5rem;
  overflow: hidden;
  position: relative;
  border: 1px solid var(--glass-border);
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
}
.slider-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.slider-slide {
  min-width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
}
.slider-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.slider-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(14, 14, 16, 0.9) 0%, rgba(14, 14, 16, 0.2) 60%, transparent 100%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 2rem 1.5rem;
}
.slider-overlay h3 {
  font-size: 1.35rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}
.slider-action-btn {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--primary);
}
.slider-dots {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.5rem;
  z-index: 10;
}
.slider-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}
.slider-dot.active {
  background: var(--primary);
  width: 18px;
  border-radius: 4px;
}

/* Flash Sale Engine Section */
.flash-sale-section {
  padding: 2rem 0;
}
.flash-sale-card {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  padding: 2.5rem;
  border: 1px solid rgba(0, 229, 255, 0.2);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4), 0 0 15px rgba(0, 229, 255, 0.05);
  border-radius: 1.25rem;
  background: linear-gradient(135deg, rgba(28, 27, 29, 0.8) 0%, rgba(14, 14, 16, 0.9) 100%);
}
@media (min-width: 768px) {
  .flash-sale-card {
    grid-template-columns: 1.2fr 0.8fr;
    align-items: center;
  }
}
.flash-badge {
  background: rgba(0, 229, 255, 0.15);
  color: var(--primary);
  border: 1px solid rgba(0, 229, 255, 0.3);
  display: inline-block;
  padding: 0.3rem 0.75rem;
  font-size: 0.7rem;
  font-weight: 800;
  border-radius: 4px;
  letter-spacing: 0.08em;
}
.flash-desc {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
}
.flash-prices {
  display: flex;
  align-items: baseline;
  gap: 1rem;
}
.flash-price {
  font-size: 2rem;
  font-weight: 800;
  color: var(--primary);
}
.original-price {
  font-size: 1.1rem;
  color: var(--on-surface-variant);
  text-decoration: line-through;
}
.flash-timer-wrapper {
  text-align: center;
  border-left: none;
  padding-left: 0;
}
@media (min-width: 768px) {
  .flash-timer-wrapper {
    border-left: 1px solid var(--glass-border);
    padding-left: 2.5rem;
  }
}
.flash-timer-wrapper h4 {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--on-surface-variant);
  margin-bottom: 1rem;
}
.timer-grid {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}
.timer-box {
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--glass-border);
  border-radius: 0.5rem;
  width: 65px;
  height: 65px;
  justify-content: center;
}
.timer-num {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
}
.timer-label {
  font-size: 0.55rem;
  color: var(--on-surface-variant);
  font-weight: 700;
  letter-spacing: 0.05em;
}
.timer-colon {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
}

/* Scarcity Indicator */
.scarcity-warning {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.4rem 0.85rem;
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border: 1px solid rgba(255, 107, 107, 0.2);
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
}
.stock-info {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
  margin-top: 0.5rem;
}

/* Variant Chips */
.variant-chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.variant-chip {
  padding: 0.4rem 1rem;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.02);
  color: var(--on-surface);
  border-radius: 0.5rem;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.3s ease;
}
.variant-chip:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.variant-chip.active {
  background: rgba(0, 229, 255, 0.1);
  border-color: var(--primary);
  color: var(--primary);
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.15);
}

/* Reviews Styling */
.review-item-mini {
  padding: 0.75rem 1rem;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.01);
  border-radius: 0.5rem;
  text-align: left;
}
.star-mini {
  font-size: 0.85rem;
  color: var(--primary);
}
.review-comment {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.text-xs { font-size: 0.75rem !important; }
.btn-sm { padding: 0.5rem 1rem; font-size: 0.7rem; }

.hero-section {
  position: relative;
  min-height: calc(100vh - 80px);
  display: flex;
  align-items: center;
  overflow: hidden;
  padding: 8rem 0 4rem;
}

.hero-glow-1 {
  position: absolute;
  top: -10%;
  left: -10%;
  width: 45%;
  height: 45%;
  background: radial-gradient(circle, rgba(0, 229, 255, 0.08) 0%, transparent 70%);
  filter: blur(80px);
  pointer-events: none;
}

.hero-glow-2 {
  position: absolute;
  bottom: -10%;
  right: -10%;
  width: 45%;
  height: 45%;
  background: radial-gradient(circle, rgba(119, 1, 208, 0.12) 0%, transparent 70%);
  filter: blur(80px);
  pointer-events: none;
}

.hero-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4rem;
  position: relative;
  z-index: 10;
}
@media(min-width: 1024px) {
  .hero-content {
    grid-template-columns: 1.1fr 0.9fr;
    align-items: center;
  }
}

.badge-new {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  padding: 0.4rem 1rem;
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.25);
  border-radius: 9999px;
}
.badge-icon {
  font-size: 0.9rem;
  color: var(--primary);
}
.badge-text {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--primary);
  font-weight: 700;
}

.hero-title {
  font-size: 3.25rem;
  font-weight: 800;
  line-height: 1.05;
  margin-bottom: 1.5rem;
}
@media(min-width: 768px) { .hero-title { font-size: 4.25rem; } }

.hero-desc {
  color: var(--on-surface-variant);
  font-size: 1rem;
  max-width: 34rem;
  margin-bottom: 2.25rem;
  line-height: 1.6;
}


.hero-actions {
  display: flex;
  gap: 1rem;
}

.hero-img-col {
  display: flex;
  justify-content: center;
}

.obsidian-hero-card {
  width: 100%;
  max-width: 360px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 1.5rem;
  padding: 0.75rem;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
  position: relative;
  transition: var(--transition-smooth);
}
.obsidian-hero-card:hover {
  transform: translateY(-8px) rotate(1deg);
  border-color: rgba(0, 229, 255, 0.25);
  box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5), var(--shadow-neon);
}

.card-inner {
  position: relative;
  border-radius: 1rem;
  overflow: hidden;
  aspect-ratio: 3/4;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-glass-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(14, 14, 16, 0.9) 0%, rgba(14, 14, 16, 0.3) 70%, transparent 100%);
  backdrop-filter: blur(4px);
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
}

.overlay-badge {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--primary);
  margin-bottom: 0.25rem;
}
.overlay-title {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--on-surface);
}
.overlay-price {
  font-size: 0.8rem;
  color: var(--on-surface-variant);
  margin-top: 0.25rem;
}

/* Featured Section */
.featured-section {
  padding: 6rem 0;
}

.section-tag {
  font-size: 0.75rem;
  color: var(--primary);
  letter-spacing: 0.15em;
  font-weight: 700;
  display: block;
  margin-bottom: 0.25rem;
}

.featured-header {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 3.5rem;
}
@media(min-width: 768px) {
  .featured-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-end;
  }
}
.featured-title {
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}
.primary-dash {
  height: 3px;
  width: 4rem;
  background: var(--primary);
  box-shadow: 0 0 8px rgba(0, 229, 255, 0.5);
}
.featured-desc {
  color: var(--on-surface-variant);
  max-width: 26rem;
  font-size: 0.9rem;
}

/* Filter Bar */
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 3rem;
  padding: 1.25rem 1.75rem;
  background: rgba(28, 27, 29, 0.5);
  backdrop-filter: blur(12px);
  border-radius: 1rem;
  border: 1px solid var(--glass-border);
}

.search-wrap {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: 0.5rem;
  padding: 0.6rem 1rem;
  flex: 1;
  max-width: 320px;
  transition: var(--transition-smooth);
}
.search-wrap:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.1);
}
.search-ico {
  font-size: 1.2rem;
  color: var(--on-surface-variant);
}
.search-input {
  background: none;
  border: none;
  outline: none;
  color: var(--on-surface);
  font-family: inherit;
  font-size: 0.85rem;
  width: 100%;
}

.category-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.cat-btn {
  padding: 0.5rem 1.25rem;
  border-radius: 9999px;
  border: 1px solid var(--outline-variant);
  color: var(--on-surface-variant);
  font-size: 0.75rem;
  font-weight: 600;
  transition: var(--transition-smooth);
}
.cat-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.cat-active {
  background: rgba(0, 229, 255, 0.1);
  border-color: var(--primary) !important;
  color: var(--primary) !important;
  box-shadow: 0 0 12px rgba(0, 229, 255, 0.15);
}

/* Grid & Cards */
.product-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.75rem;
}
@media(min-width: 640px) { .product-grid { grid-template-columns: repeat(2, 1fr); } }
@media(min-width: 1024px) { .product-grid { grid-template-columns: repeat(4, 1fr); } }

.product-card {
  position: relative;
  background: rgba(28, 27, 29, 0.45);
  backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: 1rem;
  overflow: hidden;
  transition: var(--transition-smooth);
  display: flex;
  flex-direction: column;
  cursor: pointer;
}
.product-card:hover {
  transform: translateY(-6px);
  border-color: rgba(0, 229, 255, 0.25);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), var(--shadow-neon);
}

.product-badge {
  position: absolute;
  top: 0.85rem;
  left: 0.85rem;
  background: rgba(0, 229, 255, 0.15);
  color: var(--primary);
  border: 1px solid rgba(0, 229, 255, 0.3);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 0.25rem 0.65rem;
  border-radius: 9999px;
  z-index: 2;
}

.product-image {
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
  background: var(--surface-container-lowest);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: var(--transition-smooth);
}
.product-card:hover .product-image img {
  transform: scale(1.06);
}

.product-info {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.product-cat {
  display: block;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--secondary);
  letter-spacing: 0.1em;
  margin-bottom: 0.4rem;
}

.product-info h3 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 0.5rem;
}

.product-info p {
  font-size: 0.8rem;
  color: var(--on-surface-variant);
  margin-bottom: 1.25rem;
  line-height: 1.5;
}

.price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 1.25rem;
  margin-top: auto;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-detail {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.6rem 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--outline-variant);
  border-radius: 0.5rem;
  color: var(--on-surface);
  font-size: 0.75rem;
  font-weight: 700;
  transition: var(--transition-smooth);
}
.btn-detail:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--primary);
  color: var(--primary);
}

.btn-add {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem 0.85rem;
  background: rgba(0, 229, 255, 0.1);
  border: 1px solid var(--primary);
  border-radius: 0.5rem;
  color: var(--primary);
  transition: var(--transition-smooth);
}
.btn-add:hover {
  background: var(--primary);
  color: var(--on-primary);
}

/* Skeleton Loading */
.skeleton-card {
  border: 1px solid rgba(255, 255, 255, 0.03);
}
.skeleton-img {
  aspect-ratio: 4/3;
  background: linear-gradient(90deg, var(--surface-container) 25%, var(--surface-container-high) 50%, var(--surface-container) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.skeleton-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.skeleton-line {
  height: 0.75rem;
  border-radius: 0.25rem;
  background: linear-gradient(90deg, var(--surface-container) 25%, var(--surface-container-high) 50%, var(--surface-container) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.skeleton-line.wide { width: 90%; }
.skeleton-line.medium { width: 60%; }
.skeleton-line.narrow { width: 40%; }

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* Empty Search */
.empty-search {
  text-align: center;
  padding: 6rem 2rem;
  color: var(--on-surface-variant);
  background: rgba(28, 27, 29, 0.25);
  border-radius: 1rem;
  border: 1px dashed var(--outline-variant);
}
.empty-search p { margin-top: 1rem; }

/* Toast */
.toast-notif {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  background: rgba(20, 20, 22, 0.95);
  backdrop-filter: blur(12px);
  border: 1px solid var(--primary);
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  z-index: 9999;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  font-size: 0.85rem;
}
.toast-notif .material-symbols-outlined { color: var(--primary); }
.toast-link {
  display: block;
  color: var(--primary);
  font-size: 0.75rem;
  margin-top: 0.2rem;
  font-weight: 600;
}
.toast-enter-active, .toast-leave-active { transition: var(--transition-smooth); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(1rem); }

/* Modal */
.pmodal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9000;
  backdrop-filter: blur(8px);
  padding: 1.5rem;
}

.pmodal {
  background: var(--surface);
  border: 1px solid var(--glass-border);
  border-radius: 1.25rem;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  display: grid;
  grid-template-columns: 1fr;
  position: relative;
  box-shadow: 0 40px 120px rgba(0, 0, 0, 0.8);
}
@media (min-width: 640px) {
  .pmodal { grid-template-columns: 0.95fr 1.05fr; }
}

.pmodal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--outline-variant);
  color: var(--on-surface-variant);
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: var(--transition-smooth);
}
.pmodal-close:hover {
  background: rgba(255,107,107,0.1);
  border-color: #ff6b6b;
  color: #ff6b6b;
}

.pmodal-img-col {
  background: var(--surface-container-lowest);
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pmodal-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pmodal-img-placeholder {
  color: var(--on-surface-variant);
  opacity: 0.2;
  font-size: 5rem;
}

.pmodal-info-col {
  padding: 2.5rem 2rem;
  display: flex;
  flex-direction: column;
}

.pmodal-cat {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--secondary);
  letter-spacing: 0.1em;
  margin-bottom: 0.4rem;
}

.pmodal-title {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.pmodal-price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 1.25rem;
}

.pmodal-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.05);
  margin-bottom: 1.25rem;
}

.pmodal-section-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--on-surface-variant);
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.pmodal-desc {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.pmodal-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.75rem;
}
.meta-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}
.meta-item .material-symbols-outlined {
  color: var(--primary);
  font-size: 1rem;
}

.pmodal-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: auto;
}
.pmodal-buy {
  padding: 0.75rem 1.5rem;
  font-size: 0.75rem;
}
.btn-go-cart {
  font-size: 0.75rem;
  color: var(--primary);
  font-weight: 600;
}
.btn-go-cart:hover {
  text-decoration: underline;
}

.modal-fade-enter-active { transition: opacity 0.3s ease; }
.modal-fade-leave-active { transition: opacity 0.25s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

/* Custom Brand & Category Separation Styles */
.brand-filter-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2.5rem;
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.brand-bar-label {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.brand-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.brand-btn {
  padding: 0.4rem 1rem;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: var(--on-surface-variant);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.brand-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.brand-active {
  background: rgba(0, 229, 255, 0.1);
  border-color: var(--primary) !important;
  color: var(--primary) !important;
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.1);
}

.category-group {
  margin-bottom: 4rem;
}
.category-group-title {
  font-size: 1.75rem;
  font-weight: 800;
  margin-bottom: 0.75rem;
}
.category-divider {
  height: 2px;
  background: linear-gradient(90deg, var(--primary) 0%, transparent 100%);
  margin-bottom: 2rem;
  box-shadow: 0 0 6px rgba(0, 229, 255, 0.3);
}

.brand-group {
  margin-bottom: 2.5rem;
}
.brand-group-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--secondary);
  margin-bottom: 1.25rem;
  padding-left: 0.5rem;
  border-left: 3px solid var(--secondary);
}

/* Custom realignments matching design mock-up */
.badge-new-arrival {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.85rem;
  border-radius: 4px;
  background: rgba(0, 229, 255, 0.08);
  border: 1px solid rgba(0, 229, 255, 0.2);
  margin-bottom: 1.5rem;
}
.badge-dot {
  color: var(--primary);
  font-size: 0.9rem;
  animation: pulse-glow 1.5s infinite;
}
.badge-text-arrival {
  font-size: 0.65rem;
  font-weight: 800;
  color: var(--primary);
  letter-spacing: 0.1em;
}
@keyframes pulse-glow {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}

.hero-actions-row {
  display: flex;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
  margin-top: 1rem;
}
.btn-explore {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--on-surface);
  text-decoration: none;
  letter-spacing: 0.08em;
  transition: var(--transition-smooth);
}
.btn-explore:hover {
  color: var(--primary);
  transform: translateX(4px);
}

.hero-quick-search {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 9999px;
  padding: 0.5rem 1.25rem;
  max-width: 260px;
  width: 100%;
  transition: var(--transition-smooth);
}
.hero-quick-search:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 12px rgba(0, 229, 255, 0.15);
}
.search-icon {
  font-size: 1.1rem;
  color: var(--on-surface-variant);
}
.quick-search-input {
  background: none;
  border: none;
  outline: none;
  color: var(--on-surface);
  font-family: inherit;
  font-size: 0.8rem;
  width: 100%;
}

.device-mockup {
  width: 280px;
  height: 520px;
  background: #0f0f11;
  border: 8px solid #27272a;
  border-radius: 2.25rem;
  padding: 6px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6), inset 0 0 10px rgba(0, 229, 255, 0.1);
  position: relative;
  overflow: hidden;
  animation: float-device 6s ease-in-out infinite;
}
@keyframes float-device {
  0%, 100% { transform: translateY(0) rotate(0); }
  50% { transform: translateY(-12px) rotate(1deg); }
}
.device-screen {
  width: 100%;
  height: 100%;
  border-radius: 1.75rem;
  position: relative;
  overflow: hidden;
  background: #000;
}
.device-glow-bg {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(239, 68, 68, 0.12) 0%, rgba(0, 229, 255, 0.08) 60%, transparent 100%);
  pointer-events: none;
  z-index: 1;
}
.device-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.75;
}
.device-overlay {
  position: absolute;
  bottom: 2rem;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 2;
}
.capsule-container {
  display: flex;
  gap: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  border-radius: 0.75rem;
  padding: 0.5rem 0.85rem;
}
.capsule-btn {
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.35rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.ecosystem-selector-section {
  padding: 4rem 0;
  background: rgba(14, 14, 16, 0.3);
  border-top: 1px solid rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.02);
  margin-bottom: 4rem;
}
.ecosystem-tag-label {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
  opacity: 0.6;
  letter-spacing: 0.15em;
  font-weight: 700;
  margin-bottom: 1.5rem;
}
.ecosystem-cards-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}
@media(min-width: 640px) {
  .ecosystem-cards-row {
    grid-template-columns: repeat(5, 1fr);
  }
}
.ecosystem-card {
  background: rgba(28, 27, 29, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 0.75rem;
  padding: 1.75rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.ecosystem-card:hover {
  border-color: rgba(0, 229, 255, 0.2);
  transform: translateY(-4px);
}
.eco-icon {
  font-size: 1.75rem;
  color: var(--on-surface-variant);
  transition: var(--transition-smooth);
}
.eco-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--on-surface-variant);
  transition: var(--transition-smooth);
}

/* Active ecosystem card styling */
.ecosystem-card.active {
  background: rgba(0, 229, 255, 0.04);
  border-color: var(--primary);
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.15);
}
.ecosystem-card.active .eco-icon {
  color: var(--primary);
}
.ecosystem-card.active .eco-name {
  color: var(--primary);
  text-shadow: 0 0 8px rgba(0, 229, 255, 0.3);
}

/* Testimonials Styling */
.testimonials-section {
  padding: 5rem 0;
  position: relative;
  background: rgba(14, 14, 16, 0.2);
}
.testimonials-slider-wrapper {
  max-width: 700px;
  margin: 0 auto;
  position: relative;
}
.testimonial-card {
  padding: 3rem 2.5rem;
  border: 1px solid var(--glass-border);
  background: linear-gradient(135deg, rgba(28, 27, 29, 0.85) 0%, rgba(14, 14, 16, 0.95) 100%);
  border-radius: 1.5rem;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
  position: relative;
}
.quote-icon {
  position: absolute;
  top: 1.5rem;
  left: 2rem;
  font-size: 4rem;
  opacity: 0.05;
  color: var(--primary);
  pointer-events: none;
}
.testimonial-comment {
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.6;
  color: var(--on-surface);
  position: relative;
  z-index: 1;
}
.testimonial-author {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.author-info {
  display: flex;
  flex-direction: column;
}
.author-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--primary);
}
.product-reviewed {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
  margin-top: 0.25rem;
}
.testimonial-stars {
  display: flex;
  gap: 0.2rem;
}
.star-icon {
  font-size: 1.2rem;
  color: var(--primary);
}
</style>
