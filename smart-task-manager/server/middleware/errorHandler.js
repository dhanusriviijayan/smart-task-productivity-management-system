function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = status === 500 ? 'Something went wrong. Please try again.' : error.message;
  if (error.name === 'ValidationError') {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(' ');
  } else if (error.name === 'CastError') {
    status = 404;
    message = 'The requested record was not found.';
  } else if (error.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  }
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };