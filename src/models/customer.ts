/**
 * Customer Model - T004: Core Entity Models Agent
 * 
 * Multi-tier customer model with hierarchy relationships and territory assignments.
 * Supports complex pharmaceutical supply chain relationships with DGDA compliance
 * tracking and comprehensive audit trail integration.
 * 
 * This model represents pharmaceutical customers in Bangladesh with complete
 * customer hierarchy support and regulatory compliance monitoring.
 */

import { AuditableEntity } from './audit-trail';
import { BangladeshDivision } from './company';

export enum CustomerTier {
  PHARMACEUTICAL_COMPANY = 'PHARMACEUTICAL_COMPANY',    // Tier 0 (Root)
  NATIONAL_DISTRIBUTOR = 'NATIONAL_DISTRIBUTOR',       // Tier 1
  REGIONAL_DISTRIBUTOR = 'REGIONAL_DISTRIBUTOR',       // Tier 1
  PHARMACY_CHAIN = 'PHARMACY_CHAIN',                   // Tier 2
  INDEPENDENT_PHARMACY = 'INDEPENDENT_PHARMACY',       // Tier 2
  MEDICAL_STORE = 'MEDICAL_STORE',                     // Tier 2
  HOSPITAL = 'HOSPITAL',                               // Tier 3
  CLINIC = 'CLINIC',                                   // Tier 3
  DIAGNOSTIC_CENTER = 'DIAGNOSTIC_CENTER',             // Tier 3
  HEALTHCARE_CENTER = 'HEALTHCARE_CENTER'              // Tier 3
}

export enum CustomerStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  BLACKLISTED = 'BLACKLISTED'
}

export enum BusinessCategory {
  PHARMACEUTICAL_DISTRIBUTOR = 'PHARMACEUTICAL_DISTRIBUTOR',
  RETAIL_PHARMACY = 'RETAIL_PHARMACY',
  HOSPITAL_PHARMACY = 'HOSPITAL_PHARMACY',
  CLINIC_PHARMACY = 'CLINIC_PHARMACY',
  CHAIN_PHARMACY = 'CHAIN_PHARMACY',
  WHOLESALE_DISTRIBUTOR = 'WHOLESALE_DISTRIBUTOR',
  GENERIC_MEDICINE_STORE = 'GENERIC_MEDICINE_STORE',
  SPECIALIZED_PHARMACY = 'SPECIALIZED_PHARMACY',
  ONLINE_PHARMACY = 'ONLINE_PHARMACY',
  MEDICAL_EQUIPMENT = 'MEDICAL_EQUIPMENT',
  DIAGNOSTIC_CENTER = 'DIAGNOSTIC_CENTER',
  HEALTHCARE_PROVIDER = 'HEALTHCARE_PROVIDER'
}

export enum MarketSegment {
  RURAL = 'RURAL',
  URBAN = 'URBAN',
  SEMI_URBAN = 'SEMI_URBAN',
  METROPOLITAN = 'METROPOLITAN',
  GOVERNMENT = 'GOVERNMENT',
  PRIVATE = 'PRIVATE',
  CORPORATE = 'CORPORATE',
  INSTITUTIONAL = 'INSTITUTIONAL'
}

export enum PaymentTerms {
  CASH_ON_DELIVERY = 'CASH_ON_DELIVERY',
  NET_7_DAYS = 'NET_7_DAYS',
  NET_15_DAYS = 'NET_15_DAYS',
  NET_30_DAYS = 'NET_30_DAYS',
  NET_45_DAYS = 'NET_45_DAYS',
  NET_60_DAYS = 'NET_60_DAYS',
  ADVANCE_PAYMENT = 'ADVANCE_PAYMENT',
  LETTER_OF_CREDIT = 'LETTER_OF_CREDIT'
}

export enum PriceCategory {
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
  WHOLESALE = 'WHOLESALE',
  RETAIL = 'RETAIL',
  INSTITUTIONAL = 'INSTITUTIONAL',
  GOVERNMENT = 'GOVERNMENT',
  SPECIAL_DISCOUNT = 'SPECIAL_DISCOUNT'
}

export interface CustomerAddress {
  /** Street address */
  street: string;
  /** Area or locality */
  area?: string;
  /** City */
  city: string;
  /** District */
  district: string;
  /** Division */
  division: BangladeshDivision;
  /** Upazila/Thana */
  upazila: string;
  /** Postal code */
  postalCode: string;
  /** Country (always Bangladesh) */
  country: 'Bangladesh';
  /** Address type */
  addressType: 'REGISTERED' | 'BUSINESS' | 'DELIVERY' | 'BILLING';
  /** Geographic coordinates */
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  /** Landmark for easier location */
  landmark?: string;
}

export interface CustomerContact {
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
  /** Contact type */
  contactType: 'PRIMARY' | 'SECONDARY' | 'BILLING' | 'TECHNICAL' | 'REGULATORY';
  /** Whether this contact is active */
  isActive: boolean;
  /** Preferred communication method */
  preferredCommunication: 'EMAIL' | 'PHONE' | 'SMS' | 'WHATSAPP';
  /** Best time to contact */
  bestTimeToContact?: string;
  /** Language preference */
  languagePreference: 'bn' | 'en';
}

export interface CustomerFinancial {
  /** Credit limit in BDT */
  creditLimit: number;
  /** Current outstanding balance */
  outstandingBalance: number;
  /** Available credit */
  availableCredit: number;
  /** Payment terms */
  paymentTerms: PaymentTerms;
  /** Price category */
  priceCategory: PriceCategory;
  /** Credit rating */
  creditRating?: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'CC' | 'C' | 'D';
  /** Payment history score (0-100) */
  paymentHistoryScore: number;
  /** Last payment date */
  lastPaymentDate?: Date;
  /** Average days to pay */
  averageDaysToPay: number;
  /** Bank details */
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    routingNumber: string;
    branchName: string;
  };
}

export interface CustomerLicensing {
  /** Trade license number */
  tradeLicenseNumber?: string;
  /** Drug license number */
  drugLicenseNumber?: string;
  /** DGDA license number */
  dgdaLicenseNumber?: string;
  /** Pharmacy license number */
  pharmacyLicenseNumber?: string;
  /** Drug seller license */
  drugSellerLicense?: string;
  /** VAT registration number */
  vatNumber?: string;
  /** TIN number */
  tinNumber?: string;
  /** License expiry dates */
  licenseExpiry: {
    tradeLicense?: Date;
    drugLicense?: Date;
    dgdaLicense?: Date;
    pharmacyLicense?: Date;
  };
  /** DGDA compliance status */
  dgdaCompliant: boolean;
  /** Last compliance check */
  lastComplianceCheck: Date;
  /** Next compliance review */
  nextComplianceReview: Date;
}

export interface CustomerRelationship {
  /** Assigned relationship manager */
  relationshipManagerId: string;
  /** Assigned sales representative */
  salesRepresentativeId?: string;
  /** Acquisition date */
  acquisitionDate: Date;
  /** Relationship type */
  relationshipType: 'DIRECT' | 'INDIRECT' | 'PARTNER' | 'DISTRIBUTOR';
  /** Key account status */
  keyAccount: boolean;
  /** Customer lifetime value */
  lifetimeValue: number;
  /** Acquisition cost */
  acquisitionCost?: number;
  /** Customer satisfaction score */
  satisfactionScore?: number;
  /** Last interaction date */
  lastInteractionDate?: Date;
  /** Next follow-up date */
  nextFollowUpDate?: Date;
  /** Relationship notes */
  notes?: string;
}

export interface CustomerHierarchy {
  /** Parent customer ID (immediate parent) */
  parentCustomerId?: string;
  /** Root company customer ID (top of hierarchy) */
  rootCustomerId?: string;
  /** Hierarchy path (array of customer IDs from root to current) */
  hierarchyPath: string[];
  /** Hierarchy level (0=root, 1=distributor, 2=retailer, 3=provider) */
  hierarchyLevel: number;
  /** Direct child customer IDs */
  childCustomerIds: string[];
  /** Total children count (including sub-children) */
  totalChildrenCount: number;
  /** Hierarchy depth (how many levels below this customer) */
  hierarchyDepth: number;
  /** Whether this customer can have children */
  canHaveChildren: boolean;
  /** Maximum allowed children */
  maxAllowedChildren?: number;
}

export interface CustomerTerritory {
  /** Primary territory ID */
  primaryTerritoryId: string;
  /** Secondary territory IDs */
  secondaryTerritoryIds: string[];
  /** Coverage area description */
  coverageArea: string;
  /** Geographic boundaries */
  geographicBoundaries?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  /** Served regions */
  servedRegions: string[];
  /** Market potential */
  marketPotential: 'HIGH' | 'MEDIUM' | 'LOW';
  /** Competition level */
  competitionLevel: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface CustomerAnalytics {
  /** Monthly purchase volumes (last 12 months) */
  monthlyPurchaseVolumes: {
    month: string;
    volume: number;
    value: number;
  }[];
  /** Top purchased products */
  topProducts: {
    productId: string;
    productName: string;
    quantity: number;
    value: number;
  }[];
  /** Performance metrics */
  performanceMetrics: {
    growthRate: number;
    orderFrequency: number;
    averageOrderValue: number;
    seasonalityIndex: number;
  };
  /** Predictive analytics */
  predictions: {
    nextOrderDate?: Date;
    expectedOrderValue?: number;
    churnProbability?: number;
    lifetimeValueProjection?: number;
  };
}

export interface PharmaceuticalCustomer extends AuditableEntity {
  /** Unique customer identifier */
  id: string;
  
  /** Company information */
  companyId: string;
  /** Customer business identifier */
  customerId: string;
  /** Customer type/tier */
  customerType: CustomerTier;
  /** Customer status */
  status: CustomerStatus;
  
  /** Basic information */
  /** Legal business name */
  legalName: string;
  /** Trading/display name */
  tradeName?: string;
  /** Business category */
  businessCategory: BusinessCategory;
  /** Market segment */
  marketSegment: MarketSegment;
  
  /** Business details */
  /** Business registration number */
  registrationNumber?: string;
  /** Establishment date */
  establishedDate?: Date;
  /** Annual turnover */
  annualTurnover?: number;
  /** Employee count */
  employeeCount?: number;
  /** Business description */
  description?: string;
  
  /** Addresses */
  addresses: CustomerAddress[];
  /** Primary address reference */
  primaryAddressId: string;
  
  /** Contacts */
  contacts: CustomerContact[];
  /** Primary contact reference */
  primaryContactId: string;
  
  /** Hierarchy information */
  hierarchy: CustomerHierarchy;
  
  /** Territory assignment */
  territory: CustomerTerritory;
  
  /** Financial information */
  financial: CustomerFinancial;
  
  /** Licensing and compliance */
  licensing: CustomerLicensing;
  
  /** Relationship management */
  relationship: CustomerRelationship;
  
  /** Pharmaceutical specializations */
  therapeuticAreas: string[];
  /** Product categories of interest */
  productCategories: string[];
  /** Specializations (e.g., pediatric, geriatric) */
  specializations: string[];
  
  /** Analytics and insights */
  analytics: CustomerAnalytics;
  
  /** System metadata */
  isActive: boolean;
  /** Data retention policy */
  dataRetentionPolicy: string;
  /** Tags for categorization */
  tags: string[];
  /** Custom fields */
  customFields: Record<string, any>;
}

export interface CreateCustomerRequest {
  /** Basic information */
  legalName: string;
  tradeName?: string;
  customerType: CustomerTier;
  businessCategory: BusinessCategory;
  marketSegment: MarketSegment;
  
  /** Company context */
  companyId: string;
  
  /** Hierarchy information */
  parentCustomerId?: string;
  
  /** Primary address */
  primaryAddress: Omit<CustomerAddress, 'addressType'>;
  
  /** Primary contact */
  primaryContact: Omit<CustomerContact, 'contactType' | 'isActive'>;
  
  /** Territory assignment */
  primaryTerritoryId: string;
  
  /** Financial setup */
  creditLimit?: number;
  paymentTerms: PaymentTerms;
  priceCategory: PriceCategory;
  
  /** Relationship management */
  relationshipManagerId: string;
  salesRepresentativeId?: string;
  
  /** Licensing information */
  tradeLicenseNumber?: string;
  drugLicenseNumber?: string;
  
  /** Created by */
  createdBy: string;
}

export interface UpdateCustomerRequest {
  /** Updatable basic information */
  tradeName?: string;
  businessCategory?: BusinessCategory;
  marketSegment?: MarketSegment;
  status?: CustomerStatus;
  
  /** Financial updates */
  creditLimit?: number;
  paymentTerms?: PaymentTerms;
  priceCategory?: PriceCategory;
  
  /** Relationship updates */
  relationshipManagerId?: string;
  salesRepresentativeId?: string;
  
  /** Territory updates */
  primaryTerritoryId?: string;
  secondaryTerritoryIds?: string[];
  
  /** Licensing updates */
  tradeLicenseNumber?: string;
  drugLicenseNumber?: string;
  dgdaLicenseNumber?: string;
  
  /** Tags and categorization */
  tags?: string[];
  therapeuticAreas?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface CustomerQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by customer type */
  customerType?: CustomerTier;
  /** Filter by status */
  status?: CustomerStatus;
  /** Filter by business category */
  businessCategory?: BusinessCategory;
  /** Filter by market segment */
  marketSegment?: MarketSegment;
  /** Filter by territory */
  territoryId?: string;
  /** Filter by division */
  division?: BangladeshDivision;
  /** Filter by district */
  district?: string;
  /** Filter by relationship manager */
  relationshipManagerId?: string;
  /** Filter by hierarchy level */
  hierarchyLevel?: number;
  /** Filter by parent customer */
  parentCustomerId?: string;
  /** Filter by DGDA compliance */
  dgdaCompliant?: boolean;
  /** Filter by key account status */
  keyAccount?: boolean;
  /** Search term for general search */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'legalName' | 'tradeName' | 'createdAt' | 'lastInteractionDate' | 'lifetimeValue';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Customer model utility functions
 */
export class CustomerUtils {
  /**
   * Get customer display name
   */
  static getDisplayName(customer: PharmaceuticalCustomer): string {
    return customer.tradeName || customer.legalName;
  }

  /**
   * Validate customer hierarchy rules
   */
  static validateHierarchy(
    customerType: CustomerTier,
    parentCustomer?: PharmaceuticalCustomer
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!parentCustomer) {
      // Root level customer validation
      if (customerType !== CustomerTier.PHARMACEUTICAL_COMPANY) {
        errors.push('Only pharmaceutical companies can be root level customers');
      }
    } else {
      // Child customer validation
      const parentType = parentCustomer.customerType;
      const validChildTypes = this.getValidChildTypes(parentType);
      
      if (!validChildTypes.includes(customerType)) {
        errors.push(`${customerType} cannot be a child of ${parentType}`);
      }

      // Check if parent can have more children
      if (parentCustomer.hierarchy.maxAllowedChildren && 
          parentCustomer.hierarchy.childCustomerIds.length >= parentCustomer.hierarchy.maxAllowedChildren) {
        errors.push('Parent customer has reached maximum allowed children');
      }

      // Check hierarchy depth limits
      if (parentCustomer.hierarchy.hierarchyLevel >= 3) {
        errors.push('Maximum hierarchy depth of 4 levels exceeded');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get valid child customer types for a parent type
   */
  static getValidChildTypes(parentType: CustomerTier): CustomerTier[] {
    const hierarchyRules: Record<CustomerTier, CustomerTier[]> = {
      [CustomerTier.PHARMACEUTICAL_COMPANY]: [
        CustomerTier.NATIONAL_DISTRIBUTOR,
        CustomerTier.REGIONAL_DISTRIBUTOR
      ],
      [CustomerTier.NATIONAL_DISTRIBUTOR]: [
        CustomerTier.REGIONAL_DISTRIBUTOR,
        CustomerTier.PHARMACY_CHAIN,
        CustomerTier.HOSPITAL
      ],
      [CustomerTier.REGIONAL_DISTRIBUTOR]: [
        CustomerTier.INDEPENDENT_PHARMACY,
        CustomerTier.MEDICAL_STORE,
        CustomerTier.CLINIC,
        CustomerTier.HEALTHCARE_CENTER
      ],
      [CustomerTier.PHARMACY_CHAIN]: [
        CustomerTier.INDEPENDENT_PHARMACY
      ],
      [CustomerTier.INDEPENDENT_PHARMACY]: [],
      [CustomerTier.MEDICAL_STORE]: [],
      [CustomerTier.HOSPITAL]: [
        CustomerTier.CLINIC,
        CustomerTier.DIAGNOSTIC_CENTER
      ],
      [CustomerTier.CLINIC]: [],
      [CustomerTier.DIAGNOSTIC_CENTER]: [],
      [CustomerTier.HEALTHCARE_CENTER]: [
        CustomerTier.CLINIC
      ]
    };

    return hierarchyRules[parentType] || [];
  }

  /**
   * Calculate hierarchy path
   */
  static calculateHierarchyPath(
    customerId: string,
    parentCustomer?: PharmaceuticalCustomer
  ): string[] {
    if (!parentCustomer) {
      return [customerId];
    }
    return [...parentCustomer.hierarchy.hierarchyPath, customerId];
  }

  /**
   * Calculate hierarchy level
   */
  static calculateHierarchyLevel(parentCustomer?: PharmaceuticalCustomer): number {
    return parentCustomer ? parentCustomer.hierarchy.hierarchyLevel + 1 : 0;
  }

  /**
   * Check if customer requires attention
   */
  static requiresAttention(customer: PharmaceuticalCustomer): {
    requiresAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check customer status
    if (customer.status === CustomerStatus.SUSPENDED || customer.status === CustomerStatus.BLACKLISTED) {
      reasons.push(`Customer ${customer.status.toLowerCase()}`);
      priority = 'CRITICAL';
    }

    // Check DGDA compliance
    if (!customer.licensing.dgdaCompliant) {
      reasons.push('DGDA non-compliant');
      priority = 'HIGH';
    }

    // Check license expiry
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    Object.entries(customer.licensing.licenseExpiry).forEach(([licenseType, expiryDate]) => {
      if (expiryDate) {
        if (expiryDate < now) {
          reasons.push(`${licenseType} expired`);
          priority = 'CRITICAL';
        } else if (expiryDate <= thirtyDaysFromNow) {
          reasons.push(`${licenseType} expiring soon`);
          if (priority === 'LOW') priority = 'HIGH';
        }
      }
    });

    // Check credit limit
    if (customer.financial.outstandingBalance > customer.financial.creditLimit * 0.9) {
      reasons.push('Near credit limit');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check overdue payments
    if (customer.financial.averageDaysToPay > 45) {
      reasons.push('Payment delays');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check last interaction
    if (customer.relationship.lastInteractionDate) {
      const daysSinceLastInteraction = Math.floor(
        (now.getTime() - customer.relationship.lastInteractionDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSinceLastInteraction > 90) {
        reasons.push('No recent interaction');
        if (priority === 'LOW') priority = 'MEDIUM';
      }
    }

    return {
      requiresAttention: reasons.length > 0,
      reasons,
      priority
    };
  }

  /**
   * Format customer address for display
   */
  static formatAddress(address: CustomerAddress): string {
    const parts = [
      address.street,
      address.area,
      address.city,
      address.district,
      address.division,
      address.postalCode
    ].filter(Boolean);
    
    return parts.join(', ');
  }

  /**
   * Calculate customer performance score
   */
  static calculatePerformanceScore(customer: PharmaceuticalCustomer): number {
    let score = 100;

    // Payment history (40% weight)
    score *= (customer.financial.paymentHistoryScore / 100) * 0.4;

    // Order frequency (20% weight)
    const orderFrequency = customer.analytics.performanceMetrics.orderFrequency;
    const normalizedFrequency = Math.min(orderFrequency / 12, 1); // Normalize to monthly
    score += normalizedFrequency * 20;

    // Growth rate (20% weight)
    const growthRate = customer.analytics.performanceMetrics.growthRate;
    const normalizedGrowth = Math.max(0, Math.min(growthRate / 100, 1));
    score += normalizedGrowth * 20;

    // Compliance status (20% weight)
    if (customer.licensing.dgdaCompliant) {
      score += 20;
    }

    return Math.round(Math.max(0, Math.min(100, score)));
  }

  /**
   * Get customer hierarchy tree
   */
  static buildHierarchyTree(customers: PharmaceuticalCustomer[]): PharmaceuticalCustomer[] {
    const customerMap = new Map<string, PharmaceuticalCustomer>();
    customers.forEach(customer => customerMap.set(customer.id, customer));

    const rootCustomers: PharmaceuticalCustomer[] = [];
    
    customers.forEach(customer => {
      if (!customer.hierarchy.parentCustomerId) {
        rootCustomers.push(customer);
      } else {
        const parent = customerMap.get(customer.hierarchy.parentCustomerId);
        if (parent) {
          // Add hierarchy visualization logic here if needed
        }
      }
    });

    return rootCustomers;
  }
}

export default {
  CustomerTier,
  CustomerStatus,
  BusinessCategory,
  MarketSegment,
  PaymentTerms,
  PriceCategory,
  CustomerUtils
};