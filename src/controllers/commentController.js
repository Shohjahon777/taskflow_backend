const CommentService = require('../services/commentService');
const { asyncHandler } = require('../utils/errors');

class CommentController {
  static getTaskComments = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const result = await CommentService.getTaskComments(taskId);
    res.status(200).json({ status: 'success', data: result });
  });

  static createComment = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { text } = req.body;
    const authorId = req.user._id;
    const result = await CommentService.createComment(taskId, authorId, text);
    res.status(201).json({ status: 'success', data: result });
  });

  static updateComment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.user._id;
    const result = await CommentService.updateComment(id, text, userId);
    res.status(200).json({ status: 'success', data: result });
  });

  static deleteComment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;
    const result = await CommentService.deleteComment(id, userId);
    res.status(200).json({ status: 'success', data: result });
  });
}

module.exports = CommentController;
