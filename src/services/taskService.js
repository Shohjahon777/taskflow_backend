const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const SubtaskService = require('./subtaskService');
const CommentService = require('./commentService');
const AttachmentService = require('./attachmentService');
const { NotFoundError, ValidationError, ConflictError } = require('../utils/errors');

/**
 * Task service
 */
class TaskService {
  /**
   * Get tasks by project with filtering and pagination
   */
  static async getProjectTasks(projectId, filters = {}) {
    try {
      const {
        status,
        priority,
        assigneeId,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = filters;

      // Build query
      const query = { 
        project: projectId,
        isActive: true 
      };

      if (status) {
        query.status = status;
      }

      if (priority) {
        query.priority = priority;
      }

      if (assigneeId) {
        query.assignee = assigneeId;
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Execute query
      const tasks = await Task.find(query)
        .populate('assignee', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      // Get total count for pagination
      const total = await Task.countDocuments(query);

      // Format tasks with additional data
      const tasksWithData = await Promise.all(
        tasks.map(async (task) => {
          const subtasksCount = await this.getSubtasksCount(task._id);
          const subtasksCompleted = await this.getSubtasksCompletedCount(task._id);
          const commentsCount = await this.getCommentsCount(task._id);
          const attachmentsCount = await this.getAttachmentsCount(task._id);

          return {
            id: task._id,
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            assignee: {
              id: task.assignee._id,
              name: `${task.assignee.firstName} ${task.assignee.lastName}`,
              avatar: task.assignee.avatar
            },
            department: task.department,
            dueDate: task.dueDate,
            startDate: task.startDate,
            progress: task.progress,
            tags: task.tags,
            subtasksCount,
            subtasksCompleted,
            commentsCount,
            attachmentsCount
          };
        })
      );

      return {
        tasks: tasksWithData,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalTasks: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw new Error(`Ошибка получения задач проекта: ${error.message}`);
    }
  }

  /**
   * Get task by ID with detailed information
   */
  static async getTaskById(taskId) {
    try {
      const task = await Task.findById(taskId)
        .populate('assignee', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName')
        .populate('project', 'name');

      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      // Get subtasks
      const subtasks = await this.getSubtasks(taskId);

      // Get comments
      const comments = await this.getComments(taskId);

      // Get attachments
      const attachments = await this.getAttachments(taskId);

      return {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        assignee: {
          id: task.assignee._id,
          name: `${task.assignee.firstName} ${task.assignee.lastName}`,
          avatar: task.assignee.avatar
        },
        department: task.department,
        dueDate: task.dueDate,
        startDate: task.startDate,
        progress: task.progress,
        tags: task.tags,
        subtasks,
        comments,
        attachments,
        timeSpent: task.timeSpent,
        estimatedTime: task.estimatedTime,
        createdBy: {
          name: `${task.createdBy.firstName} ${task.createdBy.lastName}`,
          avatar: task.createdBy.avatar
        },
        createdAt: task.createdAt,
        updatedAt: task.updatedAt
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка получения задачи: ${error.message}`);
    }
  }

  /**
   * Create new task
   */
  static async createTask(projectId, taskData, createdBy) {
    try {
      // Check if project exists
      const project = await Project.findById(projectId).populate('department', 'name');
      if (!project) {
        throw new ValidationError('Проект не найден');
      }

      // Validate assignee if provided
      if (taskData.assigneeId) {
        const assignee = await User.findById(taskData.assigneeId);
        if (!assignee || !assignee.isActive) {
          throw new ValidationError('Исполнитель не найден или неактивен');
        }
      }

      // Create task
      const task = new Task({
        title: taskData.title,
        description: taskData.description,
        status: taskData.status || 'notStarted',
        priority: taskData.priority || 'medium',
        assignee: taskData.assigneeId,
        department: project.department.name, // Get from project
        project: projectId,
        dueDate: taskData.dueDate,
        startDate: taskData.startDate || new Date(),
        tags: taskData.tags || [],
        estimatedTime: taskData.estimatedTime || 0,
        createdBy: createdBy
      });

      await task.save();

      // Return task with populated data
      const createdTask = await Task.findById(task._id)
        .populate('assignee', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName');

      return {
        id: createdTask._id,
        title: createdTask.title,
        description: createdTask.description,
        status: createdTask.status,
        priority: createdTask.priority,
        assignee: createdTask.assignee ? {
          id: createdTask.assignee._id,
          name: `${createdTask.assignee.firstName} ${createdTask.assignee.lastName}`,
          avatar: createdTask.assignee.avatar
        } : null,
        department: createdTask.department,
        dueDate: createdTask.dueDate,
        startDate: createdTask.startDate,
        progress: createdTask.progress,
        tags: createdTask.tags
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка создания задачи: ${error.message}`);
    }
  }

  /**
   * Update task
   */
  static async updateTask(taskId, updateData) {
    try {
      const task = await Task.findById(taskId);
      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      // Update task
      Object.assign(task, updateData);
      await task.save();

      // Return updated task with populated data
      const updatedTask = await Task.findById(taskId)
        .populate('assignee', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName');

      return {
        id: updatedTask._id,
        title: updatedTask.title,
        description: updatedTask.description,
        status: updatedTask.status,
        priority: updatedTask.priority,
        assignee: updatedTask.assignee ? {
          id: updatedTask.assignee._id,
          name: `${updatedTask.assignee.firstName} ${updatedTask.assignee.lastName}`,
          avatar: updatedTask.assignee.avatar
        } : null,
        department: updatedTask.department,
        dueDate: updatedTask.dueDate,
        startDate: updatedTask.startDate,
        progress: updatedTask.progress,
        tags: updatedTask.tags
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления задачи: ${error.message}`);
    }
  }

  /**
   * Delete task (soft delete)
   */
  static async deleteTask(taskId) {
    try {
      const task = await Task.findById(taskId);
      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      // Soft delete by setting isActive to false
      task.isActive = false;
      await task.save();

      return { message: 'Задача успешно удалена' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления задачи: ${error.message}`);
    }
  }

  /**
   * Update task status
   */
  static async updateTaskStatus(taskId, newStatus) {
    try {
      const task = await Task.findById(taskId);
      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      await task.updateStatus(newStatus);

      return { message: 'Статус задачи успешно обновлен' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления статуса задачи: ${error.message}`);
    }
  }

  /**
   * Update task progress
   */
  static async updateTaskProgress(taskId, newProgress) {
    try {
      const task = await Task.findById(taskId);
      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      await task.updateProgress(newProgress);

      return { message: 'Прогресс задачи успешно обновлен' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления прогресса задачи: ${error.message}`);
    }
  }

  /**
   * Assign task to user
   */
  static async assignTask(taskId, assigneeId) {
    try {
      const task = await Task.findById(taskId);
      if (!task) {
        throw new NotFoundError('Задача не найдена');
      }

      // Check if assignee exists and is active
      const assignee = await User.findById(assigneeId);
      if (!assignee || !assignee.isActive) {
        throw new ValidationError('Исполнитель не найден или неактивен');
      }

      task.assignee = assigneeId;
      await task.save();

      return { message: 'Задача успешно назначена' };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка назначения задачи: ${error.message}`);
    }
  }

  /**
   * Get Gantt chart data
   */
  static async getGanttData(projectId, startDate, endDate) {
    try {
      const start = startDate ? new Date(startDate) : new Date();
      const end = endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      const tasks = await Task.getGanttData(projectId, start, end);

      // Group tasks by date
      const ganttData = [];
      const dateMap = new Map();

      tasks.forEach(task => {
        const taskStartDate = new Date(task.startDate);
        const taskEndDate = new Date(task.dueDate);
        
        // Add task to all dates it spans
        for (let d = new Date(taskStartDate); d <= taskEndDate; d.setDate(d.getDate() + 1)) {
          const dateKey = d.toISOString().split('T')[0];
          
          if (!dateMap.has(dateKey)) {
            dateMap.set(dateKey, []);
          }
          
          dateMap.get(dateKey).push({
            id: task._id,
            title: task.title,
            status: task.status,
            progress: task.progress,
            assignee: `${task.assignee.firstName} ${task.assignee.lastName}`
          });
        }
      });

      // Convert map to array
      for (const [date, tasks] of dateMap) {
        ganttData.push({
          date: new Date(date),
          tasks
        });
      }

      return ganttData.sort((a, b) => a.date - b.date);
    } catch (error) {
      throw new Error(`Ошибка получения данных Gantt: ${error.message}`);
    }
  }

  // Helper methods for getting related data
  static async getSubtasksCount(taskId) {
    try {
      const subtasks = await SubtaskService.getSubtasksByTask(taskId);
      return subtasks.length;
    } catch (error) {
      console.error('Error getting subtasks count:', error);
      return 0;
    }
  }

  static async getSubtasksCompletedCount(taskId) {
    try {
      const subtasks = await SubtaskService.getSubtasksByTask(taskId);
      return subtasks.filter(subtask => subtask.completed).length;
    } catch (error) {
      console.error('Error getting completed subtasks count:', error);
      return 0;
    }
  }

  static async getCommentsCount(taskId) {
    try {
      const comments = await CommentService.getTaskComments(taskId);
      return comments.length;
    } catch (error) {
      console.error('Error getting comments count:', error);
      return 0;
    }
  }

  static async getAttachmentsCount(taskId) {
    try {
      const attachments = await AttachmentService.getTaskAttachments(taskId);
      return attachments.length;
    } catch (error) {
      console.error('Error getting attachments count:', error);
      return 0;
    }
  }

  static async getSubtasks(taskId) {
    try {
      return await SubtaskService.getSubtasksByTask(taskId);
    } catch (error) {
      console.error('Error getting subtasks:', error);
      return [];
    }
  }

  static async getComments(taskId) {
    try {
      return await CommentService.getTaskComments(taskId);
    } catch (error) {
      console.error('Error getting comments:', error);
      return [];
    }
  }

  static async getAttachments(taskId) {
    try {
      return await AttachmentService.getTaskAttachments(taskId);
    } catch (error) {
      console.error('Error getting attachments:', error);
      return [];
    }
  }
}

module.exports = TaskService;
