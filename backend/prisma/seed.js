const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
const crypto = require('crypto');

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clear existing data in correct dependency order
  await prisma.review.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.flashSale.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.banner.deleteMany({});
  await prisma.themeSetting.deleteMany({});
  await prisma.bundle.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.popUpTrigger.deleteMany({});
  await prisma.cartActivity.deleteMany({});

  console.log('🧹 Cleared old database tables.');

  // 2. Create Default Theme
  const theme = await prisma.themeSetting.create({
    data: {
      primaryColor: '#00E5FF',
      secondaryColor: '#00838F',
      seasonTheme: 'default',
      isActive: true
    }
  });
  console.log('🎨 Seeded theme settings.');

  // 3. Create Promotion Banners
  await prisma.banner.createMany({
    data: [
      {
        title: 'Diskon Spesial iPhone 15 Pro Max',
        imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=1200',
        linkUrl: '/product/iphone-15-pro-max',
        order: 1,
        isActive: true
      },
      {
        title: 'Aksesoris Ponsel Diskon hingga 50%',
        imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=1200',
        linkUrl: '/accessories',
        order: 2,
        isActive: true
      }
    ]
  });
  console.log('📢 Seeded promotional banners.');

  // 4. Create Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: 'COBAINNEXTJS',
        discountType: 'percentage',
        discountValue: 10,
        minSpend: 100,
        quota: 50,
        usedCount: 5,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true
      },
      {
        code: 'PARISBARU',
        discountType: 'fixed',
        discountValue: 50,
        minSpend: 500,
        quota: 20,
        usedCount: 2,
        expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        isActive: true
      },
      {
        code: 'ONGKIRGRATIS',
        discountType: 'fixed',
        discountValue: 15,
        minSpend: 50,
        quota: 100,
        usedCount: 0,
        expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        isActive: true
      }
    ]
  });
  console.log('🎟️ Seeded coupons.');

  // 5. Create PopUp Triggers (Marketing Tools)
  await prisma.popUpTrigger.create({
    data: {
      triggerType: 'inactivity',
      triggerValue: 15, // trigger after 15 seconds of inactivity
      title: 'Pecinta Gadget, Tunggu Dulu!',
      message: 'Kami mendeteksi Anda kebingungan. Dapatkan potongan ongkir instant senilai Rp15.000 dengan menggunakan kode promo: ONGKIRGRATIS sebelum checkout!',
      discountCode: 'ONGKIRGRATIS',
      imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=400',
      isActive: true
    }
  });
  console.log('⏰ Seeded smart pop-up triggers.');

  // 6. Seed Products
  const baseProducts = [
    {
      name: 'iPhone 13 Pro - Refurbished',
      price: 899,
      category: 'phones',
      brand: 'Apple',
      description: 'Refurbished iPhone 13 Pro dalam kondisi mulus seperti baru. Layar Super Retina XDR 6.1" ProMotion 120Hz, chip A15 Bionic, kamera 12MP Triple Rear, kapasitas 128GB. Baterai masih 90%+. Sudah dicek dan disertifikasi oleh teknisi kami. Garansi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&q=80&w=400',
      stock: 2, // low stock for Scarcity Indicator test
      lowStockLimit: 3,
      curationTag: 'best-seller'
    },
    {
      name: 'Samsung Galaxy S22',
      price: 750,
      category: 'phones',
      brand: 'Samsung',
      description: 'Samsung Galaxy S22 bekas kondisi sangat baik. Layar Dynamic AMOLED 2X 6.1" 120Hz, chip Exynos 2200, kamera utama 50MP, kapasitas 256GB RAM 8GB. Sudah factory reset, bebas dari data sebelumnya. Garansi 12 bulan.',
      imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&q=80&w=400',
      stock: 12,
      lowStockLimit: 3,
      curationTag: 'trending'
    },
    {
      name: 'Screen Protector - Universal',
      price: 15,
      category: 'accessories',
      brand: 'Universal',
      description: 'Anti-gores tempered glass premium 9H hardness. Kompatibel dengan hampir semua model HP. Kejernihan 99.9%, anti-sidik jari, anti-debu. Mudah dipasang tanpa gelembung udara. Paket 2 buah per pembelian.',
      imageUrl: 'https://images.unsplash.com/photo-1603539843393-2615ce66d123?auto=format&fit=crop&q=80&w=400',
      stock: 50,
      lowStockLimit: 5,
      curationTag: 'recommended'
    },
    {
      name: 'Fast Charger 20W USB-C',
      price: 25,
      category: 'accessories',
      brand: 'Generic',
      description: 'Adaptor pengisian cepat 20W dengan teknologi PD (Power Delivery). Kompatibel dengan iPhone 8 ke atas, Samsung, dan hampir semua perangkat USB-C modern. Sertifikasi keamanan CE & FCC, perlindungan dari arus lebih dan suhu berlebih.',
      imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=400',
      stock: 100,
      lowStockLimit: 5,
      curationTag: 'recommended'
    }
  ];

  const createdProducts = [];
  for (const p of baseProducts) {
    const prod = await prisma.product.create({ data: p });
    createdProducts.push(prod);
  }

  // Add more generic products
  const catalogsMapped = [
    { brand: 'Apple', model: 'iPhone 15 Pro Max', basePrice: 1299, tag: 'trending' },
    { brand: 'Apple', model: 'iPhone 15 Pro', basePrice: 999, tag: 'best-seller' },
    { brand: 'Samsung', model: 'Galaxy S24 Ultra', basePrice: 1199, tag: 'trending' },
    { brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', basePrice: 999, tag: 'recommended' }
  ];

  for (const c of catalogsMapped) {
    const p = await prisma.product.create({
      data: {
        name: `${c.brand} ${c.model}`,
        price: c.basePrice,
        category: 'phones',
        brand: c.brand,
        description: `${c.brand} ${c.model} original berkualitas tinggi. Unit telah diinspeksi secara detail oleh spesialis kami dan bergaransi toko 12 bulan.`,
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400',
        stock: 5,
        lowStockLimit: 2,
        curationTag: c.tag
      }
    });
    createdProducts.push(p);
  }

  console.log(`📦 Seeded ${createdProducts.length} base products.`);

  // 7. Seed Product Variants (Warna/Spesifikasi + Gambar terikat)
  const iphone13 = createdProducts.find(p => p.name.includes('iPhone 13 Pro'));
  if (iphone13) {
    await prisma.productVariant.createMany({
      data: [
        {
          productId: iphone13.id,
          name: 'Graphite Black 128GB',
          stock: 1,
          price: null, // uses default price
          imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=400'
        },
        {
          productId: iphone13.id,
          name: 'Sierra Blue 256GB',
          stock: 1,
          price: 999, // price override
          imageUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=400'
        }
      ]
    });
    console.log('🎨 Seeded variants for iPhone 13 Pro.');
  }

  // 8. Seed Flash Sale (FOMO Timer)
  const samsungS22 = createdProducts.find(p => p.name.includes('Samsung Galaxy S22'));
  if (samsungS22) {
    await prisma.flashSale.create({
      data: {
        productId: samsungS22.id,
        flashPrice: 599, // discounted from 750
        startTime: new Date(),
        endTime: new Date(Date.now() + 18 * 60 * 60 * 1000), // active for next 18 hours
        isActive: true
      }
    });
    console.log('⚡ Seeded Active Flash Sale on Samsung Galaxy S22.');
  }

  // 9. Seed Testimonial Reviews
  if (iphone13) {
    await prisma.review.createMany({
      data: [
        {
          productId: iphone13.id,
          rating: 5,
          comment: 'Kondisi mulus banget, baterai health masih 95%. Pengiriman premium dibungkus rapi. Mantap Paris Ponsel!',
          customerName: 'Ahmad Faisal',
          customerEmail: 'faisal.ahmad@gmail.com',
          imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
          isApproved: true
        },
        {
          productId: iphone13.id,
          rating: 4,
          comment: 'Produk ori, respon admin ramah, tapi pengiriman agak terlambat sehari. But overall rekomen banget.',
          customerName: 'Siti Rahma',
          customerEmail: 'siti.rahma@yahoo.com',
          imageUrl: null,
          isApproved: true
        }
      ]
    });
    console.log('💬 Seeded product reviews.');
  }

  // 10. Seed Bundling Packages (Marketing Tools)
  const caseProduct = createdProducts.find(p => p.name.includes('Screen Protector'));
  if (iphone13 && caseProduct) {
    await prisma.bundle.create({
      data: {
        name: 'Paket Perlindungan iPhone 13',
        description: 'Beli iPhone 13 Pro + Tempered Glass Pelindung layar sekaligus dengan harga hemat Rp200.000!',
        productIds: JSON.stringify([iphone13.id, caseProduct.id]),
        packagePrice: 899, // bundle price (effectively screen protector becomes free)
        isActive: true
      }
    });
    console.log('🎁 Seeded Product Bundles.');
  }

  // 11. Seed Admin User
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      email: 'admin@parisponsel.com',
      password: adminPasswordHash,
      name: 'Admin Paris Ponsel',
      role: 'admin'
    }
  });

  const customerPasswordHash = await bcrypt.hash('customer123', 10);
  await prisma.user.create({
    data: {
      email: 'customer@parisponsel.com',
      password: customerPasswordHash,
      name: 'Customer Biasa',
      role: 'customer'
    }
  });

  console.log('👤 Seeded Admin and Customer user credentials.');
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
