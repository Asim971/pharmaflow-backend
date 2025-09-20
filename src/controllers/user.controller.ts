/**
 * T009 REST API Endpoints Agent - User Controller
 * Pharmaceutical CRM User Management Controller
 *
 * Provides REST API endpoints for comprehensive user management with DGDA compliance,
 * role-based access control, and audit trail integration for Bangladesh pharmaceutical market.
 */

import { Request, Response, NextFunction } from 'express';
import { UserManagementService, CreateUserRequest, UpdateUserRequest } from '../services/user/user-management.service';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { Pool } from 'pg';
import { PharmaError, PharmaErrorCode } from '../middleware/error-handler';
import { UserRole, UserStatus } from '../models/user';

export class UserController {
  private userService: UserManagementService;

  constructor(pool: Pool, auditService: AuditTrailService) {
    this.userService = new UserManagementService(pool, auditService);
  }

  /**
   * Create a new user
   * POST /api/users
   */
  async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const request: CreateUserRequest = {
        username: req.body.username,
        email: req.body.email,
        password: req.body.password,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        phone: req.body.phone,
        companyId: req.body.companyId,
        primaryRole: req.body.primaryRole,
        department: req.body.department,
        jobTitle: req.body.jobTitle,
        managerId: req.body.managerId
      };

      // Get user ID from JWT token (set by auth middleware)
      const createdBy = (req as any).user?.id || 'system';

      const user = await this.userService.createUser(request, createdBy);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            primaryRole: user.primaryRole,
            department: user.profile.department,
            status: user.status,
            isActive: user.isActive,
            createdAt: user.createdAt
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   * GET /api/users/:id
   */
  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const companyId = req.query.companyId as string;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'User ID is required'
        );
      }

      const user = await this.userService.getUserById(id, companyId);

      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get users with filtering and pagination
   * GET /api/users
   */
  async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const options: any = {};
      if (req.query.limit) options.limit = parseInt(req.query.limit as string);
      if (req.query.offset) options.offset = parseInt(req.query.offset as string);
      if (req.query.status) options.status = req.query.status as UserStatus;
      if (req.query.role) options.role = req.query.role as UserRole;
      if (req.query.department) options.department = req.query.department as string;
      if (req.query.companyId) options.companyId = req.query.companyId as string;
      if (req.query.managerId) options.managerId = req.query.managerId as string;
      if (req.query.search) options.searchTerm = req.query.search as string;
      if (req.query.sortBy) options.sortBy = req.query.sortBy as string;
      if (req.query.sortOrder) options.sortOrder = req.query.sortOrder as string;

      const { users, total } = await this.userService.getUsers(options);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            total,
            limit: options.limit || 50,
            offset: options.offset || 0,
            hasMore: (options.offset || 0) + (options.limit || 50) < total
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user
   * PUT /api/users/:id
   */
  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updates: UpdateUserRequest = req.body;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'User ID is required'
        );
      }

      // Get user ID from JWT token
      const updatedBy: string = (req as any).user?.id || 'system';

      const user = await this.userService.updateUser(id, updates, updatedBy);

      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      res.json({
        success: true,
        message: 'User updated successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete user (soft delete)
   * DELETE /api/users/:id
   */
  async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'User ID is required'
        );
      }

      // Get user ID from JWT token
      const deletedBy: string = (req as any).user?.id || 'system';

      const deleted = await this.userService.deleteUser(id, deletedBy);

      if (!deleted) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user role
   * PATCH /api/users/:id/role
   */
  async updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { newRole } = req.body;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'User ID is required'
        );
      }

      if (!newRole || !Object.values(UserRole).includes(newRole)) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_INVALID_FORMAT,
          'Invalid role provided',
          400
        );
      }

      // Get user ID from JWT token
      const updatedBy: string = (req as any).user?.id || 'system';

      const user = await this.userService.updateUserRole(id, newRole, updatedBy);

      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      res.json({
        success: true,
        message: 'User role updated successfully',
        data: {
          user: {
            id: user.id,
            username: user.username,
            primaryRole: user.primaryRole,
            permissions: user.permissions
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user profile
   * GET /api/users/me
   */
  async getCurrentUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Get user ID from JWT token
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'User not authenticated',
          401
        );
      }

      const user = await this.userService.getUserById(userId);

      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User profile not found',
          404
        );
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update current user profile
   * PUT /api/users/me
   */
  async updateCurrentUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Get user ID from JWT token
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'User not authenticated',
          401
        );
      }

      const updates: UpdateUserRequest = req.body;
      const user = await this.userService.updateUser(userId, updates, userId);

      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User profile not found',
          404
        );
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user statistics
   * GET /api/users/stats
   */
  async getUserStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const companyId = req.query.companyId as string;

      // Get basic stats - in a real implementation, this would be more efficient
      const { users: allUsers } = await this.userService.getUsers({ companyId });
      const { users: activeUsers } = await this.userService.getUsers({
        companyId,
        status: UserStatus.ACTIVE
      });

      const stats = {
        total: allUsers.length,
        active: activeUsers.length,
        inactive: allUsers.length - activeUsers.length,
        byRole: {} as Record<UserRole, number>,
        byDepartment: {} as Record<string, number>
      };

      // Count by role
      allUsers.forEach(user => {
        stats.byRole[user.primaryRole] = (stats.byRole[user.primaryRole] || 0) + 1;
      });

      // Count by department
      allUsers.forEach(user => {
        const dept = user.profile.department;
        stats.byDepartment[dept] = (stats.byDepartment[dept] || 0) + 1;
      });

      res.json({
        success: true,
        data: { stats }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default UserController;