/**
 * Territory Model - T004: Core Entity Models Agent
 * 
 * Geographical territory management system for pharmaceutical sales operations.
 * Supports territory assignments, performance tracking, customer territory mapping,
 * and sales quota management across Bangladesh pharmaceutical markets.
 * 
 * This model represents territory structure and management in Bangladesh
 * pharmaceutical sales operations with complete performance monitoring.
 */

import { AuditableEntity } from './audit-trail';

export enum TerritoryType {
  NATIONAL = 'NATIONAL',
  REGIONAL = 'REGIONAL', 
  DIVISIONAL = 'DIVISIONAL',
  DISTRICT = 'DISTRICT',
  UPAZILA = 'UPAZILA',
  CITY = 'CITY',
  AREA = 'AREA',
  BEAT = 'BEAT',
  HOSPITAL_TERRITORY = 'HOSPITAL_TERRITORY',
  PHARMACY_TERRITORY = 'PHARMACY_TERRITORY',
  INSTITUTIONAL = 'INSTITUTIONAL'
}

export enum TerritoryStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  ARCHIVED = 'ARCHIVED'
}

export enum AssignmentStatus {
  ASSIGNED = 'ASSIGNED',
  UNASSIGNED = 'UNASSIGNED',
  PENDING_ASSIGNMENT = 'PENDING_ASSIGNMENT',
  TEMPORARY_ASSIGNMENT = 'TEMPORARY_ASSIGNMENT',
  SHARED_ASSIGNMENT = 'SHARED_ASSIGNMENT'
}

export enum PerformanceMetricType {
  SALES_VOLUME = 'SALES_VOLUME',
  SALES_VALUE = 'SALES_VALUE',
  GROWTH_RATE = 'GROWTH_RATE',
  MARKET_SHARE = 'MARKET_SHARE',
  CUSTOMER_COUNT = 'CUSTOMER_COUNT',
  NEW_CUSTOMERS = 'NEW_CUSTOMERS',
  CUSTOMER_RETENTION = 'CUSTOMER_RETENTION',
  VISIT_FREQUENCY = 'VISIT_FREQUENCY',
  CALL_COMPLETION = 'CALL_COMPLETION',
  COVERAGE_RATIO = 'COVERAGE_RATIO',
  PRESCRIPTION_GENERATION = 'PRESCRIPTION_GENERATION',
  COLLECTION_EFFICIENCY = 'COLLECTION_EFFICIENCY'
}

export interface BangladeshGeography {
  /** Country */
  country: 'Bangladesh';
  /** Division */
  division: 'Dhaka' | 'Chittagong' | 'Rajshahi' | 'Khulna' | 'Barisal' | 'Sylhet' | 'Rangpur' | 'Mymensingh';
  /** District */
  district: string;
  /** Upazila/Thana */
  upazila?: string;
  /** Union/Ward */
  union?: string;
  /** Village/Area */
  village?: string;
  /** Postal code */
  postalCode?: string;
}

export interface TerritoryBoundary {
  /** Boundary type */
  boundaryType: 'ADMINISTRATIVE' | 'POSTAL_CODE' | 'CUSTOM' | 'RADIUS';
  /** Administrative boundaries */
  administrativeBoundaries?: {
    divisions?: string[];
    districts?: string[];
    upazilas?: string[];
    unions?: string[];
    villages?: string[];
  };
  /** Postal code boundaries */
  postalCodes?: string[];
  /** Custom boundary points (latitude, longitude) */
  customBoundary?: {
    lat: number;
    lng: number;
  }[];
  /** Radius boundary (center point + radius in km) */
  radiusBoundary?: {
    centerLat: number;
    centerLng: number;
    radiusKm: number;
  };
  /** Excluded areas */
  excludedAreas?: {
    type: 'POSTAL_CODE' | 'ADMINISTRATIVE' | 'CUSTOM';
    areas: string[];
  }[];
}

export interface TerritoryAssignment {
  /** Assignment ID */
  assignmentId: string;
  /** Assigned user ID */
  userId: string;
  /** User name */
  userName: string;
  /** User role */
  userRole: string;
  /** Assignment type */
  assignmentType: 'PRIMARY' | 'SECONDARY' | 'BACKUP' | 'TEMPORARY' | 'SHARED';
  /** Assignment status */
  status: AssignmentStatus;
  /** Assignment start date */
  startDate: Date;
  /** Assignment end date */
  endDate?: Date;
  /** Assignment percentage (for shared territories) */
  assignmentPercentage: number;
  /** Assignment authority */
  assignmentAuthority: string;
  /** Assignment reason */
  assignmentReason?: string;
  /** Assigned by */
  assignedBy: string;
  /** Assignment date */
  assignmentDate: Date;
  /** Is active */
  isActive: boolean;
  /** Performance targets */
  performanceTargets: {
    metricType: PerformanceMetricType;
    targetValue: number;
    targetPeriod: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
    weightage: number;
  }[];
  /** Territory privileges */
  privileges: {
    canAddCustomers: boolean;
    canEditCustomers: boolean;
    canDeleteCustomers: boolean;
    canViewReports: boolean;
    canCreateOrders: boolean;
    canApproveOrders: boolean;
    canScheduleVisits: boolean;
  };
}

export interface TerritoryQuota {
  /** Quota ID */
  quotaId: string;
  /** Quota name */
  quotaName: string;
  /** Quota type */
  quotaType: 'SALES_VALUE' | 'SALES_VOLUME' | 'CUSTOMER_VISITS' | 'NEW_CUSTOMERS' | 'PRESCRIPTIONS';
  /** Target value */
  targetValue: number;
  /** Achievement value */
  achievementValue: number;
  /** Achievement percentage */
  achievementPercentage: number;
  /** Quota period */
  quotaPeriod: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
  /** Period start date */
  periodStartDate: Date;
  /** Period end date */
  periodEndDate: Date;
  /** Product category */
  productCategory?: string;
  /** Specific products */
  productIds?: string[];
  /** Weightage in overall performance */
  weightage: number;
  /** Is mandatory */
  isMandatory: boolean;
  /** Quota status */
  quotaStatus: 'ACTIVE' | 'COMPLETED' | 'MISSED' | 'SUSPENDED';
  /** Variance from target */
  variance: number;
  /** Variance percentage */
  variancePercentage: number;
}

export interface TerritoryCustomerMapping {
  /** Customer ID */
  customerId: string;
  /** Customer name */
  customerName: string;
  /** Customer type */
  customerType: string;
  /** Customer geography */
  customerGeography: BangladeshGeography;
  /** Assignment date */
  assignmentDate: Date;
  /** Assignment reason */
  assignmentReason: 'GEOGRAPHIC' | 'RELATIONSHIP' | 'SPECIALTY' | 'STRATEGIC' | 'MANUAL';
  /** Is primary territory */
  isPrimaryTerritory: boolean;
  /** Assignment priority */
  assignmentPriority: 'HIGH' | 'MEDIUM' | 'LOW';
  /** Last visit date */
  lastVisitDate?: Date;
  /** Next planned visit */
  nextPlannedVisit?: Date;
  /** Visit frequency */
  visitFrequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'AS_NEEDED';
  /** Customer status in territory */
  customerStatus: 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'LOST' | 'TRANSFERRED';
  /** Potential value */
  potentialValue?: number;
  /** Current value */
  currentValue?: number;
  /** Performance metrics */
  performanceMetrics: {
    salesVolume: number;
    salesValue: number;
    visitCount: number;
    orderCount: number;
    lastOrderDate?: Date;
  };
}

export interface TerritoryPerformance {
  /** Performance period */
  period: string;
  /** Period start date */
  periodStartDate: Date;
  /** Period end date */
  periodEndDate: Date;
  /** Performance metrics */
  metrics: {
    [key in PerformanceMetricType]?: {
      value: number;
      target: number;
      achievement: number;
      variance: number;
      trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
      rank?: number;
      percentile?: number;
    };
  };
  /** Overall performance score */
  overallScore: number;
  /** Performance grade */
  performanceGrade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  /** Key achievements */
  keyAchievements: string[];
  /** Areas for improvement */
  improvementAreas: string[];
  /** Performance comments */
  comments?: string;
  /** Performance trends */
  trends: {
    metric: PerformanceMetricType;
    direction: 'UP' | 'DOWN' | 'STABLE';
    changePercentage: number;
    significance: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];
}

export interface TerritoryAnalytics {
  /** Market potential */
  marketPotential: {
    totalMarketSize: number;
    addressableMarket: number;
    marketGrowthRate: number;
    marketShare: number;
    competitorAnalysis: {
      competitor: string;
      marketShare: number;
      strengths: string[];
      weaknesses: string[];
    }[];
  };
  /** Customer analysis */
  customerAnalysis: {
    totalCustomers: number;
    activeCustomers: number;
    inactiveCustomers: number;
    newCustomers: number;
    lostCustomers: number;
    customerGrowthRate: number;
    customerRetentionRate: number;
    averageCustomerValue: number;
    topCustomers: {
      customerId: string;
      customerName: string;
      value: number;
      percentage: number;
    }[];
  };
  /** Sales analysis */
  salesAnalysis: {
    totalSales: number;
    salesGrowth: number;
    averageOrderValue: number;
    orderFrequency: number;
    seasonalTrends: {
      month: string;
      salesValue: number;
      growthRate: number;
    }[];
    productPerformance: {
      productId: string;
      productName: string;
      salesValue: number;
      salesVolume: number;
      marketShare: number;
      growth: number;
    }[];
  };
  /** Coverage analysis */
  coverageAnalysis: {
    totalCoverage: number;
    activeCoverage: number;
    visitEfficiency: number;
    averageVisitsPerCustomer: number;
    visitCompletionRate: number;
    territoryPenetration: number;
    uncoveredAreas: string[];
  };
  /** Opportunity analysis */
  opportunityAnalysis: {
    totalOpportunityValue: number;
    shortTermOpportunities: {
      description: string;
      value: number;
      probability: number;
      timeframe: string;
    }[];
    longTermOpportunities: {
      description: string;
      value: number;
      probability: number;
      timeframe: string;
    }[];
  };
}

export interface TerritoryAlert {
  /** Alert ID */
  alertId: string;
  /** Alert type */
  alertType: 'PERFORMANCE_DECLINE' | 'QUOTA_MISS' | 'CUSTOMER_LOSS' | 'COVERAGE_GAP' | 'ASSIGNMENT_ISSUE' | 'MARKET_OPPORTUNITY';
  /** Alert severity */
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  /** Alert title */
  title: string;
  /** Alert message */
  message: string;
  /** Alert date */
  alertDate: Date;
  /** Alert status */
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
  /** Priority */
  priority: number;
  /** Affected metrics */
  affectedMetrics: PerformanceMetricType[];
  /** Recommended actions */
  recommendedActions: string[];
  /** Due date */
  dueDate?: Date;
  /** Assigned to */
  assignedTo?: string;
  /** Escalation level */
  escalationLevel: number;
  /** Related data */
  relatedData?: Record<string, any>;
}

export interface PharmaceuticalTerritory extends AuditableEntity {
  /** Unique territory identifier */
  id: string;
  
  /** Basic information */
  territoryCode: string;
  /** Territory name */
  territoryName: string;
  /** Territory description */
  description?: string;
  /** Territory type */
  territoryType: TerritoryType;
  /** Territory status */
  status: TerritoryStatus;
  
  /** Company association */
  companyId: string;
  /** Business unit */
  businessUnit?: string;
  /** Sales division */
  salesDivision?: string;
  /** Region */
  region?: string;
  
  /** Hierarchy relationships */
  /** Parent territory */
  parentTerritoryId?: string;
  /** Child territories */
  childTerritoryIds: string[];
  /** Territory level in hierarchy */
  hierarchyLevel: number;
  /** Territory path (root to current) */
  territoryPath: string[];
  
  /** Geographic definition */
  geography: BangladeshGeography;
  /** Territory boundaries */
  boundaries: TerritoryBoundary;
  /** Geographic center point */
  centerPoint?: {
    lat: number;
    lng: number;
  };
  /** Territory area (in sq km) */
  areaSize?: number;
  
  /** Assignments */
  /** Current assignments */
  currentAssignments: TerritoryAssignment[];
  /** Assignment history */
  assignmentHistory: TerritoryAssignment[];
  /** Primary assigned user */
  primaryAssignedUserId?: string;
  /** Assignment status */
  assignmentStatus: AssignmentStatus;
  
  /** Performance and quotas */
  /** Performance quotas */
  quotas: TerritoryQuota[];
  /** Performance history */
  performanceHistory: TerritoryPerformance[];
  /** Current performance */
  currentPerformance?: TerritoryPerformance;
  /** Target metrics */
  targetMetrics: {
    [key in PerformanceMetricType]?: number;
  };
  
  /** Customer management */
  /** Customer mapping */
  customerMappings: TerritoryCustomerMapping[];
  /** Total customers */
  totalCustomers: number;
  /** Active customers */
  activeCustomers: number;
  /** Customer capacity */
  customerCapacity?: number;
  /** Customer density */
  customerDensity: number;
  
  /** Market and analytics */
  /** Market characteristics */
  marketCharacteristics: {
    marketSize: number;
    marketGrowthRate: number;
    marketShare: number;
    competitiveness: 'LOW' | 'MEDIUM' | 'HIGH';
    marketMaturity: 'EMERGING' | 'GROWING' | 'MATURE' | 'DECLINING';
    keyProducts: string[];
    mainCompetitors: string[];
  };
  /** Territory analytics */
  analytics: TerritoryAnalytics;
  
  /** Operations */
  /** Visit frequency requirements */
  visitFrequencyRequirements: {
    customerType: string;
    frequency: 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY';
    minimumVisits: number;
  }[];
  /** Coverage requirements */
  coverageRequirements: {
    targetCoverage: number;
    minimumVisits: number;
    visitWindow: number;
  };
  /** Operating costs */
  operatingCosts: {
    monthlyCost: number;
    costPerCustomer: number;
    costPerVisit: number;
    travelCosts: number;
    otherCosts: number;
  };
  
  /** Alerts and monitoring */
  /** Active alerts */
  activeAlerts: TerritoryAlert[];
  /** Alert count */
  alertCount: number;
  /** Last performance review */
  lastPerformanceReview?: Date;
  /** Next performance review */
  nextPerformanceReview?: Date;
  
  /** Configuration */
  /** Territory settings */
  settings: {
    autoAssignNewCustomers: boolean;
    allowSharedCustomers: boolean;
    requireVisitApproval: boolean;
    enableGeoTracking: boolean;
    notificationSettings: {
      performanceAlerts: boolean;
      quotaAlerts: boolean;
      customerAlerts: boolean;
      assignmentAlerts: boolean;
    };
  };
  
  /** Planning and strategy */
  /** Strategic objectives */
  strategicObjectives: {
    objective: string;
    description: string;
    targetDate: Date;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'DEFERRED';
    successMetrics: string[];
  }[];
  /** Action plans */
  actionPlans: {
    planId: string;
    planName: string;
    description: string;
    startDate: Date;
    endDate: Date;
    status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'ON_HOLD';
    actions: {
      actionId: string;
      action: string;
      assignedTo: string;
      dueDate: Date;
      status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
      progress: number;
    }[];
  }[];
  
  /** External references */
  externalReferences: {
    system: string;
    reference: string;
    description?: string;
  }[];
  
  /** System metadata */
  isActive: boolean;
  /** Priority level */
  priorityLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateTerritoryRequest {
  /** Basic information */
  territoryCode: string;
  territoryName: string;
  description?: string;
  territoryType: TerritoryType;
  
  /** Company and hierarchy */
  companyId: string;
  parentTerritoryId?: string;
  businessUnit?: string;
  salesDivision?: string;
  
  /** Geography */
  geography: BangladeshGeography;
  boundaries: TerritoryBoundary;
  
  /** Market characteristics */
  marketCharacteristics: {
    marketSize: number;
    marketGrowthRate?: number;
    competitiveness: 'LOW' | 'MEDIUM' | 'HIGH';
    marketMaturity: 'EMERGING' | 'GROWING' | 'MATURE' | 'DECLINING';
  };
  
  /** Initial assignment */
  initialAssignment?: {
    userId: string;
    assignmentType: 'PRIMARY' | 'SECONDARY';
    startDate: Date;
  };
  
  /** Created by */
  createdBy: string;
}

export interface UpdateTerritoryRequest {
  /** Basic updates */
  territoryName?: string;
  description?: string;
  status?: TerritoryStatus;
  
  /** Geography updates */
  boundaries?: TerritoryBoundary;
  
  /** Market updates */
  marketCharacteristics?: {
    marketSize?: number;
    marketGrowthRate?: number;
    competitiveness?: 'LOW' | 'MEDIUM' | 'HIGH';
    marketMaturity?: 'EMERGING' | 'GROWING' | 'MATURE' | 'DECLINING';
  };
  
  /** Settings updates */
  settings?: {
    autoAssignNewCustomers?: boolean;
    allowSharedCustomers?: boolean;
    requireVisitApproval?: boolean;
    enableGeoTracking?: boolean;
  };
  
  /** Tags and metadata */
  priorityLevel?: 'HIGH' | 'MEDIUM' | 'LOW';
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface TerritoryQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by territory type */
  territoryType?: TerritoryType;
  /** Filter by status */
  status?: TerritoryStatus;
  /** Filter by assignment status */
  assignmentStatus?: AssignmentStatus;
  /** Filter by assigned user */
  assignedUserId?: string;
  /** Filter by parent territory */
  parentTerritoryId?: string;
  /** Filter by geography */
  geography?: {
    division?: string;
    district?: string;
    upazila?: string;
  };
  /** Filter by performance */
  performanceRange?: {
    minScore: number;
    maxScore: number;
  };
  /** Filter by customer count */
  customerCountRange?: {
    min: number;
    max: number;
  };
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'territoryName' | 'status' | 'totalCustomers' | 'currentPerformance' | 'assignmentStatus';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Territory model utility functions
 */
export class TerritoryUtils {
  /**
   * Generate territory code
   */
  static generateTerritoryCode(
    territoryType: TerritoryType,
    geography: BangladeshGeography,
    sequence: number
  ): string {
    const typeCode = territoryType.substring(0, 3).toUpperCase();
    const divisionCode = geography.division.substring(0, 3).toUpperCase();
    const districtCode = geography.district ? geography.district.substring(0, 3).toUpperCase() : 'GEN';
    const sequenceStr = sequence.toString().padStart(3, '0');
    
    return `${typeCode}-${divisionCode}-${districtCode}-${sequenceStr}`;
  }

  /**
   * Calculate territory performance score
   */
  static calculatePerformanceScore(territory: PharmaceuticalTerritory): number {
    if (!territory.currentPerformance) return 0;
    
    const performance = territory.currentPerformance;
    let totalScore = 0;
    let totalWeight = 0;
    
    // Calculate weighted score based on achievements
    Object.entries(performance.metrics).forEach(([metric, data]) => {
      if (data) {
        const weight = this.getMetricWeight(metric as PerformanceMetricType);
        totalScore += data.achievement * weight;
        totalWeight += weight;
      }
    });
    
    return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) / 100 : 0;
  }

  /**
   * Get metric weight for performance calculation
   */
  private static getMetricWeight(metric: PerformanceMetricType): number {
    const weights: Record<PerformanceMetricType, number> = {
      [PerformanceMetricType.SALES_VALUE]: 0.25,
      [PerformanceMetricType.SALES_VOLUME]: 0.20,
      [PerformanceMetricType.GROWTH_RATE]: 0.15,
      [PerformanceMetricType.MARKET_SHARE]: 0.10,
      [PerformanceMetricType.CUSTOMER_COUNT]: 0.10,
      [PerformanceMetricType.NEW_CUSTOMERS]: 0.08,
      [PerformanceMetricType.CUSTOMER_RETENTION]: 0.05,
      [PerformanceMetricType.VISIT_FREQUENCY]: 0.03,
      [PerformanceMetricType.CALL_COMPLETION]: 0.02,
      [PerformanceMetricType.COVERAGE_RATIO]: 0.01,
      [PerformanceMetricType.PRESCRIPTION_GENERATION]: 0.01,
      [PerformanceMetricType.COLLECTION_EFFICIENCY]: 0.01
    };
    
    return weights[metric] || 0.01;
  }

  /**
   * Check if territory needs attention
   */
  static needsAttention(territory: PharmaceuticalTerritory): {
    needsAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check assignment status
    if (territory.assignmentStatus === AssignmentStatus.UNASSIGNED) {
      reasons.push('Territory unassigned');
      priority = 'HIGH';
    }

    // Check performance
    const performanceScore = this.calculatePerformanceScore(territory);
    if (performanceScore < 60) {
      reasons.push('Low performance score');
      if (performanceScore < 40) {
        priority = 'CRITICAL';
      } else {
        priority = 'HIGH';
      }
    }

    // Check quota achievement
    const missedQuotas = territory.quotas.filter(
      quota => quota.quotaStatus === 'MISSED'
    ).length;
    
    if (missedQuotas > 0) {
      reasons.push(`${missedQuotas} missed quota(s)`);
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check active alerts
    const criticalAlerts = territory.activeAlerts.filter(
      alert => alert.severity === 'CRITICAL'
    ).length;
    
    if (criticalAlerts > 0) {
      reasons.push(`${criticalAlerts} critical alert(s)`);
      priority = 'CRITICAL';
    }

    // Check customer coverage
    const coverageRatio = territory.analytics.coverageAnalysis?.activeCoverage || 0;
    if (coverageRatio < 70) {
      reasons.push('Low customer coverage');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check market share
    const marketShare = territory.marketCharacteristics.marketShare;
    if (marketShare < 10) {
      reasons.push('Low market share');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    return {
      needsAttention: reasons.length > 0,
      reasons,
      priority
    };
  }

  /**
   * Get territory status color for UI
   */
  static getStatusColor(status: TerritoryStatus): string {
    const colorMap: Record<TerritoryStatus, string> = {
      [TerritoryStatus.ACTIVE]: '#10B981',
      [TerritoryStatus.INACTIVE]: '#6B7280',
      [TerritoryStatus.SUSPENDED]: '#EF4444',
      [TerritoryStatus.UNDER_REVIEW]: '#F59E0B',
      [TerritoryStatus.PENDING_APPROVAL]: '#3B82F6',
      [TerritoryStatus.ARCHIVED]: '#9CA3AF'
    };
    
    return colorMap[status] || '#6B7280';
  }

  /**
   * Calculate territory hierarchy depth
   */
  static calculateHierarchyDepth(territory: PharmaceuticalTerritory): number {
    return territory.territoryPath.length;
  }

  /**
   * Get territory performance grade
   */
  static getPerformanceGrade(score: number): string {
    if (score >= 95) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 85) return 'B+';
    if (score >= 80) return 'B';
    if (score >= 75) return 'C+';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  /**
   * Calculate territory ROI
   */
  static calculateROI(territory: PharmaceuticalTerritory): number {
    const totalSales = territory.analytics.salesAnalysis?.totalSales || 0;
    const operatingCost = territory.operatingCosts.monthlyCost * 12;
    
    if (operatingCost === 0) return 0;
    
    return Math.round(((totalSales - operatingCost) / operatingCost) * 100);
  }

  /**
   * Get recommended actions for territory
   */
  static getRecommendedActions(territory: PharmaceuticalTerritory): string[] {
    const actions: string[] = [];

    if (territory.assignmentStatus === AssignmentStatus.UNASSIGNED) {
      actions.push('Assign territory manager');
    }

    const performanceScore = this.calculatePerformanceScore(territory);
    if (performanceScore < 70) {
      actions.push('Develop performance improvement plan');
      actions.push('Increase customer visit frequency');
    }

    const coverageRatio = territory.analytics.coverageAnalysis?.activeCoverage || 0;
    if (coverageRatio < 80) {
      actions.push('Improve territory coverage');
      actions.push('Map uncovered customer segments');
    }

    if (territory.marketCharacteristics.marketShare < 15) {
      actions.push('Develop market share growth strategy');
      actions.push('Analyze competitor activities');
    }

    if (territory.activeAlerts.length > 0) {
      actions.push('Address active alerts');
    }

    const missedQuotas = territory.quotas.filter(q => q.quotaStatus === 'MISSED').length;
    if (missedQuotas > 0) {
      actions.push('Review and adjust sales quotas');
      actions.push('Provide additional training support');
    }

    return actions;
  }

  /**
   * Format territory performance summary
   */
  static formatPerformanceSummary(territory: PharmaceuticalTerritory): string {
    const score = this.calculatePerformanceScore(territory);
    const grade = this.getPerformanceGrade(score);
    const roi = this.calculateROI(territory);
    
    return `Performance: ${score}% (Grade: ${grade}) | ROI: ${roi}% | Customers: ${territory.activeCustomers}/${territory.totalCustomers}`;
  }

  /**
   * Validate territory boundaries
   */
  static validateBoundaries(boundaries: TerritoryBoundary): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (boundaries.boundaryType === 'ADMINISTRATIVE') {
      if (!boundaries.administrativeBoundaries) {
        errors.push('Administrative boundaries are required');
      }
    } else if (boundaries.boundaryType === 'POSTAL_CODE') {
      if (!boundaries.postalCodes || boundaries.postalCodes.length === 0) {
        errors.push('Postal codes are required');
      }
    } else if (boundaries.boundaryType === 'CUSTOM') {
      if (!boundaries.customBoundary || boundaries.customBoundary.length < 3) {
        errors.push('Custom boundary requires at least 3 points');
      }
    } else if (boundaries.boundaryType === 'RADIUS') {
      if (!boundaries.radiusBoundary) {
        errors.push('Radius boundary configuration is required');
      } else if (boundaries.radiusBoundary.radiusKm <= 0) {
        errors.push('Radius must be greater than 0');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default {
  TerritoryType,
  TerritoryStatus,
  AssignmentStatus,
  PerformanceMetricType,
  TerritoryUtils
};