/**
 * Territory Interfaces - PharmaFlow Territory Management
 * 
 * Comprehensive interface definitions for territory management system
 * with DGDA compliance, Bangladesh geographical integration, and 
 * pharmaceutical industry-specific requirements.
 */

import { TerritoryType, TerritoryStatus, AssignmentStatus, PerformanceMetricType, BangladeshGeography, TerritoryBoundary } from '../models/territory';

// ==================== REQUEST INTERFACES ====================

export interface CreateTerritoryRequest {
  territoryName: string;
  territoryCode: string;
  territoryType: TerritoryType;
  parentTerritoryId?: string;
  description?: string;
  bangladesh: BangladeshGeography;
  boundary: TerritoryBoundary;
  status: TerritoryStatus;
  effectiveDate: Date;
  createdBy: string;
  metadata?: {
    dgdaCompliance?: {
      validated: boolean;
      validationDate: Date;
      validatedBy: string;
      complianceNotes?: string;
    };
    [key: string]: any;
  };
}

export interface UpdateTerritoryRequest {
  territoryName?: string;
  territoryCode?: string;
  territoryType?: TerritoryType;
  parentTerritoryId?: string;
  description?: string;
  bangladesh?: BangladeshGeography;
  boundary?: TerritoryBoundary;
  status?: TerritoryStatus;
  effectiveDate?: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
  metadata?: {
    [key: string]: any;
  };
}

export interface TerritoryAssignmentRequest {
  userId: string;
  userName: string;
  userRole: string;
  assignmentType: 'PRIMARY' | 'SECONDARY' | 'BACKUP' | 'TEMPORARY' | 'SHARED';
  status: AssignmentStatus;
  startDate: Date;
  endDate?: Date;
  assignmentPercentage: number;
  assignmentAuthority: string;
  assignmentReason?: string;
  assignedBy: string;
  assignmentDate: Date;
  performanceTargets: {
    metricType: PerformanceMetricType;
    targetValue: number;
    targetPeriod: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
    weightage: number;
  }[];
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

export interface UpdateAssignmentRequest {
  assignmentType?: 'PRIMARY' | 'SECONDARY' | 'BACKUP' | 'TEMPORARY' | 'SHARED';
  status?: AssignmentStatus;
  startDate?: Date;
  endDate?: Date;
  assignmentPercentage?: number;
  assignmentReason?: string;
  performanceTargets?: {
    metricType: PerformanceMetricType;
    targetValue: number;
    targetPeriod: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
    weightage: number;
  }[];
  privileges?: {
    canAddCustomers?: boolean;
    canEditCustomers?: boolean;
    canDeleteCustomers?: boolean;
    canViewReports?: boolean;
    canCreateOrders?: boolean;
    canApproveOrders?: boolean;
    canScheduleVisits?: boolean;
  };
}

export interface PerformanceDataRequest {
  metricType: PerformanceMetricType;
  value: number;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY';
  recordDate: Date;
  productCategory?: string;
  productIds?: string[];
  notes?: string;
  recordedBy: string;
  recordedDate: Date;
}

export interface TerritoryOptimizationRequest {
  optimizationType: 'PERFORMANCE' | 'GEOGRAPHIC' | 'BALANCED' | 'CUSTOM';
  region?: string;
  criteria: {
    weightSalesPerformance: number;
    weightGeographicBalance: number;
    weightCustomerDensity: number;
    weightTravelEfficiency: number;
  };
  constraints: {
    maxTerritorySize?: number;
    minTerritorySize?: number;
    preserveExistingBoundaries?: boolean;
    respectAdministrativeBoundaries?: boolean;
  };
  requestedBy: string;
  requestDate: Date;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  notes?: string;
}

// ==================== RESPONSE INTERFACES ====================

export interface TerritoryResponse {
  territoryId: string;
  territoryName: string;
  territoryCode: string;
  territoryType: TerritoryType;
  parentTerritoryId?: string;
  description?: string;
  bangladesh: BangladeshGeography;
  boundary: TerritoryBoundary;
  status: TerritoryStatus;
  effectiveDate: Date;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy?: string;
  lastModifiedDate?: Date;
  dgdaCompliance?: {
    isCompliant: boolean;
    lastValidationDate: Date;
    validatedBy: string;
    complianceScore: number;
    issues: string[];
    nextReviewDate: Date;
  };
  assignments?: TerritoryAssignmentResponse[];
  performance?: TerritoryPerformanceSummary;
}

export interface TerritoryAssignmentResponse {
  assignmentId: string;
  territoryId: string;
  userId: string;
  userName: string;
  userRole: string;
  assignmentType: 'PRIMARY' | 'SECONDARY' | 'BACKUP' | 'TEMPORARY' | 'SHARED';
  status: AssignmentStatus;
  startDate: Date;
  endDate?: Date;
  assignmentPercentage: number;
  assignmentAuthority: string;
  assignmentReason?: string;
  assignedBy: string;
  assignmentDate: Date;
  isActive: boolean;
  performanceTargets: {
    metricType: PerformanceMetricType;
    targetValue: number;
    currentValue?: number;
    achievementPercentage?: number;
    targetPeriod: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUALLY' | 'ANNUALLY';
    weightage: number;
  }[];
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

export interface PaginatedTerritories {
  territories: TerritoryResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters?: {
    territoryType?: string;
    status?: string;
    division?: string;
    district?: string;
    assignedUserId?: string;
    searchTerm?: string;
  };
}

export interface TerritoryPerformanceResponse {
  territoryId: string;
  territoryName: string;
  period: {
    startDate: Date;
    endDate: Date;
    aggregationType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  };
  metrics: {
    metricType: PerformanceMetricType;
    currentValue: number;
    targetValue?: number;
    previousValue?: number;
    percentageChange: number;
    trend: 'INCREASING' | 'DECREASING' | 'STABLE';
    performanceRating: 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'BELOW_AVERAGE' | 'POOR';
  }[];
  comparison?: {
    averagePerformance: number;
    rank: number;
    totalTerritories: number;
    benchmarkValue: number;
  };
  dgdaCompliance: {
    complianceScore: number;
    isCompliant: boolean;
    lastAssessmentDate: Date;
  };
}

export interface TerritoryPerformanceSummary {
  salesVolume: number;
  salesValue: number;
  customerCount: number;
  newCustomers: number;
  growthRate: number;
  marketShare: number;
  lastUpdated: Date;
}

export interface TerritoryAnalyticsResponse {
  territoryId: string;
  territoryName: string;
  analysisDate: Date;
  timeframe: string;
  customerDistribution: {
    totalCustomers: number;
    byType: {
      hospitals: number;
      pharmacies: number;
      clinics: number;
      distributors: number;
      others: number;
    };
    byGeography: {
      division: string;
      district: string;
      count: number;
    }[];
  };
  salesTrends: {
    period: string;
    salesValue: number;
    salesVolume: number;
    growthRate: number;
  }[];
  competitiveAnalysis?: {
    marketShare: number;
    competitorCount: number;
    competitivePosition: 'LEADER' | 'CHALLENGER' | 'FOLLOWER' | 'NICHE';
    threats: string[];
    opportunities: string[];
  };
  marketOpportunities?: {
    untappedAreas: string[];
    growthPotential: number;
    recommendedActions: string[];
    investmentRequired: number;
  };
  riskAssessment?: {
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    riskFactors: {
      factor: string;
      impact: 'LOW' | 'MEDIUM' | 'HIGH';
      probability: 'LOW' | 'MEDIUM' | 'HIGH';
      mitigation: string;
    }[];
  };
}

export interface ComplianceValidationResponse {
  territoryId: string;
  isCompliant: boolean;
  validationDate: Date;
  validatedBy: string;
  complianceScore: number;
  issues: {
    issueType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    resolution?: string;
    deadline?: Date;
  }[];
  recommendations: string[];
  nextReviewDate: Date;
}

export interface ComplianceReport {
  reportType: string;
  generatedDate: Date;
  period: {
    startDate: Date;
    endDate: Date;
  };
  summary: {
    totalTerritories: number;
    compliantTerritories: number;
    nonCompliantTerritories: number;
    overallComplianceRate: number;
  };
  territories: {
    territoryId: string;
    territoryName: string;
    complianceStatus: 'COMPLIANT' | 'NON_COMPLIANT' | 'UNDER_REVIEW';
    complianceScore: number;
    lastValidationDate: Date;
    issues: number;
  }[];
  trends: {
    month: string;
    complianceRate: number;
  }[];
  recommendations: string[];
}

// ==================== QUERY OPTIONS ====================

export interface TerritoryQueryOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
  territoryType?: string;
  status?: string;
  division?: string;
  district?: string;
  assignedUserId?: string;
  searchTerm?: string;
  includePerformance?: boolean;
  includeAssignments?: boolean;
  includeCompliance?: boolean;
}

export interface PerformanceQueryOptions {
  startDate?: Date;
  endDate?: Date;
  metricTypes?: string[];
  includeComparison?: boolean;
  aggregationType: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
}

export interface AnalyticsOptions {
  analysisType: string;
  timeframe: string;
  includeCompetitiveAnalysis?: boolean;
  includeMarketOpportunities?: boolean;
  includeRiskAssessment?: boolean;
}

export interface ComplianceReportOptions {
  reportType: string;
  startDate?: Date;
  endDate?: Date;
  territoryIds?: string[];
  includeDetails?: boolean;
}

export interface OptimizationOptions {
  region?: string;
  optimizationType: string;
  includePerformanceData?: boolean;
  maxTerritories?: number;
}

// ==================== GEOGRAPHY INTERFACES ====================

export interface BangladeshDivision {
  divisionId: string;
  divisionName: string;
  divisionCode: string;
  districts: BangladeshDistrict[];
  area: number;
  population: number;
  pharmaceuticalCompanies: number;
}

export interface BangladeshDistrict {
  districtId: string;
  districtName: string;
  districtCode: string;
  divisionId: string;
  divisionName: string;
  upazilas: BangladeshUpazila[];
  area: number;
  population: number;
  pharmaceuticalDistributors: number;
}

export interface BangladeshUpazila {
  upazilaId: string;
  upazilaName: string;
  upazilaCode: string;
  districtId: string;
  districtName: string;
  unions: BangladeshUnion[];
  area: number;
  population: number;
  healthcareFacilities: number;
}

export interface BangladeshUnion {
  unionId: string;
  unionName: string;
  unionCode: string;
  upazilaId: string;
  upazilaName: string;
  villages: string[];
  area: number;
  population: number;
}

// ==================== OPTIMIZATION INTERFACES ====================

export interface OptimizationSuggestion {
  suggestionId: string;
  optimizationType: string;
  description: string;
  impact: {
    expectedImprovementPercentage: number;
    affectedTerritories: number;
    estimatedTimeframe: string;
  };
  changes: {
    territoryId: string;
    territoryName: string;
    changeType: 'BOUNDARY_ADJUSTMENT' | 'ASSIGNMENT_CHANGE' | 'SPLIT' | 'MERGE';
    details: string;
  }[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  feasibility: 'HIGH' | 'MEDIUM' | 'LOW';
  riskAssessment: string;
}

export interface OptimizationResult {
  optimizationId: string;
  requestId: string;
  status: 'COMPLETED' | 'PARTIAL' | 'FAILED';
  executionDate: Date;
  summary: {
    territoriesAffected: number;
    improvementAchieved: number;
    issuesEncountered: string[];
  };
  changes: {
    territoryId: string;
    oldBoundary: TerritoryBoundary;
    newBoundary: TerritoryBoundary;
    changeType: string;
    status: 'SUCCESS' | 'FAILED' | 'PARTIAL';
    error?: string;
  }[];
  rollbackAvailable: boolean;
  nextRecommendations: string[];
}