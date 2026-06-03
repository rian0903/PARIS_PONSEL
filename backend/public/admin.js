// --- Auth state & Fetch interceptor ---
let authToken = null;
const API_URL = '/api'; // Use relative URL path matching the environment

function showLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.style.display = 'flex';
}

function hideLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.style.display = 'none';
}

function handleUnauthorized() {
    authToken = null;
    localStorage.removeItem('paris_ponsel_admin_session');
    localStorage.removeItem('paris_ponsel_session'); // Sync customer session
    showLoginModal();
}

// Helper to retrieve auth headers
function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
        headers['Authorization'] = 'Bearer ' + authToken;
    }
    return headers;
}

// Override fetch to inject headers and handle 401
const originalFetch = window.fetch;
window.fetch = async function (url, options = {}) {
    if (url.toString().includes('/api/')) {
        options.headers = options.headers || {};
        if (authToken) {
            options.headers['Authorization'] = 'Bearer ' + authToken;
        }
        if (!(options.body instanceof FormData) && !options.headers['Content-Type']) {
            options.headers['Content-Type'] = 'application/json';
        }
        try {
            const response = await originalFetch(url, options);
            if (response.status === 401) {
                handleUnauthorized();
                throw new Error('Unauthorized');
            }
            return response;
        } catch (error) {
            if (error.message !== 'Unauthorized') {
                console.error('Fetch error:', error);
            }
            throw error;
        }
    }
    return originalFetch(url, options);
};

document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const navLinks = document.querySelectorAll('.nav-links li:not(#logout-btn)');
    const sections = document.querySelectorAll('.content-section');
    const topbarTitle = document.getElementById('topbar-title');

    const sectionTitles = {
        'overview-section': 'Overview & KPI Analisis',
        'products-section': 'Manajemen Katalog Produk',
        'variants-section': 'Kelola Varian & Stok',
        'banners-section': 'Manajemen Banners Promo',
        'themes-section': 'Pengaturan Tema Musiman',
        'flashsale-section': 'Kampanye Flash Sale',
        'coupons-section': 'Kupon & Kode Promo',
        'reviews-section': 'Moderasi Ulasan',
        'orders-section': 'Daftar Pesanan Belanja',
        'profile-section': 'Pengaturan Profil Admin'
    };

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (!authToken) return;

            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            if (topbarTitle) topbarTitle.textContent = sectionTitles[targetId] || 'Dashboard';

            // Tab-specific data loading
            if (targetId === 'overview-section') {
                fetchAnalytics();
            } else if (targetId === 'products-section') {
                fetchProducts();
            } else if (targetId === 'variants-section') {
                fetchProductsDropdown();
            } else if (targetId === 'banners-section') {
                fetchBanners();
            } else if (targetId === 'themes-section') {
                fetchTheme();
            } else if (targetId === 'flashsale-section') {
                fetchFlashSalesPage();
            } else if (targetId === 'coupons-section') {
                fetchCoupons();
            } else if (targetId === 'reviews-section') {
                fetchPendingReviews();
            } else if (targetId === 'orders-section') {
                fetchOrders();
            } else if (targetId === 'profile-section') {
                loadAdminProfile();
            }
        });
    });

    // Form Event Listeners
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
    document.getElementById('stock-tag-form').addEventListener('submit', handleStockTagSubmit);
    document.getElementById('add-variant-form').addEventListener('submit', handleAddVariantSubmit);
    document.getElementById('banner-form').addEventListener('submit', handleBannerSubmit);
    document.getElementById('theme-form').addEventListener('submit', handleThemeSubmit);
    document.getElementById('flashsale-form').addEventListener('submit', handleFlashSaleSubmit);
    document.getElementById('coupon-form').addEventListener('submit', handleCouponSubmit);
    document.getElementById('admin-profile-form').addEventListener('submit', handleProfileSubmit);

    // Theme Color Picker Syncer
    const primaryPicker = document.getElementById('theme-primary-picker');
    const primaryHex = document.getElementById('theme-primary-hex');
    primaryPicker.addEventListener('input', (e) => { primaryHex.value = e.target.value.toUpperCase(); });
    primaryHex.addEventListener('input', (e) => { primaryPicker.value = e.target.value; });

    const secondaryPicker = document.getElementById('theme-secondary-picker');
    const secondaryHex = document.getElementById('theme-secondary-hex');
    secondaryPicker.addEventListener('input', (e) => { secondaryHex.value = e.target.value.toUpperCase(); });
    secondaryHex.addEventListener('input', (e) => { secondaryPicker.value = e.target.value; });

    // Admin login form submission
    const loginForm = document.getElementById('admin-login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }

    // Logout button handler
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleAdminLogout);
    }

    // Check URL parameters first for redirected logins, fallback to localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const urlToken = urlParams.get('token');

    if (urlToken) {
        // Clean up the URL so the token doesn't leak in browser history or copy-pastes
        const cleanUrl = window.location.protocol + '//' + window.location.hostname + (window.location.port ? ':' + window.location.port : '') + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
        verifyAndSetSession(urlToken);
    } else {
        checkExistingSession();
    }
});

async function handleAdminLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorMsg = document.getElementById('login-error-msg');
    const submitBtn = e.target.querySelector('button[type="submit"]');

    if (errorMsg) errorMsg.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Memproses...';

    try {
        const res = await originalFetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Email atau password salah.');
        }

        if (data.user.role !== 'admin') {
            throw new Error('Akses ditolak: Hanya akun admin yang dapat mengakses panel ini.');
        }

        authToken = data.token;
        const adminSession = { token: data.token, user: data.user };
        localStorage.setItem('paris_ponsel_admin_session', JSON.stringify(adminSession));
        
        // Sync with frontend session
        localStorage.setItem('paris_ponsel_session', JSON.stringify({
            access_token: data.token,
            user: data.user
        }));

        const nameEl = document.getElementById('top-admin-name');
        if (nameEl) nameEl.textContent = data.user.name || 'Admin';

        hideLoginModal();
        fetchAnalytics();
    } catch (err) {
        if (errorMsg) {
            errorMsg.textContent = err.message;
            errorMsg.style.display = 'block';
        } else {
            alert(err.message);
        }
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Masuk Sekarang';
    }
}

function handleAdminLogout() {
    if (confirm('Apakah Anda yakin ingin keluar dari panel admin?')) {
        authToken = null;
        localStorage.removeItem('paris_ponsel_admin_session');
        localStorage.removeItem('paris_ponsel_session');
        window.location.href = window.location.protocol + '//' + window.location.hostname;
    }
}

function checkExistingSession() {
    let sessionStr = localStorage.getItem('paris_ponsel_admin_session');
    let isFromCustomer = false;
    if (!sessionStr) {
        sessionStr = localStorage.getItem('paris_ponsel_session');
        isFromCustomer = true;
    }

    if (sessionStr) {
        try {
            const session = JSON.parse(sessionStr);
            authToken = isFromCustomer ? session.access_token : session.token;
            const user = session.user;
            if (authToken && user && user.role === 'admin') {
                const nameEl = document.getElementById('top-admin-name');
                if (nameEl) nameEl.textContent = user.name || 'Admin';
                hideLoginModal();
                fetchAnalytics();
            } else {
                showLoginModal();
            }
        } catch (e) {
            showLoginModal();
        }
    } else {
        showLoginModal();
    }
}

async function verifyAndSetSession(token) {
    try {
        const res = await originalFetch(`${API_URL}/auth/me`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        const data = await res.json();
        if (res.ok && data.user && data.user.role === 'admin') {
            authToken = token;
            const adminSession = { token: token, user: data.user };
            localStorage.setItem('paris_ponsel_admin_session', JSON.stringify(adminSession));
            
            localStorage.setItem('paris_ponsel_session', JSON.stringify({
                access_token: token,
                user: data.user
            }));

            const nameEl = document.getElementById('top-admin-name');
            if (nameEl) nameEl.textContent = data.user.name || 'Admin';
            hideLoginModal();
            fetchAnalytics();
        } else {
            showLoginModal();
        }
    } catch (e) {
        console.error('Failed to verify token:', e);
        showLoginModal();
    }
}

// Helpers
const formatRupiah = (val) => 'Rp ' + Number(val || 0).toLocaleString('id-ID');
const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
};

// --- 1. OVERVIEW & KPI ANALYTICS ---
async function fetchAnalytics() {
    try {
        const res = await fetch(`${API_URL}/admin/analytics`);
        const data = await res.json();

        document.getElementById('kpi-products').textContent = data.totalProducts ?? 0;
        document.getElementById('kpi-orders').textContent = data.totalOrders ?? 0;
        document.getElementById('kpi-conversion').textContent = (data.conversionRate ?? 0) + '%';
        document.getElementById('kpi-abandoned').textContent = data.totalAbandonedCarts ?? 0;

        renderPopularProducts(data.popularProducts || []);
        renderAbandonedCarts(data.abandonedCarts || []);
    } catch (e) {
        console.error('Gagal memuat analitik:', e);
    }
}

function renderPopularProducts(products) {
    const tbody = document.querySelector('#popular-products-table tbody');
    tbody.innerHTML = '';
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">Belum ada data penjualan</td></tr>';
        return;
    }
    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.name}</strong></td>
            <td>${p.count} unit</td>
            <td class="text-primary font-headline">${formatRupiah(p.revenue)}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAbandonedCarts(carts) {
    const tbody = document.querySelector('#abandoned-carts-table tbody');
    tbody.innerHTML = '';
    if (carts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">Tidak ada keranjang terbengkalai saat ini</td></tr>';
        return;
    }
    carts.forEach(c => {
        let itemCount = 0;
        try {
            const items = JSON.parse(c.items);
            itemCount = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
        } catch (e) {}

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.userEmail || '<span class="text-muted">Anonymous Guest</span>'}</td>
            <td>${itemCount} item</td>
            <td>${formatDate(c.updatedAt)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// --- 2. PRODUCT MANAGEMENT ---
async function fetchProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        renderProductsTable(products);
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

function renderProductsTable(products) {
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';
    products.forEach(product => {
        const tr = document.createElement('tr');
        const descText = product.description ? product.description.substring(0, 50) + (product.description.length > 50 ? '...' : '') : '';
        tr.innerHTML = `
            <td>${product.id}</td>
            <td><strong>${product.name}</strong></td>
            <td>${product.brand || '-'}</td>
            <td>${formatRupiah(product.price)}</td>
            <td>${product.category || '-'}</td>
            <td>${descText}</td>
            <td>
                <button class="btn-edit">Edit</button>
                <button class="btn-danger">Hapus</button>
            </td>
        `;
        tr.querySelector('.btn-edit').addEventListener('click', () => openEditModal(product));
        tr.querySelector('.btn-danger').addEventListener('click', () => deleteProduct(product.id));
        tbody.appendChild(tr);
    });
}

function openProductModal() {
    document.getElementById('modal-title').innerText = 'Tambah Produk';
    document.getElementById('product-form').reset();
    document.getElementById('prod-id').value = '';
    document.getElementById('product-modal').classList.add('active');
}

function openEditModal(product) {
    document.getElementById('modal-title').innerText = 'Edit Produk';
    document.getElementById('prod-id').value = product.id;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-brand').value = product.brand || '';
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-category').value = product.category;
    document.getElementById('prod-desc').value = product.description;
    document.getElementById('product-modal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const formData = new FormData();
    formData.append('name', document.getElementById('prod-name').value);
    formData.append('brand', document.getElementById('prod-brand').value);
    formData.append('price', document.getElementById('prod-price').value);
    formData.append('category', document.getElementById('prod-category').value);
    formData.append('description', document.getElementById('prod-desc').value);

    const imageFile = document.getElementById('prod-image').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        if (id) {
            await fetch(`${API_URL}/products/${id}`, { method: 'PUT', body: formData });
        } else {
            await fetch(`${API_URL}/products`, { method: 'POST', body: formData });
        }
        closeModal('product-modal');
        fetchProducts();
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Gagal menyimpan produk');
    }
}

async function deleteProduct(id) {
    if (confirm('Yakin ingin menghapus produk ini?')) {
        try {
            await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Gagal menghapus produk');
        }
    }
}

// --- 3. VARIANTS & STOK MANAGEMENT ---
async function fetchProductsDropdown() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const list = await response.json();
        
        // Populate Variant dropdown select
        const variantSelect = document.getElementById('variant-product-select');
        variantSelect.innerHTML = '<option value="" disabled selected>Pilih produk...</option>';
        
        // Populate Flashsale dropdown select
        const flashSelect = document.getElementById('flash-product-select');
        flashSelect.innerHTML = '<option value="" disabled selected>Pilih produk...</option>';

        list.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `${p.name} (${formatRupiah(p.price)})`;
            
            variantSelect.appendChild(opt.cloneNode(true));
            flashSelect.appendChild(opt);
        });
    } catch (e) {
        console.error('Failed to load products dropdown:', e);
    }
}

async function loadProductVariants() {
    const productId = document.getElementById('variant-product-select').value;
    if (!productId) return;

    try {
        const res = await fetch(`${API_URL}/products/${productId}`);
        const product = await res.json();

        // Reveal panels
        document.getElementById('product-stock-control-area').style.display = 'block';
        document.getElementById('variants-management-area').style.display = 'block';

        // Load Stock Tag inputs
        document.getElementById('variant-parent-stock').value = product.stock ?? 0;
        document.getElementById('variant-parent-low-limit').value = product.lowStockLimit ?? 5;
        document.getElementById('variant-parent-tag').value = product.curationTag ?? '';

        renderVariantsList(product.variants || []);
    } catch (e) {
        console.error(e);
    }
}

function renderVariantsList(variants) {
    const list = document.getElementById('variants-list');
    list.innerHTML = '';
    if (variants.length === 0) {
        list.innerHTML = '<p class="text-center text-muted py-3">Belum ada varian produk.</p>';
        return;
    }
    variants.forEach(v => {
        const div = document.createElement('div');
        div.className = 'variant-admin-item';
        div.innerHTML = `
            <div class="d-flex align-items-center">
                <img src="${v.imageUrl || 'https://placehold.co/48'}" class="variant-mini-img mr-2" />
                <div>
                    <h5>${v.name}</h5>
                    <p>Stok: ${v.stock} | Harga Override: ${v.price ? formatRupiah(v.price) : 'Default'}</p>
                </div>
            </div>
            <button class="btn-icon" onclick="deleteVariant('${v.id}')">
                <span class="material-symbols-outlined">delete</span>
            </button>
        `;
        list.appendChild(div);
    });
}

async function handleStockTagSubmit(e) {
    e.preventDefault();
    const productId = document.getElementById('variant-product-select').value;
    if (!productId) return;

    const stock = Number(document.getElementById('variant-parent-stock').value);
    const lowStockLimit = Number(document.getElementById('variant-parent-low-limit').value);
    const curationTag = document.getElementById('variant-parent-tag').value || null;

    try {
        const res = await fetch(`${API_URL}/products/${productId}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ stock, lowStockLimit, curationTag })
        });
        if (res.ok) {
            alert('Stok & Tag produk berhasil diperbarui!');
            loadProductVariants();
        }
    } catch (e) {
        console.error(e);
    }
}

async function handleAddVariantSubmit(e) {
    e.preventDefault();
    const productId = document.getElementById('variant-product-select').value;
    if (!productId) return;

    const name = document.getElementById('var-name').value.trim();
    const stock = Number(document.getElementById('var-stock').value);
    const priceVal = document.getElementById('var-price').value;
    const price = priceVal !== '' ? Number(priceVal) : null;
    const imageUrl = document.getElementById('var-image').value.trim() || null;

    try {
        const res = await fetch(`${API_URL}/products/${productId}/variants`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ name, stock, price, imageUrl })
        });
        if (res.ok) {
            alert('Varian berhasil ditambahkan!');
            document.getElementById('add-variant-form').reset();
            loadProductVariants();
        } else {
            const err = await res.json();
            alert(err.error || 'Gagal menambahkan varian');
        }
    } catch (e) {
        console.error(e);
    }
}

async function deleteVariant(variantId) {
    if (!confirm('Hapus varian ini?')) return;
    try {
        const res = await fetch(`${API_URL}/products/variants/${variantId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (res.ok) {
            loadProductVariants();
        }
    } catch (e) {
        console.error(e);
    }
}

// --- 4. BANNERS MANAGEMENT ---
async function fetchBanners() {
    try {
        const res = await fetch(`${API_URL}/banners`);
        const list = await res.json();
        renderBanners(list);
    } catch (e) { console.error(e); }
}

function renderBanners(list) {
    const container = document.getElementById('banners-list');
    container.innerHTML = '';
    if (list.length === 0) {
        container.innerHTML = '<p class="text-center py-3 text-muted">Belum ada banner aktif.</p>';
        return;
    }
    list.forEach(b => {
        const div = document.createElement('div');
        div.className = 'banner-item';
        div.innerHTML = `
            <img src="${b.imageUrl}" class="banner-preview" />
            <div class="banner-details">
                <h4>${b.title || 'Tanpa Judul'}</h4>
                <p>Routing: ${b.linkUrl || '-'} | Urutan: ${b.order}</p>
            </div>
            <button class="btn-icon" onclick="deleteBanner('${b.id}')">
                <span class="material-symbols-outlined">delete</span>
            </button>
        `;
        container.appendChild(div);
    });
}

async function handleBannerSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('banner-title').value.trim();
    const imageUrl = document.getElementById('banner-image').value.trim();
    const linkUrl = document.getElementById('banner-link').value.trim() || null;
    const order = Number(document.getElementById('banner-order').value || 0);

    try {
        const res = await fetch(`${API_URL}/banners`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ title, imageUrl, linkUrl, order })
        });
        if (res.ok) {
            alert('Banner berhasil ditambahkan!');
            document.getElementById('banner-form').reset();
            fetchBanners();
        } else {
            const err = await res.json();
            alert(err.error || 'Gagal menambahkan banner');
        }
    } catch (e) { console.error(e); }
}

async function deleteBanner(id) {
    if (!confirm('Hapus banner ini?')) return;
    try {
        const res = await fetch(`${API_URL}/banners/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (res.ok) fetchBanners();
    } catch (e) { console.error(e); }
}

// --- 5. THEME & SEASONS ---
async function fetchTheme() {
    try {
        const res = await fetch(`${API_URL}/theme`);
        const data = await res.json();
        
        document.getElementById('theme-primary-picker').value = data.primaryColor || '#00E5FF';
        document.getElementById('theme-primary-hex').value = (data.primaryColor || '#00E5FF').toUpperCase();
        
        document.getElementById('theme-secondary-picker').value = data.secondaryColor || '#00838F';
        document.getElementById('theme-secondary-hex').value = (data.secondaryColor || '#00838F').toUpperCase();
        
        document.getElementById('theme-season').value = data.seasonTheme || 'default';
    } catch (e) { console.error(e); }
}

async function handleThemeSubmit(e) {
    e.preventDefault();
    const primaryColor = document.getElementById('theme-primary-hex').value.trim();
    const secondaryColor = document.getElementById('theme-secondary-hex').value.trim();
    const seasonTheme = document.getElementById('theme-season').value;

    try {
        const res = await fetch(`${API_URL}/theme`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ primaryColor, secondaryColor, seasonTheme })
        });
        if (res.ok) {
            alert('Tema berhasil disimpan dan langsung diterapkan!');
            fetchTheme();
        }
    } catch (e) { console.error(e); }
}

// --- 6. FLASHSALE ENGINE ---
async function fetchFlashSalesPage() {
    await fetchProductsDropdown();
    try {
        const res = await fetch(`${API_URL}/flash-sales`);
        const list = await res.json();
        renderFlashSalesTable(list);
    } catch (e) { console.error(e); }
}

function renderFlashSalesTable(list) {
    const tbody = document.querySelector('#flashsales-table tbody');
    tbody.innerHTML = '';
    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Tidak ada flash sale aktif saat ini.</td></tr>';
        return;
    }
    list.forEach(fs => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${fs.product?.name || 'Produk dihapus'}</strong></td>
            <td class="text-primary font-headline">${formatRupiah(fs.flashPrice)}</td>
            <td>${formatDate(fs.startTime)}</td>
            <td>${formatDate(fs.endTime)}</td>
            <td>
                <button class="btn-danger" onclick="deleteFlashSale('${fs.id}')">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function handleFlashSaleSubmit(e) {
    e.preventDefault();
    const productId = document.getElementById('flash-product-select').value;
    const flashPrice = Number(document.getElementById('flash-price').value);
    const startTime = new Date(document.getElementById('flash-start').value).toISOString();
    const endTime = new Date(document.getElementById('flash-end').value).toISOString();

    try {
        const res = await fetch(`${API_URL}/flash-sales`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ productId, flashPrice, startTime, endTime })
        });
        if (res.ok) {
            alert('Flash sale berhasil diaktifkan!');
            document.getElementById('flashsale-form').reset();
            fetchFlashSalesPage();
        } else {
            const err = await res.json();
            alert(err.error || 'Gagal membuat flash sale');
        }
    } catch (e) { console.error(e); }
}

async function deleteFlashSale(id) {
    if (!confirm('Hapus kampanye flash sale ini?')) return;
    try {
        const res = await fetch(`${API_URL}/flash-sales/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (res.ok) fetchFlashSalesPage();
    } catch (e) { console.error(e); }
}

// --- 7. COUPONS MANAGEMENT ---
async function fetchCoupons() {
    try {
        const res = await fetch(`${API_URL}/coupons`, { headers: getAuthHeaders() });
        const list = await res.json();
        renderCouponsTable(list);
    } catch (e) { console.error(e); }
}

function renderCouponsTable(list) {
    const tbody = document.querySelector('#coupons-table tbody');
    tbody.innerHTML = '';
    if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Belum ada kupon promo dibuat.</td></tr>';
        return;
    }
    list.forEach(c => {
        const discText = c.discountType === 'percentage' ? `${c.discountValue}%` : formatRupiah(c.discountValue);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${c.code}</strong></td>
            <td>${discText}</td>
            <td>${formatRupiah(c.minSpend)}</td>
            <td>${c.quota} / ${c.usedCount}</td>
            <td>${new Date(c.expiryDate).toLocaleDateString('id-ID')}</td>
            <td>
                <button class="btn-danger" onclick="deleteCoupon('${c.id}')">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function handleCouponSubmit(e) {
    e.preventDefault();
    const code = document.getElementById('coupon-code').value.toUpperCase().trim();
    const discountType = document.getElementById('coupon-type').value;
    const discountValue = Number(document.getElementById('coupon-value').value);
    const minSpend = Number(document.getElementById('coupon-min-spend').value || 0);
    const quota = Number(document.getElementById('coupon-quota').value);
    const expiryDate = new Date(document.getElementById('coupon-expiry').value).toISOString();

    try {
        const res = await fetch(`${API_URL}/coupons`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ code, discountType, discountValue, minSpend, quota, expiryDate })
        });
        if (res.ok) {
            alert('Kupon promo berhasil dibuat!');
            document.getElementById('coupon-form').reset();
            fetchCoupons();
        } else {
            const err = await res.json();
            alert(err.error || 'Gagal membuat kupon');
        }
    } catch (e) { console.error(e); }
}

async function deleteCoupon(id) {
    if (!confirm('Hapus kupon diskon ini?')) return;
    try {
        const res = await fetch(`${API_URL}/coupons/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (res.ok) fetchCoupons();
    } catch (e) { console.error(e); }
}

// --- 8. REVIEWS MODERATION ---
async function fetchPendingReviews() {
    try {
        const res = await fetch(`${API_URL}/reviews/pending`, { headers: getAuthHeaders() });
        const list = await res.json();
        renderPendingReviews(list);
    } catch (e) { console.error(e); }
}

function renderPendingReviews(list) {
    const container = document.getElementById('pending-reviews-list');
    container.innerHTML = '';
    if (list.length === 0) {
        container.innerHTML = '<p class="text-center py-4 text-muted">Semua ulasan telah dimoderasi.</p>';
        return;
    }
    list.forEach(r => {
        const div = document.createElement('div');
        div.className = 'review-item-admin';
        
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += `<span class="material-symbols-outlined" style="color: ${i <= r.rating ? 'var(--primary)' : 'rgba(255,255,255,0.1)'}">star</span>`;
        }

        div.innerHTML = `
            <div class="review-meta">
                <div class="d-flex justify-content-between align-items-center">
                    <h5>${r.customerName} (${r.customerEmail})</h5>
                    <div class="stars">${starsHtml}</div>
                </div>
                <p class="product-tag text-gradient mt-2">Produk: ${r.product?.name || 'Produk Dihapus'}</p>
                <p class="comment-text">"${r.comment}"</p>
                ${r.imageUrl ? `<img src="${r.imageUrl}" class="review-attached-img" />` : ''}
            </div>
            <div class="review-actions mt-3">
                <button class="btn-primary btn-sm mr-2" onclick="approveReview('${r.id}')">Setujui</button>
                <button class="btn-danger btn-sm" onclick="deleteReview('${r.id}')">Tolak & Hapus</button>
            </div>
        `;
        container.appendChild(div);
    });
}

async function approveReview(id) {
    try {
        const res = await fetch(`${API_URL}/reviews/${id}/approve`, {
            method: 'PUT',
            headers: getAuthHeaders()
        });
        if (res.ok) fetchPendingReviews();
    } catch (e) { console.error(e); }
}

async function deleteReview(id) {
    if (!confirm('Tolak dan hapus ulasan ini?')) return;
    try {
        const res = await fetch(`${API_URL}/reviews/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (res.ok) fetchPendingReviews();
    } catch (e) { console.error(e); }
}

// --- 9. ORDER MANAGEMENT ---
async function fetchOrders() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        const orders = await response.json();
        renderOrdersTable(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
    }
}

function renderOrdersTable(orders) {
    const tbody = document.querySelector('#orders-table tbody');
    tbody.innerHTML = '';

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Belum ada pesanan masuk.</td></tr>';
        return;
    }

    orders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${order.orderId || order.id}</td>
            <td>${order.date ? new Date(order.date).toLocaleString('id-ID') : '-'}</td>
            <td>${order.customerName || 'Anonim'} <br> <small>${order.customerEmail || ''}</small></td>
            <td>${formatRupiah(order.totalAmount || 0)}</td>
            <td><span style="padding: 4px 8px; background: rgba(0, 229, 255, 0.1); color: var(--primary); border-radius: 4px; font-size: 0.8em; font-weight: 700; text-transform: uppercase;">${order.status || 'Pending'}</span></td>
            <td>
                <button class="btn-danger" onclick="deleteOrder('${order.id}')">Hapus/Selesai</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function deleteOrder(id) {
    if (confirm('Tandai pesanan ini selesai dan hapus dari daftar?')) {
        try {
            await fetch(`${API_URL}/orders/${id}`, {
                method: 'DELETE'
            });
            fetchOrders();
        } catch (error) {
            console.error('Error deleting order:', error);
        }
    }
}

// --- 10. PROFILE SETTINGS ---
async function loadAdminProfile() {
    try {
        const response = await fetch(`${API_URL}/auth/me`);
        const data = await response.json();
        if (response.ok && data.user) {
            document.getElementById('profile-name').value = data.user.user_metadata?.full_name || data.user.name || '';
            document.getElementById('profile-email').value = data.user.email || '';
            document.getElementById('profile-password').value = '';
        }
    } catch (error) {
        console.error('Error loading admin profile:', error);
    }
}

async function handleProfileSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('profile-name').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const password = document.getElementById('profile-password').value;
    const msgEl = document.getElementById('profile-msg');
    
    msgEl.style.display = 'none';
    
    const bodyData = { name, email };
    if (password) {
        bodyData.password = password;
    }

    try {
        const res = await fetch(`${API_URL}/auth/profile`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(bodyData)
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Gagal memperbarui profil.');
        }

        authToken = data.token;
        localStorage.setItem('paris_ponsel_admin_session', JSON.stringify({
            token: data.token,
            user: data.user
        }));

        // Sync with frontend session
        localStorage.setItem('paris_ponsel_session', JSON.stringify({
            access_token: data.token,
            user: data.user
        }));

        msgEl.textContent = '✅ Profil berhasil diperbarui!';
        msgEl.style.color = 'var(--success)';
        msgEl.style.display = 'block';
        document.getElementById('profile-password').value = '';
    } catch (err) {
        msgEl.textContent = '❌ ' + err.message;
        msgEl.style.color = 'var(--danger)';
        msgEl.style.display = 'block';
    }
}
