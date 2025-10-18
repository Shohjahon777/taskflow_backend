const { body, param, query } = require('express-validator');

/**
 * Validation rules for department endpoints
 */

const createDepartmentValidation = [
  body('name')
    .notEmpty()
    .withMessage('Название отдела обязательно')
    .isLength({ min: 2, max: 100 })
    .withMessage('Название отдела должно содержать от 2 до 100 символов')
    .trim(),

  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Описание отдела не может превышать 500 символов')
    .trim(),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Статус активности должен быть булевым значением')
];

const updateDepartmentValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID отдела'),

  body('name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Название отдела должно содержать от 2 до 100 символов')
    .trim(),

  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Описание отдела не может превышать 500 символов')
    .trim(),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Статус активности должен быть булевым значением')
];

const getDepartmentValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID отдела')
];

const getDepartmentsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Номер страницы должен быть положительным числом'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Лимит должен быть от 1 до 100'),

  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Поисковый запрос должен содержать от 1 до 100 символов')
    .trim(),

  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('Фильтр активности должен быть булевым значением')
];

module.exports = {
  createDepartmentValidation,
  updateDepartmentValidation,
  getDepartmentValidation,
  getDepartmentsValidation
};
