/**
 * T009 REST API Endpoints Agent - DGDA Compliance Validation Service
 * Pharmaceutical CRM DGDA Compliance Validation
 *
 * Provides comprehensive DGDA compliance validation for user management operations
 * ensuring all pharmaceutical user activities meet Bangladesh regulatory requirements.
 */

import { Pool } from 'pg';
import { UserRole } from '../../models/user';
import { AuditTrailService } from '../audit/audit-trail.service';

export interface DGDAComplianceStatus {
  isCompliant: boolean;
  complianceLevel: 'FULL' | 'PARTIAL' | 'NON_COMPLIANT';
  certificationStatus: 'VERIFIED' | 'PENDING' | 'EXPIRED' | 'REJECTED';
  lastVerificationDate?: Date;
  expiryDate?: Date;
  verifiedBy?: string;
  dgdaOfficerId?: string;
  complianceIssues: string[];
  recommendations: string[];
}

export interface DGDAValidationRequest {
  userId: string;
  operation: 'CREATE_USER' | 'UPDATE_USER' | 'DELETE_USER' | 'ROLE_CHANGE';
  userRole: UserRole;
  companyId: string;
  requestedBy: string;
  dgdaCertifications?: DGDACertification[];
}

export interface DGDACertification {
  certificationType: 'DRUG_MANUFACTURING' | 'DRUG_IMPORT' | 'DRUG_DISTRIBUTION' | 'REGULATORY_OFFICER';
  certificateNumber: string;
  issueDate: Date;
  expiryDate: Date;
  issuingAuthority: string;
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'REVOKED';
  verificationDocument?: string;
}

export interface DGDAValidationResult {
  isValid: boolean;
  complianceStatus: DGDAComplianceStatus;
  validationErrors: string[];
  requiredActions: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export class DGDAComplianceValidationService {
  private pool: Pool;
  private auditService: AuditTrailService;

  constructor(pool: Pool, auditService: AuditTrailService) {
    this.pool = pool;
    this.auditService = auditService;
  }

  /**
   * Validate DGDA compliance for user management operation
   */
  async validateUserOperation(request: DGDAValidationRequest): Promise<DGDAValidationResult> {
    try {
      // Log compliance validation attempt
      await this.auditService.logAuditEvent({
        userId: request.requestedBy,
        action: 'DGDA_COMPLIANCE_VALIDATION',
        resource: 'USER_MANAGEMENT',
        resourceId: request.userId,
        ipAddress: 'system',
        userAgent: 'compliance-service',
        metadata: {
          operation: request.operation,
          targetUserRole: request.userRole,
          companyId: request.companyId
        }
      });

      // Get current user compliance status
      const complianceStatus = await this.getUserComplianceStatus(request.userId);
      
      // Validate based on operation type
      const validationResult = await this.validateByOperation(request, complianceStatus);

      // Check role-specific compliance requirements
      const roleValidation = await this.validateRoleCompliance(request.userRole, complianceStatus);

      // Combine validation results
      const finalResult: DGDAValidationResult = {
        isValid: validationResult.isValid && roleValidation.isValid,
        complianceStatus,
        validationErrors: [...validationResult.errors, ...roleValidation.errors],
        requiredActions: [...validationResult.actions, ...roleValidation.actions],
        riskLevel: this.calculateRiskLevel(complianceStatus, request.operation)
      };

      // Log validation result
      await this.auditService.logAuditEvent({
        userId: request.requestedBy,
        action: 'DGDA_COMPLIANCE_VALIDATION_RESULT',
        resource: 'USER_MANAGEMENT',
        resourceId: request.userId,
        ipAddress: 'system',
        userAgent: 'compliance-service',
        metadata: {
          isValid: finalResult.isValid,
          riskLevel: finalResult.riskLevel,
          complianceLevel: finalResult.complianceStatus.complianceLevel
        }
      });

      return finalResult;

    } catch (error) {
      // Log validation error
      await this.auditService.logAuditEvent({
        userId: request.requestedBy,
        action: 'DGDA_COMPLIANCE_VALIDATION_ERROR',
        resource: 'USER_MANAGEMENT',
        resourceId: request.userId,
        ipAddress: 'system',
        userAgent: 'compliance-service',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          operation: request.operation
        }
      });

      throw new Error(`DGDA compliance validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get user's current DGDA compliance status
   */
  async getUserComplianceStatus(userId: string): Promise<DGDAComplianceStatus> {
    const client = await this.pool.connect();
    
    try {
      // Get user's DGDA verification status
      const userQuery = `
        SELECT 
          security->'dgdaVerification'->>'verified' as dgda_verified,
          security->'dgdaVerification'->>'verificationDate' as verification_date,
          security->'dgdaVerification'->>'verifiedBy' as verified_by,
          security->'dgdaVerification'->>'dgdaOfficerId' as dgda_officer_id
        FROM pharmaceutical_users 
        WHERE id = $1
      `;
      
      const userResult = await client.query(userQuery, [userId]);
      
      if (userResult.rows.length === 0) {
        return {
          isCompliant: false,
          complianceLevel: 'NON_COMPLIANT',
          certificationStatus: 'PENDING',
          complianceIssues: ['User not found'],
          recommendations: ['Verify user exists and has valid profile']
        };
      }

      const userData = userResult.rows[0];
      const isDGDAVerified = userData.dgda_verified === 'true';
      const verificationDate = userData.verification_date ? new Date(userData.verification_date) : undefined;

      // Get DGDA certifications
      const certQuery = `
        SELECT * FROM dgda_certifications 
        WHERE user_id = $1 AND status = 'ACTIVE'
        ORDER BY expiry_date DESC
      `;
      
      const certResult = await client.query(certQuery, [userId]);
      const activeCertifications = certResult.rows;

      // Determine compliance status
      const now = new Date();
      const hasValidCertifications = activeCertifications.some(cert => 
        new Date(cert.expiry_date) > now
      );

      const complianceIssues: string[] = [];
      const recommendations: string[] = [];

      if (!isDGDAVerified) {
        complianceIssues.push('DGDA verification not completed');
        recommendations.push('Complete DGDA officer verification process');
      }

      if (!hasValidCertifications) {
        complianceIssues.push('No valid DGDA certifications found');
        recommendations.push('Obtain required DGDA certifications for user role');
      }

      // Check certification expiry warnings
      const expiringCertifications = activeCertifications.filter(cert => {
        const expiryDate = new Date(cert.expiry_date);
        const warningDate = new Date();
        warningDate.setDate(warningDate.getDate() + 30); // 30 days warning
        return expiryDate <= warningDate;
      });

      if (expiringCertifications.length > 0) {
        complianceIssues.push(`${expiringCertifications.length} certification(s) expiring within 30 days`);
        recommendations.push('Renew expiring DGDA certifications before expiry');
      }

      const complianceLevel: 'FULL' | 'PARTIAL' | 'NON_COMPLIANT' = 
        isDGDAVerified && hasValidCertifications ? 'FULL' :
        isDGDAVerified || hasValidCertifications ? 'PARTIAL' : 
        'NON_COMPLIANT';

      const certificationStatus: 'VERIFIED' | 'PENDING' | 'EXPIRED' | 'REJECTED' =
        isDGDAVerified && hasValidCertifications ? 'VERIFIED' :
        isDGDAVerified ? 'PENDING' :
        'PENDING';

      return {
        isCompliant: complianceLevel === 'FULL',
        complianceLevel,
        certificationStatus,
        ...(verificationDate && { lastVerificationDate: verificationDate }),
        ...(userData.verified_by && { verifiedBy: userData.verified_by }),
        ...(userData.dgda_officer_id && { dgdaOfficerId: userData.dgda_officer_id }),
        complianceIssues,
        recommendations
      };

    } finally {
      client.release();
    }
  }

  /**
   * Validate operation-specific compliance requirements
   */
  private async validateByOperation(
    request: DGDAValidationRequest, 
    complianceStatus: DGDAComplianceStatus
  ): Promise<{ isValid: boolean; errors: string[]; actions: string[] }> {
    const errors: string[] = [];
    const actions: string[] = [];

    switch (request.operation) {
      case 'CREATE_USER':
        if (complianceStatus.complianceLevel === 'NON_COMPLIANT') {
          errors.push('Cannot create user without DGDA compliance verification');
          actions.push('Complete DGDA compliance verification before creating user');
        }
        break;

      case 'DELETE_USER':
        if (!complianceStatus.isCompliant) {
          errors.push('User deletion requires full DGDA compliance verification');
          actions.push('Ensure full DGDA compliance before deleting user');
        }
        break;

      case 'ROLE_CHANGE':
        if (this.isHighPrivilegeRole(request.userRole) && !complianceStatus.isCompliant) {
          errors.push('High privilege role assignment requires full DGDA compliance');
          actions.push('Complete full DGDA compliance verification for high privilege roles');
        }
        break;

      case 'UPDATE_USER':
        // Less strict for updates, but warn about compliance issues
        if (complianceStatus.complianceLevel === 'NON_COMPLIANT') {
          actions.push('Consider completing DGDA compliance verification');
        }
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
      actions
    };
  }

  /**
   * Validate role-specific compliance requirements
   */
  private async validateRoleCompliance(
    userRole: UserRole,
    complianceStatus: DGDAComplianceStatus
  ): Promise<{ isValid: boolean; errors: string[]; actions: string[] }> {
    const errors: string[] = [];
    const actions: string[] = [];

    // Define roles that require strict DGDA compliance
    const strictComplianceRoles = [
      UserRole.REGULATORY_AFFAIRS_HEAD,
      UserRole.REGULATORY_OFFICER,
      UserRole.COMPLIANCE_MANAGER,
      UserRole.COMPLIANCE_OFFICER,
      UserRole.COMPANY_ADMIN
    ];

    if (strictComplianceRoles.includes(userRole)) {
      if (!complianceStatus.isCompliant) {
        errors.push(`Role ${userRole} requires full DGDA compliance verification`);
        actions.push('Complete all required DGDA certifications and verification');
      }

      if (complianceStatus.certificationStatus !== 'VERIFIED') {
        errors.push(`Role ${userRole} requires verified DGDA certification status`);
        actions.push('Obtain DGDA officer verification for certification documents');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      actions
    };
  }

  /**
   * Calculate risk level based on compliance status and operation
   */
  private calculateRiskLevel(
    complianceStatus: DGDAComplianceStatus, 
    operation: string
  ): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (complianceStatus.complianceLevel === 'NON_COMPLIANT') {
      return operation === 'DELETE_USER' || operation === 'ROLE_CHANGE' ? 'CRITICAL' : 'HIGH';
    }

    if (complianceStatus.complianceLevel === 'PARTIAL') {
      return operation === 'CREATE_USER' || operation === 'ROLE_CHANGE' ? 'HIGH' : 'MEDIUM';
    }

    if (complianceStatus.complianceIssues.length > 0) {
      return 'MEDIUM';
    }

    return 'LOW';
  }

  /**
   * Check if role is considered high privilege
   */
  private isHighPrivilegeRole(role: UserRole): boolean {
    const highPrivilegeRoles = [
      UserRole.COMPANY_ADMIN,
      UserRole.SYSTEM_ADMIN,
      UserRole.REGULATORY_AFFAIRS_HEAD,
      UserRole.SALES_DIRECTOR
    ];

    return highPrivilegeRoles.includes(role);
  }

  /**
   * Generate DGDA compliance report for user
   */
  async generateComplianceReport(userId: string): Promise<{
    userId: string;
    reportDate: Date;
    complianceStatus: DGDAComplianceStatus;
    certifications: DGDACertification[];
    recommendedActions: string[];
  }> {
    const complianceStatus = await this.getUserComplianceStatus(userId);
    
    // Get detailed certifications
    const client = await this.pool.connect();
    try {
      const certQuery = `
        SELECT 
          certificate_type as "certificationType",
          certificate_number as "certificateNumber",
          issue_date as "issueDate",
          expiry_date as "expiryDate",
          issuing_authority as "issuingAuthority",
          status,
          verification_document as "verificationDocument"
        FROM dgda_certifications 
        WHERE user_id = $1 
        ORDER BY issue_date DESC
      `;
      
      const certResult = await client.query(certQuery, [userId]);
      const certifications = certResult.rows.map(row => ({
        ...row,
        issueDate: new Date(row.issueDate),
        expiryDate: new Date(row.expiryDate)
      }));

      return {
        userId,
        reportDate: new Date(),
        complianceStatus,
        certifications,
        recommendedActions: complianceStatus.recommendations
      };

    } finally {
      client.release();
    }
  }
}

export default DGDAComplianceValidationService;