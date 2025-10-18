const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Название проекта обязательно'],
    trim: true,
    maxlength: [200, 'Название проекта не может превышать 200 символов']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Описание проекта не может превышать 1000 символов']
  },
  status: {
    type: String,
    required: [true, 'Статус проекта обязателен'],
    enum: {
      values: ['planning', 'active', 'paused', 'completed', 'cancelled'],
      message: 'Статус должен быть: planning, active, paused, completed или cancelled'
    },
    default: 'planning'
  },
  priority: {
    type: String,
    required: [true, 'Приоритет проекта обязателен'],
    enum: {
      values: ['low', 'medium', 'high', 'critical'],
      message: 'Приоритет должен быть: low, medium, high или critical'
    },
    default: 'medium'
  },
  progress: {
    type: Number,
    min: [0, 'Прогресс не может быть меньше 0'],
    max: [100, 'Прогресс не может быть больше 100'],
    default: 0
  },
  startDate: {
    type: Date,
    required: [true, 'Дата начала проекта обязательна']
  },
  endDate: {
    type: Date,
    required: [true, 'Дата окончания проекта обязательна'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'Дата окончания должна быть позже даты начала'
    }
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: [true, 'Отдел обязателен']
  },
  team: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      required: true,
      enum: ['project_manager', 'developer', 'designer', 'tester', 'analyst', 'observer']
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'blocked'],
      default: 'active'
    }
  }],
  milestones: [{
    id: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    dueDate: {
      type: Date,
      required: true
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  }],
  blockers: [{
    id: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved'],
      default: 'open'
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: {
      type: Date
    },
    affectedMembers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  }],
  budget: {
    type: Number,
    min: [0, 'Бюджет не может быть отрицательным'],
    default: 0
  },
  spent: {
    type: Number,
    min: [0, 'Потраченная сумма не может быть отрицательной'],
    default: 0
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
projectSchema.index({ department: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ priority: 1 });
projectSchema.index({ startDate: 1 });
projectSchema.index({ endDate: 1 });
projectSchema.index({ createdBy: 1 });
projectSchema.index({ isActive: 1 });
projectSchema.index({ 'team.user': 1 });

// Virtual for days left
projectSchema.virtual('daysLeft').get(function() {
  const now = new Date();
  const endDate = new Date(this.endDate);
  const diffTime = endDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for active team members count
projectSchema.virtual('activeMembers').get(function() {
  return this.team.filter(member => member.status === 'active').length;
});

// Virtual for project statistics
projectSchema.virtual('stats').get(function() {
  return {
    totalTasks: 0, // Will be calculated from Task model
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
    onTimeDelivery: 0,
    velocity: 'medium',
    trend: 'stable',
    budget: this.budget,
    spent: this.spent
  };
});

// Pre-save middleware to validate dates
projectSchema.pre('save', function(next) {
  if (this.endDate <= this.startDate) {
    return next(new Error('Дата окончания должна быть позже даты начала'));
  }
  next();
});

// Pre-save middleware to validate team members
projectSchema.pre('save', async function(next) {
  if (this.isModified('team')) {
    // Check if all team members exist and are active
    const User = require('./User');
    const userIds = this.team.map(member => member.user);
    const users = await User.find({ _id: { $in: userIds }, isActive: true });
    
    if (users.length !== userIds.length) {
      return next(new Error('Некоторые участники команды не найдены или неактивны'));
    }
  }
  next();
});

// Instance method to add team member
projectSchema.methods.addTeamMember = function(userId, role) {
  const existingMember = this.team.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (existingMember) {
    throw new Error('Пользователь уже является участником проекта');
  }
  
  this.team.push({
    user: userId,
    role: role,
    status: 'active'
  });
  
  return this.save();
};

// Instance method to remove team member
projectSchema.methods.removeTeamMember = function(userId) {
  this.team = this.team.filter(member => 
    member.user.toString() !== userId.toString()
  );
  
  return this.save();
};

// Instance method to update team member status
projectSchema.methods.updateTeamMemberStatus = function(userId, status) {
  const member = this.team.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (!member) {
    throw new Error('Участник команды не найден');
  }
  
  member.status = status;
  return this.save();
};

// Static method to get projects by user
projectSchema.statics.getProjectsByUser = function(userId, filters = {}) {
  const query = {
    isActive: true,
    'team.user': userId
  };
  
  if (filters.status) {
    query.status = filters.status;
  }
  
  if (filters.departmentId) {
    query.department = filters.departmentId;
  }
  
  return this.find(query)
    .populate('department', 'name')
    .populate('team.user', 'firstName lastName avatar')
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Project', projectSchema);
