exports.notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.status || 500;
  let message = err.message || 'Server error';
  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path || 'id'}`; }
  if (err.code === 11000) { status = 409; message = `Duplicate value for ${Object.keys(err.keyValue || {}).join(', ')}`; }
  if (err.name === 'ValidationError' && err.errors && !Array.isArray(err.errors)) {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
  if (err.name === 'MulterError') { status = 400; message = err.message; }
  if (status === 500) console.error(err);
  res.status(status).json({
    success: false,
    message,
    errors: Array.isArray(err.errors) ? err.errors : undefined,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
