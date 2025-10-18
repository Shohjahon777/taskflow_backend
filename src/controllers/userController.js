const UserService = require('../services/userService');
const { asyncHandler } = require('../utils/errors');

/**
 * User controller
 */
class UserController {
  /**
   * Get users list
   */
  static getUsers = asyncHandler(async (req, res) => {
    const filters = {
      departmentId: req.query.departmentId,
      role: req.query.role,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder
    };

    const result = await UserService.getUsers(filters);

    res.status(200).json({
      status: 'success',
      data: result.users,
      pagination: result.pagination
    });
  });

  /**
   * Get user by ID
   */
  static getUserById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await UserService.getUserById(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Create new user
   */
  static createUser = asyncHandler(async (req, res) => {
    const userData = req.body;

    const result = await UserService.createUser(userData);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update user
   */
  static updateUser = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const result = await UserService.updateUser(id, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Delete user
   */
  static deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await UserService.deleteUser(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Get user statistics
   */
  static getUserStatistics = asyncHandler(async (req, res) => {
    const result = await UserService.getUserStatistics();

    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = UserController;
