const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('./errors');

/**
 * Generate access token
 */
const generateAccessToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'e3ff5f077839c1331b1d893a728246685cb7dba9e3a77bffe7d52eaccf660988';
  const expiresIn = process.env.JWT_EXPIRES_IN || '15m';
  
  return jwt.sign(
    { id: userId },
    secret,
    { expiresIn }
  );
};

/**
 * Generate refresh token
 */
const generateRefreshToken = async (userId) => {
  const RefreshToken = require('../models/RefreshToken');
  return await RefreshToken.createToken(userId);
};

/**
 * Verify access token
 */
const verifyAccessToken = (token) => {
  const secret = process.env.JWT_SECRET || 'e3ff5f077839c1331b1d893a728246685cb7dba9e3a77bffe7d52eaccf660988';
  
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AuthenticationError('Токен истек. Пожалуйста, войдите снова.');
    } else if (error.name === 'JsonWebTokenError') {
      throw new AuthenticationError('Неверный токен. Пожалуйста, войдите снова.');
    }
    throw new AuthenticationError('Ошибка аутентификации.');
  }
};

/**
 * Extract token from Authorization header
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AuthenticationError('Токен не предоставлен');
  }
  return authHeader.split(' ')[1];
};

/**
 * Generate token pair (access + refresh)
 */
const generateTokenPair = async (userId) => {
  const accessToken = generateAccessToken(userId);
  const refreshToken = await generateRefreshToken(userId);
  
  return {
    accessToken,
    refreshToken: refreshToken.token
  };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  extractTokenFromHeader,
  generateTokenPair
};