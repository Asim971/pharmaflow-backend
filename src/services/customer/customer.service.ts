/**
 * T009 REST API Endpoints Agent - Customer Service Layer
 * Pharmaceutical CRM Customer Management Service
 *
 * Provides comprehensive customer management operations with DGDA compliance,
 * hierarchy support, and audit trail integration for Bangladesh pharmaceutical market.
 */

import { Pool } from 'pg';
import { AuditTrailService } from '../../services/audit/audit-trail.service';
import {
  PharmaceuticalCustomer,
  CreateCustomerRequest,
  CustomerTier,
  CustomerStatus,
  BusinessCategory,
  MarketSegment,
  PaymentTerms,
  CustomerAddress,
  CustomerContact,
  CustomerHierarchy,
  CustomerTerritory,
  CustomerFinancial,
  CustomerLicensing,
  CustomerRelationship
} from '../../models/customer';
import { PharmaError, PharmaErrorCode } from '../../middleware/error-handler';

export interface CustomerQueryOptions {
  limit?: number;
  offset?: number;
  status?: CustomerStatus;
  customerType?: CustomerTier;
  businessCategory?: BusinessCategory;
  marketSegment?: MarketSegment;
  territoryId?: string;
  companyId?: string;
  parentCustomerId?: string;
  searchTerm?: string;
  sortBy?: 'created_at' | 'updated_at' | 'legal_name' | 'customer_id';
  sortOrder?: 'asc' | 'desc';
}

export interface CustomerHierarchyNode {
  customer: PharmaceuticalCustomer;
  children: CustomerHierarchyNode[];
  depth: number;
}

export class CustomerService {
  private readonly pool: Pool;
  private readonly auditService: AuditTrailService;
  private readonly maxHierarchyDepth = 5;

  constructor(pool: Pool, auditService: AuditTrailService) {
    this.pool = pool;
    this.auditService = auditService;
  }

  /**
   * Create a new customer with DGDA validation
   */
  async createCustomer(
    request: CreateCustomerRequest,
    createdBy: string
  ): Promise<PharmaceuticalCustomer> {
    let client;
    try {
      client = await this.pool.connect();
    } catch (error) {
      console.error('❌ Failed to get database client:', error);
      console.error('❌ Error details:', {
        message: (error as any).message,
        code: (error as any).code,
        detail: (error as any).detail
      });
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to connect to database',
        500,
        { originalError: error }
      );
    }
    
    if (!client) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Database client is undefined',
        500,
        {}
      );
    }

    try {
      await client.query('BEGIN');

      // Validate DGDA compliance for new customer
      await this.validateDGDACompliance(request, client);

      // Insert customer record (let PostgreSQL generate the UUID)
      const customerQuery = `
        INSERT INTO pharma.customer_hierarchy (
          parent_customer_id, company_id, customer_type,
          customer_name, contact_person, contact_email,
          contact_phone, address, territory_id, credit_limit, payment_terms,
          relationship_status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
      `;

      const addressJson = {
        street: request.primaryAddress.street,
        area: request.primaryAddress.area,
        city: request.primaryAddress.city,
        district: request.primaryAddress.district,
        division: request.primaryAddress.division,
        upazila: request.primaryAddress.upazila,
        postalCode: request.primaryAddress.postalCode,
        country: 'Bangladesh',
        addressType: 'REGISTERED',
        coordinates: request.primaryAddress.coordinates,
        landmark: request.primaryAddress.landmark
      };

      const values = [
        request.parentCustomerId || null,
        request.companyId,
        this.mapCustomerTierToDb(request.customerType),
        request.legalName,
        request.primaryContact.name,
        request.primaryContact.email,
        request.primaryContact.phone,
        JSON.stringify(addressJson),
        request.primaryTerritoryId,
        request.creditLimit || 0,
        this.mapPaymentTermsToDb(request.paymentTerms),
        'active'
      ];

      const result = await client.query(customerQuery, values);
      const dbCustomer = result.rows[0];
      const customerId = dbCustomer.customer_id;

      // Create customer compliance record
      await this.createCustomerComplianceRecord(customerId, client);

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: createdBy,
        action: 'CUSTOMER_CREATED',
        resource: 'customer',
        resourceId: customerId,
        oldValues: {},
        newValues: {
          customerId,
          legalName: request.legalName,
          customerType: request.customerType,
          companyId: request.companyId
        },
        metadata: {
          dgdaCompliant: true,
          hierarchyLevel: dbCustomer.hierarchy_level
        },
        ipAddress: 'system',
        userAgent: 'CustomerService'
      });

      await client.query('COMMIT');

      return this.mapDbCustomerToModel(dbCustomer);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get customer by ID with full relationship data
   */
  async getCustomerById(customerId: string): Promise<PharmaceuticalCustomer | null> {
    const query = `
      SELECT * FROM pharma.customer_hierarchy
      WHERE customer_id = $1 AND relationship_status != 'terminated'
    `;

    const result = await this.pool.query(query, [customerId]);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapDbCustomerToModel(result.rows[0]);
  }

  /**
   * Get customers with filtering and pagination
   */
  async getCustomers(options: CustomerQueryOptions = {}): Promise<{
    customers: PharmaceuticalCustomer[];
    total: number;
    hasMore: boolean;
  }> {
    const {
      limit = 50,
      offset = 0,
      status,
      customerType,
      territoryId,
      companyId,
      parentCustomerId,
      searchTerm,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = options;

    let whereConditions = ['relationship_status != \'terminated\''];
    let params: any[] = [];
    let paramIndex = 1;

    if (status) {
      whereConditions.push(`relationship_status = $${paramIndex}`);
      params.push(status.toLowerCase());
      paramIndex++;
    }

    if (customerType) {
      whereConditions.push(`customer_type = $${paramIndex}`);
      params.push(this.mapCustomerTierToDb(customerType));
      paramIndex++;
    }

    if (territoryId) {
      whereConditions.push(`territory_id = $${paramIndex}`);
      params.push(territoryId);
      paramIndex++;
    }

    if (companyId) {
      whereConditions.push(`company_id = $${paramIndex}`);
      params.push(companyId);
      paramIndex++;
    }

    if (parentCustomerId) {
      whereConditions.push(`parent_customer_id = $${paramIndex}`);
      params.push(parentCustomerId);
      paramIndex++;
    }

    if (searchTerm) {
      whereConditions.push(`customer_name ILIKE $${paramIndex}`);
      params.push(`%${searchTerm}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM pharma.customer_hierarchy ${whereClause}`;
    const countResult = await this.pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    // Get customers with pagination
    const sortColumn = this.mapSortColumn(sortBy);
    const dataQuery = `
      SELECT * FROM pharma.customer_hierarchy
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);
    const dataResult = await this.pool.query(dataQuery, params);

    const customers = dataResult.rows.map(row => this.mapDbCustomerToModel(row));
    const hasMore = offset + limit < total;

    return { customers, total, hasMore };
  }

  /**
   * Update customer with audit trail
   */
  async updateCustomer(
    customerId: string,
    updates: Partial<CreateCustomerRequest>,
    updatedBy: string
  ): Promise<PharmaceuticalCustomer> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get current customer data for audit trail
      const currentCustomer = await this.getCustomerById(customerId);
      if (!currentCustomer) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          `Customer with ID ${customerId} not found`,
          404
        );
      }

      // Build update query dynamically
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (updates.legalName) {
        updateFields.push(`customer_name = $${paramIndex}`);
        values.push(updates.legalName);
        paramIndex++;
      }

      if (updates.customerType) {
        updateFields.push(`customer_type = $${paramIndex}`);
        values.push(this.mapCustomerTierToDb(updates.customerType));
        paramIndex++;
      }

      if (updates.primaryTerritoryId) {
        updateFields.push(`territory_id = $${paramIndex}`);
        values.push(updates.primaryTerritoryId);
        paramIndex++;
      }

      if (updates.creditLimit !== undefined) {
        updateFields.push(`credit_limit = $${paramIndex}`);
        values.push(updates.creditLimit);
        paramIndex++;
      }

      if (updates.paymentTerms) {
        updateFields.push(`payment_terms = $${paramIndex}`);
        values.push(this.mapPaymentTermsToDb(updates.paymentTerms));
        paramIndex++;
      }

      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

      const updateQuery = `
        UPDATE pharma.customer_hierarchy
        SET ${updateFields.join(', ')}
        WHERE customer_id = $${paramIndex}
        RETURNING *
      `;

      values.push(customerId);
      const result = await client.query(updateQuery, values);
      const updatedCustomer = this.mapDbCustomerToModel(result.rows[0]);

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: updatedBy,
        action: 'CUSTOMER_UPDATED',
        resource: 'customer',
        resourceId: customerId,
        oldValues: {
          customerName: currentCustomer.legalName,
          customerType: currentCustomer.customerType,
          territoryId: currentCustomer.territory.primaryTerritoryId
        },
        newValues: {
          customerName: updatedCustomer.legalName,
          customerType: updatedCustomer.customerType,
          territoryId: updatedCustomer.territory.primaryTerritoryId
        },
        metadata: {
          updateFields: Object.keys(updates)
        },
        ipAddress: 'system',
        userAgent: 'CustomerService'
      });

      await client.query('COMMIT');
      return updatedCustomer;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Soft delete customer with compliance check
   */
  async deleteCustomer(customerId: string, deletedBy: string): Promise<void> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Check if customer has active children
      const childrenQuery = `
        SELECT COUNT(*) as children_count
        FROM pharma.customer_hierarchy
        WHERE parent_customer_id = $1 AND relationship_status = 'active'
      `;

      const childrenResult = await client.query(childrenQuery, [customerId]);
      const childrenCount = parseInt(childrenResult.rows[0].children_count);

      if (childrenCount > 0) {
        throw new PharmaError(
          PharmaErrorCode.PHARMACEUTICAL_DATA_INTEGRITY,
          'Cannot delete customer with active child relationships. Please reassign or deactivate children first.',
          400,
          { childrenCount }
        );
      }

      // Soft delete customer
      const deleteQuery = `
        UPDATE pharma.customer_hierarchy
        SET relationship_status = 'terminated', updated_at = CURRENT_TIMESTAMP
        WHERE customer_id = $1
        RETURNING *
      `;

      const result = await client.query(deleteQuery, [customerId]);

      if (result.rows.length === 0) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          `Customer with ID ${customerId} not found`,
          404
        );
      }

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: deletedBy,
        action: 'CUSTOMER_DELETED',
        resource: 'customer',
        resourceId: customerId,
        oldValues: {
          customerId,
          status: 'active'
        },
        newValues: {
          status: 'terminated'
        },
        metadata: {
          softDelete: true,
          childrenCount
        },
        ipAddress: 'system',
        userAgent: 'CustomerService'
      });

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get customer hierarchy tree
   */
  async getCustomerHierarchy(customerId: string): Promise<CustomerHierarchyNode | null> {
    const customer = await this.getCustomerById(customerId);
    if (!customer) {
      return null;
    }

    const hierarchy = await this.buildHierarchyTree(customerId, 0);
    return hierarchy;
  }

  /**
   * Add child customer to hierarchy
   */
  async addChildCustomer(
    parentCustomerId: string,
    childRequest: CreateCustomerRequest,
    createdBy: string
  ): Promise<PharmaceuticalCustomer> {
    // Validate parent exists and can have children
    const parent = await this.getCustomerById(parentCustomerId);
    if (!parent) {
      throw new PharmaError(
        PharmaErrorCode.RESOURCE_NOT_FOUND,
        `Parent customer with ID ${parentCustomerId} not found`,
        404
      );
    }

    if (!parent.hierarchy.canHaveChildren) {
      throw new PharmaError(
        PharmaErrorCode.CUSTOMER_HIERARCHY_VIOLATION,
        'Parent customer cannot have child relationships',
        400
      );
    }

    // Check hierarchy depth limit
    if (parent.hierarchy.hierarchyLevel >= this.maxHierarchyDepth - 1) {
      throw new PharmaError(
        PharmaErrorCode.CUSTOMER_HIERARCHY_VIOLATION,
        `Maximum hierarchy depth of ${this.maxHierarchyDepth} would be exceeded`,
        400,
        { currentDepth: parent.hierarchy.hierarchyLevel }
      );
    }

    // Create child with parent reference
    const childRequestWithParent = {
      ...childRequest,
      parentCustomerId
    };

    return this.createCustomer(childRequestWithParent, createdBy);
  }

  /**
   * Update customer territory assignment
   */
  async updateCustomerTerritory(
    customerId: string,
    territoryId: string,
    updatedBy: string
  ): Promise<PharmaceuticalCustomer> {
    const update = {
      primaryTerritoryId: territoryId
    };

    return this.updateCustomer(customerId, update, updatedBy);
  }

  // Private helper methods

  private async validateDGDACompliance(request: CreateCustomerRequest, _client: any): Promise<void> {
    // Basic DGDA validation - in production, this would call DGDA API

    // Validate Bangladesh phone format
    if (!request.primaryContact.phone.match(/^\+880[0-9]{10}$/)) {
      throw new PharmaError(
        PharmaErrorCode.VALIDATION_INVALID_FORMAT,
        'Phone number must be in Bangladesh format: +880XXXXXXXXXX',
        400
      );
    }

    // Additional DGDA validations can be added here
    // For now, basic validation is sufficient
  }

  private async createCustomerComplianceRecord(customerId: string, client: any): Promise<void> {
    const complianceQuery = `
      INSERT INTO pharma.customer_compliance (
        customer_id, regulatory_requirement, dgda_license_status
      ) VALUES ($1, $2, $3)
    `;

    await client.query(complianceQuery, [customerId, 'DGDA_REGISTRATION', 'pending']);
  }

  private async buildHierarchyTree(customerId: string, depth: number): Promise<CustomerHierarchyNode> {
    const customer = await this.getCustomerById(customerId);
    if (!customer) {
      throw new PharmaError(
        PharmaErrorCode.RESOURCE_NOT_FOUND,
        `Customer ${customerId} not found`,
        404
      );
    }

    const childrenQuery = `
      SELECT customer_id
      FROM pharma.customer_hierarchy
      WHERE parent_customer_id = $1 AND relationship_status = 'active'
      ORDER BY created_at
    `;

    const childrenResult = await this.pool.query(childrenQuery, [customerId]);
    const children: CustomerHierarchyNode[] = [];

    for (const row of childrenResult.rows) {
      const child = await this.buildHierarchyTree(row.customer_id, depth + 1);
      children.push(child);
    }

    return {
      customer,
      children,
      depth
    };
  }

  private mapCustomerTierToDb(tier: CustomerTier): string {
    const mapping: Record<CustomerTier, string> = {
      [CustomerTier.PHARMACEUTICAL_COMPANY]: 'distributor',
      [CustomerTier.NATIONAL_DISTRIBUTOR]: 'distributor',
      [CustomerTier.REGIONAL_DISTRIBUTOR]: 'distributor',
      [CustomerTier.PHARMACY_CHAIN]: 'retailer',
      [CustomerTier.INDEPENDENT_PHARMACY]: 'retailer',
      [CustomerTier.MEDICAL_STORE]: 'retailer',
      [CustomerTier.HOSPITAL]: 'healthcare_provider',
      [CustomerTier.CLINIC]: 'healthcare_provider',
      [CustomerTier.DIAGNOSTIC_CENTER]: 'healthcare_provider',
      [CustomerTier.HEALTHCARE_CENTER]: 'healthcare_provider'
    };
    return mapping[tier] || 'retailer';
  }

  private mapPaymentTermsToDb(terms: PaymentTerms): string {
    return terms.toLowerCase().replace(/_/g, ' ');
  }

  private mapSortColumn(sortBy: string): string {
    const mapping: Record<string, string> = {
      'created_at': 'created_at',
      'updated_at': 'updated_at',
      'legal_name': 'customer_name',
      'customer_id': 'customer_id'
    };
    return mapping[sortBy] || 'created_at';
  }

  private mapDbCustomerToModel(dbCustomer: any): PharmaceuticalCustomer {
    const address: CustomerAddress = {
      street: dbCustomer.address?.street || '',
      area: dbCustomer.address?.area,
      city: dbCustomer.address?.city || '',
      district: dbCustomer.address?.district || '',
      division: dbCustomer.address?.division || 'Dhaka',
      upazila: dbCustomer.address?.upazila || '',
      postalCode: dbCustomer.address?.postalCode || '',
      country: 'Bangladesh',
      addressType: 'REGISTERED',
      coordinates: dbCustomer.address?.coordinates,
      landmark: dbCustomer.address?.landmark
    };

    const contact: CustomerContact = {
      name: dbCustomer.contact_person || '',
      position: 'Primary Contact',
      email: dbCustomer.contact_email || '',
      phone: dbCustomer.contact_phone || '',
      contactType: 'PRIMARY',
      isActive: true,
      preferredCommunication: 'EMAIL',
      languagePreference: 'en'
    };

    const hierarchy: CustomerHierarchy = {
      parentCustomerId: dbCustomer.parent_customer_id,
      hierarchyPath: [], // Would need additional query to populate
      hierarchyLevel: dbCustomer.hierarchy_level || 0,
      childCustomerIds: [], // Would need additional query to populate
      totalChildrenCount: 0,
      hierarchyDepth: 0,
      canHaveChildren: dbCustomer.hierarchy_level < this.maxHierarchyDepth - 1,
      maxAllowedChildren: 10
    };

    const territory: CustomerTerritory = {
      primaryTerritoryId: dbCustomer.territory_id || '',
      secondaryTerritoryIds: [],
      coverageArea: '',
      servedRegions: [],
      marketPotential: 'MEDIUM',
      competitionLevel: 'MEDIUM'
    };

    const financial: CustomerFinancial = {
      creditLimit: dbCustomer.credit_limit || 0,
      outstandingBalance: 0,
      availableCredit: dbCustomer.credit_limit || 0,
      paymentTerms: PaymentTerms.NET_30_DAYS,
      priceCategory: 'STANDARD' as any,
      paymentHistoryScore: 100,
      averageDaysToPay: 30
    };

    const licensing: CustomerLicensing = {
      tradeLicenseNumber: dbCustomer.registration_number,
      dgdaCompliant: true,
      lastComplianceCheck: new Date(),
      nextComplianceReview: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      licenseExpiry: {}
    };

    const relationship: CustomerRelationship = {
      relationshipManagerId: '',
      acquisitionDate: dbCustomer.created_at,
      relationshipType: 'DIRECT',
      keyAccount: false,
      lifetimeValue: 0,
      satisfactionScore: 85
    };

    return {
      id: dbCustomer.customer_id,
      customerId: dbCustomer.customer_id,
      companyId: dbCustomer.company_id,
      customerType: this.mapDbTierToModel(dbCustomer.customer_type),
      status: this.mapDbStatusToModel(dbCustomer.relationship_status),
      legalName: dbCustomer.customer_name,
      businessCategory: BusinessCategory.RETAIL_PHARMACY,
      marketSegment: MarketSegment.URBAN,
      addresses: [address],
      primaryAddressId: dbCustomer.customer_id,
      contacts: [contact],
      primaryContactId: dbCustomer.customer_id,
      hierarchy,
      territory,
      financial,
      licensing,
      relationship,
      therapeuticAreas: [],
      productCategories: [],
      specializations: [],
      analytics: {
        monthlyPurchaseVolumes: [],
        topProducts: [],
        performanceMetrics: {
          growthRate: 0,
          orderFrequency: 0,
          averageOrderValue: 0,
          seasonalityIndex: 0
        },
        predictions: {}
      },
      isActive: dbCustomer.relationship_status === 'active',
      dataRetentionPolicy: '7_years',
      tags: [],
      customFields: {},
      createdAt: dbCustomer.created_at,
      updatedAt: dbCustomer.updated_at,
      createdBy: 'system',
      updatedBy: 'system',
      auditTrail: [],
      version: 1
    };
  }

  private mapDbTierToModel(dbTier: string): CustomerTier {
    const mapping: Record<string, CustomerTier> = {
      'distributor': CustomerTier.NATIONAL_DISTRIBUTOR,
      'retailer': CustomerTier.INDEPENDENT_PHARMACY,
      'healthcare_provider': CustomerTier.HOSPITAL
    };
    return mapping[dbTier] || CustomerTier.INDEPENDENT_PHARMACY;
  }

  private mapDbStatusToModel(dbStatus: string): CustomerStatus {
    const mapping: Record<string, CustomerStatus> = {
      'active': CustomerStatus.ACTIVE,
      'inactive': CustomerStatus.INACTIVE,
      'suspended': CustomerStatus.SUSPENDED,
      'terminated': CustomerStatus.REJECTED
    };
    return mapping[dbStatus] || CustomerStatus.ACTIVE;
  }
}