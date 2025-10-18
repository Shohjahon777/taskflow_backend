const { AuthorizationError } = require('../utils/errors');
const { ROLE_PERMISSIONS } = require('../constants/permissions');

/**
 * Authorization middleware to check user permissions
 */
const authorize = (...permissions) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        throw new AuthorizationError('Пользователь не аутентифицирован');
      }

      // Get user's role
      const userRole = req.user.role;
      
      // Get permissions for user's role
      const userPermissions = ROLE_PERMISSIONS[userRole] || [];

      // Check if user has any of the required permissions
      const hasPermission = permissions.some(permission => 
        userPermissions.includes(permission)
      );

      if (!hasPermission) {
        throw new AuthorizationError('Недостаточно прав доступа');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Role-based authorization middleware
 */
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthorizationError('Пользователь не аутентифицирован');
      }

      if (!roles.includes(req.user.role)) {
        throw new AuthorizationError('Недостаточно прав доступа');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Resource ownership middleware - check if user owns the resource
 */
const authorizeOwnership = (resourceUserIdField = 'userId') => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthorizationError('Пользователь не аутентифицирован');
      }

      // Admin can access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      // Check if user owns the resource
      const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
      
      if (resourceUserId && resourceUserId !== req.user._id.toString()) {
        throw new AuthorizationError('Доступ запрещен: вы можете изменять только свои ресурсы');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Department-based authorization middleware
 */
const authorizeDepartment = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AuthorizationError('Пользователь не аутентифицирован');
    }

    // Admin can access any department
    if (req.user.role === 'admin') {
      return next();
    }

    // Manager can access their department
    if (req.user.role === 'manager') {
      return next();
    }

    // Regular users can only access their own department
    const targetDepartmentId = req.params.departmentId || req.body.departmentId;
    
    if (targetDepartmentId && targetDepartmentId !== req.user.department._id.toString()) {
      throw new AuthorizationError('Доступ запрещен: вы можете работать только в своем отделе');
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Project team authorization middleware
 */
const authorizeProjectTeam = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AuthorizationError('Пользователь не аутентифицирован');
    }

    // Admin can access any project
    if (req.user.role === 'admin') {
      return next();
    }

    // Get project ID from params or body
    const projectId = req.params.projectId || req.body.projectId;
    
    if (!projectId) {
      return next();
    }

    // Check if user is part of the project team
    const Project = require('../models/Project');
    const project = await Project.findById(projectId);
    
    if (!project) {
      throw new AuthorizationError('Проект не найден');
    }

    const isTeamMember = project.team.some(member => 
      member.user.toString() === req.user._id.toString()
    );

    if (!isTeamMember && req.user.role !== 'manager') {
      throw new AuthorizationError('Доступ запрещен: вы не являетесь участником проекта');
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authorize,
  authorizeRole,
  authorizeOwnership,
  authorizeDepartment,
  authorizeProjectTeam
};
