const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: [true, 'Refresh token обязателен'],
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Пользователь обязателен']
  },
  expiresAt: {
    type: Date,
    required: [true, 'Дата истечения обязательна'],
    index: { expireAfterSeconds: 0 } // TTL index
  },
  isRevoked: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastUsedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
refreshTokenSchema.index({ user: 1 });
refreshTokenSchema.index({ isRevoked: 1 });

// Static method to create refresh token
refreshTokenSchema.statics.createToken = async function(userId) {
  const jwt = require('jsonwebtoken');
  const crypto = require('crypto');
  
  // Generate a secure random token
  const token = crypto.randomBytes(64).toString('hex');
  
  // Set expiration time (7 days by default)
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  const expiresAt = new Date(Date.now() + this.parseExpiration(expiresIn));
  
  // Create and save the token
  const refreshToken = new this({
    token,
    user: userId,
    expiresAt
  });
  
  await refreshToken.save();
  return refreshToken;
};

// Static method to parse expiration string
refreshTokenSchema.statics.parseExpiration = function(expiresIn) {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) {
    throw new Error('Неверный формат времени истечения');
  }
  
  const value = parseInt(match[1]);
  const unit = match[2];
  
  const multipliers = {
    s: 1000,        // seconds
    m: 60 * 1000,   // minutes
    h: 60 * 60 * 1000, // hours
    d: 24 * 60 * 60 * 1000 // days
  };
  
  return value * multipliers[unit];
};

// Static method to find valid token
refreshTokenSchema.statics.findValidToken = async function(token) {
  return await this.findOne({
    token,
    isRevoked: false,
    expiresAt: { $gt: new Date() }
  }).populate('user', 'id login role firstName lastName email avatar department');
};

// Instance method to revoke token
refreshTokenSchema.methods.revoke = function() {
  this.isRevoked = true;
  return this.save();
};

// Instance method to update last used
refreshTokenSchema.methods.updateLastUsed = function() {
  this.lastUsedAt = new Date();
  return this.save();
};

// Static method to revoke all user tokens
refreshTokenSchema.statics.revokeAllUserTokens = async function(userId) {
  return await this.updateMany(
    { user: userId, isRevoked: false },
    { isRevoked: true }
  );
};

// Static method to clean up expired tokens
refreshTokenSchema.statics.cleanupExpiredTokens = async function() {
  return await this.deleteMany({
    $or: [
      { expiresAt: { $lt: new Date() } },
      { isRevoked: true }
    ]
  });
};

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
