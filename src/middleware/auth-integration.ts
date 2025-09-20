/**
 * T009 REST API Endpoints Agent - Authentication Integration Middleware
 * Integration layer for T003 JWT authentication middleware
 */

import { Response, NextFunction } from 'express';
import { PharmaceuticalAuthMiddleware, AuthenticatedRequest, AuthMiddlewareOptions } from '../auth/middleware';
import { PharmaceuticalJWTService } from '../auth/jwt';
import { PharmaceuticalMFAService } from '../auth/mfa';
import { PharmaceuticalSessionService } from '../auth/session';
import { PharmaceuticalPasswordService } from '../auth/password';
import { PharmaError, PharmaErrorCode } from './error-handler';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { Pool } from 'pg';

// Initialize audit service for authentication
const dbPool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pharmaflow'
});
const encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'default-key-change-in-production';
const auditService = new AuditTrailService(dbPool, encryptionKey);

// Initialize authentication services
const jwtService = new PharmaceuticalJWTService(
  process.env.JWT_SECRET || 'default-jwt-secret-change-in-production',
  process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-in-production',
  auditService
);

const smsConfig = {
  apiKey: process.env.SMS_API_KEY || 'default-sms-key',
  apiSecret: process.env.SMS_API_SECRET || 'default-sms-secret',
  senderId: process.env.SMS_SENDER_ID || 'PharmaCRM',
  baseUrl: process.env.SMS_BASE_URL || 'https://api.smsprovider.com'
};

const emailConfig = {
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: parseInt(process.env.SMTP_PORT || '587'),
  username: process.env.SMTP_USERNAME || 'noreply@pharmacrm.com',
  password: process.env.SMTP_PASSWORD || 'default-password',
  fromAddress: process.env.SMTP_FROM_ADDRESS || 'noreply@pharmacrm.com'
};

const mfaService = new PharmaceuticalMFAService(auditService, smsConfig, emailConfig);
const sessionService = new PharmaceuticalSessionService(auditService);
const passwordService = new PharmaceuticalPasswordService(auditService);

const authMiddleware = new PharmaceuticalAuthMiddleware(
  jwtService,
  mfaService,
  sessionService,
  passwordService
);

export interface PharmaAuthenticatedRequest extends AuthenticatedRequest {
  pharmaUser?: {
    id: string;
    userId: string;
    email: string;
    fullName: string;
    phoneNumber: string;
    primaryRole: string;
    additionalRoles: string[];
    companyId: string;
    designation: string;
    department: string;
    permissions: string[];
    dgdaCertifications: string[];
    regulatoryAuthorizations: string[];
    complianceTrainingStatus: string;
    isVerified: boolean;
  };
  requestId?: string;
}

/**
 * Authentication middleware wrapper for pharmaceutical APIs
 */
export class PharmaAuthIntegration {
  /**
   * Require authentication for API endpoints
   */
  static requireAuth(options: AuthMiddlewareOptions = {}) {
    return async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        // Set default options for pharmaceutical APIs
        const defaultOptions: AuthMiddlewareOptions = {
          requireAuth: true,
          dgdaComplianceRequired: true,
          allowExpiredPassword: false,
          ...options
        };

        // Use the T003 authentication middleware
        const authHandler = authMiddleware.authenticate(defaultOptions);
        await authHandler(req, res, next);
      } catch (error) {
        next(new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication failed',
          401,
          { originalError: error instanceof Error ? error.message : 'Unknown error' },
          'high',
          ['Verify authentication credentials', 'Check token validity']
        ));
      }
    };
  }

  /**
   * Require specific roles for API endpoints
   */
  static requireRoles(roles: string[]) {
    return this.requireAuth({
      requireAuth: true,
      requiredRoles: roles as any
    });
  }

  /**
   * Require specific permissions for API endpoints
   */
  static requirePermissions(permissions: string[]) {
    return this.requireAuth({
      requireAuth: true,
      requiredPermissions: permissions as any
    });
  }

  /**
   * Require MFA for sensitive operations
   */
  static requireMFA() {
    return this.requireAuth({
      requireAuth: true,
      requireMFA: true
    });
  }

  /**
   * Admin-only access middleware
   */
  static requireAdmin() {
    return this.requireRoles(['admin', 'system_admin']);
  }

  /**
   * Medical professional access middleware
   */
  static requireMedicalProfessional() {
    return this.requireRoles(['doctor', 'pharmacist', 'medical_officer']);
  }

  /**
   * Regulatory compliance officer access middleware
   */
  static requireRegulatoryOfficer() {
    return this.requireRoles(['regulatory_officer', 'compliance_officer']);
  }

  /**
   * Sales and marketing access middleware
   */
  static requireSalesAccess() {
    return this.requireRoles(['sales_rep', 'sales_manager', 'marketing_manager']);
  }

  /**
   * Customer service access middleware
   */
  static requireCustomerService() {
    return this.requireRoles(['customer_service', 'support_manager']);
  }

  /**
   * Optional authentication middleware (doesn't fail if no auth provided)
   */
  static optionalAuth() {
    return this.requireAuth({
      requireAuth: false
    });
  }

  /**
   * Extract user information from authenticated request
   */
  static getUserFromRequest(req: PharmaAuthenticatedRequest) {
    if (!req.user) {
      return null;
    }

    return {
      id: req.user.id,
      userId: req.user.userId,
      email: req.user.email,
      fullName: req.user.fullName,
      phoneNumber: req.user.phoneNumber,
      primaryRole: req.user.primaryRole,
      additionalRoles: req.user.additionalRoles,
      companyId: req.user.companyId,
      designation: req.user.designation,
      department: req.user.department,
      permissions: req.user.permissions,
      dgdaCertifications: req.user.dgdaCertifications,
      regulatoryAuthorizations: req.user.regulatoryAuthorizations,
      complianceTrainingStatus: req.user.complianceTrainingStatus,
      isVerified: req.user.isVerified
    };
  }

  /**
   * Validate user has required pharmaceutical permissions
   */
  static validatePharmaPermissions(req: PharmaAuthenticatedRequest, requiredPermissions: string[]): boolean {
    const user = this.getUserFromRequest(req);
    if (!user) {
      return false;
    }

    return requiredPermissions.every(permission =>
      user.permissions.includes(permission as any)
    );
  }

  /**
   * Check if user has DGDA compliance certification
   */
  static hasDGDACompliance(req: PharmaAuthenticatedRequest): boolean {
    const user = this.getUserFromRequest(req);
    if (!user) {
      return false;
    }

    return user.dgdaCertifications.length > 0 &&
           user.complianceTrainingStatus === 'completed';
  }

  /**
   * Middleware for API rate limiting with pharmaceutical context
   */
  static rateLimit(requestsPerMinute: number = 60) {
    return this.requireAuth({
      requireAuth: false, // Allow unauthenticated requests but rate limit them
      rateLimitRequests: requestsPerMinute
    });
  }

  /**
   * Middleware for audit logging of API access
   */
  static auditAccess(resource: string, action: string) {
    return async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction) => {
      const user = this.getUserFromRequest(req);
      const timestamp = new Date();

      // Log access attempt (integrate with audit service)
      console.log(`API Access Audit: ${action} on ${resource} by ${user?.email || 'anonymous'} at ${timestamp}`);

      // Add audit headers to response
      res.setHeader('X-Audit-Timestamp', timestamp.toISOString());
      res.setHeader('X-Audit-Resource', resource);
      res.setHeader('X-Audit-Action', action);

      next();
    };
  }
}

// Export convenience middleware functions
export const requireAuth = PharmaAuthIntegration.requireAuth.bind(PharmaAuthIntegration);
export const requireAdmin = PharmaAuthIntegration.requireAdmin.bind(PharmaAuthIntegration);
export const requireMedicalProfessional = PharmaAuthIntegration.requireMedicalProfessional.bind(PharmaAuthIntegration);
export const requireRegulatoryOfficer = PharmaAuthIntegration.requireRegulatoryOfficer.bind(PharmaAuthIntegration);
export const requireSalesAccess = PharmaAuthIntegration.requireSalesAccess.bind(PharmaAuthIntegration);
export const requireCustomerService = PharmaAuthIntegration.requireCustomerService.bind(PharmaAuthIntegration);
export const optionalAuth = PharmaAuthIntegration.optionalAuth.bind(PharmaAuthIntegration);
export const auditAccess = PharmaAuthIntegration.auditAccess.bind(PharmaAuthIntegration);