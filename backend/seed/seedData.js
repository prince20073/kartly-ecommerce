const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } = require('../utils/constants');

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const categories = [
  { name: 'Electronics', description: 'Audio, wearables, cameras and computing', image: img('1496181133206-80ce9b88a853') },
  { name: 'Fashion', description: 'Everyday essentials and statement pieces', image: img('1434389677669-e08b4cac3105') },
  { name: 'Shoes', description: 'Sneakers, runners and everyday footwear', image: img('1542291026-7eec264c27ff') },
  { name: 'Accessories', description: 'Watches, eyewear, bags and more', image: img('1523275335684-37898b6baf30') },
  { name: 'Home & Living', description: 'Furniture and decor for modern homes', image: img('1555041469-a586c61ea9bc') },
  { name: 'Beauty', description: 'Skincare, makeup and fragrance', image: img('1522335789203-aabd1fc54bc9') },
];

// [category, name, brand, price, mrp, image, rating, reviews, stock, sold, featured, description, specs]
const P = (category, name, brand, price, originalPrice, photo, rating, numReviews, stock, sold, featured, description, specs) =>
  ({ category, name, brand, price, originalPrice, image: img(photo), rating, numReviews, stock, sold, featured, description, specifications: Object.entries(specs).map(([key, value]) => ({ key, value })) });

const products = [
  P('Electronics', 'AuraSound ANC Wireless Headphones', 'AuraSound', 8999, 14999, '1505740420928-5e560c06d30e', 4.6, 1284, 42, 960, true,
    'Over-ear wireless headphones with hybrid active noise cancellation, 40-hour battery life and plush memory-foam cushions for all-day comfort.',
    { Connectivity: 'Bluetooth 5.3', Battery: 'Up to 40 hours', Charging: 'USB-C fast charge (10 min = 5 hrs)', Weight: '250 g', Warranty: '1 year' }),
  P('Electronics', 'Pulse Smartwatch Series X', 'Pulse', 5499, 9999, '1546868871-7041f2a55e12', 4.4, 893, 60, 740, true,
    'AMOLED smartwatch with heart-rate and SpO2 tracking, GPS, 100+ sport modes and a 7-day battery.',
    { Display: '1.43" AMOLED', 'Water resistance': '5 ATM', Battery: '7 days', Sensors: 'HR, SpO2, accelerometer, GPS', Compatibility: 'Android & iOS' }),
  P('Electronics', 'Lumix Mirrorless Camera 24MP', 'Lumix', 42999, 54999, '1526170375885-4d8ecf77b99f', 4.7, 312, 12, 150, false,
    'Compact mirrorless camera with a 24MP sensor, 4K video, in-body stabilisation and a flip-out touchscreen for vloggers and travellers.',
    { Sensor: '24.2 MP APS-C', Video: '4K at 30 fps', Screen: '3" flip touchscreen', Mount: 'Interchangeable lens', Warranty: '2 years' }),
  P('Electronics', 'AeroBook Slim Laptop 14"', 'AeroBook', 58999, 72999, '1496181133206-80ce9b88a853', 4.5, 540, 18, 210, true,
    'Ultra-light 14" laptop with a 2.2K display, 16 GB RAM, 512 GB SSD and all-day battery life.',
    { Processor: '12-core, 3.4 GHz', RAM: '16 GB', Storage: '512 GB NVMe SSD', Display: '14" 2.2K IPS', Weight: '1.25 kg' }),
  P('Electronics', 'BudsAir True Wireless Earbuds', 'BudsAir', 2499, 4999, '1590874103328-eac38a683ce7', 4.2, 2210, 150, 1800, false,
    'True wireless earbuds with low-latency gaming mode, IPX5 sweat resistance and a pocketable charging case.',
    { Playtime: '8 h + 24 h case', Bluetooth: '5.2', Rating: 'IPX5', Microphones: '4 with ENC' }),
  P('Electronics', 'KeyForge Mechanical Keyboard RGB', 'KeyForge', 3999, 5999, '1587829741301-dc798b83add3', 4.5, 677, 35, 420, false,
    'Hot-swappable mechanical keyboard with tactile switches, per-key RGB and a sturdy aluminium frame.',
    { Layout: '87-key TKL', Switches: 'Tactile brown (hot-swap)', Connection: 'USB-C / Bluetooth', Backlight: 'Per-key RGB' }),

  P('Fashion', 'Classic White Cotton T-Shirt', 'Northline', 599, 999, '1521572163474-6864f9cf17ab', 4.3, 3120, 300, 2400, false,
    'A wardrobe staple in 100% combed cotton with a relaxed crew neck and a soft, breathable hand-feel.',
    { Fabric: '100% combed cotton', Fit: 'Regular', Care: 'Machine wash cold', Sizes: 'S – XXL' }),
  P('Fashion', 'Slim-Fit Stretch Denim Jeans', 'Northline', 1799, 2999, '1542272604-787c3835535d', 4.2, 1450, 120, 980, true,
    'Mid-rise slim-fit jeans in stretch denim that keeps its shape and moves with you.',
    { Fabric: '98% cotton, 2% elastane', Fit: 'Slim', Rise: 'Mid', Care: 'Machine wash' }),
  P('Fashion', 'Genuine Leather Biker Jacket', 'Rivet & Co', 6499, 9999, '1551028719-00167b16eac5', 4.6, 268, 25, 190, true,
    'Full-grain leather biker jacket with a quilted lining, YKK zips and a tailored fit that softens with wear.',
    { Material: 'Full-grain leather', Lining: 'Quilted polyester', Closure: 'YKK zip', Fit: 'Tailored' }),
  P('Fashion', 'Floral Summer Midi Dress', 'Willow', 1499, 2499, '1515372039744-b8f02a3ae446', 4.1, 722, 80, 610, false,
    'Lightweight floral midi dress with a flattering wrap neckline and flowy skirt, ideal for warm days.',
    { Fabric: 'Viscose blend', Length: 'Midi', Neckline: 'Wrap V-neck', Care: 'Hand wash' }),

  P('Shoes', 'Velocity Red Runner Sneakers', 'Velocity', 3299, 4999, '1542291026-7eec264c27ff', 4.5, 2050, 90, 1500, true,
    'Lightweight performance sneakers with a responsive foam midsole and breathable engineered mesh upper.',
    { Upper: 'Engineered mesh', Sole: 'Rubber + EVA foam', Closure: 'Lace-up', Use: 'Running / Everyday' }),
  P('Shoes', 'Urban Street Sneakers', 'Velocity', 2799, 3999, '1595950653106-6c9ebd614d3a', 4.3, 1120, 110, 870, false,
    'Clean, minimal street sneakers with a cushioned insole and durable cupsole for daily wear.',
    { Upper: 'Synthetic leather', Sole: 'Rubber cupsole', Closure: 'Lace-up', Colour: 'White / Grey' }),
  P('Shoes', 'Stride Pro Running Shoes', 'Stride', 4199, 6499, '1491553895911-0055eca6402d', 4.6, 936, 55, 700, true,
    'Neutral running shoes with a springy midsole, reflective details and a secure heel counter for long runs.',
    { Drop: '8 mm', Weight: '260 g', Cushioning: 'High', Surface: 'Road' }),
  P('Shoes', 'Heritage Casual Shoes', 'Stride', 3499, 5499, '1549298916-b41d501d3772', 4.0, 410, 70, 320, false,
    'Retro-inspired casual shoes with a suede-touch upper and a comfortable all-day footbed.',
    { Upper: 'Suede-finish textile', Sole: 'Rubber', Closure: 'Lace-up', Style: 'Retro' }),

  P('Accessories', 'Aviator Polarised Sunglasses', 'Solace', 1299, 2499, '1572635196237-14b3f281503f', 4.4, 1580, 140, 1100, false,
    'Classic aviator sunglasses with polarised, UV400 lenses and a lightweight metal frame.',
    { Lens: 'Polarised UV400', Frame: 'Metal alloy', Fit: 'Medium', Includes: 'Case + cloth' }),
  P('Accessories', 'Minimalist Analog Watch', 'Tempo', 2999, 4999, '1523275335684-37898b6baf30', 4.5, 1020, 65, 640, true,
    'Slim analog watch with a sapphire-coated glass, Japanese quartz movement and a genuine leather strap.',
    { Movement: 'Quartz', Case: '40 mm stainless steel', Strap: 'Genuine leather', 'Water resistance': '3 ATM' }),
  P('Accessories', 'Everyday Travel Backpack 28L', 'Trailmark', 1999, 3499, '1553062407-98eeb64c6a62', 4.4, 1890, 95, 1300, false,
    'Water-resistant 28L backpack with a padded 15.6" laptop sleeve, hidden anti-theft pocket and USB charging port.',
    { Capacity: '28 L', Laptop: 'Up to 15.6"', Material: 'Water-resistant polyester', Extras: 'USB charging port' }),
  P('Accessories', 'Leather Tote Handbag', 'Maison Noor', 3999, 6999, '1584917865442-de89df76afd3', 4.3, 330, 30, 240, false,
    'Structured vegan-leather tote with a roomy interior, zip closure and inner organiser pockets.',
    { Material: 'Vegan leather', Closure: 'Zip', Strap: 'Dual handle + detachable', Dimensions: '38 x 28 x 12 cm' }),

  P('Home & Living', 'Nordic Three-Seater Sofa', 'Hearth', 24999, 34999, '1555041469-a586c61ea9bc', 4.5, 185, 8, 60, true,
    'Scandinavian-style three-seater sofa with solid-wood legs and high-resilience foam cushions.',
    { Seating: '3 seats', Frame: 'Solid wood', Upholstery: 'Textured fabric', Assembly: 'Minimal' }),
  P('Home & Living', 'Ceramic Decor Vase Set (3 pc)', 'Hearth', 1299, 1999, '1583847268964-b28dc8f51f92', 4.4, 460, 75, 380, false,
    'Set of three hand-finished matte ceramic vases in complementary sizes for shelves and tables.',
    { Pieces: '3', Material: 'Ceramic', Finish: 'Matte', Heights: '15 / 20 / 25 cm' }),
  P('Home & Living', 'Modern Accent Armchair', 'Hearth', 11999, 16999, '1618220179428-22790b461013', 4.2, 142, 14, 85, false,
    'Curved accent armchair with a plush bouclé finish and a sturdy powder-coated metal base.',
    { Material: 'Bouclé fabric', Base: 'Powder-coated steel', 'Max load': '120 kg', Style: 'Contemporary' }),

  P('Beauty', 'Radiance Skincare Gift Set', 'Lumière', 1899, 2999, '1556228453-efd6c1ff04f6', 4.5, 1330, 85, 900, true,
    'Four-step skincare set with cleanser, toner, vitamin C serum and moisturiser for a brighter complexion.',
    { Contains: '4 products', 'Skin type': 'All', Free: 'Paraben & sulphate free', Shelf: '24 months' }),
  P('Beauty', 'ProArtist Makeup Palette', 'Lumière', 1499, 2499, '1522335789203-aabd1fc54bc9', 4.3, 870, 100, 650, false,
    'Highly pigmented 18-shade palette with matte and shimmer finishes that blend easily.',
    { Shades: '18', Finish: 'Matte + shimmer', Wear: 'Up to 10 hours', Cruelty: 'Cruelty-free' }),
  P('Beauty', 'Signature Eau de Parfum 100 ml', 'Maison Noor', 2599, 3999, '1541643600914-78b084683601', 4.6, 1210, 58, 560, true,
    'A warm, long-lasting fragrance with notes of bergamot, amber and sandalwood.',
    { Volume: '100 ml', Family: 'Woody amber', Longevity: '8+ hours', Notes: 'Bergamot, amber, sandalwood' }),
];

const demoReviews = [
  ['Great quality and fast delivery. Exactly as described.', 5],
  ['Good value for the price. Would buy again.', 4],
  ['Solid product, packaging could be better.', 4],
  ['Looks even better in person. Happy with it.', 5],
];

// deterministic pseudo-random so the demo is repeatable
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

async function seedDatabase({ reset = false } = {}) {
  if (reset) await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany(), Order.deleteMany()]);

  const admin = await User.create({ name: 'Store Admin', email: 'admin@example.com', phone: '9000000001', password: 'Admin123!', role: 'admin' });
  const customers = [];
  for (const [name, email, phone] of [
    ['Demo Customer', 'customer@example.com', '9000000002'],
    ['Priya Sharma', 'priya@example.com', '9000000003'],
    ['Rahul Verma', 'rahul@example.com', '9000000004'],
  ]) {
    customers.push(await User.create({
      name, email, phone, password: 'Customer123!',
      addresses: [{ label: 'Home', fullName: name, phone, address: '12 Gomti Nagar Extension', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226010', isDefault: true }],
    }));
  }

  const cats = await Category.create(categories);
  const catId = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  const created = [];
  for (const [i, p] of products.entries()) {
    const reviews = [0, 1].map((k) => {
      const r = demoReviews[(i + k) % demoReviews.length];
      const u = customers[(i + k) % customers.length];
      return { user: u._id, name: u.name, comment: r[0], rating: r[1] };
    });
    created.push(await Product.create({ ...p, category: catId[p.category], reviews, createdAt: new Date(Date.now() - i * 36e5 * 7) }));
  }

  // demo order history across the last 6 months for the dashboard charts
  const statuses = ['Delivered', 'Delivered', 'Delivered', 'Delivered', 'Shipped', 'Processing', 'Pending', 'Cancelled'];
  const orders = [];
  for (let n = 0; n < 36; n++) {
    const u = customers[n % customers.length];
    const picks = new Set();
    const count = 1 + Math.floor(rnd() * 3);
    while (picks.size < count) picks.add(Math.floor(rnd() * created.length));
    const lines = [...picks].map((idx) => ({ product: created[idx]._id, name: created[idx].name, image: created[idx].image, price: created[idx].price, quantity: 1 + Math.floor(rnd() * 2) }));
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const mrp = lines.reduce((s, l, k) => s + created[[...picks][k]].originalPrice * l.quantity, 0);
    const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const daysAgo = Math.floor((n / 36) * 170) + Math.floor(rnd() * 4);
    const createdAt = new Date(Date.now() - daysAgo * 864e5);
    const status = daysAgo > 20 ? (rnd() < 0.1 ? 'Cancelled' : 'Delivered') : statuses[Math.floor(rnd() * statuses.length)];
    const method = rnd() < 0.5 ? 'COD' : 'DEMO_ONLINE';
    orders.push({
      orderNumber: `ORD${String(20260000 + n * 37)}${10 + (n % 80)}`,
      user: u._id,
      products: lines,
      shippingAddress: { fullName: u.name, email: u.email, phone: u.phone, address: '12 Gomti Nagar Extension', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226010' },
      subtotal, discount: mrp - subtotal, shippingCost, totalAmount: subtotal + shippingCost,
      paymentMethod: method,
      paymentStatus: status === 'Cancelled' ? (method === 'DEMO_ONLINE' ? 'Refunded' : 'Pending') : (method === 'DEMO_ONLINE' || status === 'Delivered' ? 'Paid' : 'Pending'),
      orderStatus: status,
      statusHistory: [{ status: 'Pending', date: createdAt }, ...(status !== 'Pending' ? [{ status, date: new Date(createdAt.getTime() + 864e5) }] : [])],
      createdAt,
    });
  }
  await Order.insertMany(orders);

  console.log(`Seeded: ${cats.length} categories, ${created.length} products, ${customers.length + 1} users, ${orders.length} orders`);
  console.log('  Admin    -> admin@example.com / Admin123!');
  console.log('  Customer -> customer@example.com / Customer123!');
  return { admin, customers };
}

module.exports = { seedDatabase };
