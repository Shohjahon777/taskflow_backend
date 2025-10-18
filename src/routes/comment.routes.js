const express = require('express');
const CommentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { COMMENT_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

router.use(authenticate);

const createCommentValidation = [
  param('taskId').isMongoId().withMessage('Неверный формат ID задачи'),
  body('text')
    .notEmpty()
    .withMessage('Текст комментария обязателен')
    .isLength({ max: 1000 })
    .withMessage('Комментарий не может превышать 1000 символов')
];

const updateCommentValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID комментария'),
  body('text')
    .notEmpty()
    .withMessage('Текст комментария обязателен')
    .isLength({ max: 1000 })
    .withMessage('Комментарий не может превышать 1000 символов')
];

const getTaskCommentsValidation = [
  param('taskId').isMongoId().withMessage('Неверный формат ID задачи')
];

const deleteCommentValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID комментария')
];

/**
 * @route   GET /api/v1/tasks/:taskId/comments
 * @desc    Get task comments
 * @access  Private (requires READ_COMMENTS permission)
 */
router.get('/tasks/:taskId/comments', authorize(COMMENT_PERMISSIONS.READ_COMMENTS), getTaskCommentsValidation, validate, CommentController.getTaskComments);

/**
 * @route   POST /api/v1/tasks/:taskId/comments
 * @desc    Create new comment
 * @access  Private (requires CREATE_COMMENTS permission)
 */
router.post('/tasks/:taskId/comments', authorize(COMMENT_PERMISSIONS.CREATE_COMMENTS), createCommentValidation, validate, CommentController.createComment);

/**
 * @route   PUT /api/v1/comments/:id
 * @desc    Update comment
 * @access  Private (requires UPDATE_COMMENTS permission)
 */
router.put('/comments/:id', authorize(COMMENT_PERMISSIONS.UPDATE_COMMENTS), updateCommentValidation, validate, CommentController.updateComment);

/**
 * @route   DELETE /api/v1/comments/:id
 * @desc    Delete comment
 * @access  Private (requires DELETE_COMMENTS permission)
 */
router.delete('/comments/:id', authorize(COMMENT_PERMISSIONS.DELETE_COMMENTS), deleteCommentValidation, validate, CommentController.deleteComment);

module.exports = router;
