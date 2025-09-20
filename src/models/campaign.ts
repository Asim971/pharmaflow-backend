/**
 * Marketing Campaign Model - T004: Core Entity Models Agent
 * 
 * Comprehensive pharmaceutical marketing campaign management system with multi-channel
 * automation, customer segmentation, ROI tracking, and regulatory compliance for
 * Bangladesh pharmaceutical marketing operations.
 * 
 * This model represents marketing campaign lifecycle management with pharmaceutical
 * industry-specific considerations, DGDA compliance, and integration with CRM entities.
 */

import { AuditableEntity } from './audit-trail';

export enum CampaignType {
  PRODUCT_LAUNCH = 'PRODUCT_LAUNCH',
  BRAND_AWARENESS = 'BRAND_AWARENESS',
  LEAD_GENERATION = 'LEAD_GENERATION',
  CUSTOMER_RETENTION = 'CUSTOMER_RETENTION',
  EDUCATIONAL = 'EDUCATIONAL',
  PROMOTIONAL = 'PROMOTIONAL',
  SEASONAL = 'SEASONAL',
  CONFERENCE_MARKETING = 'CONFERENCE_MARKETING',
  DIGITAL_MARKETING = 'DIGITAL_MARKETING',
  DIRECT_MAIL = 'DIRECT_MAIL',
  WEBINAR = 'WEBINAR',
  MEDICAL_SYMPOSIUM = 'MEDICAL_SYMPOSIUM',
  TENDER_CAMPAIGN = 'TENDER_CAMPAIGN',
  RELATIONSHIP_BUILDING = 'RELATIONSHIP_BUILDING'
}

export enum CampaignStatus {
  DRAFT = 'DRAFT',
  PLANNED = 'PLANNED',
  APPROVED = 'APPROVED',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

export enum ChannelType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PHONE_CALL = 'PHONE_CALL',
  DIRECT_MAIL = 'DIRECT_MAIL',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  WEBSITE = 'WEBSITE',
  WEBINAR = 'WEBINAR',
  CONFERENCE = 'CONFERENCE',
  TRADE_SHOW = 'TRADE_SHOW',
  PRINT_MEDIA = 'PRINT_MEDIA',
  RADIO = 'RADIO',
  TELEVISION = 'TELEVISION',
  OUTDOOR_ADVERTISING = 'OUTDOOR_ADVERTISING',
  IN_PERSON_MEETING = 'IN_PERSON_MEETING',
  MEDICAL_REPRESENTATIVE = 'MEDICAL_REPRESENTATIVE'
}

export enum SegmentationType {
  DEMOGRAPHIC = 'DEMOGRAPHIC',
  GEOGRAPHIC = 'GEOGRAPHIC',
  BEHAVIORAL = 'BEHAVIORAL',
  PSYCHOGRAPHIC = 'PSYCHOGRAPHIC',
  PROFESSIONAL = 'PROFESSIONAL',
  PURCHASE_HISTORY = 'PURCHASE_HISTORY',
  ENGAGEMENT_LEVEL = 'ENGAGEMENT_LEVEL',
  CUSTOMER_VALUE = 'CUSTOMER_VALUE',
  MEDICAL_SPECIALTY = 'MEDICAL_SPECIALTY',
  INSTITUTION_TYPE = 'INSTITUTION_TYPE'
}

export enum CampaignObjective {
  INCREASE_SALES = 'INCREASE_SALES',
  GENERATE_LEADS = 'GENERATE_LEADS',
  BUILD_AWARENESS = 'BUILD_AWARENESS',
  EDUCATE_MARKET = 'EDUCATE_MARKET',
  LAUNCH_PRODUCT = 'LAUNCH_PRODUCT',
  RETAIN_CUSTOMERS = 'RETAIN_CUSTOMERS',
  MARKET_PENETRATION = 'MARKET_PENETRATION',
  COMPETITIVE_RESPONSE = 'COMPETITIVE_RESPONSE',
  RELATIONSHIP_BUILDING = 'RELATIONSHIP_BUILDING',
  COMPLIANCE_COMMUNICATION = 'COMPLIANCE_COMMUNICATION'
}

export enum MessageStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  OPENED = 'OPENED',
  CLICKED = 'CLICKED',
  RESPONDED = 'RESPONDED',
  BOUNCED = 'BOUNCED',
  FAILED = 'FAILED',
  UNSUBSCRIBED = 'UNSUBSCRIBED'
}

export interface CampaignBudget {
  /** Total budget */
  totalBudget: number;
  /** Currency */
  currency: string;
  /** Budget breakdown by channel */
  channelBudgets: {
    channel: ChannelType;
    allocatedBudget: number;
    spentAmount: number;
    remainingBudget: number;
  }[];
  /** Budget breakdown by activity */
  activityBudgets: {
    activity: string;
    budgetCategory: 'CREATIVE' | 'MEDIA' | 'PRODUCTION' | 'PERSONNEL' | 'TECHNOLOGY' | 'OTHER';
    allocatedBudget: number;
    spentAmount: number;
  }[];
  /** Cost per acquisition target */
  targetCPA?: number;
  /** Return on investment target */
  targetROI: number;
}

export interface CustomerSegment {
  /** Segment ID */
  segmentId: string;
  /** Segment name */
  segmentName: string;
  /** Segment description */
  description?: string;
  /** Segmentation type */
  segmentationType: SegmentationType;
  /** Segmentation criteria */
  criteria: {
    field: string;
    operator: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS' | 'NOT_CONTAINS' | 'GREATER_THAN' | 'LESS_THAN' | 'IN' | 'NOT_IN';
    value: any;
    logicalOperator?: 'AND' | 'OR';
  }[];
  /** Customer count */
  customerCount: number;
  /** Estimated reach */
  estimatedReach: number;
  /** Segment characteristics */
  characteristics: {
    characteristic: string;
    value: string;
    prevalence: number;
  }[];
  /** Target personas */
  targetPersonas: {
    personaName: string;
    demographics: Record<string, any>;
    preferences: Record<string, any>;
    behaviors: Record<string, any>;
  }[];
}

export interface CampaignMessage {
  /** Message ID */
  messageId: string;
  /** Message name */
  messageName: string;
  /** Channel */
  channel: ChannelType;
  /** Message content */
  content: {
    subject?: string;
    headline?: string;
    body: string;
    callToAction: string;
    attachments?: {
      fileName: string;
      fileType: string;
      fileSize: number;
      filePath: string;
    }[];
  };
  /** Message template */
  templateId?: string;
  /** Personalization */
  personalization: {
    field: string;
    defaultValue: string;
  }[];
  /** A/B testing */
  abTestVariants?: {
    variantId: string;
    variantName: string;
    content: any;
    trafficPercentage: number;
  }[];
  /** Compliance approval */
  complianceApproval: {
    required: boolean;
    approvedBy?: string;
    approvalDate?: Date;
    approvalComments?: string;
  };
  /** Legal review */
  legalReview: {
    required: boolean;
    reviewedBy?: string;
    reviewDate?: Date;
    reviewComments?: string;
    approved: boolean;
  };
}

export interface CampaignExecution {
  /** Execution ID */
  executionId: string;
  /** Message ID */
  messageId: string;
  /** Target segment */
  targetSegmentId: string;
  /** Channel */
  channel: ChannelType;
  /** Scheduled date */
  scheduledDate: Date;
  /** Actual send date */
  actualSendDate?: Date;
  /** Recipients */
  recipients: {
    customerId: string;
    customerName: string;
    contactInfo: {
      email?: string;
      phone?: string;
      address?: string;
    };
    personalizationData: Record<string, any>;
    deliveryStatus: MessageStatus;
    deliveryTime?: Date;
    engagementActions: {
      actionType: 'OPEN' | 'CLICK' | 'DOWNLOAD' | 'FORWARD' | 'REPLY' | 'UNSUBSCRIBE';
      actionTime: Date;
      details?: string;
    }[];
  }[];
  /** Execution status */
  executionStatus: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  /** Delivery statistics */
  deliveryStats: {
    totalSent: number;
    delivered: number;
    bounced: number;
    failed: number;
    deliveryRate: number;
  };
  /** Engagement statistics */
  engagementStats: {
    opened: number;
    clicked: number;
    responded: number;
    unsubscribed: number;
    openRate: number;
    clickRate: number;
    responseRate: number;
  };
}

export interface CampaignMetrics {
  /** Performance metrics */
  performance: {
    totalReach: number;
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    conversionRate: number;
    clickThroughRate: number;
    engagementRate: number;
    costPerClick: number;
    costPerConversion: number;
    returnOnInvestment: number;
  };
  /** Channel performance */
  channelPerformance: {
    [key in ChannelType]?: {
      reach: number;
      impressions: number;
      clicks: number;
      conversions: number;
      cost: number;
      roi: number;
    };
  };
  /** Lead generation */
  leadGeneration: {
    totalLeads: number;
    qualifiedLeads: number;
    leadQualificationRate: number;
    leadToOpportunityRate: number;
    leadToCustomerRate: number;
    averageLeadValue: number;
  };
  /** Customer acquisition */
  customerAcquisition: {
    newCustomers: number;
    acquisitionCost: number;
    customerLifetimeValue: number;
    paybackPeriod: number;
  };
  /** Revenue impact */
  revenueImpact: {
    directRevenue: number;
    attributedRevenue: number;
    pipelineValue: number;
    revenueGrowth: number;
  };
  /** Engagement analysis */
  engagementAnalysis: {
    averageEngagementScore: number;
    topEngagingContent: {
      contentId: string;
      engagementScore: number;
      interactions: number;
    }[];
    audienceGrowth: number;
  };
}

export interface ComplianceReview {
  /** Review ID */
  reviewId: string;
  /** Review type */
  reviewType: 'CONTENT_REVIEW' | 'REGULATORY_REVIEW' | 'LEGAL_REVIEW' | 'ETHICAL_REVIEW';
  /** Reviewer */
  reviewer: string;
  /** Review date */
  reviewDate: Date;
  /** Review status */
  reviewStatus: 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CONDITIONAL_APPROVAL';
  /** Review comments */
  comments?: string;
  /** Compliance issues */
  complianceIssues: {
    issueType: 'DGDA_REGULATION' | 'ADVERTISING_STANDARD' | 'CONTENT_ACCURACY' | 'ETHICAL_CONCERN' | 'LEGAL_RISK';
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    resolution?: string;
    resolved: boolean;
  }[];
  /** Approval conditions */
  approvalConditions?: string[];
  /** Next review date */
  nextReviewDate?: Date;
}

export interface PharmaceuticalCampaign extends AuditableEntity {
  /** Unique campaign identifier */
  id: string;
  
  /** Basic information */
  campaignCode: string;
  /** Campaign name */
  campaignName: string;
  /** Campaign description */
  description?: string;
  /** Campaign type */
  campaignType: CampaignType;
  /** Campaign status */
  status: CampaignStatus;
  
  /** Company and product association */
  companyId: string;
  /** Associated products */
  productIds: string[];
  /** Primary product focus */
  primaryProductId?: string;
  /** Business unit */
  businessUnit?: string;
  /** Therapeutic area */
  therapeuticArea?: string;
  
  /** Campaign objectives and strategy */
  /** Primary objective */
  primaryObjective: CampaignObjective;
  /** Secondary objectives */
  secondaryObjectives: CampaignObjective[];
  /** Key performance indicators */
  kpis: {
    kpiName: string;
    targetValue: number;
    currentValue: number;
    unit: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];
  /** Success criteria */
  successCriteria: {
    criteria: string;
    targetValue: number;
    currentValue: number;
    achieved: boolean;
  }[];
  
  /** Timeline and scheduling */
  /** Campaign start date */
  startDate: Date;
  /** Campaign end date */
  endDate: Date;
  /** Planning start date */
  planningStartDate?: Date;
  /** Actual start date */
  actualStartDate?: Date;
  /** Actual end date */
  actualEndDate?: Date;
  /** Campaign duration (days) */
  duration: number;
  
  /** Target audience */
  /** Target segments */
  targetSegments: CustomerSegment[];
  /** Total target audience size */
  totalTargetAudience: number;
  /** Geographic targeting */
  geographicTargeting: {
    countries: string[];
    regions: string[];
    cities: string[];
    excludedAreas?: string[];
  };
  /** Professional targeting */
  professionalTargeting: {
    specialties: string[];
    institutionTypes: string[];
    experienceLevels: string[];
    prescribingPatterns?: string[];
  };
  
  /** Budget and costs */
  budget: CampaignBudget;
  /** Actual spend */
  actualSpend: number;
  /** Budget utilization */
  budgetUtilization: number;
  /** Cost tracking */
  costTracking: {
    date: Date;
    category: string;
    amount: number;
    description: string;
    approvedBy?: string;
  }[];
  
  /** Campaign content and messaging */
  /** Campaign messages */
  messages: CampaignMessage[];
  /** Brand guidelines compliance */
  brandCompliance: {
    guidelinesVersion: string;
    complianceScore: number;
    violations: string[];
    approvedAssets: string[];
  };
  /** Creative assets */
  creativeAssets: {
    assetId: string;
    assetType: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'INTERACTIVE';
    assetName: string;
    filePath: string;
    usageRights: string;
    expiryDate?: Date;
    approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  }[];
  
  /** Channel strategy */
  /** Campaign channels */
  channels: {
    channel: ChannelType;
    priority: 'PRIMARY' | 'SECONDARY' | 'SUPPORTING';
    budgetAllocation: number;
    expectedReach: number;
    actualReach?: number;
    channelStrategy: string;
    channelManager?: string;
  }[];
  /** Multi-channel coordination */
  channelCoordination: {
    sequenceOrder: number;
    channel: ChannelType;
    dependsOn?: ChannelType[];
    timingOffset: number;
    coordinationRules: string[];
  }[];
  
  /** Execution and delivery */
  /** Campaign executions */
  executions: CampaignExecution[];
  /** Automation workflows */
  automationWorkflows: {
    workflowId: string;
    workflowName: string;
    trigger: string;
    actions: {
      actionType: string;
      parameters: Record<string, any>;
      delay?: number;
    }[];
    isActive: boolean;
  }[];
  /** Delivery schedule */
  deliverySchedule: {
    scheduleId: string;
    channel: ChannelType;
    messageId: string;
    segmentId: string;
    scheduledDate: Date;
    status: 'SCHEDULED' | 'DELIVERED' | 'FAILED' | 'CANCELLED';
  }[];
  
  /** Performance tracking */
  /** Campaign metrics */
  metrics: CampaignMetrics;
  /** Real-time tracking */
  realTimeTracking: {
    lastUpdated: Date;
    currentReach: number;
    currentEngagement: number;
    currentConversions: number;
    trendingMetrics: {
      metric: string;
      value: number;
      trend: 'UP' | 'DOWN' | 'STABLE';
      changePercentage: number;
    }[];
  };
  
  /** Lead and opportunity management */
  /** Generated leads */
  generatedLeads: {
    leadId: string;
    source: string;
    channel: ChannelType;
    generationDate: Date;
    leadScore: number;
    status: string;
    followUpRequired: boolean;
  }[];
  /** Opportunities created */
  opportunitiesCreated: {
    opportunityId: string;
    leadId?: string;
    channel: ChannelType;
    creationDate: Date;
    expectedValue: number;
    stage: string;
  }[];
  
  /** Compliance and regulatory */
  /** Compliance reviews */
  complianceReviews: ComplianceReview[];
  /** DGDA compliance */
  dgdaCompliance: {
    required: boolean;
    approvalNumber?: string;
    approvalDate?: Date;
    expiryDate?: Date;
    restrictions?: string[];
  };
  /** Legal clearance */
  legalClearance: {
    required: boolean;
    clearedBy?: string;
    clearanceDate?: Date;
    conditions?: string[];
  };
  /** Medical review */
  medicalReview: {
    required: boolean;
    reviewedBy?: string;
    reviewDate?: Date;
    medicalAccuracy: boolean;
    scientificEvidence: string[];
  };
  
  /** Team and resources */
  /** Campaign team */
  campaignTeam: {
    userId: string;
    userName: string;
    role: 'CAMPAIGN_MANAGER' | 'CREATIVE_DIRECTOR' | 'MEDIA_PLANNER' | 'ANALYST' | 'COORDINATOR' | 'SPECIALIST';
    responsibilities: string[];
    involvement: 'FULL_TIME' | 'PART_TIME' | 'CONSULTANT';
  }[];
  /** External agencies */
  externalAgencies: {
    agencyId: string;
    agencyName: string;
    serviceType: 'CREATIVE' | 'MEDIA' | 'DIGITAL' | 'PR' | 'RESEARCH' | 'PRODUCTION';
    contactPerson: string;
    contractValue: number;
    deliverables: string[];
  }[];
  
  /** Integration and dependencies */
  /** CRM integration */
  crmIntegration: {
    syncEnabled: boolean;
    lastSyncDate?: Date;
    syncedEntities: string[];
    syncErrors?: string[];
  };
  /** External systems */
  externalSystems: {
    systemName: string;
    integrationType: 'API' | 'FILE_TRANSFER' | 'WEBHOOK' | 'MANUAL';
    dataFlowDirection: 'INBOUND' | 'OUTBOUND' | 'BIDIRECTIONAL';
    lastSyncDate?: Date;
  }[];
  
  /** Analysis and reporting */
  /** Campaign analysis */
  campaignAnalysis: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
    lessonsLearned: string[];
    recommendations: string[];
  };
  /** Competitive analysis */
  competitiveAnalysis: {
    competitorCampaigns: {
      competitor: string;
      campaignName: string;
      estimatedBudget: number;
      channels: ChannelType[];
      keyMessages: string[];
      effectiveness: 'LOW' | 'MEDIUM' | 'HIGH';
    }[];
    marketResponse: string;
    competitiveAdvantage: string[];
  };
  
  /** System metadata */
  isActive: boolean;
  /** Campaign priority */
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateCampaignRequest {
  /** Basic information */
  campaignName: string;
  description?: string;
  campaignType: CampaignType;
  
  /** Company and products */
  companyId: string;
  productIds: string[];
  primaryProductId?: string;
  
  /** Objectives */
  primaryObjective: CampaignObjective;
  secondaryObjectives?: CampaignObjective[];
  
  /** Timeline */
  startDate: Date;
  endDate: Date;
  
  /** Budget */
  totalBudget: number;
  currency: string;
  targetROI: number;
  
  /** Target audience */
  targetSegments: {
    segmentName: string;
    segmentationType: SegmentationType;
    criteria: any[];
  }[];
  
  /** Channels */
  channels: {
    channel: ChannelType;
    priority: 'PRIMARY' | 'SECONDARY' | 'SUPPORTING';
    budgetAllocation: number;
  }[];
  
  /** Team */
  campaignManager: string;
  teamMembers?: {
    userId: string;
    role: string;
  }[];
  
  /** Created by */
  createdBy: string;
}

export interface UpdateCampaignRequest {
  /** Basic updates */
  campaignName?: string;
  description?: string;
  status?: CampaignStatus;
  
  /** Timeline updates */
  startDate?: Date;
  endDate?: Date;
  
  /** Budget updates */
  totalBudget?: number;
  targetROI?: number;
  
  /** Performance updates */
  kpis?: {
    kpiName: string;
    currentValue: number;
  }[];
  
  /** Team updates */
  campaignTeam?: {
    userId: string;
    role: string;
    responsibilities: string[];
  }[];
  
  /** Tags and metadata */
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface CampaignQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by campaign type */
  campaignType?: CampaignType;
  /** Filter by status */
  status?: CampaignStatus;
  /** Filter by objective */
  objective?: CampaignObjective;
  /** Filter by product */
  productId?: string;
  /** Filter by campaign manager */
  campaignManager?: string;
  /** Filter by date range */
  dateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by budget range */
  budgetRange?: {
    min: number;
    max: number;
  };
  /** Filter by performance */
  performanceRange?: {
    minROI: number;
    maxROI: number;
  };
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'campaignName' | 'startDate' | 'endDate' | 'totalBudget' | 'status' | 'roi';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Campaign model utility functions
 */
export class CampaignUtils {
  /**
   * Generate campaign code
   */
  static generateCampaignCode(
    campaignType: CampaignType,
    companyId: string,
    year: number,
    sequence: number
  ): string {
    const typeCode = campaignType.substring(0, 3).toUpperCase();
    const companyCode = companyId.substring(0, 3).toUpperCase();
    const yearCode = year.toString().substring(2);
    const sequenceStr = sequence.toString().padStart(3, '0');
    
    return `${typeCode}-${companyCode}-${yearCode}-${sequenceStr}`;
  }

  /**
   * Calculate campaign ROI
   */
  static calculateROI(campaign: PharmaceuticalCampaign): number {
    const totalRevenue = campaign.metrics.revenueImpact.directRevenue + 
                        campaign.metrics.revenueImpact.attributedRevenue;
    const totalSpend = campaign.actualSpend;
    
    if (totalSpend === 0) return 0;
    
    return Math.round(((totalRevenue - totalSpend) / totalSpend) * 100);
  }

  /**
   * Calculate campaign effectiveness score
   */
  static calculateEffectivenessScore(campaign: PharmaceuticalCampaign): number {
    let score = 0;
    let maxScore = 0;

    // ROI performance (30% weight)
    const roi = this.calculateROI(campaign);
    const roiScore = Math.min(Math.max(roi, 0), 200) / 2; // Normalize to 0-100
    score += roiScore * 0.30;
    maxScore += 30;

    // Conversion rate (25% weight)
    const conversionRate = campaign.metrics.performance.conversionRate;
    score += Math.min(conversionRate * 10, 100) * 0.25;
    maxScore += 25;

    // Engagement rate (20% weight)
    const engagementRate = campaign.metrics.performance.engagementRate;
    score += Math.min(engagementRate * 5, 100) * 0.20;
    maxScore += 20;

    // Budget efficiency (15% weight)
    const budgetEfficiency = (1 - (campaign.actualSpend / campaign.budget.totalBudget)) * 100;
    score += Math.max(budgetEfficiency, 0) * 0.15;
    maxScore += 15;

    // KPI achievement (10% weight)
    const achievedKPIs = campaign.kpis.filter(kpi => kpi.currentValue >= kpi.targetValue).length;
    const totalKPIs = campaign.kpis.length;
    const kpiScore = totalKPIs > 0 ? (achievedKPIs / totalKPIs) * 100 : 50;
    score += kpiScore * 0.10;
    maxScore += 10;

    return Math.round((score / maxScore) * 100);
  }

  /**
   * Get campaign status color for UI
   */
  static getStatusColor(status: CampaignStatus): string {
    const colorMap: Record<CampaignStatus, string> = {
      [CampaignStatus.DRAFT]: '#6B7280',
      [CampaignStatus.PLANNED]: '#3B82F6',
      [CampaignStatus.APPROVED]: '#10B981',
      [CampaignStatus.ACTIVE]: '#059669',
      [CampaignStatus.PAUSED]: '#F59E0B',
      [CampaignStatus.COMPLETED]: '#8B5CF6',
      [CampaignStatus.CANCELLED]: '#EF4444',
      [CampaignStatus.UNDER_REVIEW]: '#F97316'
    };
    
    return colorMap[status] || '#6B7280';
  }

  /**
   * Calculate channel effectiveness
   */
  static calculateChannelEffectiveness(campaign: PharmaceuticalCampaign): {
    channel: ChannelType;
    effectiveness: number;
    roi: number;
    reach: number;
    engagement: number;
  }[] {
    return Object.entries(campaign.metrics.channelPerformance).map(([channel, performance]) => {
      if (!performance) return { 
        channel: channel as ChannelType, 
        effectiveness: 0, 
        roi: 0, 
        reach: 0, 
        engagement: 0 
      };

      const roi = performance.cost > 0 ? 
        ((performance.conversions * 1000 - performance.cost) / performance.cost) * 100 : 0;
      
      const engagement = performance.impressions > 0 ? 
        (performance.clicks / performance.impressions) * 100 : 0;
      
      const effectiveness = (roi * 0.4) + (engagement * 0.3) + 
                           (performance.reach / 1000 * 0.3);
      
      return {
        channel: channel as ChannelType,
        effectiveness: Math.round(effectiveness),
        roi: Math.round(roi),
        reach: performance.reach,
        engagement: Math.round(engagement * 100) / 100
      };
    }).sort((a, b) => b.effectiveness - a.effectiveness);
  }

  /**
   * Get campaign health status
   */
  static getCampaignHealth(campaign: PharmaceuticalCampaign): {
    health: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR' | 'CRITICAL';
    score: number;
    issues: string[];
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    
    const effectivenessScore = this.calculateEffectivenessScore(campaign);
    const roi = this.calculateROI(campaign);
    const budgetUtilization = campaign.budgetUtilization;
    
    // Check for issues
    if (roi < 0) {
      issues.push('Negative ROI');
      recommendations.push('Review campaign strategy and optimize spending');
    }
    
    if (budgetUtilization > 90) {
      issues.push('Budget overrun risk');
      recommendations.push('Monitor spending closely and consider reallocation');
    }
    
    if (campaign.metrics.performance.conversionRate < 1) {
      issues.push('Low conversion rate');
      recommendations.push('Improve targeting and message relevance');
    }
    
    const now = new Date();
    const campaignProgress = ((now.getTime() - campaign.startDate.getTime()) / 
                             (campaign.endDate.getTime() - campaign.startDate.getTime())) * 100;
    
    if (campaignProgress > 50 && effectivenessScore < 60) {
      issues.push('Below-average performance at mid-campaign');
      recommendations.push('Consider campaign optimization or strategy pivot');
    }
    
    // Determine health
    let health: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'POOR' | 'CRITICAL';
    if (effectivenessScore >= 90) health = 'EXCELLENT';
    else if (effectivenessScore >= 75) health = 'GOOD';
    else if (effectivenessScore >= 60) health = 'AVERAGE';
    else if (effectivenessScore >= 40) health = 'POOR';
    else health = 'CRITICAL';
    
    return {
      health,
      score: effectivenessScore,
      issues,
      recommendations
    };
  }

  /**
   * Calculate cost per acquisition
   */
  static calculateCPA(campaign: PharmaceuticalCampaign): number {
    const totalSpend = campaign.actualSpend;
    const conversions = campaign.metrics.performance.totalConversions;
    
    return conversions > 0 ? Math.round(totalSpend / conversions) : 0;
  }

  /**
   * Get audience insights
   */
  static getAudienceInsights(campaign: PharmaceuticalCampaign): {
    totalReach: number;
    segmentPerformance: {
      segmentName: string;
      reach: number;
      engagement: number;
      conversions: number;
      effectiveness: number;
    }[];
    topPerformingSegments: string[];
    underPerformingSegments: string[];
  } {
    const totalReach = campaign.metrics.performance.totalReach;
    
    // This is simplified - in real implementation, you'd have detailed segment performance data
    const segmentPerformance = campaign.targetSegments.map(segment => ({
      segmentName: segment.segmentName,
      reach: Math.round(totalReach * (segment.customerCount / campaign.totalTargetAudience)),
      engagement: Math.random() * 10, // Placeholder
      conversions: Math.random() * 100, // Placeholder
      effectiveness: Math.random() * 100 // Placeholder
    }));
    
    const sortedSegments = [...segmentPerformance].sort((a, b) => b.effectiveness - a.effectiveness);
    const topPerformingSegments = sortedSegments.slice(0, 3).map(s => s.segmentName);
    const underPerformingSegments = sortedSegments.slice(-2).map(s => s.segmentName);
    
    return {
      totalReach,
      segmentPerformance,
      topPerformingSegments,
      underPerformingSegments
    };
  }

  /**
   * Format budget for display
   */
  static formatBudget(amount: number, currency: string = 'BDT'): string {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Validate campaign data
   */
  static validateCampaign(campaign: Partial<PharmaceuticalCampaign>): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!campaign.campaignName || campaign.campaignName.trim().length === 0) {
      errors.push('Campaign name is required');
    }

    if (!campaign.companyId || campaign.companyId.trim().length === 0) {
      errors.push('Company ID is required');
    }

    if (!campaign.startDate) {
      errors.push('Start date is required');
    }

    if (!campaign.endDate) {
      errors.push('End date is required');
    }

    if (campaign.startDate && campaign.endDate && campaign.startDate >= campaign.endDate) {
      errors.push('End date must be after start date');
    }

    if (!campaign.budget?.totalBudget || campaign.budget.totalBudget <= 0) {
      errors.push('Total budget must be greater than 0');
    }

    if (!campaign.targetSegments || campaign.targetSegments.length === 0) {
      errors.push('At least one target segment is required');
    }

    if (!campaign.channels || campaign.channels.length === 0) {
      errors.push('At least one channel is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get recommended optimizations
   */
  static getRecommendedOptimizations(campaign: PharmaceuticalCampaign): string[] {
    const optimizations: string[] = [];
    const health = this.getCampaignHealth(campaign);
    
    if (health.health === 'POOR' || health.health === 'CRITICAL') {
      optimizations.push('Consider pausing underperforming channels');
      optimizations.push('Revise targeting criteria');
      optimizations.push('Test new creative assets');
    }
    
    const channelEffectiveness = this.calculateChannelEffectiveness(campaign);
    const worstChannel = channelEffectiveness[channelEffectiveness.length - 1];
    
    if (worstChannel && worstChannel.effectiveness < 30) {
      optimizations.push(`Consider reducing budget allocation for ${worstChannel.channel}`);
    }
    
    if (campaign.metrics.performance.conversionRate < 2) {
      optimizations.push('Improve landing page experience');
      optimizations.push('Optimize call-to-action messaging');
    }
    
    if (campaign.budgetUtilization > 85) {
      optimizations.push('Monitor remaining budget carefully');
      optimizations.push('Focus spending on highest-performing channels');
    }
    
    return optimizations;
  }
}

export default {
  CampaignType,
  CampaignStatus,
  ChannelType,
  SegmentationType,
  CampaignObjective,
  MessageStatus,
  CampaignUtils
};