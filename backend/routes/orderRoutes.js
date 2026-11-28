const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, admin } = require('../middleware/auth');
const { ORDER_STATUSES, PAYMENT_METHODS } = require('../utils/constants');
const c = require('../controllers/orderController');

router.post('/', protect, [
  body('items').isArray({ min: 1 }).withMessage('Your cart is empty'),
  body('items.*.product').isMongoId().withMessage('Invalid product in cart'),
  body('items.*.quantity').isInt({ min: 1, max: 20 }).withMessage('Quantity must be between 1 and 20'),
  body('shippingAddress.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('shippingAddress.email').trim().isEmail().withMessage('Enter a valid email'),
  body('shippingAddress.phone').trim().matches(/^\d{10}$/).withMessage('Phone must be a 10-digit number'),
  body('shippingAddress.address').trim().notEmpty().withMessage('Address is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.pincode').trim().matches(/^\d{6}$/).withMessage('PIN code must be 6 digits'),
  body('paymentMethod').isIn(PAYMENT_METHODS).withMessage('Choose a payment method'),
], validate, c.createOrder);

router.get('/', protect, c.getOrders);
router.get('/:id', protect, c.getOrder);
router.put('/:id/cancel', protect, c.cancelOwnOrder);
router.put('/:id/status', protect, admin, [
  body('status').isIn(ORDER_STATUSES).withMessage('Invalid order status'),
], validate, c.updateStatus);

module.exports = router;
