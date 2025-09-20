/**
 * DGDA Submission Model - T004: Core Entity Models Agent
 * 
 * Drug registration and submission workflow tracking model.
 * Supports complete DGDA submission lifecycle management with workflow tracking,
 * document management, and regulatory compliance validation.
 * 
 * This model represents DGDA submissions in Bangladesh with comprehensive
 * workflow tracking and regulatory compliance monitoring.
 */

import { AuditableEntity } from './audit-trail';

export enum SubmissionType {
  NEW_DRUG_APPLICATION = 'NEW_DRUG_APPLICATION',
  DRUG_REGISTRATION_RENEWAL = 'DRUG_REGISTRATION_RENEWAL',
  VARIATION_APPLICATION = 'VARIATION_APPLICATION',
  MANUFACTURING_LICENSE = 'MANUFACTURING_LICENSE',
  IMPORT_PERMIT = 'IMPORT_PERMIT',
  CLINICAL_TRIAL_PERMIT = 'CLINICAL_TRIAL_PERMIT',
  BIOEQUIVALENCE_STUDY = 'BIOEQUIVALENCE_STUDY',
  MARKET_AUTHORIZATION = 'MARKET_AUTHORIZATION',
  RECALL_NOTIFICATION = 'RECALL_NOTIFICATION',
  ADVERSE_EVENT_REPORT = 'ADVERSE_EVENT_REPORT',
  FACILITY_INSPECTION_REQUEST = 'FACILITY_INSPECTION_REQUEST',
  LABELING_CHANGE = 'LABELING_CHANGE'
}

export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ADDITIONAL_INFO_REQUESTED = 'ADDITIONAL_INFO_REQUESTED',
  ADDITIONAL_INFO_PROVIDED = 'ADDITIONAL_INFO_PROVIDED',
  TECHNICAL_REVIEW = 'TECHNICAL_REVIEW',
  SCIENTIFIC_REVIEW = 'SCIENTIFIC_REVIEW',
  INSPECTION_SCHEDULED = 'INSPECTION_SCHEDULED',
  INSPECTION_COMPLETED = 'INSPECTION_COMPLETED',
  APPROVED = 'APPROVED',
  CONDITIONALLY_APPROVED = 'CONDITIONALLY_APPROVED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
  SUSPENDED = 'SUSPENDED',
  EXPIRED = 'EXPIRED'
}

export enum SubmissionPriority {
  ROUTINE = 'ROUTINE',
  EXPEDITED = 'EXPEDITED',
  PRIORITY_REVIEW = 'PRIORITY_REVIEW',
  FAST_TRACK = 'FAST_TRACK',
  EMERGENCY = 'EMERGENCY'
}

export enum DocumentType {
  APPLICATION_FORM = 'APPLICATION_FORM',
  PRODUCT_INFORMATION = 'PRODUCT_INFORMATION',
  QUALITY_DOSSIER = 'QUALITY_DOSSIER',
  NONCLINICAL_STUDY = 'NONCLINICAL_STUDY',
  CLINICAL_STUDY = 'CLINICAL_STUDY',
  MANUFACTURING_INFO = 'MANUFACTURING_INFO',
  FACILITY_CERTIFICATE = 'FACILITY_CERTIFICATE',
  ANALYTICAL_METHOD = 'ANALYTICAL_METHOD',
  STABILITY_DATA = 'STABILITY_DATA',
  LABELING_ARTWORK = 'LABELING_ARTWORK',
  PACKAGE_INSERT = 'PACKAGE_INSERT',
  RISK_ASSESSMENT = 'RISK_ASSESSMENT',
  REGULATORY_CERTIFICATE = 'REGULATORY_CERTIFICATE',
  AGENT_AUTHORIZATION = 'AGENT_AUTHORIZATION',
  FEE_PAYMENT_PROOF = 'FEE_PAYMENT_PROOF'
}

export interface SubmissionFee {
  /** Fee category */
  category: string;
  /** Fee description */
  description: string;
  /** Fee amount in BDT */
  amount: number;
  /** Currency */
  currency: 'BDT';
  /** Whether fee is paid */
  isPaid: boolean;
  /** Payment date */
  paymentDate?: Date;
  /** Payment reference */
  paymentReference?: string;
  /** Payment method */
  paymentMethod?: 'BANK_TRANSFER' | 'CASH' | 'CHEQUE' | 'ONLINE';
  /** Receipt number */
  receiptNumber?: string;
}

export interface SubmissionDocument {
  /** Document ID */
  id: string;
  /** Document type */
  documentType: DocumentType;
  /** Document title */
  title: string;
  /** Document description */
  description?: string;
  /** File path or URL */
  filePath: string;
  /** File name */
  fileName: string;
  /** File size in bytes */
  fileSize: number;
  /** File type/MIME type */
  fileType: string;
  /** Document version */
  version: string;
  /** Upload date */
  uploadDate: Date;
  /** Uploaded by user ID */
  uploadedBy: string;
  /** Whether document is required */
  isRequired: boolean;
  /** Document status */
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'REQUIRES_UPDATE';
  /** Review comments */
  reviewComments?: string;
  /** Reviewed by */
  reviewedBy?: string;
  /** Review date */
  reviewDate?: Date;
  /** Checksum for integrity */
  checksum: string;
  /** Digital signature */
  digitalSignature?: string;
  /** Expiry date (if applicable) */
  expiryDate?: Date;
}

export interface WorkflowStep {
  /** Step ID */
  stepId: string;
  /** Step name */
  stepName: string;
  /** Step description */
  description: string;
  /** Step order */
  order: number;
  /** Step status */
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'FAILED';
  /** Assigned to (DGDA officer) */
  assignedTo?: string;
  /** Assigned department */
  assignedDepartment?: string;
  /** Start date */
  startDate?: Date;
  /** Completion date */
  completionDate?: Date;
  /** Due date */
  dueDate?: Date;
  /** Estimated duration (days) */
  estimatedDuration: number;
  /** Actual duration (days) */
  actualDuration?: number;
  /** Step comments */
  comments?: string;
  /** Required documents for this step */
  requiredDocuments: DocumentType[];
  /** Prerequisites (other step IDs) */
  prerequisites: string[];
  /** Whether step is mandatory */
  isMandatory: boolean;
  /** Step outcome */
  outcome?: 'APPROVED' | 'REJECTED' | 'REQUIRES_CLARIFICATION' | 'DEFERRED';
  /** Outcome reason */
  outcomeReason?: string;
}

export interface DGDAOfficer {
  /** Officer ID */
  officerId: string;
  /** Officer name */
  name: string;
  /** Designation */
  designation: string;
  /** Department */
  department: string;
  /** Email */
  email: string;
  /** Phone */
  phone: string;
  /** Specialization areas */
  specializations: string[];
  /** Whether officer is currently active */
  isActive: boolean;
}

export interface SubmissionTimeline {
  /** Timeline event ID */
  eventId: string;
  /** Event timestamp */
  timestamp: Date;
  /** Event type */
  eventType: 'SUBMITTED' | 'REVIEWED' | 'APPROVED' | 'REJECTED' | 'QUERY_RAISED' | 'RESPONSE_PROVIDED' | 'MEETING_SCHEDULED' | 'INSPECTION_COMPLETED' | 'FEE_PAID';
  /** Event description */
  description: string;
  /** User who triggered the event */
  triggeredBy: string;
  /** User type */
  userType: 'APPLICANT' | 'DGDA_OFFICER' | 'SYSTEM';
  /** Additional event data */
  eventData?: Record<string, any>;
  /** Event comments */
  comments?: string;
  /** Related document IDs */
  relatedDocuments?: string[];
}

export interface CommunicationRecord {
  /** Communication ID */
  communicationId: string;
  /** Communication type */
  type: 'EMAIL' | 'LETTER' | 'PHONE_CALL' | 'MEETING' | 'SITE_VISIT' | 'QUERY_RESPONSE';
  /** Direction */
  direction: 'INBOUND' | 'OUTBOUND';
  /** Date/time */
  datetime: Date;
  /** Subject */
  subject: string;
  /** Content/message */
  content: string;
  /** Sender */
  sender: string;
  /** Recipient */
  recipient: string;
  /** Communication status */
  status: 'SENT' | 'RECEIVED' | 'READ' | 'RESPONDED' | 'ARCHIVED';
  /** Priority */
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  /** Tags */
  tags: string[];
  /** Attachments */
  attachments: string[];
  /** Response required by */
  responseRequiredBy?: Date;
  /** Follow-up date */
  followUpDate?: Date;
}

export interface DGDASubmission extends AuditableEntity {
  /** Unique submission identifier */
  id: string;
  
  /** Company information */
  companyId: string;
  /** Product ID (if applicable) */
  productId?: string;
  
  /** Submission details */
  submissionType: SubmissionType;
  status: SubmissionStatus;
  priority: SubmissionPriority;
  
  /** Basic information */
  /** Submission title */
  title: string;
  /** Submission description */
  description: string;
  /** DGDA reference number */
  dgdaReferenceNumber?: string;
  /** Internal reference number */
  internalReferenceNumber: string;
  
  /** Submission data */
  /** Structured submission data */
  submissionData: Record<string, any>;
  /** Product details (if applicable) */
  productDetails?: {
    productName: string;
    genericName: string;
    dosageForm: string;
    strength: string;
    packSize: string;
    therapeuticClass: string;
  };
  
  /** Dates and deadlines */
  /** Submission date */
  submissionDate?: Date;
  /** Target submission date */
  targetSubmissionDate?: Date;
  /** DGDA review deadline */
  reviewDeadline?: Date;
  /** Expected approval date */
  expectedApprovalDate?: Date;
  /** Actual approval/rejection date */
  finalDecisionDate?: Date;
  
  /** Workflow management */
  /** Current workflow step */
  currentWorkflowStep?: string;
  /** Workflow steps */
  workflowSteps: WorkflowStep[];
  /** Overall progress percentage */
  progressPercentage: number;
  
  /** Document management */
  documents: SubmissionDocument[];
  /** Required document checklist */
  documentChecklist: {
    documentType: DocumentType;
    isRequired: boolean;
    isSubmitted: boolean;
    isApproved: boolean;
    comments?: string;
  }[];
  
  /** Financial information */
  fees: SubmissionFee[];
  /** Total fee amount */
  totalFeeAmount: number;
  /** Total amount paid */
  totalAmountPaid: number;
  /** Outstanding amount */
  outstandingAmount: number;
  
  /** DGDA assignment */
  /** Primary reviewing officer */
  primaryReviewer?: DGDAOfficer;
  /** Secondary reviewers */
  secondaryReviewers: DGDAOfficer[];
  /** Assigned department */
  assignedDepartment?: string;
  
  /** Communication and queries */
  communications: CommunicationRecord[];
  /** Open queries count */
  openQueriesCount: number;
  /** Last communication date */
  lastCommunicationDate?: Date;
  
  /** Timeline and history */
  timeline: SubmissionTimeline[];
  
  /** Compliance and validation */
  /** Compliance checklist */
  complianceChecklist: {
    checkId: string;
    checkName: string;
    isCompliant: boolean;
    comments?: string;
    verifiedBy?: string;
    verifiedDate?: Date;
  }[];
  /** Validation errors */
  validationErrors: string[];
  /** Regulatory warnings */
  regulatoryWarnings: string[];
  
  /** Meeting and inspection */
  /** Scheduled meetings */
  scheduledMeetings: {
    meetingId: string;
    meetingType: 'REVIEW_MEETING' | 'CLARIFICATION_MEETING' | 'ADVISORY_MEETING';
    scheduledDate: Date;
    duration: number;
    attendees: string[];
    agenda: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'POSTPONED';
    meetingNotes?: string;
  }[];
  /** Inspection requirements */
  inspectionRequirements?: {
    isRequired: boolean;
    inspectionType: 'GMP' | 'GDP' | 'GCP' | 'FACILITY' | 'QUALITY';
    scheduledDate?: Date;
    status?: 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
    inspectionReport?: string;
  };
  
  /** Decision and outcome */
  /** Final decision */
  finalDecision?: 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
  /** Decision reason */
  decisionReason?: string;
  /** Conditions (if conditionally approved) */
  approvalConditions: string[];
  /** Post-approval commitments */
  postApprovalCommitments: string[];
  
  /** System metadata */
  isActive: boolean;
  /** External system references */
  externalReferences: Record<string, string>;
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateSubmissionRequest {
  /** Company context */
  companyId: string;
  /** Product ID (if applicable) */
  productId?: string;
  
  /** Submission details */
  submissionType: SubmissionType;
  title: string;
  description: string;
  priority?: SubmissionPriority;
  
  /** Submission data */
  submissionData: Record<string, any>;
  /** Product details (if applicable) */
  productDetails?: {
    productName: string;
    genericName: string;
    dosageForm: string;
    strength: string;
    packSize: string;
    therapeuticClass: string;
  };
  
  /** Target submission date */
  targetSubmissionDate?: Date;
  
  /** Created by */
  createdBy: string;
}

export interface UpdateSubmissionRequest {
  /** Updatable fields */
  title?: string;
  description?: string;
  priority?: SubmissionPriority;
  status?: SubmissionStatus;
  
  /** Submission data updates */
  submissionData?: Record<string, any>;
  
  /** Date updates */
  targetSubmissionDate?: Date;
  reviewDeadline?: Date;
  expectedApprovalDate?: Date;
  
  /** Assignment updates */
  primaryReviewer?: DGDAOfficer;
  assignedDepartment?: string;
  
  /** Tags and metadata */
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface SubmissionQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by submission type */
  submissionType?: SubmissionType;
  /** Filter by status */
  status?: SubmissionStatus;
  /** Filter by priority */
  priority?: SubmissionPriority;
  /** Filter by product */
  productId?: string;
  /** Filter by assigned reviewer */
  assignedReviewerId?: string;
  /** Filter by submission date range */
  submissionDateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by deadline range */
  deadlineRange?: {
    from: Date;
    to: Date;
  };
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'submissionDate' | 'reviewDeadline' | 'status' | 'priority' | 'title';
  sortOrder?: 'asc' | 'desc';
}

/**
 * DGDA Submission model utility functions
 */
export class DGDASubmissionUtils {
  /**
   * Calculate submission progress
   */
  static calculateProgress(submission: DGDASubmission): number {
    const totalSteps = submission.workflowSteps.length;
    if (totalSteps === 0) return 0;

    const completedSteps = submission.workflowSteps.filter(
      step => step.status === 'COMPLETED'
    ).length;

    return Math.round((completedSteps / totalSteps) * 100);
  }

  /**
   * Get next workflow step
   */
  static getNextWorkflowStep(submission: DGDASubmission): WorkflowStep | null {
    const pendingSteps = submission.workflowSteps
      .filter(step => step.status === 'PENDING' && this.arePrerequisitesMet(step, submission))
      .sort((a, b) => a.order - b.order);

    return pendingSteps.length > 0 ? pendingSteps[0] || null : null;
  }

  /**
   * Check if workflow step prerequisites are met
   */
  static arePrerequisitesMet(step: WorkflowStep, submission: DGDASubmission): boolean {
    return step.prerequisites.every(prereqId =>
      submission.workflowSteps.find(s => s.stepId === prereqId)?.status === 'COMPLETED'
    );
  }

  /**
   * Check document completeness
   */
  static checkDocumentCompleteness(submission: DGDASubmission): {
    isComplete: boolean;
    missingDocuments: DocumentType[];
    pendingReview: DocumentType[];
    completionPercentage: number;
  } {
    const requiredDocs = submission.documentChecklist.filter(doc => doc.isRequired);
    const approvedDocs = requiredDocs.filter(doc => doc.isApproved);
    
    const missingDocuments = requiredDocs
      .filter(doc => !doc.isSubmitted)
      .map(doc => doc.documentType);
    
    const pendingReview = requiredDocs
      .filter(doc => doc.isSubmitted && !doc.isApproved)
      .map(doc => doc.documentType);

    const completionPercentage = requiredDocs.length > 0 
      ? Math.round((approvedDocs.length / requiredDocs.length) * 100)
      : 100;

    return {
      isComplete: missingDocuments.length === 0 && pendingReview.length === 0,
      missingDocuments,
      pendingReview,
      completionPercentage
    };
  }

  /**
   * Calculate days until deadline
   */
  static getDaysUntilDeadline(submission: DGDASubmission): number | null {
    if (!submission.reviewDeadline) return null;
    
    const now = new Date();
    const deadline = submission.reviewDeadline;
    const timeDiff = deadline.getTime() - now.getTime();
    
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if submission is overdue
   */
  static isOverdue(submission: DGDASubmission): boolean {
    const daysUntilDeadline = this.getDaysUntilDeadline(submission);
    return daysUntilDeadline !== null && daysUntilDeadline < 0;
  }

  /**
   * Get submission risk level
   */
  static getRiskLevel(submission: DGDASubmission): {
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    reasons: string[];
  } {
    const reasons: string[] = [];
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check if overdue
    if (this.isOverdue(submission)) {
      reasons.push('Submission is overdue');
      riskLevel = 'CRITICAL';
    }

    // Check upcoming deadline
    const daysUntilDeadline = this.getDaysUntilDeadline(submission);
    if (daysUntilDeadline !== null && daysUntilDeadline <= 7 && daysUntilDeadline > 0) {
      reasons.push('Deadline approaching within 7 days');
      if (riskLevel === 'LOW') riskLevel = 'HIGH';
    }

    // Check open queries
    if (submission.openQueriesCount > 0) {
      reasons.push(`${submission.openQueriesCount} open queries`);
      if (riskLevel === 'LOW') riskLevel = 'MEDIUM';
    }

    // Check document completeness
    const docStatus = this.checkDocumentCompleteness(submission);
    if (!docStatus.isComplete) {
      reasons.push('Incomplete documentation');
      if (riskLevel === 'LOW') riskLevel = 'MEDIUM';
    }

    // Check outstanding fees
    if (submission.outstandingAmount > 0) {
      reasons.push('Outstanding fees');
      if (riskLevel === 'LOW') riskLevel = 'MEDIUM';
    }

    // Check validation errors
    if (submission.validationErrors.length > 0) {
      reasons.push('Validation errors present');
      if (riskLevel !== 'CRITICAL') riskLevel = 'HIGH';
    }

    return { riskLevel, reasons };
  }

  /**
   * Format submission status for display
   */
  static formatStatus(status: SubmissionStatus): string {
    return status.replace(/_/g, ' ').toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Get estimated completion date
   */
  static getEstimatedCompletionDate(submission: DGDASubmission): Date | null {
    const remainingSteps = submission.workflowSteps.filter(
      step => step.status === 'PENDING' || step.status === 'IN_PROGRESS'
    );

    if (remainingSteps.length === 0) return null;

    const totalRemainingDays = remainingSteps.reduce(
      (total, step) => total + step.estimatedDuration, 0
    );

    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + totalRemainingDays);

    return estimatedDate;
  }

  /**
   * Validate submission data
   */
  static validateSubmission(submission: DGDASubmission): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic validation
    if (!submission.title.trim()) {
      errors.push('Submission title is required');
    }

    if (!submission.description.trim()) {
      errors.push('Submission description is required');
    }

    // Document validation
    const docStatus = this.checkDocumentCompleteness(submission);
    if (docStatus.missingDocuments.length > 0) {
      errors.push(`Missing required documents: ${docStatus.missingDocuments.join(', ')}`);
    }

    // Fee validation
    if (submission.outstandingAmount > 0) {
      warnings.push('Outstanding fees need to be paid');
    }

    // Deadline validation
    if (this.isOverdue(submission)) {
      errors.push('Submission deadline has passed');
    }

    const daysUntilDeadline = this.getDaysUntilDeadline(submission);
    if (daysUntilDeadline !== null && daysUntilDeadline <= 14 && daysUntilDeadline > 0) {
      warnings.push('Deadline approaching within 14 days');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

export default {
  SubmissionType,
  SubmissionStatus,
  SubmissionPriority,
  DocumentType,
  DGDASubmissionUtils
};