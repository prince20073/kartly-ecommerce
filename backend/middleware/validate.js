const { validationResult } = require('express-validator');

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const list = result.array().map((e) => ({ field: e.path, message: e.msg }));
  res.status(400);
  const err = new Error(list[0].message);
  err.errors = list;
  next(err);
};
