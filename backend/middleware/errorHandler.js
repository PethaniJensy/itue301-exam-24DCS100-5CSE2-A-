// 404 handler: runs when no route matched
function notFound(req, res, next) {
  res.status(404).json({ success: false, message: 'Route not found' });
}

// Global error handler: turns errors into clean JSON (no stack trace)
function errorHandler(err, req, res, next) {
  // Mongoose validation failed (required, min, max, enum, match ...)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }

  // Duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }

  // Invalid ObjectId (e.g. /parcels/abc/cancel)
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid id' });
  }

  // Anything else
  const status = err.status || 500;
  res.status(status).json({ success: false, message: status === 500 ? 'Internal server error' : err.message });
}

module.exports = { notFound, errorHandler };
