const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const mysql = require('./config/mysql');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const origins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', time: new Date().toISOString(), mysql: mysql.isReady() ? 'connected' : 'off' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/newsletter', require('./routes/newsletterRoutes'));
app.use('/api', notFound);

// Production: serve the built React app from the same server (optional single-host deployment)
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(errorHandler);

async function start() {
  try {
    await connectDB();
  } catch (e) {
    console.error('\n✖ Could not connect to MongoDB:', e.message);
    console.error('  • Is MongoDB running locally?  Or set MONGO_URI to a MongoDB Atlas connection string.');
    console.error('  • No MongoDB at all? Set USE_MEMORY_DB=true in backend/.env to use a temporary in-memory database.\n');
    process.exit(1);
  }

  if (process.env.AUTO_SEED === 'true' || process.env.USE_MEMORY_DB === 'true') {
    const User = require('./models/User');
    if ((await User.countDocuments()) === 0) {
      console.log('Empty database detected, seeding demo data...');
      await require('./seed/seedData').seedDatabase();
    }
  }

  await mysql.initMySQL();
  if (mysql.isReady() && (await mysql.isEmpty())) {
    const n = await mysql.syncAll();
    if (n) console.log(`MySQL reporting module: synced ${n} existing orders`);
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

if (require.main === module) start();

module.exports = app;
