/**
 * Product Model - T004: Core Entity Models Agent
 * 
 * Pharmaceutical product model with regulatory status and compliance tracking.
 * Supports complex pharmaceutical product management with DGDA compliance
 * validation and comprehensive audit trail integration.
 * 
 * This model represents pharmaceutical products in Bangladesh with complete
 * regulatory tracking and compliance monitoring.
 */

import { AuditableEntity } from './audit-trail';

export enum ProductType {
  ETHICAL_DRUG = 'ETHICAL_DRUG',              // Prescription medicines
  OTC_MEDICINE = 'OTC_MEDICINE',              // Over-the-counter medicines
  GENERIC_MEDICINE = 'GENERIC_MEDICINE',      // Generic drugs
  BRANDED_GENERIC = 'BRANDED_GENERIC',        // Branded generic drugs
  BIOSIMILAR = 'BIOSIMILAR',                  // Biosimilar products
  VACCINE = 'VACCINE',                        // Vaccines
  HERBAL_MEDICINE = 'HERBAL_MEDICINE',        // Traditional/herbal medicines
  MEDICAL_DEVICE = 'MEDICAL_DEVICE',          // Medical devices
  DIAGNOSTIC_KIT = 'DIAGNOSTIC_KIT',          // Diagnostic test kits
  NUTRACEUTICAL = 'NUTRACEUTICAL',            // Nutritional supplements
  COSMECEUTICAL = 'COSMECEUTICAL'             // Cosmetic pharmaceuticals
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DISCONTINUED = 'DISCONTINUED',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
  RECALLED = 'RECALLED'
}

export enum DosageForm {
  TABLET = 'TABLET',
  CAPSULE = 'CAPSULE',
  SYRUP = 'SYRUP',
  SUSPENSION = 'SUSPENSION',
  INJECTION = 'INJECTION',
  AMPOULE = 'AMPOULE',
  VIAL = 'VIAL',
  CREAM = 'CREAM',
  OINTMENT = 'OINTMENT',
  GEL = 'GEL',
  DROPS = 'DROPS',
  SPRAY = 'SPRAY',
  INHALER = 'INHALER',
  POWDER = 'POWDER',
  GRANULES = 'GRANULES',
  PATCH = 'PATCH',
  SUPPOSITORY = 'SUPPOSITORY'
}

export enum TherapeuticCategory {
  CARDIOVASCULAR = 'CARDIOVASCULAR',
  CENTRAL_NERVOUS_SYSTEM = 'CENTRAL_NERVOUS_SYSTEM',
  RESPIRATORY = 'RESPIRATORY',
  GASTROINTESTINAL = 'GASTROINTESTINAL',
  ANTIMICROBIAL = 'ANTIMICROBIAL',
  ENDOCRINE = 'ENDOCRINE',
  DERMATOLOGICAL = 'DERMATOLOGICAL',
  OPHTHALMOLOGICAL = 'OPHTHALMOLOGICAL',
  ORTHOPEDIC = 'ORTHOPEDIC',
  ONCOLOGY = 'ONCOLOGY',
  IMMUNOLOGICAL = 'IMMUNOLOGICAL',
  REPRODUCTIVE_HEALTH = 'REPRODUCTIVE_HEALTH',
  PEDIATRIC = 'PEDIATRIC',
  GERIATRIC = 'GERIATRIC',
  PAIN_MANAGEMENT = 'PAIN_MANAGEMENT',
  MENTAL_HEALTH = 'MENTAL_HEALTH'
}

export enum DGDASchedule {
  SCHEDULE_A = 'SCHEDULE_A',          // Highly controlled substances
  SCHEDULE_B = 'SCHEDULE_B',          // Controlled substances
  SCHEDULE_C = 'SCHEDULE_C',          // Prescription medicines
  SCHEDULE_D = 'SCHEDULE_D',          // OTC medicines with restrictions
  SCHEDULE_E = 'SCHEDULE_E',          // General medicines
  UNSCHEDULED = 'UNSCHEDULED'         // Not scheduled
}

export interface ProductIdentification {
  /** Unique product code/SKU */
  productCode: string;
  /** Brand name */
  brandName: string;
  /** Generic name */
  genericName: string;
  /** International nonproprietary name */
  innName?: string;
  /** Trade name (if different from brand) */
  tradeName?: string;
  /** Alternative names */
  alternativeNames: string[];
  /** Barcode/UPC */
  barcode?: string;
  /** International product identifier */
  globalTradeItemNumber?: string;
}

export interface ProductFormulation {
  /** Active ingredients */
  activeIngredients: {
    name: string;
    strength: string;
    unit: string;
    percentage?: number;
    casNumber?: string;
  }[];
  /** Inactive ingredients/excipients */
  excipients: {
    name: string;
    purpose: string;
    quantity?: string;
  }[];
  /** Dosage form */
  dosageForm: DosageForm;
  /** Strength description */
  strengthDescription: string;
  /** Total strength per unit */
  totalStrength?: string;
  /** Concentration */
  concentration?: string;
  /** pH range */
  phRange?: string;
  /** Osmolality */
  osmolality?: string;
}

export interface DGDARegistration {
  /** DGDA registration number */
  registrationNumber: string;
  /** Registration type */
  registrationType: 'NEW' | 'RENEWAL' | 'VARIATION' | 'TRANSFER';
  /** Registration date */
  registrationDate: Date;
  /** Expiry date */
  expiryDate: Date;
  /** Registration status */
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'CANCELLED' | 'PENDING';
  /** DGDA schedule */
  schedule: DGDASchedule;
  /** Registration certificate number */
  certificateNumber?: string;
  /** Registration fee paid */
  registrationFee: number;
  /** Renewal history */
  renewalHistory: {
    renewalDate: Date;
    previousExpiryDate: Date;
    newExpiryDate: Date;
    renewalFee: number;
    processedBy: string;
  }[];
  /** Conditions and restrictions */
  conditions: string[];
  /** Regulatory notes */
  regulatoryNotes?: string;
}

export interface ManufacturingInfo {
  /** Manufacturing company ID */
  manufacturerId: string;
  /** Manufacturing company name */
  manufacturerName: string;
  /** Manufacturing license number */
  manufacturingLicenseNumber: string;
  /** Manufacturing facility address */
  facilityAddress: string;
  /** Country of manufacture */
  countryOfManufacture: string;
  /** Manufacturing date tracking */
  batchNumberPrefix?: string;
  /** Shelf life in months */
  shelfLifeMonths: number;
  /** Storage conditions */
  storageConditions: string;
  /** Manufacturing process type */
  processType: 'IN_HOUSE' | 'CONTRACT' | 'IMPORT';
  /** Quality certifications */
  qualityCertifications: string[];
}

export interface ProductPricing {
  /** Maximum retail price (MRP) */
  mrp: number;
  /** Trade price */
  tradePrice: number;
  /** Wholesale price */
  wholesalePrice: number;
  /** Distributor price */
  distributorPrice: number;
  /** Cost price */
  costPrice?: number;
  /** Currency */
  currency: 'BDT' | 'USD' | 'EUR';
  /** Price per unit type */
  priceUnit: 'PER_TABLET' | 'PER_ML' | 'PER_GRAM' | 'PER_PACK' | 'PER_VIAL';
  /** VAT percentage */
  vatPercentage: number;
  /** Price effective date */
  effectiveDate: Date;
  /** Price history */
  priceHistory: {
    effectiveDate: Date;
    mrp: number;
    tradePrice: number;
    changedBy: string;
    reason: string;
  }[];
  /** Discount structure */
  discountStructure?: {
    quantity: number;
    discountPercentage: number;
  }[];
}

export interface ProductPackaging {
  /** Primary packaging type */
  primaryPackaging: string;
  /** Secondary packaging type */
  secondaryPackaging?: string;
  /** Pack size */
  packSize: number;
  /** Pack unit */
  packUnit: string;
  /** Carton size */
  cartonSize?: number;
  /** Units per carton */
  unitsPerCarton?: number;
  /** Weight per unit */
  weightPerUnit?: number;
  /** Dimensions */
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: 'CM' | 'MM' | 'INCH';
  };
  /** Packaging material */
  packagingMaterial: string[];
  /** Child resistant packaging */
  childResistant: boolean;
  /** Tamper evident packaging */
  tamperEvident: boolean;
}

export interface ProductDocumentation {
  /** Product insert/leaflet */
  productInsert?: string;
  /** Package insert ID */
  packageInsertId?: string;
  /** Safety data sheet */
  safetyDataSheet?: string;
  /** Certificate of analysis template */
  coaTemplate?: string;
  /** Regulatory documents */
  regulatoryDocuments: {
    documentType: string;
    documentNumber: string;
    documentPath: string;
    uploadDate: Date;
    expiryDate?: Date;
  }[];
  /** Product images */
  productImages: {
    imageType: 'PRODUCT' | 'PACKAGING' | 'LABEL' | 'INSERT';
    imagePath: string;
    uploadDate: Date;
    description?: string;
  }[];
}

export interface ProductInventory {
  /** Current stock level */
  currentStock: number;
  /** Minimum stock level */
  minimumStock: number;
  /** Maximum stock level */
  maximumStock: number;
  /** Reorder point */
  reorderPoint: number;
  /** Economic order quantity */
  economicOrderQuantity?: number;
  /** Average monthly sales */
  averageMonthlySales: number;
  /** Last stock update */
  lastStockUpdate: Date;
  /** Stock location */
  stockLocations: {
    locationId: string;
    locationName: string;
    quantity: number;
    reservedQuantity: number;
  }[];
  /** Batch tracking */
  batchTracking: boolean;
  /** Expiry tracking */
  expiryTracking: boolean;
}

export interface ProductAnalytics {
  /** Sales performance */
  salesPerformance: {
    totalSalesVolume: number;
    totalSalesValue: number;
    averageMonthlySales: number;
    growthRate: number;
    marketShare?: number;
  };
  /** Customer analysis */
  customerAnalysis: {
    totalCustomers: number;
    activeCustomers: number;
    newCustomers: number;
    repeatCustomerRate: number;
  };
  /** Seasonal patterns */
  seasonalPatterns: {
    month: number;
    seasonalityIndex: number;
    averageSales: number;
  }[];
  /** Competitor analysis */
  competitorAnalysis?: {
    competitorProducts: string[];
    priceComparison: number;
    marketPosition: 'LEADER' | 'CHALLENGER' | 'FOLLOWER' | 'NICHE';
  };
}

export interface PharmaceuticalProduct extends AuditableEntity {
  /** Unique product identifier */
  id: string;
  
  /** Company information */
  companyId: string;
  
  /** Product identification */
  identification: ProductIdentification;
  
  /** Product classification */
  productType: ProductType;
  status: ProductStatus;
  therapeuticCategory: TherapeuticCategory;
  
  /** Product formulation */
  formulation: ProductFormulation;
  
  /** DGDA registration */
  dgdaRegistration: DGDARegistration;
  
  /** Manufacturing information */
  manufacturing: ManufacturingInfo;
  
  /** Pricing information */
  pricing: ProductPricing;
  
  /** Packaging details */
  packaging: ProductPackaging;
  
  /** Documentation */
  documentation: ProductDocumentation;
  
  /** Inventory management */
  inventory: ProductInventory;
  
  /** Analytics and insights */
  analytics: ProductAnalytics;
  
  /** Product lifecycle */
  /** Launch date */
  launchDate?: Date;
  /** Discontinuation date */
  discontinuationDate?: Date;
  /** Phase out date */
  phaseOutDate?: Date;
  
  /** Regulatory compliance */
  /** FDA approval (if applicable) */
  fdaApproval?: boolean;
  /** WHO prequalification */
  whoPrequalified?: boolean;
  /** Compliance certifications */
  complianceCertifications: string[];
  
  /** Marketing information */
  /** Target market segments */
  targetMarkets: string[];
  /** Sales territories */
  salesTerritories: string[];
  /** Promotional materials */
  promotionalMaterials: string[];
  
  /** Quality control */
  /** Quality parameters */
  qualityParameters: {
    parameter: string;
    specification: string;
    testMethod: string;
    frequency: string;
  }[];
  /** Stability study data */
  stabilityData?: {
    studyId: string;
    conditions: string;
    duration: string;
    results: string;
  }[];
  
  /** System metadata */
  isActive: boolean;
  tags: string[];
  customFields: Record<string, any>;
}

export interface CreateProductRequest {
  /** Company context */
  companyId: string;
  
  /** Basic identification */
  productCode: string;
  brandName: string;
  genericName: string;
  productType: ProductType;
  therapeuticCategory: TherapeuticCategory;
  
  /** Formulation basics */
  activeIngredients: {
    name: string;
    strength: string;
    unit: string;
  }[];
  dosageForm: DosageForm;
  strengthDescription: string;
  
  /** Manufacturing */
  manufacturerId: string;
  manufacturerName: string;
  countryOfManufacture: string;
  shelfLifeMonths: number;
  
  /** Pricing */
  mrp: number;
  tradePrice: number;
  vatPercentage: number;
  
  /** Packaging */
  packSize: number;
  packUnit: string;
  primaryPackaging: string;
  
  /** DGDA registration */
  dgdaRegistrationNumber?: string;
  dgdaSchedule: DGDASchedule;
  
  /** Created by */
  createdBy: string;
}

export interface UpdateProductRequest {
  /** Updatable identification */
  brandName?: string;
  tradeName?: string;
  alternativeNames?: string[];
  
  /** Status updates */
  status?: ProductStatus;
  
  /** Pricing updates */
  mrp?: number;
  tradePrice?: number;
  wholesalePrice?: number;
  vatPercentage?: number;
  
  /** Inventory updates */
  minimumStock?: number;
  maximumStock?: number;
  reorderPoint?: number;
  
  /** DGDA updates */
  dgdaRegistrationStatus?: string;
  dgdaExpiryDate?: Date;
  
  /** Marketing updates */
  targetMarkets?: string[];
  salesTerritories?: string[];
  
  /** System updates */
  tags?: string[];
  customFields?: Record<string, any>;
  
  /** Updated by */
  updatedBy: string;
}

export interface ProductQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by product type */
  productType?: ProductType;
  /** Filter by status */
  status?: ProductStatus;
  /** Filter by therapeutic category */
  therapeuticCategory?: TherapeuticCategory;
  /** Filter by dosage form */
  dosageForm?: DosageForm;
  /** Filter by DGDA schedule */
  dgdaSchedule?: DGDASchedule;
  /** Filter by manufacturer */
  manufacturerId?: string;
  /** Filter by country of manufacture */
  countryOfManufacture?: string;
  /** Filter by active ingredient */
  activeIngredient?: string;
  /** Search term for general search */
  searchTerm?: string;
  /** Filter by price range */
  priceRange?: {
    min: number;
    max: number;
  };
  /** Filter by expiry date range */
  expiryDateRange?: {
    from: Date;
    to: Date;
  };
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'brandName' | 'genericName' | 'mrp' | 'launchDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Product model utility functions
 */
export class ProductUtils {
  /**
   * Get product display name
   */
  static getDisplayName(product: PharmaceuticalProduct): string {
    return `${product.identification.brandName} (${product.identification.genericName})`;
  }

  /**
   * Check if DGDA registration is current
   */
  static checkDGDAStatus(product: PharmaceuticalProduct): {
    isValid: boolean;
    status: string;
    daysToExpiry?: number | undefined;
    requiresRenewal: boolean;
  } {
    const now = new Date();
    const expiryDate = product.dgdaRegistration.expiryDate;
    const daysToExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const result: {
      isValid: boolean;
      status: string;
      daysToExpiry?: number | undefined;
      requiresRenewal: boolean;
    } = {
      isValid: expiryDate > now && product.dgdaRegistration.status === 'ACTIVE',
      status: product.dgdaRegistration.status,
      requiresRenewal: daysToExpiry <= 90 && daysToExpiry > 0
    };

    if (daysToExpiry > 0) {
      result.daysToExpiry = daysToExpiry;
    }

    return result;
  }

  /**
   * Calculate product profit margin
   */
  static calculateProfitMargin(product: PharmaceuticalProduct): {
    grossMargin: number;
    netMargin: number;
    markupPercentage: number;
  } {
    const { mrp, tradePrice, costPrice = 0 } = product.pricing;
    const vatAmount = (mrp * product.pricing.vatPercentage) / 100;
    const netMrp = mrp - vatAmount;

    const grossMargin = ((tradePrice - costPrice) / tradePrice) * 100;
    const netMargin = ((netMrp - costPrice) / netMrp) * 100;
    const markupPercentage = costPrice > 0 ? ((tradePrice - costPrice) / costPrice) * 100 : 0;

    return {
      grossMargin: Number(grossMargin.toFixed(2)),
      netMargin: Number(netMargin.toFixed(2)),
      markupPercentage: Number(markupPercentage.toFixed(2))
    };
  }

  /**
   * Check inventory status
   */
  static checkInventoryStatus(product: PharmaceuticalProduct): {
    status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'REORDER_REQUIRED';
    message: string;
    recommendedAction?: string;
  } {
    const { currentStock, minimumStock, reorderPoint } = product.inventory;

    if (currentStock === 0) {
      return {
        status: 'OUT_OF_STOCK',
        message: 'Product is out of stock',
        recommendedAction: 'Urgent reorder required'
      };
    } else if (currentStock <= reorderPoint) {
      return {
        status: 'REORDER_REQUIRED',
        message: 'Stock below reorder point',
        recommendedAction: 'Initiate reorder process'
      };
    } else if (currentStock <= minimumStock) {
      return {
        status: 'LOW_STOCK',
        message: 'Stock below minimum level',
        recommendedAction: 'Monitor closely and plan reorder'
      };
    } else {
      return {
        status: 'IN_STOCK',
        message: 'Stock level adequate'
      };
    }
  }

  /**
   * Validate product information completeness
   */
  static validateCompleteness(product: PharmaceuticalProduct): {
    isComplete: boolean;
    missingFields: string[];
    completionPercentage: number;
  } {
    const requiredFields = [
      'identification.productCode',
      'identification.brandName',
      'identification.genericName',
      'formulation.activeIngredients',
      'formulation.dosageForm',
      'dgdaRegistration.registrationNumber',
      'manufacturing.manufacturerId',
      'pricing.mrp',
      'pricing.tradePrice',
      'packaging.packSize'
    ];

    const missingFields: string[] = [];
    let filledFields = 0;

    requiredFields.forEach(field => {
      const fieldValue = this.getNestedValue(product, field);
      if (fieldValue === undefined || fieldValue === null || 
          (Array.isArray(fieldValue) && fieldValue.length === 0) ||
          fieldValue === '') {
        missingFields.push(field);
      } else {
        filledFields++;
      }
    });

    const completionPercentage = (filledFields / requiredFields.length) * 100;

    return {
      isComplete: missingFields.length === 0,
      missingFields,
      completionPercentage: Math.round(completionPercentage)
    };
  }

  /**
   * Get nested object value by dot notation
   */
  private static getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((curr, prop) => curr?.[prop], obj);
  }

  /**
   * Format product strength for display
   */
  static formatStrength(product: PharmaceuticalProduct): string {
    const ingredients = product.formulation.activeIngredients;
    if (ingredients.length === 1 && ingredients[0]) {
      return `${ingredients[0].strength} ${ingredients[0].unit}`;
    } else if (ingredients.length > 1) {
      return ingredients.map(ing => `${ing.name} ${ing.strength} ${ing.unit}`).join(' + ');
    } else {
      return 'Not specified';
    }
  }

  /**
   * Check if product requires attention
   */
  static requiresAttention(product: PharmaceuticalProduct): {
    requiresAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check DGDA status
    const dgdaStatus = this.checkDGDAStatus(product);
    if (!dgdaStatus.isValid) {
      reasons.push('DGDA registration expired/invalid');
      priority = 'CRITICAL';
    } else if (dgdaStatus.requiresRenewal) {
      reasons.push('DGDA registration renewal required');
      if (priority === 'LOW') priority = 'HIGH';
    }

    // Check inventory
    const inventoryStatus = this.checkInventoryStatus(product);
    if (inventoryStatus.status === 'OUT_OF_STOCK') {
      reasons.push('Out of stock');
      priority = 'CRITICAL';
    } else if (inventoryStatus.status === 'REORDER_REQUIRED') {
      reasons.push('Reorder required');
      if (priority !== 'CRITICAL') priority = 'HIGH';
    } else if (inventoryStatus.status === 'LOW_STOCK') {
      reasons.push('Low stock');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check product status
    if (product.status === ProductStatus.SUSPENDED || product.status === ProductStatus.RECALLED) {
      reasons.push(`Product ${product.status.toLowerCase()}`);
      priority = 'CRITICAL';
    }

    // Check completeness
    const completeness = this.validateCompleteness(product);
    if (completeness.completionPercentage < 80) {
      reasons.push('Incomplete product information');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    return {
      requiresAttention: reasons.length > 0,
      reasons,
      priority
    };
  }
}

export default {
  ProductType,
  ProductStatus,
  DosageForm,
  TherapeuticCategory,
  DGDASchedule,
  ProductUtils
};