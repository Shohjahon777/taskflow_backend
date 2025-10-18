const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Название отдела обязательно'],
    trim: true,
    maxlength: [100, 'Название отдела не может превышать 100 символов'],
    unique: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Описание отдела не может превышать 500 символов']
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
departmentSchema.index({ isActive: 1 });

// Virtual for user count
departmentSchema.virtual('userCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'department',
  count: true
});

// Pre-save middleware to ensure name is unique
departmentSchema.pre('save', async function(next) {
  if (this.isModified('name')) {
    const existingDepartment = await this.constructor.findOne({
      name: this.name,
      _id: { $ne: this._id }
    });
    
    if (existingDepartment) {
      throw new Error('Отдел с таким названием уже существует');
    }
  }
  next();
});

module.exports = mongoose.model('Department', departmentSchema);
