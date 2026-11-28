const router = require('express').Router();
const { protect, admin } = require('../middleware/auth');
const { getDashboard } = require('../controllers/adminController');

router.get('/dashboard', protect, admin, getDashboard);

module.exports = router;
