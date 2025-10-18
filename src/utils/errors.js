/**
 * Custom error classes for the application
 */

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
    this.name = 'ValidationError';
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Неверные учетные данные') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Недостаточно прав доступа') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Ресурс не найден') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

class ConflictError extends AppError {
  constructor(message = 'Конфликт ресурсов') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

class InternalServerError extends AppError {
  constructor(message = 'Внутренняя ошибка сервера') {
    super(message, 500);
    this.name = 'InternalServerError';
  }
}

/**
 * Async error wrapper to catch async errors
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle MongoDB validation errors
 */
const handleValidationError = (error) => {
  // If it's already a ValidationError with a message, keep it
  if (error.name === 'ValidationError' && error.message && error.message !== 'Ошибка валидации данных') {
    return error;
  }
  
  // Handle MongoDB validation errors
  if (error.errors && typeof error.errors === 'object') {
    const errors = Object.values(error.errors).map(err => err.message);
    const message = `Неверные входные данные: ${errors.join('. ')}`;
    return new ValidationError(message);
  }
  
  // Fallback for other validation errors
  return new ValidationError('Ошибка валидации данных');
};

/**
 * Handle MongoDB duplicate key errors
 */
const handleDuplicateFieldsError = (error) => {
  const value = error.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Дублирующееся значение поля: ${value}. Пожалуйста, используйте другое значение.`;
  return new ConflictError(message);
};

/**
 * Handle MongoDB cast errors
 */
const handleCastError = (error) => {
  const message = `Неверный ${error.path}: ${error.value}`;
  return new ValidationError(message);
};

/**
 * Handle JWT errors
 */
const handleJWTError = () => new AuthenticationError('Неверный токен. Пожалуйста, войдите снова.');

const handleJWTExpiredError = () => new AuthenticationError('Ваш токен истек. Пожалуйста, войдите снова.');

/**
 * Send error response in development
 */
const sendErrorDev = (err, res) => {
  const response = {
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack
  };
  
  // Add validation details if available
  if (err.details) {
    response.details = err.details;
  }
  
  res.status(err.statusCode).json(response);
};

/**
 * Send error response in production
 */
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    const response = {
      status: err.status,
      message: err.message
    };
    
    // Add validation details for validation errors
    if (err.name === 'ValidationError' && err.details) {
      response.details = err.details;
    }
    
    res.status(err.statusCode).json(response);
  } else {
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err);
    res.status(500).json({
      status: 'error',
      message: 'Что-то пошло не так!'
    });
  }
};

/**
 * Global error handling middleware
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Handle ValidationError in both development and production
  if (err.name === 'ValidationError') {
    err = handleValidationError(err);
  }

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    if (error.name === 'CastError') error = handleCastError(error);
    if (error.code === 11000) error = handleDuplicateFieldsError(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();

    sendErrorProd(error, res);
  }
};

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  InternalServerError,
  asyncHandler,
  globalErrorHandler
};
