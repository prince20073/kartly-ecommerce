const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { protect, admin } = require('../middleware/auth');
const c = require('../controllers/productController');

const productRules = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 1 }).withMessage('Price must be a number greater than 0'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be 0 or more'),
  body('category').isMongoId().withMessage('Choose a category'),
];

router.get('/', c.getProducts);
router.get('/:id', c.getProduct);
router.get('/:id/related', c.getRelated);
router.post('/:id/reviews', protect, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().isLength({ min: 3 }).withMessage('Write a short review (3+ characters)'),
], validate, c.addReview);

router.post('/', protect, admin, upload.single('imageFile'), productRules, validate, c.createProduct);
router.put('/:id', protect, admin, upload.single('imageFile'), productRules, validate, c.updateProduct);
router.delete('/:id', protect, admin, c.deleteProduct);

module.exports = router;
