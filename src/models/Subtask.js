const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Задача обязательна']
  },
  title: {
    type: String,
    required: [true, 'Название подзадачи обязательно'],
    trim: true,
    maxlength: [200, 'Название подзадачи не может превышать 200 символов']
  },
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  },
  createdBy: {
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
subtaskSchema.index({ task: 1 });
subtaskSchema.index({ completed: 1 });
subtaskSchema.index({ isActive: 1 });
subtaskSchema.index({ createdBy: 1 });

// Pre-save middleware to validate task
subtaskSchema.pre('save', async function(next) {
  if (this.isModified('task')) {
    const Task = require('./Task');
    const task = await Task.findById(this.task);
    
    if (!task || !task.isActive) {
      return next(new Error('Задача не найдена или неактивна'));
    }
  }
  next();
});

// Pre-save middleware to set completedAt
subtaskSchema.pre('save', function(next) {
  if (this.isModified('completed')) {
    if (this.completed && !this.completedAt) {
      this.completedAt = new Date();
    } else if (!this.completed && this.completedAt) {
      this.completedAt = undefined;
    }
  }
  next();
});

// Instance method to toggle completion
subtaskSchema.methods.toggle = function() {
  this.completed = !this.completed;
  return this.save();
};

// Static method to get subtasks by task
subtaskSchema.statics.getSubtasksByTask = function(taskId) {
  return this.find({ 
    task: taskId, 
    isActive: true 
  })
  .populate('createdBy', 'firstName lastName')
  .sort({ createdAt: 1 });
};

// Static method to get subtask count by task
subtaskSchema.statics.getSubtaskCountByTask = function(taskId) {
  return this.countDocuments({ 
    task: taskId, 
    isActive: true 
  });
};

// Static method to get completed subtask count by task
subtaskSchema.statics.getCompletedSubtaskCountByTask = function(taskId) {
  return this.countDocuments({ 
    task: taskId, 
    isActive: true,
    completed: true 
  });
};

module.exports = mongoose.model('Subtask', subtaskSchema);
