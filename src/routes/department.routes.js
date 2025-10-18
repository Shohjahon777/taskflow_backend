const express = require('express');
const DepartmentController = require('../controllers/departmentController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { DEPARTMENT_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// Import validation rules
const {
  createDepartmentValidation,
  updateDepartmentValidation,
  getDepartmentValidation,
  getDepartmentsValidation
} = require('../validators/departmentValidators');

/**
 * @route   GET /api/v1/departments
 * @desc    Get all departments with pagination and filtering
 * @access  Private (requires READ_DEPARTMENTS permission)
 */
router.get(
  '/',
  authorize(DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS),
  getDepartmentsValidation,
  validate,
  DepartmentController.getDepartments
);

/**
 * @route   GET /api/v1/departments/select
 * @desc    Get departments for select/dropdown
 * @access  Private (requires READ_DEPARTMENTS permission)
 */
router.get(
  '/select',
  authorize(DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS),
  DepartmentController.getDepartmentsForSelect
);

/**
 * @route   GET /api/v1/departments/:id
 * @desc    Get department by ID
 * @access  Private (requires READ_DEPARTMENTS permission)
 */
router.get(
  '/:id',
  authorize(DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS),
  getDepartmentValidation,
  validate,
  DepartmentController.getDepartment
);

/**
 * @route   POST /api/v1/departments
 * @desc    Create new department
 * @access  Private (requires CREATE_DEPARTMENTS permission)
 */
router.post(
  '/',
  authorize(DEPARTMENT_PERMISSIONS.CREATE_DEPARTMENTS),
  createDepartmentValidation,
  validate,
  DepartmentController.createDepartment
);

/**
 * @route   PUT /api/v1/departments/:id
 * @desc    Update department
 * @access  Private (requires UPDATE_DEPARTMENTS permission)
 */
router.put(
  '/:id',
  authorize(DEPARTMENT_PERMISSIONS.UPDATE_DEPARTMENTS),
  updateDepartmentValidation,
  validate,
  DepartmentController.updateDepartment
);

/**
 * @route   DELETE /api/v1/departments/:id
 * @desc    Delete department
 * @access  Private (requires DELETE_DEPARTMENTS permission)
 */
router.delete(
  '/:id',
  authorize(DEPARTMENT_PERMISSIONS.DELETE_DEPARTMENTS),
  getDepartmentValidation,
  validate,
  DepartmentController.deleteDepartment
);

/**
 * @route   GET /api/v1/departments/:id/statistics
 * @desc    Get department statistics
 * @access  Private (requires READ_DEPARTMENTS permission)
 */
router.get(
  '/:id/statistics',
  authorize(DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS),
  getDepartmentValidation,
  validate,
  DepartmentController.getDepartmentStatistics
);

/**
 * @route   PATCH /api/v1/departments/:id/toggle
 * @desc    Toggle department status (active/inactive)
 * @access  Private (requires UPDATE_DEPARTMENTS permission)
 */
router.patch(
  '/:id/toggle',
  authorize(DEPARTMENT_PERMISSIONS.UPDATE_DEPARTMENTS),
  getDepartmentValidation,
  validate,
  DepartmentController.toggleDepartmentStatus
);

module.exports = router;
