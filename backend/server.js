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

// Validasi tipe file (hanya gambar) dan ukuran max 10MB
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Hanya file gambar yang diizinkan (JPG, PNG, WEBP, dll)'));
    }
    cb(null, true);
  }
});

// CORS: hanya izinkan dari frontend URL yang dikonfigurasi.
// FRONTEND_URLS dapat diisi comma-separated untuk domain tambahan.
const normalizeOrigin = (url) => url ? url.replace(/\/$/, '') : url;
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  ...(process.env.FRONTEND_URLS || '').split(','),
  'http://localhost:5185',
  'http://localhost:5174',
  'http://localhost:3000', // Admin panel
].map((origin) => normalizeOrigin(origin.trim())).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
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

    // Verifikasi token via endpoint tokeninfo Google (menggunakan https native untuk menghindari bug undici fetch di docker/WSL)
    const googleVerifyRes = await new Promise((resolve) => {
      const https = require('https');
      const { URL } = require('url');
      const parsedUrl = new URL(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 443,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        family: 4 // Force IPv4 to completely bypass Docker IPv6 timeouts
      };
      https.get(options, (googleRes) => {
        let data = '';
        googleRes.on('data', (chunk) => { data += chunk; });
        googleRes.on('end', () => {
          resolve({
            ok: googleRes.statusCode >= 200 && googleRes.statusCode < 300,
            status: googleRes.statusCode,
            data: data
          });
        });
      }).on('error', (err) => {
        resolve({ ok: false, error: err });
      });
    });

    if (!googleVerifyRes.ok) {
      if (googleVerifyRes.error) {
        throw googleVerifyRes.error;
      }
      return res.status(400).json({ error: 'Token Google tidak valid.' });
    }

    const payload = JSON.parse(googleVerifyRes.data);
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
    const products = await prisma.product.findMany({
      include: {
        variants: true,
        flashSales: true
      }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        variants: true,
        flashSales: true
      }
    });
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
    const { name, price, description, category, brand, stock, lowStockLimit, curationTag, imageUrl: bodyImageUrl } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Nama dan harga wajib diisi.' });
    }
    if (isNaN(Number(price))) {
      return res.status(400).json({ error: 'Harga harus berupa angka.' });
    }
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (bodyImageUrl || null);
    const product = await prisma.product.create({
      data: {
        name,
        price: Number(price),
        description,
        category,
        brand,
        imageUrl,
        stock: stock !== undefined ? Number(stock) : 10,
        lowStockLimit: lowStockLimit !== undefined ? Number(lowStockLimit) : 3,
        curationTag: curationTag || null
      }
    });
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const existingProduct = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existingProduct) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const { name, price, description, category, brand, stock, lowStockLimit, curationTag, imageUrl: bodyImageUrl } = req.body;
    if (price !== undefined && isNaN(Number(price))) {
      return res.status(400).json({ error: 'Harga harus berupa angka.' });
    }

    const updateData = {
      name,
      price: price ? Number(price) : undefined,
      description,
      category,
      brand,
      stock: stock !== undefined ? Number(stock) : undefined,
      lowStockLimit: lowStockLimit !== undefined ? Number(lowStockLimit) : undefined,
      curationTag: curationTag !== undefined ? curationTag : undefined
    };

    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
      // Hapus gambar lama secara async jika ada dan bukan URL eksternal
      if (existingProduct.imageUrl && existingProduct.imageUrl.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, 'public', existingProduct.imageUrl);
        fs.promises.unlink(oldPath).catch(() => {});
      }
    } else if (bodyImageUrl !== undefined) {
      updateData.imageUrl = bodyImageUrl || null;
      // Hapus gambar lama secara async jika ada dan bukan URL eksternal
      if (existingProduct.imageUrl && existingProduct.imageUrl.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, 'public', existingProduct.imageUrl);
        fs.promises.unlink(oldPath).catch(() => {});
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

    // Hapus gambar jika ada secara async
    if (existingProduct.imageUrl && existingProduct.imageUrl.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, 'public', existingProduct.imageUrl);
      fs.promises.unlink(imgPath).catch(() => {});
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

    // Mark active cart activity as converted
    if (orderData.customer_email) {
      await prisma.cartActivity.updateMany({
        where: { userEmail: orderData.customer_email, isConverted: false },
        data: { isConverted: true }
      });
    }

    // Decrease stock levels of products/variants purchased
    try {
      const items = orderData.items;
      if (Array.isArray(items)) {
        for (const item of items) {
          const qty = item.quantity ? Number(item.quantity) : 1;
          if (item.variantId) {
            const variant = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
            if (variant) {
              await prisma.productVariant.update({
                where: { id: item.variantId },
                data: { stock: Math.max(0, variant.stock - qty) }
              });
            }
          } else {
            const prodId = item.id || item.productId;
            if (prodId) {
              const product = await prisma.product.findUnique({ where: { id: prodId } });
              if (product) {
                await prisma.product.update({
                  where: { id: prodId },
                  data: { stock: Math.max(0, product.stock - qty) }
                });
              }
            }
          }
        }
      }
    } catch (stockErr) {
      console.error('Failed to update stock levels on order:', stockErr);
    }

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

app.put('/api/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { id: req.params.id },
          { orderId: req.params.id }
        ]
      }
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { status }
    });
    res.json({ message: 'Order status updated successfully', order: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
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

// In-memory cache for RajaOngkir provinces and cities to improve responsiveness
let provincesCache = null;
const citiesCache = {};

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
    let results = provincesCache;
    if (!results) {
      const data = await roGet('/destination/province');
      results = data?.data || data?.rajaongkir?.results || [];
      provincesCache = results;
    }
    // Map to normalized id and name expected by frontend
    const mapped = results.map(p => ({
      id: p.province_id || p.id,
      name: p.province || p.name
    }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data provinsi.', details: err.message });
  }
});

app.get('/api/shipping/cities', async (req, res) => {
  try {
    const provinceId = req.query.province_id || '0';
    let results = citiesCache[provinceId];
    if (!results) {
      const path = provinceId !== '0' ? `/destination/city/${provinceId}` : '/destination/city/0';
      const data = await roGet(path);
      results = data?.data || data?.rajaongkir?.results || [];
      citiesCache[provinceId] = results;
    }
    // Map to normalized id and name expected by frontend
    const mapped = results.map(c => ({
      id: c.city_id || c.id,
      name: c.city_name ? `${c.type || ''} ${c.city_name}`.trim() : c.name
    }));
    res.json(mapped);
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
    let results = citiesCache['0'];
    if (!results) {
      const data = await roGet(`/destination/city/0`);
      results = data?.data || data?.rajaongkir?.results || [];
      citiesCache['0'] = results;
    }
    const originCity = results.find(c => c.city_id === RAJAONGKIR_ORIGIN_CITY_ID || c.city_id === Number(RAJAONGKIR_ORIGIN_CITY_ID));
    res.json({ configured_city_id: RAJAONGKIR_ORIGIN_CITY_ID, city_data: originCity || null, all_count: results.length });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kota asal.', details: err.message });
  }
});

// ======= PAYMENT API (MIDTRANS SNAP) =======
app.post('/api/payment/create-transaction', async (req, res) => {
  try {
    const { customerName, customerEmail, items, totalAmount, shippingCost, shippingService, shippingCourier, shippingEtd, destinationCity, couponCode } = req.body;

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

    if (couponCode) {
      try {
        const coupon = await prisma.coupon.findUnique({
          where: { code: couponCode.toUpperCase().trim() }
        });
        if (coupon && coupon.isActive && coupon.usedCount < coupon.quota) {
          await prisma.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } }
          });
        }
      } catch (err) {
        console.error('Failed to update coupon usage count:', err);
      }
    }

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

// ======= BANNERS API =======
app.get('/api/banners', async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' }
    });
    res.json(banners);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch banners' });
  }
});

app.post('/api/banners', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, linkUrl, order, isActive, imageUrl: bodyImageUrl } = req.body;
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (bodyImageUrl) {
      imageUrl = bodyImageUrl;
    }

    if (!imageUrl) {
      return res.status(400).json({ error: 'Gambar banner (file atau URL) wajib diisi.' });
    }

    const banner = await prisma.banner.create({
      data: {
        title,
        imageUrl,
        linkUrl,
        order: order ? Number(order) : 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true
      }
    });
    res.status(201).json(banner);
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ error: 'Failed to create banner' });
  }
});

app.delete('/api/banners/:id', requireAdmin, async (req, res) => {
  try {
    const existingBanner = await prisma.banner.findUnique({ where: { id: req.params.id } });
    if (existingBanner && existingBanner.imageUrl && existingBanner.imageUrl.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, 'public', existingBanner.imageUrl);
      fs.promises.unlink(imgPath).catch(() => {});
    }
    await prisma.banner.delete({ where: { id: req.params.id } });
    res.json({ message: 'Banner deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete banner' });
  }
});

// ======= THEMES API =======
app.get('/api/theme', async (req, res) => {
  try {
    let theme = await prisma.themeSetting.findFirst({
      where: { isActive: true }
    });
    if (!theme) {
      theme = {
        primaryColor: '#00E5FF',
        secondaryColor: '#00838F',
        seasonTheme: 'default'
      };
    }
    res.json(theme);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch theme' });
  }
});

app.post('/api/theme', requireAdmin, async (req, res) => {
  try {
    const { primaryColor, secondaryColor, seasonTheme } = req.body;
    // Deactivate existing active themes
    await prisma.themeSetting.updateMany({
      data: { isActive: false }
    });
    const theme = await prisma.themeSetting.create({
      data: {
        primaryColor: primaryColor || '#00E5FF',
        secondaryColor: secondaryColor || '#00838F',
        seasonTheme: seasonTheme || 'default',
        isActive: true
      }
    });
    res.json(theme);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save theme' });
  }
});

// ======= FLASH SALES API =======
app.get('/api/flash-sales', async (req, res) => {
  try {
    const now = new Date();
    const flashSales = await prisma.flashSale.findMany({
      where: {
        isActive: true,
        startTime: { lte: now },
        endTime: { gte: now }
      },
      include: {
        product: true
      }
    });
    res.json(flashSales);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch flash sales' });
  }
});

app.post('/api/flash-sales', requireAdmin, async (req, res) => {
  try {
    const { productId, flashPrice, startTime, endTime } = req.body;
    if (!productId || flashPrice === undefined || !startTime || !endTime) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    const flashSale = await prisma.flashSale.create({
      data: {
        productId,
        flashPrice: Number(flashPrice),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        isActive: true
      }
    });
    res.status(201).json(flashSale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create flash sale' });
  }
});

app.delete('/api/flash-sales/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.flashSale.delete({ where: { id: req.params.id } });
    res.json({ message: 'Flash sale deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete flash sale' });
  }
});

// ======= BUNDLES API =======
app.get('/api/bundles', async (req, res) => {
  try {
    const bundles = await prisma.bundle.findMany({
      where: { isActive: true }
    });
    res.json(bundles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bundles' });
  }
});

app.post('/api/bundles', requireAdmin, async (req, res) => {
  try {
    const { name, description, productIds, packagePrice } = req.body;
    if (!name || !productIds || packagePrice === undefined) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    const bundle = await prisma.bundle.create({
      data: {
        name,
        description,
        productIds: typeof productIds === 'string' ? productIds : JSON.stringify(productIds),
        packagePrice: Number(packagePrice),
        isActive: true
      }
    });
    res.status(201).json(bundle);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create bundle' });
  }
});

app.delete('/api/bundles/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.bundle.delete({ where: { id: req.params.id } });
    res.json({ message: 'Bundle deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete bundle' });
  }
});

// ======= COUPONS API =======
app.get('/api/coupons', requireAdmin, async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({});
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

app.post('/api/coupons', requireAdmin, async (req, res) => {
  try {
    const { code, discountType, discountValue, minSpend, quota, expiryDate } = req.body;
    if (!code || !discountType || discountValue === undefined || !expiryDate) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase().trim(),
        discountType,
        discountValue: Number(discountValue),
        minSpend: minSpend ? Number(minSpend) : 0,
        quota: quota ? Number(quota) : 100,
        expiryDate: new Date(expiryDate),
        isActive: true
      }
    });
    res.status(201).json(coupon);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

app.post('/api/coupons/apply', async (req, res) => {
  try {
    const { code, totalSpend } = req.body;
    if (!code) return res.status(400).json({ error: 'Coupon code is required' });
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() }
    });
    if (!coupon || !coupon.isActive) {
      return res.status(400).json({ error: 'Kupon tidak valid atau tidak aktif.' });
    }
    if (new Date() > new Date(coupon.expiryDate)) {
      return res.status(400).json({ error: 'Kupon telah kadaluarsa.' });
    }
    if (coupon.usedCount >= coupon.quota) {
      return res.status(400).json({ error: 'Kuota kupon telah habis.' });
    }
    if (totalSpend && Number(totalSpend) < coupon.minSpend) {
      return res.status(400).json({ error: `Minimal belanja untuk menggunakan kupon ini adalah Rp${coupon.minSpend}.` });
    }
    res.json({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal memproses kupon.' });
  }
});

app.delete('/api/coupons/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
});

// ======= REVIEWS API =======
app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { product: true }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { productId: req.params.id, isApproved: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

app.post('/api/products/:id/reviews', async (req, res) => {
  try {
    const { rating, comment, customerName, customerEmail, imageUrl } = req.body;
    if (!rating || !comment || !customerName || !customerEmail) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    const review = await prisma.review.create({
      data: {
        productId: req.params.id,
        rating: Number(rating),
        comment,
        customerName,
        customerEmail,
        imageUrl: imageUrl || null,
        isApproved: false // Requires admin moderation
      }
    });
    res.status(201).json({ message: 'Ulasan Anda berhasil dikirim dan menunggu moderasi admin.', review });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengirimkan ulasan' });
  }
});

app.get('/api/reviews/pending', requireAdmin, async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: false },
      include: { product: true }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending reviews' });
  }
});

app.put('/api/reviews/:id/approve', requireAdmin, async (req, res) => {
  try {
    const review = await prisma.review.update({
      where: { id: req.params.id },
      data: { isApproved: true }
    });
    res.json({ message: 'Review approved successfully', review });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve review' });
  }
});

app.delete('/api/reviews/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.review.delete({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
});

// ======= VARIANTS API =======
app.post('/api/products/:id/variants', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, stock, price, imageUrl: bodyImageUrl } = req.body;
    if (!name || stock === undefined) {
      return res.status(400).json({ error: 'Variant name and stock are required' });
    }
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (bodyImageUrl) {
      imageUrl = bodyImageUrl;
    }

    const variant = await prisma.productVariant.create({
      data: {
        productId: req.params.id,
        name,
        stock: Number(stock),
        price: price ? Number(price) : null,
        imageUrl: imageUrl
      }
    });
    res.status(201).json(variant);
  } catch (error) {
    console.error('Create variant error:', error);
    res.status(500).json({ error: 'Failed to create variant' });
  }
});

app.delete('/api/products/variants/:variantId', requireAdmin, async (req, res) => {
  try {
    const existingVariant = await prisma.productVariant.findUnique({ where: { id: req.params.variantId } });
    if (existingVariant && existingVariant.imageUrl && existingVariant.imageUrl.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, 'public', existingVariant.imageUrl);
      fs.promises.unlink(imgPath).catch(() => {});
    }
    await prisma.productVariant.delete({ where: { id: req.params.variantId } });
    res.json({ message: 'Variant deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete variant' });
  }
});

// ======= ANALYTICS & ABANDONED CART API =======
app.post('/api/analytics/cart', async (req, res) => {
  try {
    const { cartActivityId, userEmail, items, isConverted } = req.body;
    if (!items) return res.status(400).json({ error: 'Items are required' });

    const itemsStr = typeof items === 'string' ? items : JSON.stringify(items);
    
    let activity = null;

    // 1. Try to find by activity ID first if provided
    if (cartActivityId) {
      try {
        const existing = await prisma.cartActivity.findUnique({
          where: { id: cartActivityId }
        });
        if (existing) {
          activity = await prisma.cartActivity.update({
            where: { id: existing.id },
            data: {
              items: itemsStr,
              userEmail: userEmail || existing.userEmail, // graduate guest to user if logged in
              isConverted: isConverted !== undefined ? Boolean(isConverted) : existing.isConverted
            }
          });
        }
      } catch (err) {
        console.warn('Error querying cartActivityId:', err);
      }
    }

    // 2. If not found by ID, but userEmail is provided, check if they have an active unconverted cart
    if (!activity && userEmail) {
      const existing = await prisma.cartActivity.findFirst({
        where: { userEmail, isConverted: false }
      });
      if (existing) {
        activity = await prisma.cartActivity.update({
          where: { id: existing.id },
          data: {
            items: itemsStr,
            isConverted: isConverted !== undefined ? Boolean(isConverted) : false
          }
        });
      }
    }

    // 3. Otherwise, create a new cart activity
    if (!activity) {
      activity = await prisma.cartActivity.create({
        data: {
          userEmail: userEmail || null,
          items: itemsStr,
          isConverted: isConverted !== undefined ? Boolean(isConverted) : false
        }
      });
    }

    res.json(activity);
  } catch (error) {
    console.error('Cart Activity log error:', error);
    res.status(500).json({ error: 'Failed to log cart activity' });
  }
});

app.delete('/api/admin/abandoned-carts/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.cartActivity.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Cart activity deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete cart activity' });
  }
});

app.get('/api/admin/analytics', requireAdmin, async (req, res) => {
  try {
    // 1. Abandoned Carts (carts updated but not converted)
    const abandonedCarts = await prisma.cartActivity.findMany({
      where: { isConverted: false },
      orderBy: { updatedAt: 'desc' }
    });

    // 2. Popular Products Calculation
    const orders = await prisma.order.findMany({});
    const productFrequency = {};
    orders.forEach(order => {
      try {
        const items = JSON.parse(order.items);
        items.forEach(item => {
          const id = item.id || item.productId;
          const name = item.name;
          if (id) {
            if (!productFrequency[id]) {
              productFrequency[id] = { id, name, count: 0, revenue: 0 };
            }
            productFrequency[id].count += item.quantity || 1;
            productFrequency[id].revenue += (item.price || 0) * (item.quantity || 1);
          }
        });
      } catch (e) {
        // Skip malformed order items JSON
      }
    });

    const popularProducts = Object.values(productFrequency).sort((a, b) => b.count - a.count);

    // 3. KPI Statistics
    const [totalProducts, totalOrders, pendingSells] = await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.sellRequest.count({ where: { status: 'Pending' } })
    ]);

    const totalCarts = await prisma.cartActivity.count();
    const convertedCarts = await prisma.cartActivity.count({ where: { isConverted: true } });
    const conversionRate = totalCarts > 0 ? ((convertedCarts / totalCarts) * 100).toFixed(1) : '0';

    res.json({
      totalProducts,
      totalOrders,
      pendingSells,
      totalAbandonedCarts: abandonedCarts.length,
      conversionRate,
      abandonedCarts,
      popularProducts
    });
  } catch (error) {
    console.error('Analytics load error:', error);
    res.status(500).json({ error: 'Failed to load analytics data' });
  }
});


// ======= THEME API =======
const siteSettingsPath = path.join(__dirname, 'data', 'site_settings.json');

const defaultSiteSettings = {
  defaultTheme: 'bright',
  showThemeSwitcher: true,
  cartAutoDeleteHours: 0, // 0 = disabled / manual delete only
  primaryColor: null,
  secondaryColor: null,
  seasonTheme: 'default',
  brandHighlight: [
    { id: 'apple', name: 'Apple', logo: 'apple', active: true },
    { id: 'samsung', name: 'Samsung', logo: 'smartphone', active: true },
    { id: 'xiaomi', name: 'Xiaomi', logo: 'smartphone', active: true },
    { id: 'oppo', name: 'Oppo', logo: 'smartphone', active: true },
    { id: 'vivo', name: 'Vivo', logo: 'smartphone', active: true }
  ],
  categoryNavigation: ['phones', 'tablet', 'laptop', 'console', 'accessories', 'smarthome'],
  footer: {
    aboutText: 'Paris Ponsel Premium - Marketplace Elektronik Terpercaya dengan garansi resmi dan servis cepat 24 jam.',
    facebook: 'https://facebook.com/parisponsel',
    instagram: 'https://instagram.com/parisponsel',
    twitter: 'https://twitter.com/parisponsel',
    whatsapp: 'https://wa.me/6281234567890',
    playstoreLink: '',
    appstoreLink: ''
  },
  promoPopup: {
    show: true,
    badgeText: '💥 PENAWARAN EKSKLUSIF',
    title: 'Spesial Untukmu Hari Ini!',
    desc: 'Dapatkan gratis ongkos kirim ke seluruh Indonesia dengan kode kupon:',
    couponCode: 'ONGKIRGRATIS'
  },
  whyUs: [
    { id: 1, title: '100% Original', desc: 'Semua produk bergaransi resmi & tersertifikasi original dari brand.', icon: 'verified' },
    { id: 2, title: 'Pengiriman Cepat', desc: 'Pengiriman ke seluruh Indonesia dengan estimasi 1–5 hari kerja.', icon: 'local_shipping' },
    { id: 3, title: 'Layanan 24/7', desc: 'Tim customer service siap membantu kapan saja via WhatsApp & chat.', icon: 'support_agent' },
    { id: 4, title: 'Transaksi Aman', desc: 'Pembayaran dilindungi teknologi enkripsi terbaru untuk keamanan Anda.', icon: 'lock' }
  ]
};

let siteSettings = defaultSiteSettings;

function loadSiteSettings() {
  try {
    if (fs.existsSync(siteSettingsPath)) {
      const data = fs.readFileSync(siteSettingsPath, 'utf8');
      siteSettings = { ...defaultSiteSettings, ...JSON.parse(data) };
    } else {
      fs.writeFileSync(siteSettingsPath, JSON.stringify(defaultSiteSettings, null, 2), 'utf8');
    }
  } catch (error) {
    console.error('Failed to load site settings:', error);
  }
}

async function saveSiteSettings() {
  try {
    await fs.promises.writeFile(siteSettingsPath, JSON.stringify(siteSettings, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to save site settings:', error);
  }
}

loadSiteSettings();

// Auto-cleanup for abandoned carts
async function autoCleanupAbandonedCarts() {
  try {
    const hours = Number(siteSettings.cartAutoDeleteHours || 0);
    if (hours > 0) {
      const threshold = new Date(Date.now() - hours * 60 * 60 * 1000);
      const deleted = await prisma.cartActivity.deleteMany({
        where: {
          isConverted: false,
          updatedAt: { lt: threshold }
        }
      });
      if (deleted.count > 0) {
        console.log(`🧹 Auto-cleanup: Deleted ${deleted.count} abandoned carts older than ${hours} hours.`);
      }
    }
  } catch (error) {
    console.error('Auto-cleanup failed:', error);
  }
}

// Run cleanup immediately and then every 15 minutes
autoCleanupAbandonedCarts();
setInterval(autoCleanupAbandonedCarts, 15 * 60 * 1000);

app.get('/api/theme', (req, res) => {
  res.json(siteSettings);
});

app.put('/api/theme', requireAdmin, async (req, res) => {
  const { primaryColor, secondaryColor, seasonTheme } = req.body;
  if (primaryColor) siteSettings.primaryColor = primaryColor;
  if (secondaryColor) siteSettings.secondaryColor = secondaryColor;
  if (seasonTheme !== undefined) siteSettings.seasonTheme = seasonTheme;
  await saveSiteSettings();
  res.json(siteSettings);
});

// ======= BANNERS API =======
let bannersData = [];

app.get('/api/banners', async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(banners);
  } catch (error) {
    // Fallback if banner table doesn't exist yet
    res.json(bannersData);
  }
});

// ======= FLASH SALES API =======
app.get('/api/flash-sales', async (req, res) => {
  try {
    const now = new Date();
    const flashSales = await prisma.flashSale.findMany({
      where: {
        isActive: true,
        startTime: { lte: now },
        endTime: { gte: now }
      },
      include: { product: { include: { variants: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(flashSales);
  } catch (error) {
    res.json([]);
  }
});

// ======= REVIEWS PUBLIC API =======
app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: true },
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10
    });
    res.json(reviews);
  } catch (error) {
    res.json([]);
  }
});

// ======= ADMIN SITE SETTINGS API =======
app.get('/api/admin/site-settings', requireAdmin, (req, res) => {
  res.json(siteSettings);
});

app.put('/api/admin/site-settings', requireAdmin, async (req, res) => {
  const { defaultTheme, showThemeSwitcher, primaryColor, secondaryColor, seasonTheme, brandHighlight, categoryNavigation, footer, promoPopup, whyUs, cartAutoDeleteHours } = req.body;
  if (defaultTheme !== undefined && ['dark', 'bright'].includes(defaultTheme)) {
    siteSettings.defaultTheme = defaultTheme;
  }
  if (showThemeSwitcher !== undefined) siteSettings.showThemeSwitcher = Boolean(showThemeSwitcher);
  if (primaryColor !== undefined) siteSettings.primaryColor = primaryColor;
  if (secondaryColor !== undefined) siteSettings.secondaryColor = secondaryColor;
  if (seasonTheme !== undefined) siteSettings.seasonTheme = seasonTheme;
  if (brandHighlight !== undefined && Array.isArray(brandHighlight)) siteSettings.brandHighlight = brandHighlight;
  if (categoryNavigation !== undefined && Array.isArray(categoryNavigation)) siteSettings.categoryNavigation = categoryNavigation;
  if (footer !== undefined && typeof footer === 'object') {
    siteSettings.footer = { ...siteSettings.footer, ...footer };
  }
  if (promoPopup !== undefined && typeof promoPopup === 'object') {
    siteSettings.promoPopup = { ...siteSettings.promoPopup, ...promoPopup };
  }
  if (whyUs !== undefined && Array.isArray(whyUs)) {
    siteSettings.whyUs = whyUs;
  }
  if (cartAutoDeleteHours !== undefined) {
    siteSettings.cartAutoDeleteHours = Number(cartAutoDeleteHours);
  }
  await saveSiteSettings();
  res.json({ message: 'Site settings updated', settings: siteSettings });
});

// ======= HOMEPAGE CONFIG API =======
const homepageConfigPath = path.join(__dirname, 'data', 'homepage_config.json');

const defaultHomepageConfig = {
  sections: ['hero', 'brand', 'flashsale', 'products', 'testimonials', 'whyus'],
  showBrandSection: true,
  showTestimonials: true,
  showWhyUs: true
};

let homepageConfig = defaultHomepageConfig;

function loadHomepageConfig() {
  try {
    if (fs.existsSync(homepageConfigPath)) {
      const data = fs.readFileSync(homepageConfigPath, 'utf8');
      homepageConfig = { ...defaultHomepageConfig, ...JSON.parse(data) };
    } else {
      fs.writeFileSync(homepageConfigPath, JSON.stringify(defaultHomepageConfig, null, 2), 'utf8');
    }
  } catch (error) {
    console.error('Failed to load homepage config:', error);
  }
}

async function saveHomepageConfig() {
  try {
    await fs.promises.writeFile(homepageConfigPath, JSON.stringify(homepageConfig, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to save homepage config:', error);
  }
}

loadHomepageConfig();

app.get('/api/homepage-config', (req, res) => {
  res.json(homepageConfig);
});

app.put('/api/admin/homepage-config', requireAdmin, async (req, res) => {
  const { sections, showBrandSection, showTestimonials, showWhyUs } = req.body;
  if (sections && Array.isArray(sections)) homepageConfig.sections = sections;
  if (showBrandSection !== undefined) homepageConfig.showBrandSection = Boolean(showBrandSection);
  if (showTestimonials !== undefined) homepageConfig.showTestimonials = Boolean(showTestimonials);
  if (showWhyUs !== undefined) homepageConfig.showWhyUs = Boolean(showWhyUs);
  await saveHomepageConfig();
  res.json({ message: 'Homepage config updated', config: homepageConfig });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

