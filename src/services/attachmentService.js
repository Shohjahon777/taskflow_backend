const Attachment = require('../models/Attachment');
const Task = require('../models/Task');
const fs = require('fs');
const path = require('path');
const { NotFoundError, ValidationError } = require('../utils/errors');

class AttachmentService {
  static async uploadAttachment(taskId, file, userId) {
    const task = await Task.findById(taskId);
    if (!task) throw new ValidationError('Задача не найдена');

    const attachment = new Attachment({
      task: taskId,
      name: file.originalname,
      url: file.path,
      size: file.size,
      type: file.mimetype,
      uploadedBy: userId
    });

    await attachment.save();

    return {
      id: attachment._id,
      name: attachment.name,
      url: attachment.url,
      size: attachment.size,
      type: attachment.type
    };
  }

  static async getTaskAttachments(taskId) {
    const attachments = await Attachment.getAttachmentsByTask(taskId);
    return attachments.map(attachment => ({
      id: attachment._id,
      name: attachment.name,
      url: attachment.url,
      size: attachment.size,
      type: attachment.type,
      uploadedBy: attachment.uploadedBy ? {
        name: `${attachment.uploadedBy.firstName} ${attachment.uploadedBy.lastName}`
      } : null,
      createdAt: attachment.createdAt
    }));
  }

  static async deleteAttachment(attachmentId, userId) {
    const attachment = await Attachment.findById(attachmentId);
    if (!attachment) throw new NotFoundError('Файл не найден');

    // Delete file from filesystem
    if (fs.existsSync(attachment.url)) {
      fs.unlinkSync(attachment.url);
    }

    attachment.isActive = false;
    await attachment.save();

    return { message: 'Файл успешно удален' };
  }

  static async downloadAttachment(attachmentId) {
    const attachment = await Attachment.findById(attachmentId);
    if (!attachment) throw new NotFoundError('Файл не найден');

    if (!fs.existsSync(attachment.url)) {
      throw new NotFoundError('Файл не найден на диске');
    }

    return {
      filePath: attachment.url,
      fileName: attachment.name,
      mimeType: attachment.type
    };
  }
}

module.exports = AttachmentService;
