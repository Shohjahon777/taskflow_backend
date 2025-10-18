const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Название задачи обязательно'],
    trim: true,
    maxlength: [200, 'Название задачи не может превышать 200 символов']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Описание задачи не может превышать 2000 символов']
  },
  status: {
    type: String,
    required: [true, 'Статус задачи обязателен'],
    enum: {
      values: ['notStarted', 'inProgress', 'paused', 'review', 'completed', 'cancelled'],
      message: 'Статус должен быть: notStarted, inProgress, paused, review, completed или cancelled'
    },
    default: 'notStarted'
  },
  priority: {
    type: String,
    required: [true, 'Приоритет задачи обязателен'],
    enum: {
      values: ['low', 'medium', 'high', 'critical'],
      message: 'Приоритет должен быть: low, medium, high или critical'
    },
    default: 'medium'
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Исполнитель обязателен']
  },
  department: {
    type: String,
    required: [true, 'Отдел обязателен'],
    trim: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Проект обязателен']
  },
  dueDate: {
    type: Date,
    required: [true, 'Срок выполнения обязателен']
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  progress: {
    type: Number,
    min: [0, 'Прогресс не может быть меньше 0'],
    max: [100, 'Прогресс не может быть больше 100'],
    default: 0
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Тег не может превышать 50 символов']
  }],
  estimatedTime: {
    type: Number,
    min: [0, 'Оценочное время не может быть отрицательным'],
    default: 0 // in hours
  },
  timeSpent: {
    type: Number,
    min: [0, 'Потраченное время не может быть отрицательным'],
    default: 0 // in hours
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
taskSchema.index({ project: 1 });
taskSchema.index({ assignee: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ department: 1 });
taskSchema.index({ isActive: 1 });
taskSchema.index({ createdBy: 1 });

// Virtual for subtasks count
taskSchema.virtual('subtasksCount', {
  ref: 'Subtask',
  localField: '_id',
  foreignField: 'task',
  count: true
});

// Virtual for completed subtasks count
taskSchema.virtual('subtasksCompleted', {
  ref: 'Subtask',
  localField: '_id',
  foreignField: 'task',
  count: true,
  match: { completed: true }
});

// Virtual for comments count
taskSchema.virtual('commentsCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'task',
  count: true
});

// Virtual for attachments count
taskSchema.virtual('attachmentsCount', {
  ref: 'Attachment',
  localField: '_id',
  foreignField: 'task',
  count: true
});

// Virtual for overdue status
taskSchema.virtual('isOverdue').get(function() {
  return this.dueDate < new Date() && this.status !== 'completed';
});

// Pre-save middleware to validate dates
taskSchema.pre('save', function(next) {
  if (this.dueDate <= this.startDate) {
    return next(new Error('Срок выполнения должен быть позже даты начала'));
  }
  next();
});

// Pre-save middleware to validate assignee
taskSchema.pre('save', async function(next) {
  if (this.isModified('assignee')) {
    const User = require('./User');
    const user = await User.findById(this.assignee);
    
    if (!user || !user.isActive) {
      return next(new Error('Исполнитель не найден или неактивен'));
    }
  }
  next();
});

// Pre-save middleware to validate project
taskSchema.pre('save', async function(next) {
  if (this.isModified('project')) {
    const Project = require('./Project');
    const project = await Project.findById(this.project);
    
    if (!project || !project.isActive) {
      return next(new Error('Проект не найден или неактивен'));
    }
  }
  next();
});

// Instance method to update status
taskSchema.methods.updateStatus = function(newStatus) {
  const validTransitions = {
    'notStarted': ['inProgress', 'cancelled'],
    'inProgress': ['paused', 'review', 'completed', 'cancelled'],
    'paused': ['inProgress', 'cancelled'],
    'review': ['inProgress', 'completed', 'cancelled'],
    'completed': [], // No transitions from completed
    'cancelled': [] // No transitions from cancelled
  };

  if (!validTransitions[this.status].includes(newStatus)) {
    throw new Error(`Невозможно изменить статус с ${this.status} на ${newStatus}`);
  }

  this.status = newStatus;
  
  // Update progress based on status
  if (newStatus === 'completed') {
    this.progress = 100;
  } else if (newStatus === 'notStarted') {
    this.progress = 0;
  }
  
  return this.save();
};

// Instance method to update progress
taskSchema.methods.updateProgress = function(newProgress) {
  if (newProgress < 0 || newProgress > 100) {
    throw new Error('Прогресс должен быть от 0 до 100');
  }

  this.progress = newProgress;
  
  // Update status based on progress
  if (newProgress === 100 && this.status !== 'completed') {
    this.status = 'completed';
  } else if (newProgress > 0 && this.status === 'notStarted') {
    this.status = 'inProgress';
  }
  
  return this.save();
};

// Static method to get tasks by project
taskSchema.statics.getTasksByProject = function(projectId, filters = {}) {
  const query = {
    project: projectId,
    isActive: true
  };
  
  if (filters.status) {
    query.status = filters.status;
  }
  
  if (filters.priority) {
    query.priority = filters.priority;
  }
  
  if (filters.assigneeId) {
    query.assignee = filters.assigneeId;
  }
  
  return this.find(query)
    .populate('assignee', 'firstName lastName avatar')
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 });
};

// Static method to get Gantt data
taskSchema.statics.getGanttData = function(projectId, startDate, endDate) {
  const query = {
    project: projectId,
    isActive: true,
    startDate: { $lte: endDate },
    dueDate: { $gte: startDate }
  };
  
  return this.find(query)
    .select('title status progress assignee startDate dueDate')
    .populate('assignee', 'firstName lastName')
    .sort({ startDate: 1 });
};

module.exports = mongoose.model('Task', taskSchema);
