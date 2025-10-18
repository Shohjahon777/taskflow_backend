const express = require('express');
const ProjectController = require('../controllers/projectController');
const { authenticate } = require('../middleware/authenticate');
const { authorize, authorizeProjectTeam } = require('../middleware/authorize');
const { 
  createProjectValidation, 
  updateProjectValidation, 
  getProjectValidation, 
  getProjectsValidation,
  addTeamMemberValidation,
  removeTeamMemberValidation,
  bulkTeamManagementValidation,
  milestoneValidation,
  updateMilestoneValidation,
  blockerValidation,
  updateBlockerValidation
} = require('../validators/projectValidators');
const validate = require('../middleware/validate');
const { PROJECT_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/v1/projects
 * @desc    Get projects list
 * @access  Private (requires READ_PROJECTS permission)
 */
router.get(
  '/', 
  authorize(PROJECT_PERMISSIONS.READ_PROJECTS),
  getProjectsValidation,
  validate,
  ProjectController.getProjects
);

/**
 * @route   GET /api/v1/projects/:id
 * @desc    Get project by ID
 * @access  Private (requires READ_PROJECTS permission or team membership)
 */
router.get(
  '/:id',
  getProjectValidation,
  validate,
  ProjectController.getProjectById
);

/**
 * @route   POST /api/v1/projects
 * @desc    Create new project
 * @access  Private (requires CREATE_PROJECTS permission)
 */
router.post(
  '/',
  authorize(PROJECT_PERMISSIONS.CREATE_PROJECTS),
  createProjectValidation,
  validate,
  ProjectController.createProject
);

/**
 * @route   PUT /api/v1/projects/:id
 * @desc    Update project
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.put(
  '/:id',
  updateProjectValidation,
  validate,
  ProjectController.updateProject
);

/**
 * @route   DELETE /api/v1/projects/:id
 * @desc    Delete project
 * @access  Private (requires DELETE_PROJECTS permission)
 */
router.delete(
  '/:id',
  authorize(PROJECT_PERMISSIONS.DELETE_PROJECTS),
  getProjectValidation,
  validate,
  ProjectController.deleteProject
);

/**
 * @route   POST /api/v1/projects/:id/team
 * @desc    Add team member to project
 * @access  Private (requires MANAGE_PROJECT_TEAM permission)
 */
router.post(
  '/:id/team',
  authorize(PROJECT_PERMISSIONS.MANAGE_PROJECT_TEAM),
  addTeamMemberValidation,
  validate,
  ProjectController.addTeamMember
);

/**
 * @route   DELETE /api/v1/projects/:id/team/:userId
 * @desc    Remove team member from project
 * @access  Private (requires MANAGE_PROJECT_TEAM permission)
 */
router.delete(
  '/:id/team/:userId',
  authorize(PROJECT_PERMISSIONS.MANAGE_PROJECT_TEAM),
  removeTeamMemberValidation,
  validate,
  ProjectController.removeTeamMember
);

/**
 * @route   PATCH /api/v1/projects/:id/team/bulk
 * @desc    Bulk team management - add, remove, or update multiple team members
 * @access  Private (requires MANAGE_PROJECT_TEAM permission)
 */
router.patch(
  '/:id/team/bulk',
  authorize(PROJECT_PERMISSIONS.MANAGE_PROJECT_TEAM),
  bulkTeamManagementValidation,
  validate,
  ProjectController.bulkTeamManagement
);

/**
 * @route   POST /api/v1/projects/:id/milestones
 * @desc    Add milestone to project
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.post(
  '/:id/milestones',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  milestoneValidation,
  validate,
  ProjectController.addMilestone
);

/**
 * @route   PUT /api/v1/projects/:id/milestones/:milestoneId
 * @desc    Update milestone
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.put(
  '/:id/milestones/:milestoneId',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  updateMilestoneValidation,
  validate,
  ProjectController.updateMilestone
);

/**
 * @route   DELETE /api/v1/projects/:id/milestones/:milestoneId
 * @desc    Remove milestone
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.delete(
  '/:id/milestones/:milestoneId',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  updateMilestoneValidation,
  validate,
  ProjectController.removeMilestone
);

/**
 * @route   POST /api/v1/projects/:id/blockers
 * @desc    Add blocker to project
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.post(
  '/:id/blockers',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  blockerValidation,
  validate,
  ProjectController.addBlocker
);

/**
 * @route   PUT /api/v1/projects/:id/blockers/:blockerId
 * @desc    Update blocker
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.put(
  '/:id/blockers/:blockerId',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  updateBlockerValidation,
  validate,
  ProjectController.updateBlocker
);

/**
 * @route   DELETE /api/v1/projects/:id/blockers/:blockerId
 * @desc    Remove blocker
 * @access  Private (requires UPDATE_PROJECTS permission or team membership)
 */
router.delete(
  '/:id/blockers/:blockerId',
  authorize(PROJECT_PERMISSIONS.UPDATE_PROJECTS),
  updateBlockerValidation,
  validate,
  ProjectController.removeBlocker
);

module.exports = router;
