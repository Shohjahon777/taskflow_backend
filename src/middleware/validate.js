const { validationResult } = require('express-validator');
const { ValidationError } = require('../utils/errors');

/**
 * Validation middleware to check express-validator results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    
    const errorMessages = errorDetails.map(err => `${err.field}: ${err.message}`);
    const message = `Ошибка валидации: ${errorMessages.join(', ')}`;
    
    const validationError = new ValidationError(message);
    validationError.details = errorDetails;
    
    throw validationError;
  }
  
  next();
};

module.exports = validate;
