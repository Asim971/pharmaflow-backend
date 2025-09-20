/**
 * Document Model - T004: Core Entity Models Agent
 * 
 * Pharmaceutical document management system with regulatory compliance,
 * version control, approval workflows, and secure storage capabilities.
 * 
 * This model represents document lifecycle management in Bangladesh
 * pharmaceutical operations with complete regulatory oversight and
 * integration with DGDA submission processes.
 */

import { AuditableEntity } from './audit-trail';

export enum DocumentType {
  // Regulatory Documents
  DGDA_SUBMISSION = 'DGDA_SUBMISSION',
  DRUG_REGISTRATION = 'DRUG_REGISTRATION',
  MANUFACTURING_LICENSE = 'MANUFACTURING_LICENSE',
  IMPORT_PERMIT = 'IMPORT_PERMIT',
  EXPORT_PERMIT = 'EXPORT_PERMIT',
  CLINICAL_TRIAL_APPROVAL = 'CLINICAL_TRIAL_APPROVAL',
  PHARMACOVIGILANCE_REPORT = 'PHARMACOVIGILANCE_REPORT',
  
  // Quality Documents
  CERTIFICATE_OF_ANALYSIS = 'CERTIFICATE_OF_ANALYSIS',
  BATCH_RECORD = 'BATCH_RECORD',
  STABILITY_STUDY = 'STABILITY_STUDY',
  VALIDATION_PROTOCOL = 'VALIDATION_PROTOCOL',
  VALIDATION_REPORT = 'VALIDATION_REPORT',
  SOP = 'SOP',
  QUALITY_MANUAL = 'QUALITY_MANUAL',
  
  // Product Information
  PRODUCT_MONOGRAPH = 'PRODUCT_MONOGRAPH',
  LABELING = 'LABELING',
  PACKAGE_INSERT = 'PACKAGE_INSERT',
  PROMOTIONAL_MATERIAL = 'PROMOTIONAL_MATERIAL',
  PRODUCT_SPECIFICATION = 'PRODUCT_SPECIFICATION',
  
  // Business Documents
  CONTRACT = 'CONTRACT',
  AGREEMENT = 'AGREEMENT',
  PURCHASE_ORDER = 'PURCHASE_ORDER',
  INVOICE = 'INVOICE',
  DELIVERY_RECEIPT = 'DELIVERY_RECEIPT',
  PAYMENT_VOUCHER = 'PAYMENT_VOUCHER',
  
  // Compliance Documents
  AUDIT_REPORT = 'AUDIT_REPORT',
  INSPECTION_REPORT = 'INSPECTION_REPORT',
  DEVIATION_REPORT = 'DEVIATION_REPORT',
  CAPA_DOCUMENT = 'CAPA_DOCUMENT',
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  
  // Legal Documents
  LEGAL_OPINION = 'LEGAL_OPINION',
  COURT_DOCUMENT = 'COURT_DOCUMENT',
  PATENT_DOCUMENT = 'PATENT_DOCUMENT',
  TRADEMARK_DOCUMENT = 'TRADEMARK_DOCUMENT',
  
  // Other
  CORRESPONDENCE = 'CORRESPONDENCE',
  MEETING_MINUTES = 'MEETING_MINUTES',
  TRAINING_MATERIAL = 'TRAINING_MATERIAL',
  POLICY_DOCUMENT = 'POLICY_DOCUMENT',
  PROCEDURE = 'PROCEDURE',
  FORM_TEMPLATE = 'FORM_TEMPLATE',
  REPORT = 'REPORT'
}

export enum DocumentStatus {
  DRAFT = 'DRAFT',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  PUBLISHED = 'PUBLISHED',
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  SUPERSEDED = 'SUPERSEDED',
  OBSOLETE = 'OBSOLETE',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  WITHDRAWN = 'WITHDRAWN'
}

export enum SecurityClassification {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
  CONFIDENTIAL = 'CONFIDENTIAL',
  RESTRICTED = 'RESTRICTED',
  TOP_SECRET = 'TOP_SECRET'
}

export enum ApprovalStatus {
  NOT_REQUIRED = 'NOT_REQUIRED',
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CONDITIONAL_APPROVAL = 'CONDITIONAL_APPROVAL'
}

export enum DocumentFormat {
  PDF = 'PDF',
  WORD = 'WORD',
  EXCEL = 'EXCEL',
  POWERPOINT = 'POWERPOINT',
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  CAD = 'CAD',
  XML = 'XML',
  JSON = 'JSON',
  CSV = 'CSV',
  OTHER = 'OTHER'
}

export interface DocumentMetadata {
  /** Title */
  title: string;
  /** Description */
  description?: string;
  /** Subject */
  subject?: string;
  /** Keywords */
  keywords: string[];
  /** Language */
  language: string;
  /** Author */
  author: string;
  /** Creator application */
  creatorApplication?: string;
  /** Creation date */
  creationDate: Date;
  /** Last modified date */
  lastModifiedDate: Date;
  /** Page count */
  pageCount?: number;
  /** Word count */
  wordCount?: number;
  /** File size in bytes */
  fileSize: number;
  /** Checksum */
  checksum: string;
  /** Custom properties */
  customProperties: Record<string, string>;
}

export interface DocumentApproval {
  /** Approval ID */
  approvalId: string;
  /** Approver */
  approver: string;
  /** Approver role */
  approverRole: string;
  /** Approval status */
  status: ApprovalStatus;
  /** Approval date */
  approvalDate?: Date;
  /** Comments */
  comments?: string;
  /** Conditions */
  conditions?: string[];
  /** Approval level */
  approvalLevel: number;
  /** Required by date */
  requiredByDate?: Date;
  /** Approval authority */
  approvalAuthority: string;
  /** Digital signature */
  digitalSignature?: {
    signatureId: string;
    algorithm: string;
    timestamp: Date;
    certificate: string;
  };
}

export interface DocumentWorkflow {
  /** Workflow ID */
  workflowId: string;
  /** Workflow name */
  workflowName: string;
  /** Current step */
  currentStep: number;
  /** Total steps */
  totalSteps: number;
  /** Workflow steps */
  steps: {
    stepNumber: number;
    stepName: string;
    stepType: 'REVIEW' | 'APPROVAL' | 'NOTIFICATION' | 'ARCHIVE' | 'PUBLISH';
    assignedTo: string;
    assignedRole: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'REJECTED';
    startDate?: Date;
    completionDate?: Date;
    comments?: string;
    requiredActions: string[];
    dueDate?: Date;
  }[];
  /** Workflow status */
  workflowStatus: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'ON_HOLD';
  /** Started date */
  startedDate: Date;
  /** Completed date */
  completedDate?: Date;
  /** Workflow priority */
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export interface DocumentRevision {
  /** Revision number */
  revisionNumber: string;
  /** Revision date */
  revisionDate: Date;
  /** Revised by */
  revisedBy: string;
  /** Revision reason */
  revisionReason: string;
  /** Changes summary */
  changesSummary: string;
  /** Previous revision */
  previousRevision?: string;
  /** Revision status */
  revisionStatus: DocumentStatus;
  /** File reference */
  fileReference: string;
  /** Revision comments */
  comments?: string;
  /** Approval required */
  approvalRequired: boolean;
  /** Approved by */
  approvedBy?: string;
  /** Approval date */
  approvalDate?: Date;
}

export interface DocumentRelationship {
  /** Related document ID */
  relatedDocumentId: string;
  /** Relationship type */
  relationshipType: 'PARENT' | 'CHILD' | 'REFERENCE' | 'SUPERSEDES' | 'SUPERSEDED_BY' | 'DEPENDS_ON' | 'SUPPORTS' | 'ATTACHMENT';
  /** Relationship description */
  description?: string;
  /** Created date */
  createdDate: Date;
  /** Created by */
  createdBy: string;
}

export interface DocumentAccess {
  /** User or role ID */
  userId: string;
  /** Access type */
  accessType: 'USER' | 'ROLE' | 'GROUP';
  /** Permissions */
  permissions: {
    read: boolean;
    write: boolean;
    delete: boolean;
    approve: boolean;
    share: boolean;
    download: boolean;
    print: boolean;
  };
  /** Access granted date */
  grantedDate: Date;
  /** Access granted by */
  grantedBy: string;
  /** Access expiry date */
  expiryDate?: Date;
  /** Access conditions */
  conditions?: string[];
}

export interface DocumentStorage {
  /** Storage provider */
  provider: 'LOCAL' | 'S3' | 'AZURE_BLOB' | 'GOOGLE_CLOUD' | 'SHAREPOINT' | 'FTP';
  /** Storage path */
  storagePath: string;
  /** Bucket or container */
  bucket?: string;
  /** Storage region */
  region?: string;
  /** Storage class */
  storageClass?: string;
  /** Encryption status */
  isEncrypted: boolean;
  /** Encryption key ID */
  encryptionKeyId?: string;
  /** Backup status */
  isBackedUp: boolean;
  /** Last backup date */
  lastBackupDate?: Date;
  /** Archive status */
  isArchived: boolean;
  /** Archive date */
  archiveDate?: Date;
}

export interface DocumentValidation {
  /** Validation ID */
  validationId: string;
  /** Validation type */
  validationType: 'CONTENT' | 'FORMAT' | 'DIGITAL_SIGNATURE' | 'COMPLIANCE' | 'SECURITY';
  /** Validation status */
  validationStatus: 'VALID' | 'INVALID' | 'WARNING' | 'PENDING';
  /** Validation date */
  validationDate: Date;
  /** Validated by */
  validatedBy: string;
  /** Validation results */
  validationResults: {
    rule: string;
    result: 'PASS' | 'FAIL' | 'WARNING';
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  }[];
  /** Overall score */
  overallScore: number;
  /** Validation comments */
  comments?: string;
}

export interface PharmaceuticalDocument extends AuditableEntity {
  /** Unique document identifier */
  id: string;
  
  /** Basic information */
  documentNumber: string;
  /** Document title */
  title: string;
  /** Document description */
  description?: string;
  /** Document type */
  documentType: DocumentType;
  /** Document subtype */
  documentSubtype?: string;
  /** Document category */
  category: string;
  
  /** Company and entity associations */
  companyId: string;
  /** Department */
  department?: string;
  /** Project ID */
  projectId?: string;
  /** Product ID */
  productId?: string;
  /** Batch number */
  batchNumber?: string;
  
  /** Document status and lifecycle */
  status: DocumentStatus;
  /** Previous status */
  previousStatus?: DocumentStatus;
  /** Status change date */
  statusChangeDate: Date;
  /** Status change reason */
  statusChangeReason?: string;
  
  /** Version control */
  documentVersion: string;
  /** Is current version */
  isCurrentVersion: boolean;
  /** Revision history */
  revisions: DocumentRevision[];
  /** Original document ID */
  originalDocumentId?: string;
  
  /** File information */
  fileName: string;
  /** File format */
  fileFormat: DocumentFormat;
  /** MIME type */
  mimeType: string;
  /** File extension */
  fileExtension: string;
  /** Document metadata */
  metadata: DocumentMetadata;
  
  /** Content and structure */
  /** Document content (for searchable text) */
  content?: string;
  /** Content summary */
  contentSummary?: string;
  /** Table of contents */
  tableOfContents?: {
    section: string;
    pageNumber?: number;
    level: number;
  }[];
  
  /** Security and access control */
  securityClassification: SecurityClassification;
  /** Access controls */
  accessControls: DocumentAccess[];
  /** Is confidential */
  isConfidential: boolean;
  /** Access restrictions */
  accessRestrictions?: string[];
  
  /** Approval workflow */
  /** Approval required */
  approvalRequired: boolean;
  /** Current approval status */
  currentApprovalStatus: ApprovalStatus;
  /** Approval workflow */
  approvalWorkflow?: DocumentWorkflow;
  /** Approval history */
  approvalHistory: DocumentApproval[];
  
  /** Regulatory and compliance */
  /** Regulatory reference */
  regulatoryReference?: string;
  /** DGDA submission ID */
  dgdaSubmissionId?: string;
  /** Compliance requirements */
  complianceRequirements: string[];
  /** Regulatory retention period */
  regulatoryRetentionPeriod?: number;
  /** Legal hold status */
  isOnLegalHold: boolean;
  
  /** Document relationships */
  relationships: DocumentRelationship[];
  /** Parent document */
  parentDocumentId?: string;
  /** Child documents */
  childDocumentIds: string[];
  /** Referenced documents */
  referencedDocuments: string[];
  /** Supporting documents */
  supportingDocuments: string[];
  
  /** Storage and backup */
  storage: DocumentStorage;
  /** Download URL */
  downloadUrl?: string;
  /** Preview URL */
  previewUrl?: string;
  /** Thumbnail URL */
  thumbnailUrl?: string;
  
  /** Validation and quality */
  validations: DocumentValidation[];
  /** Last validation date */
  lastValidationDate?: Date;
  /** Quality score */
  qualityScore?: number;
  
  /** Timeline and scheduling */
  /** Effective date */
  effectiveDate?: Date;
  /** Expiry date */
  expiryDate?: Date;
  /** Review due date */
  reviewDueDate?: Date;
  /** Next review date */
  nextReviewDate?: Date;
  /** Retention period (years) */
  retentionPeriod?: number;
  /** Disposal date */
  disposalDate?: Date;
  
  /** Usage tracking */
  /** View count */
  viewCount: number;
  /** Download count */
  downloadCount: number;
  /** Last accessed date */
  lastAccessedDate?: Date;
  /** Last accessed by */
  lastAccessedBy?: string;
  
  /** External integration */
  /** External references */
  externalReferences: {
    system: string;
    reference: string;
    url?: string;
    description?: string;
  }[];
  /** Source system */
  sourceSystem?: string;
  /** External ID */
  externalId?: string;
  
  /** Notifications and alerts */
  /** Active alerts */
  activeAlerts: {
    alertType: 'EXPIRY' | 'REVIEW_DUE' | 'APPROVAL_PENDING' | 'COMPLIANCE_ISSUE';
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    createdDate: Date;
    dueDate?: Date;
  }[];
  
  /** System metadata */
  isActive: boolean;
  /** Is template */
  isTemplate: boolean;
  /** Template ID */
  templateId?: string;
  /** Auto-generated */
  isAutoGenerated: boolean;
  /** Generation source */
  generationSource?: string;
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateDocumentRequest {
  /** Basic information */
  title: string;
  description?: string;
  documentType: DocumentType;
  category: string;
  
  /** Company and associations */
  companyId: string;
  department?: string;
  projectId?: string;
  productId?: string;
  
  /** File information */
  fileName: string;
  fileFormat: DocumentFormat;
  mimeType: string;
  
  /** Content */
  content?: string;
  
  /** Security */
  securityClassification: SecurityClassification;
  
  /** Compliance */
  complianceRequirements?: string[];
  
  /** Schedule */
  effectiveDate?: Date;
  expiryDate?: Date;
  retentionPeriod?: number;
  
  /** Approval */
  approvalRequired?: boolean;
  approvalWorkflowId?: string;
  
  /** Storage */
  storageProvider: string;
  storagePath: string;
  
  /** Created by */
  createdBy: string;
}

export interface UpdateDocumentRequest {
  /** Basic updates */
  title?: string;
  description?: string;
  category?: string;
  
  /** Status update */
  status?: DocumentStatus;
  statusChangeReason?: string;
  
  /** Content update */
  content?: string;
  
  /** Security updates */
  securityClassification?: SecurityClassification;
  
  /** Schedule updates */
  effectiveDate?: Date;
  expiryDate?: Date;
  reviewDueDate?: Date;
  retentionPeriod?: number;
  
  /** Compliance updates */
  complianceRequirements?: string[];
  
  /** Tags and metadata */
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface DocumentQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by document type */
  documentType?: DocumentType;
  /** Filter by status */
  status?: DocumentStatus;
  /** Filter by security classification */
  securityClassification?: SecurityClassification;
  /** Filter by approval status */
  approvalStatus?: ApprovalStatus;
  /** Filter by department */
  department?: string;
  /** Filter by project */
  projectId?: string;
  /** Filter by product */
  productId?: string;
  /** Filter by created date range */
  createdDateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by expiry date range */
  expiryDateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by tags */
  tags?: string[];
  /** Search term */
  searchTerm?: string;
  /** Full text search */
  fullTextSearch?: string;
  
  /** Access control */
  requestingUserId?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'title' | 'createdAt' | 'status' | 'expiryDate' | 'lastModified';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Document model utility functions
 */
export class DocumentUtils {
  /**
   * Generate document number
   */
  static generateDocumentNumber(
    documentType: DocumentType,
    companyId: string,
    sequence: number
  ): string {
    const year = new Date().getFullYear();
    const typeCode = documentType.substring(0, 3).toUpperCase();
    const companyCode = companyId.substring(0, 3).toUpperCase();
    const sequenceStr = sequence.toString().padStart(4, '0');
    
    return `${typeCode}-${companyCode}-${year}-${sequenceStr}`;
  }

  /**
   * Check if document is expired
   */
  static isExpired(document: PharmaceuticalDocument): boolean {
    if (!document.expiryDate) return false;
    return document.expiryDate < new Date();
  }

  /**
   * Check if document review is due
   */
  static isReviewDue(document: PharmaceuticalDocument): boolean {
    if (!document.reviewDueDate) return false;
    return document.reviewDueDate <= new Date();
  }

  /**
   * Get document status color for UI
   */
  static getStatusColor(status: DocumentStatus): string {
    const colorMap: Record<DocumentStatus, string> = {
      [DocumentStatus.DRAFT]: '#6B7280',
      [DocumentStatus.UNDER_REVIEW]: '#F59E0B',
      [DocumentStatus.APPROVED]: '#10B981',
      [DocumentStatus.PUBLISHED]: '#3B82F6',
      [DocumentStatus.ACTIVE]: '#10B981',
      [DocumentStatus.ARCHIVED]: '#9CA3AF',
      [DocumentStatus.SUPERSEDED]: '#F59E0B',
      [DocumentStatus.OBSOLETE]: '#EF4444',
      [DocumentStatus.REJECTED]: '#EF4444',
      [DocumentStatus.EXPIRED]: '#DC2626',
      [DocumentStatus.WITHDRAWN]: '#7C2D12'
    };
    
    return colorMap[status] || '#6B7280';
  }

  /**
   * Calculate document risk score
   */
  static calculateRiskScore(document: PharmaceuticalDocument): {
    score: number;
    level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    factors: string[];
  } {
    let score = 0;
    const factors: string[] = [];

    // Expiry risk
    if (document.expiryDate) {
      const daysUntilExpiry = Math.ceil(
        (document.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysUntilExpiry < 0) {
        score += 40;
        factors.push('Document expired');
      } else if (daysUntilExpiry <= 30) {
        score += 20;
        factors.push('Expiring within 30 days');
      } else if (daysUntilExpiry <= 90) {
        score += 10;
        factors.push('Expiring within 90 days');
      }
    }

    // Review due risk
    if (this.isReviewDue(document)) {
      score += 25;
      factors.push('Review overdue');
    }

    // Approval status risk
    if (document.approvalRequired && 
        document.currentApprovalStatus !== ApprovalStatus.APPROVED) {
      score += 20;
      factors.push('Pending approval');
    }

    // Compliance risk
    if (document.complianceRequirements.length > 0) {
      score += 15;
      factors.push('Compliance requirements');
    }

    // Security classification risk
    if (document.securityClassification === SecurityClassification.CONFIDENTIAL ||
        document.securityClassification === SecurityClassification.RESTRICTED) {
      score += 10;
      factors.push('High security classification');
    }

    // Status risk
    if (document.status === DocumentStatus.DRAFT ||
        document.status === DocumentStatus.UNDER_REVIEW) {
      score += 15;
      factors.push('Document not finalized');
    }

    // Legal hold risk
    if (document.isOnLegalHold) {
      score += 30;
      factors.push('Legal hold active');
    }

    // Validation risk
    const hasFailedValidations = document.validations.some(
      v => v.validationStatus === 'INVALID'
    );
    if (hasFailedValidations) {
      score += 25;
      factors.push('Failed validations');
    }

    // Determine risk level
    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    if (score >= 80) {
      level = 'CRITICAL';
    } else if (score >= 60) {
      level = 'HIGH';
    } else if (score >= 30) {
      level = 'MEDIUM';
    } else {
      level = 'LOW';
    }

    return { score, level, factors };
  }

  /**
   * Check user access to document
   */
  static checkUserAccess(
    document: PharmaceuticalDocument,
    userId: string,
    userRoles: string[],
    permission: keyof DocumentAccess['permissions']
  ): boolean {
    // Check user-specific access
    const userAccess = document.accessControls.find(
      ac => ac.accessType === 'USER' && ac.userId === userId
    );
    
    if (userAccess) {
      // Check if access is not expired
      if (userAccess.expiryDate && userAccess.expiryDate < new Date()) {
        return false;
      }
      return userAccess.permissions[permission];
    }

    // Check role-based access
    for (const role of userRoles) {
      const roleAccess = document.accessControls.find(
        ac => ac.accessType === 'ROLE' && ac.userId === role
      );
      
      if (roleAccess) {
        // Check if access is not expired
        if (roleAccess.expiryDate && roleAccess.expiryDate < new Date()) {
          continue;
        }
        if (roleAccess.permissions[permission]) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Format file size for display
   */
  static formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Get document type icon
   */
  static getDocumentTypeIcon(documentType: DocumentType): string {
    const iconMap: Record<DocumentType, string> = {
      [DocumentType.DGDA_SUBMISSION]: '📋',
      [DocumentType.DRUG_REGISTRATION]: '💊',
      [DocumentType.MANUFACTURING_LICENSE]: '🏭',
      [DocumentType.IMPORT_PERMIT]: '📦',
      [DocumentType.EXPORT_PERMIT]: '🚚',
      [DocumentType.CLINICAL_TRIAL_APPROVAL]: '🧪',
      [DocumentType.PHARMACOVIGILANCE_REPORT]: '⚠️',
      [DocumentType.CERTIFICATE_OF_ANALYSIS]: '🔬',
      [DocumentType.BATCH_RECORD]: '📊',
      [DocumentType.STABILITY_STUDY]: '⏱️',
      [DocumentType.VALIDATION_PROTOCOL]: '✅',
      [DocumentType.VALIDATION_REPORT]: '📈',
      [DocumentType.SOP]: '📝',
      [DocumentType.QUALITY_MANUAL]: '📖',
      [DocumentType.PRODUCT_MONOGRAPH]: '📄',
      [DocumentType.LABELING]: '🏷️',
      [DocumentType.PACKAGE_INSERT]: '📜',
      [DocumentType.PROMOTIONAL_MATERIAL]: '📢',
      [DocumentType.PRODUCT_SPECIFICATION]: '📋',
      [DocumentType.CONTRACT]: '📋',
      [DocumentType.AGREEMENT]: '🤝',
      [DocumentType.PURCHASE_ORDER]: '🛒',
      [DocumentType.INVOICE]: '💰',
      [DocumentType.DELIVERY_RECEIPT]: '📦',
      [DocumentType.PAYMENT_VOUCHER]: '💳',
      [DocumentType.AUDIT_REPORT]: '🔍',
      [DocumentType.INSPECTION_REPORT]: '🔎',
      [DocumentType.DEVIATION_REPORT]: '⚠️',
      [DocumentType.CAPA_DOCUMENT]: '🔧',
      [DocumentType.RISK_ASSESSMENT]: '⚡',
      [DocumentType.LEGAL_OPINION]: '⚖️',
      [DocumentType.COURT_DOCUMENT]: '🏛️',
      [DocumentType.PATENT_DOCUMENT]: '©️',
      [DocumentType.TRADEMARK_DOCUMENT]: '™️',
      [DocumentType.CORRESPONDENCE]: '✉️',
      [DocumentType.MEETING_MINUTES]: '🗣️',
      [DocumentType.TRAINING_MATERIAL]: '🎓',
      [DocumentType.POLICY_DOCUMENT]: '📋',
      [DocumentType.PROCEDURE]: '📝',
      [DocumentType.FORM_TEMPLATE]: '📋',
      [DocumentType.REPORT]: '📊'
    };
    
    return iconMap[documentType] || '📄';
  }

  /**
   * Generate document archive filename
   */
  static generateArchiveFilename(document: PharmaceuticalDocument): string {
    const date = new Date().toISOString().split('T')[0];
    const sanitizedTitle = document.title.replace(/[^a-zA-Z0-9]/g, '_');
    return `${document.documentNumber}_${sanitizedTitle}_v${document.version}_${date}`;
  }

  /**
   * Validate document metadata
   */
  static validateDocumentMetadata(metadata: DocumentMetadata): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!metadata.title || metadata.title.trim().length === 0) {
      errors.push('Title is required');
    }

    if (!metadata.author || metadata.author.trim().length === 0) {
      errors.push('Author is required');
    }

    if (!metadata.language || metadata.language.trim().length === 0) {
      errors.push('Language is required');
    }

    if (metadata.fileSize <= 0) {
      errors.push('File size must be greater than 0');
    }

    if (!metadata.checksum || metadata.checksum.trim().length === 0) {
      errors.push('Checksum is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default {
  DocumentType,
  DocumentStatus,
  SecurityClassification,
  ApprovalStatus,
  DocumentFormat,
  DocumentUtils
};