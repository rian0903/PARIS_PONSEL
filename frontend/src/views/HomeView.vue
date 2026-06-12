<template>
  <div class="home-page" :data-theme="currentTheme">
    <template v-for="sectionKey in homepageConfig.sections" :key="sectionKey">
      <!-- ===== HERO BANNER SECTION ===== -->
      <section v-if="sectionKey === 'hero'" class="hero-section">
        <div class="container" style="position: relative; z-index: 2;">
          <div class="hero-layout">
            <!-- MAIN BANNER (left) -->
            <div class="hero-main-banner">
              <div v-if="banners && banners.length" class="main-banner-slider">
                <div class="slider-track" :style="{ transform: `translateX(-${activeBannerIndex * 100}%)` }">
                  <div v-for="b in banners" :key="b.id" class="banner-slide"
                    :style="b.imageUrl ? { backgroundImage: `url(${b.imageUrl})` } : {}"
                    @click="b.linkUrl && router.push(b.linkUrl)"
                    :class="{ clickable: b.linkUrl }"
                  >
                    <div class="banner-overlay">
                      <div v-if="b.title" class="banner-content">
                        <span class="banner-badge">🔥 Promo Spesial</span>
                        <h2 class="banner-title">{{ b.title }}</h2>
                        <button v-if="b.linkUrl" class="btn-primary banner-cta" @click.stop="router.push(b.linkUrl)">
                          Lihat Penawaran
                          <span class="material-symbols-outlined">arrow_forward</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Slider Controls -->
                <button class="slider-prev" @click="prevBanner" v-if="banners.length > 1">
                  <span class="material-symbols-outlined">chevron_left</span>
                </button>
                <button class="slider-next" @click="nextBanner" v-if="banners.length > 1">
                  <span class="material-symbols-outlined">chevron_right</span>
                </button>
                <div class="slider-dots" v-if="banners.length > 1">
                  <button v-for="(b, idx) in banners" :key="idx"
                    class="slider-dot"
                    :class="{ active: activeBannerIndex === idx }"
                    @click="activeBannerIndex = idx"
                  ></button>
                </div>
              </div>
              <!-- Fallback Banner -->
              <div v-else class="hero-fallback-banner">
                <div class="hero-fallback-content animate-fade-in">
                  <div class="hero-badge-chip">
                    <span class="badge-dot"></span>
                    NEW ARRIVALS 2024
                  </div>
                  <h1 class="hero-headline">
                    Teknologi Terbaik,<br />
                    <span style="color:var(--primary)">Harga Terjangkau</span>
                  </h1>
                  <p class="hero-sub">Temukan smartphone, laptop, dan aksesoris premium dengan garansi resmi. Gratis ongkir untuk pembelian di atas Rp200.000.</p>
                  <div class="hero-cta-row">
                    <button class="btn-primary" @click="scrollToProducts">
                      Belanja Sekarang
                      <span class="material-symbols-outlined">shopping_bag</span>
                    </button>
                    <button class="btn-outline" @click="scrollToProducts">
                      Lihat Katalog
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- MINI BANNERS (right, desktop only) -->
            <div class="hero-mini-banners hide-mobile">
              <div class="mini-banner mini-banner-1" @click="scrollToProducts">
                <div class="mini-banner-content">
                  <span class="mini-banner-label">Flash Sale</span>
                  <h3 class="mini-banner-title">Diskon s/d<br/><strong>50%</strong></h3>
                </div>
              </div>
              <div class="mini-banner mini-banner-2" @click="scrollToProducts">
                <div class="mini-banner-content">
                  <span class="mini-banner-label">Gratis Ongkir</span>
                  <h3 class="mini-banner-title">Min. Belanja<br/><strong>Rp200.000</strong></h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ===== BRAND HIGHLIGHT SECTION ===== -->
      <section v-else-if="sectionKey === 'brand' && homepageConfig.showBrandSection" class="brand-section">
        <div class="container">
          <div class="brand-header">
            <h2 class="brand-title">Temukan Brand Favoritmu</h2>
          </div>
          <div class="brand-scroll-wrap">
            <div class="brand-list" id="brand-list">
              <button v-for="brand in brandList" :key="brand.name"
                class="brand-card"
                :class="{ active: activeBrand === brand.name }"
                @click="toggleBrand(brand.name)"
                :id="`brand-${brand.name.toLowerCase()}`"
              >
                <div class="brand-icon">
                  <span class="material-symbols-outlined">{{ brand.icon }}</span>
                </div>
                <span class="brand-name">{{ brand.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ===== FLASH SALE SECTION ===== -->
      <section v-else-if="sectionKey === 'flashsale' && activeFlashSale" class="flash-sale-section animate-fade-in">
        <div class="container">
          <div class="section-header-row">
            <div>
              <div class="flash-title-row">
                <span class="material-symbols-outlined flash-lightning">bolt</span>
                <h2 class="section-title" style="color:#F44336">Flash Sale</h2>
              </div>
              <div class="section-divider" style="background:#F44336"></div>
            </div>
            <div class="flash-countdown">
              <span class="countdown-label">Berakhir dalam:</span>
              <div class="timer-boxes">
                <div class="timer-box">
                  <span class="timer-num">{{ flashCountdown.hours }}</span>
                  <span class="timer-lbl">Jam</span>
                </div>
                <span class="timer-sep">:</span>
                <div class="timer-box">
                  <span class="timer-num">{{ flashCountdown.minutes }}</span>
                  <span class="timer-lbl">Menit</span>
                </div>
                <span class="timer-sep">:</span>
                <div class="timer-box">
                  <span class="timer-num">{{ flashCountdown.seconds }}</span>
                  <span class="timer-lbl">Detik</span>
                </div>
              </div>
            </div>
          </div>

          <div class="flash-product-card card" @click="openProductModal(activeFlashSale.product)">
            <div class="flash-img-wrap">
              <img v-if="activeFlashSale.product?.imageUrl" :src="activeFlashSale.product.imageUrl" :alt="activeFlashSale.product.name" class="flash-img" />
              <div v-else class="flash-img-placeholder">
                <span class="material-symbols-outlined">phone_iphone</span>
              </div>
              <div class="flash-badge-overlay badge-discount">
                {{ Math.round((1 - activeFlashSale.flashPrice / activeFlashSale.product?.price) * 100) }}% OFF
              </div>
            </div>
            <div class="flash-info">
              <p class="flash-product-cat">{{ categoryDisplayNames[activeFlashSale.product?.category] || activeFlashSale.product?.category }}</p>
              <h3 class="flash-product-name">{{ activeFlashSale.product?.name }}</h3>
              <p class="flash-product-desc">{{ activeFlashSale.product?.description?.substring(0, 120) }}...</p>
              <div class="flash-price-row">
                <span class="flash-price-now">Rp {{ formatPrice(activeFlashSale.flashPrice) }}</span>
                <span class="flash-price-orig">Rp {{ formatPrice(activeFlashSale.product?.price) }}</span>
              </div>
              <div class="flash-stock-bar">
                <div class="flash-stock-fill" :style="{ width: Math.min(100, (activeFlashSale.product?.stock / 50) * 100) + '%' }"></div>
              </div>
              <p class="flash-stock-label">Sisa {{ activeFlashSale.product?.stock }} unit</p>
              <button class="btn-primary" @click.stop="addFlashSaleToCart" style="margin-top:1rem;">
                <span class="material-symbols-outlined">add_shopping_cart</span>
                Tambah ke Keranjang
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ===== PRODUCTS & CATALOG SECTION ===== -->
      <section v-else-if="sectionKey === 'products'" id="products-section" class="catalog-section">
        <div class="container">
          <!-- Section Header -->
          <div class="section-header-row">
            <div>
              <span class="section-tag">KOLEKSI KAMI</span>
              <h2 class="section-title">Semua Produk</h2>
              <div class="section-divider"></div>
            </div>
            <p class="section-sub hide-mobile">Semua produk original dengan garansi resmi toko.</p>
          </div>

          <!-- Filter Bar -->
          <div class="filter-bar">
            <div class="search-box">
              <span class="material-symbols-outlined search-ico">search</span>
              <input type="text" v-model="searchQuery" placeholder="Cari produk..." class="search-input" id="product-search-input" autocomplete="off" />
              <button v-if="searchQuery" @click="searchQuery = ''" class="search-clear">
                <span class="material-symbols-outlined" style="font-size:16px">close</span>
              </button>
            </div>
            <div class="cat-tabs-wrap">
              <button v-for="cat in categoryOptions" :key="cat.key"
                :class="['cat-tab', { 'cat-tab-active': activeCategory === cat.key }]"
                @click="activeCategory = cat.key"
                :id="`cat-tab-${cat.key}`"
              >
                {{ cat.name }}
              </button>
            </div>
          </div>

          <!-- Active Brand Filter Chip -->
          <div v-if="activeBrand !== 'Semua'" class="active-filter-row">
            <div class="active-filter-chip">
              <span class="material-symbols-outlined" style="font-size:16px">store</span>
              Brand: <strong>{{ activeBrand }}</strong>
              <button @click="activeBrand = 'Semua'" class="chip-remove">
                <span class="material-symbols-outlined" style="font-size:14px">close</span>
              </button>
            </div>
          </div>

          <!-- Loading Skeleton -->
          <div v-if="isLoading" class="product-grid">
            <div v-for="n in 10" :key="n" class="product-card-skeleton">
              <div class="skeleton" style="aspect-ratio:1;border-radius:12px 12px 0 0"></div>
              <div class="skeleton-body">
                <div class="skeleton" style="height:14px;width:60%;border-radius:4px"></div>
                <div class="skeleton" style="height:12px;width:90%;border-radius:4px;margin-top:6px"></div>
                <div class="skeleton" style="height:20px;width:50%;border-radius:4px;margin-top:10px"></div>
              </div>
            </div>
          </div>

          <!-- Products Grouped -->
          <div v-else-if="groupedProducts.length" class="product-groups animate-fade-in">
            <div v-for="catGroup in groupedProducts" :key="catGroup.categoryKey" class="product-category-group">
              <div class="cat-group-header">
                <h2 class="cat-group-title">{{ catGroup.categoryName }}</h2>
                <div class="cat-group-line"></div>
              </div>

              <div v-for="brandGroup in catGroup.brands" :key="brandGroup.brandName" class="brand-group">
                <h3 class="brand-group-title">
                  <span class="material-symbols-outlined" style="font-size:1rem;color:var(--primary)">store</span>
                  {{ brandGroup.brandName }}
                </h3>

                <div class="product-grid">
                  <div v-for="product in brandGroup.products" :key="product.id"
                    class="product-card card"
                    @click="openProductModal(product)"
                    :id="`product-${product.id}`"
                  >
                    <!-- Badges -->
                    <div class="product-badges">
                      <span v-if="product.curationTag === 'best-seller'" class="badge badge-new">Best Seller</span>
                      <span v-if="product.stock <= (product.lowStockLimit || 3)" class="badge" style="background:#fff3cd;color:#856404">Hampir Habis</span>
                    </div>

                    <!-- Image -->
                    <div class="product-img-wrap">
                      <img v-if="product.imageUrl || product.image_url"
                        :src="product.imageUrl || product.image_url"
                        :alt="product.name"
                        class="product-img"
                        loading="lazy"
                      />
                      <div v-else class="product-img-placeholder">
                        <span class="material-symbols-outlined">devices</span>
                      </div>
                    </div>

                    <!-- Info -->
                    <div class="product-body">
                      <span class="product-cat-label">{{ categoryDisplayNames[product.category] || product.category }}</span>
                      <h3 class="product-name">{{ product.name }}</h3>
                      <div class="product-rating">
                        <span class="material-symbols-outlined star-icon">star</span>
                        <span class="star-text">4.8</span>
                        <span class="review-count">(124)</span>
                      </div>
                      <div class="product-price-row">
                        <span class="product-price">Rp {{ formatPrice(product.price) }}</span>
                      </div>
                      <div class="product-actions">
                        <button class="btn-detail-card" @click.stop="openProductModal(product)" :id="`btn-detail-${product.id}`">
                          <span class="material-symbols-outlined">visibility</span>
                          Detail
                        </button>
                        <button class="btn-cart-card" @click.stop="addToCartAndNotify(product)" :disabled="product.stock === 0" :id="`btn-cart-${product.id}`">
                          <span class="material-symbols-outlined">add_shopping_cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else class="empty-state">
            <span class="material-symbols-outlined" style="font-size:4rem;color:var(--outline)">search_off</span>
            <h3 style="margin-top:1rem;font-size:1.1rem;">Produk tidak ditemukan</h3>
            <p>Coba kata kunci atau kategori yang berbeda.</p>
            <button class="btn-primary btn-sm" @click="searchQuery = ''; activeCategory = 'Semua'; activeBrand = 'Semua'" style="margin-top:1.25rem;">
              Reset Filter
            </button>
          </div>
        </div>
      </section>

      <!-- ===== TESTIMONIALS SECTION ===== -->
      <section v-else-if="sectionKey === 'testimonials' && homepageConfig.showTestimonials && homeReviews && homeReviews.length" class="testimonials-section">
        <div class="container">
          <div class="section-center-header">
            <span class="section-tag">TESTIMONI</span>
            <h2 class="section-title">Apa Kata Pelanggan Kami</h2>
            <div class="section-divider mx-auto"></div>
          </div>

          <div class="testimonials-grid">
            <div v-for="(rev, idx) in homeReviews.slice(0, 3)" :key="rev.id" class="testimonial-card card">
              <div class="testimonial-stars">
                <span v-for="n in rev.rating" :key="n" class="material-symbols-outlined star-icon">star</span>
              </div>
              <p class="testimonial-comment">"{{ rev.comment }}"</p>
              <div class="testimonial-author">
                <div class="author-avatar">{{ rev.customerName?.charAt(0)?.toUpperCase() }}</div>
                <div>
                  <div class="author-name">{{ rev.customerName }}</div>
                  <div class="author-product" v-if="rev.product">Membeli: {{ rev.product.name }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ===== WHY US SECTION ===== -->
      <section v-else-if="sectionKey === 'whyus' && homepageConfig.showWhyUs" class="why-us-section">
        <div class="container">
          <div class="why-us-grid">
            <div v-for="item in whyUsList" :key="item.id" class="why-us-card">
              <div class="why-icon-wrap">
                <span class="material-symbols-outlined">{{ item.icon || 'verified' }}</span>
              </div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- ===== TOAST NOTIFICATION ===== -->
    <Transition name="toast">
      <div v-if="toast.show" class="cart-toast">
        <span class="material-symbols-outlined">check_circle</span>
        <div>
          <strong>{{ toast.productName }}</strong> ditambahkan ke keranjang!
          <router-link to="/cart" class="toast-go-cart">Lihat Keranjang →</router-link>
        </div>
      </div>
    </Transition>

    <!-- ===== PRODUCT DETAIL MODAL ===== -->
    <Transition name="modal-fade">
      <div v-if="selectedProduct" class="modal-overlay" @click.self="closeProductModal" id="product-modal-overlay">
        <div class="product-modal" id="product-modal">
          <button class="modal-close-btn" @click="closeProductModal" id="modal-close-btn">
            <span class="material-symbols-outlined">close</span>
          </button>

          <!-- Image Column -->
          <div class="modal-img-col">
            <div class="modal-img-wrap">
              <img v-if="currentImageUrl" :src="currentImageUrl" :alt="selectedProduct.name" class="modal-img" />
              <div v-else class="modal-img-empty">
                <span class="material-symbols-outlined">phone_iphone</span>
              </div>
            </div>
          </div>

          <!-- Info Column -->
          <div class="modal-info-col">
            <span class="product-cat-label" style="margin-bottom:0.5rem;display:block;">
              {{ categoryDisplayNames[selectedProduct.category] || selectedProduct.category }}
            </span>
            <h2 class="modal-product-name">{{ selectedProduct.name }}</h2>

            <!-- Rating -->
            <div class="product-rating mb-2">
              <span class="material-symbols-outlined star-icon">star</span>
              <span class="star-text">4.8</span>
              <span class="review-count">({{ reviews.length }} ulasan)</span>
              <span class="sold-count">· 124 Terjual</span>
            </div>

            <!-- Price -->
            <div class="modal-price-row">
              <span class="modal-price">Rp {{ formatPrice(currentPrice) }}</span>
            </div>

            <!-- Stock -->
            <div class="stock-row" v-if="currentStock <= (selectedProduct.lowStockLimit || 3) && currentStock > 0">
              <div class="stock-warning">
                <span class="material-symbols-outlined">warning</span>
                Hampir habis! Sisa {{ currentStock }} unit
              </div>
            </div>
            <div v-else-if="currentStock === 0" class="stock-empty">Stok habis</div>
            <div v-else class="stock-ok">
              <span class="material-symbols-outlined">check_circle</span>
              Stok tersedia: {{ currentStock }} unit
            </div>

            <div class="modal-divider"></div>

            <!-- Variants -->
            <div v-if="selectedProduct.variants && selectedProduct.variants.length" class="modal-section">
              <h4 class="modal-section-label">Pilih Varian</h4>
              <div class="variant-chips-row">
                <button v-for="v in selectedProduct.variants" :key="v.id"
                  class="variant-chip"
                  :class="{ active: selectedVariant && selectedVariant.id === v.id }"
                  @click="selectedVariant = v"
                >{{ v.name }}</button>
              </div>
            </div>

            <!-- Description -->
            <div class="modal-section">
              <h4 class="modal-section-label">Deskripsi</h4>
              <p class="modal-desc">{{ selectedProduct.description }}</p>
            </div>

            <!-- Meta -->
            <div class="modal-meta">
              <div class="meta-row">
                <span class="material-symbols-outlined">verified</span>
                <span>Original & Bergaransi Resmi Toko</span>
              </div>
              <div class="meta-row">
                <span class="material-symbols-outlined">local_shipping</span>
                <span>Kemasan Premium & Pengiriman Aman</span>
              </div>
              <div class="meta-row">
                <span class="material-symbols-outlined">support_agent</span>
                <span>Customer Support 24/7</span>
              </div>
            </div>

            <!-- CTA Buttons -->
            <div class="modal-cta-row">
              <button class="btn-primary flex-1" @click="addToCartFromModal" :disabled="currentStock === 0" id="modal-add-cart-btn">
                <span class="material-symbols-outlined">add_shopping_cart</span>
                {{ currentStock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang' }}
              </button>
              <router-link to="/cart" class="btn-secondary flex-1" style="justify-content:center;text-align:center;" id="modal-go-cart-btn">
                Buka Keranjang
              </router-link>
            </div>

            <!-- Reviews -->
            <div class="modal-reviews-section border-top pt-4">
              <h4 class="modal-section-label mb-3">Ulasan Pembeli ({{ reviews.length }})</h4>

              <div class="reviews-list" v-if="reviews.length">
                <div v-for="rev in reviews.slice(0, 3)" :key="rev.id" class="review-item">
                  <div class="review-header">
                    <strong class="review-author">{{ rev.customerName }}</strong>
                    <div class="review-stars">
                      <span v-for="n in rev.rating" :key="n" class="material-symbols-outlined star-mini">star</span>
                    </div>
                  </div>
                  <p class="review-text">"{{ rev.comment }}"</p>
                </div>
              </div>
              <p v-else class="text-muted" style="font-size:0.82rem;text-align:center;padding:1rem 0;">
                Belum ada ulasan untuk produk ini.
              </p>

              <!-- Review Form -->
              <div class="review-form-section" v-if="user">
                <h5 style="font-size:0.85rem;font-weight:600;margin-bottom:0.75rem;">Tulis Ulasan</h5>
                <form @submit.prevent="submitReview" class="review-form">
                  <div class="form-row-2">
                    <input v-model="newReviewForm.customerName" type="text" required placeholder="Nama Anda" class="form-input" />
                    <input v-model="newReviewForm.customerEmail" type="email" required placeholder="Email Anda" class="form-input" />
                  </div>
                  <select v-model="newReviewForm.rating" class="form-input mt-1">
                    <option :value="5">⭐⭐⭐⭐⭐ 5 Bintang</option>
                    <option :value="4">⭐⭐⭐⭐ 4 Bintang</option>
                    <option :value="3">⭐⭐⭐ 3 Bintang</option>
                    <option :value="2">⭐⭐ 2 Bintang</option>
                    <option :value="1">⭐ 1 Bintang</option>
                  </select>
                  <textarea v-model="newReviewForm.comment" rows="2" required placeholder="Tulis komentar Anda..." class="form-input mt-1"></textarea>
                  <button type="submit" class="btn-primary btn-sm mt-2" :disabled="submittingReview" style="width:auto">
                    {{ submittingReview ? 'Mengirim...' : 'Kirim Ulasan' }}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, onUnmounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'
import { useAuth } from '../composables/useAuth'
import { useTheme } from '../composables/useTheme'

const router = useRouter()
const { addToCart } = useCart()
const { user } = useAuth()
const { currentTheme } = useTheme()

// Inject global filter from App.vue
const activeCategoryFilter = inject('activeCategoryFilter', ref('all'))
const showGlobalToast = inject('showGlobalToast', null)

// ===== STATE =====
const products = ref([])
const selectedProduct = ref(null)
const isLoading = ref(true)
const searchQuery = ref('')
const activeCategory = ref('Semua')
const activeBrand = ref('Semua')

// Banner
const banners = ref([])
const activeBannerIndex = ref(0)
let bannerInterval = null

// Flash Sale
const activeFlashSale = ref(null)
const flashCountdown = ref({ hours: '00', minutes: '00', seconds: '00' })
let countdownInterval = null

// Reviews
const homeReviews = ref([])
const reviews = ref([])
const selectedVariant = ref(null)
const newReviewForm = ref({ rating: 5, comment: '', customerName: '', customerEmail: '' })
const submittingReview = ref(false)

// Toast
const toast = ref({ show: false, productName: '' })

// Brand list
const brandList = ref([
  { name: 'Apple', icon: 'phone_iphone' },
  { name: 'Samsung', icon: 'phone_android' },
  { name: 'Xiaomi', icon: 'devices' },
  { name: 'Oppo', icon: 'smartphone' },
  { name: 'Vivo', icon: 'smartphone' },
  { name: 'ASUS', icon: 'laptop' },
  { name: 'Lenovo', icon: 'laptop_mac' },
  { name: 'ROG', icon: 'sports_esports' },
])

const homepageConfig = ref({
  sections: ['hero', 'brand', 'flashsale', 'products', 'testimonials', 'whyus'],
  showBrandSection: true,
  showTestimonials: true,
  showWhyUs: true
})

const whyUsList = ref([
  { id: 1, title: '100% Original', desc: 'Semua produk bergaransi resmi & tersertifikasi original dari brand.', icon: 'verified' },
  { id: 2, title: 'Pengiriman Cepat', desc: 'Pengiriman ke seluruh Indonesia dengan estimasi 1–5 hari kerja.', icon: 'local_shipping' },
  { id: 3, title: 'Layanan 24/7', desc: 'Tim customer service siap membantu kapan saja via WhatsApp & chat.', icon: 'support_agent' },
  { id: 4, title: 'Transaksi Aman', desc: 'Pembayaran dilindungi teknologi enkripsi terbaru untuk keamanan Anda.', icon: 'lock' }
])

const categoryOptions = [
  { key: 'Semua', name: 'Semua' },
  { key: 'phones', name: 'Handphone' },
  { key: 'tablet', name: 'Tablet' },
  { key: 'laptop', name: 'Laptop' },
  { key: 'console', name: 'Gaming' },
  { key: 'accessories', name: 'Aksesoris' },
]

const categoryDisplayNames = {
  phones: 'Handphone', tablet: 'Tablet',
  laptop: 'Laptop', console: 'Konsol Game',
  accessories: 'Aksesoris', other: 'Lainnya',
  smartwatch: 'Smartwatch', audio: 'Audio'
}

// ===== COMPUTED =====
const currentImageUrl = computed(() => {
  if (!selectedProduct.value) return ''
  if (selectedVariant.value?.imageUrl) return selectedVariant.value.imageUrl
  return selectedProduct.value.imageUrl || selectedProduct.value.image_url || ''
})

const currentPrice = computed(() => {
  if (!selectedProduct.value) return 0
  if (selectedVariant.value?.price) return selectedVariant.value.price
  return selectedProduct.value.price
})

const currentStock = computed(() => {
  if (!selectedProduct.value) return 0
  if (selectedVariant.value) return selectedVariant.value.stock
  return selectedProduct.value.stock
})

const groupedProducts = computed(() => {
  let list = products.value

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q)
    )
  }
  if (activeCategory.value !== 'Semua') {
    list = list.filter(p => p.category === activeCategory.value)
  }
  if (activeBrand.value !== 'Semua') {
    list = list.filter(p => {
      if (activeBrand.value === 'ROG') return p.brand === 'ROG' || (p.brand === 'ASUS' && p.name.toLowerCase().includes('rog'))
      if (activeBrand.value === 'ASUS') return p.brand === 'ASUS' && !p.name.toLowerCase().includes('rog')
      return p.brand === activeBrand.value
    })
  }
  // Apply category filter from App.vue nav
  if (activeCategoryFilter.value && activeCategoryFilter.value !== 'all') {
    list = list.filter(p => p.category === activeCategoryFilter.value)
  }

  const categoryOrder = ['phones', 'tablet', 'laptop', 'console', 'accessories', 'other']
  const catMap = {}
  list.forEach(p => {
    const cat = p.category || 'other'
    const brand = p.brand || 'Lainnya'
    if (!catMap[cat]) catMap[cat] = {}
    if (!catMap[cat][brand]) catMap[cat][brand] = []
    catMap[cat][brand].push(p)
  })

  const result = []
  categoryOrder.forEach(cat => {
    if (catMap[cat]) {
      const brands = Object.keys(catMap[cat]).map(brand => ({
        brandName: brand,
        products: catMap[cat][brand]
      })).sort((a, b) => {
        if (a.brandName === 'Lainnya') return 1
        if (b.brandName === 'Lainnya') return -1
        return a.brandName.localeCompare(b.brandName)
      })
      result.push({
        categoryKey: cat,
        categoryName: categoryDisplayNames[cat] || 'Lainnya',
        brands
      })
    }
  })
  return result
})

// ===== ACTIONS =====
const formatPrice = (val) => Number(val).toLocaleString('id-ID')

const toggleBrand = (brand) => {
  activeBrand.value = activeBrand.value === brand ? 'Semua' : brand
  scrollToProducts()
}

const scrollToProducts = () => {
  document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
}

const addToCartAndNotify = (product, variant = null, customPrice = null) => {
  addToCart(product, variant, customPrice)
  toast.value = { show: true, productName: variant ? `${product.name} (${variant.name})` : product.name }
  setTimeout(() => { toast.value.show = false }, 3500)
}

const openProductModal = (product) => {
  selectedProduct.value = product
  selectedVariant.value = product.variants?.length ? product.variants[0] : null
  loadReviews(product.id)
  document.body.style.overflow = 'hidden'
}

const closeProductModal = () => {
  selectedProduct.value = null
  document.body.style.overflow = ''
}

const addToCartFromModal = () => {
  if (!selectedProduct.value) return
  addToCartAndNotify(selectedProduct.value, selectedVariant.value)
  closeProductModal()
}

// Banner controls
const nextBanner = () => {
  activeBannerIndex.value = (activeBannerIndex.value + 1) % banners.value.length
}
const prevBanner = () => {
  activeBannerIndex.value = (activeBannerIndex.value - 1 + banners.value.length) % banners.value.length
}

// Flash Sale countdown
const addFlashSaleToCart = () => {
  if (!activeFlashSale.value) return
  addToCartAndNotify(activeFlashSale.value.product, null, activeFlashSale.value.flashPrice)
}

// Reviews
const loadReviews = async (productId) => {
  try {
    const res = await fetch(`/api/products/${productId}/reviews`)
    if (res.ok) reviews.value = await res.json()
  } catch (e) { /* ignore */ }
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
      if (showGlobalToast) showGlobalToast('Ulasan dikirim! Menunggu persetujuan admin.')
      newReviewForm.value = { rating: 5, comment: '', customerName: '', customerEmail: '' }
    }
  } catch (e) { /* ignore */ }
  submittingReview.value = false
}

// Watch category filter from App nav
watch(activeCategoryFilter, () => {
  activeCategory.value = 'Semua'
})
watch(activeCategory, () => { activeBrand.value = 'Semua' })

// ===== DATA FETCHING =====
const fetchProducts = async () => {
  isLoading.value = true
  try {
    const res = await fetch('/api/products')
    if (res.ok) products.value = await res.json()
  } catch (e) { console.error(e) }
  finally { isLoading.value = false }
}

const fetchBanners = async () => {
  try {
    const res = await fetch('/api/banners')
    if (res.ok) banners.value = await res.json()
  } catch (e) { /* ignore */ }
}

const fetchActiveFlashSale = async () => {
  try {
    const res = await fetch('/api/flash-sales')
    if (res.ok) {
      const data = await res.json()
      if (data?.length > 0) {
        activeFlashSale.value = data[0]
        startCountdown()
      }
    }
  } catch (e) { /* ignore */ }
}

const fetchHomeReviews = async () => {
  try {
    const res = await fetch('/api/reviews')
    if (res.ok) homeReviews.value = await res.json()
  } catch (e) { /* ignore */ }
}

const fetchHomepageConfig = async () => {
  try {
    const res = await fetch('/api/homepage-config')
    if (res.ok) {
      homepageConfig.value = await res.json()
    }
  } catch (e) {
    console.error('Failed to load homepage config:', e)
  }
}

const fetchThemeSettings = async () => {
  try {
    const res = await fetch('/api/theme')
    if (res.ok) {
      const theme = await res.json()
      if (theme.brandHighlight && Array.isArray(theme.brandHighlight)) {
        brandList.value = theme.brandHighlight
          .filter(b => b.active)
          .map(b => ({ name: b.name, icon: b.logo || 'smartphone' }))
      }
      if (theme.whyUs && Array.isArray(theme.whyUs)) {
        whyUsList.value = theme.whyUs
      }
    }
  } catch (e) {
    console.error('Failed to load theme settings in HomeView:', e)
  }
}

const startCountdown = () => {
  if (countdownInterval) clearInterval(countdownInterval)
  countdownInterval = setInterval(() => {
    if (!activeFlashSale.value) return
    const end = new Date(activeFlashSale.value.endTime).getTime()
    const diff = end - Date.now()
    if (diff <= 0) { clearInterval(countdownInterval); activeFlashSale.value = null; return }
    const h = Math.floor(diff / 3600000)
    const m = Math.floor((diff % 3600000) / 60000)
    const s = Math.floor((diff % 60000) / 1000)
    flashCountdown.value = {
      hours: String(h).padStart(2, '0'),
      minutes: String(m).padStart(2, '0'),
      seconds: String(s).padStart(2, '0')
    }
  }, 1000)
}

watch(banners, () => {
  if (bannerInterval) clearInterval(bannerInterval)
  if (banners.value.length > 1) {
    bannerInterval = setInterval(nextBanner, 5000)
  }
})

onMounted(() => {
  fetchProducts()
  fetchBanners()
  fetchActiveFlashSale()
  fetchHomeReviews()
  fetchHomepageConfig()
  fetchThemeSettings()
})

onUnmounted(() => {
  if (bannerInterval) clearInterval(bannerInterval)
  if (countdownInterval) clearInterval(countdownInterval)
})
</script>

<style scoped>
/* ===================================================
   HERO SECTION
   =================================================== */
.hero-section {
  padding: 1.5rem 0 2rem;
  position: relative;
  overflow: hidden;
}
.hero-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  position: relative;
  z-index: 2;
}
@media (min-width: 1024px) {
  .hero-layout { grid-template-columns: 2fr 1fr; }
}

/* Main Banner Slider */
.main-banner-slider {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  height: 380px;
  background: var(--surface-container);
}
@media (max-width: 767px) {
  .main-banner-slider { height: 220px; border-radius: 16px; }
}
.slider-track {
  display: flex;
  height: 100%;
  transition: transform 0.5s cubic-bezier(0.4,0,0.2,1);
}
.banner-slide {
  min-width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
}
.banner-slide.clickable { cursor: pointer; }
.banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 60%, transparent 100%);
  display: flex;
  align-items: flex-end;
  padding: 2rem;
}
.banner-content { max-width: 400px; }
.banner-badge {
  display: inline-block;
  background: var(--secondary);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  margin-bottom: 0.75rem;
}
.banner-title {
  font-size: 1.6rem;
  font-weight: 700;
  color: #fff;
  margin-bottom: 1rem;
  line-height: 1.25;
}
@media (max-width: 767px) {
  .banner-title { font-size: 1.15rem; }
}
.banner-cta { height: 40px; font-size: 0.82rem; border-radius: 10px; }
.slider-prev, .slider-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  border: none;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  color: var(--on-surface);
  transition: var(--transition-smooth);
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
.slider-prev { left: 0.75rem; }
.slider-next { right: 0.75rem; }
.slider-prev:hover, .slider-next:hover { background: #fff; box-shadow: 0 4px 16px rgba(0,0,0,0.25); }
.slider-dots {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 0.4rem;
  z-index: 10;
}
.slider-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,0.5);
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 0;
}
.slider-dot.active {
  background: #fff;
  width: 20px;
  border-radius: 4px;
}

/* Hero Fallback */
.hero-fallback-banner {
  height: 380px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0052CC 0%, #0ea5e9 100%);
  display: flex;
  align-items: center;
  padding: 3rem;
  overflow: hidden;
  position: relative;
}
.hero-fallback-banner::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: rgba(255,255,255,0.08);
}
.hero-fallback-content { position: relative; z-index: 1; }
.hero-badge-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(255,255,255,0.15);
  color: rgba(255,255,255,0.95);
  border: 1px solid rgba(255,255,255,0.25);
  border-radius: 50px;
  padding: 0.3rem 0.85rem;
  font-size: 0.72rem;
  font-weight: 700;
  margin-bottom: 1.25rem;
  backdrop-filter: blur(8px);
}
.badge-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #4ade80;
  animation: pulse 2s infinite;
}
.hero-headline {
  font-size: 2.25rem;
  font-weight: 800;
  color: #fff;
  line-height: 1.2;
  margin-bottom: 1rem;
}
.hero-sub {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.85);
  max-width: 360px;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}
.hero-cta-row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.hero-cta-row .btn-primary {
  background: #fff;
  color: #0052CC;
}
.hero-cta-row .btn-primary:hover { opacity: 0.92; }
.hero-cta-row .btn-outline {
  border-color: rgba(255,255,255,0.6);
  color: #fff;
}
.hero-cta-row .btn-outline:hover {
  background: rgba(255,255,255,0.15);
  border-color: #fff;
}
@media (max-width: 767px) {
  .hero-fallback-banner { height: 280px; padding: 2rem; }
  .hero-headline { font-size: 1.5rem; }
}

/* Mini Banners */
.hero-mini-banners {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.mini-banner {
  flex: 1;
  border-radius: 20px;
  display: flex;
  align-items: flex-end;
  padding: 1.5rem;
  cursor: pointer;
  transition: var(--transition-smooth);
  overflow: hidden;
  position: relative;
  min-height: 180px;
}
.mini-banner:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); }
.mini-banner-1 {
  background: linear-gradient(135deg, #F44336 0%, #ff6b6b 100%);
}
.mini-banner-2 {
  background: linear-gradient(135deg, #22C55E 0%, #4ade80 100%);
}
.mini-banner::before {
  content: '';
  position: absolute;
  bottom: -20px;
  right: -20px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(255,255,255,0.12);
}
.mini-banner-content { position: relative; z-index: 1; }
.mini-banner-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  color: rgba(255,255,255,0.85);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 0.35rem;
}
.mini-banner-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #fff;
  line-height: 1.3;
}
.mini-banner-title strong { font-size: 1.5rem; font-weight: 800; }

/* ===================================================
   BRAND SECTION
   =================================================== */
.brand-section {
  padding: 2rem 0;
  border-bottom: 1px solid var(--outline-variant);
  margin-bottom: 1rem;
}
.brand-header {
  margin-bottom: 1.25rem;
}
.brand-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--on-surface);
}
.brand-scroll-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  margin: 0 -16px;
  padding: 0 16px;
}
.brand-scroll-wrap::-webkit-scrollbar { display: none; }
.brand-list {
  display: flex;
  gap: 0.75rem;
  width: max-content;
  padding-bottom: 4px;
}
.brand-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  width: 90px;
  padding: 0.875rem 0.5rem;
  background: var(--surface);
  border: 1.5px solid var(--outline-variant);
  border-radius: 16px;
  cursor: pointer;
  transition: var(--transition-smooth);
  flex-shrink: 0;
}
.brand-card:hover {
  border-color: var(--primary);
  box-shadow: 0 4px 14px rgba(0,82,204,0.12);
  transform: translateY(-2px);
}
.brand-card.active {
  border-color: var(--primary);
  background: var(--primary-light);
}
.brand-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: var(--surface-container);
  display: flex; align-items: center; justify-content: center;
  color: var(--primary);
}
.brand-icon .material-symbols-outlined { font-size: 1.5rem; }
.brand-name {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--on-surface);
}
.brand-card.active .brand-name { color: var(--primary); }

/* ===================================================
   FLASH SALE SECTION
   =================================================== */
.flash-sale-section {
  padding: 2rem 0;
}
.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.flash-title-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.flash-lightning {
  font-size: 1.75rem !important;
  color: #F44336;
}
.section-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--on-surface);
}
.flash-countdown {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.countdown-label {
  font-size: 0.78rem;
  color: var(--on-surface-variant);
  font-weight: 500;
}
.timer-boxes {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.timer-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #F44336;
  color: #fff;
  border-radius: 8px;
  width: 48px;
  height: 48px;
  justify-content: center;
}
.timer-num {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1;
}
.timer-lbl {
  font-size: 0.55rem;
  font-weight: 600;
  opacity: 0.85;
  margin-top: 1px;
}
.timer-sep { font-size: 1.1rem; font-weight: 700; color: #F44336; }

.flash-product-card {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  padding: 1.5rem;
  cursor: pointer;
}
@media (min-width: 768px) {
  .flash-product-card { grid-template-columns: 280px 1fr; align-items: center; }
}
.flash-img-wrap {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 4/3;
  background: var(--surface-container);
}
.flash-img { width: 100%; height: 100%; object-fit: cover; }
.flash-img-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  color: var(--on-surface-variant);
}
.flash-img-placeholder .material-symbols-outlined { font-size: 4rem; opacity: 0.3; }
.flash-badge-overlay {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.3rem 0.75rem;
  border-radius: 8px;
}
.flash-info { display: flex; flex-direction: column; }
.flash-product-cat {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary);
  letter-spacing: 0.06em;
  margin-bottom: 0.35rem;
}
.flash-product-name {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 0.5rem;
}
.flash-product-desc {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
  margin-bottom: 1rem;
}
.flash-price-row { display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 0.75rem; }
.flash-price-now {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
  color: #F44336;
}
.flash-price-orig {
  font-size: 1rem;
  color: var(--on-surface-muted);
  text-decoration: line-through;
}
.flash-stock-bar {
  height: 6px;
  background: var(--surface-container-high);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.35rem;
}
.flash-stock-fill {
  height: 100%;
  background: linear-gradient(90deg, #F44336, #ff6b6b);
  border-radius: 3px;
  transition: width 0.5s ease;
}
.flash-stock-label {
  font-size: 0.75rem;
  color: var(--on-surface-variant);
}

/* ===================================================
   CATALOG SECTION
   =================================================== */
.catalog-section {
  padding: 2.5rem 0;
}
.section-sub {
  font-size: 0.875rem;
  color: var(--on-surface-variant);
  max-width: 28rem;
}
.section-center-header {
  text-align: center;
  margin-bottom: 2.5rem;
}
.section-center-header .section-divider {
  margin: 0.75rem auto 0;
}

/* Filter Bar */
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  padding: 1rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: 16px;
  margin-bottom: 1.25rem;
  box-shadow: var(--card-shadow);
}
.search-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--search-bg);
  border: 1.5px solid var(--search-border);
  border-radius: 10px;
  padding: 0.5rem 0.75rem;
  flex: 1;
  min-width: 180px;
  max-width: 320px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.search-box:focus-within {
  border-color: var(--search-focus-border);
  box-shadow: 0 0 0 3px var(--primary-light);
}
.search-ico { font-size: 1.1rem !important; color: var(--on-surface-variant); }
.search-input {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: var(--on-surface);
}
.search-input::placeholder { color: var(--on-surface-muted); }
.search-clear {
  background: none;
  border: none;
  color: var(--on-surface-variant);
  cursor: pointer;
  display: flex;
  align-items: center;
}
.cat-tabs-wrap {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}
.cat-tab {
  padding: 0.4rem 1rem;
  border-radius: 50px;
  border: 1.5px solid var(--outline-variant);
  background: transparent;
  color: var(--on-surface-variant);
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition-smooth);
  white-space: nowrap;
}
.cat-tab:hover { border-color: var(--primary); color: var(--primary); }
.cat-tab-active {
  background: var(--primary-light);
  border-color: var(--primary) !important;
  color: var(--primary) !important;
  font-weight: 600;
}

/* Active Brand filter chip */
.active-filter-row { margin-bottom: 1rem; }
.active-filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.75rem;
  background: var(--primary-light);
  border: 1.5px solid var(--primary);
  border-radius: 50px;
  color: var(--primary);
  font-size: 0.78rem;
  font-weight: 500;
}
.chip-remove {
  background: none;
  border: none;
  color: var(--primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  margin-left: 0.2rem;
}

/* Product Grid */
.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}
@media (min-width: 640px) { .product-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1024px) { .product-grid { grid-template-columns: repeat(4, 1fr); } }
@media (min-width: 1280px) { .product-grid { grid-template-columns: repeat(5, 1fr); } }

/* Product Card */
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
  border-radius: 16px;
}
.product-card:hover .product-img { transform: scale(1.05); }
.product-badges {
  position: absolute;
  top: 0.6rem;
  left: 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  z-index: 2;
}
.product-img-wrap {
  position: relative;
  aspect-ratio: 1;
  background: var(--surface-container);
  overflow: hidden;
}
.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}
.product-img-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  background: var(--surface-container);
  color: var(--on-surface-muted);
}
.product-img-placeholder .material-symbols-outlined { font-size: 3rem; opacity: 0.3; }
.product-body {
  padding: 0.875rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.product-cat-label {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--primary);
  margin-bottom: 0.25rem;
  display: block;
}
.product-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--on-surface);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 0.4rem;
  line-height: 1.35;
}
.product-rating {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  margin-bottom: 0.5rem;
}
.star-icon { font-size: 0.875rem !important; color: #f59e0b; font-variation-settings: 'FILL' 1; }
.star-mini { font-size: 0.75rem !important; color: #f59e0b; font-variation-settings: 'FILL' 1; }
.star-text { font-size: 0.75rem; font-weight: 600; color: var(--on-surface); }
.review-count { font-size: 0.72rem; color: var(--on-surface-variant); }
.sold-count { font-size: 0.72rem; color: var(--on-surface-muted); }
.product-price-row { margin-top: auto; padding-top: 0.35rem; }
.product-price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: var(--primary);
}
.product-actions {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.75rem;
}
.btn-detail-card {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  height: 36px;
  background: var(--surface-container);
  border: 1.5px solid var(--outline-variant);
  border-radius: 10px;
  color: var(--on-surface);
  font-size: 0.75rem;
  font-weight: 600;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.btn-detail-card:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-light); }
.btn-detail-card .material-symbols-outlined { font-size: 1rem !important; }
.btn-cart-card {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: var(--transition-smooth);
  flex-shrink: 0;
}
.btn-cart-card:hover { opacity: 0.88; transform: scale(1.05); }
.btn-cart-card:disabled { background: var(--surface-container-high); color: var(--on-surface-muted); cursor: not-allowed; transform: none; }
.btn-cart-card .material-symbols-outlined { font-size: 1.1rem !important; }

/* Skeleton */
.product-card-skeleton {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--outline-variant);
}
.skeleton-body {
  padding: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* Group headers */
.product-category-group { margin-bottom: 3rem; }
.cat-group-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.cat-group-title {
  font-size: 1.25rem;
  font-weight: 700;
  white-space: nowrap;
  color: var(--on-surface);
}
.cat-group-line {
  flex: 1;
  height: 1px;
  background: var(--outline-variant);
}
.brand-group { margin-bottom: 2rem; }
.brand-group-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--on-surface-variant);
  margin-bottom: 1rem;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: var(--on-surface-variant);
}
.empty-state p { font-size: 0.9rem; margin-top: 0.5rem; }

/* ===================================================
   TESTIMONIALS
   =================================================== */
.testimonials-section {
  padding: 3rem 0;
  background: var(--surface-container);
  margin: 2rem 0;
}
.testimonials-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}
@media (min-width: 768px) { .testimonials-grid { grid-template-columns: repeat(3, 1fr); } }
.testimonial-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}
.testimonial-stars {
  display: flex;
  gap: 0.15rem;
  margin-bottom: 0.75rem;
}
.testimonial-comment {
  font-size: 0.875rem;
  color: var(--on-surface);
  line-height: 1.65;
  flex: 1;
  font-style: italic;
  margin-bottom: 1.25rem;
}
.testimonial-author {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.author-avatar {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
  flex-shrink: 0;
}
.author-name { font-weight: 600; font-size: 0.85rem; }
.author-product { font-size: 0.72rem; color: var(--on-surface-variant); margin-top: 0.1rem; }

/* ===================================================
   WHY US SECTION
   =================================================== */
.why-us-section {
  padding: 3rem 0;
  background: var(--surface);
  border-top: 1px solid var(--outline-variant);
}
.why-us-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}
@media (min-width: 768px) { .why-us-grid { grid-template-columns: repeat(4, 1fr); } }
.why-us-card {
  text-align: center;
  padding: 1.5rem 1rem;
}
.why-icon-wrap {
  width: 56px; height: 56px;
  border-radius: 16px;
  background: var(--primary-light);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 1rem;
  color: var(--primary);
}
.why-icon-wrap .material-symbols-outlined { font-size: 1.5rem; }
.why-us-card h3 {
  font-size: 0.9rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--on-surface);
}
.why-us-card p {
  font-size: 0.78rem;
  color: var(--on-surface-variant);
  line-height: 1.6;
}

/* ===================================================
   TOAST
   =================================================== */
.cart-toast {
  position: fixed;
  bottom: 80px;
  right: 1.5rem;
  background: var(--on-surface);
  color: var(--surface);
  padding: 0.875rem 1.25rem;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  z-index: 9999;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  font-size: 0.85rem;
  max-width: 320px;
}
.cart-toast .material-symbols-outlined { color: #4ade80; flex-shrink: 0; }
.toast-go-cart {
  display: block;
  color: #60a5fa;
  font-size: 0.75rem;
  margin-top: 0.2rem;
  font-weight: 600;
}
@media (min-width: 768px) { .cart-toast { bottom: 2rem; } }
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(1rem); }

/* ===================================================
   PRODUCT MODAL
   =================================================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: var(--overlay-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 800;
  backdrop-filter: blur(6px);
  padding: 1rem;
}
.product-modal {
  background: var(--surface);
  border-radius: 24px;
  width: 100%;
  max-width: 860px;
  max-height: 90vh;
  overflow-y: auto;
  display: grid;
  grid-template-columns: 1fr;
  position: relative;
  box-shadow: 0 32px 80px rgba(0,0,0,0.25);
  border: 1px solid var(--outline-variant);
}
@media (min-width: 640px) {
  .product-modal { grid-template-columns: 1fr 1fr; max-height: 85vh; }
}
.modal-close-btn {
  position: absolute;
  top: 1rem; right: 1rem;
  width: 34px; height: 34px;
  border-radius: 50%;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  color: var(--on-surface-variant);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: var(--transition-smooth);
}
.modal-close-btn:hover { background: var(--secondary-light); color: var(--secondary); }
.modal-img-col {
  background: var(--surface-container);
  border-radius: 24px 24px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  overflow: hidden;
}
@media (min-width: 640px) {
  .modal-img-col { border-radius: 24px 0 0 24px; min-height: 400px; }
}
.modal-img-wrap { width: 100%; height: 100%; }
.modal-img { width: 100%; height: 100%; object-fit: cover; }
.modal-img-empty {
  color: var(--on-surface-muted);
  display: flex; align-items: center; justify-content: center;
  height: 280px;
}
.modal-img-empty .material-symbols-outlined { font-size: 5rem; opacity: 0.2; }
.modal-info-col {
  padding: 2rem 1.75rem;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}
.modal-product-name {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--on-surface);
  margin-bottom: 0.5rem;
  line-height: 1.3;
}
.modal-price-row { margin-bottom: 0.75rem; }
.modal-price {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--primary);
}
.stock-row { margin-bottom: 0.75rem; }
.stock-warning {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.75rem;
  background: #fff3cd;
  color: #856404;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
}
.stock-empty {
  font-size: 0.85rem;
  color: var(--secondary);
  font-weight: 600;
  margin-bottom: 0.75rem;
}
.stock-ok {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: #22c55e;
  font-weight: 600;
  margin-bottom: 0.75rem;
}
.stock-ok .material-symbols-outlined, .stock-warning .material-symbols-outlined { font-size: 1rem !important; }
.modal-divider {
  height: 1px;
  background: var(--outline-variant);
  margin: 0.75rem 0;
}
.modal-section { margin-bottom: 1rem; }
.modal-section-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--on-surface-variant);
  margin-bottom: 0.5rem;
}
.variant-chips-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.variant-chip {
  padding: 0.35rem 0.875rem;
  border: 1.5px solid var(--outline-variant);
  border-radius: 8px;
  background: transparent;
  color: var(--on-surface);
  font-size: 0.8rem;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: var(--transition-smooth);
}
.variant-chip:hover { border-color: var(--primary); color: var(--primary); }
.variant-chip.active {
  background: var(--primary-light);
  border-color: var(--primary);
  color: var(--primary);
  font-weight: 600;
}
.modal-desc {
  font-size: 0.85rem;
  color: var(--on-surface-variant);
  line-height: 1.65;
}
.modal-meta { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.25rem; }
.meta-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--on-surface-variant);
}
.meta-row .material-symbols-outlined { font-size: 1rem !important; color: var(--primary); }
.modal-cta-row {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}
.modal-cta-row .flex-1 { flex: 1; }
.modal-reviews-section { }
.reviews-list { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
.review-item {
  padding: 0.75rem 1rem;
  background: var(--surface-container);
  border-radius: 12px;
}
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.3rem;
}
.review-author { font-size: 0.82rem; font-weight: 600; }
.review-stars { display: flex; gap: 0.1rem; }
.review-text { font-size: 0.78rem; color: var(--on-surface-variant); font-style: italic; line-height: 1.5; }
.review-form-section { margin-top: 1rem; }
.review-form { display: flex; flex-direction: column; gap: 0.5rem; }
.form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
@media (max-width: 400px) { .form-row-2 { grid-template-columns: 1fr; } }

.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.25s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-fade-enter-active .product-modal, .modal-fade-leave-active .product-modal { transition: transform 0.25s ease; }
.modal-fade-enter-from .product-modal { transform: scale(0.95); }
.modal-fade-leave-to .product-modal { transform: scale(0.95); }
</style>
