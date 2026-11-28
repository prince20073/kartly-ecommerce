const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const Subscriber = require('../models/Subscriber');

router.post('/', [body('email').trim().isEmail().withMessage('Enter a valid email address')], validate,
  asyncHandler(async (req, res) => {
    await Subscriber.updateOne({ email: req.body.email.toLowerCase() }, { $setOnInsert: { email: req.body.email.toLowerCase() } }, { upsert: true });
    res.status(201).json({ message: 'Thanks for subscribing!' });
  }));

module.exports = router;
