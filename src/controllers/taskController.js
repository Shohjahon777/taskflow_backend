const TaskService = require('../services/taskService');
const { asyncHandler } = require('../utils/errors');

/**
 * Task controller
 */
class TaskController {
  /**
   * Get tasks by project
   */
  static getProjectTasks = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      assigneeId: req.query.assigneeId,
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder
    };

    const result = await TaskService.getProjectTasks(projectId, filters);

    res.status(200).json({
      status: 'success',
      data: result.tasks,
      pagination: result.pagination
    });
  });

  /**
   * Get task by ID
   */
  static getTaskById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await TaskService.getTaskById(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Create new task
   */
  static createTask = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const taskData = req.body;
    const createdBy = req.user._id;

    const result = await TaskService.createTask(projectId, taskData, createdBy);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update task
   */
  static updateTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const result = await TaskService.updateTask(id, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Delete task
   */
  static deleteTask = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await TaskService.deleteTask(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update task status
   */
  static updateTaskStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const result = await TaskService.updateTaskStatus(id, status);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update task progress
   */
  static updateTaskProgress = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { progress } = req.body;

    const result = await TaskService.updateTaskProgress(id, progress);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Assign task
   */
  static assignTask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { assigneeId } = req.body;

    const result = await TaskService.assignTask(id, assigneeId);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Get Gantt chart data
   */
  static getGanttData = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { startDate, endDate } = req.query;

    const result = await TaskService.getGanttData(projectId, startDate, endDate);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = TaskController;
