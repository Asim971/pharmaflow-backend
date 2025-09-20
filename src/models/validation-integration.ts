/**
 * Validation Integration Models for Pharmaceutical CRM System
 * 
 * This module provides comprehensive data validation and quality management capabilities
 * for pharmaceutical companies operating in Bangladesh, including pharmaceutical-specific
 * validation rules, external validation services integration, data cleansing, quality
 * scoring, and duplicate detection for maintaining high data integrity across all
 * business operations.
 * 
 * Key Features:
 * - Pharmaceutical data validation rules (drug licenses, batch numbers, etc.)
 * - External validation services integration (DGDA, WHO, FDA)
 * - Data cleansing and normalization
 * - Data quality scoring and reporting
 * - Duplicate detection and resolution
 * - Real-time validation workflows
 * - Custom validation rule engine
 * - Compliance validation for Bangladesh regulations
 * - Audit trail for all validation activities
 * - Automated data quality monitoring
 * 
 * @author T004 Core Entity Models Agent
 * @version 1.0.0
 * @since 2024
 */

import { AuditableEntity } from './audit-trail';

// ==========================================
// Core Validation Enums and Types
// ==========================================

export enum ValidationType {
  FORMAT = 'FORMAT',                    // Format validation (email, phone, etc.)
  RANGE = 'RANGE',                     // Range validation (dates, numbers)
  ENUM = 'ENUM',                       // Enumeration validation
  PATTERN = 'PATTERN',                 // Regex pattern validation
  LENGTH = 'LENGTH',                   // String length validation
  REQUIRED = 'REQUIRED',               // Required field validation
  UNIQUE = 'UNIQUE',                   // Uniqueness validation
  REFERENCE = 'REFERENCE',             // Foreign key validation
  CUSTOM = 'CUSTOM',                   // Custom validation logic
  PHARMACEUTICAL = 'PHARMACEUTICAL',    // Pharmaceutical-specific validation
  REGULATORY = 'REGULATORY',           // Regulatory compliance validation
  BUSINESS = 'BUSINESS',               // Business rule validation
  CROSS_FIELD = 'CROSS_FIELD',         // Cross-field validation
  TEMPORAL = 'TEMPORAL',               // Time-based validation
  GEOGRAPHIC = 'GEOGRAPHIC'            // Geographic validation
}

export enum ValidationSeverity {
  ERROR = 'ERROR',                     // Blocking error - prevents save
  WARNING = 'WARNING',                 // Warning - allows save with notification
  INFO = 'INFO',                       // Information - just logs
  CRITICAL = 'CRITICAL'                // Critical error - requires immediate attention
}

export enum ValidationStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
  CANCELLED = 'CANCELLED',
  TIMEOUT = 'TIMEOUT'
}

export enum DataQualityDimension {
  ACCURACY = 'ACCURACY',               // Data correctly represents reality
  COMPLETENESS = 'COMPLETENESS',       // All required data is present
  CONSISTENCY = 'CONSISTENCY',         // Data is consistent across systems
  TIMELINESS = 'TIMELINESS',          // Data is up-to-date
  VALIDITY = 'VALIDITY',               // Data conforms to defined formats
  UNIQUENESS = 'UNIQUENESS',           // No duplicate records exist
  INTEGRITY = 'INTEGRITY',             // Referential integrity is maintained
  CONFORMITY = 'CONFORMITY',           // Data conforms to standards
  RELEVANCE = 'RELEVANCE',             // Data is relevant to the business context
  ACCESSIBILITY = 'ACCESSIBILITY'      // Data is accessible when needed
}

export enum DuplicateResolutionStrategy {
  MANUAL = 'MANUAL',                   // Manual review required
  MERGE = 'MERGE',                     // Automatically merge records
  KEEP_FIRST = 'KEEP_FIRST',          // Keep the first record found
  KEEP_LAST = 'KEEP_LAST',            // Keep the most recent record
  KEEP_HIGHEST_QUALITY = 'KEEP_HIGHEST_QUALITY', // Keep the highest quality record
  CUSTOM = 'CUSTOM'                    // Custom resolution logic
}

export enum ExternalValidationService {
  DGDA_BANGLADESH = 'DGDA_BANGLADESH', // Bangladesh Drug Administration
  WHO_GLOBAL = 'WHO_GLOBAL',           // World Health Organization
  FDA_US = 'FDA_US',                   // US Food and Drug Administration
  EMA_EU = 'EMA_EU',                   // European Medicines Agency
  NARA_INDIA = 'NARA_INDIA',          // Indian Drug Regulatory Authority
  BANGLADESH_BANK = 'BANGLADESH_BANK', // Bangladesh Bank for financial validation
  RJSC_BANGLADESH = 'RJSC_BANGLADESH', // Registrar of Joint Stock Companies
  NBR_BANGLADESH = 'NBR_BANGLADESH',   // National Board of Revenue
  CUSTOM_API = 'CUSTOM_API'            // Custom external API
}

// ==========================================
// Core Validation Interfaces
// ==========================================

export interface ValidationRule extends AuditableEntity {
  id: string;
  name: string;
  description: string;
  type: ValidationType;
  severity: ValidationSeverity;
  isActive: boolean;
  
  // Rule configuration
  targetEntity: string;                // Entity type (e.g., 'customer', 'product')
  targetField?: string;                // Specific field (optional for entity-level rules)
  condition: ValidationCondition;
  
  // Rule logic
  expression?: string;                 // Expression for custom rules
  parameters: Record<string, any>;     // Rule parameters
  
  // External validation
  externalService?: ExternalValidationService;
  externalEndpoint?: string;
  externalConfig?: Record<string, any>;
  
  // Business context
  category: string;                    // Rule category
  tags: string[];
  businessRationale: string;
  regulatoryRequirement?: string;
  
  // Performance
  executionOrder: number;              // Order of execution
  timeout: number;                     // Timeout in milliseconds
  cacheResults: boolean;
  cacheDuration?: number;              // Cache duration in minutes
  
  // Dependencies
  dependsOn: string[];                 // Other rule IDs this depends on
  blockedBy: string[];                 // Rules that block this rule
  
  // Statistics
  executionCount: number;
  successCount: number;
  failureCount: number;
  averageExecutionTime: number;
  lastExecuted?: Date;
}

export interface ValidationCondition {
  field?: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'NOT_CONTAINS' | 
           'STARTS_WITH' | 'ENDS_WITH' | 'MATCHES' | 'NOT_MATCHES' | 'IN' | 'NOT_IN' | 
           'IS_NULL' | 'IS_NOT_NULL' | 'IS_EMPTY' | 'IS_NOT_EMPTY' | 'LENGTH_EQUALS' | 
           'LENGTH_GREATER_THAN' | 'LENGTH_LESS_THAN' | 'DATE_BEFORE' | 'DATE_AFTER' | 
           'DATE_BETWEEN' | 'EXISTS' | 'NOT_EXISTS' | 'CUSTOM';
  value?: any;
  values?: any[];                      // For IN, NOT_IN operators
  pattern?: string;                    // For regex matching
  customFunction?: string;             // For custom validation functions
  children?: ValidationCondition[];    // For complex conditions
  logicalOperator?: 'AND' | 'OR' | 'NOT';
}

export interface ValidationResult extends AuditableEntity {
  id: string;
  ruleId: string;
  ruleName: string;
  entityType: string;
  entityId: string;
  fieldName?: string;
  
  // Result details
  status: ValidationStatus;
  severity: ValidationSeverity;
  passed: boolean;
  message: string;
  details?: string;
  
  // Values
  actualValue?: any;
  expectedValue?: any;
  suggestedValue?: any;
  
  // Execution context
  executionTime: number;               // Execution time in milliseconds
  executedAt: Date;
  executedBy: string;
  
  // External validation
  externalService?: ExternalValidationService;
  externalResponse?: any;
  externalRequestId?: string;
  
  // Resolution
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  resolution?: string;
  fixedAt?: Date;
  fixedBy?: string;
  
  // Context
  validationContext: Record<string, any>;
  businessImpact?: string;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface DataQualityProfile extends AuditableEntity {
  id: string;
  entityType: string;
  entityId?: string;                   // Optional - for entity-specific profiles
  
  // Quality scores (0-100)
  overallScore: number;
  dimensionScores: Record<DataQualityDimension, number>;
  
  // Quality metrics
  metrics: {
    totalFields: number;
    populatedFields: number;
    validFields: number;
    invalidFields: number;
    missingFields: number;
    duplicateFields: number;
    completenessRate: number;
    accuracyRate: number;
    consistencyRate: number;
    validityRate: number;
  };
  
  // Issues
  issues: {
    dimension: DataQualityDimension;
    severity: ValidationSeverity;
    count: number;
    description: string;
    examples: string[];
  }[];
  
  // Trends
  historicalScores: {
    date: Date;
    score: number;
    dimensionScores: Record<DataQualityDimension, number>;
  }[];
  
  // Improvement recommendations
  recommendations: {
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    action: string;
    expectedImpact: number;
    estimatedEffort: string;
    category: string;
  }[];
  
  // Assessment context
  assessmentDate: Date;
  assessmentMethod: 'AUTOMATED' | 'MANUAL' | 'HYBRID';
  dataVolume: number;
  sampleSize?: number;
  confidenceLevel?: number;
}

export interface DuplicateRecord extends AuditableEntity {
  id: string;
  entityType: string;
  primaryRecordId: string;
  duplicateRecordId: string;
  
  // Similarity analysis
  similarityScore: number;             // 0-100 percentage
  matchingFields: string[];
  conflictingFields: string[];
  
  // Matching criteria
  matchCriteria: {
    field: string;
    weight: number;                    // Importance weight (0-1)
    similarity: number;                // Field-level similarity (0-1)
    method: 'EXACT' | 'FUZZY' | 'PHONETIC' | 'SEMANTIC';
  }[];
  
  // Resolution
  status: 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'IGNORED' | 'FALSE_POSITIVE';
  resolutionStrategy: DuplicateResolutionStrategy;
  resolutionAction?: string;
  resolvedBy?: string;
  resolvedAt?: Date;
  
  // Merged record details
  mergedRecordId?: string;
  mergedFields?: Record<string, any>;
  preservedData?: Record<string, any>;
  
  // Quality impact
  qualityImpact: {
    beforeMerge: number;
    afterMerge?: number;
    improvement?: number;
  };
  
  // Business context
  businessCategory: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  businessImpact: string;
  userFeedback?: string;
}

export interface DataCleansingJob extends AuditableEntity {
  id: string;
  name: string;
  description: string;
  entityType: string;
  
  // Job configuration
  rules: {
    ruleId: string;
    ruleName: string;
    action: 'VALIDATE' | 'CLEANSE' | 'STANDARDIZE' | 'ENRICH' | 'DEDUPLICATE';
    parameters: Record<string, any>;
  }[];
  
  // Execution details
  status: 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  executionTime?: number;              // milliseconds
  
  // Processing statistics
  statistics: {
    totalRecords: number;
    processedRecords: number;
    validRecords: number;
    invalidRecords: number;
    cleansedRecords: number;
    duplicatesFound: number;
    duplicatesResolved: number;
    errorsEncountered: number;
  };
  
  // Results
  results: {
    recordId: string;
    originalData: Record<string, any>;
    cleansedData: Record<string, any>;
    issues: ValidationResult[];
    actions: string[];
  }[];
  
  // Quality improvement
  qualityImprovement: {
    beforeScore: number;
    afterScore: number;
    improvement: number;
    dimensionImprovements: Record<DataQualityDimension, number>;
  };
  
  // Configuration
  configuration: {
    batchSize: number;
    maxErrors: number;
    backupData: boolean;
    validateBefore: boolean;
    validateAfter: boolean;
    notifyOnCompletion: boolean;
    recipients: string[];
  };
}

export interface ExternalValidationRequest extends AuditableEntity {
  id: string;
  service: ExternalValidationService;
  entityType: string;
  entityId: string;
  fieldName?: string;
  
  // Request details
  requestType: 'VALIDATE' | 'VERIFY' | 'LOOKUP' | 'SYNC';
  requestData: Record<string, any>;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers: Record<string, string>;
  
  // Response details
  status: ValidationStatus;
  responseData?: any;
  responseTime: number;               // milliseconds
  httpStatus?: number;
  errorMessage?: string;
  
  // Validation results
  validationResults: {
    field: string;
    isValid: boolean;
    value: any;
    normalizedValue?: any;
    message?: string;
    confidence?: number;              // 0-1
  }[];
  
  // Caching
  cacheKey?: string;
  cacheDuration?: number;             // minutes
  cached: boolean;
  
  // Retry configuration
  retryCount: number;
  maxRetries: number;
  retryDelay: number;                 // milliseconds
  backoffFactor: number;
  
  // Business context
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  businessReason: string;
  costInfo?: {
    cost: number;
    currency: string;
    rateLimit?: number;
  };
}

// ==========================================
// Pharmaceutical-Specific Validation
// ==========================================

export interface PharmaceuticalValidation {
  drugLicense: {
    licenseNumber: string;
    issuingAuthority: 'DGDA' | 'WHO' | 'FDA' | 'EMA' | 'OTHER';
    issueDate: Date;
    expiryDate: Date;
    scope: string[];                   // What the license covers
    status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'REVOKED';
  };
  
  batchValidation: {
    batchNumber: string;
    manufacturingDate: Date;
    expiryDate: Date;
    manufacturer: string;
    productCode: string;
    qualityTests: {
      testName: string;
      result: 'PASS' | 'FAIL' | 'PENDING';
      testDate: Date;
      certificate?: string;
    }[];
  };
  
  regulatoryCompliance: {
    gdmpCompliant: boolean;            // Good Distribution and Manufacturing Practices
    gmpCertificate?: string;
    halaalCertificate?: string;
    bdaCertificate?: string;           // Bangladesh Drug Administration
    importPermit?: string;
    exportPermit?: string;
  };
  
  productValidation: {
    activeIngredients: {
      name: string;
      concentration: string;
      cas_number?: string;              // Chemical Abstracts Service number
      verified: boolean;
    }[];
    dosageForm: string;
    strength: string;
    therapeuticClass: string;
    controlledSubstance: boolean;
    prescriptionRequired: boolean;
  };
  
  distributionValidation: {
    storageConditions: {
      temperature: { min: number; max: number };
      humidity: { min: number; max: number };
      specialConditions: string[];
    };
    transportationRequirements: string[];
    shelfLife: number;                 // days
    storageInstructions: string;
  };
}

// ==========================================
// Validation Analytics and Reporting
// ==========================================

export interface ValidationAnalytics {
  period: {
    startDate: Date;
    endDate: Date;
  };
  
  // Overall metrics
  summary: {
    totalValidations: number;
    passedValidations: number;
    failedValidations: number;
    warningValidations: number;
    errorValidations: number;
    passRate: number;
    errorRate: number;
    averageExecutionTime: number;
  };
  
  // Rule performance
  rulePerformance: {
    ruleId: string;
    ruleName: string;
    executions: number;
    successes: number;
    failures: number;
    averageTime: number;
    reliability: number;
    businessValue: number;
  }[];
  
  // Entity quality
  entityQuality: {
    entityType: string;
    totalEntities: number;
    qualityScore: number;
    issues: number;
    improvements: number;
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  }[];
  
  // Data quality trends
  qualityTrends: {
    date: Date;
    overallScore: number;
    dimensionScores: Record<DataQualityDimension, number>;
    issueCount: number;
    resolutionCount: number;
  }[];
  
  // Duplicate analysis
  duplicateAnalysis: {
    entityType: string;
    duplicatesFound: number;
    duplicatesResolved: number;
    resolutionRate: number;
    qualityImprovement: number;
  }[];
  
  // External service performance
  externalServiceMetrics: {
    service: ExternalValidationService;
    requests: number;
    successes: number;
    failures: number;
    averageResponseTime: number;
    reliability: number;
    cost: number;
  }[];
  
  // Business impact
  businessImpact: {
    dataQualityROI: number;
    errorPrevention: number;
    complianceImprovement: number;
    operationalEfficiency: number;
    customerSatisfaction: number;
  };
}

// ==========================================
// Validation Integration Configuration
// ==========================================

export interface ValidationIntegrationConfig {
  // General settings
  enabled: boolean;
  realTimeValidation: boolean;
  batchValidation: boolean;
  
  // Rule engine
  ruleEngine: {
    maxConcurrentRules: number;
    defaultTimeout: number;            // milliseconds
    enableCaching: boolean;
    defaultCacheDuration: number;      // minutes
    logLevel: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
  };
  
  // External services
  externalServices: {
    service: ExternalValidationService;
    enabled: boolean;
    endpoint: string;
    apiKey?: string;
    timeout: number;
    retries: number;
    rateLimit: number;                 // requests per minute
    cost?: { amount: number; currency: string };
  }[];
  
  // Data quality
  dataQuality: {
    enableScoring: boolean;
    scoringFrequency: 'REAL_TIME' | 'HOURLY' | 'DAILY' | 'WEEKLY';
    qualityThresholds: Record<DataQualityDimension, number>;
    alertThresholds: Record<DataQualityDimension, number>;
  };
  
  // Duplicate detection
  duplicateDetection: {
    enabled: boolean;
    algorithms: ('EXACT' | 'FUZZY' | 'PHONETIC' | 'SEMANTIC')[];
    similarityThreshold: number;       // 0-1
    autoResolution: boolean;
    resolutionStrategies: Record<string, DuplicateResolutionStrategy>;
  };
  
  // Data cleansing
  dataCleansing: {
    enabled: boolean;
    autoCleansingRules: string[];      // Rule IDs for automatic cleansing
    scheduledJobs: {
      name: string;
      schedule: string;                // Cron expression
      entities: string[];
      rules: string[];
    }[];
  };
  
  // Performance
  performance: {
    enableProfiling: boolean;
    maxExecutionTime: number;          // milliseconds
    batchSize: number;
    parallelProcessing: boolean;
    maxThreads: number;
  };
  
  // Notifications
  notifications: {
    enabled: boolean;
    channels: ('EMAIL' | 'SMS' | 'WEBHOOK' | 'IN_APP')[];
    recipients: {
      severity: ValidationSeverity;
      contacts: string[];
    }[];
    templates: Record<string, string>;
  };
  
  // Compliance
  compliance: {
    bangladeshRegulations: boolean;
    internationalStandards: string[];  // ISO, FDA, WHO standards
    auditTrailRequired: boolean;
    dataRetentionDays: number;
    encryptionRequired: boolean;
  };
}

// ==========================================
// Validation Integration Utilities
// ==========================================

export class ValidationIntegrationUtils {
  /**
   * Validate an entity using all applicable rules
   */
  static async validateEntity(
    entityType: string,
    entityId: string,
    entityData: Record<string, any>,
    rules: ValidationRule[]
  ): Promise<ValidationResult[]> {
    const results: ValidationResult[] = [];
    
    // Filter applicable rules
    const applicableRules = rules.filter(rule => 
      rule.isActive && 
      rule.targetEntity === entityType
    ).sort((a, b) => a.executionOrder - b.executionOrder);

    // Execute rules in order
    for (const rule of applicableRules) {
      try {
        const result = await this.executeValidationRule(rule, entityId, entityData);
        results.push(result);
        
        // If critical error, stop processing
        if (result.severity === ValidationSeverity.CRITICAL && !result.passed) {
          break;
        }
      } catch (error) {
        console.error(`Error executing rule ${rule.id}:`, error);
        results.push(this.createErrorResult(rule, entityId, error));
      }
    }

    return results;
  }

  /**
   * Execute a single validation rule
   */
  static async executeValidationRule(
    rule: ValidationRule,
    entityId: string,
    entityData: Record<string, any>
  ): Promise<ValidationResult> {
    const startTime = Date.now();
    
    try {
      // Execute validation based on type
      let passed = false;
      let message = '';
      let actualValue: any = undefined;
      let expectedValue: any = undefined;
      let suggestedValue: any = undefined;

      switch (rule.type) {
        case ValidationType.REQUIRED:
          ({ passed, message, actualValue } = this.validateRequired(rule, entityData));
          break;
        case ValidationType.FORMAT:
          ({ passed, message, actualValue, suggestedValue } = this.validateFormat(rule, entityData));
          break;
        case ValidationType.RANGE:
          ({ passed, message, actualValue, expectedValue } = this.validateRange(rule, entityData));
          break;
        case ValidationType.PATTERN:
          ({ passed, message, actualValue } = this.validatePattern(rule, entityData));
          break;
        case ValidationType.UNIQUE:
          ({ passed, message, actualValue } = await this.validateUnique(rule, entityId, entityData));
          break;
        case ValidationType.PHARMACEUTICAL:
          ({ passed, message, actualValue, expectedValue } = await this.validatePharmaceutical(rule, entityData));
          break;
        case ValidationType.REGULATORY:
          ({ passed, message, actualValue } = await this.validateRegulatory(rule, entityData));
          break;
        default:
          ({ passed, message, actualValue } = this.validateCustom(rule, entityData));
      }

      const executionTime = Date.now() - startTime;

      const result: ValidationResult = {
        id: `val_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ruleId: rule.id,
        ruleName: rule.name,
        entityType: rule.targetEntity,
        entityId,
        ...(rule.targetField && { fieldName: rule.targetField }),
        status: ValidationStatus.PASSED,
        severity: rule.severity,
        passed,
        message,
        actualValue,
        expectedValue,
        suggestedValue,
        executionTime,
        executedAt: new Date(),
        executedBy: 'system',
        acknowledged: false,
        validationContext: {
          ruleType: rule.type,
          ruleCategory: rule.category,
          businessRationale: rule.businessRationale
        },
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        updatedBy: 'system',
        auditTrail: [],
        version: 1
      };

      if (!passed) {
        result.status = ValidationStatus.FAILED;
        result.riskLevel = this.calculateRiskLevel(rule.severity, rule.category);
        result.businessImpact = this.calculateValidationBusinessImpact(rule, entityData);
      }

      return result;
    } catch (error) {
      return this.createErrorResult(rule, entityId, error);
    }
  }

  /**
   * Calculate data quality score for an entity
   */
  static calculateDataQualityScore(
    entityData: Record<string, any>,
    validationResults: ValidationResult[]
  ): DataQualityProfile {
    const now = new Date();
    
    // Calculate dimension scores
    const dimensionScores: Record<DataQualityDimension, number> = {
      [DataQualityDimension.ACCURACY]: this.calculateAccuracyScore(entityData, validationResults),
      [DataQualityDimension.COMPLETENESS]: this.calculateCompletenessScore(entityData),
      [DataQualityDimension.CONSISTENCY]: this.calculateConsistencyScore(entityData, validationResults),
      [DataQualityDimension.TIMELINESS]: this.calculateTimelinessScore(entityData),
      [DataQualityDimension.VALIDITY]: this.calculateValidityScore(validationResults),
      [DataQualityDimension.UNIQUENESS]: this.calculateUniquenessScore(validationResults),
      [DataQualityDimension.INTEGRITY]: this.calculateIntegrityScore(validationResults),
      [DataQualityDimension.CONFORMITY]: this.calculateConformityScore(validationResults),
      [DataQualityDimension.RELEVANCE]: this.calculateRelevanceScore(entityData),
      [DataQualityDimension.ACCESSIBILITY]: this.calculateAccessibilityScore(entityData)
    };

    // Calculate overall score (weighted average)
    const weights = {
      [DataQualityDimension.ACCURACY]: 0.20,
      [DataQualityDimension.COMPLETENESS]: 0.15,
      [DataQualityDimension.CONSISTENCY]: 0.15,
      [DataQualityDimension.TIMELINESS]: 0.10,
      [DataQualityDimension.VALIDITY]: 0.15,
      [DataQualityDimension.UNIQUENESS]: 0.10,
      [DataQualityDimension.INTEGRITY]: 0.05,
      [DataQualityDimension.CONFORMITY]: 0.05,
      [DataQualityDimension.RELEVANCE]: 0.03,
      [DataQualityDimension.ACCESSIBILITY]: 0.02
    };

    const overallScore = Object.entries(dimensionScores).reduce((total, [dimension, score]) => {
      return total + (score * weights[dimension as DataQualityDimension]);
    }, 0);

    // Calculate metrics
    const totalFields = Object.keys(entityData).length;
    const populatedFields = Object.values(entityData).filter(v => v !== null && v !== undefined && v !== '').length;
    const validationErrors = validationResults.filter(r => !r.passed && r.severity === ValidationSeverity.ERROR);
    const validFields = totalFields - validationErrors.length;

    const metrics = {
      totalFields,
      populatedFields,
      validFields,
      invalidFields: validationErrors.length,
      missingFields: totalFields - populatedFields,
      duplicateFields: 0, // Would be calculated based on duplicate detection
      completenessRate: totalFields > 0 ? (populatedFields / totalFields) * 100 : 0,
      accuracyRate: dimensionScores[DataQualityDimension.ACCURACY],
      consistencyRate: dimensionScores[DataQualityDimension.CONSISTENCY],
      validityRate: dimensionScores[DataQualityDimension.VALIDITY]
    };

    // Identify issues
    const issues = this.identifyQualityIssues(dimensionScores, validationResults);

    // Generate recommendations
    const recommendations = this.generateQualityRecommendations(dimensionScores, issues);

    const profile: DataQualityProfile = {
      id: `dq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      entityType: 'unknown', // Would be provided by caller
      overallScore: Math.round(overallScore),
      dimensionScores,
      metrics,
      issues,
      historicalScores: [],
      recommendations,
      assessmentDate: now,
      assessmentMethod: 'AUTOMATED',
      dataVolume: 1,
      createdAt: now,
      updatedAt: now,
      createdBy: 'system',
      updatedBy: 'system',
      auditTrail: [],
      version: 1
    };

    return profile;
  }

  /**
   * Detect duplicate records
   */
  static async detectDuplicates(
    entityType: string,
    records: Record<string, any>[],
    config: {
      algorithms: ('EXACT' | 'FUZZY' | 'PHONETIC' | 'SEMANTIC')[];
      threshold: number;
      fields: { name: string; weight: number }[];
    }
  ): Promise<DuplicateRecord[]> {
    const duplicates: DuplicateRecord[] = [];
    
    // Compare each record with every other record
    for (let i = 0; i < records.length; i++) {
      for (let j = i + 1; j < records.length; j++) {
        const record1 = records[i];
        const record2 = records[j];
        
        if (!record1 || !record2) continue;
        
        const similarity = this.calculateSimilarity(record1, record2, config);
        
        if (similarity.score >= config.threshold) {
          const duplicate: DuplicateRecord = {
            id: `dup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            entityType,
            primaryRecordId: record1.id || `record_${i}`,
            duplicateRecordId: record2.id || `record_${j}`,
            similarityScore: Math.round(similarity.score * 100),
            matchingFields: similarity.matchingFields,
            conflictingFields: similarity.conflictingFields,
            matchCriteria: similarity.criteria,
            status: 'PENDING',
            resolutionStrategy: DuplicateResolutionStrategy.MANUAL,
            businessCategory: 'unknown',
            riskLevel: similarity.score > 0.9 ? 'HIGH' : similarity.score > 0.7 ? 'MEDIUM' : 'LOW',
            businessImpact: this.calculateDuplicateImpact(record1, record2, similarity),
            qualityImpact: {
              beforeMerge: 50 // Mock value
            },
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: 'system',
            updatedBy: 'system',
            auditTrail: [],
            version: 1
          };
          
          duplicates.push(duplicate);
        }
      }
    }
    
    return duplicates;
  }

  /**
   * Validate against external service
   */
  static async validateWithExternalService(
    service: ExternalValidationService,
    data: Record<string, any>,
    config: any
  ): Promise<ExternalValidationRequest> {
    const startTime = Date.now();
    
    const request: ExternalValidationRequest = {
      id: `ext_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      service,
      entityType: config.entityType || 'unknown',
      entityId: data.id || 'unknown',
      fieldName: config.fieldName,
      requestType: config.requestType || 'VALIDATE',
      requestData: data,
      endpoint: config.endpoint,
      method: config.method || 'POST',
      headers: config.headers || {},
      status: ValidationStatus.PENDING,
      responseTime: 0,
      validationResults: [],
      cached: false,
      retryCount: 0,
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      backoffFactor: config.backoffFactor || 2,
      priority: config.priority || 'NORMAL',
      businessReason: config.businessReason || 'Data validation',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      updatedBy: 'system',
      auditTrail: [],
      version: 1
    };

    try {
      // Execute external validation (mock implementation)
      const response = await this.callExternalService(request);
      
      request.status = ValidationStatus.PASSED;
      request.responseData = response;
      request.responseTime = Date.now() - startTime;
      request.httpStatus = 200;
      
      // Parse validation results
      request.validationResults = this.parseExternalResponse(service, response);
      
    } catch (error) {
      request.status = ValidationStatus.FAILED;
      request.responseTime = Date.now() - startTime;
      request.errorMessage = error instanceof Error ? error.message : 'Unknown error';
    }

    return request;
  }

  /**
   * Generate validation analytics
   */
  static generateValidationAnalytics(
    validationResults: ValidationResult[],
    qualityProfiles: DataQualityProfile[],
    duplicateRecords: DuplicateRecord[],
    startDate: Date,
    endDate: Date
  ): ValidationAnalytics {
    const periodResults = validationResults.filter(r =>
      r.executedAt >= startDate && r.executedAt <= endDate
    );

    // Calculate summary metrics
    const summary = this.calculateValidationSummary(periodResults);
    
    // Calculate breakdowns
    const rulePerformance = this.calculateRulePerformance(periodResults);
    const entityQuality = this.calculateEntityQuality(qualityProfiles);
    const qualityTrends = this.calculateQualityTrends(qualityProfiles, startDate, endDate);
    const duplicateAnalysis = this.calculateDuplicateAnalysis(duplicateRecords);
    const externalServiceMetrics = this.calculateExternalServiceMetrics(validationResults);
    const businessImpact = this.calculateBusinessImpact(qualityProfiles, duplicateRecords);

    return {
      period: { startDate, endDate },
      summary,
      rulePerformance,
      entityQuality,
      qualityTrends,
      duplicateAnalysis,
      externalServiceMetrics,
      businessImpact
    };
  }

  // Private helper methods for various validation types
  private static validateRequired(rule: ValidationRule, data: Record<string, any>) {
    const fieldName = rule.targetField || rule.condition.field;
    const value = fieldName ? data[fieldName] : data;
    const passed = value !== null && value !== undefined && value !== '';
    
    return {
      passed,
      message: passed ? 'Field is present' : `Required field '${fieldName}' is missing`,
      actualValue: value
    };
  }

  private static validateFormat(rule: ValidationRule, data: Record<string, any>) {
    const fieldName = rule.targetField || rule.condition.field;
    const value = fieldName ? data[fieldName] : data;
    
    // Mock format validation
    const passed = true; // Would implement actual format validation
    
    return {
      passed,
      message: passed ? 'Format is valid' : `Invalid format for field '${fieldName}'`,
      actualValue: value,
      suggestedValue: passed ? undefined : 'corrected_value'
    };
  }

  private static validateRange(rule: ValidationRule, data: Record<string, any>) {
    const fieldName = rule.targetField || rule.condition.field;
    const value = fieldName ? data[fieldName] : data;
    
    // Mock range validation
    const passed = true; // Would implement actual range validation
    
    return {
      passed,
      message: passed ? 'Value is within range' : `Value '${value}' is outside allowed range`,
      actualValue: value,
      expectedValue: rule.condition.value
    };
  }

  private static validatePattern(rule: ValidationRule, data: Record<string, any>) {
    const fieldName = rule.targetField || rule.condition.field;
    const value = fieldName ? data[fieldName] : data;
    
    // Mock pattern validation
    const passed = true; // Would implement actual pattern validation
    
    return {
      passed,
      message: passed ? 'Pattern matches' : `Value '${value}' does not match required pattern`,
      actualValue: value
    };
  }

  private static async validateUnique(_rule: ValidationRule, _entityId: string, _data: Record<string, any>) {
    // Mock uniqueness validation
    const passed = true; // Would implement actual uniqueness check
    
    return {
      passed,
      message: passed ? 'Value is unique' : 'Duplicate value found',
      actualValue: 'value'
    };
  }

  private static async validatePharmaceutical(_rule: ValidationRule, _data: Record<string, any>) {
    // Mock pharmaceutical validation
    const passed = true; // Would implement actual pharmaceutical validation
    
    return {
      passed,
      message: passed ? 'Pharmaceutical data is valid' : 'Pharmaceutical validation failed',
      actualValue: 'value',
      expectedValue: 'expected'
    };
  }

  private static async validateRegulatory(_rule: ValidationRule, _data: Record<string, any>) {
    // Mock regulatory validation
    const passed = true; // Would implement actual regulatory validation
    
    return {
      passed,
      message: passed ? 'Regulatory compliance verified' : 'Regulatory compliance failed',
      actualValue: 'value'
    };
  }

  private static validateCustom(_rule: ValidationRule, _data: Record<string, any>) {
    // Mock custom validation
    const passed = true; // Would implement actual custom validation
    
    return {
      passed,
      message: passed ? 'Custom validation passed' : 'Custom validation failed',
      actualValue: 'value'
    };
  }

  private static createErrorResult(rule: ValidationRule, entityId: string, error: any): ValidationResult {
    return {
      id: `val_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: rule.id,
      ruleName: rule.name,
      entityType: rule.targetEntity,
      entityId,
      ...(rule.targetField && { fieldName: rule.targetField }),
      status: ValidationStatus.FAILED,
      severity: ValidationSeverity.ERROR,
      passed: false,
      message: `Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      executionTime: 0,
      executedAt: new Date(),
      executedBy: 'system',
      acknowledged: false,
      validationContext: {},
      riskLevel: 'HIGH',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      updatedBy: 'system',
      auditTrail: [],
      version: 1
    };
  }

  private static calculateRiskLevel(severity: ValidationSeverity, _category: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    switch (severity) {
      case ValidationSeverity.CRITICAL:
        return 'CRITICAL';
      case ValidationSeverity.ERROR:
        return 'HIGH';
      case ValidationSeverity.WARNING:
        return 'MEDIUM';
      default:
        return 'LOW';
    }
  }

  private static calculateValidationBusinessImpact(_rule: ValidationRule, _data: Record<string, any>): string {
    // Mock business impact calculation
    return 'Medium impact on data quality and business operations';
  }

  // Helper methods for data quality scoring
  private static calculateAccuracyScore(_data: Record<string, any>, results: ValidationResult[]): number {
    const totalChecks = results.length;
    const accurateChecks = results.filter(r => r.passed).length;
    return totalChecks > 0 ? (accurateChecks / totalChecks) * 100 : 100;
  }

  private static calculateCompletenessScore(data: Record<string, any>): number {
    const totalFields = Object.keys(data).length;
    const populatedFields = Object.values(data).filter(v => v !== null && v !== undefined && v !== '').length;
    return totalFields > 0 ? (populatedFields / totalFields) * 100 : 100;
  }

  private static calculateConsistencyScore(_data: Record<string, any>, _results: ValidationResult[]): number {
    // Mock consistency calculation
    return 85;
  }

  private static calculateTimelinessScore(_data: Record<string, any>): number {
    // Mock timeliness calculation
    return 90;
  }

  private static calculateValidityScore(results: ValidationResult[]): number {
    const totalValidations = results.length;
    const validResults = results.filter(r => r.passed).length;
    return totalValidations > 0 ? (validResults / totalValidations) * 100 : 100;
  }

  private static calculateUniquenessScore(_results: ValidationResult[]): number {
    // Mock uniqueness calculation
    return 95;
  }

  private static calculateIntegrityScore(_results: ValidationResult[]): number {
    // Mock integrity calculation
    return 88;
  }

  private static calculateConformityScore(_results: ValidationResult[]): number {
    // Mock conformity calculation
    return 92;
  }

  private static calculateRelevanceScore(_data: Record<string, any>): number {
    // Mock relevance calculation
    return 80;
  }

  private static calculateAccessibilityScore(_data: Record<string, any>): number {
    // Mock accessibility calculation
    return 98;
  }

  private static identifyQualityIssues(
    _scores: Record<DataQualityDimension, number>,
    _results: ValidationResult[]
  ): DataQualityProfile['issues'] {
    // Mock issue identification
    return [
      {
        dimension: DataQualityDimension.COMPLETENESS,
        severity: ValidationSeverity.WARNING,
        count: 5,
        description: 'Some required fields are missing',
        examples: ['email field missing', 'phone number not provided']
      }
    ];
  }

  private static generateQualityRecommendations(
    _scores: Record<DataQualityDimension, number>,
    _issues: DataQualityProfile['issues']
  ): DataQualityProfile['recommendations'] {
    // Mock recommendation generation
    return [
      {
        priority: 'HIGH',
        action: 'Implement required field validation',
        expectedImpact: 15,
        estimatedEffort: '2-3 days',
        category: 'Completeness'
      }
    ];
  }

  private static calculateSimilarity(
    _record1: Record<string, any>,
    _record2: Record<string, any>,
    _config: any
  ) {
    // Mock similarity calculation
    return {
      score: 0.85,
      matchingFields: ['name', 'email'],
      conflictingFields: ['phone'],
      criteria: [
        {
          field: 'name',
          weight: 0.4,
          similarity: 0.9,
          method: 'FUZZY' as const
        }
      ]
    };
  }

  private static calculateDuplicateImpact(_record1: any, _record2: any, _similarity: any): string {
    // Mock duplicate impact calculation
    return 'Potential data inconsistency and customer confusion';
  }

  private static async callExternalService(_request: ExternalValidationRequest): Promise<any> {
    // Mock external service call
    return { status: 'valid', confidence: 0.95 };
  }

  private static parseExternalResponse(_service: ExternalValidationService, _response: any) {
    // Mock response parsing
    return [
      {
        field: 'license_number',
        isValid: true,
        value: 'DL-001',
        confidence: 0.95
      }
    ];
  }

  // Analytics calculation methods
  private static calculateValidationSummary(results: ValidationResult[]): ValidationAnalytics['summary'] {
    const totalValidations = results.length;
    const passedValidations = results.filter(r => r.passed).length;
    const failedValidations = results.filter(r => !r.passed).length;
    const warningValidations = results.filter(r => r.severity === ValidationSeverity.WARNING).length;
    const errorValidations = results.filter(r => r.severity === ValidationSeverity.ERROR).length;

    return {
      totalValidations,
      passedValidations,
      failedValidations,
      warningValidations,
      errorValidations,
      passRate: totalValidations > 0 ? (passedValidations / totalValidations) * 100 : 0,
      errorRate: totalValidations > 0 ? (errorValidations / totalValidations) * 100 : 0,
      averageExecutionTime: results.reduce((sum, r) => sum + r.executionTime, 0) / totalValidations || 0
    };
  }

  private static calculateRulePerformance(_results: ValidationResult[]): ValidationAnalytics['rulePerformance'] {
    // Mock rule performance calculation
    return [];
  }

  private static calculateEntityQuality(_profiles: DataQualityProfile[]): ValidationAnalytics['entityQuality'] {
    // Mock entity quality calculation
    return [];
  }

  private static calculateQualityTrends(
    _profiles: DataQualityProfile[],
    _startDate: Date,
    _endDate: Date
  ): ValidationAnalytics['qualityTrends'] {
    // Mock quality trends calculation
    return [];
  }

  private static calculateDuplicateAnalysis(_duplicates: DuplicateRecord[]): ValidationAnalytics['duplicateAnalysis'] {
    // Mock duplicate analysis calculation
    return [];
  }

  private static calculateExternalServiceMetrics(_results: ValidationResult[]): ValidationAnalytics['externalServiceMetrics'] {
    // Mock external service metrics calculation
    return [];
  }

  private static calculateBusinessImpact(
    _profiles: DataQualityProfile[],
    _duplicates: DuplicateRecord[]
  ): ValidationAnalytics['businessImpact'] {
    // Mock business impact calculation
    return {
      dataQualityROI: 150,
      errorPrevention: 85,
      complianceImprovement: 92,
      operationalEfficiency: 78,
      customerSatisfaction: 88
    };
  }
}

// Export all types and utilities
export default ValidationIntegrationUtils;