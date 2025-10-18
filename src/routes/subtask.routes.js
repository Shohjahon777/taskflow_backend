const express = require('express');
const SubtaskController = require('../controllers/subtaskController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { SUBTASK_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// Validation rules
const createSubtaskValidation = [
  param('taskId').isMongoId().withMessage('Неверный формат ID задачи'),
  body('title')
    .notEmpty()
    .withMessage('Название подзадачи обязательно')
    .isLength({ min: 1, max: 200 })
    .withMessage('Название подзадачи должно содержать от 1 до 200 символов')
];

const updateSubtaskValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID подзадачи'),
  body('title')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Название подзадачи должно содержать от 1 до 200 символов'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Статус завершения должен быть булевым значением')
];

const getSubtaskValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID подзадачи')
];

/**
 * @route   POST /api/v1/tasks/:taskId/subtasks
 * @desc    Create new subtask
 * @access  Private (requires CREATE_SUBTASKS permission)
 */
router.post(
  '/tasks/:taskId/subtasks',
  authorize(SUBTASK_PERMISSIONS.CREATE_SUBTASKS),
  createSubtaskValidation,
  validate,
  SubtaskController.createSubtask
);

/**
 * @route   PUT /api/v1/subtasks/:id
 * @desc    Update subtask
 * @access  Private (requires UPDATE_SUBTASKS permission)
 */
router.put(
  '/:id',
  authorize(SUBTASK_PERMISSIONS.UPDATE_SUBTASKS),
  updateSubtaskValidation,
  validate,
  SubtaskController.updateSubtask
);

/**
 * @route   DELETE /api/v1/subtasks/:id
 * @desc    Delete subtask
 * @access  Private (requires DELETE_SUBTASKS permission)
 */
router.delete(
  '/:id',
  authorize(SUBTASK_PERMISSIONS.DELETE_SUBTASKS),
  getSubtaskValidation,
  validate,
  SubtaskController.deleteSubtask
);

/**
 * @route   PATCH /api/v1/subtasks/:id/toggle
 * @desc    Toggle subtask completion
 * @access  Private (requires UPDATE_SUBTASKS permission)
 */
router.patch(
  '/:id/toggle',
  authorize(SUBTASK_PERMISSIONS.UPDATE_SUBTASKS),
  getSubtaskValidation,
  validate,
  SubtaskController.toggleSubtask
);

module.exports = router;
