const { body } = require('express-validator');

/**
 * Validation rules for authentication endpoints
 */

const loginValidation = [
  body('login')
    .notEmpty()
    .withMessage('Логин обязателен')
    .isLength({ min: 3, max: 50 })
    .withMessage('Логин должен содержать от 3 до 50 символов'),
  
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов')
];

const refreshTokenValidation = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token обязателен')
    .isLength({ min: 10 })
    .withMessage('Неверный формат refresh token')
];

module.exports = {
  loginValidation,
  refreshTokenValidation
};
