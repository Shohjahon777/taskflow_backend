const AttachmentService = require('../services/attachmentService');
const { asyncHandler } = require('../utils/errors');

class AttachmentController {
  static uploadAttachment = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const file = req.file;
    const userId = req.user._id;
    
    if (!file) {
      return res.status(400).json({
        status: 'fail',
        message: 'Файл не предоставлен'
      });
    }

    const result = await AttachmentService.uploadAttachment(taskId, file, userId);
    res.status(201).json({ status: 'success', data: result });
  });

  static getTaskAttachments = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const result = await AttachmentService.getTaskAttachments(taskId);
    res.status(200).json({ status: 'success', data: result });
  });

  static deleteAttachment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;
    const result = await AttachmentService.deleteAttachment(id, userId);
    res.status(200).json({ status: 'success', data: result });
  });

  static downloadAttachment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await AttachmentService.downloadAttachment(id);
    
    res.download(result.filePath, result.fileName, {
      headers: {
        'Content-Type': result.mimeType
      }
    });
  });
}

module.exports = AttachmentController;
