const DepartmentService = require('../services/departmentService');
const { asyncHandler } = require('../utils/errors');

/**
 * Department controller for HTTP requests
 */
class DepartmentController {
  /**
   * Get all departments
   */
  getDepartments = asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 10,
      search = '',
      isActive
    } = req.query;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      isActive: isActive !== undefined ? isActive === 'true' : null
    };

    const result = await DepartmentService.getDepartments(options);

    res.status(200).json({
      status: 'success',
      data: {
        departments: result.departments,
        pagination: result.pagination
      }
    });
  });

  /**
   * Get department by ID
   */
  getDepartment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const department = await DepartmentService.getDepartmentById(id);

    res.status(200).json({
      status: 'success',
      data: {
        department
      }
    });
  });

  /**
   * Create new department
   */
  createDepartment = asyncHandler(async (req, res) => {
    const departmentData = req.body;
    const department = await DepartmentService.createDepartment(departmentData);

    res.status(201).json({
      status: 'success',
      data: {
        department
      }
    });
  });

  /**
   * Update department
   */
  updateDepartment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;
    const department = await DepartmentService.updateDepartment(id, updateData);

    res.status(200).json({
      status: 'success',
      data: {
        department
      }
    });
  });

  /**
   * Delete department
   */
  deleteDepartment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await DepartmentService.deleteDepartment(id);

    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  /**
   * Get department statistics
   */
  getDepartmentStatistics = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const statistics = await DepartmentService.getDepartmentStatistics(id);

    res.status(200).json({
      status: 'success',
      data: statistics
    });
  });

  /**
   * Get departments for select/dropdown
   */
  getDepartmentsForSelect = asyncHandler(async (req, res) => {
    const departments = await DepartmentService.getDepartmentsForSelect();

    res.status(200).json({
      status: 'success',
      data: {
        departments
      }
    });
  });

  /**
   * Toggle department status
   */
  toggleDepartmentStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const department = await DepartmentService.toggleDepartmentStatus(id);

    res.status(200).json({
      status: 'success',
      data: {
        department
      }
    });
  });
}

module.exports = new DepartmentController();
