import ApiError from '../utils/ApiError.js';

export const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  // If the error is not an instance of ApiError, classify it as a 500 Internal Server Error
  if (!(err instanceof ApiError)) {
    statusCode = err.statusCode || 500;
    message = err.message || 'Internal Server Error';
  }

  res.locals.errorMessage = err.message;

  const response = {
    code: statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  res.status(statusCode).send(response);
};

// Catch 404 errors and forward to error handler
export const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, 'Not found'));
};
