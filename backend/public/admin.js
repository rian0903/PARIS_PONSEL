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
        'orders-section': 'Daftar Pesanan Belanja'
    };

    // Profile Drawer Logic
    const topbarProfile = document.getElementById('topbar-profile');
    const profileDrawer = document.getElementById('profile-drawer');
    const profileDrawerOverlay = document.getElementById('profile-drawer-overlay');
    const closeProfileDrawerBtn = document.getElementById('close-profile-drawer');

    const openProfileDrawer = () => {
        if (!authToken) return;
        loadAdminProfile();
        // Clear old msg
        const msgEl = document.getElementById('profile-msg');
        if (msgEl) msgEl.style.display = 'none';
        
        profileDrawer.classList.add('open');
        profileDrawerOverlay.classList.add('open');
        profileDrawerOverlay.style.display = 'block';
    };

    const closeProfileDrawer = () => {
        profileDrawer.classList.remove('open');
        profileDrawerOverlay.classList.remove('open');
        setTimeout(() => {
            if (!profileDrawerOverlay.classList.contains('open')) {
                profileDrawerOverlay.style.display = 'none';
            }
        }, 300);
    };

    if (topbarProfile) {
        topbarProfile.addEventListener('click', openProfileDrawer);
    }
    if (closeProfileDrawerBtn) {
        closeProfileDrawerBtn.addEventListener('click', closeProfileDrawer);
    }
    if (profileDrawerOverlay) {
        profileDrawerOverlay.addEventListener('click', closeProfileDrawer);
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (!authToken) return;

            // Close profile drawer if open
            closeProfileDrawer();

            // Close mobile sidebar if open
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            if (sidebar && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
                if (overlay) overlay.style.display = 'none';
            }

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
            }
        });
    });

    // Form Event Listeners (Safely wrapped to prevent crashes if elements are missing)
    const registerFormSubmit = (id, handler) => {
        const form = document.getElementById(id);
        if (form) {
            form.addEventListener('submit', handler);
        }
    };
    registerFormSubmit('product-form', handleProductSubmit);
    registerFormSubmit('stock-tag-form', handleStockTagSubmit);
    registerFormSubmit('add-variant-form', handleAddVariantSubmit);
    registerFormSubmit('banner-form', handleBannerSubmit);
    registerFormSubmit('theme-form', handleThemeSubmit);
    registerFormSubmit('flashsale-form', handleFlashSaleSubmit);
    registerFormSubmit('coupon-form', handleCouponSubmit);
    registerFormSubmit('admin-profile-form', handleProfileSubmit);
    registerFormSubmit('footer-form', handleFooterSubmit);
    registerFormSubmit('homepage-config-form', handleHomepageConfigSubmit);
    registerFormSubmit('add-brand-form-site', handleBrandAddSubmit);
    registerFormSubmit('category-nav-form', handleCategoryNavSubmit);
    registerFormSubmit('promo-popup-form', handlePromoPopupSubmit);
    registerFormSubmit('whyus-config-form', handleWhyUsSubmit);

    // Theme Color Picker Syncer
    const primaryPicker = document.getElementById('theme-primary-picker');
    const primaryHex = document.getElementById('theme-primary-hex');
    if (primaryPicker && primaryHex) {
        primaryPicker.addEventListener('input', (e) => { primaryHex.value = e.target.value.toUpperCase(); });
        primaryHex.addEventListener('input', (e) => { primaryPicker.value = e.target.value; });
    }

    const secondaryPicker = document.getElementById('theme-secondary-picker');
    const secondaryHex = document.getElementById('theme-secondary-hex');
    if (secondaryPicker && secondaryHex) {
        secondaryPicker.addEventListener('input', (e) => { secondaryHex.value = e.target.value.toUpperCase(); });
        secondaryHex.addEventListener('input', (e) => { secondaryPicker.value = e.target.value; });
    }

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

    // Image source toggle helpers
    const setupImageToggle = (radioName, fileWrapperId, urlWrapperId) => {
        const radios = document.querySelectorAll(`input[name="${radioName}"]`);
        const fileWrapper = document.getElementById(fileWrapperId);
        const urlWrapper = document.getElementById(urlWrapperId);
        
        radios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.value === 'file') {
                    if (fileWrapper) fileWrapper.style.display = 'block';
                    if (urlWrapper) urlWrapper.style.display = 'none';
                } else {
                    if (fileWrapper) fileWrapper.style.display = 'none';
                    if (urlWrapper) urlWrapper.style.display = 'block';
                }
            });
        });
    };

    setupImageToggle('prod-image-source', 'prod-image-file-wrapper', 'prod-image-url-wrapper');
    setupImageToggle('var-image-source', 'var-image-file-wrapper', 'var-image-url-wrapper');
    setupImageToggle('banner-image-source', 'banner-image-file-wrapper', 'banner-image-url-wrapper');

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
    authToken = null;
    localStorage.removeItem('paris_ponsel_admin_session');
    localStorage.removeItem('paris_ponsel_session');
    
    // Redirect dynamically to correct landing page URL with logout flag
    const isDev = window.location.port === '3000';
    if (isDev) {
        window.location.href = window.location.protocol + '//' + window.location.hostname + ':5173?logout=true';
    } else {
        window.location.href = '/?logout=true';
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

        // Set auto-delete value
        const themeRes = await fetch(`${API_URL}/theme`);
        if (themeRes.ok) {
            const themeData = await themeRes.json();
            const autoDeleteSelect = document.getElementById('auto-delete-select');
            if (autoDeleteSelect) {
                autoDeleteSelect.value = themeData.cartAutoDeleteHours ?? 0;
            }
        }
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
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Tidak ada keranjang terbengkalai saat ini</td></tr>';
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
            <td>
                <button class="btn-icon btn-delete-cart" style="width: 32px; height: 32px;">
                    <span class="material-symbols-outlined" style="font-size: 1.1rem;">delete</span>
                </button>
            </td>
        `;
        tr.querySelector('.btn-delete-cart').addEventListener('click', () => deleteAbandonedCart(c.id));
        tbody.appendChild(tr);
    });
}

async function deleteAbandonedCart(id) {
    if (confirm('Yakin ingin menghapus keranjang terbengkalai ini?')) {
        try {
            const res = await fetch(`${API_URL}/admin/abandoned-carts/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (res.ok) {
                alert('Keranjang terbengkalai berhasil dihapus!');
                fetchAnalytics();
            } else {
                const data = await res.json();
                alert(data.error || 'Gagal menghapus keranjang');
            }
        } catch (error) {
            console.error('Error deleting cart:', error);
        }
    }
}

async function saveAutoDeleteConfig() {
    const select = document.getElementById('auto-delete-select');
    if (!select) return;
    const hours = Number(select.value);
    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ cartAutoDeleteHours: hours })
        });
        if (res.ok) {
            alert(`Konfigurasi hapus otomatis disimpan: ${hours > 0 ? 'Setelah ' + hours + ' Jam' : 'Nonaktif'}`);
        } else {
            const data = await res.json();
            alert(data.error || 'Gagal menyimpan konfigurasi');
        }
    } catch (error) {
        console.error('Error saving config:', error);
    }
}
window.saveAutoDeleteConfig = saveAutoDeleteConfig;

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
    
    const fileRadio = document.querySelector('input[name="prod-image-source"][value="file"]');
    if (fileRadio) {
        fileRadio.checked = true;
        fileRadio.dispatchEvent(new Event('change'));
    }
    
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

    const fileRadio = document.querySelector('input[name="prod-image-source"][value="file"]');
    const urlRadio = document.querySelector('input[name="prod-image-source"][value="url"]');
    const urlInput = document.getElementById('prod-image-url');
    
    if (product.imageUrl) {
        if (product.imageUrl.startsWith('/uploads/')) {
            if (fileRadio) {
                fileRadio.checked = true;
                fileRadio.dispatchEvent(new Event('change'));
            }
            document.getElementById('prod-image-file').value = '';
            if (urlInput) urlInput.value = '';
        } else {
            if (urlRadio) {
                urlRadio.checked = true;
                urlRadio.dispatchEvent(new Event('change'));
            }
            if (urlInput) urlInput.value = product.imageUrl;
        }
    } else {
        if (fileRadio) {
            fileRadio.checked = true;
            fileRadio.dispatchEvent(new Event('change'));
        }
        document.getElementById('prod-image-file').value = '';
        if (urlInput) urlInput.value = '';
    }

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

    const source = document.querySelector('input[name="prod-image-source"]:checked').value;
    if (source === 'file') {
        const imageFile = document.getElementById('prod-image-file').files[0];
        if (imageFile) {
            if (imageFile.size > 10 * 1024 * 1024) {
                alert('Ukuran file gambar produk melebihi batas maksimal 10MB.');
                return;
            }
            formData.append('image', imageFile);
        }
    } else {
        const imageUrl = document.getElementById('prod-image-url').value.trim();
        if (imageUrl) {
            formData.append('imageUrl', imageUrl);
        }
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

    const formData = new FormData();
    formData.append('name', name);
    formData.append('stock', stock);
    if (price !== null) {
        formData.append('price', price);
    }

    const source = document.querySelector('input[name="var-image-source"]:checked').value;
    if (source === 'file') {
        const imageFile = document.getElementById('var-image-file').files[0];
        if (imageFile) {
            if (imageFile.size > 10 * 1024 * 1024) {
                alert('Ukuran file gambar varian melebihi batas maksimal 10MB.');
                return;
            }
            formData.append('image', imageFile);
        }
    } else {
        const imageUrl = document.getElementById('var-image-url').value.trim();
        if (imageUrl) {
            formData.append('imageUrl', imageUrl);
        }
    }

    try {
        const res = await fetch(`${API_URL}/products/${productId}/variants`, {
            method: 'POST',
            body: formData
        });
        if (res.ok) {
            alert('Varian berhasil ditambahkan!');
            document.getElementById('add-variant-form').reset();
            const fileRadio = document.querySelector('input[name="var-image-source"][value="file"]');
            if (fileRadio) {
                fileRadio.checked = true;
                fileRadio.dispatchEvent(new Event('change'));
            }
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
    const linkUrl = document.getElementById('banner-link').value.trim() || null;
    const order = Number(document.getElementById('banner-order').value || 0);

    const formData = new FormData();
    formData.append('title', title);
    if (linkUrl) {
        formData.append('linkUrl', linkUrl);
    }
    formData.append('order', order);

    const source = document.querySelector('input[name="banner-image-source"]:checked').value;
    if (source === 'file') {
        const imageFile = document.getElementById('banner-image-file').files[0];
        if (!imageFile) {
            alert('File gambar banner wajib diunggah.');
            return;
        }
        if (imageFile.size > 10 * 1024 * 1024) {
            alert('Ukuran file gambar banner melebihi batas maksimal 10MB.');
            return;
        }
        formData.append('image', imageFile);
    } else {
        const imageUrl = document.getElementById('banner-image-url').value.trim();
        if (!imageUrl) {
            alert('Tautan URL gambar banner wajib diisi.');
            return;
        }
        formData.append('imageUrl', imageUrl);
    }

    try {
        const res = await fetch(`${API_URL}/banners`, {
            method: 'POST',
            body: formData
        });
        if (res.ok) {
            alert('Banner berhasil ditambahkan!');
            document.getElementById('banner-form').reset();
            const fileRadio = document.querySelector('input[name="banner-image-source"][value="file"]');
            if (fileRadio) {
                fileRadio.checked = true;
                fileRadio.dispatchEvent(new Event('change'));
            }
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
        
        document.getElementById('theme-default').value = data.defaultTheme || 'bright';
        document.getElementById('theme-switcher-toggle').checked = data.showThemeSwitcher !== false;

        document.getElementById('theme-primary-picker').value = data.primaryColor || '#00E5FF';
        document.getElementById('theme-primary-hex').value = (data.primaryColor || '#00E5FF').toUpperCase();
        
        document.getElementById('theme-secondary-picker').value = data.secondaryColor || '#00838F';
        document.getElementById('theme-secondary-hex').value = (data.secondaryColor || '#00838F').toUpperCase();
        
        document.getElementById('theme-season').value = data.seasonTheme || 'default';

        // Populate footer config
        const footer = data.footer || {};
        document.getElementById('footer-about-text').value = footer.aboutText || '';
        document.getElementById('footer-wa').value = footer.whatsapp || '';
        document.getElementById('footer-fb').value = footer.facebook || '';
        document.getElementById('footer-ig').value = footer.instagram || '';
        document.getElementById('footer-tw').value = footer.twitter || '';

        // Populate promo config
        const promo = data.promoPopup || {};
        document.getElementById('promo-show').checked = promo.show !== false;
        document.getElementById('promo-badge').value = promo.badgeText || '💥 PENAWARAN EKSKLUSIF';
        document.getElementById('promo-title').value = promo.title || 'Spesial Untukmu Hari Ini!';
        document.getElementById('promo-desc').value = promo.desc || '';
        document.getElementById('promo-coupon-code').value = promo.couponCode || 'ONGKIRGRATIS';

        // Populate why us config
        renderWhyUsList(data.whyUs || []);

        // Populate brand highlights
        renderBrandHighlightList(data.brandHighlight || []);

        // Populate category nav items
        document.getElementById('category-nav-items').value = (data.categoryNavigation || []).join(', ');

        // Fetch and populate homepage config
        fetchHomepageConfig();
    } catch (e) { console.error(e); }
}

async function fetchHomepageConfig() {
    try {
        const res = await fetch(`${API_URL}/homepage-config`);
        const config = await res.json();
        
        const sections = config.sections || ['hero', 'brand', 'flashsale', 'products', 'testimonials', 'whyus'];
        document.getElementById('order-hero').value = sections.indexOf('hero') + 1;
        document.getElementById('order-brand').value = sections.indexOf('brand') + 1;
        document.getElementById('order-flashsale').value = sections.indexOf('flashsale') + 1;
        document.getElementById('order-products').value = sections.indexOf('products') + 1;
        document.getElementById('order-testimonials').value = sections.indexOf('testimonials') + 1;
        document.getElementById('order-whyus').value = sections.indexOf('whyus') + 1;

        document.getElementById('show-brand-section').checked = config.showBrandSection !== false;
        document.getElementById('show-testimonials-section').checked = config.showTestimonials !== false;
        document.getElementById('show-whyus-section').checked = config.showWhyUs !== false;
    } catch (e) {
        console.error('Failed to load homepage config:', e);
    }
}

async function handleThemeSubmit(e) {
    e.preventDefault();
    const defaultTheme = document.getElementById('theme-default').value;
    const showThemeSwitcher = document.getElementById('theme-switcher-toggle').checked;
    const primaryColor = document.getElementById('theme-primary-hex').value.trim() || null;
    const secondaryColor = document.getElementById('theme-secondary-hex').value.trim() || null;
    const seasonTheme = document.getElementById('theme-season').value;

    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ defaultTheme, showThemeSwitcher, primaryColor, secondaryColor, seasonTheme })
        });
        if (res.ok) {
            alert('Pengaturan tema berhasil disimpan!');
            fetchTheme();
        } else {
            alert('Gagal menyimpan tema.');
        }
    } catch (e) { console.error(e); }
}

async function handleFooterSubmit(e) {
    e.preventDefault();
    const aboutText = document.getElementById('footer-about-text').value.trim();
    const whatsapp = document.getElementById('footer-wa').value.trim();
    const facebook = document.getElementById('footer-fb').value.trim();
    const instagram = document.getElementById('footer-ig').value.trim();
    const twitter = document.getElementById('footer-tw').value.trim();

    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                footer: { aboutText, whatsapp, facebook, instagram, twitter }
            })
        });
        if (res.ok) {
            alert('Footer berhasil disimpan!');
        } else {
            alert('Gagal menyimpan footer.');
        }
    } catch (e) { console.error(e); }
}

async function handleHomepageConfigSubmit(e) {
    e.preventDefault();
    const orderHero = parseInt(document.getElementById('order-hero').value) || 1;
    const orderBrand = parseInt(document.getElementById('order-brand').value) || 2;
    const orderFlashsale = parseInt(document.getElementById('order-flashsale').value) || 3;
    const orderProducts = parseInt(document.getElementById('order-products').value) || 4;
    const orderTestimonials = parseInt(document.getElementById('order-testimonials').value) || 5;
    const orderWhyus = parseInt(document.getElementById('order-whyus').value) || 6;

    const sectionOrders = [
        { name: 'hero', order: orderHero },
        { name: 'brand', order: orderBrand },
        { name: 'flashsale', order: orderFlashsale },
        { name: 'products', order: orderProducts },
        { name: 'testimonials', order: orderTestimonials },
        { name: 'whyus', order: orderWhyus }
    ];
    
    sectionOrders.sort((a, b) => a.order - b.order);
    const sections = sectionOrders.map(s => s.name);

    const showBrandSection = document.getElementById('show-brand-section').checked;
    const showTestimonials = document.getElementById('show-testimonials-section').checked;
    const showWhyUs = document.getElementById('show-whyus-section').checked;

    try {
        const res = await fetch(`${API_URL}/admin/homepage-config`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ sections, showBrandSection, showTestimonials, showWhyUs })
        });
        if (res.ok) {
            alert('Konfigurasi homepage berhasil disimpan!');
            fetchTheme();
        } else {
            alert('Gagal menyimpan konfigurasi homepage.');
        }
    } catch (e) { console.error(e); }
}

async function handleCategoryNavSubmit(e) {
    e.preventDefault();
    const categoryNavInput = document.getElementById('category-nav-items').value.trim();
    const categoryNavigation = categoryNavInput.split(',').map(s => s.trim()).filter(Boolean);

    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ categoryNavigation })
        });
        if (res.ok) {
            alert('Kategori navigasi berhasil disimpan!');
            fetchTheme();
        } else {
            alert('Gagal menyimpan kategori.');
        }
    } catch (e) { console.error(e); }
}

async function handlePromoPopupSubmit(e) {
    e.preventDefault();
    const show = document.getElementById('promo-show').checked;
    const badgeText = document.getElementById('promo-badge').value.trim();
    const title = document.getElementById('promo-title').value.trim();
    const desc = document.getElementById('promo-desc').value.trim();
    const couponCode = document.getElementById('promo-coupon-code').value.trim();

    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                promoPopup: { show, badgeText, title, desc, couponCode }
            })
        });
        if (res.ok) {
            alert('Konfigurasi promo kupon popup berhasil disimpan!');
            fetchTheme();
        } else {
            alert('Gagal menyimpan konfigurasi.');
        }
    } catch (e) { console.error(e); }
}

let currentWhyUs = [];
function renderWhyUsList(list) {
    currentWhyUs = list || [];
    const container = document.getElementById('whyus-items-container');
    container.innerHTML = '';
    
    currentWhyUs.forEach((item, idx) => {
        const itemBox = document.createElement('div');
        itemBox.className = 'whyus-config-item';
        itemBox.style.display = 'flex';
        itemBox.style.flexDirection = 'column';
        itemBox.style.gap = '0.4rem';
        itemBox.style.padding = '1rem';
        itemBox.style.background = 'var(--surface-container-high)';
        itemBox.style.borderRadius = '8px';
        itemBox.style.border = '1px solid var(--outline-variant)';
        itemBox.style.marginBottom = '0.5rem';
        
        itemBox.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.25rem;">
                <span style="font-size:0.85rem; font-weight:700; color:var(--primary);">Card ${idx + 1}</span>
            </div>
            <div class="form-group" style="margin-bottom:0.4rem;">
                <label style="font-size:0.75rem;">Ikon (Material Icon)</label>
                <input type="text" class="form-input whyus-icon" value="${item.icon || 'verified'}" style="height:36px; font-size:0.85rem;">
            </div>
            <div class="form-group" style="margin-bottom:0.4rem;">
                <label style="font-size:0.75rem;">Judul</label>
                <input type="text" class="form-input whyus-title" value="${item.title || ''}" style="height:36px; font-size:0.85rem;">
            </div>
            <div class="form-group" style="margin-bottom:0;">
                <label style="font-size:0.75rem;">Deskripsi</label>
                <textarea class="form-input whyus-desc" rows="2" style="font-size:0.85rem; padding: 0.5rem;">${item.desc || ''}</textarea>
            </div>
        `;
        container.appendChild(itemBox);
    });
}

async function handleWhyUsSubmit(e) {
    e.preventDefault();
    const items = [];
    const container = document.getElementById('whyus-items-container');
    const itemBoxes = container.querySelectorAll('.whyus-config-item');
    
    itemBoxes.forEach((box, idx) => {
        const icon = box.querySelector('.whyus-icon').value.trim();
        const title = box.querySelector('.whyus-title').value.trim();
        const desc = box.querySelector('.whyus-desc').value.trim();
        items.push({ id: idx + 1, icon, title, desc });
    });

    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ whyUs: items })
        });
        if (res.ok) {
            alert('Konfigurasi Kenapa Memilih Kami berhasil disimpan!');
            fetchTheme();
        } else {
            alert('Gagal menyimpan konfigurasi.');
        }
    } catch (e) { console.error(e); }
}

let currentBrands = [];
function renderBrandHighlightList(brands) {
    currentBrands = brands;
    const container = document.getElementById('brand-list-container');
    container.innerHTML = '';
    if (brands.length === 0) {
        container.innerHTML = '<p class="text-center py-2 text-muted">Belum ada brand di-highlight.</p>';
        return;
    }
    brands.forEach((brand, idx) => {
        const row = document.createElement('div');
        row.className = 'brand-admin-row';
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.justifyContent = 'space-between';
        row.style.padding = '0.5rem 0.75rem';
        row.style.background = 'var(--surface-container-high)';
        row.style.borderRadius = '8px';
        row.style.gap = '1rem';
        row.style.marginBottom = '0.5rem';
        row.innerHTML = `
            <div style="display:flex; align-items:center; gap:0.5rem;">
                <span class="material-symbols-outlined">${brand.logo || 'smartphone'}</span>
                <strong>${brand.name}</strong>
            </div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
                <button type="button" class="btn-sm" style="background:${brand.active ? 'var(--primary)' : 'var(--outline)'}; color:#fff; border-radius:6px; padding: 4px 8px; font-size: 0.75rem; border: none; cursor:pointer;" onclick="toggleBrandHighlight(${idx})">
                    ${brand.active ? 'Aktif' : 'Nonaktif'}
                </button>
                <button type="button" class="btn-icon" style="width:32px; height:32px;" onclick="deleteBrandHighlight(${idx})">
                    <span class="material-symbols-outlined" style="font-size:1.1rem;">delete</span>
                </button>
            </div>
        `;
        container.appendChild(row);
    });
}

window.toggleBrandHighlight = async function(idx) {
    currentBrands[idx].active = !currentBrands[idx].active;
    await updateBrandsOnBackend();
}

window.deleteBrandHighlight = async function(idx) {
    if (!confirm(`Hapus brand ${currentBrands[idx].name}?`)) return;
    currentBrands.splice(idx, 1);
    await updateBrandsOnBackend();
}

async function updateBrandsOnBackend() {
    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ brandHighlight: currentBrands })
        });
        if (res.ok) {
            fetchTheme();
        }
    } catch (e) { console.error(e); }
}

async function handleBrandAddSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('new-brand-name').value.trim();
    const logo = document.getElementById('new-brand-logo').value.trim() || 'smartphone';
    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (currentBrands.some(b => b.id === id)) {
        alert('Brand sudah terdaftar.');
        return;
    }

    currentBrands.push({ id, name, logo, active: true });
    try {
        const res = await fetch(`${API_URL}/admin/site-settings`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ brandHighlight: currentBrands })
        });
        if (res.ok) {
            alert('Brand highlight berhasil ditambahkan!');
            document.getElementById('add-brand-form-site').reset();
            document.getElementById('new-brand-logo').value = 'smartphone';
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
        const isSelesai = order.status && (order.status.toLowerCase() === 'selesai' || order.status.toLowerCase() === 'pembayaran diterima');
        
        tr.innerHTML = `
            <td>#${order.order_id || order.id}</td>
            <td>${order.date ? new Date(order.date).toLocaleString('id-ID') : '-'}</td>
            <td>${order.customer_name || 'Anonim'} <br> <small>${order.customer_email || ''}</small></td>
            <td>${formatRupiah(order.total_amount || 0)}</td>
            <td><span style="padding: 4px 8px; background: rgba(0, 229, 255, 0.1); color: var(--primary); border-radius: 4px; font-size: 0.8em; font-weight: 700; text-transform: uppercase;">${order.status || 'Pending'}</span></td>
            <td>
                ${!isSelesai ? `<button class="btn-success btn-complete" style="margin-right: 4px; padding: 0.35rem 0.75rem; font-size: 0.75rem; border-radius: 6px; border: none; font-weight: 600; cursor: pointer;">Selesai</button>` : ''}
                <button class="btn-danger btn-delete" style="padding: 0.35rem 0.75rem; font-size: 0.75rem; border-radius: 6px; border: none; font-weight: 600; cursor: pointer;">Hapus</button>
            </td>
        `;
        
        const btnComplete = tr.querySelector('.btn-complete');
        if (btnComplete) {
            btnComplete.addEventListener('click', () => completeOrder(order.order_id || order.id));
        }
        tr.querySelector('.btn-delete').addEventListener('click', () => deleteOrder(order.order_id || order.id));
        
        tbody.appendChild(tr);
    });
}

async function completeOrder(id) {
    if (confirm('Tandai pesanan ini sebagai selesai?')) {
        try {
            const res = await fetch(`${API_URL}/orders/${id}/status`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: 'Selesai' })
            });
            if (res.ok) {
                alert('Pesanan berhasil diselesaikan!');
                fetchOrders();
            } else {
                const data = await res.json();
                alert(data.error || 'Gagal menyelesaikan pesanan');
            }
        } catch (error) {
            console.error('Error completing order:', error);
        }
    }
}

async function deleteOrder(id) {
    if (confirm('Yakin ingin menghapus pesanan ini secara permanen dari database?')) {
        try {
            const res = await fetch(`${API_URL}/orders/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (res.ok) {
                alert('Pesanan berhasil dihapus!');
                fetchOrders();
            } else {
                const data = await res.json();
                alert(data.error || 'Gagal menghapus pesanan');
            }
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

        const nameEl = document.getElementById('top-admin-name');
        if (nameEl) nameEl.textContent = data.user.name || 'Admin';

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
