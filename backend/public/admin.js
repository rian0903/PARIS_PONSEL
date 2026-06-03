// --- Auth state & Fetch interceptor ---
let authToken = null;
const API_URL = 'http://localhost:3000/api';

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
    showLoginModal();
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
        'overview-section': 'Dashboard Overview',
        'products-section': 'Manajemen Produk',
        'orders-section': 'Daftar Pesanan',
        'profile-section': 'Edit Profil'
    };

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (!authToken) return; // Prevent navigation if not logged in

            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            if (topbarTitle) topbarTitle.textContent = sectionTitles[targetId] || 'Dashboard';

            if (targetId === 'overview-section') {
                fetchStats();
            } else if (targetId === 'products-section') {
                fetchProducts();
            } else if (targetId === 'orders-section') {
                fetchOrders();
            } else if (targetId === 'profile-section') {
                loadAdminProfile();
            }
        });
    });

    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
    document.getElementById('admin-profile-form').addEventListener('submit', handleProfileSubmit);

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

    // Check existing session
    const sessionStr = localStorage.getItem('paris_ponsel_admin_session');
    if (sessionStr) {
        try {
            const session = JSON.parse(sessionStr);
            authToken = session.token;
            if (authToken) {
                hideLoginModal();
                fetchStats();
            } else {
                showLoginModal();
            }
        } catch (e) {
            showLoginModal();
        }
    } else {
        showLoginModal();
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
        localStorage.setItem('paris_ponsel_admin_session', JSON.stringify({
            token: data.token,
            user: data.user
        }));

        hideLoginModal();
        fetchStats();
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
        handleUnauthorized();
    }
}


// Helper format harga Rupiah
const formatRupiah = (val) => 'Rp ' + Number(val || 0).toLocaleString('id-ID');

// --- STATS / KPI ---
async function fetchStats() {
    try {
        const res = await fetch(`${API_URL}/admin/stats`);
        const data = await res.json();
        document.getElementById('kpi-products').textContent = data.totalProducts ?? 0;
        document.getElementById('kpi-orders').textContent = data.totalOrders ?? 0;
    } catch (e) {
        console.error('Gagal memuat statistik:', e);
    }
}

// --- Product Logic ---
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
    document.getElementById('prod-id').value = ''; // Empty ID means new product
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

    // Create FormData for multipart/form-data upload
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
            // Edit existing
            await fetch(`${API_URL}/products/${id}`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // Create new
            await fetch(`${API_URL}/products`, {
                method: 'POST',
                body: formData
            });
        }

        closeModal('product-modal');
        fetchProducts(); // Refresh list
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Gagal menyimpan produk');
    }
}

async function deleteProduct(id) {
    if (confirm('Yakin ingin menghapus produk ini?')) {
        try {
            await fetch(`${API_URL}/products/${id}`, {
                method: 'DELETE'
            });
            fetchProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Gagal menghapus produk');
        }
    }
}

// --- Order Logic ---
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
        // Assume order structure based on general e-commerce
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.date ? new Date(order.date).toLocaleString('id-ID') : '-'}</td>
            <td>${order.customerName || 'Anonim'} <br> <small>${order.customerEmail || ''}</small></td>
            <td>${formatRupiah(order.total_amount || order.totalAmount || 0)}</td>
            <td><span style="padding: 4px 8px; background: #FEF3C7; color: #D97706; border-radius: 4px; font-size: 0.8em;">${order.status || 'Pending'}</span></td>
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

// --- Profile Logic ---
async function loadAdminProfile() {
    try {
        const response = await fetch(`${API_URL}/auth/me`);
        const data = await response.json();
        if (response.ok && data.user) {
            document.getElementById('profile-name').value = data.user.user_metadata.full_name || '';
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
    msgEl.style.color = 'var(--text-main)';
    
    const bodyData = { name, email };
    if (password) {
        bodyData.password = password;
    }

    try {
        const res = await fetch(`${API_URL}/auth/profile`, {
            method: 'PUT',
            body: JSON.stringify(bodyData)
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Gagal memperbarui profil.');
        }

        // Update token and localStorage
        authToken = data.token;
        localStorage.setItem('paris_ponsel_admin_session', JSON.stringify({
            token: data.token,
            user: data.user
        }));

        msgEl.textContent = '✅ Profil berhasil diperbarui!';
        msgEl.style.color = '#10B981';
        msgEl.style.display = 'block';
        document.getElementById('profile-password').value = '';
    } catch (err) {
        msgEl.textContent = '❌ ' + err.message;
        msgEl.style.color = '#EF4444';
        msgEl.style.display = 'block';
    }
}

