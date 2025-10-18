const ProjectService = require('../services/projectService');
const { asyncHandler } = require('../utils/errors');

/**
 * Project controller
 */
class ProjectController {
  /**
   * Get projects list
   */
  static getProjects = asyncHandler(async (req, res) => {
    const filters = {
      departmentId: req.query.departmentId,
      status: req.query.status,
      userId: req.query.userId,
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder
    };

    const result = await ProjectService.getProjects(filters);

    res.status(200).json({
      status: 'success',
      data: result.projects,
      pagination: result.pagination
    });
  });

  /**
   * Get project by ID
   */
  static getProjectById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await ProjectService.getProjectById(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Create new project
   */
  static createProject = asyncHandler(async (req, res) => {
    const projectData = req.body;
    const createdBy = req.user._id;

    const result = await ProjectService.createProject(projectData, createdBy);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update project
   */
  static updateProject = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const result = await ProjectService.updateProject(id, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Delete project
   */
  static deleteProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await ProjectService.deleteProject(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Add team member to project
   */
  static addTeamMember = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { userId, role } = req.body;

    const result = await ProjectService.addTeamMember(id, userId, role);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Remove team member from project
   */
  static removeTeamMember = asyncHandler(async (req, res) => {
    const { id, userId } = req.params;

    const result = await ProjectService.removeTeamMember(id, userId);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Bulk team management - add, remove, or update multiple team members
   */
  static bulkTeamManagement = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { action, members } = req.body;

    const result = await ProjectService.bulkTeamManagement(id, action, members);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Add milestone to project
   */
  static addMilestone = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const milestoneData = req.body;

    const result = await ProjectService.addMilestone(id, milestoneData);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update milestone
   */
  static updateMilestone = asyncHandler(async (req, res) => {
    const { id, milestoneId } = req.params;
    const updateData = req.body;

    const result = await ProjectService.updateMilestone(id, milestoneId, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Remove milestone
   */
  static removeMilestone = asyncHandler(async (req, res) => {
    const { id, milestoneId } = req.params;

    const result = await ProjectService.removeMilestone(id, milestoneId);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Add blocker to project
   */
  static addBlocker = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const blockerData = req.body;
    const reportedBy = req.user._id;

    const result = await ProjectService.addBlocker(id, blockerData, reportedBy);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update blocker
   */
  static updateBlocker = asyncHandler(async (req, res) => {
    const { id, blockerId } = req.params;
    const updateData = req.body;

    const result = await ProjectService.updateBlocker(id, blockerId, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Remove blocker
   */
  static removeBlocker = asyncHandler(async (req, res) => {
    const { id, blockerId } = req.params;

    const result = await ProjectService.removeBlocker(id, blockerId);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = ProjectController;
