require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const { rateLimit } = require('express-rate-limit');

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'paris-ponsel-secret-key-999';

// ======= MIDTRANS PAYMENT SETUP =======
const midtransClient = require('midtrans-client');
const snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY,
});
console.log(`✅ Midtrans Snap initialized (${process.env.MIDTRANS_IS_PRODUCTION === 'true' ? 'PRODUCTION' : 'SANDBOX'} mode).`);

// ======= NODEMAILER EMAIL SETUP =======
let emailTransporter = null;
try {
    const nodemailer = require('nodemailer');
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        emailTransporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        console.log('✅ Email transporter initialized.');
    } else {
        console.warn('⚠️  Email tidak dikonfigurasi. Set EMAIL_USER dan EMAIL_PASS di .env untuk aktifkan notifikasi.');
    }
} catch(e) {
    console.warn('⚠️  nodemailer belum terinstall.');
}

// Setup Multer Storage for public/uploads
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const safeName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, safeName)
  }
});

// Validasi tipe file (hanya gambar) dan ukuran max 5MB
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Hanya file gambar yang diizinkan (JPG, PNG, WEBP, dll)'));
    }
    cb(null, true);
  }
});

// CORS: hanya izinkan dari frontend URL yang dikonfigurasi
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000', // Admin panel
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin ${origin} tidak diizinkan`));
    }
  },
  credentials: true
}));
app.use(express.json());

// Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak request. Coba lagi dalam 15 menit.' }
});
const paymentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Terlalu banyak percobaan pembayaran. Coba lagi dalam 15 menit.' }
});
const shippingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Terlalu banyak request pengiriman. Coba lagi dalam 1 menit.' }
});
app.use('/api/', generalLimiter);
app.use('/api/payment/create-transaction', paymentLimiter);
app.use('/api/shipping/cost', shippingLimiter);
app.use(express.static(path.join(__dirname, 'public')));

// Local Authentication Middleware
const requireAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }
    
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
};

// Admin Authentication Middleware
const requireAdmin = (req, res, next) => {
    requireAuth(req, res, () => {
        if (req.user && req.user.role === 'admin') {
            next();
        } else {
            return res.status(403).json({ error: 'Forbidden: Admin access required' });
        }
    });
};

// Generate Random Alphanumeric String
const generateRandomString = (length) => {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

// ======= AUTH ENDPOINTS =======
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email sudah terdaftar.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const role = email.includes('admin') ? 'admin' : 'customer';
    
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role }
    });
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET);
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { 
          full_name: user.name || email.split('@')[0],
          phone: user.phone || '',
          address: user.address || ''
        },
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal melakukan pendaftaran.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Email atau password salah.' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email atau password salah.' });
    }
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { 
          full_name: user.name || email.split('@')[0],
          phone: user.phone || '',
          address: user.address || ''
        },
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal masuk.' });
  }
});

app.post('/api/auth/google-login', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required.' });
    }

    // Verifikasi token via endpoint tokeninfo Google
    const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
    if (!googleRes.ok) {
      return res.status(400).json({ error: 'Token Google tidak valid.' });
    }

    const payload = await googleRes.json();
    const { email, name } = payload;
    if (!email) {
      return res.status(400).json({ error: 'Email tidak ditemukan dari akun Google.' });
    }

    // Cari atau buat pengguna di database
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const randomPassword = crypto.randomBytes(16).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      const role = email.includes('admin') ? 'admin' : 'customer';

      user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name: name || email.split('@')[0],
          role
        }
      });
    }

    // Buat JWT token
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { 
          full_name: user.name || email.split('@')[0],
          phone: user.phone || '',
          address: user.address || ''
        },
        role: user.role
      }
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(500).json({ error: 'Gagal autentikasi Google.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan.' });
    }
    res.json({
      user: {
        id: user.id,
        email: user.email,
        user_metadata: { 
          full_name: user.name || user.email.split('@')[0],
          phone: user.phone || '',
          address: user.address || ''
        },
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendapatkan data profile.' });
  }
});

app.put('/api/auth/profile', requireAuth, async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    const currentUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!currentUser) {
      return res.status(404).json({ error: 'User tidak ditemukan.' });
    }

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name;
    }

    if (phone !== undefined) {
      updateData.phone = phone;
    }

    if (address !== undefined) {
      updateData.address = address;
    }

    if (email && email !== currentUser.email) {
      const emailExists = await prisma.user.findUnique({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ error: 'Email sudah digunakan oleh akun lain.' });
      }
      updateData.email = email;
    }

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ error: 'Kata sandi minimal harus 6 karakter.' });
      }
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData
    });

    const token = jwt.sign(
      { id: updatedUser.id, email: updatedUser.email, role: updatedUser.role, name: updatedUser.name },
      JWT_SECRET
    );

    res.json({
      message: 'Profil berhasil diperbarui.',
      token,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        user_metadata: { 
          full_name: updatedUser.name || updatedUser.email.split('@')[0],
          phone: updatedUser.phone || '',
          address: updatedUser.address || ''
        },
        role: updatedUser.role
      }
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ error: 'Gagal memperbarui profil.' });
  }
});

// ======= HEALTH CHECK =======
app.get('/api/ping', async (req, res) => {
  res.json({
    status: 'ok',
    database: 'sqlite',
    timestamp: new Date()
  });
});

// ======= PRODUCTS API =======
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error fetching product' });
  }
});

app.post('/api/products', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, price, description, category, brand } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Nama dan harga wajib diisi.' });
    }
    if (isNaN(Number(price))) {
      return res.status(400).json({ error: 'Harga harus berupa angka.' });
    }
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const product = await prisma.product.create({
      data: {
        name,
        price: Number(price),
        description,
        category,
        brand,
        imageUrl
      }
    });
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const existingProduct = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existingProduct) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const { name, price, description, category, brand } = req.body;
    if (price !== undefined && isNaN(Number(price))) {
      return res.status(400).json({ error: 'Harga harus berupa angka.' });
    }

    const updateData = {
      name,
      price: price ? Number(price) : undefined,
      description,
      category,
      brand
    };

    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
      // Hapus gambar lama jika ada dan bukan URL eksternal
      if (existingProduct.imageUrl && existingProduct.imageUrl.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, 'public', existingProduct.imageUrl);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData
    });
    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    const existingProduct = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existingProduct) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    // Hapus gambar jika ada
    if (existingProduct.imageUrl && existingProduct.imageUrl.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, 'public', existingProduct.imageUrl);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ======= ORDERS API =======
app.get('/api/orders', requireAuth, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({ orderBy: { date: 'desc' } });
    const mapped = orders.map(o => ({
      order_id: o.orderId,
      customer_name: o.customerName,
      customer_email: o.customerEmail,
      total_amount: o.totalAmount,
      payment_status: o.paymentStatus,
      snap_token: o.snapToken,
      status: o.status,
      date: o.date,
      shipping_cost: o.shippingCost,
      shipping_courier: o.shippingCourier,
      shipping_service: o.shippingService,
      shipping_etd: o.shippingEtd,
      destination_city: o.destinationCity,
      items: JSON.parse(o.items)
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

app.get('/api/my-orders', requireAuth, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerEmail: req.user.email },
      orderBy: { date: 'desc' }
    });
    const mapped = orders.map(o => ({
      order_id: o.orderId,
      customer_name: o.customerName,
      customer_email: o.customerEmail,
      total_amount: o.totalAmount,
      payment_status: o.paymentStatus,
      snap_token: o.snapToken,
      status: o.status,
      date: o.date,
      shipping_cost: o.shippingCost,
      shipping_courier: o.shippingCourier,
      shipping_service: o.shippingService,
      shipping_etd: o.shippingEtd,
      destination_city: o.destinationCity,
      items: JSON.parse(o.items)
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load orders' });
  }
});

app.post('/api/orders', requireAuth, async (req, res) => {
  try {
    const orderData = req.body;
    const order = await prisma.order.create({
      data: {
        orderId: orderData.order_id,
        customerName: orderData.customer_name,
        customerEmail: orderData.customer_email,
        totalAmount: Number(orderData.total_amount),
        status: orderData.status || 'Pending',
        items: JSON.stringify(orderData.items),
        paymentStatus: orderData.payment_status || 'pending',
        snapToken: orderData.snap_token || null,
        shippingCost: orderData.shipping_cost ? Number(orderData.shipping_cost) : 0,
        shippingCourier: orderData.shipping_courier || null,
        shippingService: orderData.shipping_service || null,
        shippingEtd: orderData.shipping_etd || null,
        destinationCity: orderData.destination_city || null
      }
    });
    res.status(201).json({ message: 'Order created successfully', orderId: order.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.delete('/api/orders/:id', requireAuth, async (req, res) => {
  try {
    // Note: SQLite ID uses generated uuid. First check by id. If fail, check by order_id.
    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { id: req.params.id },
          { orderId: req.params.id }
        ]
      }
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    await prisma.order.delete({ where: { id: order.id } });
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

// ======= SELLS API =======
app.get('/api/sells', async (req, res) => {
  try {
    const sells = await prisma.sellRequest.findMany({ orderBy: { date: 'desc' } });
    const mapped = sells.map(s => ({
      id: s.id,
      date: s.date,
      brand: s.brand,
      model: s.model,
      capacity: s.capacity,
      condition: s.condition,
      status: s.status,
      image_filename: s.imageFilename,
      estimated_price: s.estimatedPrice,
      offered_price: s.offeredPrice,
      seller_email: s.sellerEmail,
      notes: s.notes
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load sell requests' });
  }
});

app.get('/api/my-sells', requireAuth, async (req, res) => {
  try {
    const sells = await prisma.sellRequest.findMany({
      where: { sellerEmail: req.user.email },
      orderBy: { date: 'desc' }
    });
    const mapped = sells.map(s => ({
      id: s.id,
      date: s.date,
      brand: s.brand,
      model: s.model,
      capacity: s.capacity,
      condition: s.condition,
      status: s.status,
      image_filename: s.imageFilename,
      estimated_price: s.estimatedPrice,
      offered_price: s.offeredPrice,
      seller_email: s.sellerEmail,
      notes: s.notes
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load my sell requests' });
  }
});

app.post('/api/sells', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const sellData = { ...req.body };
    const imageFilename = req.file ? req.file.filename : null;
    const sell = await prisma.sellRequest.create({
      data: {
        brand: sellData.brand,
        model: sellData.model,
        capacity: sellData.capacity,
        condition: sellData.condition,
        status: sellData.status || 'Pending',
        imageFilename: imageFilename,
        estimatedPrice: sellData.estimated_price ? Number(sellData.estimated_price) : null,
        offeredPrice: sellData.offered_price ? Number(sellData.offered_price) : null,
        sellerEmail: req.user.email,
        notes: sellData.notes || null,
      }
    });
    res.status(201).json({ message: 'Sell request created successfully', sellId: sell.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create sell request' });
  }
});

app.delete('/api/sells/:id', requireAuth, async (req, res) => {
  try {
    await prisma.sellRequest.delete({ where: { id: req.params.id } });
    res.json({ message: 'Sell request deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete sell request' });
  }
});

app.put('/api/sells/:id/offer', async (req, res) => {
  try {
    const { offered_price } = req.body;
    const sell = await prisma.sellRequest.update({
      where: { id: req.params.id },
      data: { offeredPrice: Number(offered_price), status: 'Offered' }
    });
    res.json({ message: 'Offer sent successfully', sellRequest: sell });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send offer' });
  }
});



// ======= ADMIN STATS API =======
// ADMIN API: Dashboard KPI Stats
app.get('/api/admin/stats', requireAuth, async (req, res) => {
    try {
        const [totalProducts, totalOrders, pendingSells] = await Promise.all([
            prisma.product.count(),
            prisma.order.count(),
            prisma.sellRequest.count({ where: { status: 'Pending' } })
        ]);
        res.json({ totalProducts, totalOrders, pendingSells });
    } catch (error) {
        res.status(500).json({ error: 'Failed to load stats' });
    }
});

// ======= SHIPPING API (RAJA ONGKIR) =======
const RAJAONGKIR_BASE_URL = process.env.RAJAONGKIR_BASE_URL || 'https://rajaongkir.komerce.id/api/v1';
const RAJAONGKIR_ORIGIN_CITY_ID = process.env.RAJAONGKIR_ORIGIN_CITY_ID || '49';

const roGet = async (path) => {
  const fullUrl = `${RAJAONGKIR_BASE_URL}${path}`;
  const res = await fetch(fullUrl, {
    headers: {
      'key': process.env.RAJAONGKIR_API_KEY,
      'Accept': 'application/json'
    }
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`RajaOngkir HTTP ${res.status}: ${text.substring(0, 200)}`);
  try { return JSON.parse(text); } catch(e) { throw new Error(`Response bukan JSON: ${text.substring(0, 200)}`); }
};

const roPost = async (path, bodyData) => {
  const fullUrl = `${RAJAONGKIR_BASE_URL}${path}`;
  const res = await fetch(fullUrl, {
    method: 'POST',
    headers: {
      'key': process.env.RAJAONGKIR_API_KEY,
      'content-type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json'
    },
    body: new URLSearchParams(bodyData).toString()
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`RajaOngkir HTTP ${res.status}: ${text.substring(0, 200)}`);
  try { return JSON.parse(text); } catch(e) { throw new Error(`Response bukan JSON: ${text.substring(0, 200)}`); }
};

app.get('/api/shipping/provinces', async (req, res) => {
  try {
    const data = await roGet('/destination/province');
    const results = data?.data || data?.rajaongkir?.results || [];
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data provinsi.', details: err.message });
  }
});

app.get('/api/shipping/cities', async (req, res) => {
  try {
    const { province_id } = req.query;
    const path = province_id ? `/destination/city/${province_id}` : '/destination/city/0';
    const data = await roGet(path);
    const results = data?.data || data?.rajaongkir?.results || [];
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kota.', details: err.message });
  }
});

app.post('/api/shipping/cost', async (req, res) => {
  try {
    const { destination, weight, courier } = req.body;
    if (!destination || !weight) {
      return res.status(400).json({ error: 'destination dan weight wajib diisi.' });
    }
    const data = await roPost('/calculate/domestic-cost', {
      origin: RAJAONGKIR_ORIGIN_CITY_ID,
      destination: String(destination),
      weight: Number(weight),
      courier: courier || 'jne'
    });
    const results = data?.data || data?.rajaongkir?.results || [];
    if (!results.length) {
      return res.status(400).json({ error: 'Tidak ada layanan pengiriman tersedia untuk rute ini.' });
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Gagal menghitung ongkos kirim.', details: err.message });
  }
});

app.get('/api/shipping/origin', async (req, res) => {
  try {
    const data = await roGet(`/destination/city/0`);
    const results = data?.data || data?.rajaongkir?.results || [];
    const originCity = results.find(c => c.city_id === RAJAONGKIR_ORIGIN_CITY_ID || c.city_id === Number(RAJAONGKIR_ORIGIN_CITY_ID));
    res.json({ configured_city_id: RAJAONGKIR_ORIGIN_CITY_ID, city_data: originCity || null, all_count: results.length });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kota asal.', details: err.message });
  }
});

// ======= PAYMENT API (MIDTRANS SNAP) =======
app.post('/api/payment/create-transaction', async (req, res) => {
  try {
    const { customerName, customerEmail, items, totalAmount, shippingCost, shippingService, shippingCourier, shippingEtd, destinationCity } = req.body;

    if (!customerEmail || !items || !totalAmount) {
      return res.status(400).json({ error: 'Data transaksi tidak lengkap.' });
    }

    const orderId = `PCL-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(totalAmount),
      },
      customer_details: {
        first_name: customerName || customerEmail.split('@')[0],
        email: customerEmail,
      },
      item_details: [
        ...items.map(item => ({
          id: String(item.id),
          name: item.name.substring(0, 50),
          price: Math.round(item.price),
          quantity: item.qty,
        })),
        ...(shippingCost > 0 ? [{
          id: 'SHIPPING',
          name: `Ongkir ${shippingCourier?.toUpperCase() || ''} ${shippingService || ''}`.trim().substring(0, 50),
          price: Math.round(shippingCost),
          quantity: 1,
        }] : []),
      ],
      callbacks: {
        finish: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-status`,
      },
    };

    const transaction = await snap.createTransaction(parameter);

    await prisma.order.create({
      data: {
        orderId: orderId,
        customerName: customerName || customerEmail.split('@')[0],
        customerEmail: customerEmail,
        totalAmount: Math.round(totalAmount),
        items: JSON.stringify(items),
        paymentStatus: 'pending',
        snapToken: transaction.token,
        status: 'Menunggu Pembayaran',
        shippingCost: shippingCost ? Math.round(shippingCost) : 0,
        shippingCourier: shippingCourier || null,
        shippingService: shippingService || null,
        shippingEtd: shippingEtd || null,
        destinationCity: destinationCity || null
      }
    });

    res.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
      order_id: orderId,
    });
  } catch (err) {
    console.error('Midtrans Error:', err);
    res.status(500).json({ error: 'Gagal membuat transaksi pembayaran.', details: err.message });
  }
});

app.post('/api/payment/notification', async (req, res) => {
  try {
    const notification = await snap.transaction.notification(req.body);
    const { order_id, transaction_status, fraud_status, gross_amount, status_code, signature_key } = notification;

    if (signature_key) {
      const expectedSignature = crypto
        .createHash('sha512')
        .update(order_id + status_code + gross_amount + process.env.MIDTRANS_SERVER_KEY)
        .digest('hex');
      if (expectedSignature !== signature_key) {
        console.warn('⚠️ Signature tidak valid!');
        return res.status(403).json({ error: 'Signature tidak valid' });
      }
    }

    let paymentStatus = 'pending';
    let orderStatus = 'Menunggu Pembayaran';

    if (transaction_status === 'capture') {
      paymentStatus = fraud_status === 'accept' ? 'paid' : 'fraud';
      orderStatus = fraud_status === 'accept' ? 'Pembayaran Diterima' : 'Pembayaran Ditolak (Fraud)';
    } else if (transaction_status === 'settlement') {
      paymentStatus = 'paid';
      orderStatus = 'Pembayaran Diterima';
    } else if (['cancel', 'deny', 'expire'].includes(transaction_status)) {
      paymentStatus = transaction_status;
      orderStatus = transaction_status === 'expire' ? 'Pembayaran Kadaluarsa' : 'Pembayaran Dibatalkan';
    } else if (transaction_status === 'pending') {
      paymentStatus = 'pending';
      orderStatus = 'Menunggu Pembayaran';
    }

    await prisma.order.update({
      where: { orderId: order_id },
      data: { paymentStatus: paymentStatus, status: orderStatus }
    });

    console.log(`📦 Notifikasi Midtrans: ${order_id} → ${paymentStatus}`);
    res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error('Webhook Error:', err);
    res.status(500).json({ error: 'Failed to process notification' });
  }
});

app.get('/api/payment/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await prisma.order.findUnique({ where: { orderId } });
    if (!order) return res.status(404).json({ error: 'Order tidak ditemukan.' });
    res.json({
      order_id: order.orderId,
      payment_status: order.paymentStatus,
      status: order.status,
      total_amount: order.totalAmount,
      customer_name: order.customerName,
      date: order.date
    });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengecek status pembayaran.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
