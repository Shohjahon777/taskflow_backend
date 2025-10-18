/**
 * Permission constants for RBAC system
 */

// User permissions
const USER_PERMISSIONS = {
  READ_USERS: 'read:users',
  CREATE_USERS: 'create:users',
  UPDATE_USERS: 'update:users',
  DELETE_USERS: 'delete:users',
  READ_OWN_PROFILE: 'read:own_profile',
  UPDATE_OWN_PROFILE: 'update:own_profile'
};

// Project permissions
const PROJECT_PERMISSIONS = {
  READ_PROJECTS: 'read:projects',
  CREATE_PROJECTS: 'create:projects',
  UPDATE_PROJECTS: 'update:projects',
  DELETE_PROJECTS: 'delete:projects',
  MANAGE_PROJECT_TEAM: 'manage:project_team'
};

// Task permissions
const TASK_PERMISSIONS = {
  READ_TASKS: 'read:tasks',
  CREATE_TASKS: 'create:tasks',
  UPDATE_TASKS: 'update:tasks',
  DELETE_TASKS: 'delete:tasks',
  ASSIGN_TASKS: 'assign:tasks',
  UPDATE_TASK_STATUS: 'update:task_status',
  UPDATE_TASK_PROGRESS: 'update:task_progress'
};

// Subtask permissions
const SUBTASK_PERMISSIONS = {
  READ_SUBTASKS: 'read:subtasks',
  CREATE_SUBTASKS: 'create:subtasks',
  UPDATE_SUBTASKS: 'update:subtasks',
  DELETE_SUBTASKS: 'delete:subtasks'
};

// Comment permissions
const COMMENT_PERMISSIONS = {
  READ_COMMENTS: 'read:comments',
  CREATE_COMMENTS: 'create:comments',
  UPDATE_COMMENTS: 'update:comments',
  DELETE_COMMENTS: 'delete:comments'
};

// Attachment permissions
const ATTACHMENT_PERMISSIONS = {
  READ_ATTACHMENTS: 'read:attachments',
  UPLOAD_ATTACHMENTS: 'upload:attachments',
  DELETE_ATTACHMENTS: 'delete:attachments',
  DOWNLOAD_ATTACHMENTS: 'download:attachments'
};

// Department permissions
const DEPARTMENT_PERMISSIONS = {
  READ_DEPARTMENTS: 'read:departments',
  CREATE_DEPARTMENTS: 'create:departments',
  UPDATE_DEPARTMENTS: 'update:departments',
  DELETE_DEPARTMENTS: 'delete:departments'
};

// Combine all permissions
const ALL_PERMISSIONS = {
  ...USER_PERMISSIONS,
  ...PROJECT_PERMISSIONS,
  ...TASK_PERMISSIONS,
  ...SUBTASK_PERMISSIONS,
  ...COMMENT_PERMISSIONS,
  ...ATTACHMENT_PERMISSIONS,
  ...DEPARTMENT_PERMISSIONS
};

// Role definitions with their permissions
const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user'
};

// Role-permission mapping
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: Object.values(ALL_PERMISSIONS), // Admin has all permissions
  
  [ROLES.MANAGER]: [
    // User permissions
    USER_PERMISSIONS.READ_USERS,
    USER_PERMISSIONS.READ_OWN_PROFILE,
    USER_PERMISSIONS.UPDATE_OWN_PROFILE,
    
    // Project permissions
    PROJECT_PERMISSIONS.READ_PROJECTS,
    PROJECT_PERMISSIONS.CREATE_PROJECTS,
    PROJECT_PERMISSIONS.UPDATE_PROJECTS,
    PROJECT_PERMISSIONS.MANAGE_PROJECT_TEAM,
    
    // Task permissions
    TASK_PERMISSIONS.READ_TASKS,
    TASK_PERMISSIONS.CREATE_TASKS,
    TASK_PERMISSIONS.UPDATE_TASKS,
    TASK_PERMISSIONS.ASSIGN_TASKS,
    TASK_PERMISSIONS.UPDATE_TASK_STATUS,
    TASK_PERMISSIONS.UPDATE_TASK_PROGRESS,
    
    // Subtask permissions
    SUBTASK_PERMISSIONS.READ_SUBTASKS,
    SUBTASK_PERMISSIONS.CREATE_SUBTASKS,
    SUBTASK_PERMISSIONS.UPDATE_SUBTASKS,
    SUBTASK_PERMISSIONS.DELETE_SUBTASKS,
    
    // Comment permissions
    COMMENT_PERMISSIONS.READ_COMMENTS,
    COMMENT_PERMISSIONS.CREATE_COMMENTS,
    COMMENT_PERMISSIONS.UPDATE_COMMENTS,
    COMMENT_PERMISSIONS.DELETE_COMMENTS,
    
    // Attachment permissions
    ATTACHMENT_PERMISSIONS.READ_ATTACHMENTS,
    ATTACHMENT_PERMISSIONS.UPLOAD_ATTACHMENTS,
    ATTACHMENT_PERMISSIONS.DELETE_ATTACHMENTS,
    ATTACHMENT_PERMISSIONS.DOWNLOAD_ATTACHMENTS,
    
    // Department permissions
    DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS
  ],
  
  [ROLES.USER]: [
    // User permissions
    USER_PERMISSIONS.READ_OWN_PROFILE,
    USER_PERMISSIONS.UPDATE_OWN_PROFILE,
    
    // Project permissions (read only)
    PROJECT_PERMISSIONS.READ_PROJECTS,
    
    // Task permissions (limited)
    TASK_PERMISSIONS.READ_TASKS,
    TASK_PERMISSIONS.UPDATE_TASK_PROGRESS, // Can update progress of assigned tasks
    
    // Subtask permissions (limited)
    SUBTASK_PERMISSIONS.READ_SUBTASKS,
    SUBTASK_PERMISSIONS.UPDATE_SUBTASKS, // Can update subtasks of assigned tasks
    
    // Comment permissions
    COMMENT_PERMISSIONS.READ_COMMENTS,
    COMMENT_PERMISSIONS.CREATE_COMMENTS,
    COMMENT_PERMISSIONS.UPDATE_COMMENTS, // Only own comments
    COMMENT_PERMISSIONS.DELETE_COMMENTS, // Only own comments
    
    // Attachment permissions (limited)
    ATTACHMENT_PERMISSIONS.READ_ATTACHMENTS,
    ATTACHMENT_PERMISSIONS.UPLOAD_ATTACHMENTS,
    ATTACHMENT_PERMISSIONS.DOWNLOAD_ATTACHMENTS,
    
    // Department permissions (read only)
    DEPARTMENT_PERMISSIONS.READ_DEPARTMENTS
  ]
};

module.exports = {
  USER_PERMISSIONS,
  PROJECT_PERMISSIONS,
  TASK_PERMISSIONS,
  SUBTASK_PERMISSIONS,
  COMMENT_PERMISSIONS,
  ATTACHMENT_PERMISSIONS,
  DEPARTMENT_PERMISSIONS,
  ALL_PERMISSIONS,
  ROLES,
  ROLE_PERMISSIONS
};
