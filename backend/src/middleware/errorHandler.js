export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors).map(({ message }) => message).join(', ') });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid drawing id' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body contains invalid JSON' });
  }
  if (error.status === 413) {
    return res.status(413).json({ error: 'Request body is too large' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: 'Drawing number already exists' });
  }

  console.error(error);
  return res.status(error.status ?? 500).json({
    error: error.status ? error.message : 'Something went wrong'
  });
}
