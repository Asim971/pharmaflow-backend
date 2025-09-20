/**
 * T009 REST API Endpoints Agent - Pharmaceutical Error Handling Framework
 * Comprehensive error handling for pharmaceutical CRM APIs with DGDA compliance
 */

import { Request, Response, NextFunction } from 'express';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { Pool } from 'pg';

export enum PharmaErrorCode {
  // Authentication & Authorization Errors
  AUTH_INVALID_CREDENTIALS = 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED = 'AUTH_TOKEN_EXPIRED',
  AUTH_INSUFFICIENT_PERMISSIONS = 'AUTH_INSUFFICIENT_PERMISSIONS',
  AUTH_MFA_REQUIRED = 'AUTH_MFA_REQUIRED',

  // Validation Errors
  VALIDATION_REQUIRED_FIELD = 'VALIDATION_REQUIRED_FIELD',
  VALIDATION_REQUIRED_FIELD_MISSING = 'VALIDATION_REQUIRED_FIELD_MISSING',
  VALIDATION_INVALID_FORMAT = 'VALIDATION_INVALID_FORMAT',
  VALIDATION_DATA_TYPE_MISMATCH = 'VALIDATION_DATA_TYPE_MISMATCH',
  VALIDATION_BUSINESS_RULE_VIOLATION = 'VALIDATION_BUSINESS_RULE_VIOLATION',

  // DGDA Compliance Errors
  DGDA_COMPLIANCE_VIOLATION = 'DGDA_COMPLIANCE_VIOLATION',
  DGDA_REGISTRATION_INVALID = 'DGDA_REGISTRATION_INVALID',
  DGDA_SUBMISSION_FAILED = 'DGDA_SUBMISSION_FAILED',
  DGDA_VALIDATION_FAILED = 'DGDA_VALIDATION_FAILED',

  // Business Logic Errors
  BUSINESS_DUPLICATE_ENTITY = 'BUSINESS_DUPLICATE_ENTITY',
  BUSINESS_ENTITY_NOT_FOUND = 'BUSINESS_ENTITY_NOT_FOUND',
  CUSTOMER_HIERARCHY_VIOLATION = 'CUSTOMER_HIERARCHY_VIOLATION',
  TERRITORY_CONFLICT = 'TERRITORY_CONFLICT',
  PHARMACEUTICAL_DATA_INTEGRITY = 'PHARMACEUTICAL_DATA_INTEGRITY',
  REGULATORY_CONSTRAINT_VIOLATION = 'REGULATORY_CONSTRAINT_VIOLATION',

  // System Errors
  DATABASE_CONNECTION_ERROR = 'DATABASE_CONNECTION_ERROR',
  EXTERNAL_SERVICE_UNAVAILABLE = 'EXTERNAL_SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',

  // Generic Errors
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RESOURCE_CONFLICT = 'RESOURCE_CONFLICT',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR'
}

export interface PharmaErrorDetails {
  code: PharmaErrorCode;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
  requestId?: string;
  userId?: string;
  complianceImpact?: 'low' | 'medium' | 'high' | 'critical';
  suggestedActions?: string[];
}

export class PharmaError extends Error {
  public readonly code: PharmaErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, any>;
  public readonly complianceImpact: 'low' | 'medium' | 'high' | 'critical';
  public readonly suggestedActions: string[];
  public readonly timestamp: Date;
  public readonly isOperational: boolean;

  constructor(
    code: PharmaErrorCode,
    message: string,
    statusCode: number = 500,
    details?: Record<string, any>,
    complianceImpact: 'low' | 'medium' | 'high' | 'critical' = 'low',
    suggestedActions: string[] = [],
    isOperational: boolean = true
  ) {
    super(message);
    this.name = 'PharmaError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details || {};
    this.complianceImpact = complianceImpact;
    this.suggestedActions = suggestedActions;
    this.timestamp = new Date();
    this.isOperational = isOperational;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, PharmaError);
  }

  /**
   * Convert error to JSON format for API responses
   */
  toJSON(): PharmaErrorDetails {
    const result: PharmaErrorDetails = {
      code: this.code,
      message: this.message,
      timestamp: this.timestamp,
      complianceImpact: this.complianceImpact,
      suggestedActions: this.suggestedActions
    };

    if (this.details && Object.keys(this.details).length > 0) {
      result.details = this.details;
    }

    return result;
  }
}

export class PharmaErrorHandler {
  private auditService: AuditTrailService;

  constructor() {
    const dbPool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pharmaflow'
    });
    const encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'default-key-change-in-production';

    this.auditService = new AuditTrailService(dbPool, encryptionKey);
  }

  /**
   * Main error handling middleware
   */
  public handleError() {
    return async (error: Error, req: Request, res: Response, _next: NextFunction): Promise<void> => {
      let pharmaError: PharmaError;

      // Convert unknown errors to PharmaError
      if (error instanceof PharmaError) {
        pharmaError = error;
      } else {
        pharmaError = this.convertToPharmaError(error);
      }

      // Log error with audit trail
      await this.logError(pharmaError, req);

      // Send appropriate response
      this.sendErrorResponse(pharmaError, res);
    };
  }

  /**
   * Convert various error types to PharmaError
   */
  private convertToPharmaError(error: Error): PharmaError {
    // Handle DGDA compliance errors
    if (error.message.includes('DGDA Compliance Score Below Minimum Threshold')) {
      const statusCode = (error as any).statusCode || 400;
      const dgdaValidation = (error as any).dgdaValidation;
      
      return new PharmaError(
        PharmaErrorCode.DGDA_VALIDATION_FAILED,
        'DGDA compliance validation failed',
        statusCode,
        { 
          originalError: error.message,
          violations: dgdaValidation?.violations || [],
          complianceScore: dgdaValidation?.complianceScore || 0
        },
        'critical',
        ['Review DGDA compliance requirements', 'Ensure all required fields are provided', 'Contact regulatory team']
      );
    }

    // Handle errors with custom statusCode
    if ((error as any).statusCode && typeof (error as any).statusCode === 'number') {
      const statusCode = (error as any).statusCode;
      let errorCode = PharmaErrorCode.INTERNAL_SERVER_ERROR;
      let complianceImpact: 'low' | 'medium' | 'high' | 'critical' = 'medium';

      // Map status codes to appropriate error codes
      if (statusCode === 400) {
        errorCode = PharmaErrorCode.VALIDATION_INVALID_FORMAT;
      } else if (statusCode === 401) {
        errorCode = PharmaErrorCode.AUTH_INSUFFICIENT_PERMISSIONS;
        complianceImpact = 'high';
      } else if (statusCode === 403) {
        errorCode = PharmaErrorCode.AUTH_INSUFFICIENT_PERMISSIONS;
        complianceImpact = 'high';
      } else if (statusCode === 404) {
        errorCode = PharmaErrorCode.RESOURCE_NOT_FOUND;
        complianceImpact = 'low';
      } else if (statusCode === 409) {
        errorCode = PharmaErrorCode.RESOURCE_CONFLICT;
        complianceImpact = 'low';
      }

      return new PharmaError(
        errorCode,
        error.message,
        statusCode,
        { originalError: error.message },
        complianceImpact,
        ['Review error details', 'Ensure request is properly formatted']
      );
    }

    // Handle specific error types
    if (error.name === 'ValidationError') {
      return new PharmaError(
        PharmaErrorCode.VALIDATION_INVALID_FORMAT,
        'Data validation failed',
        400,
        { originalError: error.message },
        'medium',
        ['Review input data format', 'Check required fields']
      );
    }

    if (error.name === 'UnauthorizedError') {
      return new PharmaError(
        PharmaErrorCode.AUTH_INSUFFICIENT_PERMISSIONS,
        'Authentication required',
        401,
        { originalError: error.message },
        'high',
        ['Provide valid authentication credentials']
      );
    }

    if (error.message.includes('duplicate key value')) {
      return new PharmaError(
        PharmaErrorCode.RESOURCE_CONFLICT,
        'Resource already exists',
        409,
        { originalError: error.message },
        'low',
        ['Use different identifier', 'Check existing resources']
      );
    }

    if (error.message.includes('violates foreign key constraint')) {
      return new PharmaError(
        PharmaErrorCode.PHARMACEUTICAL_DATA_INTEGRITY,
        'Data integrity violation',
        400,
        { originalError: error.message },
        'high',
        ['Ensure referenced resources exist', 'Check data relationships']
      );
    }

    // Default to internal server error
    return new PharmaError(
      PharmaErrorCode.INTERNAL_SERVER_ERROR,
      'An unexpected error occurred',
      500,
      { originalError: error.message },
      'high',
      ['Contact system administrator', 'Retry operation later']
    );
  }

  /**
   * Log error to audit trail
   */
  private async logError(error: PharmaError, req: Request): Promise<void> {
    try {
      await this.auditService.logAuditEvent({
        userId: (req as any).user?.id || 'anonymous',
        action: 'ERROR_OCCURRED',
        resource: req.path,
        resourceId: error.code,
        oldValues: {},
        newValues: {
          errorCode: error.code,
          errorMessage: error.message,
          statusCode: error.statusCode,
          complianceImpact: error.complianceImpact
        },
        metadata: {
          method: req.method,
          userAgent: req.get('User-Agent') || '',
          ipAddress: req.ip || '',
          timestamp: error.timestamp,
          stackTrace: error.stack
        },
        ipAddress: req.ip || '',
        userAgent: req.get('User-Agent') || ''
      });
    } catch (auditError) {
      console.error('Failed to log error to audit trail:', auditError);
    }
  }

  /**
   * Send appropriate error response
   */
  private sendErrorResponse(error: PharmaError, res: Response): void {
    const isDevelopment = process.env.NODE_ENV === 'development';

    const response = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: isDevelopment ? error.details : undefined,
        timestamp: error.timestamp,
        complianceImpact: error.complianceImpact,
        suggestedActions: error.suggestedActions
      }
    };

    // Add additional headers for compliance tracking
    res.setHeader('X-Compliance-Impact', error.complianceImpact);
    res.setHeader('X-Error-Code', error.code);
    res.setHeader('X-Request-ID', this.generateRequestId());

    res.status(error.statusCode).json(response);
  }

  /**
   * Generate unique request ID for error tracking
   */
  private generateRequestId(): string {
    return `pharma-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Handle 404 errors
   */
  public handle404() {
    return (req: Request, _res: Response, next: NextFunction): void => {
      const error = new PharmaError(
        PharmaErrorCode.RESOURCE_NOT_FOUND,
        `Route ${req.method} ${req.path} not found`,
        404,
        { method: req.method, path: req.path },
        'low',
        ['Check API documentation', 'Verify endpoint URL']
      );
      next(error);
    };
  }

  /**
   * Handle unhandled promise rejections
   */
  public handleUnhandledRejection() {
    process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);

      const error = new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Unhandled promise rejection',
        500,
        { reason: reason?.toString() },
        'critical',
        ['System restart may be required', 'Contact system administrator immediately']
      );

      // In production, you might want to send alerts or restart the service
      console.error('Critical Error:', error.toJSON());
    });
  }

  /**
   * Handle uncaught exceptions
   */
  public handleUncaughtException() {
    process.on('uncaughtException', (error: Error) => {
      console.error('Uncaught Exception:', error);

      const pharmaError = new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Uncaught exception occurred',
        500,
        { originalError: error.message },
        'critical',
        ['System restart required', 'Immediate investigation needed']
      );

      // Log critical error
      console.error('Critical System Error:', pharmaError.toJSON());

      // Graceful shutdown
      process.exit(1);
    });
  }
}

// Convenience error creation functions
export const createAuthError = (message: string, details?: Record<string, any>) =>
  new PharmaError(
    PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
    message,
    401,
    details,
    'high',
    ['Verify credentials', 'Check authentication method']
  );

export const createValidationError = (message: string, details?: Record<string, any>) =>
  new PharmaError(
    PharmaErrorCode.VALIDATION_INVALID_FORMAT,
    message,
    400,
    details,
    'medium',
    ['Review input data', 'Check validation rules']
  );

export const createDGDAError = (message: string, details?: Record<string, any>) =>
  new PharmaError(
    PharmaErrorCode.DGDA_COMPLIANCE_VIOLATION,
    message,
    403,
    details,
    'critical',
    ['Review DGDA requirements', 'Contact compliance officer']
  );

export const createNotFoundError = (resource: string, id?: string) =>
  new PharmaError(
    PharmaErrorCode.RESOURCE_NOT_FOUND,
    `${resource} not found${id ? ` with ID: ${id}` : ''}`,
    404,
    { resource, id },
    'low',
    ['Verify resource identifier', 'Check resource exists']
  );

// Export singleton instance
export const pharmaErrorHandler = new PharmaErrorHandler();