/**
 * Company Model - T004: Core Entity Models Agent
 * 
 * Pharmaceutical company model with regulatory information and DGDA status.
 * Supports multi-company environments with compliance tracking and territory management.
 * 
 * This model represents pharmaceutical companies operating in Bangladesh
 * with complete DGDA registration and compliance monitoring.
 */

import { AuditableEntity } from './audit-trail';

export enum CompanyType {
  PHARMACEUTICAL_MANUFACTURER = 'PHARMACEUTICAL_MANUFACTURER',
  PHARMACEUTICAL_IMPORTER = 'PHARMACEUTICAL_IMPORTER',
  PHARMACEUTICAL_DISTRIBUTOR = 'PHARMACEUTICAL_DISTRIBUTOR',
  GENERIC_MANUFACTURER = 'GENERIC_MANUFACTURER',
  SPECIALIZED_MANUFACTURER = 'SPECIALIZED_MANUFACTURER',
  CONTRACT_MANUFACTURER = 'CONTRACT_MANUFACTURER',
  RESEARCH_ORGANIZATION = 'RESEARCH_ORGANIZATION'
}

export enum CompanyStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  REVOKED = 'REVOKED',
  PENDING_APPROVAL = 'PENDING_APPROVAL'
}

export enum DGDALicenseType {
  MANUFACTURING_LICENSE = 'MANUFACTURING_LICENSE',
  IMPORT_LICENSE = 'IMPORT_LICENSE',
  WHOLESALE_LICENSE = 'WHOLESALE_LICENSE',
  RETAIL_LICENSE = 'RETAIL_LICENSE',
  RESEARCH_LICENSE = 'RESEARCH_LICENSE',
  COMBINED_LICENSE = 'COMBINED_LICENSE'
}

export enum BangladeshDivision {
  DHAKA = 'DHAKA',
  CHATTOGRAM = 'CHATTOGRAM',
  SYLHET = 'SYLHET',
  RAJSHAHI = 'RAJSHAHI',
  RANGPUR = 'RANGPUR',
  KHULNA = 'KHULNA',
  BARISHAL = 'BARISHAL',
  MYMENSINGH = 'MYMENSINGH'
}

export interface CompanyAddress {
  /** Street address */
  street: string;
  /** City */
  city: string;
  /** District */
  district: string;
  /** Division */
  division: BangladeshDivision;
  /** Postal code */
  postalCode: string;
  /** Country (always Bangladesh for DGDA compliance) */
  country: 'Bangladesh';
  /** Geographic coordinates */
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface DGDALicense {
  /** License number issued by DGDA */
  licenseNumber: string;
  /** Type of DGDA license */
  licenseType: DGDALicenseType;
  /** License issue date */
  issuedDate: Date;
  /** License expiry date */
  expiryDate: Date;
  /** Current license status */
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'REVOKED';
  /** Licensing authority */
  issuingAuthority: string;
  /** License conditions or restrictions */
  conditions?: string[];
  /** Renewal history */
  renewalHistory: {
    renewalDate: Date;
    previousExpiryDate: Date;
    renewalFee: number;
    renewedBy: string;
  }[];
}

export interface CompanyContact {
  /** Contact person name */
  name: string;
  /** Position/designation */
  position: string;
  /** Email address */
  email: string;
  /** Phone number */
  phone: string;
  /** Mobile number */
  mobile?: string;
  /** Department */
  department?: string;
  /** Whether this is the primary contact */
  isPrimary: boolean;
  /** Contact type */
  contactType: 'REGULATORY' | 'BUSINESS' | 'TECHNICAL' | 'LEGAL' | 'FINANCE';
}

export interface RegulatoryCompliance {
  /** DGDA compliance status */
  dgdaCompliant: boolean;
  /** Last compliance check date */
  lastComplianceCheck: Date;
  /** Next compliance review date */
  nextComplianceReview: Date;
  /** Compliance score (0-100) */
  complianceScore: number;
  /** Outstanding compliance issues */
  outstandingIssues: {
    issueId: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    reportedDate: Date;
    dueDate: Date;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'OVERDUE';
  }[];
  /** Regulatory submissions status */
  submissionsStatus: {
    pending: number;
    approved: number;
    rejected: number;
    underReview: number;
  };
}

export interface PharmaceuticalCompany extends AuditableEntity {
  /** Unique company identifier */
  id: string;
  
  /** Company basic information */
  companyName: string;
  /** Trading name (if different) */
  tradingName?: string;
  /** Company type */
  companyType: CompanyType;
  /** Company status */
  status: CompanyStatus;
  
  /** Registration and licensing */
  /** Trade license number */
  tradeLicenseNumber: string;
  /** TIN (Tax Identification Number) */
  tinNumber: string;
  /** VAT registration number */
  vatNumber?: string;
  /** Company incorporation date */
  incorporationDate: Date;
  
  /** DGDA licensing information */
  dgdaLicenses: DGDALicense[];
  /** Primary DGDA license number */
  primaryDGDALicense: string;
  
  /** Address information */
  registeredAddress: CompanyAddress;
  /** Corporate office address */
  corporateAddress?: CompanyAddress;
  /** Manufacturing facilities */
  manufacturingFacilities: CompanyAddress[];
  
  /** Contact information */
  contacts: CompanyContact[];
  /** Primary business contact */
  primaryContact: CompanyContact;
  /** Regulatory affairs contact */
  regulatoryContact: CompanyContact;
  
  /** Business information */
  /** Website URL */
  website?: string;
  /** Company description */
  description?: string;
  /** Number of employees */
  employeeCount?: number;
  /** Annual turnover */
  annualTurnover?: number;
  /** Established year */
  establishedYear: number;
  
  /** Pharmaceutical specializations */
  therapeuticAreas: string[];
  /** Product categories */
  productCategories: string[];
  /** Manufacturing capabilities */
  manufacturingCapabilities: string[];
  
  /** Regulatory compliance */
  compliance: RegulatoryCompliance;
  
  /** Territory and market information */
  operatingTerritories: string[];
  /** Market segments served */
  marketSegments: string[];
  /** Distribution network size */
  distributionNetworkSize?: number;
  
  /** Financial information */
  creditRating?: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'CC' | 'C' | 'D';
  /** Bank details for transactions */
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    routingNumber: string;
    swiftCode?: string;
  };
  
  /** System metadata */
  /** Whether company is active in the system */
  isActive: boolean;
  /** Parent company ID (for subsidiaries) */
  parentCompanyId?: string;
  /** Subsidiary company IDs */
  subsidiaryCompanyIds: string[];
  
  /** Data retention and archival */
  dataRetentionPolicy: string;
  archivalStatus: 'ACTIVE' | 'ARCHIVED' | 'SCHEDULED_FOR_ARCHIVAL';
  archivalDate?: Date;
}

export interface CompanySettings {
  /** Company-specific system configurations */
  systemSettings: {
    /** Default timezone */
    timezone: string;
    /** Default currency */
    currency: 'BDT' | 'USD' | 'EUR';
    /** Date format preference */
    dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
    /** Language preference */
    language: 'en' | 'bn';
  };
  
  /** DGDA integration settings */
  dgdaIntegration: {
    /** API endpoint for DGDA submissions */
    apiEndpoint?: string;
    /** Authentication credentials */
    credentials?: {
      clientId: string;
      encryptedSecret: string;
    };
    /** Auto-submission settings */
    autoSubmission: boolean;
    /** Notification preferences */
    notifications: {
      email: boolean;
      sms: boolean;
      inApp: boolean;
    };
  };
  
  /** Audit and compliance settings */
  auditSettings: {
    /** Audit trail retention period */
    retentionPeriod: string;
    /** Real-time audit logging */
    realTimeLogging: boolean;
    /** Compliance alerts */
    complianceAlerts: boolean;
    /** Automatic compliance checks */
    autoComplianceChecks: boolean;
  };
}

export interface CreateCompanyRequest {
  /** Company basic information */
  companyName: string;
  tradingName?: string;
  companyType: CompanyType;
  
  /** Registration information */
  tradeLicenseNumber: string;
  tinNumber: string;
  vatNumber?: string;
  incorporationDate: Date;
  
  /** DGDA licensing */
  primaryDGDALicense: string;
  
  /** Address */
  registeredAddress: CompanyAddress;
  corporateAddress?: CompanyAddress;
  
  /** Contacts */
  primaryContact: CompanyContact;
  regulatoryContact: CompanyContact;
  
  /** Business information */
  website?: string;
  description?: string;
  establishedYear: number;
  therapeuticAreas: string[];
  
  /** Created by user */
  createdBy: string;
}

export interface UpdateCompanyRequest {
  /** Fields that can be updated */
  companyName?: string;
  tradingName?: string;
  status?: CompanyStatus;
  corporateAddress?: CompanyAddress;
  website?: string;
  description?: string;
  therapeuticAreas?: string[];
  productCategories?: string[];
  
  /** Updated by user */
  updatedBy: string;
}

export interface CompanyQuery {
  /** Filter by company name */
  companyName?: string;
  /** Filter by company type */
  companyType?: CompanyType;
  /** Filter by status */
  status?: CompanyStatus;
  /** Filter by division */
  division?: BangladeshDivision;
  /** Filter by DGDA compliance */
  dgdaCompliant?: boolean;
  /** Filter by therapeutic areas */
  therapeuticAreas?: string[];
  /** Search term for general search */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'companyName' | 'createdAt' | 'complianceScore' | 'status';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Company model utility functions
 */
export class CompanyUtils {
  /**
   * Validate DGDA license number format
   */
  static validateDGDALicense(licenseNumber: string): boolean {
    // DGDA license format: DGDA/[TYPE]/[YEAR]/[NUMBER]
    const dgdaPattern = /^DGDA\/[A-Z]+\/\d{4}\/\d+$/;
    return dgdaPattern.test(licenseNumber);
  }

  /**
   * Check if company DGDA licenses are current
   */
  static checkLicenseValidity(company: PharmaceuticalCompany): {
    allValid: boolean;
    expiredLicenses: DGDALicense[];
    expiringWithin30Days: DGDALicense[];
  } {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const expiredLicenses = company.dgdaLicenses.filter(
      license => license.expiryDate < now && license.status === 'ACTIVE'
    );
    
    const expiringWithin30Days = company.dgdaLicenses.filter(
      license => license.expiryDate > now && 
                 license.expiryDate <= thirtyDaysFromNow &&
                 license.status === 'ACTIVE'
    );
    
    return {
      allValid: expiredLicenses.length === 0,
      expiredLicenses,
      expiringWithin30Days
    };
  }

  /**
   * Calculate compliance score based on various factors
   */
  static calculateComplianceScore(company: PharmaceuticalCompany): number {
    let score = 100;
    
    // Deduct points for outstanding issues
    company.compliance.outstandingIssues.forEach(issue => {
      switch (issue.severity) {
        case 'CRITICAL': score -= 20; break;
        case 'HIGH': score -= 10; break;
        case 'MEDIUM': score -= 5; break;
        case 'LOW': score -= 2; break;
      }
    });
    
    // Deduct points for expired licenses
    const licenseCheck = this.checkLicenseValidity(company);
    score -= licenseCheck.expiredLicenses.length * 15;
    score -= licenseCheck.expiringWithin30Days.length * 5;
    
    // Deduct points for overdue compliance reviews
    const daysSinceLastCheck = Math.floor(
      (Date.now() - company.compliance.lastComplianceCheck.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastCheck > 365) {
      score -= 10;
    } else if (daysSinceLastCheck > 180) {
      score -= 5;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate company display name
   */
  static getDisplayName(company: PharmaceuticalCompany): string {
    return company.tradingName || company.companyName;
  }

  /**
   * Check if company requires immediate attention
   */
  static requiresAttention(company: PharmaceuticalCompany): {
    requiresAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check license validity
    const licenseCheck = this.checkLicenseValidity(company);
    if (licenseCheck.expiredLicenses.length > 0) {
      reasons.push(`${licenseCheck.expiredLicenses.length} expired license(s)`);
      priority = 'CRITICAL';
    }
    if (licenseCheck.expiringWithin30Days.length > 0) {
      reasons.push(`${licenseCheck.expiringWithin30Days.length} license(s) expiring soon`);
      if (priority === 'LOW') priority = 'HIGH';
    }

    // Check critical compliance issues
    const criticalIssues = company.compliance.outstandingIssues.filter(
      issue => issue.severity === 'CRITICAL'
    );
    if (criticalIssues.length > 0) {
      reasons.push(`${criticalIssues.length} critical compliance issue(s)`);
      priority = 'CRITICAL';
    }

    // Check compliance score
    if (company.compliance.complianceScore < 70) {
      reasons.push('Low compliance score');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check status
    if (company.status === CompanyStatus.SUSPENDED || company.status === CompanyStatus.UNDER_REVIEW) {
      reasons.push(`Company status: ${company.status}`);
      if (priority !== 'CRITICAL') priority = 'HIGH';
    }

    return {
      requiresAttention: reasons.length > 0,
      reasons,
      priority
    };
  }
}

export default {
  CompanyType,
  CompanyStatus,
  DGDALicenseType,
  BangladeshDivision,
  CompanyUtils
};