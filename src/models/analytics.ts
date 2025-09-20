/**
 * Pharmaceutical Analytics and Business Intelligence Model
 * 
 * This module provides comprehensive analytics and business intelligence capabilities
 * for pharmaceutical CRM operations including:
 * - Performance dashboards and KPI tracking
 * - Sales, marketing, and compliance analytics
 * - Predictive analytics and forecasting
 * - Real-time monitoring and alerting
 * - Custom reporting and data visualization
 * - Bangladesh pharmaceutical market analytics
 * - DGDA regulatory analytics and compliance tracking
 * 
 * @author Pharmaceutical CRM System
 * @version 1.0.0
 */

import { AuditableEntity } from './audit-trail';

// ===============================
// CORE ENUMS AND TYPES
// ===============================

/**
 * Types of analytics available in the pharmaceutical CRM system
 */
export enum AnalyticsType {
  SALES = 'sales',
  MARKETING = 'marketing',
  COMPLIANCE = 'compliance',
  FINANCIAL = 'financial',
  OPERATIONAL = 'operational',
  CUSTOMER = 'customer',
  TERRITORY = 'territory',
  REGULATORY = 'regulatory',
  PREDICTIVE = 'predictive',
  REAL_TIME = 'real_time'
}

/**
 * Key Performance Indicator metric types
 */
export enum MetricType {
  // Sales Metrics
  REVENUE = 'revenue',
  SALES_VOLUME = 'sales_volume',
  CONVERSION_RATE = 'conversion_rate',
  AVERAGE_DEAL_SIZE = 'average_deal_size',
  SALES_CYCLE_LENGTH = 'sales_cycle_length',
  QUOTA_ACHIEVEMENT = 'quota_achievement',
  
  // Marketing Metrics
  CAMPAIGN_ROI = 'campaign_roi',
  LEAD_GENERATION = 'lead_generation',
  COST_PER_ACQUISITION = 'cost_per_acquisition',
  ENGAGEMENT_RATE = 'engagement_rate',
  BRAND_AWARENESS = 'brand_awareness',
  
  // Compliance Metrics
  COMPLIANCE_RATE = 'compliance_rate',
  RISK_SCORE = 'risk_score',
  AUDIT_SCORE = 'audit_score',
  REGULATORY_VIOLATIONS = 'regulatory_violations',
  DGDA_APPROVAL_TIME = 'dgda_approval_time',
  
  // Operational Metrics
  CUSTOMER_SATISFACTION = 'customer_satisfaction',
  RESPONSE_TIME = 'response_time',
  PROCESS_EFFICIENCY = 'process_efficiency',
  DOCUMENT_PROCESSING_TIME = 'document_processing_time',
  
  // Financial Metrics
  PROFIT_MARGIN = 'profit_margin',
  COST_REDUCTION = 'cost_reduction',
  BUDGET_UTILIZATION = 'budget_utilization',
  
  // Customer Metrics
  CUSTOMER_LIFETIME_VALUE = 'customer_lifetime_value',
  RETENTION_RATE = 'retention_rate',
  CHURN_RATE = 'churn_rate',
  
  // Territory Metrics
  TERRITORY_COVERAGE = 'territory_coverage',
  MARKET_PENETRATION = 'market_penetration',
  TERRITORY_GROWTH = 'territory_growth'
}

/**
 * Chart and visualization types
 */
export enum ChartType {
  LINE = 'line',
  BAR = 'bar',
  PIE = 'pie',
  DONUT = 'donut',
  SCATTER = 'scatter',
  AREA = 'area',
  HEATMAP = 'heatmap',
  GAUGE = 'gauge',
  FUNNEL = 'funnel',
  WATERFALL = 'waterfall',
  TREEMAP = 'treemap',
  SANKEY = 'sankey',
  BUBBLE = 'bubble',
  RADAR = 'radar',
  BOX_PLOT = 'box_plot'
}

/**
 * Report frequency options
 */
export enum ReportFrequency {
  REAL_TIME = 'real_time',
  HOURLY = 'hourly',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
  ON_DEMAND = 'on_demand'
}

/**
 * Dashboard permission levels
 */
export enum DashboardPermission {
  VIEW = 'view',
  EDIT = 'edit',
  ADMIN = 'admin',
  OWNER = 'owner'
}

/**
 * Alert types for monitoring
 */
export enum AlertType {
  THRESHOLD_EXCEEDED = 'threshold_exceeded',
  THRESHOLD_BELOW = 'threshold_below',
  ANOMALY_DETECTED = 'anomaly_detected',
  TARGET_MISSED = 'target_missed',
  COMPLIANCE_VIOLATION = 'compliance_violation',
  SYSTEM_ERROR = 'system_error',
  DATA_QUALITY_ISSUE = 'data_quality_issue'
}

/**
 * Threshold comparison types
 */
export enum ThresholdType {
  GREATER_THAN = 'greater_than',
  LESS_THAN = 'less_than',
  EQUALS = 'equals',
  NOT_EQUALS = 'not_equals',
  BETWEEN = 'between',
  OUTSIDE_RANGE = 'outside_range'
}

/**
 * Data aggregation types
 */
export enum AggregationType {
  SUM = 'sum',
  AVERAGE = 'average',
  COUNT = 'count',
  MIN = 'min',
  MAX = 'max',
  MEDIAN = 'median',
  PERCENTAGE = 'percentage',
  GROWTH_RATE = 'growth_rate'
}

/**
 * Time period options for analytics
 */
export enum TimePeriod {
  LAST_24_HOURS = 'last_24_hours',
  LAST_7_DAYS = 'last_7_days',
  LAST_30_DAYS = 'last_30_days',
  LAST_90_DAYS = 'last_90_days',
  LAST_6_MONTHS = 'last_6_months',
  LAST_12_MONTHS = 'last_12_months',
  CURRENT_MONTH = 'current_month',
  CURRENT_QUARTER = 'current_quarter',
  CURRENT_YEAR = 'current_year',
  CUSTOM_RANGE = 'custom_range'
}

// ===============================
// CORE INTERFACES
// ===============================

/**
 * Data point for analytics calculations
 */
export interface AnalyticsDataPoint {
  timestamp: Date;
  value: number;
  label?: string;
  category?: string;
  metadata?: Record<string, any>;
}

/**
 * KPI metric definition and tracking
 */
export interface KPIMetric extends AuditableEntity {
  metricId: string;
  name: string;
  description: string;
  type: MetricType;
  analyticsType: AnalyticsType;
  
  // Metric Configuration
  unit: string; // e.g., 'BDT', '%', 'count', 'days'
  formula?: string;
  dataSource: string;
  
  // Target and Thresholds
  target?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  
  // Current Value and Trend
  currentValue: number;
  previousValue?: number;
  trend: 'up' | 'down' | 'stable';
  percentageChange?: number;
  
  // Time Configuration
  timePeriod: TimePeriod;
  lastCalculated: Date;
  nextCalculation?: Date;
  
  // Visualization
  preferredChartType: ChartType;
  displayOrder: number;
  isVisible: boolean;
  
  // Permissions
  ownerId: string;
  viewerIds: string[];
  editorIds: string[];
  
  // Bangladesh Pharmaceutical Context
  isDGDARelated: boolean;
  regulatoryCategory?: string;
  
  // Historical Data
  historicalData: AnalyticsDataPoint[];
  
  // Calculation Metadata
  calculationMethod: string;
  dependencies: string[]; // Other metric IDs this depends on
  isCalculated: boolean; // true if derived from other metrics
}

/**
 * Data visualization configuration
 */
export interface DataVisualization {
  visualizationId: string;
  title: string;
  description?: string;
  chartType: ChartType;
  
  // Data Configuration
  dataSource: string;
  metrics: string[]; // KPI metric IDs
  filters: Record<string, any>;
  groupBy?: string[];
  
  // Chart Configuration
  xAxis?: {
    field: string;
    label: string;
    type: 'category' | 'datetime' | 'numeric';
  };
  yAxis?: {
    field: string;
    label: string;
    format?: string;
  };
  
  // Styling
  colors: string[];
  height: number;
  width: number;
  
  // Interactivity
  isInteractive: boolean;
  drillDownEnabled: boolean;
  exportEnabled: boolean;
  
  // Refresh
  autoRefresh: boolean;
  refreshInterval?: number; // in seconds
}

/**
 * Dashboard widget configuration
 */
export interface DashboardWidget {
  widgetId: string;
  title: string;
  type: 'metric' | 'chart' | 'table' | 'text' | 'alert';
  
  // Position and Size
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  
  // Content
  metricId?: string;
  visualizationId?: string;
  content?: string; // for text widgets
  
  // Configuration
  config: Record<string, any>;
  isVisible: boolean;
  
  // Alerts
  hasAlerts: boolean;
  alertConfig?: {
    alertType: AlertType;
    threshold: number;
    thresholdType: ThresholdType;
    notificationEmails: string[];
  };
}

/**
 * Performance dashboard definition
 */
export interface PerformanceDashboard extends AuditableEntity {
  dashboardId: string;
  name: string;
  description: string;
  analyticsType: AnalyticsType;
  
  // Dashboard Configuration
  isPublic: boolean;
  isDefault: boolean;
  layout: 'grid' | 'flow' | 'custom';
  
  // Widgets and Content
  widgets: DashboardWidget[];
  metrics: string[]; // KPI metric IDs displayed
  
  // Permissions and Sharing
  ownerId: string;
  permissions: {
    userId: string;
    permission: DashboardPermission;
  }[];
  
  // Filtering and Time Range
  globalFilters: Record<string, any>;
  defaultTimePeriod: TimePeriod;
  customDateRange?: {
    startDate: Date;
    endDate: Date;
  };
  
  // Refresh and Updates
  autoRefresh: boolean;
  refreshInterval: number; // in seconds
  lastRefreshed: Date;
  
  // Bangladesh Pharmaceutical Context
  territory?: string;
  regulatoryFocus: boolean;
  dgdaCompliance: boolean;
  
  // Styling and Theming
  theme: 'light' | 'dark' | 'auto';
  primaryColor: string;
  
  // Export and Sharing
  exportFormats: ('pdf' | 'excel' | 'csv' | 'image')[];
  shareableLink?: string;
  embedCode?: string;
}

/**
 * Report template for custom reporting
 */
export interface ReportTemplate extends AuditableEntity {
  templateId: string;
  name: string;
  description: string;
  reportType: AnalyticsType;
  
  // Template Configuration
  format: 'pdf' | 'excel' | 'html' | 'csv';
  sections: ReportSection[];
  
  // Data Sources and Metrics
  dataSources: string[];
  metrics: string[];
  filters: Record<string, any>;
  
  // Scheduling
  frequency: ReportFrequency;
  scheduledTime?: string; // HH:MM format
  nextRun?: Date;
  
  // Recipients and Distribution
  recipients: {
    email: string;
    name: string;
    role: string;
  }[];
  
  // Parameters
  parameters: ReportParameter[];
  
  // Bangladesh Pharmaceutical Context
  regulatoryCompliance: boolean;
  dgdaRequirements: boolean;
  
  // Template Metadata
  isActive: boolean;
  lastGenerated?: Date;
  generationCount: number;
}

/**
 * Report section configuration
 */
export interface ReportSection {
  sectionId: string;
  title: string;
  order: number;
  type: 'summary' | 'chart' | 'table' | 'text' | 'metrics';
  
  // Content
  content?: string;
  metricIds?: string[];
  visualizationId?: string;
  
  // Formatting
  pageBreakBefore: boolean;
  pageBreakAfter: boolean;
}

/**
 * Report parameter for customization
 */
export interface ReportParameter {
  parameterId: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'dropdown' | 'multi-select';
  defaultValue: any;
  options?: any[];
  required: boolean;
}

/**
 * Alert configuration for monitoring
 */
export interface AnalyticsAlert extends AuditableEntity {
  alertId: string;
  name: string;
  description: string;
  alertType: AlertType;
  
  // Trigger Configuration
  metricId: string;
  thresholdType: ThresholdType;
  threshold: number;
  secondaryThreshold?: number; // for BETWEEN/OUTSIDE_RANGE
  
  // Notification Configuration
  recipients: string[]; // email addresses
  notificationChannels: ('email' | 'sms' | 'webhook' | 'dashboard')[];
  webhookUrl?: string;
  
  // Alert Lifecycle
  isActive: boolean;
  triggerCount: number;
  lastTriggered?: Date;
  
  // Suppression Rules
  suppressionDuration?: number; // in minutes
  suppressionConditions?: Record<string, any>;
  
  // Bangladesh Pharmaceutical Context
  isRegulatoryAlert: boolean;
  dgdaNotification: boolean;
  complianceLevel: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Main pharmaceutical analytics entity
 */
export interface PharmaceuticalAnalytics extends AuditableEntity {
  analyticsId: string;
  name: string;
  description: string;
  analyticsType: AnalyticsType;
  
  // Associated Entities
  companyId: string;
  userId?: string; // analyst/owner
  territoryId?: string;
  
  // Analytics Configuration
  metrics: KPIMetric[];
  dashboards: PerformanceDashboard[];
  reports: ReportTemplate[];
  alerts: AnalyticsAlert[];
  
  // Data Sources
  dataSources: {
    sourceId: string;
    sourceName: string;
    sourceType: 'database' | 'api' | 'file' | 'external';
    connectionConfig: Record<string, any>;
    lastSync?: Date;
    isActive: boolean;
  }[];
  
  // Processing Configuration
  processingSchedule: {
    frequency: ReportFrequency;
    scheduledTime?: string;
    timezone: string;
    isActive: boolean;
  };
  
  // Performance and Optimization
  cacheConfiguration: {
    enabled: boolean;
    duration: number; // in minutes
    autoRefresh: boolean;
  };
  
  // Bangladesh Pharmaceutical Context
  marketSegment: string;
  regulatoryCompliance: {
    dgdaCompliance: boolean;
    regulatoryReporting: boolean;
    complianceLevel: string;
  };
  
  // Data Quality
  dataQuality: {
    completenessScore: number;
    accuracyScore: number;
    timelinessScore: number;
    lastQualityCheck: Date;
  };
  
  // Usage Analytics
  usage: {
    totalViews: number;
    uniqueUsers: number;
    avgSessionDuration: number;
    popularDashboards: string[];
    popularReports: string[];
  };
}

// ===============================
// UTILITY TYPES
// ===============================

/**
 * Analytics calculation result
 */
export interface AnalyticsResult {
  metricId: string;
  value: number;
  previousValue?: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
  calculatedAt: Date;
  confidence?: number; // for predictive analytics
  metadata?: Record<string, any>;
}

/**
 * Forecasting configuration
 */
export interface ForecastingConfig {
  method: 'linear' | 'exponential' | 'seasonal' | 'arima' | 'prophet';
  periods: number; // number of periods to forecast
  seasonality?: 'auto' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  confidence: number; // confidence interval (0.9, 0.95, 0.99)
  includeHistory: boolean;
}

/**
 * Pharmaceutical market analysis
 */
export interface PharmaceuticalMarketAnalysis {
  marketSegment: string;
  totalMarketSize: number;
  marketGrowthRate: number;
  competitorAnalysis: {
    competitorName: string;
    marketShare: number;
    strength: string[];
    weakness: string[];
  }[];
  opportunityAreas: string[];
  threats: string[];
  recommendations: string[];
  lastUpdated: Date;
}

/**
 * Compliance analytics summary
 */
export interface ComplianceAnalyticsSummary {
  overallComplianceRate: number;
  dgdaComplianceRate: number;
  riskScore: number;
  violationCount: number;
  criticalIssues: number;
  remedationInProgress: number;
  averageResolutionTime: number; // in days
  upcomingDeadlines: {
    requirement: string;
    deadline: Date;
    status: string;
  }[];
  complianceTrends: AnalyticsDataPoint[];
}

/**
 * Sales analytics summary
 */
export interface SalesAnalyticsSummary {
  totalRevenue: number;
  revenueGrowth: number;
  totalDeals: number;
  averageDealSize: number;
  conversionRate: number;
  salesCycleLength: number; // in days
  quotaAchievement: number;
  topPerformingTerritories: {
    territoryId: string;
    territoryName: string;
    revenue: number;
    growth: number;
  }[];
  topPerformingProducts: {
    productId: string;
    productName: string;
    revenue: number;
    units: number;
  }[];
  salesTrends: AnalyticsDataPoint[];
}

/**
 * Marketing analytics summary
 */
export interface MarketingAnalyticsSummary {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  averageROI: number;
  leadGeneration: number;
  costPerAcquisition: number;
  engagementRate: number;
  topPerformingCampaigns: {
    campaignId: string;
    campaignName: string;
    roi: number;
    leads: number;
    spend: number;
  }[];
  channelPerformance: {
    channel: string;
    spend: number;
    leads: number;
    roi: number;
  }[];
  marketingTrends: AnalyticsDataPoint[];
}

// ===============================
// ANALYTICS UTILITIES CLASS
// ===============================

/**
 * Comprehensive analytics utilities for pharmaceutical CRM operations
 * Provides calculation methods, data processing, and analytics functions
 */
export class AnalyticsUtils {
  
  // ===============================
  // KPI CALCULATION METHODS
  // ===============================
  
  /**
   * Calculate sales performance metrics
   */
  static calculateSalesMetrics(
    salesData: any[],
    timePeriod: TimePeriod,
    previousPeriodData?: any[]
  ): SalesAnalyticsSummary {
    const totalRevenue = salesData.reduce((sum, sale) => sum + (sale.amount || 0), 0);
    const totalDeals = salesData.length;
    const averageDealSize = totalDeals > 0 ? totalRevenue / totalDeals : 0;
    
    // Calculate growth rate
    let revenueGrowth = 0;
    if (previousPeriodData && previousPeriodData.length > 0) {
      const previousRevenue = previousPeriodData.reduce((sum, sale) => sum + (sale.amount || 0), 0);
      revenueGrowth = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;
    }
    
    // Calculate conversion rate
    const totalOpportunities = salesData.reduce((sum, sale) => sum + (sale.opportunities || 0), 0);
    const conversionRate = totalOpportunities > 0 ? (totalDeals / totalOpportunities) * 100 : 0;
    
    // Calculate average sales cycle length
    const salesCycleLength = salesData
      .filter(sale => sale.cycleLength)
      .reduce((sum, sale, _, arr) => sum + sale.cycleLength / arr.length, 0);
    
    // Calculate quota achievement
    const totalQuota = salesData.reduce((sum, sale) => sum + (sale.quota || 0), 0);
    const quotaAchievement = totalQuota > 0 ? (totalRevenue / totalQuota) * 100 : 0;
    
    // Top performing territories
    const territoryPerformance = new Map();
    salesData.forEach(sale => {
      if (sale.territoryId && sale.territoryName) {
        const current = territoryPerformance.get(sale.territoryId) || { 
          territoryId: sale.territoryId, 
          territoryName: sale.territoryName, 
          revenue: 0, 
          count: 0 
        };
        current.revenue += sale.amount || 0;
        current.count += 1;
        territoryPerformance.set(sale.territoryId, current);
      }
    });
    
    const topPerformingTerritories = Array.from(territoryPerformance.values())
      .map(territory => ({
        ...territory,
        growth: 0 // Would calculate with historical data
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
    
    // Generate sales trends
    const salesTrends = this.generateTrendData(salesData, 'amount', timePeriod);
    
    return {
      totalRevenue,
      revenueGrowth,
      totalDeals,
      averageDealSize,
      conversionRate,
      salesCycleLength,
      quotaAchievement,
      topPerformingTerritories,
      topPerformingProducts: [], // Would be populated with product data
      salesTrends
    };
  }
  
  /**
   * Calculate marketing performance metrics
   */
  static calculateMarketingMetrics(
    campaignData: any[],
    timePeriod: TimePeriod
  ): MarketingAnalyticsSummary {
    const totalCampaigns = campaignData.length;
    const activeCampaigns = campaignData.filter(c => c.status === 'active').length;
    const totalSpend = campaignData.reduce((sum, campaign) => sum + (campaign.budget || 0), 0);
    const totalLeads = campaignData.reduce((sum, campaign) => sum + (campaign.leads || 0), 0);
    const totalRevenue = campaignData.reduce((sum, campaign) => sum + (campaign.revenue || 0), 0);
    
    // Calculate ROI
    const averageROI = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;
    
    // Calculate cost per acquisition
    const costPerAcquisition = totalLeads > 0 ? totalSpend / totalLeads : 0;
    
    // Calculate engagement rate
    const totalEngagements = campaignData.reduce((sum, campaign) => sum + (campaign.engagements || 0), 0);
    const totalImpressions = campaignData.reduce((sum, campaign) => sum + (campaign.impressions || 0), 0);
    const engagementRate = totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;
    
    // Top performing campaigns
    const topPerformingCampaigns = campaignData
      .map(campaign => ({
        campaignId: campaign.id,
        campaignName: campaign.name,
        roi: campaign.budget > 0 ? ((campaign.revenue - campaign.budget) / campaign.budget) * 100 : 0,
        leads: campaign.leads || 0,
        spend: campaign.budget || 0
      }))
      .sort((a, b) => b.roi - a.roi)
      .slice(0, 5);
    
    // Channel performance
    const channelPerformance = new Map();
    campaignData.forEach(campaign => {
      campaign.channels?.forEach((channel: any) => {
        const current = channelPerformance.get(channel.type) || { 
          channel: channel.type, 
          spend: 0, 
          leads: 0, 
          revenue: 0 
        };
        current.spend += channel.budget || 0;
        current.leads += channel.leads || 0;
        current.revenue += channel.revenue || 0;
        channelPerformance.set(channel.type, current);
      });
    });
    
    const channelPerformanceArray = Array.from(channelPerformance.values())
      .map(channel => ({
        ...channel,
        roi: channel.spend > 0 ? ((channel.revenue - channel.spend) / channel.spend) * 100 : 0
      }));
    
    // Generate marketing trends
    const marketingTrends = this.generateTrendData(campaignData, 'revenue', timePeriod);
    
    return {
      totalCampaigns,
      activeCampaigns,
      totalSpend,
      averageROI,
      leadGeneration: totalLeads,
      costPerAcquisition,
      engagementRate,
      topPerformingCampaigns,
      channelPerformance: channelPerformanceArray,
      marketingTrends
    };
  }
  
  /**
   * Calculate compliance analytics
   */
  static calculateComplianceMetrics(
    complianceData: any[],
    dgdaData: any[],
    timePeriod: TimePeriod
  ): ComplianceAnalyticsSummary {
    const totalRequirements = complianceData.length;
    const compliantRequirements = complianceData.filter(req => req.status === 'compliant').length;
    const overallComplianceRate = totalRequirements > 0 ? (compliantRequirements / totalRequirements) * 100 : 0;
    
    // DGDA specific compliance
    const dgdaCompliant = dgdaData.filter(req => req.status === 'approved').length;
    const dgdaComplianceRate = dgdaData.length > 0 ? (dgdaCompliant / dgdaData.length) * 100 : 0;
    
    // Risk scoring
    const riskScore = this.calculateRiskScore(complianceData);
    
    // Violations and issues
    const violationCount = complianceData.filter(req => req.status === 'violation').length;
    const criticalIssues = complianceData.filter(req => req.severity === 'critical').length;
    const remedationInProgress = complianceData.filter(req => req.status === 'remediation').length;
    
    // Resolution time
    const resolvedIssues = complianceData.filter(req => req.resolvedAt && req.createdAt);
    const averageResolutionTime = resolvedIssues.length > 0 
      ? resolvedIssues.reduce((sum, issue) => {
          const timeDiff = new Date(issue.resolvedAt).getTime() - new Date(issue.createdAt).getTime();
          return sum + (timeDiff / (1000 * 60 * 60 * 24)); // Convert to days
        }, 0) / resolvedIssues.length
      : 0;
    
    // Upcoming deadlines
    const upcomingDeadlines = complianceData
      .filter(req => req.deadline && new Date(req.deadline) > new Date())
      .map(req => ({
        requirement: req.name,
        deadline: new Date(req.deadline),
        status: req.status
      }))
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
      .slice(0, 10);
    
    // Generate compliance trends
    const complianceTrends = this.generateComplianceTrendData(complianceData, timePeriod);
    
    return {
      overallComplianceRate,
      dgdaComplianceRate,
      riskScore,
      violationCount,
      criticalIssues,
      remedationInProgress,
      averageResolutionTime,
      upcomingDeadlines,
      complianceTrends
    };
  }
  
  // ===============================
  // PREDICTIVE ANALYTICS METHODS
  // ===============================
  
  /**
   * Generate sales forecast using linear regression
   */
  static generateSalesForecast(
    historicalData: AnalyticsDataPoint[],
    config: ForecastingConfig
  ): AnalyticsDataPoint[] {
    if (historicalData.length < 2) {
      return [];
    }
    
    // Simple linear regression for demonstration
    const n = historicalData.length;
    const sumX = historicalData.reduce((sum, _, index) => sum + index, 0);
    const sumY = historicalData.reduce((sum, point) => sum + point.value, 0);
    const sumXY = historicalData.reduce((sum, point, index) => sum + (index * point.value), 0);
    const sumXX = historicalData.reduce((sum, _, index) => sum + (index * index), 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const forecast: AnalyticsDataPoint[] = [];
    const lastDataPoint = historicalData[historicalData.length - 1];
    if (!lastDataPoint) {
      return [];
    }
    const lastDate = new Date(lastDataPoint.timestamp);
    
    for (let i = 1; i <= config.periods; i++) {
      const futureDate = new Date(lastDate);
      futureDate.setDate(futureDate.getDate() + i);
      
      const predictedValue = slope * (n + i - 1) + intercept;
      
      forecast.push({
        timestamp: futureDate,
        value: Math.max(0, predictedValue), // Ensure non-negative values
        label: `Forecast Period ${i}`,
        metadata: {
          confidence: config.confidence,
          method: config.method,
          isForecast: true
        }
      });
    }
    
    return forecast;
  }
  
  /**
   * Detect anomalies in data
   */
  static detectAnomalies(
    data: AnalyticsDataPoint[],
    threshold: number = 2.5
  ): AnalyticsDataPoint[] {
    if (data.length < 3) {
      return [];
    }
    
    // Calculate mean and standard deviation
    const values = data.map(point => point.value);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    // Identify anomalies
    return data.filter(point => {
      const zScore = Math.abs((point.value - mean) / stdDev);
      return zScore > threshold;
    });
  }
  
  /**
   * Calculate customer lifetime value prediction
   */
  static calculateCustomerLifetimeValue(
    customerData: any[],
    averageLifespan: number // in months
  ): number {
    if (customerData.length === 0) {
      return 0;
    }
    
    const totalRevenue = customerData.reduce((sum, customer) => sum + (customer.totalRevenue || 0), 0);
    const averageMonthlyRevenue = totalRevenue / customerData.length;
    
    return averageMonthlyRevenue * averageLifespan;
  }
  
  // ===============================
  // DATA PROCESSING METHODS
  // ===============================
  
  /**
   * Generate trend data for visualization
   */
  static generateTrendData(
    data: any[],
    valueField: string,
    timePeriod: TimePeriod
  ): AnalyticsDataPoint[] {
    const groupedData = new Map();
    
    data.forEach(item => {
      if (item[valueField] && item.createdAt) {
        const date = new Date(item.createdAt);
        const key = this.getTimePeriodKey(date, timePeriod);
        
        const current = groupedData.get(key) || { sum: 0, count: 0, date };
        current.sum += item[valueField];
        current.count += 1;
        groupedData.set(key, current);
      }
    });
    
    return Array.from(groupedData.entries())
      .map(([key, group]) => ({
        timestamp: group.date,
        value: group.sum,
        label: key,
        metadata: { count: group.count }
      }))
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  
  /**
   * Generate compliance trend data
   */
  static generateComplianceTrendData(
    complianceData: any[],
    timePeriod: TimePeriod
  ): AnalyticsDataPoint[] {
    const groupedData = new Map();
    
    complianceData.forEach(item => {
      if (item.createdAt) {
        const date = new Date(item.createdAt);
        const key = this.getTimePeriodKey(date, timePeriod);
        
        const current = groupedData.get(key) || { 
          compliant: 0, 
          total: 0, 
          date 
        };
        current.total += 1;
        if (item.status === 'compliant') {
          current.compliant += 1;
        }
        groupedData.set(key, current);
      }
    });
    
    return Array.from(groupedData.entries())
      .map(([key, group]) => ({
        timestamp: group.date,
        value: group.total > 0 ? (group.compliant / group.total) * 100 : 0,
        label: key,
        metadata: { 
          compliant: group.compliant, 
          total: group.total 
        }
      }))
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  
  /**
   * Calculate risk score based on compliance data
   */
  static calculateRiskScore(complianceData: any[]): number {
    if (complianceData.length === 0) {
      return 0;
    }
    
    let riskScore = 0;
    const weights = {
      critical: 10,
      high: 7,
      medium: 4,
      low: 1
    };
    
    complianceData.forEach(item => {
      const severity = item.severity || 'low';
      const weight = weights[severity as keyof typeof weights] || 1;
      
      if (item.status === 'violation') {
        riskScore += weight * 2;
      } else if (item.status === 'at_risk') {
        riskScore += weight;
      }
    });
    
    // Normalize to 0-100 scale
    const maxPossibleScore = complianceData.length * weights.critical * 2;
    return maxPossibleScore > 0 ? (riskScore / maxPossibleScore) * 100 : 0;
  }
  
  /**
   * Get time period key for grouping data
   */
  static getTimePeriodKey(date: Date, timePeriod: TimePeriod): string {
    switch (timePeriod) {
      case TimePeriod.LAST_24_HOURS:
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
      case TimePeriod.LAST_7_DAYS:
      case TimePeriod.LAST_30_DAYS:
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      case TimePeriod.LAST_90_DAYS:
      case TimePeriod.LAST_6_MONTHS:
        const weekNumber = Math.floor(date.getDate() / 7);
        return `${date.getFullYear()}-${date.getMonth()}-W${weekNumber}`;
      case TimePeriod.LAST_12_MONTHS:
      case TimePeriod.CURRENT_YEAR:
        return `${date.getFullYear()}-${date.getMonth()}`;
      default:
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    }
  }
  
  // ===============================
  // REPORT GENERATION METHODS
  // ===============================
  
  /**
   * Generate executive summary report
   */
  static generateExecutiveSummary(
    salesSummary: SalesAnalyticsSummary,
    marketingSummary: MarketingAnalyticsSummary,
    complianceSummary: ComplianceAnalyticsSummary
  ): any {
    return {
      title: 'Pharmaceutical CRM Executive Summary',
      generatedAt: new Date(),
      keyMetrics: {
        totalRevenue: salesSummary.totalRevenue,
        revenueGrowth: salesSummary.revenueGrowth,
        marketingROI: marketingSummary.averageROI,
        complianceRate: complianceSummary.overallComplianceRate,
        dgdaComplianceRate: complianceSummary.dgdaComplianceRate,
        riskScore: complianceSummary.riskScore
      },
      insights: [
        `Revenue growth of ${salesSummary.revenueGrowth.toFixed(1)}% compared to previous period`,
        `Marketing campaigns generated ${marketingSummary.leadGeneration} leads with ${marketingSummary.averageROI.toFixed(1)}% ROI`,
        `Overall compliance rate: ${complianceSummary.overallComplianceRate.toFixed(1)}%`,
        `DGDA compliance rate: ${complianceSummary.dgdaComplianceRate.toFixed(1)}%`,
        `${complianceSummary.criticalIssues} critical compliance issues require immediate attention`
      ],
      recommendations: this.generateRecommendations(salesSummary, marketingSummary, complianceSummary)
    };
  }
  
  /**
   * Generate recommendations based on analytics
   */
  static generateRecommendations(
    salesSummary: SalesAnalyticsSummary,
    marketingSummary: MarketingAnalyticsSummary,
    complianceSummary: ComplianceAnalyticsSummary
  ): string[] {
    const recommendations: string[] = [];
    
    // Sales recommendations
    if (salesSummary.conversionRate < 20) {
      recommendations.push('Focus on improving lead qualification to increase conversion rate');
    }
    if (salesSummary.salesCycleLength > 90) {
      recommendations.push('Streamline sales process to reduce average sales cycle length');
    }
    
    // Marketing recommendations
    if (marketingSummary.averageROI < 200) {
      recommendations.push('Review marketing campaign strategies to improve ROI');
    }
    if (marketingSummary.costPerAcquisition > 1000) {
      recommendations.push('Optimize marketing channels to reduce cost per acquisition');
    }
    
    // Compliance recommendations
    if (complianceSummary.overallComplianceRate < 90) {
      recommendations.push('Implement additional compliance monitoring and training programs');
    }
    if (complianceSummary.dgdaComplianceRate < 95) {
      recommendations.push('Prioritize DGDA compliance improvements to meet regulatory standards');
    }
    if (complianceSummary.riskScore > 70) {
      recommendations.push('Address high-risk compliance issues immediately to prevent violations');
    }
    
    return recommendations;
  }
  
  // ===============================
  // DASHBOARD HELPER METHODS
  // ===============================
  
  /**
   * Generate dashboard widgets configuration
   */
  static generateDefaultDashboardWidgets(analyticsType: AnalyticsType): DashboardWidget[] {
    const baseWidgets: DashboardWidget[] = [];
    
    switch (analyticsType) {
      case AnalyticsType.SALES:
        baseWidgets.push(
          {
            widgetId: 'sales-revenue',
            title: 'Total Revenue',
            type: 'metric',
            position: { x: 0, y: 0, width: 3, height: 2 },
            metricId: 'total-revenue',
            config: { format: 'currency', currency: 'BDT' },
            isVisible: true,
            hasAlerts: true,
            alertConfig: {
              alertType: AlertType.THRESHOLD_BELOW,
              threshold: 1000000,
              thresholdType: ThresholdType.LESS_THAN,
              notificationEmails: []
            }
          },
          {
            widgetId: 'conversion-rate',
            title: 'Conversion Rate',
            type: 'metric',
            position: { x: 3, y: 0, width: 3, height: 2 },
            metricId: 'conversion-rate',
            config: { format: 'percentage' },
            isVisible: true,
            hasAlerts: false
          }
        );
        break;
        
      case AnalyticsType.MARKETING:
        baseWidgets.push(
          {
            widgetId: 'marketing-roi',
            title: 'Marketing ROI',
            type: 'metric',
            position: { x: 0, y: 0, width: 3, height: 2 },
            metricId: 'marketing-roi',
            config: { format: 'percentage' },
            isVisible: true,
            hasAlerts: false
          },
          {
            widgetId: 'lead-generation',
            title: 'Lead Generation',
            type: 'chart',
            position: { x: 3, y: 0, width: 6, height: 4 },
            visualizationId: 'lead-generation-chart',
            config: { chartType: 'line' },
            isVisible: true,
            hasAlerts: false
          }
        );
        break;
        
      case AnalyticsType.COMPLIANCE:
        baseWidgets.push(
          {
            widgetId: 'compliance-rate',
            title: 'Overall Compliance Rate',
            type: 'metric',
            position: { x: 0, y: 0, width: 3, height: 2 },
            metricId: 'compliance-rate',
            config: { format: 'percentage' },
            isVisible: true,
            hasAlerts: true,
            alertConfig: {
              alertType: AlertType.THRESHOLD_BELOW,
              threshold: 90,
              thresholdType: ThresholdType.LESS_THAN,
              notificationEmails: []
            }
          },
          {
            widgetId: 'risk-score',
            title: 'Risk Score',
            type: 'metric',
            position: { x: 3, y: 0, width: 3, height: 2 },
            metricId: 'risk-score',
            config: { format: 'number' },
            isVisible: true,
            hasAlerts: true,
            alertConfig: {
              alertType: AlertType.THRESHOLD_EXCEEDED,
              threshold: 70,
              thresholdType: ThresholdType.GREATER_THAN,
              notificationEmails: []
            }
          }
        );
        break;
    }
    
    return baseWidgets;
  }
  
  /**
   * Validate metric calculation
   */
  static validateMetricValue(value: number, metricType: MetricType): boolean {
    switch (metricType) {
      case MetricType.CONVERSION_RATE:
      case MetricType.COMPLIANCE_RATE:
      case MetricType.RETENTION_RATE:
        return value >= 0 && value <= 100;
      case MetricType.REVENUE:
      case MetricType.SALES_VOLUME:
      case MetricType.AVERAGE_DEAL_SIZE:
        return value >= 0;
      case MetricType.RISK_SCORE:
        return value >= 0 && value <= 100;
      default:
        return !isNaN(value) && isFinite(value);
    }
  }
  
  /**
   * Format metric value for display
   */
  static formatMetricValue(value: number, metricType: MetricType): string {
    if (!this.validateMetricValue(value, metricType)) {
      return 'Invalid';
    }
    
    switch (metricType) {
      case MetricType.REVENUE:
      case MetricType.AVERAGE_DEAL_SIZE:
        return new Intl.NumberFormat('en-BD', {
          style: 'currency',
          currency: 'BDT',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      
      case MetricType.CONVERSION_RATE:
      case MetricType.COMPLIANCE_RATE:
      case MetricType.RETENTION_RATE:
        return `${value.toFixed(1)}%`;
      
      case MetricType.SALES_CYCLE_LENGTH:
      case MetricType.DGDA_APPROVAL_TIME:
        return `${Math.round(value)} days`;
      
      default:
        return value.toLocaleString('en-BD');
    }
  }
}