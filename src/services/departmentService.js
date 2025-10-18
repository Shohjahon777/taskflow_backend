const Department = require('../models/Department');
const User = require('../models/User');
const { NotFoundError, ValidationError } = require('../utils/errors');

/**
 * Department service for business logic
 */
class DepartmentService {
  /**
   * Get all departments with pagination and filtering
   */
  async getDepartments(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      isActive = null
    } = options;

    // Build filter
    const filter = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (isActive !== null) {
      filter.isActive = isActive;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Execute query
    const departments = await Department.find(filter)
      .populate('userCount')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Department.countDocuments(filter);

    return {
      departments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get department by ID
   */
  async getDepartmentById(id) {
    const department = await Department.findById(id)
      .populate('userCount');

    if (!department) {
      throw new NotFoundError('Отдел не найден');
    }

    return department;
  }

  /**
   * Create new department
   */
  async createDepartment(departmentData) {
    try {
      const department = new Department(departmentData);
      await department.save();
      
      return await this.getDepartmentById(department._id);
    } catch (error) {
      if (error.code === 11000) {
        throw new ValidationError('Отдел с таким названием уже существует');
      }
      throw error;
    }
  }

  /**
   * Update department
   */
  async updateDepartment(id, updateData) {
    try {
      const department = await Department.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).populate('userCount');

      if (!department) {
        throw new NotFoundError('Отдел не найден');
      }

      return department;
    } catch (error) {
      if (error.code === 11000) {
        throw new ValidationError('Отдел с таким названием уже существует');
      }
      throw error;
    }
  }

  /**
   * Delete department
   */
  async deleteDepartment(id) {
    const department = await Department.findById(id);
    
    if (!department) {
      throw new NotFoundError('Отдел не найден');
    }

    // Check if department has users
    const userCount = await User.countDocuments({ department: id });
    if (userCount > 0) {
      throw new ValidationError('Нельзя удалить отдел, в котором есть пользователи');
    }

    await Department.findByIdAndDelete(id);
    return { message: 'Отдел успешно удален' };
  }

  /**
   * Get department statistics
   */
  async getDepartmentStatistics(id) {
    const department = await Department.findById(id);
    
    if (!department) {
      throw new NotFoundError('Отдел не найден');
    }

    const userCount = await User.countDocuments({ department: id });
    const activeUserCount = await User.countDocuments({ 
      department: id, 
      isActive: true 
    });

    const usersByRole = await User.aggregate([
      { $match: { department: department._id } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    return {
      department: {
        id: department._id,
        name: department.name,
        isActive: department.isActive
      },
      statistics: {
        totalUsers: userCount,
        activeUsers: activeUserCount,
        inactiveUsers: userCount - activeUserCount,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    };
  }

  /**
   * Get all departments for dropdown/select
   */
  async getDepartmentsForSelect() {
    const departments = await Department.find({ isActive: true })
      .select('name _id')
      .sort({ name: 1 });

    return departments;
  }

  /**
   * Toggle department status (active/inactive)
   */
  async toggleDepartmentStatus(id) {
    const department = await Department.findById(id);
    
    if (!department) {
      throw new NotFoundError('Отдел не найден');
    }

    department.isActive = !department.isActive;
    await department.save();

    return await this.getDepartmentById(department._id);
  }
}

module.exports = new DepartmentService();
