const express = require('express');
const UserController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/authenticate');
const { authorize: authorizePermission } = require('../middleware/authorize');
const { 
  createUserValidation, 
  updateUserValidation, 
  getUserValidation, 
  getUsersValidation 
} = require('../validators/userValidators');
const validate = require('../middleware/validate');
const { USER_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/v1/users
 * @desc    Get users list
 * @access  Private (requires READ_USERS permission)
 */
router.get(
  '/', 
  authorizePermission(USER_PERMISSIONS.READ_USERS),
  getUsersValidation,
  validate,
  UserController.getUsers
);

/**
 * @route   GET /api/v1/users/statistics
 * @desc    Get user statistics
 * @access  Private (requires READ_USERS permission)
 */
router.get(
  '/statistics',
  authorizePermission(USER_PERMISSIONS.READ_USERS),
  UserController.getUserStatistics
);

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Private (requires READ_USERS or READ_OWN_PROFILE permission)
 */
router.get(
  '/:id',
  getUserValidation,
  validate,
  UserController.getUserById
);

/**
 * @route   POST /api/v1/users
 * @desc    Create new user
 * @access  Private (requires CREATE_USERS permission)
 */
router.post(
  '/',
  authorizePermission(USER_PERMISSIONS.CREATE_USERS),
  createUserValidation,
  validate,
  UserController.createUser
);

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update user
 * @access  Private (requires UPDATE_USERS or UPDATE_OWN_PROFILE permission)
 */
router.put(
  '/:id',
  updateUserValidation,
  validate,
  UserController.updateUser
);

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user
 * @access  Private (requires DELETE_USERS permission)
 */
router.delete(
  '/:id',
  authorizePermission(USER_PERMISSIONS.DELETE_USERS),
  getUserValidation,
  validate,
  UserController.deleteUser
);

module.exports = router;
