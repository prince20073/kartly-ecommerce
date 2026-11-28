// Usage: npm run sync:mysql  -> copies all MongoDB orders into the optional MySQL reporting tables
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const mysql = require('../config/mysql');

(async () => {
  try {
    await connectDB();
    if (!(await mysql.initMySQL())) {
      console.log('MySQL is not enabled/reachable. Set MYSQL_ENABLED=true and the MYSQL_* variables in backend/.env');
    } else {
      console.log(`Synced ${await mysql.syncAll()} orders to MySQL`);
    }
  } catch (e) {
    console.error(e.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
})();
