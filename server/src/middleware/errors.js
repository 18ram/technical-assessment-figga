export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Drawing number already exists.', fields: { number: 'Use a unique drawing number.' } });
  }
  if (err.name === 'ValidationError') {
    const fields = Object.fromEntries(Object.entries(err.errors).map(([key, value]) => [key, value.message]));
    return res.status(400).json({ message: 'Please check the highlighted fields.', fields });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' });
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message, ...(err.fields && { fields: err.fields }) });
  console.error(err.message);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
