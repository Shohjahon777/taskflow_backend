const SubtaskService = require('../services/subtaskService');
const { asyncHandler } = require('../utils/errors');

/**
 * Subtask controller
 */
class SubtaskController {
  /**
   * Create new subtask
   */
  static createSubtask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const subtaskData = req.body;
    const createdBy = req.user._id;

    const result = await SubtaskService.createSubtask(taskId, subtaskData, createdBy);

    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Update subtask
   */
  static updateSubtask = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const result = await SubtaskService.updateSubtask(id, updateData);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Delete subtask
   */
  static deleteSubtask = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await SubtaskService.deleteSubtask(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Toggle subtask completion
   */
  static toggleSubtask = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await SubtaskService.toggleSubtask(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });
}

module.exports = SubtaskController;
