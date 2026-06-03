const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clear existing data
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create products
  const baseProducts = [
    {
      name: 'iPhone 13 Pro - Refurbished',
      price: 899,
      category: 'phones',
      brand: 'Apple',
      description: 'Refurbished iPhone 13 Pro dalam kondisi mint. Layar Super Retina XDR 6.1" ProMotion 120Hz, chip A15 Bionic, kamera 12MP Triple Rear, kapasitas 128GB. Baterai masih 90%+. Sudah dicek dan disertifikasi oleh teknisi kami. Garansi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Samsung Galaxy S22',
      price: 750,
      category: 'phones',
      brand: 'Samsung',
      description: 'Samsung Galaxy S22 bekas kondisi sangat baik. Layar Dynamic AMOLED 2X 6.1" 120Hz, chip Exynos 2200, kamera utama 50MP, kapasitas 256GB RAM 8GB. Sudah factory reset, bebas dari data sebelumnya. Garansi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Screen Protector - Universal',
      price: 15,
      category: 'accessories',
      brand: 'Universal',
      description: 'Anti-gores tempered glass premium 9H hardness. Kompatibel dengan hampir semua model HP. Kejernihan 99.9%, anti-sidik jari, anti-debu. Mudah dipasang tanpa gelembung udara. Paket 2 buah per pembelian.',
      imageUrl: 'https://images.unsplash.com/photo-1603539843393-2615ce66d123?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Fast Charger 20W USB-C',
      price: 25,
      category: 'accessories',
      brand: 'Generic',
      description: 'Adaptor pengisian cepat 20W dengan teknologi PD (Power Delivery). Kompatibel dengan iPhone 8 ke atas, Samsung, dan hampir semua perangkat USB-C modern. Sertifikasi keamanan CE & FCC, perlindungan dari arus lebih dan suhu berlebih.',
      imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=400'
    }
  ];

  // Phones Catalog
  const catalogsMapped = [
    // Apple
    { brand: 'Apple', model: 'iPhone 15 Pro Max', basePrice: 800 },
    { brand: 'Apple', model: 'iPhone 15 Pro', basePrice: 700 },
    { brand: 'Apple', model: 'iPhone 15', basePrice: 550 },
    { brand: 'Apple', model: 'iPhone 14 Pro Max', basePrice: 600 },
    { brand: 'Apple', model: 'iPhone 14 Pro', basePrice: 550 },
    { brand: 'Apple', model: 'iPhone 14', basePrice: 450 },
    { brand: 'Apple', model: 'iPhone 13 Pro Max', basePrice: 430 },
    { brand: 'Apple', model: 'iPhone 13', basePrice: 300 },
    { brand: 'Apple', model: 'iPhone 12 Pro Max', basePrice: 350 },
    { brand: 'Apple', model: 'iPhone 12', basePrice: 230 },
    { brand: 'Apple', model: 'iPhone 11', basePrice: 180 },
    // Samsung
    { brand: 'Samsung', model: 'Galaxy S24 Ultra', basePrice: 750 },
    { brand: 'Samsung', model: 'Galaxy S24+', basePrice: 600 },
    { brand: 'Samsung', model: 'Galaxy S24', basePrice: 500 },
    { brand: 'Samsung', model: 'Galaxy S23 Ultra', basePrice: 550 },
    { brand: 'Samsung', model: 'Galaxy S23+', basePrice: 450 },
    { brand: 'Samsung', model: 'Galaxy S23', basePrice: 350 },
    { brand: 'Samsung', model: 'Galaxy S22 Ultra', basePrice: 450 },
    { brand: 'Samsung', model: 'Galaxy Z Fold 5', basePrice: 800 },
    { brand: 'Samsung', model: 'Galaxy Z Fold 4', basePrice: 650 },
    { brand: 'Samsung', model: 'Galaxy Z Flip 5', basePrice: 500 },
    { brand: 'Samsung', model: 'Galaxy Z Flip 4', basePrice: 400 },
    { brand: 'Samsung', model: 'Galaxy A55', basePrice: 220 },
    { brand: 'Samsung', model: 'Galaxy A35', basePrice: 170 },
    // Xiaomi
    { brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', basePrice: 600 },
    { brand: 'Xiaomi', model: 'Xiaomi 14', basePrice: 480 },
    { brand: 'Xiaomi', model: 'Redmi Note 13 Pro+', basePrice: 250 },
    { brand: 'Xiaomi', model: 'Redmi Note 13 Pro', basePrice: 200 },
    { brand: 'Xiaomi', model: 'Redmi Note 13', basePrice: 150 },
    { brand: 'Xiaomi', model: 'POCO X6 Pro', basePrice: 220 },
    { brand: 'Xiaomi', model: 'POCO F6 Pro', basePrice: 300 }
  ].map(c => ({
    name: `${c.brand} ${c.model}`,
    price: c.basePrice,
    category: 'phones',
    brand: c.brand,
    description: `${c.brand} ${c.model} original berkualitas tinggi. Unit telah diinspeksi secara detail oleh spesialis kami dan bergaransi toko 12 bulan.`,
    imageUrl: null
  }));

  // Tablets
  const tablets = [
    {
      name: 'iPad Pro M4 11"',
      price: 1199,
      category: 'tablet',
      brand: 'Apple',
      description: 'Apple iPad Pro M4 dengan layar OLED Tandem Ultra, performa chip M4 yang revolusioner, dan desain super tipis. Sangat cocok untuk desainer, editor video, dan profesional. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Samsung Galaxy Tab S9 Ultra',
      price: 1299,
      category: 'tablet',
      brand: 'Samsung',
      description: 'Samsung Galaxy Tab S9 Ultra menghadirkan layar Dynamic AMOLED 2X raksasa 14.6" dengan refresh rate 120Hz. Dibekali S Pen bawaan dan bodi tangguh bersertifikasi IP68 tahan air. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Xiaomi Pad 6',
      price: 399,
      category: 'tablet',
      brand: 'Xiaomi',
      description: 'Xiaomi Pad 6 dengan layar WQHD+ 144Hz berukuran 11", ditenagai oleh prosesor Snapdragon 870, dan bodi metal premium. Tablet terbaik untuk hiburan dan produktivitas harian. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=400'
    }
  ];

  // Laptops
  const laptops = [
    {
      name: 'MacBook Air M3 13"',
      price: 1099,
      category: 'laptop',
      brand: 'Apple',
      description: 'MacBook Air M3 menghadirkan desain super tipis tanpa kipas dengan daya tahan baterai hingga 18 jam. Ditenagai oleh chip Apple M3 yang memberikan performa CPU dan GPU luar biasa. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'ASUS ROG Zephyrus G14',
      price: 1599,
      category: 'laptop',
      brand: 'ASUS',
      description: 'ASUS ROG Zephyrus G14 adalah laptop gaming 14" tertipis dan terkuat. Dilengkapi dengan prosesor AMD Ryzen 9 terbaru dan grafis NVIDIA GeForce RTX 4060 untuk performa gaming AAA maksimal. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Lenovo Legion Slim 5',
      price: 1299,
      category: 'laptop',
      brand: 'Lenovo',
      description: 'Lenovo Legion Slim 5 menghadirkan layar IPS 165Hz 16" berkualitas tinggi dengan prosesor AMD Ryzen 7 dan grafis RTX 4050. Sistem pendingin Coldfront 5.0 memastikan laptop tetap dingin saat gaming intens. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&q=80&w=400'
    }
  ];

  // Consoles
  const consoles = [
    {
      name: 'PlayStation 5 Slim Digital',
      price: 449,
      category: 'console',
      brand: 'Sony',
      description: 'Sony PlayStation 5 Slim menghadirkan konsol generasi terbaru dengan desain lebih ramping, penyimpanan SSD ultra cepat 1TB, dukungan grafis 4K HDR 120Hz, dan kontroler nirkabel DualSense. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'Nintendo Switch OLED',
      price: 349,
      category: 'console',
      brand: 'Nintendo',
      description: 'Nintendo Switch model OLED dengan layar OLED 7 inci yang cerah, penyangga lebar yang dapat disesuaikan, dermaga berkabel LAN baru, dan penyimpanan internal 64 GB untuk bermain secara portabel maupun TV. Garansi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=400'
    },
    {
      name: 'ASUS ROG Ally Z1 Extreme',
      price: 649,
      category: 'console',
      brand: 'ASUS',
      description: 'ASUS ROG Ally adalah konsol genggam (handheld gaming PC) Windows 11 portabel. Ditenagai prosesor AMD Ryzen Z1 Extreme, layar Full HD 120Hz, dan ergonomi premium untuk bermain game PC AAA di mana saja. Garansi resmi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=400'
    }
  ];

  const allProducts = [...baseProducts, ...catalogsMapped, ...tablets, ...laptops, ...consoles];

  for (const p of allProducts) {
    await prisma.product.create({ data: p });
  }
  console.log(`✅ Seeded ${allProducts.length} products total.`);

  // 3. Create default admin user
  const bcrypt = require('bcrypt');
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      email: 'admin@parisponsel.com',
      password: adminPasswordHash,
      name: 'Admin Paris Ponsel',
      role: 'admin'
    }
  });
  console.log('✅ Default admin user seeded (admin@parisponsel.com / admin123).');
  console.log('🌱 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
