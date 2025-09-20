/**
 * Sales Pipeline Model - T004: Core Entity Models Agent
 * 
 * Comprehensive pharmaceutical sales pipeline management system with opportunity tracking,
 * deal progression, sales forecasting, and conversion analytics. Designed specifically
 * for Bangladesh pharmaceutical sales operations with DGDA compliance integration.
 * 
 * This model represents the complete sales lifecycle from lead generation to deal closure
 * with pharmaceutical industry-specific considerations and regulatory compliance.
 */

import { AuditableEntity } from './audit-trail';

export enum LeadSource {
  REFERRAL = 'REFERRAL',
  COLD_CALL = 'COLD_CALL',
  MARKETING_CAMPAIGN = 'MARKETING_CAMPAIGN',
  WEBSITE_INQUIRY = 'WEBSITE_INQUIRY',
  TRADE_SHOW = 'TRADE_SHOW',
  MEDICAL_CONFERENCE = 'MEDICAL_CONFERENCE',
  TENDER_OPPORTUNITY = 'TENDER_OPPORTUNITY',
  EXISTING_CUSTOMER = 'EXISTING_CUSTOMER',
  PARTNER_REFERRAL = 'PARTNER_REFERRAL',
  DIGITAL_MARKETING = 'DIGITAL_MARKETING',
  DIRECT_MAIL = 'DIRECT_MAIL',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  GOVERNMENT_TENDER = 'GOVERNMENT_TENDER',
  HOSPITAL_PROCUREMENT = 'HOSPITAL_PROCUREMENT',
  PHARMACY_NETWORK = 'PHARMACY_NETWORK'
}

export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  UNQUALIFIED = 'UNQUALIFIED',
  CONVERTED = 'CONVERTED',
  LOST = 'LOST',
  DORMANT = 'DORMANT',
  FOLLOW_UP = 'FOLLOW_UP'
}

export enum OpportunityStage {
  PROSPECTING = 'PROSPECTING',
  QUALIFICATION = 'QUALIFICATION',
  NEEDS_ANALYSIS = 'NEEDS_ANALYSIS',
  PROPOSAL_DEVELOPMENT = 'PROPOSAL_DEVELOPMENT',
  PRICING_NEGOTIATION = 'PRICING_NEGOTIATION',
  REGULATORY_APPROVAL = 'REGULATORY_APPROVAL',
  CONTRACT_NEGOTIATION = 'CONTRACT_NEGOTIATION',
  FINAL_APPROVAL = 'FINAL_APPROVAL',
  CLOSED_WON = 'CLOSED_WON',
  CLOSED_LOST = 'CLOSED_LOST',
  ON_HOLD = 'ON_HOLD',
  CANCELLED = 'CANCELLED'
}

export enum DealType {
  NEW_BUSINESS = 'NEW_BUSINESS',
  UPSELL = 'UPSELL',
  CROSS_SELL = 'CROSS_SELL',
  RENEWAL = 'RENEWAL',
  REPLACEMENT = 'REPLACEMENT',
  TENDER_BID = 'TENDER_BID',
  GOVERNMENT_CONTRACT = 'GOVERNMENT_CONTRACT',
  HOSPITAL_CONTRACT = 'HOSPITAL_CONTRACT',
  DISTRIBUTOR_AGREEMENT = 'DISTRIBUTOR_AGREEMENT',
  BULK_ORDER = 'BULK_ORDER'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum CompetitorPosition {
  LEADER = 'LEADER',
  CHALLENGER = 'CHALLENGER',
  FOLLOWER = 'FOLLOWER',
  NICHE = 'NICHE',
  UNKNOWN = 'UNKNOWN'
}

export enum LossReason {
  PRICE = 'PRICE',
  COMPETITOR = 'COMPETITOR',
  NO_BUDGET = 'NO_BUDGET',
  NO_DECISION = 'NO_DECISION',
  TIMING = 'TIMING',
  PRODUCT_FIT = 'PRODUCT_FIT',
  REGULATORY_ISSUES = 'REGULATORY_ISSUES',
  RELATIONSHIP = 'RELATIONSHIP',
  TECHNICAL_REQUIREMENTS = 'TECHNICAL_REQUIREMENTS',
  COMPANY_POLICY = 'COMPANY_POLICY',
  OTHER = 'OTHER'
}

export interface LeadQualification {
  /** Budget information */
  budgetRange?: {
    min: number;
    max: number;
    currency: string;
  };
  /** Authority to purchase */
  hasAuthority: boolean;
  /** Decision makers */
  decisionMakers: {
    name: string;
    role: string;
    influence: 'HIGH' | 'MEDIUM' | 'LOW';
    contactInfo?: string;
  }[];
  /** Need urgency */
  needUrgency: 'IMMEDIATE' | 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM';
  /** Timeline */
  timeline?: {
    decisionDate?: Date;
    implementationDate?: Date;
    contractStartDate?: Date;
  };
  /** Qualification score (0-100) */
  qualificationScore: number;
  /** Qualification criteria met */
  criteriaMet: {
    criteria: string;
    met: boolean;
    weight: number;
  }[];
}

export interface CompetitorAnalysis {
  /** Competitor ID */
  competitorId: string;
  /** Competitor name */
  competitorName: string;
  /** Products competing */
  competingProducts: string[];
  /** Competitive position */
  position: CompetitorPosition;
  /** Strengths */
  strengths: string[];
  /** Weaknesses */
  weaknesses: string[];
  /** Pricing information */
  pricingInfo?: {
    approximatePrice: number;
    pricingModel: string;
    discountStrategy?: string;
  };
  /** Market share */
  marketShare?: number;
  /** Competitive threat level */
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  /** Counter strategy */
  counterStrategy?: string;
}

export interface SalesActivity {
  /** Activity ID */
  activityId: string;
  /** Activity type */
  activityType: 'CALL' | 'MEETING' | 'EMAIL' | 'PRESENTATION' | 'DEMO' | 'PROPOSAL' | 'NEGOTIATION' | 'FOLLOW_UP';
  /** Activity date */
  activityDate: Date;
  /** Duration in minutes */
  duration?: number;
  /** Participants */
  participants: {
    name: string;
    role: string;
    company: string;
    isDecisionMaker: boolean;
  }[];
  /** Activity outcome */
  outcome: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'NO_OUTCOME';
  /** Next steps */
  nextSteps: string[];
  /** Notes */
  notes?: string;
  /** Documents shared */
  documentsShared?: string[];
  /** Follow-up required */
  followUpRequired: boolean;
  /** Follow-up date */
  followUpDate?: Date;
  /** Activity score impact */
  scoreImpact: number;
}

export interface ProposalDetails {
  /** Proposal ID */
  proposalId: string;
  /** Proposal version */
  proposalVersion: string;
  /** Products proposed */
  proposedProducts: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    discount?: number;
    specifications?: string;
  }[];
  /** Total proposal value */
  totalValue: number;
  /** Pricing strategy */
  pricingStrategy: 'STANDARD' | 'VOLUME_DISCOUNT' | 'COMPETITIVE' | 'STRATEGIC' | 'TENDER_BASED';
  /** Payment terms */
  paymentTerms: {
    termType: 'NET_30' | 'NET_60' | 'NET_90' | 'ADVANCE' | 'ON_DELIVERY' | 'INSTALLMENTS';
    details: string;
  };
  /** Delivery terms */
  deliveryTerms: {
    timeline: string;
    location: string;
    shippingTerms: string;
  };
  /** Proposal validity */
  validityPeriod: {
    startDate: Date;
    endDate: Date;
  };
  /** Approval status */
  approvalStatus: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SENT' | 'ACCEPTED' | 'DECLINED';
  /** Customer feedback */
  customerFeedback?: {
    feedbackDate: Date;
    feedback: string;
    concerns: string[];
    requestedChanges: string[];
  };
}

export interface SalesForecasting {
  /** Forecast period */
  forecastPeriod: {
    startDate: Date;
    endDate: Date;
    period: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
  };
  /** Probability of closure */
  closureProbability: number;
  /** Expected revenue */
  expectedRevenue: number;
  /** Best case scenario */
  bestCase: number;
  /** Worst case scenario */
  worstCase: number;
  /** Forecast confidence */
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  /** Forecast factors */
  forecastFactors: {
    factor: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    weight: number;
  }[];
  /** Historical accuracy */
  historicalAccuracy?: number;
}

export interface PharmaceuticalLead extends AuditableEntity {
  /** Unique lead identifier */
  id: string;
  
  /** Basic information */
  leadNumber: string;
  /** Lead name/title */
  leadName: string;
  /** Lead description */
  description?: string;
  /** Lead source */
  source: LeadSource;
  /** Lead status */
  status: LeadStatus;
  
  /** Company and contact information */
  companyId: string;
  /** Contact information */
  contactInformation: {
    primaryContact: {
      name: string;
      title: string;
      email: string;
      phone: string;
      role: string;
    };
    organization: {
      name: string;
      type: 'HOSPITAL' | 'PHARMACY' | 'DISTRIBUTOR' | 'CLINIC' | 'GOVERNMENT' | 'NGO' | 'PRIVATE';
      address: string;
      city: string;
      division: string;
      district: string;
    };
    additionalContacts?: {
      name: string;
      title: string;
      email?: string;
      phone?: string;
      role: string;
      influence: 'HIGH' | 'MEDIUM' | 'LOW';
    }[];
  };
  
  /** Lead qualification */
  qualification: LeadQualification;
  /** Is qualified */
  isQualified: boolean;
  /** Qualification date */
  qualificationDate?: Date;
  
  /** Interest and requirements */
  /** Products of interest */
  productsOfInterest: {
    productId: string;
    productName: string;
    category: string;
    priority: Priority;
    estimatedVolume?: number;
    notes?: string;
  }[];
  /** Specific requirements */
  requirements: {
    requirement: string;
    priority: Priority;
    status: 'IDENTIFIED' | 'CONFIRMED' | 'CLARIFIED' | 'DOCUMENTED';
  }[];
  
  /** Assignment and ownership */
  /** Assigned sales rep */
  assignedSalesRep: string;
  /** Territory ID */
  territoryId: string;
  /** Lead owner */
  leadOwner: string;
  /** Assignment date */
  assignmentDate: Date;
  
  /** Activity tracking */
  activities: SalesActivity[];
  /** Last activity date */
  lastActivityDate?: Date;
  /** Next planned activity */
  nextPlannedActivity?: {
    activityType: string;
    plannedDate: Date;
    description: string;
    assignedTo: string;
  };
  
  /** Scoring and analytics */
  /** Lead score (0-100) */
  leadScore: number;
  /** Score factors */
  scoreFactors: {
    factor: string;
    score: number;
    weight: number;
    reason: string;
  }[];
  /** Engagement level */
  engagementLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  
  /** Timeline and follow-up */
  /** Created date */
  leadCreatedDate: Date;
  /** First contact date */
  firstContactDate?: Date;
  /** Last contact date */
  lastContactDate?: Date;
  /** Follow-up due date */
  followUpDueDate?: Date;
  /** Expected conversion date */
  expectedConversionDate?: Date;
  
  /** Conversion tracking */
  /** Converted to opportunity */
  convertedToOpportunity: boolean;
  /** Opportunity ID */
  opportunityId?: string;
  /** Conversion date */
  conversionDate?: Date;
  /** Conversion reason */
  conversionReason?: string;
  
  /** System metadata */
  isActive: boolean;
  /** Tags */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface PharmaceuticalOpportunity extends AuditableEntity {
  /** Unique opportunity identifier */
  id: string;
  
  /** Basic information */
  opportunityNumber: string;
  /** Opportunity name */
  opportunityName: string;
  /** Description */
  description?: string;
  /** Deal type */
  dealType: DealType;
  /** Current stage */
  currentStage: OpportunityStage;
  /** Previous stage */
  previousStage?: OpportunityStage;
  /** Stage change date */
  stageChangeDate: Date;
  
  /** Company and customer information */
  companyId: string;
  /** Customer ID */
  customerId: string;
  /** Customer name */
  customerName: string;
  /** Customer type */
  customerType: string;
  /** Lead source (if converted from lead) */
  leadId?: string;
  
  /** Financial information */
  /** Expected revenue */
  expectedRevenue: number;
  /** Currency */
  currency: string;
  /** Weighted revenue */
  weightedRevenue: number;
  /** Actual revenue (if closed) */
  actualRevenue?: number;
  /** Revenue variance */
  revenueVariance?: number;
  
  /** Products and proposal */
  /** Products involved */
  products: {
    productId: string;
    productName: string;
    category: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    marginPercentage: number;
    competitorProducts?: string[];
  }[];
  /** Proposal details */
  proposalDetails?: ProposalDetails;
  
  /** Probability and forecasting */
  /** Closure probability percentage */
  closureProbability: number;
  /** Forecasting information */
  forecasting: SalesForecasting;
  
  /** Timeline */
  /** Expected close date */
  expectedCloseDate: Date;
  /** Actual close date */
  actualCloseDate?: Date;
  /** Sales cycle length (days) */
  salesCycleLength?: number;
  /** Last stage change */
  lastStageChange: Date;
  /** Days in current stage */
  daysInCurrentStage: number;
  
  /** Assignment and ownership */
  /** Primary sales rep */
  primarySalesRep: string;
  /** Supporting team members */
  supportingTeam: {
    userId: string;
    userName: string;
    role: string;
    responsibility: string;
  }[];
  /** Territory ID */
  territoryId: string;
  /** Account manager */
  accountManager?: string;
  
  /** Competitive analysis */
  competitors: CompetitorAnalysis[];
  /** Main competitor */
  mainCompetitor?: string;
  /** Competitive advantage */
  competitiveAdvantage?: string[];
  /** Risk factors */
  riskFactors: {
    risk: string;
    probability: 'LOW' | 'MEDIUM' | 'HIGH';
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    mitigation: string;
  }[];
  
  /** Activities and engagement */
  activities: SalesActivity[];
  /** Last activity */
  lastActivity?: Date;
  /** Next milestone */
  nextMilestone?: {
    milestone: string;
    targetDate: Date;
    owner: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
  };
  
  /** Decision making */
  /** Decision criteria */
  decisionCriteria: {
    criteria: string;
    importance: 'HIGH' | 'MEDIUM' | 'LOW';
    ourPosition: 'STRONG' | 'AVERAGE' | 'WEAK';
    competitorPosition: 'STRONG' | 'AVERAGE' | 'WEAK';
  }[];
  /** Decision makers */
  decisionMakers: {
    name: string;
    role: string;
    influence: 'HIGH' | 'MEDIUM' | 'LOW';
    supportLevel: 'CHAMPION' | 'SUPPORTER' | 'NEUTRAL' | 'SKEPTIC' | 'BLOCKER';
    contactFrequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY';
  }[];
  
  /** Regulatory and compliance */
  /** DGDA compliance required */
  dgdaComplianceRequired: boolean;
  /** Regulatory approvals needed */
  regulatoryApprovals: {
    approvalType: string;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DELAYED';
    expectedDate?: Date;
    actualDate?: Date;
  }[];
  /** Compliance documents */
  complianceDocuments: string[];
  
  /** Loss analysis (if closed lost) */
  lossAnalysis?: {
    lossReason: LossReason;
    lossReasonDetails: string;
    lossDate: Date;
    competitorWon?: string;
    lessonsLearned: string[];
    preventionStrategy?: string;
  };
  
  /** Performance metrics */
  /** Opportunity score */
  opportunityScore: number;
  /** Health indicator */
  healthIndicator: 'HEALTHY' | 'AT_RISK' | 'CRITICAL' | 'STALLED';
  /** Momentum */
  momentum: 'ACCELERATING' | 'STEADY' | 'SLOWING' | 'STALLED';
  
  /** System metadata */
  isActive: boolean;
  /** Priority level */
  priority: Priority;
  /** Tags */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface SalesPipelineMetrics {
  /** Pipeline overview */
  pipelineOverview: {
    totalOpportunities: number;
    totalPipelineValue: number;
    weightedPipelineValue: number;
    averageDealSize: number;
    averageSalesCycle: number;
    winRate: number;
  };
  
  /** Stage analysis */
  stageAnalysis: {
    [key in OpportunityStage]?: {
      count: number;
      value: number;
      averageTime: number;
      conversionRate: number;
      dropOffRate: number;
    };
  };
  
  /** Performance by period */
  performanceByPeriod: {
    period: string;
    newOpportunities: number;
    closedWon: number;
    closedLost: number;
    revenue: number;
    target: number;
    achievement: number;
  }[];
  
  /** Forecasting accuracy */
  forecastingAccuracy: {
    period: string;
    forecastAmount: number;
    actualAmount: number;
    accuracy: number;
    variance: number;
  }[];
  
  /** Lead conversion */
  leadConversion: {
    totalLeads: number;
    qualifiedLeads: number;
    convertedLeads: number;
    conversionRate: number;
    averageConversionTime: number;
  };
  
  /** Rep performance */
  repPerformance: {
    repId: string;
    repName: string;
    opportunities: number;
    pipelineValue: number;
    closedWon: number;
    winRate: number;
    averageDealSize: number;
    quota: number;
    achievement: number;
  }[];
}

export interface CreateLeadRequest {
  /** Basic information */
  leadName: string;
  description?: string;
  source: LeadSource;
  
  /** Contact information */
  contactInformation: {
    primaryContact: {
      name: string;
      title: string;
      email: string;
      phone: string;
      role: string;
    };
    organization: {
      name: string;
      type: 'HOSPITAL' | 'PHARMACY' | 'DISTRIBUTOR' | 'CLINIC' | 'GOVERNMENT' | 'NGO' | 'PRIVATE';
      address: string;
      city: string;
      division: string;
      district: string;
    };
  };
  
  /** Assignment */
  assignedSalesRep: string;
  territoryId: string;
  
  /** Interest */
  productsOfInterest?: {
    productId: string;
    priority: Priority;
    estimatedVolume?: number;
  }[];
  
  /** Created by */
  createdBy: string;
}

export interface CreateOpportunityRequest {
  /** Basic information */
  opportunityName: string;
  description?: string;
  dealType: DealType;
  
  /** Customer */
  customerId: string;
  leadId?: string;
  
  /** Financial */
  expectedRevenue: number;
  currency: string;
  expectedCloseDate: Date;
  
  /** Products */
  products: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  
  /** Assignment */
  primarySalesRep: string;
  territoryId: string;
  
  /** Compliance */
  dgdaComplianceRequired?: boolean;
  
  /** Created by */
  createdBy: string;
}

export interface SalesPipelineQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by stage */
  stage?: OpportunityStage;
  /** Filter by sales rep */
  salesRep?: string;
  /** Filter by territory */
  territoryId?: string;
  /** Filter by customer */
  customerId?: string;
  /** Filter by priority */
  priority?: Priority;
  /** Filter by deal type */
  dealType?: DealType;
  /** Filter by expected close date range */
  expectedCloseDateRange?: {
    from: Date;
    to: Date;
  };
  /** Filter by revenue range */
  revenueRange?: {
    min: number;
    max: number;
  };
  /** Filter by probability range */
  probabilityRange?: {
    min: number;
    max: number;
  };
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'opportunityName' | 'expectedRevenue' | 'expectedCloseDate' | 'currentStage' | 'closureProbability';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Sales Pipeline utility functions
 */
export class SalesPipelineUtils {
  /**
   * Generate opportunity number
   */
  static generateOpportunityNumber(
    companyId: string,
    territoryId: string,
    sequence: number
  ): string {
    const year = new Date().getFullYear();
    const companyCode = companyId.substring(0, 3).toUpperCase();
    const territoryCode = territoryId.substring(0, 3).toUpperCase();
    const sequenceStr = sequence.toString().padStart(4, '0');
    
    return `OPP-${companyCode}-${territoryCode}-${year}-${sequenceStr}`;
  }

  /**
   * Calculate opportunity score
   */
  static calculateOpportunityScore(opportunity: PharmaceuticalOpportunity): number {
    let score = 0;
    let maxScore = 0;

    // Revenue size (25% weight)
    const revenueScore = Math.min(opportunity.expectedRevenue / 1000000 * 100, 100);
    score += revenueScore * 0.25;
    maxScore += 25;

    // Closure probability (30% weight)
    score += opportunity.closureProbability * 0.30;
    maxScore += 30;

    // Stage progression (20% weight)
    const stageWeights: Record<OpportunityStage, number> = {
      [OpportunityStage.PROSPECTING]: 10,
      [OpportunityStage.QUALIFICATION]: 20,
      [OpportunityStage.NEEDS_ANALYSIS]: 30,
      [OpportunityStage.PROPOSAL_DEVELOPMENT]: 50,
      [OpportunityStage.PRICING_NEGOTIATION]: 60,
      [OpportunityStage.REGULATORY_APPROVAL]: 70,
      [OpportunityStage.CONTRACT_NEGOTIATION]: 80,
      [OpportunityStage.FINAL_APPROVAL]: 90,
      [OpportunityStage.CLOSED_WON]: 100,
      [OpportunityStage.CLOSED_LOST]: 0,
      [OpportunityStage.ON_HOLD]: 30,
      [OpportunityStage.CANCELLED]: 0
    };
    score += (stageWeights[opportunity.currentStage] || 0) * 0.20;
    maxScore += 20;

    // Activity engagement (15% weight)
    const recentActivities = opportunity.activities.filter(
      activity => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return activity.activityDate >= thirtyDaysAgo;
      }
    );
    const activityScore = Math.min(recentActivities.length * 10, 100);
    score += activityScore * 0.15;
    maxScore += 15;

    // Competitive position (10% weight)
    const competitiveScore = this.calculateCompetitiveScore(opportunity);
    score += competitiveScore * 0.10;
    maxScore += 10;

    return Math.round((score / maxScore) * 100);
  }

  /**
   * Calculate competitive score
   */
  private static calculateCompetitiveScore(opportunity: PharmaceuticalOpportunity): number {
    if (opportunity.competitors.length === 0) return 50; // Neutral if no competitors

    let totalThreatLevel = 0;
    opportunity.competitors.forEach(competitor => {
      const threatValue: Record<string, number> = {
        'LOW': 25,
        'MEDIUM': 50,
        'HIGH': 75,
        'CRITICAL': 100
      };
      totalThreatLevel += threatValue[competitor.threatLevel] || 50;
    });

    const averageThreat = totalThreatLevel / opportunity.competitors.length;
    return 100 - averageThreat; // Lower threat = higher score
  }

  /**
   * Get opportunity health indicator
   */
  static getHealthIndicator(opportunity: PharmaceuticalOpportunity): 'HEALTHY' | 'AT_RISK' | 'CRITICAL' | 'STALLED' {
    const score = this.calculateOpportunityScore(opportunity);
    const daysInStage = opportunity.daysInCurrentStage;
    const expectedCloseDate = opportunity.expectedCloseDate;
    const now = new Date();

    // Check if stalled (too long in current stage)
    const stageLimits: Record<OpportunityStage, number> = {
      [OpportunityStage.PROSPECTING]: 30,
      [OpportunityStage.QUALIFICATION]: 21,
      [OpportunityStage.NEEDS_ANALYSIS]: 30,
      [OpportunityStage.PROPOSAL_DEVELOPMENT]: 21,
      [OpportunityStage.PRICING_NEGOTIATION]: 14,
      [OpportunityStage.REGULATORY_APPROVAL]: 60,
      [OpportunityStage.CONTRACT_NEGOTIATION]: 30,
      [OpportunityStage.FINAL_APPROVAL]: 14,
      [OpportunityStage.CLOSED_WON]: 0,
      [OpportunityStage.CLOSED_LOST]: 0,
      [OpportunityStage.ON_HOLD]: 365,
      [OpportunityStage.CANCELLED]: 0
    };

    if (daysInStage > (stageLimits[opportunity.currentStage] || 30)) {
      return 'STALLED';
    }

    // Check if past due
    if (expectedCloseDate < now) {
      return 'CRITICAL';
    }

    // Check if close to due date with low score
    const daysUntilClose = Math.ceil((expectedCloseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilClose <= 30 && score < 60) {
      return 'AT_RISK';
    }

    // Check score thresholds
    if (score >= 75) return 'HEALTHY';
    if (score >= 50) return 'AT_RISK';
    return 'CRITICAL';
  }

  /**
   * Calculate lead score
   */
  static calculateLeadScore(lead: PharmaceuticalLead): number {
    let score = 0;

    // Budget score (25% weight)
    const budgetScore = lead.qualification.budgetRange ? 
      Math.min(lead.qualification.budgetRange.max / 100000 * 100, 100) : 20;
    score += budgetScore * 0.25;

    // Authority score (20% weight)
    const authorityScore = lead.qualification.hasAuthority ? 100 : 30;
    score += authorityScore * 0.20;

    // Need urgency (20% weight)
    const urgencyScores: Record<string, number> = {
      'IMMEDIATE': 100,
      'SHORT_TERM': 80,
      'MEDIUM_TERM': 60,
      'LONG_TERM': 40
    };
    score += (urgencyScores[lead.qualification.needUrgency] || 40) * 0.20;

    // Engagement score (15% weight)
    const recentActivities = lead.activities.filter(activity => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return activity.activityDate >= sevenDaysAgo;
    });
    const engagementScore = Math.min(recentActivities.length * 25, 100);
    score += engagementScore * 0.15;

    // Qualification criteria (10% weight)
    const totalCriteria = lead.qualification.criteriaMet.length;
    const metCriteria = lead.qualification.criteriaMet.filter(c => c.met).length;
    const criteriaScore = totalCriteria > 0 ? (metCriteria / totalCriteria) * 100 : 50;
    score += criteriaScore * 0.10;

    // Organization type (10% weight)
    const orgTypeScores: Record<string, number> = {
      'HOSPITAL': 90,
      'GOVERNMENT': 85,
      'DISTRIBUTOR': 80,
      'PHARMACY': 70,
      'CLINIC': 60,
      'NGO': 50,
      'PRIVATE': 70
    };
    const orgScore = orgTypeScores[lead.contactInformation.organization.type] || 50;
    score += orgScore * 0.10;

    return Math.round(score);
  }

  /**
   * Calculate weighted pipeline value
   */
  static calculateWeightedPipelineValue(opportunities: PharmaceuticalOpportunity[]): number {
    return opportunities.reduce((total, opp) => {
      return total + (opp.expectedRevenue * (opp.closureProbability / 100));
    }, 0);
  }

  /**
   * Get stage conversion rates
   */
  static calculateStageConversionRates(opportunities: PharmaceuticalOpportunity[]): Record<OpportunityStage, number> {
    const stageTransitions: Record<string, { entered: number; progressed: number }> = {};

    opportunities.forEach(opp => {
      // This is simplified - in real implementation, you'd track stage history
      const stage = opp.currentStage;
      const key = stage.toString();
      
      if (!stageTransitions[key]) {
        stageTransitions[key] = { entered: 0, progressed: 0 };
      }
      
      stageTransitions[key].entered++;
      
      if (opp.currentStage === OpportunityStage.CLOSED_WON) {
        stageTransitions[key].progressed++;
      }
    });

    const conversionRates: Record<OpportunityStage, number> = {} as Record<OpportunityStage, number>;
    
    Object.entries(stageTransitions).forEach(([stage, data]) => {
      const stageEnum = stage as OpportunityStage;
      conversionRates[stageEnum] = data.entered > 0 ? (data.progressed / data.entered) * 100 : 0;
    });

    return conversionRates;
  }

  /**
   * Get sales velocity
   */
  static calculateSalesVelocity(
    averageDealSize: number,
    salesCycleLength: number,
    winRate: number,
    opportunities: number
  ): number {
    if (salesCycleLength === 0) return 0;
    return (opportunities * averageDealSize * (winRate / 100)) / salesCycleLength;
  }

  /**
   * Format currency for display
   */
  static formatCurrency(amount: number, currency: string = 'BDT'): string {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Get recommended actions for opportunity
   */
  static getRecommendedActions(opportunity: PharmaceuticalOpportunity): string[] {
    const actions: string[] = [];
    const health = this.getHealthIndicator(opportunity);

    if (health === 'STALLED') {
      actions.push('Schedule immediate customer meeting');
      actions.push('Review and update strategy');
    }

    if (health === 'CRITICAL') {
      actions.push('Escalate to senior management');
      actions.push('Conduct competitor analysis');
    }

    if (opportunity.closureProbability < 50) {
      actions.push('Strengthen value proposition');
      actions.push('Address customer concerns');
    }

    const now = new Date();
    const daysUntilClose = Math.ceil(
      (opportunity.expectedCloseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilClose <= 30) {
      actions.push('Accelerate decision-making process');
      actions.push('Finalize proposal and pricing');
    }

    if (opportunity.competitors.length > 0) {
      actions.push('Execute competitive differentiation strategy');
    }

    if (opportunity.dgdaComplianceRequired) {
      const pendingApprovals = opportunity.regulatoryApprovals.filter(
        approval => approval.status !== 'COMPLETED'
      );
      if (pendingApprovals.length > 0) {
        actions.push('Expedite regulatory approval process');
      }
    }

    return actions;
  }

  /**
   * Validate opportunity data
   */
  static validateOpportunity(opportunity: Partial<PharmaceuticalOpportunity>): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!opportunity.opportunityName || opportunity.opportunityName.trim().length === 0) {
      errors.push('Opportunity name is required');
    }

    if (!opportunity.customerId || opportunity.customerId.trim().length === 0) {
      errors.push('Customer ID is required');
    }

    if (!opportunity.expectedRevenue || opportunity.expectedRevenue <= 0) {
      errors.push('Expected revenue must be greater than 0');
    }

    if (!opportunity.expectedCloseDate) {
      errors.push('Expected close date is required');
    } else if (opportunity.expectedCloseDate < new Date()) {
      errors.push('Expected close date cannot be in the past');
    }

    if (!opportunity.primarySalesRep || opportunity.primarySalesRep.trim().length === 0) {
      errors.push('Primary sales rep is required');
    }

    if (opportunity.closureProbability !== undefined && 
        (opportunity.closureProbability < 0 || opportunity.closureProbability > 100)) {
      errors.push('Closure probability must be between 0 and 100');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default {
  LeadSource,
  LeadStatus,
  OpportunityStage,
  DealType,
  Priority,
  CompetitorPosition,
  LossReason,
  SalesPipelineUtils
};