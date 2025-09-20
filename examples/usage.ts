/**
 * Pharmaceutical CRM Models - Usage Examples
 * 
 * This file demonstrates proper import patterns and conflict resolution 
 * for the pharmaceutical models. Shows how to use aliases to avoid naming conflicts.
 * 
 * @author T004 Core Entity Models Agent
 * @version 1.0.0
 * @since 2024
 */

// ==========================================
// IMPORT PATTERN EXAMPLES
// ==========================================

/**
 * Basic imports with proper conflict resolution
 * Using aliases to avoid naming conflicts between modules
 */
import {
  // Customer-related exports
  PharmaceuticalCustomer,
  CustomerTier,
  CustomerStatus,
  CustomerPaymentTerms,           // Aliased PaymentTerms from customer module
  
  // Document-related exports with aliases
  PharmaceuticalDocument,
  DocumentStatus,
  GeneralDocumentType,            // Aliased DocumentType from document module
  
  // DGDA submission exports with aliases  
  DGDASubmission,
  SubmissionType,
  SubmissionStatus,
  DGDADocumentType,               // Aliased DocumentType from dgda-submission module
  
  // Payment integration exports with aliases
  IntegrationPaymentTerms         // Aliased PaymentTerms from payment-integration module
} from '../src/models/index.js';

// ==========================================
// USAGE EXAMPLES
// ==========================================

/**
 * Example showing proper enum usage and conflict resolution
 */
export function demonstrateProperUsage() {
  // Document types from different modules - properly aliased to avoid conflicts
  const generalDocumentType = GeneralDocumentType.DRUG_REGISTRATION;
  const dgdaDocumentType = DGDADocumentType.APPLICATION_FORM;
  
  // Payment terms from different modules - properly aliased to avoid conflicts
  const customerPayment = CustomerPaymentTerms.NET_30_DAYS;
  const integrationPayment = IntegrationPaymentTerms.NET_30;
  
  // Customer information
  const customerTier = CustomerTier.NATIONAL_DISTRIBUTOR;
  const customerStatus = CustomerStatus.ACTIVE;
  
  // Document and submission statuses
  const documentStatus = DocumentStatus.APPROVED;
  const submissionStatus = SubmissionStatus.SUBMITTED;
  const submissionType = SubmissionType.NEW_DRUG_APPLICATION;
  
  console.log('Pharmaceutical CRM Models Usage Examples:');
  console.log('Document Types:', { generalDocumentType, dgdaDocumentType });
  console.log('Payment Terms:', { customerPayment, integrationPayment });
  console.log('Customer Info:', { customerTier, customerStatus });
  console.log('Statuses:', { documentStatus, submissionStatus, submissionType });
  
  return {
    documentTypes: { generalDocumentType, dgdaDocumentType },
    paymentTerms: { customerPayment, integrationPayment },
    customerInfo: { customerTier, customerStatus },
    statuses: { documentStatus, submissionStatus, submissionType }
  };
}

// ==========================================
// ENUM REFERENCE GUIDE
// ==========================================

/**
 * Complete reference of available enum values for quick lookup
 */
export const PHARMACEUTICAL_ENUMS = {
  CustomerTier: {
    PHARMACEUTICAL_COMPANY: CustomerTier.PHARMACEUTICAL_COMPANY,
    NATIONAL_DISTRIBUTOR: CustomerTier.NATIONAL_DISTRIBUTOR,
    REGIONAL_DISTRIBUTOR: CustomerTier.REGIONAL_DISTRIBUTOR,
    PHARMACY_CHAIN: CustomerTier.PHARMACY_CHAIN,
    INDEPENDENT_PHARMACY: CustomerTier.INDEPENDENT_PHARMACY,
    MEDICAL_STORE: CustomerTier.MEDICAL_STORE,
    HOSPITAL: CustomerTier.HOSPITAL,
    CLINIC: CustomerTier.CLINIC,
    DIAGNOSTIC_CENTER: CustomerTier.DIAGNOSTIC_CENTER,
    HEALTHCARE_CENTER: CustomerTier.HEALTHCARE_CENTER
  },
  
  CustomerStatus: {
    ACTIVE: CustomerStatus.ACTIVE,
    INACTIVE: CustomerStatus.INACTIVE,
    SUSPENDED: CustomerStatus.SUSPENDED,
    PENDING_APPROVAL: CustomerStatus.PENDING_APPROVAL,
    REJECTED: CustomerStatus.REJECTED,
    UNDER_REVIEW: CustomerStatus.UNDER_REVIEW,
    BLACKLISTED: CustomerStatus.BLACKLISTED
  },
  
  CustomerPaymentTerms: {
    CASH_ON_DELIVERY: CustomerPaymentTerms.CASH_ON_DELIVERY,
    NET_7_DAYS: CustomerPaymentTerms.NET_7_DAYS,
    NET_15_DAYS: CustomerPaymentTerms.NET_15_DAYS,
    NET_30_DAYS: CustomerPaymentTerms.NET_30_DAYS,
    NET_45_DAYS: CustomerPaymentTerms.NET_45_DAYS,
    NET_60_DAYS: CustomerPaymentTerms.NET_60_DAYS,
    ADVANCE_PAYMENT: CustomerPaymentTerms.ADVANCE_PAYMENT,
    LETTER_OF_CREDIT: CustomerPaymentTerms.LETTER_OF_CREDIT
  },
  
  IntegrationPaymentTerms: {
    NET_0: IntegrationPaymentTerms.NET_0,
    NET_7: IntegrationPaymentTerms.NET_7,
    NET_15: IntegrationPaymentTerms.NET_15,
    NET_30: IntegrationPaymentTerms.NET_30,
    NET_45: IntegrationPaymentTerms.NET_45,
    NET_60: IntegrationPaymentTerms.NET_60,
    NET_90: IntegrationPaymentTerms.NET_90,
    COD: IntegrationPaymentTerms.COD,
    ADVANCE: IntegrationPaymentTerms.ADVANCE,
    CUSTOM: IntegrationPaymentTerms.CUSTOM
  },
  
  GeneralDocumentType: {
    DGDA_SUBMISSION: GeneralDocumentType.DGDA_SUBMISSION,
    DRUG_REGISTRATION: GeneralDocumentType.DRUG_REGISTRATION,
    MANUFACTURING_LICENSE: GeneralDocumentType.MANUFACTURING_LICENSE,
    IMPORT_PERMIT: GeneralDocumentType.IMPORT_PERMIT,
    EXPORT_PERMIT: GeneralDocumentType.EXPORT_PERMIT,
    CLINICAL_TRIAL_APPROVAL: GeneralDocumentType.CLINICAL_TRIAL_APPROVAL,
    CERTIFICATE_OF_ANALYSIS: GeneralDocumentType.CERTIFICATE_OF_ANALYSIS,
    BATCH_RECORD: GeneralDocumentType.BATCH_RECORD,
    CONTRACT: GeneralDocumentType.CONTRACT,
    INVOICE: GeneralDocumentType.INVOICE
  },
  
  DGDADocumentType: {
    APPLICATION_FORM: DGDADocumentType.APPLICATION_FORM,
    PRODUCT_INFORMATION: DGDADocumentType.PRODUCT_INFORMATION,
    QUALITY_DOSSIER: DGDADocumentType.QUALITY_DOSSIER,
    NONCLINICAL_STUDY: DGDADocumentType.NONCLINICAL_STUDY,
    CLINICAL_STUDY: DGDADocumentType.CLINICAL_STUDY,
    MANUFACTURING_INFO: DGDADocumentType.MANUFACTURING_INFO,
    FACILITY_CERTIFICATE: DGDADocumentType.FACILITY_CERTIFICATE,
    ANALYTICAL_METHOD: DGDADocumentType.ANALYTICAL_METHOD,
    STABILITY_DATA: DGDADocumentType.STABILITY_DATA,
    LABELING_ARTWORK: DGDADocumentType.LABELING_ARTWORK,
    PACKAGE_INSERT: DGDADocumentType.PACKAGE_INSERT,
    RISK_ASSESSMENT: DGDADocumentType.RISK_ASSESSMENT,
    REGULATORY_CERTIFICATE: DGDADocumentType.REGULATORY_CERTIFICATE,
    AGENT_AUTHORIZATION: DGDADocumentType.AGENT_AUTHORIZATION,
    FEE_PAYMENT_PROOF: DGDADocumentType.FEE_PAYMENT_PROOF
  },
  
  DocumentStatus: {
    DRAFT: DocumentStatus.DRAFT,
    UNDER_REVIEW: DocumentStatus.UNDER_REVIEW,
    APPROVED: DocumentStatus.APPROVED,
    PUBLISHED: DocumentStatus.PUBLISHED,
    ACTIVE: DocumentStatus.ACTIVE,
    ARCHIVED: DocumentStatus.ARCHIVED,
    SUPERSEDED: DocumentStatus.SUPERSEDED,
    OBSOLETE: DocumentStatus.OBSOLETE,
    REJECTED: DocumentStatus.REJECTED,
    EXPIRED: DocumentStatus.EXPIRED,
    WITHDRAWN: DocumentStatus.WITHDRAWN
  },
  
  SubmissionType: {
    NEW_DRUG_APPLICATION: SubmissionType.NEW_DRUG_APPLICATION,
    DRUG_REGISTRATION_RENEWAL: SubmissionType.DRUG_REGISTRATION_RENEWAL,
    VARIATION_APPLICATION: SubmissionType.VARIATION_APPLICATION,
    MANUFACTURING_LICENSE: SubmissionType.MANUFACTURING_LICENSE,
    IMPORT_PERMIT: SubmissionType.IMPORT_PERMIT,
    CLINICAL_TRIAL_PERMIT: SubmissionType.CLINICAL_TRIAL_PERMIT,
    BIOEQUIVALENCE_STUDY: SubmissionType.BIOEQUIVALENCE_STUDY,
    MARKET_AUTHORIZATION: SubmissionType.MARKET_AUTHORIZATION,
    RECALL_NOTIFICATION: SubmissionType.RECALL_NOTIFICATION,
    ADVERSE_EVENT_REPORT: SubmissionType.ADVERSE_EVENT_REPORT
  },
  
  SubmissionStatus: {
    DRAFT: SubmissionStatus.DRAFT,
    SUBMITTED: SubmissionStatus.SUBMITTED,
    UNDER_REVIEW: SubmissionStatus.UNDER_REVIEW,
    ADDITIONAL_INFO_REQUESTED: SubmissionStatus.ADDITIONAL_INFO_REQUESTED,
    ADDITIONAL_INFO_PROVIDED: SubmissionStatus.ADDITIONAL_INFO_PROVIDED,
    TECHNICAL_REVIEW: SubmissionStatus.TECHNICAL_REVIEW,
    SCIENTIFIC_REVIEW: SubmissionStatus.SCIENTIFIC_REVIEW,
    APPROVED: SubmissionStatus.APPROVED,
    CONDITIONALLY_APPROVED: SubmissionStatus.CONDITIONALLY_APPROVED,
    REJECTED: SubmissionStatus.REJECTED,
    WITHDRAWN: SubmissionStatus.WITHDRAWN,
    SUSPENDED: SubmissionStatus.SUSPENDED,
    EXPIRED: SubmissionStatus.EXPIRED
  }
};

// ==========================================
// IMPORT PATTERNS GUIDE
// ==========================================

/**
 * Import patterns to use in your applications:
 * 
 * CORRECT IMPORTS (with conflict resolution):
 * 
 * ```typescript
 * import {
 *   // Customer entities
 *   PharmaceuticalCustomer,
 *   CustomerTier,
 *   CustomerStatus,
 *   CustomerPaymentTerms,           // ← Aliased PaymentTerms from customer module
 * 
 *   // Document entities  
 *   PharmaceuticalDocument,
 *   DocumentStatus,
 *   GeneralDocumentType,            // ← Aliased DocumentType from document module
 * 
 *   // DGDA entities
 *   DGDASubmission,
 *   SubmissionType,
 *   SubmissionStatus,
 *   DGDADocumentType,               // ← Aliased DocumentType from dgda-submission module
 * 
 *   // Payment integration
 *   IntegrationPaymentTerms         // ← Aliased PaymentTerms from payment-integration module
 * } from '../src/models/index.js';
 * ```
 * 
 * WRONG IMPORTS (will cause conflicts):
 * 
 * ```typescript
 * import {
 *   Customer,                       // ✗ Use PharmaceuticalCustomer instead
 *   Document,                       // ✗ Use PharmaceuticalDocument instead
 *   DocumentType,                   // ✗ Conflicts! Use GeneralDocumentType or DGDADocumentType
 *   PaymentTerms                    // ✗ Conflicts! Use CustomerPaymentTerms or IntegrationPaymentTerms
 * } from '../src/models/index.js';
 * ```
 */

// ==========================================
// BEST PRACTICES SUMMARY
// ==========================================

/**
 * Best Practices for Using Pharmaceutical Models:
 * 
 * 1. IMPORT STRATEGY:
 *    ✓ Use specific imports with proper aliases for conflicting names
 *    ✓ Import from main index.ts for consistency
 *    ✓ Use PharmaceuticalCustomer and PharmaceuticalDocument (not Customer/Document)
 * 
 * 2. CONFLICT RESOLUTION:
 *    ✓ CustomerPaymentTerms vs IntegrationPaymentTerms 
 *    ✓ GeneralDocumentType vs DGDADocumentType
 *    ✓ Use the aliased exports provided in index.ts
 * 
 * 3. ENUM VALUES:
 *    ✓ Use NET_30_DAYS (customer payment terms)
 *    ✓ Use NET_30 (integration payment terms)
 *    ✓ Use NATIONAL_DISTRIBUTOR, HOSPITAL, CLINIC (customer tiers)
 *    ✓ Use DRUG_REGISTRATION, APPLICATION_FORM (document types)
 * 
 * 4. TYPE SAFETY:
 *    ✓ Always use provided enums instead of string literals
 *    ✓ Leverage TypeScript's type checking
 *    ✓ Include required nested objects and audit info
 * 
 * 5. DGDA COMPLIANCE:
 *    ✓ Include DGDA registration numbers where applicable
 *    ✓ Use proper submission workflows
 *    ✓ Maintain audit trails for compliance
 */