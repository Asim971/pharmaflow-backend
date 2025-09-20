/**
 * T009 REST API Endpoints Agent - Role-Based Access Control Helper
 * Pharmaceutical CRM RBAC Helper for User Management
 *
 * Provides utility functions for role-based access control and permission validation
 * specifically designed for pharmaceutical user management operations.
 */

import { Request, Response, NextFunction } from 'express';
import { PharmaceuticalRole, PharmaceuticalPermission } from '../auth';
import { UserRole } from '../models/user';
import { auditLogger } from '../utils/audit-logger';

export interface AuthorizedUser {
  id: string;
  primaryRole: PharmaceuticalRole;
  additionalRoles?: PharmaceuticalRole[];
  permissions?: PharmaceuticalPermission[];
  companyId: string;
  dgdaCompliant?: boolean;
}

export interface AuthorizedRequest extends Request {
  user: AuthorizedUser;
}

/**
 * Role mapping from pharmaceutical user model to auth system
 */
export const PHARMACEUTICAL_ROLE_MAPPING: Record<UserRole, PharmaceuticalRole> = {
  [UserRole.COMPANY_ADMIN]: PharmaceuticalRole.COMPANY_ADMIN,
  [UserRole.REGULATORY_AFFAIRS_HEAD]: PharmaceuticalRole.REGULATORY_OFFICER,
  [UserRole.SALES_DIRECTOR]: PharmaceuticalRole.SALES_DIRECTOR,
  [UserRole.TERRITORY_MANAGER]: PharmaceuticalRole.TERRITORY_MANAGER,
  [UserRole.SALES_MANAGER]: PharmaceuticalRole.SALES_MANAGER,
  [UserRole.COMPLIANCE_MANAGER]: PharmaceuticalRole.COMPLIANCE_MANAGER,
  [UserRole.PRODUCT_MANAGER]: PharmaceuticalRole.MARKETING_MANAGER,
  [UserRole.SALES_REPRESENTATIVE]: PharmaceuticalRole.FIELD_REPRESENTATIVE,
  [UserRole.REGULATORY_OFFICER]: PharmaceuticalRole.REGULATORY_OFFICER,
  [UserRole.COMPLIANCE_OFFICER]: PharmaceuticalRole.COMPLIANCE_MANAGER,
  [UserRole.MEDICAL_REPRESENTATIVE]: PharmaceuticalRole.FIELD_REPRESENTATIVE,
  [UserRole.DATA_ANALYST]: PharmaceuticalRole.FIELD_REPRESENTATIVE,
  [UserRole.CUSTOMER_SERVICE]: PharmaceuticalRole.FIELD_REPRESENTATIVE,
  [UserRole.TECHNICAL_SUPPORT]: PharmaceuticalRole.FIELD_REPRESENTATIVE,
  [UserRole.SYSTEM_ADMIN]: PharmaceuticalRole.SYSTEM_ADMIN,
  [UserRole.AUDIT_VIEWER]: PharmaceuticalRole.AUDIT_OFFICER,
  [UserRole.READ_ONLY]: PharmaceuticalRole.FIELD_REPRESENTATIVE
};

/**
 * Permission sets for different user management operations
 */
export const USER_MANAGEMENT_PERMISSIONS = {
  CREATE_USER: [PharmaceuticalPermission.MANAGE_USERS],
  READ_USER: [PharmaceuticalPermission.MANAGE_USERS, PharmaceuticalPermission.READ_CUSTOMER],
  UPDATE_USER: [PharmaceuticalPermission.MANAGE_USERS],
  DELETE_USER: [PharmaceuticalPermission.MANAGE_USERS],
  UPDATE_ROLE: [PharmaceuticalPermission.MANAGE_USERS],
  VIEW_STATS: [PharmaceuticalPermission.MANAGE_USERS, PharmaceuticalPermission.VIEW_SALES_ANALYTICS]
};

/**
 * Role hierarchies for user management operations
 */
export const USER_MANAGEMENT_ROLES = {
  ADMIN_ROLES: [
    PharmaceuticalRole.COMPANY_ADMIN,
    PharmaceuticalRole.SYSTEM_ADMIN
  ],
  MANAGER_ROLES: [
    PharmaceuticalRole.COMPANY_ADMIN,
    PharmaceuticalRole.SYSTEM_ADMIN,
    PharmaceuticalRole.SALES_DIRECTOR,
    PharmaceuticalRole.TERRITORY_MANAGER,
    PharmaceuticalRole.REGULATORY_OFFICER
  ],
  REGULATORY_ROLES: [
    PharmaceuticalRole.REGULATORY_OFFICER,
    PharmaceuticalRole.COMPLIANCE_MANAGER,
    PharmaceuticalRole.COMPANY_ADMIN,
    PharmaceuticalRole.SYSTEM_ADMIN
  ]
};

/**
 * Check if user has required permissions
 */
export function hasRequiredPermissions(
  user: AuthorizedUser,
  requiredPermissions: PharmaceuticalPermission[]
): boolean {
  if (!user.permissions) return false;
  return requiredPermissions.some(permission => 
    user.permissions!.includes(permission)
  );
}

/**
 * Check if user has required roles
 */
export function hasRequiredRoles(
  user: AuthorizedUser,
  requiredRoles: PharmaceuticalRole[]
): boolean {
  const userRoles = [user.primaryRole, ...(user.additionalRoles || [])];
  return requiredRoles.some(role => userRoles.includes(role));
}

/**
 * Check if user can access another user's data
 */
export function canAccessUserData(
  requestingUser: AuthorizedUser,
  targetUserId: string,
  operation: 'read' | 'update' | 'delete'
): boolean {
  // Users can always access their own data
  if (requestingUser.id === targetUserId) {
    return true;
  }

  // Check permissions based on operation
  switch (operation) {
    case 'read':
      return hasRequiredPermissions(requestingUser, USER_MANAGEMENT_PERMISSIONS.READ_USER);
    case 'update':
      return hasRequiredPermissions(requestingUser, USER_MANAGEMENT_PERMISSIONS.UPDATE_USER);
    case 'delete':
      return hasRequiredPermissions(requestingUser, USER_MANAGEMENT_PERMISSIONS.DELETE_USER) &&
             hasRequiredRoles(requestingUser, USER_MANAGEMENT_ROLES.ADMIN_ROLES);
    default:
      return false;
  }
}

/**
 * Get allowed fields for user self-update
 */
export function getAllowedSelfUpdateFields(): string[] {
  return [
    'firstName',
    'lastName', 
    'phone',
    'alternateEmail',
    'preferences'
  ];
}

/**
 * Validate self-update request
 */
export function validateSelfUpdateRequest(
  requestBody: Record<string, any>
): { isValid: boolean; unauthorizedFields: string[] } {
  const allowedFields = getAllowedSelfUpdateFields();
  const requestedFields = Object.keys(requestBody);
  const unauthorizedFields = requestedFields.filter(
    field => !allowedFields.includes(field)
  );

  return {
    isValid: unauthorizedFields.length === 0,
    unauthorizedFields
  };
}

/**
 * Check if user requires DGDA compliance for operation
 */
export function requiresDGDACompliance(
  user: AuthorizedUser,
  operation: 'create' | 'update' | 'delete' | 'role_change'
): boolean {
  // Admin operations on user management require DGDA compliance
  const sensitiveOperations = ['create', 'delete', 'role_change'];
  
  if (sensitiveOperations.includes(operation)) {
    return hasRequiredRoles(user, USER_MANAGEMENT_ROLES.REGULATORY_ROLES);
  }

  return false;
}

/**
 * Create authorization middleware for user operations
 */
export function createUserAuthorizationMiddleware(
  operation: 'create' | 'read' | 'update' | 'delete' | 'role_change' | 'stats'
) {
  return async (req: AuthorizedRequest, res: Response, next: NextFunction): Promise<void> => {
    const user = req.user;
    
    if (!user) {
      res.status(401).json({
        error: 'AUTHENTICATION_REQUIRED',
        message: 'User authentication required'
      });
      return;
    }

    // Check permissions based on operation
    let hasPermission = false;
    let requiresAdmin = false;
    let requiresDGDA = false;

    switch (operation) {
      case 'create':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.CREATE_USER);
        requiresAdmin = true;
        requiresDGDA = true;
        break;
      case 'read':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.READ_USER);
        break;
      case 'update':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.UPDATE_USER);
        break;
      case 'delete':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.DELETE_USER);
        requiresAdmin = true;
        requiresDGDA = true;
        break;
      case 'role_change':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.UPDATE_ROLE);
        requiresAdmin = true;
        requiresDGDA = true;
        break;
      case 'stats':
        hasPermission = hasRequiredPermissions(user, USER_MANAGEMENT_PERMISSIONS.VIEW_STATS);
        break;
    }

    if (!hasPermission) {
      // Log permission denial
      await auditLogger.logPermissionCheck(
        user.id,
        operation,
        'user_management',
        false,
        undefined, // sessionId
        req.ip
      );

      res.status(403).json({
        error: 'INSUFFICIENT_PERMISSIONS',
        message: `You do not have permission to ${operation} users`,
        operation
      });
      return;
    }

    // Check admin role requirement
    if (requiresAdmin && !hasRequiredRoles(user, USER_MANAGEMENT_ROLES.ADMIN_ROLES)) {
      // Log admin role requirement failure
      await auditLogger.logPermissionCheck(
        user.id,
        operation,
        'user_management_admin',
        false,
        undefined,
        req.ip
      );

      res.status(403).json({
        error: 'ADMIN_ROLE_REQUIRED',
        message: `Admin role required for ${operation} operation`,
        operation
      });
      return;
    }

    // Check DGDA compliance requirement
    if (requiresDGDA && !user.dgdaCompliant) {
      // Log DGDA compliance requirement failure
      await auditLogger.logPermissionCheck(
        user.id,
        operation,
        'user_management_dgda',
        false,
        undefined,
        req.ip
      );

      res.status(403).json({
        error: 'DGDA_COMPLIANCE_REQUIRED',
        message: `DGDA compliance certification required for ${operation} operation`,
        operation
      });
      return;
    }

    next();
  };
}

export default {
  hasRequiredPermissions,
  hasRequiredRoles,
  canAccessUserData,
  getAllowedSelfUpdateFields,
  validateSelfUpdateRequest,
  requiresDGDACompliance,
  createUserAuthorizationMiddleware,
  PHARMACEUTICAL_ROLE_MAPPING,
  USER_MANAGEMENT_PERMISSIONS,
  USER_MANAGEMENT_ROLES
};