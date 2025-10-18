const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Задача обязательна']
  },
  name: {
    type: String,
    required: [true, 'Название файла обязательно'],
    trim: true
  },
  url: {
    type: String,
    required: [true, 'URL файла обязателен']
  },
  size: {
    type: Number,
    required: [true, 'Размер файла обязателен'],
    min: [0, 'Размер файла не может быть отрицательным']
  },
  type: {
    type: String,
    required: [true, 'Тип файла обязателен']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
attachmentSchema.index({ task: 1 });
attachmentSchema.index({ uploadedBy: 1 });
attachmentSchema.index({ isActive: 1 });

// Static method to get attachments by task
attachmentSchema.statics.getAttachmentsByTask = function(taskId) {
  return this.find({ 
    task: taskId, 
    isActive: true 
  })
  .populate('uploadedBy', 'firstName lastName')
  .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Attachment', attachmentSchema);
