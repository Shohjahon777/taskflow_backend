const { body, param, query } = require('express-validator');

/**
 * Validation rules for project endpoints
 */

const createProjectValidation = [
  body('name')
    .notEmpty()
    .withMessage('Название проекта обязательно')
    .isLength({ min: 3, max: 200 })
    .withMessage('Название проекта должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Описание проекта не может превышать 1000 символов'),
  
  body('status')
    .optional()
    .isIn(['planning', 'active', 'paused', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: planning, active, paused, completed или cancelled'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Приоритет должен быть: low, medium, high или critical'),
  
  body('startDate')
    .notEmpty()
    .withMessage('Дата начала обязательна')
    .isISO8601()
    .withMessage('Неверный формат даты начала')
    .custom((value) => {
      const startDate = new Date(value);
      const now = new Date();
      if (startDate < now) {
        throw new Error('Дата начала не может быть в прошлом');
      }
      return true;
    }),
  
  body('endDate')
    .notEmpty()
    .withMessage('Дата окончания обязательна')
    .isISO8601()
    .withMessage('Неверный формат даты окончания')
    .custom((value, { req }) => {
      const endDate = new Date(value);
      const startDate = new Date(req.body.startDate);
      if (endDate <= startDate) {
        throw new Error('Дата окончания должна быть позже даты начала');
      }
      return true;
    }),
  
  body('departmentId')
    .notEmpty()
    .withMessage('Отдел обязателен')
    .isMongoId()
    .withMessage('Неверный формат ID отдела'),
  
  body('teamIds')
    .optional()
    .isArray()
    .withMessage('Команда должна быть массивом')
    .custom((value) => {
      if (value && value.length > 0) {
        const isValid = value.every(item => {
          // Support both simple user IDs and objects with userId and role
          if (typeof item === 'string') {
            return /^[0-9a-fA-F]{24}$/.test(item);
          } else if (typeof item === 'object' && item.userId && item.role) {
            return /^[0-9a-fA-F]{24}$/.test(item.userId) && 
                   ['project_manager', 'developer', 'designer', 'tester', 'analyst', 'observer'].includes(item.role);
          }
          return false;
        });
        if (!isValid) {
          throw new Error('Неверный формат участников команды. Используйте массив ID пользователей или объектов {userId, role}');
        }
      }
      return true;
    }),
  
  body('budget')
    .optional()
    .isNumeric()
    .withMessage('Бюджет должен быть числом')
    .custom((value) => {
      if (value < 0) {
        throw new Error('Бюджет не может быть отрицательным');
      }
      return true;
    })
];

const updateProjectValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  body('name')
    .optional()
    .isLength({ min: 3, max: 200 })
    .withMessage('Название проекта должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Описание проекта не может превышать 1000 символов'),
  
  body('status')
    .optional()
    .isIn(['planning', 'active', 'paused', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: planning, active, paused, completed или cancelled'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Приоритет должен быть: low, medium, high или critical'),
  
  body('endDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты окончания'),
  
  body('budget')
    .optional()
    .isNumeric()
    .withMessage('Бюджет должен быть числом')
    .custom((value) => {
      if (value < 0) {
        throw new Error('Бюджет не может быть отрицательным');
      }
      return true;
    })
];

const getProjectValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта')
];

const getProjectsValidation = [
  query('departmentId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID отдела'),
  
  query('status')
    .optional()
    .isIn(['planning', 'active', 'paused', 'completed', 'cancelled'])
    .withMessage('Статус должен быть: planning, active, paused, completed или cancelled'),
  
  query('userId')
    .optional()
    .isMongoId()
    .withMessage('Неверный формат ID пользователя'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Номер страницы должен быть положительным числом'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Лимит должен быть от 1 до 100')
];

const addTeamMemberValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  body('userId')
    .notEmpty()
    .withMessage('ID пользователя обязателен')
    .isMongoId()
    .withMessage('Неверный формат ID пользователя'),
  
  body('role')
    .notEmpty()
    .withMessage('Роль обязательна')
    .isIn(['project_manager', 'developer', 'designer', 'tester', 'analyst', 'observer'])
    .withMessage('Роль должна быть: project_manager, developer, designer, tester, analyst или observer')
];

const removeTeamMemberValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  param('userId')
    .isMongoId()
    .withMessage('Неверный формат ID пользователя')
];

const bulkTeamManagementValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  body('action')
    .notEmpty()
    .withMessage('Действие обязательно')
    .isIn(['add', 'remove', 'update'])
    .withMessage('Действие должно быть: add, remove или update'),
  
  body('members')
    .notEmpty()
    .withMessage('Список участников обязателен')
    .isArray()
    .withMessage('Участники должны быть массивом')
    .custom((value) => {
      if (value && value.length > 0) {
        const isValid = value.every(member => {
          return member.userId && 
                 /^[0-9a-fA-F]{24}$/.test(member.userId) &&
                 member.role &&
                 ['project_manager', 'developer', 'designer', 'tester', 'analyst', 'observer'].includes(member.role);
        });
        if (!isValid) {
          throw new Error('Неверный формат участников. Каждый участник должен иметь userId и role');
        }
      }
      return true;
    })
];

const milestoneValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  body('name')
    .notEmpty()
    .withMessage('Название вехи обязательно')
    .isLength({ min: 3, max: 200 })
    .withMessage('Название вехи должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Описание вехи не может превышать 1000 символов'),
  
  body('dueDate')
    .notEmpty()
    .withMessage('Дата выполнения обязательна')
    .isISO8601()
    .withMessage('Неверный формат даты выполнения'),
  
  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Прогресс должен быть от 0 до 100')
];

const updateMilestoneValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  param('milestoneId')
    .notEmpty()
    .withMessage('ID вехи обязателен'),
  
  body('name')
    .optional()
    .isLength({ min: 3, max: 200 })
    .withMessage('Название вехи должно содержать от 3 до 200 символов'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Описание вехи не может превышать 1000 символов'),
  
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Неверный формат даты выполнения'),
  
  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Прогресс должен быть от 0 до 100'),
  
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Статус завершения должен быть true или false')
];

const blockerValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  body('description')
    .notEmpty()
    .withMessage('Описание блокера обязательно')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Описание блокера должно содержать от 10 до 1000 символов'),
  
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Серьезность должна быть: low, medium, high или critical'),
  
  body('affectedMembers')
    .optional()
    .isArray()
    .withMessage('Затронутые участники должны быть массивом')
    .custom((value) => {
      if (value && value.length > 0) {
        const isValid = value.every(id => /^[0-9a-fA-F]{24}$/.test(id));
        if (!isValid) {
          throw new Error('Неверный формат ID затронутых участников');
        }
      }
      return true;
    })
];

const updateBlockerValidation = [
  param('id')
    .isMongoId()
    .withMessage('Неверный формат ID проекта'),
  
  param('blockerId')
    .notEmpty()
    .withMessage('ID блокера обязателен'),
  
  body('description')
    .optional()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Описание блокера должно содержать от 10 до 1000 символов'),
  
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Серьезность должна быть: low, medium, high или critical'),
  
  body('status')
    .optional()
    .isIn(['open', 'in_progress', 'resolved'])
    .withMessage('Статус должен быть: open, in_progress или resolved'),
  
  body('affectedMembers')
    .optional()
    .isArray()
    .withMessage('Затронутые участники должны быть массивом')
    .custom((value) => {
      if (value && value.length > 0) {
        const isValid = value.every(id => /^[0-9a-fA-F]{24}$/.test(id));
        if (!isValid) {
          throw new Error('Неверный формат ID затронутых участников');
        }
      }
      return true;
    })
];

module.exports = {
  createProjectValidation,
  updateProjectValidation,
  getProjectValidation,
  getProjectsValidation,
  addTeamMemberValidation,
  removeTeamMemberValidation,
  bulkTeamManagementValidation,
  milestoneValidation,
  updateMilestoneValidation,
  blockerValidation,
  updateBlockerValidation
};
