const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');

const phone = body('phone').trim().matches(/^\d{10}$/).withMessage('Phone must be a 10-digit number');

router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  phone,
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], validate, c.register);

router.post('/login', [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
], validate, c.login);

router.get('/me', protect, c.me);
router.put('/profile', protect, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  phone,
], validate, c.updateProfile);
router.put('/password', protect, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
], validate, c.changePassword);

module.exports = router;
