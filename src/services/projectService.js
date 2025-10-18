const Project = require('../models/Project');
const User = require('../models/User');
const Department = require('../models/Department');
const { NotFoundError, ValidationError, ConflictError } = require('../utils/errors');

/**
 * Project service
 */
class ProjectService {
  /**
   * Get projects with filtering and pagination
   */
  static async getProjects(filters = {}) {
    try {
      const {
        departmentId,
        status,
        userId,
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

      if (status) {
        query.status = status;
      }

      if (userId) {
        query['team.user'] = userId;
      }

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Execute query
      const projects = await Project.find(query)
        .populate('department', 'name')
        .populate('team.user', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      // Get total count for pagination
      const total = await Project.countDocuments(query);

      // Calculate project statistics
      const projectsWithStats = await Promise.all(
        projects.map(async (project) => {
          const stats = await this.calculateProjectStats(project._id);
          return {
            id: project._id,
            name: project.name,
            description: project.description,
            status: project.status,
            priority: project.priority,
            progress: project.progress,
            startDate: project.startDate,
            endDate: project.endDate,
            daysLeft: project.daysLeft,
            stats,
            team: project.team.map(member => ({
              id: member.user._id,
              name: `${member.user.firstName} ${member.user.lastName}`,
              role: member.role,
              avatar: member.user.avatar
            })),
            activeMembers: project.activeMembers
          };
        })
      );

      return {
        projects: projectsWithStats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProjects: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw new Error(`Ошибка получения проектов: ${error.message}`);
    }
  }

  /**
   * Get project by ID with detailed information
   */
  static async getProjectById(projectId) {
    try {
      const project = await Project.findById(projectId)
        .populate('department', 'name')
        .populate('team.user', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName')
        .populate('blockers.reportedBy', 'firstName lastName')
        .populate('blockers.affectedMembers', 'firstName lastName');

      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Calculate detailed statistics
      const stats = await this.calculateDetailedProjectStats(projectId);

      // Format team data
      const team = project.team.map(member => ({
        id: member.user._id,
        name: `${member.user.firstName} ${member.user.lastName}`,
        role: member.role,
        avatar: member.user.avatar,
        status: member.status,
        availability: 'available', // This would be calculated from user's current tasks
        tasksCount: 0, // This would be calculated from Task model
        completionRate: 0, // This would be calculated from Task model
        currentTask: null // This would be calculated from Task model
      }));

      // Format milestones
      const milestones = project.milestones.map(milestone => ({
        id: milestone.id,
        name: milestone.name,
        progress: milestone.progress,
        completed: milestone.completed
      }));

      // Format blockers
      const blockers = project.blockers.map(blocker => ({
        id: blocker.id,
        description: blocker.description,
        affectedMembers: blocker.affectedMembers.length
      }));

      return {
        id: project._id,
        name: project.name,
        description: project.description,
        status: project.status,
        priority: project.priority,
        progress: project.progress,
        startDate: project.startDate,
        endDate: project.endDate,
        daysLeft: project.daysLeft,
        department: project.department,
        stats,
        team,
        milestones,
        blockers
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка получения проекта: ${error.message}`);
    }
  }

  /**
   * Create new project
   */
  static async createProject(projectData, createdBy) {
    try {
      // Check if department exists
      const department = await Department.findById(projectData.departmentId);
      if (!department) {
        throw new ValidationError('Отдел не найден');
      }

      // Validate team members if provided
      if (projectData.teamIds && projectData.teamIds.length > 0) {
        // Extract user IDs from the teamIds array (support both strings and objects)
        const userIds = projectData.teamIds.map(item => 
          typeof item === 'string' ? item : item.userId
        );
        
        const users = await User.find({ 
          _id: { $in: userIds }, 
          isActive: true 
        });
        
        if (users.length !== userIds.length) {
          throw new ValidationError('Некоторые участники команды не найдены или неактивны');
        }
      }

      // Create project
      const project = new Project({
        name: projectData.name,
        description: projectData.description,
        status: projectData.status || 'planning',
        priority: projectData.priority || 'medium',
        startDate: projectData.startDate,
        endDate: projectData.endDate,
        department: projectData.departmentId,
        budget: projectData.budget || 0,
        createdBy: createdBy,
        team: projectData.teamIds ? projectData.teamIds.map(item => ({
          user: typeof item === 'string' ? item : item.userId,
          role: typeof item === 'string' ? 'developer' : item.role // Use provided role or default
        })) : []
      });

      await project.save();

      // Return project with populated data
      const createdProject = await Project.findById(project._id)
        .populate('department', 'name')
        .populate('team.user', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName');

      return {
        id: createdProject._id,
        name: createdProject.name,
        description: createdProject.description,
        status: createdProject.status,
        priority: createdProject.priority,
        progress: createdProject.progress,
        startDate: createdProject.startDate,
        endDate: createdProject.endDate,
        daysLeft: createdProject.daysLeft,
        department: createdProject.department,
        team: createdProject.team.map(member => ({
          id: member.user._id,
          name: `${member.user.firstName} ${member.user.lastName}`,
          role: member.role,
          avatar: member.user.avatar
        })),
        activeMembers: createdProject.activeMembers
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка создания проекта: ${error.message}`);
    }
  }

  /**
   * Update project
   */
  static async updateProject(projectId, updateData) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Update project
      Object.assign(project, updateData);
      await project.save();

      // Return updated project with populated data
      const updatedProject = await Project.findById(projectId)
        .populate('department', 'name')
        .populate('team.user', 'firstName lastName avatar')
        .populate('createdBy', 'firstName lastName');

      return {
        id: updatedProject._id,
        name: updatedProject.name,
        description: updatedProject.description,
        status: updatedProject.status,
        priority: updatedProject.priority,
        progress: updatedProject.progress,
        startDate: updatedProject.startDate,
        endDate: updatedProject.endDate,
        daysLeft: updatedProject.daysLeft,
        department: updatedProject.department,
        team: updatedProject.team.map(member => ({
          id: member.user._id,
          name: `${member.user.firstName} ${member.user.lastName}`,
          role: member.role,
          avatar: member.user.avatar
        })),
        activeMembers: updatedProject.activeMembers
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления проекта: ${error.message}`);
    }
  }

  /**
   * Delete project (soft delete)
   */
  static async deleteProject(projectId) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Soft delete by setting isActive to false
      project.isActive = false;
      await project.save();

      return { message: 'Проект успешно удален' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления проекта: ${error.message}`);
    }
  }

  /**
   * Add team member to project
   */
  static async addTeamMember(projectId, userId, role) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Check if user exists and is active
      const user = await User.findById(userId);
      if (!user || !user.isActive) {
        throw new ValidationError('Пользователь не найден или неактивен');
      }

      await project.addTeamMember(userId, role);

      return { message: 'Участник команды успешно добавлен' };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка добавления участника команды: ${error.message}`);
    }
  }

  /**
   * Remove team member from project
   */
  static async removeTeamMember(projectId, userId) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      await project.removeTeamMember(userId);

      return { message: 'Участник команды успешно удален' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления участника команды: ${error.message}`);
    }
  }

  /**
   * Bulk team management - add, remove, or update multiple team members
   */
  static async bulkTeamManagement(projectId, action, members) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Validate all users exist and are active
      const userIds = members.map(member => member.userId);
      const users = await User.find({ 
        _id: { $in: userIds }, 
        isActive: true 
      });
      
      if (users.length !== userIds.length) {
        throw new ValidationError('Некоторые участники команды не найдены или неактивны');
      }

      let results = [];

      switch (action) {
        case 'add':
          for (const member of members) {
            try {
              await project.addTeamMember(member.userId, member.role);
              results.push({ userId: member.userId, status: 'added', role: member.role });
            } catch (error) {
              results.push({ userId: member.userId, status: 'failed', error: error.message });
            }
          }
          break;

        case 'remove':
          for (const member of members) {
            try {
              await project.removeTeamMember(member.userId);
              results.push({ userId: member.userId, status: 'removed' });
            } catch (error) {
              results.push({ userId: member.userId, status: 'failed', error: error.message });
            }
          }
          break;

        case 'update':
          for (const member of members) {
            try {
              const teamMember = project.team.find(tm => 
                tm.user.toString() === member.userId.toString()
              );
              if (teamMember) {
                teamMember.role = member.role;
                await project.save();
                results.push({ userId: member.userId, status: 'updated', role: member.role });
              } else {
                results.push({ userId: member.userId, status: 'failed', error: 'Участник не найден в команде' });
              }
            } catch (error) {
              results.push({ userId: member.userId, status: 'failed', error: error.message });
            }
          }
          break;

        default:
          throw new ValidationError('Неверное действие. Используйте: add, remove или update');
      }

      return {
        message: `Массовое управление командой завершено`,
        action,
        results
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка массового управления командой: ${error.message}`);
    }
  }

  /**
   * Add milestone to project
   */
  static async addMilestone(projectId, milestoneData) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      const milestone = {
        id: require('crypto').randomUUID(),
        name: milestoneData.name,
        description: milestoneData.description,
        dueDate: milestoneData.dueDate,
        progress: milestoneData.progress || 0,
        completed: false
      };

      project.milestones.push(milestone);
      await project.save();

      return { message: 'Веха успешно добавлена', milestone };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка добавления вехи: ${error.message}`);
    }
  }

  /**
   * Update milestone
   */
  static async updateMilestone(projectId, milestoneId, updateData) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      const milestone = project.milestones.find(m => m.id === milestoneId);
      if (!milestone) {
        throw new NotFoundError('Веха не найдена');
      }

      // Update milestone fields
      if (updateData.name) milestone.name = updateData.name;
      if (updateData.description !== undefined) milestone.description = updateData.description;
      if (updateData.dueDate) milestone.dueDate = updateData.dueDate;
      if (updateData.progress !== undefined) milestone.progress = updateData.progress;
      
      // Handle completion
      if (updateData.completed !== undefined) {
        milestone.completed = updateData.completed;
        if (updateData.completed && !milestone.completedAt) {
          milestone.completedAt = new Date();
          milestone.progress = 100;
        } else if (!updateData.completed) {
          milestone.completedAt = null;
        }
      }

      await project.save();

      return { message: 'Веха успешно обновлена', milestone };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления вехи: ${error.message}`);
    }
  }

  /**
   * Remove milestone
   */
  static async removeMilestone(projectId, milestoneId) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      const milestoneIndex = project.milestones.findIndex(m => m.id === milestoneId);
      if (milestoneIndex === -1) {
        throw new NotFoundError('Веха не найдена');
      }

      project.milestones.splice(milestoneIndex, 1);
      await project.save();

      return { message: 'Веха успешно удалена' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления вехи: ${error.message}`);
    }
  }

  /**
   * Add blocker to project
   */
  static async addBlocker(projectId, blockerData, reportedBy) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      // Validate affected members if provided
      if (blockerData.affectedMembers && blockerData.affectedMembers.length > 0) {
        const users = await User.find({ 
          _id: { $in: blockerData.affectedMembers }, 
          isActive: true 
        });
        
        if (users.length !== blockerData.affectedMembers.length) {
          throw new ValidationError('Некоторые затронутые участники не найдены или неактивны');
        }
      }

      const blocker = {
        id: require('crypto').randomUUID(),
        description: blockerData.description,
        severity: blockerData.severity || 'medium',
        status: 'open',
        reportedBy: reportedBy,
        reportedAt: new Date(),
        affectedMembers: blockerData.affectedMembers || []
      };

      project.blockers.push(blocker);
      await project.save();

      return { message: 'Блокер успешно добавлен', blocker };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof ValidationError) {
        throw error;
      }
      throw new Error(`Ошибка добавления блокера: ${error.message}`);
    }
  }

  /**
   * Update blocker
   */
  static async updateBlocker(projectId, blockerId, updateData) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      const blocker = project.blockers.find(b => b.id === blockerId);
      if (!blocker) {
        throw new NotFoundError('Блокер не найден');
      }

      // Update blocker fields
      if (updateData.description) blocker.description = updateData.description;
      if (updateData.severity) blocker.severity = updateData.severity;
      if (updateData.affectedMembers) blocker.affectedMembers = updateData.affectedMembers;
      
      // Handle status change
      if (updateData.status) {
        blocker.status = updateData.status;
        if (updateData.status === 'resolved' && !blocker.resolvedAt) {
          blocker.resolvedAt = new Date();
        } else if (updateData.status !== 'resolved') {
          blocker.resolvedAt = null;
        }
      }

      await project.save();

      return { message: 'Блокер успешно обновлен', blocker };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка обновления блокера: ${error.message}`);
    }
  }

  /**
   * Remove blocker
   */
  static async removeBlocker(projectId, blockerId) {
    try {
      const project = await Project.findById(projectId);
      if (!project) {
        throw new NotFoundError('Проект не найден');
      }

      const blockerIndex = project.blockers.findIndex(b => b.id === blockerId);
      if (blockerIndex === -1) {
        throw new NotFoundError('Блокер не найден');
      }

      project.blockers.splice(blockerIndex, 1);
      await project.save();

      return { message: 'Блокер успешно удален' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new Error(`Ошибка удаления блокера: ${error.message}`);
    }
  }

  /**
   * Calculate project statistics
   */
  static async calculateProjectStats(projectId) {
    try {
      // This is a simplified version - in a real app, you'd query the Task model
      // For now, return mock data
      return {
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        overdueTasks: 0,
        onTimeDelivery: 0,
        velocity: 'medium',
        trend: 'stable',
        budget: 0,
        spent: 0
      };
    } catch (error) {
      throw new Error(`Ошибка расчета статистики проекта: ${error.message}`);
    }
  }

  /**
   * Calculate detailed project statistics
   */
  static async calculateDetailedProjectStats(projectId) {
    try {
      // This is a simplified version - in a real app, you'd query the Task model
      // For now, return mock data
      return {
        totalTasks: 0,
        completedTasks: 0,
        inProgressTasks: 0,
        overdueTasks: 0,
        onTimeDelivery: 0,
        velocity: 'medium',
        trend: 'stable',
        budget: 0,
        spent: 0
      };
    } catch (error) {
      throw new Error(`Ошибка расчета детальной статистики проекта: ${error.message}`);
    }
  }
}

module.exports = ProjectService;
