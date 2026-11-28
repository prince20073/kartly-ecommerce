// Usage: npm run seed   -> wipes the database and loads demo data
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const mysql = require('../config/mysql');
const { seedDatabase } = require('./seedData');

(async () => {
  try {
    await connectDB();
    await seedDatabase({ reset: true });
    if (await mysql.initMySQL()) console.log(`MySQL: synced ${await mysql.syncAll()} orders`);
  } catch (e) {
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
})();
