/**
 * T009 REST API Endpoints Agent - DGDA Validation Middleware
 * Pharmaceutical CRM DGDA Compliance Validation Framework
 */

import { Request, Response, NextFunction } from 'express';
import { DGDA_CONFIG } from '../config/dgda';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { Pool } from 'pg';

export interface DGDAValidationRequest extends Request {
  dgdaValidation?: {
    isValid: boolean;
    complianceScore: number;
    violations: string[];
    warnings: string[];
    validatedAt: Date;
    validatedBy: string;
  };
  regulatoryData?: {
    requiresDGDAValidation: boolean;
    sensitiveFields: string[];
    complianceLevel: 'basic' | 'intermediate' | 'advanced';
  };
}

export interface DGDAValidationOptions {
  requireDGDAValidation?: boolean;
  complianceLevel?: 'basic' | 'intermediate' | 'advanced';
  sensitiveFields?: string[];
  auditRequired?: boolean;
}

export class DGDAMiddleware {
  private auditService: AuditTrailService;

  constructor() {
    // Initialize with default values - will be properly configured in production
    const dbPool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pharmaflow'
    });
    const encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'default-key-change-in-production';

    this.auditService = new AuditTrailService(dbPool, encryptionKey);
  }

  /**
   * Main DGDA validation middleware
   */
  public validateDGDACompliance(options: DGDAValidationOptions = {}) {
    return async (req: DGDAValidationRequest, _res: Response, next: NextFunction): Promise<void> => {
      try {
        
        const {
          requireDGDAValidation = false,
          complianceLevel = 'basic',
          sensitiveFields = [],
          auditRequired = true
        } = options;
        

        // Initialize validation context
        req.dgdaValidation = {
          isValid: true,
          complianceScore: 100,
          violations: [],
          warnings: [],
          validatedAt: new Date(),
          validatedBy: 'T009-API-Middleware'
        };

        // Check if DGDA validation is required for this endpoint
        if (requireDGDAValidation) {
          req.regulatoryData = {
            requiresDGDAValidation: true,
            sensitiveFields: [...DGDA_CONFIG.validation.sensitiveFields, ...sensitiveFields],
            complianceLevel
          };

          // Perform basic DGDA compliance validation
          const validationResult = await this.performBasicDGDAValidation(req);

          // Update validation context
          req.dgdaValidation = {
            ...req.dgdaValidation,
            isValid: validationResult.isValid,
            complianceScore: validationResult.complianceScore,
            violations: validationResult.violations,
            warnings: validationResult.warnings
          };

          // Check minimum compliance score
          if (validationResult.complianceScore < DGDA_CONFIG.compliance.minimumScore) {
            
            const error = new Error('DGDA Compliance Score Below Minimum Threshold');
            (error as any).statusCode = 400; // Bad Request for validation failures
            (error as any).dgdaValidation = validationResult;
            return next(error);
          }
          

          // Log validation results if audit is required
          if (auditRequired) {
            await this.auditService.logAuditEvent({
              userId: (req as any).user?.id || 'system',
              action: 'DGDA_VALIDATION',
              resource: req.path,
              resourceId: req.path,
              oldValues: {},
              newValues: {
                complianceScore: validationResult.complianceScore,
                violations: validationResult.violations,
                warnings: validationResult.warnings
              },
              metadata: {
                complianceLevel,
                validatedAt: new Date(),
                method: req.method
              },
              ipAddress: req.ip || '',
              userAgent: req.get('User-Agent') || ''
            });
          }
        }

        next();
      } catch (error) {
        console.error('DGDA Validation Middleware Error:', error);
        next(error);
      }
    };
  }

  /**
   * Perform basic DGDA validation
   */
  private async performBasicDGDAValidation(req: DGDAValidationRequest): Promise<{
    isValid: boolean;
    complianceScore: number;
    violations: string[];
    warnings: string[];
  }> {
    const violations: string[] = [];
    const warnings: string[] = [];
    let complianceScore = 100;

    try {
      // Validate request data structure
      if (req.body && typeof req.body === 'object') {
        const body = req.body as Record<string, any>;

        // Check for sensitive fields that require special handling
        for (const field of DGDA_CONFIG.validation.sensitiveFields) {
          if (body[field] && !this.isEncrypted(body[field])) {
            violations.push(`Sensitive field '${field}' must be encrypted`);
            complianceScore -= 10;
          }
        }

        // Customer-specific DGDA validation (for /customers endpoints)
        
        if (req.path.includes('/customers') || req.originalUrl?.includes('/customers') || req.url?.includes('/customers')) {
          
          complianceScore = await this.validateCustomerDGDACompliance(body, violations, warnings, complianceScore);
          
        }

        // Validate pharmaceutical data formats (for product endpoints)
        if (body.drugCode && !DGDA_CONFIG.standards.drugRegistrationFormat.test(body.drugCode)) {
          violations.push('Invalid drug code format');
          complianceScore -= 5;
        }

        if (body.registrationNumber && !DGDA_CONFIG.standards.drugRegistrationFormat.test(body.registrationNumber)) {
          violations.push('Invalid registration number format');
          complianceScore -= 5;
        }

        if (body.batchNumber && !DGDA_CONFIG.standards.batchNumberFormat.test(body.batchNumber)) {
          violations.push('Invalid batch number format');
          complianceScore -= 5;
        }

        // Validate expiry dates are not in the past
        if (body.expiryDate) {
          const expiryDate = new Date(body.expiryDate);
          const now = new Date();
          if (expiryDate <= now) {
            violations.push('Expiry date cannot be in the past');
            complianceScore -= 8;
          }
        }
      }

      // Ensure compliance score doesn't go below 0
      complianceScore = Math.max(0, complianceScore);

      return {
        isValid: violations.length === 0,
        complianceScore,
        violations,
        warnings
      };
    } catch (error) {
      console.error('DGDA Validation Error:', error);
      violations.push('DGDA validation system error');
      return {
        isValid: false,
        complianceScore: 0,
        violations,
        warnings
      };
    }
  }

  /**
   * Validate customer-specific DGDA compliance requirements
   */
  private async validateCustomerDGDACompliance(
    body: Record<string, any>, 
    violations: string[], 
    warnings: string[], 
    complianceScore: number
  ): Promise<number> {
    let adjustedScore = complianceScore;
    

    // Check required fields for pharmaceutical customers
    if (!body.legalName || typeof body.legalName !== 'string' || body.legalName.trim().length === 0) {
      violations.push('Legal name is required for DGDA compliance');
      adjustedScore -= 15;
      
    }

    if (!body.customerType) {
      violations.push('Customer type is required for DGDA regulatory classification');
      adjustedScore -= 10;
      
    }

    if (!body.businessCategory) {
      violations.push('Business category is required for DGDA licensing verification');
      adjustedScore -= 10;
      
    }

    // For pharmaceutical businesses, require proper contact information
    if (body.customerType && ['INDEPENDENT_PHARMACY', 'CHAIN_PHARMACY', 'HOSPITAL_PHARMACY', 'DISTRIBUTOR'].includes(body.customerType)) {
      if (!body.primaryContact) {
        violations.push('Primary contact information is required for pharmaceutical businesses');
        adjustedScore -= 15;
      } else {
        const contact = body.primaryContact;
        
        if (!contact.name || !contact.phone || !contact.email) {
          violations.push('Complete contact information (name, phone, email) is required for DGDA compliance');
          adjustedScore -= 10;
        }

        // Validate Bangladesh phone number format
        if (contact.phone && !contact.phone.match(/^\+880\d{10}$/)) {
          violations.push('Phone number must be in valid Bangladesh format (+880XXXXXXXXXX)');
          adjustedScore -= 5;
        }

        // Validate email format
        if (contact.email && !contact.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
          violations.push('Valid email address is required for regulatory communications');
          adjustedScore -= 5;
        }
      }

      // Require proper business address for pharmaceutical operations
      if (!body.primaryAddress) {
        violations.push('Business address is required for pharmaceutical licensing');
        adjustedScore -= 15;
      } else {
        const address = body.primaryAddress;
        
        if (!address.city || !address.district || !address.division) {
          violations.push('Complete address (city, district, division) is required for DGDA compliance');
          adjustedScore -= 10;
        }

        if (!address.postalCode || !address.postalCode.match(/^\d{4}$/)) {
          violations.push('Valid 4-digit postal code is required');
          adjustedScore -= 5;
        }
      }
    }

    // Check for licensing information (this would be enhanced with actual DGDA database integration)
    if (body.customerType === 'DISTRIBUTOR' && !body.distributorLicense) {
      warnings.push('Distributor license information should be verified with DGDA database');
    }

    return Math.max(0, adjustedScore);
  }

  /**
   * Check if data is properly encrypted
   */
  private isEncrypted(data: any): boolean {
    // Basic check for encrypted data (this would be more sophisticated in production)
    if (typeof data === 'string') {
      // Check for common encryption patterns
      return data.startsWith('ENC:') || data.length > 100; // Simple heuristic
    }
    return false;
  }

  /**
   * Get validation summary for response headers
   */
  public getValidationSummary(req: DGDAValidationRequest): Record<string, any> {
    if (!req.dgdaValidation) {
      return { status: 'not_validated' };
    }

    return {
      status: req.dgdaValidation.isValid ? 'compliant' : 'non_compliant',
      complianceScore: req.dgdaValidation.complianceScore,
      violationsCount: req.dgdaValidation.violations.length,
      warningsCount: req.dgdaValidation.warnings.length,
      validatedAt: req.dgdaValidation.validatedAt,
      validatedBy: req.dgdaValidation.validatedBy
    };
  }
}

// Export singleton instance
export const dgdaMiddleware = new DGDAMiddleware();

// Export convenience functions
export const validateDGDACompliance = (options?: DGDAValidationOptions) =>
  dgdaMiddleware.validateDGDACompliance(options);

export const getDGDAValidationSummary = (req: DGDAValidationRequest) =>
  dgdaMiddleware.getValidationSummary(req);