const { body, param, query } = require('express-validator');

/**
 * Validation rules for user endpoints
 */

const createUserValidation = [
  body('login')
    .notEmpty()
    .withMessage('Логин обязателен')
    .isLength({ min: 3, max: 50 })
    .withMessage('Логин должен содержать от 3 до 50 символов')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Логин может содержать только буквы, цифры и подчеркивания'),
  
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Пароль должен содержать минимум одну строчную букву, одну заглавную букву и одну цифру'),
  
  body('role')
    .notEmpty()
    .withMessage('Роль обязательна')
    .isIn(['admin', 'manager', 'user'])
    .withMessage('Роль должна быть: admin, manager или user'),
  
  body('firstName')
    .notEmpty()
    .withMessage('Имя обязательно')
    .isLength({ min: 2, max: 50 })
    .withMessage('Имя должно содержать от 2 до 50 символов'),
  
  body('lastName')
    .notEmpty()
    .withMessage('Фамилия обязательна')
    .isLength({ min: 2, max: 50 })
    .withMessage('Фамилия должна содержать от 2 до 50 символов'),
  
  body('email')
    .isEmail()
    .withMessage('Неверный формат email')
    .normalizeEmail(),
  
  body('departmentId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID отдела'),
  
  body('department')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID отдела')
];

const updateUserValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID пользователя'),
  
  body('login')
    .optional()
    .isLength({ min: 3, max: 50 })
    .withMessage('Логин должен содержать от 3 до 50 символов')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Логин может содержать только буквы, цифры и подчеркивания'),
  
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Пароль должен содержать минимум одну строчную букву, одну заглавную букву и одну цифру'),
  
  body('role')
    .optional()
    .isIn(['admin', 'manager', 'user'])
    .withMessage('Роль должна быть: admin, manager или user'),
  
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Имя должно содержать от 2 до 50 символов'),
  
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Фамилия должна содержать от 2 до 50 символов'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Неверный формат email')
    .normalizeEmail(),
  
  body('departmentId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID отдела')
];

const getUserValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID пользователя')
];

const getUsersValidation = [
  query('departmentId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID отдела'),
  
  query('role')
    .optional()
    .isIn(['admin', 'manager', 'user'])
    .withMessage('Роль должна быть: admin, manager или user'),
  
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Поисковый запрос должен содержать от 1 до 100 символов'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Номер страницы должен быть положительным числом'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Лимит должен быть от 1 до 100')
];

module.exports = {
  createUserValidation,
  updateUserValidation,
  getUserValidation,
  getUsersValidation
};
