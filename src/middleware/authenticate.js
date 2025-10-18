const { verifyAccessToken } = require('../utils/jwtUtils');
const { AuthenticationError } = require('../utils/errors');
const User = require('../models/User');

/**
 * Authentication middleware to verify JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AuthenticationError('Токен не предоставлен');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new AuthenticationError('Токен не предоставлен');
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Get user from database
    const user = await User.findById(decoded.id)
      .select('-password')
      .populate('department', 'name');

    if (!user) {
      throw new AuthenticationError('Пользователь не найден');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Аккаунт деактивирован');
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication middleware (doesn't throw error if no token)
 */
const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      req.user = null;
      return next();
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Get user from database
    const user = await User.findById(decoded.id)
      .select('-password')
      .populate('department', 'name');

    if (user && user.isActive) {
      req.user = user;
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // If token is invalid, just set user to null instead of throwing error
    req.user = null;
    next();
  }
};

module.exports = {
  authenticate,
  optionalAuthenticate
};
