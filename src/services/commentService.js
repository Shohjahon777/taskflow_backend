const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { NotFoundError, ValidationError } = require('../utils/errors');

class CommentService {
  static async createComment(taskId, authorId, text) {
    const task = await Task.findById(taskId);
    if (!task) throw new ValidationError('Задача не найдена');

    const comment = new Comment({ task: taskId, author: authorId, text });
    await comment.save();

    const createdComment = await Comment.findById(comment._id)
      .populate('author', 'firstName lastName avatar');

    return {
      id: createdComment._id,
      author: {
        id: createdComment.author._id,
        name: `${createdComment.author.firstName} ${createdComment.author.lastName}`,
        avatar: createdComment.author.avatar
      },
      text: createdComment.text,
      createdAt: createdComment.createdAt
    };
  }

  static async getTaskComments(taskId) {
    const comments = await Comment.getCommentsByTask(taskId);
    return comments.map(comment => ({
      id: comment._id,
      author: {
        id: comment.author._id,
        name: `${comment.author.firstName} ${comment.author.lastName}`,
        avatar: comment.author.avatar
      },
      text: comment.text,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt
    }));
  }

  static async updateComment(commentId, text, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) throw new NotFoundError('Комментарий не найден');
    if (comment.author.toString() !== userId.toString()) {
      throw new ValidationError('Вы можете редактировать только свои комментарии');
    }

    comment.text = text;
    await comment.save();

    return { message: 'Комментарий успешно обновлен' };
  }

  static async deleteComment(commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) throw new NotFoundError('Комментарий не найден');
    if (comment.author.toString() !== userId.toString()) {
      throw new ValidationError('Вы можете удалять только свои комментарии');
    }

    comment.isActive = false;
    await comment.save();

    return { message: 'Комментарий успешно удален' };
  }
}

module.exports = CommentService;
