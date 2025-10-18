const Subtask = require('../models/Subtask');
const Task = require('../models/Task');
const { NotFoundError, ValidationError } = require('../utils/errors');

/**
 * Subtask service
 */
class SubtaskService {
  /**
   * Create new subtask
   */
  static async createSubtask(taskId, subtaskData, createdBy) {
    try {
      // Check if task exists
      const task = await Task.findById(taskId);
      if (!task) {
        throw new ValidationError('Задача не найдена');
      }

      // Create subtask
      const subtask = new Subtask({
        task: taskId,
        title: subtaskData.title,
        createdBy: createdBy
      });

      await subtask.save();

      // Return subtask with populated data
      const createdSubtask = await Subtask.findById(subtask._id)
        .populate('createdBy', 'firstName lastName');

      return {
        id: createdSubtask._id,
        title: createdSubtask.title,
        completed: createdSubtask.completed
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка создания подзадачи: ${error.message}`);
    }
  }

  /**
   * Update subtask
   */
  static async updateSubtask(subtaskId, updateData) {
    try {
      const subtask = await Subtask.findById(subtaskId);
      if (!subtask) {
        throw new NotFoundError('Подзадача не найдена');
      }

      // Update subtask
      Object.assign(subtask, updateData);
      await subtask.save();

      return {
        id: subtask._id,
        title: subtask.title,
        completed: subtask.completed
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления подзадачи: ${error.message}`);
    }
  }

  /**
   * Delete subtask
   */
  static async deleteSubtask(subtaskId) {
    try {
      const subtask = await Subtask.findById(subtaskId);
      if (!subtask) {
        throw new NotFoundError('Подзадача не найдена');
      }

      // Soft delete by setting isActive to false
      subtask.isActive = false;
      await subtask.save();

      return { message: 'Подзадача успешно удалена' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления подзадачи: ${error.message}`);
    }
  }

  /**
   * Toggle subtask completion
   */
  static async toggleSubtask(subtaskId) {
    try {
      const subtask = await Subtask.findById(subtaskId);
      if (!subtask) {
        throw new NotFoundError('Подзадача не найдена');
      }

      await subtask.toggle();

      return {
        id: subtask._id,
        title: subtask.title,
        completed: subtask.completed
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка переключения статуса подзадачи: ${error.message}`);
    }
  }

  /**
   * Get subtasks by task
   */
  static async getSubtasksByTask(taskId) {
    try {
      const subtasks = await Subtask.getSubtasksByTask(taskId);

      return subtasks.map(subtask => ({
        id: subtask._id,
        title: subtask.title,
        completed: subtask.completed,
        completedAt: subtask.completedAt,
        createdAt: subtask.createdAt,
        createdBy: subtask.createdBy ? {
          name: `${subtask.createdBy.firstName} ${subtask.createdBy.lastName}`
        } : null
      }));
    } catch (error) {
      throw new Error(`Ошибка получения подзадач: ${error.message}`);
    }
  }

  /**
   * Get subtask count by task
   */
  static async getSubtaskCountByTask(taskId) {
    try {
      return await Subtask.getSubtaskCountByTask(taskId);
    } catch (error) {
      throw new Error(`Ошибка подсчета подзадач: ${error.message}`);
    }
  }

  /**
   * Get completed subtask count by task
   */
  static async getCompletedSubtaskCountByTask(taskId) {
    try {
      return await Subtask.getCompletedSubtaskCountByTask(taskId);
    } catch (error) {
      throw new Error(`Ошибка подсчета завершенных подзадач: ${error.message}`);
    }
  }
}

module.exports = SubtaskService;
