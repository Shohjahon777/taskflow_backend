const { body, param, query } = require('express-validator');

/**
 * Validation rules for task endpoints
 */

const createTaskValidation = [
  body('title')
    .notEmpty()
    .withMessage('Название задачи обязательно')
    .isLength({ min: 3, max: 200 })
    .withMessage('Название задачи должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Описание задачи не может превышать 2000 символов'),
  
  body('status')
    .optional()
    .isIn(['notStarted', 'inProgress', 'paused', 'review', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: notStarted, inProgress, paused, review, completed или cancelled'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Приоритет должен быть: low, medium, high или critical'),
  
  body('assigneeId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID исполнителя'),
  
  body('dueDate')
    .notEmpty()
    .withMessage('Срок выполнения обязателен')
    .isISO8601()
    .withMessage('Неверный формат даты выполнения')
    .custom((value) => {
      const dueDate = new Date(value);
      const now = new Date();
      if (dueDate <= now) {
        throw new Error('Срок выполнения должен быть в будущем');
      }
      return true;
    }),
  
  body('startDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты начала')
    .custom((value, { req }) => {
      if (value && req.body.dueDate) {
        const startDate = new Date(value);
        const dueDate = new Date(req.body.dueDate);
        if (startDate >= dueDate) {
          throw new Error('Дата начала должна быть раньше срока выполнения');
        }
      }
      return true;
    }),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Теги должны быть массивом')
    .custom((value) => {
      if (value && value.length > 0) {
        const isValid = value.every(tag => 
          typeof tag === 'string' && tag.trim().length > 0 && tag.length <= 50
        );
        if (!isValid) {
          throw new Error('Теги должны быть строками от 1 до 50 символов');
        }
      }
      return true;
    }),
  
  body('estimatedTime')
    .optional()
    .isNumeric()
    .withMessage('Оценочное время должно быть числом')
    .custom((value) => {
      if (value < 0) {
        throw new Error('Оценочное время не может быть отрицательным');
      }
      return true;
    })
];

const updateTaskValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID задачи'),
  
  body('title')
    .optional()
    .isLength({ min: 3, max: 200 })
    .withMessage('Название задачи должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Описание задачи не может превышать 2000 символов'),
  
  body('status')
    .optional()
    .isIn(['notStarted', 'inProgress', 'paused', 'review', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: notStarted, inProgress, paused, review, completed или cancelled'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Приоритет должен быть: low, medium, high или critical'),
  
  body('assigneeId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID исполнителя'),
  
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты выполнения'),
  
  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Прогресс должен быть от 0 до 100'),
  
  body('estimatedTime')
    .optional()
    .isNumeric()
    .withMessage('Оценочное время должно быть числом')
    .custom((value) => {
      if (value < 0) {
        throw new Error('Оценочное время не может быть отрицательным');
      }
      return true;
    })
];

const getTaskValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID задачи')
];

const getProjectTasksValidation = [
  param('projectId')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  query('status')
    .optional()
    .isIn(['notStarted', 'inProgress', 'paused', 'review', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: notStarted, inProgress, paused, review, completed или cancelled'),
  
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Приоритет должен быть: low, medium, high или critical'),
  
  query('assigneeId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID исполнителя'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Номер страницы должен быть положительным числом'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Лимит должен быть от 1 до 100')
];

const updateTaskStatusValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID задачи'),
  
  body('status')
    .notEmpty()
    .withMessage('Статус обязателен')
    .isIn(['notStarted', 'inProgress', 'paused', 'review', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: notStarted, inProgress, paused, review, completed или cancelled')
];

const updateTaskProgressValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID задачи'),
  
  body('progress')
    .notEmpty()
    .withMessage('Прогресс обязателен')
    .isInt({ min: 0, max: 100 })
    .withMessage('Прогресс должен быть от 0 до 100')
];

const assignTaskValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID задачи'),
  
  body('assigneeId')
    .notEmpty()
    .withMessage('ID исполнителя обязателен')
    .isMongoId()
    .withMessage('Неверный формат ID исполнителя')
];

const getGanttDataValidation = [
  param('projectId')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты начала'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты окончания')
    .custom((value, { req }) => {
      if (value && req.query.startDate) {
        const startDate = new Date(req.query.startDate);
        const endDate = new Date(value);
        if (endDate <= startDate) {
          throw new Error('Дата окончания должна быть позже даты начала');
        }
      }
      return true;
    })
];

module.exports = {
  createTaskValidation,
  updateTaskValidation,
  getTaskValidation,
  getProjectTasksValidation,
  updateTaskStatusValidation,
  updateTaskProgressValidation,
  assignTaskValidation,
  getGanttDataValidation
};
