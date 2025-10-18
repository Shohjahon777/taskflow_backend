const express = require('express');
const multer = require('multer');
const path = require('path');
const AttachmentController = require('../controllers/attachmentController');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const { ATTACHMENT_PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

router.use(authenticate);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/tasks/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|txt|zip|rar/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Неподдерживаемый тип файла'));
    }
  }
});

const uploadValidation = [
  param('taskId').isMongoId().withMessage('Неверный формат ID задачи')
];

const getAttachmentsValidation = [
  param('taskId').isMongoId().withMessage('Неверный формат ID задачи')
];

const deleteAttachmentValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID файла')
];

const downloadAttachmentValidation = [
  param('id').isMongoId().withMessage('Неверный формат ID файла')
];

/**
 * @route   POST /api/v1/tasks/:taskId/attachments
 * @desc    Upload file attachment
 * @access  Private (requires UPLOAD_ATTACHMENTS permission)
 */
router.post('/tasks/:taskId/attachments', authorize(ATTACHMENT_PERMISSIONS.UPLOAD_ATTACHMENTS), upload.single('file'), uploadValidation, validate, AttachmentController.uploadAttachment);

/**
 * @route   GET /api/v1/tasks/:taskId/attachments
 * @desc    Get task attachments
 * @access  Private (requires READ_ATTACHMENTS permission)
 */
router.get('/tasks/:taskId/attachments', authorize(ATTACHMENT_PERMISSIONS.READ_ATTACHMENTS), getAttachmentsValidation, validate, AttachmentController.getTaskAttachments);

/**
 * @route   DELETE /api/v1/attachments/:id
 * @desc    Delete attachment
 * @access  Private (requires DELETE_ATTACHMENTS permission)
 */
router.delete('/attachments/:id', authorize(ATTACHMENT_PERMISSIONS.DELETE_ATTACHMENTS), deleteAttachmentValidation, validate, AttachmentController.deleteAttachment);

/**
 * @route   GET /api/v1/attachments/:id/download
 * @desc    Download attachment
 * @access  Private (requires DOWNLOAD_ATTACHMENTS permission)
 */
router.get('/attachments/:id/download', authorize(ATTACHMENT_PERMISSIONS.DOWNLOAD_ATTACHMENTS), downloadAttachmentValidation, validate, AttachmentController.downloadAttachment);

module.exports = router;
