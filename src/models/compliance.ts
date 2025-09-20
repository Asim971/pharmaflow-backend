/**
 * Compliance Model - T004: Core Entity Models Agent
 * 
 * Regulatory requirement tracking and validation model.
 * Supports comprehensive compliance monitoring with DGDA requirements,
 * automated compliance checks, and regulatory reporting capabilities.
 * 
 * This model represents compliance requirements and tracking in Bangladesh
 * pharmaceutical operations with complete regulatory oversight.
 */

import { AuditableEntity } from './audit-trail';

export enum ComplianceType {
  DGDA_REGULATORY = 'DGDA_REGULATORY',
  MANUFACTURING_QUALITY = 'MANUFACTURING_QUALITY',
  GOOD_MANUFACTURING_PRACTICE = 'GOOD_MANUFACTURING_PRACTICE',
  GOOD_DISTRIBUTION_PRACTICE = 'GOOD_DISTRIBUTION_PRACTICE',
  PHARMACOVIGILANCE = 'PHARMACOVIGILANCE',
  CLINICAL_TRIAL = 'CLINICAL_TRIAL',
  IMPORT_EXPORT = 'IMPORT_EXPORT',
  LABELING_PACKAGING = 'LABELING_PACKAGING',
  ADVERTISING_PROMOTION = 'ADVERTISING_PROMOTION',
  PRICING_CONTROL = 'PRICING_CONTROL',
  ENVIRONMENTAL = 'ENVIRONMENTAL',
  OCCUPATIONAL_SAFETY = 'OCCUPATIONAL_SAFETY',
  DATA_PRIVACY = 'DATA_PRIVACY',
  FINANCIAL_REPORTING = 'FINANCIAL_REPORTING'
}

export enum ComplianceStatus {
  COMPLIANT = 'COMPLIANT',
  NON_COMPLIANT = 'NON_COMPLIANT',
  PARTIALLY_COMPLIANT = 'PARTIALLY_COMPLIANT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  UNDER_INVESTIGATION = 'UNDER_INVESTIGATION',
  REMEDIATION_IN_PROGRESS = 'REMEDIATION_IN_PROGRESS',
  EXEMPTED = 'EXEMPTED',
  NOT_APPLICABLE = 'NOT_APPLICABLE'
}

export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  MINIMAL = 'MINIMAL'
}

export enum ComplianceFrequency {
  CONTINUOUS = 'CONTINUOUS',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  SEMI_ANNUALLY = 'SEMI_ANNUALLY',
  ANNUALLY = 'ANNUALLY',
  BIANNUALLY = 'BIANNUALLY',
  ON_DEMAND = 'ON_DEMAND',
  EVENT_TRIGGERED = 'EVENT_TRIGGERED'
}

export enum RemediationStatus {
  NOT_REQUIRED = 'NOT_REQUIRED',
  REQUIRED = 'REQUIRED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  DEFERRED = 'DEFERRED',
  CANCELLED = 'CANCELLED'
}

export interface ComplianceRequirement {
  /** Requirement ID */
  id: string;
  /** Requirement name */
  name: string;
  /** Requirement description */
  description: string;
  /** Regulatory reference */
  regulatoryReference: string;
  /** Legal citation */
  legalCitation?: string;
  /** Requirement category */
  category: string;
  /** Compliance type */
  complianceType: ComplianceType;
  /** Risk level if non-compliant */
  riskLevel: RiskLevel;
  /** Whether requirement is mandatory */
  isMandatory: boolean;
  /** Applicable entity types */
  applicableEntityTypes: string[];
  /** Effective date */
  effectiveDate: Date;
  /** Expiry date */
  expiryDate?: Date;
  /** Frequency of compliance check */
  checkFrequency: ComplianceFrequency;
  /** Assessment criteria */
  assessmentCriteria: {
    criteriaId: string;
    description: string;
    weight: number;
    passingScore: number;
  }[];
  /** Required evidence types */
  requiredEvidence: string[];
  /** Regulatory body */
  regulatoryBody: string;
  /** Officer responsible */
  responsibleOfficer?: string;
}

export interface ComplianceEvidence {
  /** Evidence ID */
  evidenceId: string;
  /** Evidence type */
  evidenceType: string;
  /** Evidence title */
  title: string;
  /** Evidence description */
  description: string;
  /** File path or reference */
  filePath?: string;
  /** File name */
  fileName?: string;
  /** Evidence value (for metrics) */
  evidenceValue?: any;
  /** Collection date */
  collectionDate: Date;
  /** Collected by */
  collectedBy: string;
  /** Evidence validity period */
  validityPeriod?: {
    startDate: Date;
    endDate: Date;
  };
  /** Verification status */
  isVerified: boolean;
  /** Verified by */
  verifiedBy?: string;
  /** Verification date */
  verificationDate?: Date;
  /** Evidence quality score */
  qualityScore?: number;
  /** Source system */
  sourceSystem?: string;
  /** Evidence metadata */
  metadata: Record<string, any>;
}

export interface ComplianceAssessment {
  /** Assessment ID */
  assessmentId: string;
  /** Assessment date */
  assessmentDate: Date;
  /** Assessed by */
  assessedBy: string;
  /** Assessment method */
  assessmentMethod: 'AUTOMATED' | 'MANUAL' | 'HYBRID' | 'THIRD_PARTY';
  /** Overall compliance score (0-100) */
  overallScore: number;
  /** Individual criteria scores */
  criteriaScores: {
    criteriaId: string;
    score: number;
    maxScore: number;
    weight: number;
    comments?: string;
  }[];
  /** Assessment findings */
  findings: {
    findingId: string;
    findingType: 'DEFICIENCY' | 'OBSERVATION' | 'IMPROVEMENT' | 'BEST_PRACTICE';
    severity: RiskLevel;
    description: string;
    evidence: string[];
    recommendedAction: string;
    dueDate?: Date;
  }[];
  /** Assessment comments */
  comments?: string;
  /** Supporting documents */
  supportingDocuments: string[];
  /** Next assessment due date */
  nextAssessmentDue?: Date;
}

export interface RemediationPlan {
  /** Plan ID */
  planId: string;
  /** Plan title */
  title: string;
  /** Plan description */
  description: string;
  /** Target findings */
  targetFindings: string[];
  /** Remediation actions */
  actions: {
    actionId: string;
    actionType: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM' | 'PREVENTIVE';
    description: string;
    assignedTo: string;
    dueDate: Date;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE' | 'CANCELLED';
    progress: number;
    estimatedCost?: number;
    actualCost?: number;
    completionDate?: Date;
    verification?: {
      verifiedBy: string;
      verificationDate: Date;
      verificationComments: string;
    };
  }[];
  /** Plan status */
  status: RemediationStatus;
  /** Plan created date */
  createdDate: Date;
  /** Plan created by */
  createdBy: string;
  /** Target completion date */
  targetCompletionDate: Date;
  /** Actual completion date */
  actualCompletionDate?: Date;
  /** Total estimated cost */
  totalEstimatedCost: number;
  /** Total actual cost */
  totalActualCost: number;
  /** Approval required */
  approvalRequired: boolean;
  /** Approved by */
  approvedBy?: string;
  /** Approval date */
  approvalDate?: Date;
}

export interface ComplianceMetrics {
  /** Overall compliance percentage */
  overallComplianceRate: number;
  /** Compliance by type */
  complianceByType: {
    complianceType: ComplianceType;
    complianceRate: number;
    totalRequirements: number;
    compliantRequirements: number;
  }[];
  /** Risk distribution */
  riskDistribution: {
    [key in RiskLevel]: number;
  };
  /** Trend analysis */
  trendAnalysis: {
    period: string;
    complianceRate: number;
    changeFromPrevious: number;
  }[];
  /** Performance indicators */
  performanceIndicators: {
    indicator: string;
    currentValue: number;
    targetValue: number;
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  }[];
}

export interface ComplianceAlert {
  /** Alert ID */
  alertId: string;
  /** Alert type */
  alertType: 'DEADLINE_APPROACHING' | 'NON_COMPLIANCE' | 'RISK_THRESHOLD' | 'REGULATORY_CHANGE' | 'AUDIT_REQUIRED';
  /** Alert severity */
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  /** Alert title */
  title: string;
  /** Alert message */
  message: string;
  /** Related compliance record */
  relatedComplianceId?: string;
  /** Alert created date */
  createdDate: Date;
  /** Alert due date */
  dueDate?: Date;
  /** Alert status */
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
  /** Assigned to */
  assignedTo?: string;
  /** Acknowledged by */
  acknowledgedBy?: string;
  /** Acknowledgment date */
  acknowledgmentDate?: Date;
  /** Resolution date */
  resolutionDate?: Date;
  /** Alert escalation level */
  escalationLevel: number;
  /** Automated */
  isAutomated: boolean;
}

export interface ComplianceRecord extends AuditableEntity {
  /** Unique compliance record identifier */
  id: string;
  
  /** Entity information */
  companyId: string;
  /** Entity type (product, facility, process, etc.) */
  entityType: string;
  /** Entity ID */
  entityId: string;
  /** Entity name */
  entityName: string;
  
  /** Compliance requirement */
  requirement: ComplianceRequirement;
  
  /** Current status */
  status: ComplianceStatus;
  /** Previous status */
  previousStatus?: ComplianceStatus;
  /** Status change date */
  statusChangeDate: Date;
  /** Status change reason */
  statusChangeReason?: string;
  
  /** Assessment information */
  lastAssessment?: ComplianceAssessment;
  /** Assessment history */
  assessmentHistory: ComplianceAssessment[];
  /** Next assessment date */
  nextAssessmentDate: Date;
  
  /** Evidence collection */
  evidence: ComplianceEvidence[];
  /** Evidence completeness percentage */
  evidenceCompleteness: number;
  
  /** Compliance scoring */
  /** Current compliance score (0-100) */
  currentScore: number;
  /** Target score */
  targetScore: number;
  /** Historical scores */
  scoreHistory: {
    date: Date;
    score: number;
    assessmentId: string;
  }[];
  
  /** Risk assessment */
  currentRiskLevel: RiskLevel;
  /** Risk factors */
  riskFactors: string[];
  /** Risk mitigation measures */
  riskMitigationMeasures: string[];
  
  /** Remediation */
  /** Current remediation plan */
  currentRemediationPlan?: RemediationPlan;
  /** Remediation history */
  remediationHistory: RemediationPlan[];
  /** Remediation effectiveness */
  remediationEffectiveness?: number;
  
  /** Timeline and scheduling */
  /** Compliance deadline */
  complianceDeadline?: Date;
  /** Last compliance check */
  lastComplianceCheck: Date;
  /** Next compliance check */
  nextComplianceCheck: Date;
  /** Compliance valid until */
  complianceValidUntil?: Date;
  
  /** Notifications and alerts */
  activeAlerts: ComplianceAlert[];
  /** Alert count */
  alertCount: number;
  /** Last alert date */
  lastAlertDate?: Date;
  
  /** Regulatory interaction */
  /** Regulatory communications */
  regulatoryCommunications: {
    communicationId: string;
    date: Date;
    type: 'INQUIRY' | 'NOTICE' | 'WARNING' | 'ENFORCEMENT' | 'CLARIFICATION';
    summary: string;
    response?: string;
    responseDate?: Date;
  }[];
  /** Enforcement actions */
  enforcementActions: {
    actionId: string;
    actionType: 'WARNING' | 'FINE' | 'SUSPENSION' | 'REVOCATION' | 'INJUNCTION';
    actionDate: Date;
    description: string;
    amount?: number;
    status: 'PENDING' | 'ACTIVE' | 'RESOLVED' | 'APPEALED';
    resolution?: string;
    resolutionDate?: Date;
  }[];
  
  /** Performance metrics */
  metrics: ComplianceMetrics;
  
  /** External references */
  externalReferences: {
    system: string;
    reference: string;
    description?: string;
  }[];
  
  /** System metadata */
  isActive: boolean;
  /** Automated monitoring enabled */
  automatedMonitoring: boolean;
  /** Exception handling */
  exceptions: {
    exceptionId: string;
    reason: string;
    approvedBy: string;
    approvalDate: Date;
    expiryDate?: Date;
  }[];
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateComplianceRecordRequest {
  /** Entity information */
  companyId: string;
  entityType: string;
  entityId: string;
  entityName: string;
  
  /** Compliance requirement ID */
  requirementId: string;
  
  /** Initial assessment */
  initialAssessment?: {
    assessedBy: string;
    overallScore: number;
    comments?: string;
  };
  
  /** Schedule */
  nextAssessmentDate: Date;
  complianceDeadline?: Date;
  
  /** Created by */
  createdBy: string;
}

export interface UpdateComplianceRecordRequest {
  /** Status update */
  status?: ComplianceStatus;
  statusChangeReason?: string;
  
  /** Score update */
  currentScore?: number;
  targetScore?: number;
  
  /** Risk update */
  currentRiskLevel?: RiskLevel;
  riskFactors?: string[];
  riskMitigationMeasures?: string[];
  
  /** Schedule updates */
  nextAssessmentDate?: Date;
  nextComplianceCheck?: Date;
  complianceDeadline?: Date;
  
  /** Settings */
  automatedMonitoring?: boolean;
  
  /** Tags and metadata */
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface ComplianceQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by entity type */
  entityType?: string;
  /** Filter by entity ID */
  entityId?: string;
  /** Filter by compliance type */
  complianceType?: ComplianceType;
  /** Filter by status */
  status?: ComplianceStatus;
  /** Filter by risk level */
  riskLevel?: RiskLevel;
  /** Filter by requirement */
  requirementId?: string;
  /** Filter by assessment date range */
  assessmentDateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by deadline range */
  deadlineRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by score range */
  scoreRange?: {
    min: number;
    max: number;
  };
  /** Filter by active alerts */
  hasActiveAlerts?: boolean;
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'entityName' | 'status' | 'currentScore' | 'nextAssessmentDate' | 'riskLevel';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Compliance model utility functions
 */
export class ComplianceUtils {
  /**
   * Calculate overall compliance rate
   */
  static calculateComplianceRate(records: ComplianceRecord[]): number {
    if (records.length === 0) return 100;
    
    const compliantRecords = records.filter(
      record => record.status === ComplianceStatus.COMPLIANT
    ).length;
    
    return Math.round((compliantRecords / records.length) * 100);
  }

  /**
   * Get compliance status color for UI
   */
  static getStatusColor(status: ComplianceStatus): string {
    const colorMap: Record<ComplianceStatus, string> = {
      [ComplianceStatus.COMPLIANT]: '#10B981',
      [ComplianceStatus.NON_COMPLIANT]: '#EF4444',
      [ComplianceStatus.PARTIALLY_COMPLIANT]: '#F59E0B',
      [ComplianceStatus.PENDING_REVIEW]: '#6B7280',
      [ComplianceStatus.UNDER_INVESTIGATION]: '#8B5CF6',
      [ComplianceStatus.REMEDIATION_IN_PROGRESS]: '#3B82F6',
      [ComplianceStatus.EXEMPTED]: '#6B7280',
      [ComplianceStatus.NOT_APPLICABLE]: '#9CA3AF'
    };
    
    return colorMap[status] || '#6B7280';
  }

  /**
   * Check if compliance record needs attention
   */
  static needsAttention(record: ComplianceRecord): {
    needsAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check compliance status
    if (record.status === ComplianceStatus.NON_COMPLIANT) {
      reasons.push('Non-compliant status');
      if (record.currentRiskLevel === RiskLevel.CRITICAL) {
        priority = 'CRITICAL';
      } else if (record.currentRiskLevel === RiskLevel.HIGH) {
        priority = 'HIGH';
      } else {
        priority = 'MEDIUM';
      }
    }

    // Check upcoming deadlines
    const now = new Date();
    if (record.complianceDeadline) {
      const daysUntilDeadline = Math.ceil(
        (record.complianceDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysUntilDeadline < 0) {
        reasons.push('Compliance deadline passed');
        priority = 'CRITICAL';
      } else if (daysUntilDeadline <= 7) {
        reasons.push('Compliance deadline within 7 days');
        if (priority === 'LOW') priority = 'HIGH';
      } else if (daysUntilDeadline <= 30) {
        reasons.push('Compliance deadline within 30 days');
        if (priority === 'LOW') priority = 'MEDIUM';
      }
    }

    // Check assessment schedule
    const daysUntilAssessment = Math.ceil(
      (record.nextAssessmentDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntilAssessment < 0) {
      reasons.push('Assessment overdue');
      if (priority === 'LOW') priority = 'MEDIUM';
    } else if (daysUntilAssessment <= 3) {
      reasons.push('Assessment due soon');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check active alerts
    const criticalAlerts = record.activeAlerts.filter(
      alert => alert.severity === 'CRITICAL'
    ).length;
    
    if (criticalAlerts > 0) {
      reasons.push(`${criticalAlerts} critical alert(s)`);
      priority = 'CRITICAL';
    }

    // Check compliance score
    if (record.currentScore < 60) {
      reasons.push('Low compliance score');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check remediation status
    if (record.currentRemediationPlan && 
        record.currentRemediationPlan.status === RemediationStatus.FAILED) {
      reasons.push('Remediation failed');
      if (priority !== 'CRITICAL') priority = 'HIGH';
    }

    return {
      needsAttention: reasons.length > 0,
      reasons,
      priority
    };
  }

  /**
   * Calculate compliance trend
   */
  static calculateTrend(record: ComplianceRecord, periods: number = 12): {
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
    trendPercentage: number;
    dataPoints: { date: Date; score: number }[];
  } {
    const recentScores = record.scoreHistory
      .slice(-periods)
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    if (recentScores.length < 2) {
      return {
        trend: 'STABLE',
        trendPercentage: 0,
        dataPoints: recentScores
      };
    }

    const firstScore = recentScores[0]?.score || 0;
    const lastScore = recentScores[recentScores.length - 1]?.score || 0;
    const trendPercentage = ((lastScore - firstScore) / firstScore) * 100;

    let trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
    if (trendPercentage > 5) {
      trend = 'IMPROVING';
    } else if (trendPercentage < -5) {
      trend = 'DECLINING';
    } else {
      trend = 'STABLE';
    }

    return {
      trend,
      trendPercentage: Math.round(trendPercentage * 100) / 100,
      dataPoints: recentScores
    };
  }

  /**
   * Generate compliance dashboard data
   */
  static generateDashboardData(records: ComplianceRecord[]): {
    overallComplianceRate: number;
    statusDistribution: Record<ComplianceStatus, number>;
    riskDistribution: Record<RiskLevel, number>;
    upcomingDeadlines: ComplianceRecord[];
    criticalIssues: ComplianceRecord[];
    improvementOpportunities: ComplianceRecord[];
  } {
    const overallComplianceRate = this.calculateComplianceRate(records);
    
    const statusDistribution = records.reduce((acc, record) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {} as Record<ComplianceStatus, number>);

    const riskDistribution = records.reduce((acc, record) => {
      acc[record.currentRiskLevel] = (acc[record.currentRiskLevel] || 0) + 1;
      return acc;
    }, {} as Record<RiskLevel, number>);

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const upcomingDeadlines = records
      .filter(record => 
        record.complianceDeadline && 
        record.complianceDeadline <= thirtyDaysFromNow &&
        record.complianceDeadline > now
      )
      .sort((a, b) => {
        if (!a.complianceDeadline || !b.complianceDeadline) return 0;
        return a.complianceDeadline.getTime() - b.complianceDeadline.getTime();
      });

    const criticalIssues = records.filter(record =>
      record.status === ComplianceStatus.NON_COMPLIANT ||
      record.currentRiskLevel === RiskLevel.CRITICAL ||
      record.activeAlerts.some(alert => alert.severity === 'CRITICAL')
    );

    const improvementOpportunities = records.filter(record =>
      record.currentScore < record.targetScore &&
      record.status !== ComplianceStatus.NON_COMPLIANT
    );

    return {
      overallComplianceRate,
      statusDistribution,
      riskDistribution,
      upcomingDeadlines,
      criticalIssues,
      improvementOpportunities
    };
  }

  /**
   * Format compliance status for display
   */
  static formatStatus(status: ComplianceStatus): string {
    return status.replace(/_/g, ' ').toLowerCase()
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Get recommended actions for compliance record
   */
  static getRecommendedActions(record: ComplianceRecord): string[] {
    const actions: string[] = [];

    if (record.status === ComplianceStatus.NON_COMPLIANT) {
      actions.push('Initiate immediate remediation plan');
      actions.push('Conduct root cause analysis');
    }

    if (record.currentScore < record.targetScore) {
      actions.push('Develop improvement plan to reach target score');
    }

    const now = new Date();
    if (record.complianceDeadline) {
      const daysUntilDeadline = Math.ceil(
        (record.complianceDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysUntilDeadline <= 30) {
        actions.push('Prioritize compliance activities to meet deadline');
      }
    }

    if (record.evidenceCompleteness < 80) {
      actions.push('Complete evidence collection');
    }

    if (record.activeAlerts.length > 0) {
      actions.push('Address active compliance alerts');
    }

    const daysUntilAssessment = Math.ceil(
      (record.nextAssessmentDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntilAssessment <= 7) {
      actions.push('Prepare for upcoming compliance assessment');
    }

    return actions;
  }
}

export default {
  ComplianceType,
  ComplianceStatus,
  RiskLevel,
  ComplianceFrequency,
  RemediationStatus,
  ComplianceUtils
};