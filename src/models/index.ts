/**
 * Pharmaceutical CRM System - Model Index
 * 
 * Main entry point for all pharmaceutical entity models in the CRM system.
 * Provides clean exports using star imports to re-export all interfaces,
 * enums, and utilities from individual model files.
 * 
 * @author T004 Core Entity Models Agent
 * @version 1.0.0
 * @since 2024
 */

// ==========================================
// Audit Trail and Base Models
// ==========================================

export * from './audit-trail';

// ==========================================
// Core Business Models
// ==========================================

export * from './company';
export * from './user';

// Customer management exports (excluding PaymentTerms to avoid conflict)
export {
  CustomerTier,
  CustomerStatus,
  BusinessCategory,
  MarketSegment,
  PriceCategory,
  CustomerAddress,
  CustomerContact,
  CustomerFinancial,
  CustomerLicensing,
  CustomerRelationship,
  CustomerHierarchy,
  CustomerTerritory,
  CustomerAnalytics,
  PharmaceuticalCustomer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerQuery,
  CustomerUtils,
  PaymentTerms as CustomerPaymentTerms  // Aliased to avoid conflict
} from './customer';

// ==========================================
// Regulatory and Compliance Models
// ==========================================

export * from './compliance';

// ==========================================
// Regulatory and Compliance Models
// ==========================================

export * from './compliance';

// Document management exports (excluding DocumentType to avoid conflict)
export {
  DocumentStatus,
  SecurityClassification,
  ApprovalStatus,
  DocumentFormat,
  DocumentMetadata,
  DocumentApproval,
  DocumentWorkflow,
  DocumentRevision,
  DocumentRelationship,
  DocumentAccess,
  DocumentStorage,
  DocumentValidation,
  PharmaceuticalDocument,
  CreateDocumentRequest,
  UpdateDocumentRequest,
  DocumentQuery,
  DocumentUtils,
  DocumentType as GeneralDocumentType  // Aliased to avoid conflict
} from './document';

// DGDA submission exports (excluding DocumentType to avoid conflict)
export {
  SubmissionType,
  SubmissionStatus,
  SubmissionPriority,
  SubmissionFee,
  SubmissionDocument,
  WorkflowStep,
  DGDAOfficer,
  SubmissionTimeline,
  CommunicationRecord,
  DGDASubmission,
  CreateSubmissionRequest,
  UpdateSubmissionRequest,
  SubmissionQuery,
  DGDASubmissionUtils,
  DocumentType as DGDADocumentType  // Aliased to avoid conflict
} from './dgda-submission';

// ==========================================
// Sales and Marketing Models
// ==========================================

export * from './territory';
export * from './sales-pipeline';
export * from './campaign';

// ==========================================
// Analytics and Business Intelligence Models
// ==========================================

export * from './analytics';

// ==========================================
// Integration Models
// ==========================================

export * from './erp-integration';

// Payment integration exports (excluding PaymentTerms to avoid conflict)
export {
  PaymentStatus,
  PaymentMethod,
  Currency,
  BangladeshBank,
  MobileBankingProvider,
  PaymentGateway,
  InvoiceStatus,
  CreditRating,
  MoneyAmount,
  PaymentGatewayConfig,
  BankAccount,
  MobileBankingAccount,
  CreditProfile,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentRefund,
  PaymentDispute,
  PaymentRecord,
  PaymentAnalytics,
  CreditAnalytics,
  PaymentIntegrationConfig,
  ExchangeRate,
  PaymentWebhook,
  PaymentIntegrationUtils,
  PaymentTerms as IntegrationPaymentTerms  // Aliased to avoid conflict
} from './payment-integration';

export * from './communication-integration';

// Validation integration exports (excluding ValidationRule to avoid conflict)
export {
  ValidationType,
  ValidationSeverity,
  ValidationStatus,
  DataQualityDimension,
  DuplicateResolutionStrategy,
  ExternalValidationService,
  ValidationCondition,
  ValidationResult,
  DataQualityProfile,
  DuplicateRecord,
  DataCleansingJob,
  ExternalValidationRequest,
  PharmaceuticalValidation,
  ValidationAnalytics,
  ValidationIntegrationConfig,
  ValidationIntegrationUtils,
  ValidationRule as AdvancedValidationRule  // Aliased to avoid conflict
} from './validation-integration';

// ==========================================
// System Configuration
// ==========================================

/**
 * Pharmaceutical CRM system-wide configuration
 */
export const PHARMACEUTICAL_CRM_SYSTEM_CONFIG = {
  VERSION: '1.0.0',
  TOTAL_MODELS: 15,
  SUPPORTED_COUNTRIES: ['Bangladesh', 'India', 'Pakistan', 'Sri Lanka'] as const,
  SUPPORTED_CURRENCIES: ['BDT', 'USD', 'EUR', 'GBP', 'INR'] as const,
  SUPPORTED_LANGUAGES: ['Bengali', 'English', 'Hindi', 'Urdu'] as const,
  REGULATORY_AUTHORITIES: ['DGDA', 'WHO', 'FDA', 'EMA'] as const,
  AUDIT_RETENTION_YEARS: 7,
  DATA_ENCRYPTION_REQUIRED: true,
  GDPR_COMPLIANT: true,
  BANGLADESH_COMPLIANT: true
} as const;

/**
 * Model registry information
 */
export const MODEL_NAMES = [
  'audit-trail',
  'company',
  'user',
  'customer',
  'compliance',
  'document',
  'dgda-submission',
  'territory',
  'sales-pipeline',
  'campaign',
  'analytics',
  'erp-integration',
  'payment-integration',
  'communication-integration',
  'validation-integration'
] as const;

export type ModelName = typeof MODEL_NAMES[number];

/**
 * Default export with system information
 */
export default {
  config: PHARMACEUTICAL_CRM_SYSTEM_CONFIG,
  modelNames: MODEL_NAMES
} as const;