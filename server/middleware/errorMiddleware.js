export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message || 'Something went wrong.';
  let errors;
  if (error.name === 'CastError') { status = 400; message = 'Invalid identifier.'; }
  if (error.name === 'ValidationError') {
    status = 400; message = 'Please correct the submitted fields.';
    errors = Object.values(error.errors).map((item) => ({ field: item.path, message: item.message }));
  }
  if (error.code === 11000) { status = 409; message = 'An account with this email already exists.'; }
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });
}
