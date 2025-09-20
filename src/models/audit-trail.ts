/**
 * Audit Trail Model - T004: Core Entity Models Agent
 * 
 * Comprehensive audit logging framework for pharmaceutical operations
 * with DGDA compliance tracking and regulatory requirement validation.
 * 
 * This model provides complete audit trail capabilities for all pharmaceutical
 * entities with regulatory compliance markers and change tracking.
 */

export enum AuditOperation {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  SUBMIT = 'SUBMIT',
  ARCHIVE = 'ARCHIVE',
  RESTORE = 'RESTORE',
  EXPORT = 'EXPORT'
}

export enum AuditEntityType {
  COMPANY = 'COMPANY',
  USER = 'USER',
  CUSTOMER = 'CUSTOMER',
  PRODUCT = 'PRODUCT',
  DGDA_SUBMISSION = 'DGDA_SUBMISSION',
  TERRITORY = 'TERRITORY',
  DOCUMENT = 'DOCUMENT',
  CAMPAIGN = 'CAMPAIGN',
  SALES_RECORD = 'SALES_RECORD',
  COMPLIANCE_RECORD = 'COMPLIANCE_RECORD'
}

export enum DGDAComplianceLevel {
  COMPLIANT = 'COMPLIANT',
  NON_COMPLIANT = 'NON_COMPLIANT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  EXEMPT = 'EXEMPT'
}

export interface AuditContext {
  /** IP address of the user performing the operation */
  ipAddress?: string;
  /** User agent/browser information */
  userAgent?: string;
  /** Session ID for tracking user sessions */
  sessionId?: string;
  /** Request ID for correlation across services */
  requestId?: string;
  /** Geographic location of the operation */
  location?: {
    country?: string;
    region?: string;
    city?: string;
  };
  /** Additional context metadata */
  metadata?: Record<string, any>;
}

export interface DGDAComplianceMarker {
  /** DGDA compliance status for this operation */
  complianceLevel: DGDAComplianceLevel;
  /** DGDA regulation reference */
  regulationReference?: string;
  /** Compliance validation timestamp */
  validatedAt: Date;
  /** DGDA officer who validated (if applicable) */
  validatedBy?: string;
  /** Compliance notes or remarks */
  complianceNotes?: string;
  /** Required retention period for this audit entry */
  retentionPeriod: string; // e.g., "5_YEARS", "PERMANENT"
}

export interface ChangeDetail {
  /** Field that was changed */
  field: string;
  /** Previous value */
  oldValue: any;
  /** New value */
  newValue: any;
  /** Field type for proper serialization */
  fieldType: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'date';
}

export interface AuditTrailEntry {
  /** Unique identifier for this audit entry */
  id: string;
  
  /** Entity being audited */
  entityType: AuditEntityType;
  /** ID of the entity being audited */
  entityId: string;
  /** Operation performed */
  operation: AuditOperation;
  
  /** User who performed the operation */
  userId: string;
  /** User's role at the time of operation */
  userRole: string;
  /** Company context for the operation */
  companyId: string;
  
  /** Timestamp of the operation */
  timestamp: Date;
  /** Detailed changes made (for UPDATE operations) */
  changes?: ChangeDetail[];
  /** Free-form description of the operation */
  description?: string;
  
  /** DGDA compliance information */
  dgdaCompliance: DGDAComplianceMarker;
  /** Additional audit context */
  context: AuditContext;
  
  /** Whether this is a critical regulatory operation */
  isCritical: boolean;
  /** Success status of the operation */
  success: boolean;
  /** Error message if operation failed */
  errorMessage?: string;
  
  /** Version of the entity after this operation */
  entityVersion: number;
  /** Checksum for data integrity verification */
  dataChecksum?: string;
}

export interface AuditTrailQuery {
  /** Filter by entity type */
  entityType?: AuditEntityType;
  /** Filter by entity ID */
  entityId?: string;
  /** Filter by operation type */
  operation?: AuditOperation;
  /** Filter by user ID */
  userId?: string;
  /** Filter by company ID */
  companyId?: string;
  /** Filter by date range */
  dateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by DGDA compliance level */
  complianceLevel?: DGDAComplianceLevel;
  /** Include only critical operations */
  criticalOnly?: boolean;
  /** Pagination parameters */
  pagination?: {
    page: number;
    limit: number;
  };
  /** Sort options */
  sort?: {
    field: 'timestamp' | 'entityType' | 'operation' | 'userId';
    direction: 'asc' | 'desc';
  };
}

export interface AuditTrailSummary {
  /** Total number of audit entries */
  totalEntries: number;
  /** Number of critical operations */
  criticalEntries: number;
  /** Number of failed operations */
  failedEntries: number;
  /** DGDA compliance breakdown */
  complianceBreakdown: {
    [key in DGDAComplianceLevel]: number;
  };
  /** Operations breakdown */
  operationsBreakdown: {
    [key in AuditOperation]: number;
  };
  /** Date range covered */
  dateRange: {
    earliest: Date;
    latest: Date;
  };
}

/**
 * Utility functions for audit trail management
 */
export class AuditTrailUtils {
  /**
   * Create a new audit trail entry
   */
  static createEntry(params: {
    entityType: AuditEntityType;
    entityId: string;
    operation: AuditOperation;
    userId: string;
    userRole: string;
    companyId: string;
    changes?: ChangeDetail[];
    description?: string;
    context?: Partial<AuditContext>;
    isCritical?: boolean;
    dgdaCompliance?: Partial<DGDAComplianceMarker>;
  }): Omit<AuditTrailEntry, 'id'> {
    const baseEntry: Omit<AuditTrailEntry, 'id'> = {
      entityType: params.entityType,
      entityId: params.entityId,
      operation: params.operation,
      userId: params.userId,
      userRole: params.userRole,
      companyId: params.companyId,
      timestamp: new Date(),
      dgdaCompliance: {
        complianceLevel: DGDAComplianceLevel.COMPLIANT,
        validatedAt: new Date(),
        retentionPeriod: '5_YEARS',
        ...params.dgdaCompliance
      },
      context: {
        requestId: this.generateRequestId(),
        ...params.context
      },
      isCritical: params.isCritical || false,
      success: true,
      entityVersion: 1
    };

    if (params.changes !== undefined) {
      baseEntry.changes = params.changes;
    }
    
    if (params.description !== undefined) {
      baseEntry.description = params.description;
    }

    return baseEntry;
  }

  /**
   * Generate a unique request ID for correlation
   */
  static generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Calculate data checksum for integrity verification
   */
  static calculateChecksum(data: any): string {
    // Simple checksum implementation - in production, use crypto module
    return Buffer.from(JSON.stringify(data)).toString('base64').substr(0, 16);
  }

  /**
   * Validate audit trail entry completeness
   */
  static validateEntry(entry: AuditTrailEntry): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!entry.entityType) errors.push('Entity type is required');
    if (!entry.entityId) errors.push('Entity ID is required');
    if (!entry.operation) errors.push('Operation is required');
    if (!entry.userId) errors.push('User ID is required');
    if (!entry.companyId) errors.push('Company ID is required');
    if (!entry.dgdaCompliance.complianceLevel) errors.push('DGDA compliance level is required');

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Check if audit entry meets DGDA retention requirements
   */
  static checkRetentionCompliance(entry: AuditTrailEntry): {
    isCompliant: boolean;
    retentionExpiryDate?: Date;
    remainingRetentionDays?: number;
  } {
    const retentionPeriods: Record<string, number> = {
      '1_YEAR': 365,
      '3_YEARS': 1095,
      '5_YEARS': 1825,
      '7_YEARS': 2555,
      '10_YEARS': 3650,
      'PERMANENT': -1
    };

    const retentionDays = retentionPeriods[entry.dgdaCompliance.retentionPeriod];
    if (retentionDays === undefined) {
      return { isCompliant: false };
    }

    if (retentionDays === -1) {
      return { isCompliant: true }; // Permanent retention
    }

    const retentionExpiryDate = new Date(entry.timestamp);
    retentionExpiryDate.setDate(retentionExpiryDate.getDate() + retentionDays);

    const now = new Date();
    const remainingRetentionDays = Math.ceil(
      (retentionExpiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      isCompliant: remainingRetentionDays > 0,
      retentionExpiryDate,
      remainingRetentionDays: Math.max(0, remainingRetentionDays)
    };
  }
}

/**
 * Base interface for entities that require audit trail support
 */
export interface AuditableEntity {
  /** Array of audit trail entries for this entity */
  auditTrail: AuditTrailEntry[];
  /** Current version of the entity */
  version: number;
  /** Entity creation timestamp */
  createdAt: Date;
  /** Entity last update timestamp */
  updatedAt: Date;
  /** User who created this entity */
  createdBy: string;
  /** User who last updated this entity */
  updatedBy: string;
}

export default {
  AuditOperation,
  AuditEntityType,
  DGDAComplianceLevel,
  AuditTrailUtils
};