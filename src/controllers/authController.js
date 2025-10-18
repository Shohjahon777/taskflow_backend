const AuthService = require('../services/authService');
const { asyncHandler } = require('../utils/errors');

/**
 * Authentication controller
 */
class AuthController {
  /**
   * Login user
   */
  static login = asyncHandler(async (req, res) => {
    const { login, password } = req.body;
    
    const result = await AuthService.login(login, password);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Refresh access token
   */
  static refresh = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    
    const result = await AuthService.refresh(refreshToken);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Logout user
   */
  static logout = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    
    const result = await AuthService.logout(refreshToken);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Logout from all devices
   */
  static logoutAll = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    
    const result = await AuthService.logoutAll(userId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Get current user profile
   */
  static getProfile = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    
    const result = await AuthService.getProfile(userId);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Change password
   */
  static changePassword = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { currentPassword, newPassword } = req.body;
    
    const result = await AuthService.changePassword(userId, currentPassword, newPassword);
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = AuthController;
