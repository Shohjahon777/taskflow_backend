const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { generateTokenPair, verifyAccessToken } = require('../utils/jwtUtils');
const { AuthenticationError, NotFoundError } = require('../utils/errors');

/**
 * Authentication service
 */
class AuthService {
  /**
   * Login user with credentials
   */
  static async login(login, password) {
    try {
      // Find user by login or email
      const user = await User.findByCredentials(login, password);
      
      // Generate token pair
      const tokens = await generateTokenPair(user._id);
      
      // Return user data and tokens
      return {
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: user._id,
          login: user.login,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          avatar: user.avatar,
          department: {
            id: user.department._id,
            name: user.department.name
          }
        }
      };
    } catch (error) {
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Refresh access token using refresh token
   */
  static async refresh(refreshToken) {
    try {
      // Find valid refresh token
      const tokenDoc = await RefreshToken.findValidToken(refreshToken);
      
      if (!tokenDoc) {
        throw new AuthenticationError('Неверный или истекший refresh token');
      }

      // Update last used timestamp
      await tokenDoc.updateLastUsed();

      // Generate new access token
      const newAccessToken = require('../utils/jwtUtils').generateAccessToken(tokenDoc.user._id);

      return {
        token: newAccessToken
      };
    } catch (error) {
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Logout user by revoking refresh token
   */
  static async logout(refreshToken) {
    try {
      if (!refreshToken) {
        throw new AuthenticationError('Refresh token обязателен');
      }

      // Find and revoke the refresh token
      const tokenDoc = await RefreshToken.findOne({ token: refreshToken });
      
      if (tokenDoc) {
        await tokenDoc.revoke();
      }

      return { message: 'Успешный выход из системы' };
    } catch (error) {
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Logout user from all devices
   */
  static async logoutAll(userId) {
    try {
      // Revoke all user's refresh tokens
      await RefreshToken.revokeAllUserTokens(userId);
      
      return { message: 'Успешный выход из всех устройств' };
    } catch (error) {
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(userId) {
    try {
      const user = await User.findById(userId)
        .select('-password')
        .populate('department', 'name');

      if (!user) {
        throw new NotFoundError('Пользователь не найден');
      }

      return {
        id: user._id,
        login: user.login,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatar: user.avatar,
        department: {
          id: user.department._id,
          name: user.department.name
        },
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Change user password
   */
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId).select('+password');
      
      if (!user) {
        throw new NotFoundError('Пользователь не найден');
      }

      // Verify current password
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      
      if (!isCurrentPasswordValid) {
        throw new AuthenticationError('Неверный текущий пароль');
      }

      // Update password
      user.password = newPassword;
      await user.save();

      // Revoke all refresh tokens to force re-login
      await RefreshToken.revokeAllUserTokens(userId);

      return { message: 'Пароль успешно изменен' };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof AuthenticationError) {
        throw error;
      }
      throw new AuthenticationError(error.message);
    }
  }

  /**
   * Clean up expired tokens (should be called periodically)
   */
  static async cleanupExpiredTokens() {
    try {
      const result = await RefreshToken.cleanupExpiredTokens();
      return { message: `Удалено ${result.deletedCount} истекших токенов` };
    } catch (error) {
      throw new AuthenticationError(error.message);
    }
  }
}

module.exports = AuthService;
