import { Router, Request, Response, NextFunction } from 'express';
import { UserController } from '../controllers/user.controller';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { Pool } from 'pg';
import { createAuthMiddleware, createMiddlewareFunctions } from '../auth/middleware';
import {
  PharmaceuticalJWTService,
  PharmaceuticalMFAService,
  PharmaceuticalSessionService,
  PharmaceuticalPasswordService,
  PharmaceuticalRole,
  PharmaceuticalPermission
} from '../auth';
import { auditLogger } from '../utils/audit-logger';

// Initialize services (these should come from a dependency injection container in production)
const createUserRoutes = (
  pool: Pool,
  jwtService: PharmaceuticalJWTService,
  mfaService: PharmaceuticalMFAService,
  sessionService: PharmaceuticalSessionService,
  passwordService: PharmaceuticalPasswordService
): Router => {
  const router = Router();

  // Initialize services
  const auditService = new AuditTrailService(pool, 'pharma-encryption-key');
  const userController = new UserController(pool, auditService);

  // Create authentication middleware
  const authMiddleware = createAuthMiddleware(
    jwtService,
    mfaService,
    sessionService,
    passwordService
  );

  // Create pre-configured middleware functions
  const middleware = createMiddlewareFunctions(authMiddleware);

  // Pharmaceutical User Management Routes
  // All routes require authentication and appropriate permissions

  /**
   * POST /api/users
   * Create a new pharmaceutical user
   * Requires: MANAGE_USERS permission and admin or regulatory role
   */
  router.post('/',
    middleware.auth,
    authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]),
    authMiddleware.requireRoles([
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.REGULATORY_OFFICER
    ]),
    middleware.dgdaCompliant,
    async (req: Request, res: Response, next: NextFunction) => {
      // Log user creation attempt
      const currentUser = (req as any).user;
      await auditLogger.logDataAccess(
        currentUser.id,
        'CREATE',
        'USER',
        'pending', // new user ID not known yet
        undefined,
        req.ip,
        undefined, // oldValues
        req.body // newValues
      );

      // Call the controller
      const originalJson = res.json;
      res.json = function(data: any) {
        // Log successful creation
        if (res.statusCode === 201 && data.id) {
          auditLogger.logDataAccess(
            currentUser.id,
            'CREATE',
            'USER',
            data.id,
            undefined,
            req.ip,
            undefined,
            req.body
          );
        }
        return originalJson.call(this, data);
      };

      userController.createUser(req, res, next);
    }
  );

  /**
   * GET /api/users/:id
   * Get user by ID
   * Requires: Authentication and either MANAGE_USERS permission or accessing own profile
   */
  router.get('/:id',
    middleware.auth,
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const currentUser = (req as any).user;

      // Allow users to access their own profile or require MANAGE_USERS permission
      if (currentUser.id === id) {
        return next();
      }

      // Check if user has MANAGE_USERS permission for accessing other profiles
      const hasPermission = currentUser.permissions?.includes(PharmaceuticalPermission.MANAGE_USERS);

      if (!hasPermission) {
        return res.status(403).json({
          error: 'INSUFFICIENT_PERMISSIONS',
          message: 'You can only access your own profile or need MANAGE_USERS permission'
        });
      }

      next();
    },
    (req: Request, res: Response, next: NextFunction) => 
      userController.getUserById(req, res, next)
  );

  /**
   * GET /api/users
   * Get paginated list of users
   * Requires: MANAGE_USERS permission and manager-level access
   */
  router.get('/',
    middleware.auth,
    authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]),
    authMiddleware.requireRoles([
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.SALES_DIRECTOR,
      PharmaceuticalRole.TERRITORY_MANAGER,
      PharmaceuticalRole.REGULATORY_OFFICER
    ]),
    (req: Request, res: Response, next: NextFunction) => 
      userController.getUsers(req, res, next)
  );

  /**
   * PUT /api/users/:id
   * Update user information
   * Requires: MANAGE_USERS permission or updating own profile (limited fields)
   */
  router.put('/:id',
    middleware.auth,
    async (req: Request, res: Response, next: NextFunction) => {
      const { id } = req.params;
      const currentUser = (req as any).user;

      // Allow users to update their own profile with limited fields
      if (currentUser.id === id) {
        // Restrict fields that users can update for themselves
        const allowedSelfUpdateFields = [
          'firstName', 'lastName', 'phone', 'alternateEmail', 'preferences'
        ];
        const requestedFields = Object.keys(req.body);
        const unauthorizedFields = requestedFields.filter(
          field => !allowedSelfUpdateFields.includes(field)
        );

        if (unauthorizedFields.length > 0) {
          return res.status(403).json({
            error: 'UNAUTHORIZED_FIELD_UPDATE',
            message: 'You can only update limited fields in your own profile',
            unauthorizedFields
          });
        }

        return next();
      }

      // For updating other users, check MANAGE_USERS permission
      const hasPermission = currentUser.permissions?.includes(PharmaceuticalPermission.MANAGE_USERS);
      if (!hasPermission) {
        return res.status(403).json({
          error: 'INSUFFICIENT_PERMISSIONS',
          message: 'You need MANAGE_USERS permission to update other users'
        });
      }

      next();
    },
    (req: Request, res: Response, next: NextFunction) => 
      userController.updateUser(req, res, next)
  );

  /**
   * DELETE /api/users/:id
   * Delete (deactivate) user
   * Requires: MANAGE_USERS permission and admin role
   */
  router.delete('/:id',
    middleware.auth,
    authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]),
    authMiddleware.requireRoles([
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.SYSTEM_ADMIN
    ]),
    middleware.dgdaCompliant,
    (req: Request, res: Response, next: NextFunction) => 
      userController.deleteUser(req, res, next)
  );

  /**
   * GET /api/users/me
   * Get current user profile
   * Requires: Authentication only
   */
  router.get('/me',
    middleware.auth,
    (req: Request, res: Response, next: NextFunction) => 
      userController.getCurrentUser(req, res, next)
  );

  /**
   * PUT /api/users/me
   * Update current user profile
   * Requires: Authentication only (limited fields)
   */
  router.put('/me',
    middleware.auth,
    (req: Request, res: Response, next: NextFunction) => {
      // Ensure only allowed fields can be updated
      const allowedFields = [
        'firstName', 'lastName', 'phone', 'alternateEmail', 'preferences'
      ];
      const requestedFields = Object.keys(req.body);
      const unauthorizedFields = requestedFields.filter(
        field => !allowedFields.includes(field)
      );

      if (unauthorizedFields.length > 0) {
        return res.status(403).json({
          error: 'UNAUTHORIZED_FIELD_UPDATE',
          message: 'You can only update limited fields in your own profile',
          unauthorizedFields,
          allowedFields
        });
      }

      return userController.updateCurrentUser(req, res, next);
    }
  );

  /**
   * PUT /api/users/:id/role
   * Update user role
   * Requires: MANAGE_USERS permission and admin role
   */
  router.put('/:id/role',
    middleware.auth,
    authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]),
    authMiddleware.requireRoles([
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.REGULATORY_OFFICER
    ]),
    middleware.dgdaCompliant,
    (req: Request, res: Response, next: NextFunction) => 
      userController.updateUserRole(req, res, next)
  );

  /**
   * GET /api/users/stats
   * Get user statistics
   * Requires: MANAGE_USERS permission and manager-level access
   */
  router.get('/stats',
    middleware.auth,
    authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]),
    authMiddleware.requireRoles([
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.SALES_DIRECTOR,
      PharmaceuticalRole.REGULATORY_OFFICER
    ]),
    (req: Request, res: Response, next: NextFunction) => 
      userController.getUserStats(req, res, next)
  );

  return router;
};

export default createUserRoutes;