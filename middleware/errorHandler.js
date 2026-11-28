module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = 500;
  let message = 'Internal server error';
  let errors;

  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'Duplicate key error';
    errors = err.keyValue;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  } else if (err.status) {
    status = err.status;
    message = err.message;
  } else {
    console.error(err);
  }

  const details = Array.isArray(errors)
    ? errors
    : errors
      ? Object.entries(errors).map(([k, v]) => `${k}: ${v}`)
      : [];

  res.status(status).render('errors/error', { status, message, errors: details });
};
