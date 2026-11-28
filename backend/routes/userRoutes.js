const router = require('express').Router();
const { protect, admin } = require('../middleware/auth');
const c = require('../controllers/userController');

router.get('/wishlist', protect, c.getWishlist);
router.post('/wishlist/:productId', protect, c.toggleWishlist);
router.put('/addresses', protect, c.updateAddresses);
router.get('/', protect, admin, c.getUsers);
router.get('/:id', protect, admin, c.getUser);

module.exports = router;
