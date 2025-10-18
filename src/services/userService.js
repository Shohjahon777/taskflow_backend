const User = require('../models/User');
const Department = require('../models/Department');
const { NotFoundError, ValidationError, ConflictError } = require('../utils/errors');

/**
 * User service
 */
class UserService {
  /**
   * Get users with filtering, search, and pagination
   */
  static async getUsers(filters = {}) {
    try {
      const {
        departmentId,
        role,
        search,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = filters;

      // Build query
      const query = { isActive: true };

      if (departmentId) {
        query.department = departmentId;
      }

      if (role) {
        query.role = role;
      }

      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { login: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Execute query
      const users = await User.find(query)
        .select('-password')
        .populate('department', 'name')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      // Get total count for pagination
      const total = await User.countDocuments(query);

      // Calculate user statistics
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          const stats = await this.calculateUserStats(user._id);
          return {
            id: user._id,
            login: user.login,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            department: user.department,
            avatar: user.avatar,
            stats
          };
        })
      );

      return {
        users: usersWithStats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw new Error(`Ошибка получения пользователей: ${error.message}`);
    }
  }

  /**
   * Get user by ID with detailed information
   */
  static async getUserById(userId) {
    try {
      const user = await User.findById(userId)
        .select('-password')
        .populate('department', 'name');

      if (!user) {
        throw new NotFoundError('Пользователь не найден');
      }

      // Get user's projects from Project model
      const Project = require('../models/Project');
      const userProjects = await Project.find({
        'team.user': userId,
        isActive: true
      })
      .select('name team')
      .populate('team.user', 'firstName lastName');

      // Format projects with user's role in each project
      const projects = userProjects.map(project => {
        const userTeamMember = project.team.find(member => 
          member.user._id.toString() === userId.toString()
        );
        return {
          id: project._id,
          name: project.name,
          role: userTeamMember ? userTeamMember.role : 'observer'
        };
      });

      // Calculate detailed statistics
      const stats = await this.calculateDetailedUserStats(userId);

      // Get current tasks
      const currentTasks = await this.getCurrentTasks(userId);

      return {
        id: user._id,
        login: user.login,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
        projects,
        stats,
        currentTasks
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка получения пользователя: ${error.message}`);
    }
  }

  /**
   * Create new user
   */
  static async createUser(userData) {
    try {
      // Handle both departmentId and department field names
      const departmentId = userData.departmentId || userData.department;
      
      // Check if department exists
      const department = await Department.findById(departmentId);
      if (!department) {
        throw new ValidationError('Отдел не найден');
      }

      // Create user
      const user = new User({
        ...userData,
        department: departmentId
      });

      await user.save();

      // Return user without password
      const createdUser = await User.findById(user._id)
        .select('-password')
        .populate('department', 'name');

      return {
        id: createdUser._id,
        login: createdUser.login,
        firstName: createdUser.firstName,
        lastName: createdUser.lastName,
        email: createdUser.email,
        role: createdUser.role,
        department: createdUser.department,
        avatar: createdUser.avatar
      };
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictError(`Пользователь с таким ${field} уже существует`);
      }
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка создания пользователя: ${error.message}`);
    }
  }

  /**
   * Update user
   */
  static async updateUser(userId, updateData) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new NotFoundError('Пользователь не найден');
      }

      // If department is being updated, check if it exists
      if (updateData.departmentId) {
        const department = await Department.findById(updateData.departmentId);
        if (!department) {
          throw new ValidationError('Отдел не найден');
        }
        updateData.department = updateData.departmentId;
        delete updateData.departmentId;
      }

      // Update user
      Object.assign(user, updateData);
      await user.save();

      // Return updated user without password
      const updatedUser = await User.findById(userId)
        .select('-password')
        .populate('department', 'name');

      return {
        id: updatedUser._id,
        login: updatedUser.login,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
        department: updatedUser.department,
        avatar: updatedUser.avatar
      };
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new ConflictError(`Пользователь с таким ${field} уже существует`);
      }
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка обновления пользователя: ${error.message}`);
    }
  }

  /**
   * Delete user (soft delete)
   */
  static async deleteUser(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new NotFoundError('Пользователь не найден');
      }

      // Soft delete by setting isActive to false
      user.isActive = false;
      await user.save();

      return { message: 'Пользователь успешно удален' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления пользователя: ${error.message}`);
    }
  }

  /**
   * Calculate user statistics
   */
  static async calculateUserStats(userId) {
    try {
      const Task = require('../models/Task');
      
      // Get all tasks for the user
      const allTasks = await Task.find({
        assignee: userId,
        isActive: true
      });

      const activeTasks = allTasks.filter(task => 
        ['notStarted', 'inProgress', 'paused', 'review'].includes(task.status)
      ).length;
      
      const completedTasks = allTasks.filter(task => task.status === 'completed').length;
      
      // Calculate overdue tasks
      const now = new Date();
      const overdueTasks = allTasks.filter(task => 
        task.dueDate < now && task.status !== 'completed'
      ).length;

      // Calculate completion rate
      const completionRate = allTasks.length > 0 ? 
        Math.round((completedTasks / allTasks.length) * 100) : 0;

      return {
        activeTasks,
        completedTasks,
        overdueTasks,
        completionRate
      };
    } catch (error) {
      throw new Error(`Ошибка расчета статистики: ${error.message}`);
    }
  }

  /**
   * Calculate detailed user statistics
   */
  static async calculateDetailedUserStats(userId) {
    try {
      const Task = require('../models/Task');
      
      // Get all tasks for the user
      const allTasks = await Task.find({
        assignee: userId,
        isActive: true
      });

      const totalTasks = allTasks.length;
      const completedTasks = allTasks.filter(task => task.status === 'completed').length;
      const inProgressTasks = allTasks.filter(task => 
        ['inProgress', 'paused', 'review'].includes(task.status)
      ).length;
      
      // Calculate overdue tasks
      const now = new Date();
      const overdueTasks = allTasks.filter(task => 
        task.dueDate < now && task.status !== 'completed'
      ).length;

      // Calculate completion rate
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      // Calculate total time spent and estimated
      const totalTimeSpent = allTasks.reduce((sum, task) => sum + (task.timeSpent || 0), 0);
      const totalEstimatedTime = allTasks.reduce((sum, task) => sum + (task.estimatedTime || 0), 0);

      // Calculate on-time delivery rate
      const completedTasksWithDueDate = allTasks.filter(task => 
        task.status === 'completed' && task.dueDate
      );
      const onTimeCompleted = completedTasksWithDueDate.filter(task => 
        task.updatedAt <= task.dueDate
      ).length;
      const onTimeDelivery = completedTasksWithDueDate.length > 0 ? 
        Math.round((onTimeCompleted / completedTasksWithDueDate.length) * 100) : 0;

      return {
        totalTasks,
        completedTasks,
        inProgressTasks,
        overdueTasks,
        completionRate,
        dailyHours: 8, // Default daily hours
        workedHours: totalTimeSpent,
        onTimeDelivery
      };
    } catch (error) {
      throw new Error(`Ошибка расчета детальной статистики: ${error.message}`);
    }
  }

  /**
   * Get current tasks for user
   */
  static async getCurrentTasks(userId) {
    try {
      const Task = require('../models/Task');
      const tasks = await Task.find({
        assignee: userId,
        isActive: true,
        status: { $in: ['notStarted', 'inProgress', 'paused', 'review'] }
      })
      .select('title progress status')
      .sort({ dueDate: 1 })
      .limit(10);

      return tasks.map(task => ({
        id: task._id,
        title: task.title,
        progress: task.progress,
        status: task.status
      }));
    } catch (error) {
      throw new Error(`Ошибка получения текущих задач: ${error.message}`);
    }
  }

  /**
   * Get overall user statistics
   */
  static async getUserStatistics() {
    try {
      // Get total user count
      const totalUsers = await User.countDocuments({ isActive: true });
      
      // Get users by role
      const usersByRole = await User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);

      // Get users by department
      const usersByDepartment = await User.aggregate([
        { $match: { isActive: true } },
        { $lookup: { from: 'departments', localField: 'department', foreignField: '_id', as: 'departmentInfo' } },
        { $unwind: '$departmentInfo' },
        { $group: { _id: '$departmentInfo.name', count: { $sum: 1 } } }
      ]);

      // Get recent registrations (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const recentRegistrations = await User.countDocuments({
        isActive: true,
        createdAt: { $gte: thirtyDaysAgo }
      });

      // Get active users (logged in within last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const activeUsers = await User.countDocuments({
        isActive: true,
        lastLogin: { $gte: sevenDaysAgo }
      });

      return {
        totalUsers,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        usersByDepartment: usersByDepartment.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        recentRegistrations,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers
      };
    } catch (error) {
      throw new Error(`Ошибка получения статистики пользователей: ${error.message}`);
    }
  }
}

module.exports = UserService;
