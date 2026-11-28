const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, admin } = require('../middleware/auth');
const c = require('../controllers/categoryController');

const rules = [body('name').trim().isLength({ min: 2 }).withMessage('Category name must be at least 2 characters')];

router.get('/', c.getCategories);
router.post('/', protect, admin, rules, validate, c.createCategory);
router.put('/:id', protect, admin, rules, validate, c.updateCategory);
router.delete('/:id', protect, admin, c.deleteCategory);

module.exports = router;
