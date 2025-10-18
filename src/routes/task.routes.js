const express = require('express');
const TaskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authenticate');
const { authorize, authorizeProjectTeam } = require('../middleware/authorize');
const { 
  createTaskValidation, 
  updateTaskValidation, 
  getTaskValidation, 
  getProjectTasksValidation,
  updateTaskStatusValidation,
  updateTaskProgressValidation,
  assignTaskValidation,
  getGanttDataValidation
} = require('../validators/taskValidators');
const validate = require('../middleware/validate');
const { TASK_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/v1/projects/:projectId/tasks
 * @desc    Get tasks by project
 * @access  Private (requires READ_TASKS permission or project team membership)
 */
router.get(
  '/projects/:projectId/tasks',
  authorize(TASK_PERMISSIONS.READ_TASKS),
  getProjectTasksValidation,
  validate,
  TaskController.getProjectTasks
);

/**
 * @route   GET /api/v1/tasks/:id
 * @desc    Get task by ID
 * @access  Private (requires READ_TASKS permission or project team membership)
 */
router.get(
  '/tasks/:id',
  getTaskValidation,
  validate,
  TaskController.getTaskById
);

/**
 * @route   POST /api/v1/projects/:projectId/tasks
 * @desc    Create new task
 * @access  Private (requires CREATE_TASKS permission)
 */
router.post(
  '/projects/:projectId/tasks',
  authorize(TASK_PERMISSIONS.CREATE_TASKS),
  createTaskValidation,
  validate,
  TaskController.createTask
);

/**
 * @route   PUT /api/v1/tasks/:id
 * @desc    Update task
 * @access  Private (requires UPDATE_TASKS permission or project team membership)
 */
router.put(
  '/tasks/:id',
  updateTaskValidation,
  validate,
  TaskController.updateTask
);

/**
 * @route   DELETE /api/v1/tasks/:id
 * @desc    Delete task
 * @access  Private (requires DELETE_TASKS permission)
 */
router.delete(
  '/tasks/:id',
  authorize(TASK_PERMISSIONS.DELETE_TASKS),
  getTaskValidation,
  validate,
  TaskController.deleteTask
);

/**
 * @route   PATCH /api/v1/tasks/:id/status
 * @desc    Update task status
 * @access  Private (requires UPDATE_TASK_STATUS permission or project team membership)
 */
router.patch(
  '/tasks/:id/status',
  updateTaskStatusValidation,
  validate,
  TaskController.updateTaskStatus
);

/**
 * @route   PATCH /api/v1/tasks/:id/progress
 * @desc    Update task progress
 * @access  Private (requires UPDATE_TASK_PROGRESS permission or project team membership)
 */
router.patch(
  '/tasks/:id/progress',
  updateTaskProgressValidation,
  validate,
  TaskController.updateTaskProgress
);

/**
 * @route   PATCH /api/v1/tasks/:id/assign
 * @desc    Assign task to user
 * @access  Private (requires ASSIGN_TASKS permission)
 */
router.patch(
  '/tasks/:id/assign',
  authorize(TASK_PERMISSIONS.ASSIGN_TASKS),
  assignTaskValidation,
  validate,
  TaskController.assignTask
);

/**
 * @route   GET /api/v1/projects/:projectId/tasks/gantt
 * @desc    Get Gantt chart data
 * @access  Private (requires READ_TASKS permission or project team membership)
 */
router.get(
  '/projects/:projectId/tasks/gantt',
  authorize(TASK_PERMISSIONS.READ_TASKS),
  getGanttDataValidation,
  validate,
  TaskController.getGanttData
);

module.exports = router;
