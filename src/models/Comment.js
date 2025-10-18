const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Задача обязательна']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Автор обязателен']
  },
  text: {
    type: String,
    required: [true, 'Текст комментария обязателен'],
    trim: true,
    maxlength: [1000, 'Комментарий не может превышать 1000 символов']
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
commentSchema.index({ task: 1 });
commentSchema.index({ author: 1 });
commentSchema.index({ isActive: 1 });
commentSchema.index({ createdAt: -1 });

// Static method to get comments by task
commentSchema.statics.getCommentsByTask = function(taskId) {
  return this.find({ 
    task: taskId, 
    isActive: true 
  })
  .populate('author', 'firstName lastName avatar')
  .sort({ createdAt: 1 });
};

module.exports = mongoose.model('Comment', commentSchema);
