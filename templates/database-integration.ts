/**
 * Database Integration Templates
 * 
 * This file provides templates and examples for integrating pharmaceutical models
 * with various database systems including TypeORM, Prisma, and raw SQL approaches.
 * 
 * @author T004 Core Entity Models Agent
 * @version 1.0.0
 * @since 2024
 */

import {
  PharmaceuticalCustomer,
  CustomerTier,
  CustomerStatus,
  CustomerPaymentTerms,
  PharmaceuticalDocument,
  DocumentStatus,
  GeneralDocumentType,
  DGDASubmission,
  SubmissionType,
  SubmissionStatus
} from '../src/models/index.js';

// ==========================================
// TYPEORM INTEGRATION TEMPLATES
// ==========================================

/**
 * TypeORM Entity Template for PharmaceuticalCustomer
 * 
 * This shows how to map the TypeScript model to a TypeORM entity
 * for PostgreSQL database integration with proper DGDA compliance.
 */

// Example TypeORM imports (install with: npm install typeorm pg @types/pg)
/*
import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  BeforeInsert,
  BeforeUpdate
} from 'typeorm';
*/

/*
@Entity('pharmaceutical_customers')
@Index(['customerTier', 'status'])
@Index(['dgdaRegistrationNumber'], { unique: true, where: 'dgda_registration_number IS NOT NULL' })
export class PharmaceuticalCustomerEntity {
  @PrimaryColumn('varchar', { length: 50 })
  id: string;

  @Column('varchar', { length: 100, name: 'company_id' })
  companyId: string;

  @Column('varchar', { length: 100, name: 'customer_id' })
  customerId: string;

  @Column('varchar', { length: 255, name: 'legal_name' })
  legalName: string;

  @Column('varchar', { length: 255, name: 'trade_name', nullable: true })
  tradeName?: string;

  @Column('enum', { 
    enum: CustomerTier,
    name: 'customer_tier'
  })
  customerTier: CustomerTier;

  @Column('enum', {
    enum: CustomerStatus,
    name: 'status'
  })
  status: CustomerStatus;

  @Column('varchar', { length: 100, name: 'business_category' })
  businessCategory: string;

  @Column('varchar', { length: 100, name: 'market_segment' })
  marketSegment: string;

  // Address information as JSONB for PostgreSQL
  @Column('jsonb', { name: 'addresses' })
  addresses: any[];

  @Column('varchar', { length: 50, name: 'primary_address_id' })
  primaryAddressId: string;

  // Contact information as JSONB
  @Column('jsonb', { name: 'contacts' })
  contacts: any[];

  @Column('varchar', { length: 50, name: 'primary_contact_id' })
  primaryContactId: string;

  // Financial information as JSONB
  @Column('jsonb', { name: 'financial' })
  financial: any;

  // Licensing information as JSONB
  @Column('jsonb', { name: 'licensing' })
  licensing: any;

  // DGDA compliance fields
  @Column('varchar', { length: 100, name: 'dgda_registration_number', nullable: true })
  dgdaRegistrationNumber?: string;

  @Column('date', { name: 'dgda_license_expiry', nullable: true })
  dgdaLicenseExpiry?: Date;

  // Audit fields
  @Column('varchar', { length: 100, name: 'created_by' })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column('varchar', { length: 100, name: 'updated_by' })
  updatedBy: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column('integer', { name: 'version', default: 1 })
  version: number;

  // Lifecycle hooks
  @BeforeInsert()
  setCreateAudit() {
    this.createdAt = new Date();
    this.updatedAt = new Date();
    this.version = 1;
  }

  @BeforeUpdate()
  setUpdateAudit() {
    this.updatedAt = new Date();
    this.version += 1;
  }

  // Convert to domain model
  toDomainModel(): PharmaceuticalCustomer {
    return {
      id: this.id,
      companyId: this.companyId,
      customerId: this.customerId,
      legalName: this.legalName,
      tradeName: this.tradeName,
      customerTier: this.customerTier,
      status: this.status,
      businessCategory: this.businessCategory as any,
      marketSegment: this.marketSegment as any,
      addresses: this.addresses,
      primaryAddressId: this.primaryAddressId,
      contacts: this.contacts,
      primaryContactId: this.primaryContactId,
      financial: this.financial,
      licensing: this.licensing,
      hierarchy: {} as any,
      territory: {} as any,
      relationship: {} as any,
      analytics: {} as any,
      auditInfo: {
        createdBy: this.createdBy,
        createdAt: this.createdAt,
        updatedBy: this.updatedBy,
        updatedAt: this.updatedAt,
        version: this.version
      }
    };
  }

  // Create from domain model
  static fromDomainModel(model: PharmaceuticalCustomer): PharmaceuticalCustomerEntity {
    const entity = new PharmaceuticalCustomerEntity();
    entity.id = model.id;
    entity.companyId = model.companyId;
    entity.customerId = model.customerId;
    entity.legalName = model.legalName;
    entity.tradeName = model.tradeName;
    entity.customerTier = model.customerTier;
    entity.status = model.status;
    entity.businessCategory = model.businessCategory;
    entity.marketSegment = model.marketSegment;
    entity.addresses = model.addresses;
    entity.primaryAddressId = model.primaryAddressId;
    entity.contacts = model.contacts;
    entity.primaryContactId = model.primaryContactId;
    entity.financial = model.financial;
    entity.licensing = model.licensing;
    entity.createdBy = model.auditInfo.createdBy;
    entity.updatedBy = model.auditInfo.updatedBy;
    entity.version = model.auditInfo.version;
    return entity;
  }
}
*/

// ==========================================
// PRISMA INTEGRATION TEMPLATES  
// ==========================================

/**
 * Prisma Schema Template
 * 
 * Add this to your schema.prisma file for pharmaceutical models
 */

export const PRISMA_SCHEMA_TEMPLATE = `
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model PharmaceuticalCustomer {
  id                     String            @id @db.VarChar(50)
  companyId              String            @map("company_id") @db.VarChar(100)
  customerId             String            @map("customer_id") @db.VarChar(100)
  legalName              String            @map("legal_name") @db.VarChar(255)
  tradeName              String?           @map("trade_name") @db.VarChar(255)
  customerTier           CustomerTier      @map("customer_tier")
  status                 CustomerStatus
  businessCategory       String            @map("business_category") @db.VarChar(100)
  marketSegment          String            @map("market_segment") @db.VarChar(100)
  
  // JSON fields for complex data
  addresses              Json
  primaryAddressId       String            @map("primary_address_id") @db.VarChar(50)
  contacts               Json
  primaryContactId       String            @map("primary_contact_id") @db.VarChar(50)
  financial              Json
  licensing              Json
  hierarchy              Json
  territory              Json
  relationship           Json
  analytics              Json
  
  // DGDA compliance
  dgdaRegistrationNumber String?           @map("dgda_registration_number") @db.VarChar(100)
  dgdaLicenseExpiry      DateTime?         @map("dgda_license_expiry") @db.Date
  
  // Audit fields
  createdBy              String            @map("created_by") @db.VarChar(100)
  createdAt              DateTime          @default(now()) @map("created_at")
  updatedBy              String            @map("updated_by") @db.VarChar(100)
  updatedAt              DateTime          @updatedAt @map("updated_at")
  version                Int               @default(1)
  
  @@index([customerTier, status])
  @@unique([dgdaRegistrationNumber], map: "unique_dgda_registration")
  @@map("pharmaceutical_customers")
}

model PharmaceuticalDocument {
  id                     String            @id @db.VarChar(50)
  title                  String            @db.VarChar(255)
  documentType           DocumentType      @map("document_type")
  status                 DocumentStatus
  
  // Document content and metadata
  content                String?           @db.Text
  metadata               Json
  storage                Json
  access                 Json
  workflow               Json
  validation             Json
  
  // Relationships
  relatedDocuments       Json              @map("related_documents")
  approvals              Json
  revisions              Json
  
  // Audit fields
  createdBy              String            @map("created_by") @db.VarChar(100)
  createdAt              DateTime          @default(now()) @map("created_at")
  updatedBy              String            @map("updated_by") @db.VarChar(100)
  updatedAt              DateTime          @updatedAt @map("updated_at")
  version                Int               @default(1)
  
  @@index([documentType, status])
  @@index([createdAt])
  @@map("pharmaceutical_documents")
}

model DGDASubmission {
  id                     String            @id @db.VarChar(50)
  applicationNumber      String            @unique @map("application_number") @db.VarChar(100)
  submissionType         SubmissionType    @map("submission_type")
  status                 SubmissionStatus
  submittedBy            String            @map("submitted_by") @db.VarChar(100)
  submittedAt            DateTime          @map("submitted_at")
  submissionDate         DateTime          @map("submission_date")
  
  // JSON fields for complex data
  documents              Json
  fees                   Json
  timeline               Json
  communications         Json
  workflow               Json
  
  // DGDA specific fields
  dgdaOfficerId          String?           @map("dgda_officer_id") @db.VarChar(100)
  reviewStartDate        DateTime?         @map("review_start_date")
  expectedCompletionDate DateTime?         @map("expected_completion_date")
  actualCompletionDate   DateTime?         @map("actual_completion_date")
  
  // Audit fields
  createdBy              String            @map("created_by") @db.VarChar(100)
  createdAt              DateTime          @default(now()) @map("created_at")
  updatedBy              String            @map("updated_by") @db.VarChar(100)
  updatedAt              DateTime          @updatedAt @map("updated_at")
  version                Int               @default(1)
  
  @@index([submissionType, status])
  @@index([submittedAt])
  @@index([dgdaOfficerId])
  @@map("dgda_submissions")
}

// Enums
enum CustomerTier {
  PHARMACEUTICAL_COMPANY
  NATIONAL_DISTRIBUTOR
  REGIONAL_DISTRIBUTOR
  PHARMACY_CHAIN
  INDEPENDENT_PHARMACY
  MEDICAL_STORE
  HOSPITAL
  CLINIC
  DIAGNOSTIC_CENTER
  HEALTHCARE_CENTER
}

enum CustomerStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  PENDING_APPROVAL
  REJECTED
  UNDER_REVIEW
  BLACKLISTED
}

enum DocumentType {
  DGDA_SUBMISSION
  DRUG_REGISTRATION
  MANUFACTURING_LICENSE
  IMPORT_PERMIT
  EXPORT_PERMIT
  CLINICAL_TRIAL_APPROVAL
  CERTIFICATE_OF_ANALYSIS
  BATCH_RECORD
  CONTRACT
  INVOICE
}

enum DocumentStatus {
  DRAFT
  UNDER_REVIEW
  APPROVED
  PUBLISHED
  ACTIVE
  ARCHIVED
  SUPERSEDED
  OBSOLETE
  REJECTED
  EXPIRED
  WITHDRAWN
}

enum SubmissionType {
  NEW_DRUG_APPLICATION
  DRUG_REGISTRATION_RENEWAL
  VARIATION_APPLICATION
  MANUFACTURING_LICENSE
  IMPORT_PERMIT
  CLINICAL_TRIAL_PERMIT
  BIOEQUIVALENCE_STUDY
  MARKET_AUTHORIZATION
}

enum SubmissionStatus {
  DRAFT
  SUBMITTED
  UNDER_REVIEW
  APPROVED
  REJECTED
  WITHDRAWN
  SUSPENDED
  EXPIRED
}
`;

/**
 * Prisma Client Usage Examples
 */
export class PrismaIntegrationService {
  // Example usage (requires @prisma/client package)
  /*
  constructor(private prisma: PrismaClient) {}

  async createCustomer(customer: PharmaceuticalCustomer): Promise<PharmaceuticalCustomer> {
    const result = await this.prisma.pharmaceuticalCustomer.create({
      data: {
        id: customer.id,
        companyId: customer.companyId,
        customerId: customer.customerId,
        legalName: customer.legalName,
        tradeName: customer.tradeName,
        customerTier: customer.customerTier,
        status: customer.status,
        businessCategory: customer.businessCategory,
        marketSegment: customer.marketSegment,
        addresses: customer.addresses,
        primaryAddressId: customer.primaryAddressId,
        contacts: customer.contacts,
        primaryContactId: customer.primaryContactId,
        financial: customer.financial,
        licensing: customer.licensing,
        hierarchy: customer.hierarchy,
        territory: customer.territory,
        relationship: customer.relationship,
        analytics: customer.analytics,
        dgdaRegistrationNumber: customer.licensing.dgdaLicenseNumber,
        dgdaLicenseExpiry: customer.licensing.licenseExpiry.dgdaLicense,
        createdBy: customer.auditInfo.createdBy,
        updatedBy: customer.auditInfo.updatedBy,
        version: customer.auditInfo.version
      }
    });
    
    return this.mapToCustomer(result);
  }

  async findCustomersByStatus(status: CustomerStatus): Promise<PharmaceuticalCustomer[]> {
    const results = await this.prisma.pharmaceuticalCustomer.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' }
    });
    
    return results.map(this.mapToCustomer);
  }

  async updateCustomerWithAudit(
    id: string, 
    updates: Partial<PharmaceuticalCustomer>,
    userId: string
  ): Promise<PharmaceuticalCustomer> {
    const result = await this.prisma.pharmaceuticalCustomer.update({
      where: { id },
      data: {
        ...updates,
        updatedBy: userId,
        version: { increment: 1 }
      }
    });
    
    return this.mapToCustomer(result);
  }

  private mapToCustomer(data: any): PharmaceuticalCustomer {
    return {
      id: data.id,
      companyId: data.companyId,
      customerId: data.customerId,
      legalName: data.legalName,
      tradeName: data.tradeName,
      customerTier: data.customerTier,
      status: data.status,
      businessCategory: data.businessCategory,
      marketSegment: data.marketSegment,
      addresses: data.addresses,
      primaryAddressId: data.primaryAddressId,
      contacts: data.contacts,
      primaryContactId: data.primaryContactId,
      financial: data.financial,
      licensing: data.licensing,
      hierarchy: data.hierarchy,
      territory: data.territory,
      relationship: data.relationship,
      analytics: data.analytics,
      auditInfo: {
        createdBy: data.createdBy,
        createdAt: data.createdAt,
        updatedBy: data.updatedBy,
        updatedAt: data.updatedAt,
        version: data.version
      }
    };
  }
  */
}

// ==========================================
// RAW SQL TEMPLATES
// ==========================================

/**
 * Raw SQL Templates for PostgreSQL
 * 
 * Use these when you need direct SQL access or for performance-critical operations
 */

export const SQL_TEMPLATES = {
  // Customer table creation
  CREATE_CUSTOMERS_TABLE: `
    CREATE TABLE pharmaceutical_customers (
      id VARCHAR(50) PRIMARY KEY,
      company_id VARCHAR(100) NOT NULL,
      customer_id VARCHAR(100) NOT NULL,
      legal_name VARCHAR(255) NOT NULL,
      trade_name VARCHAR(255),
      customer_tier VARCHAR(50) NOT NULL,
      status VARCHAR(50) NOT NULL,
      business_category VARCHAR(100) NOT NULL,
      market_segment VARCHAR(100) NOT NULL,
      
      -- JSON columns for complex data
      addresses JSONB NOT NULL,
      primary_address_id VARCHAR(50) NOT NULL,
      contacts JSONB NOT NULL,
      primary_contact_id VARCHAR(50) NOT NULL,
      financial JSONB NOT NULL,
      licensing JSONB NOT NULL,
      hierarchy JSONB NOT NULL,
      territory JSONB NOT NULL,
      relationship JSONB NOT NULL,
      analytics JSONB NOT NULL,
      
      -- DGDA compliance
      dgda_registration_number VARCHAR(100) UNIQUE,
      dgda_license_expiry DATE,
      
      -- Audit fields
      created_by VARCHAR(100) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_by VARCHAR(100) NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      version INTEGER DEFAULT 1,
      
      -- Constraints
      CONSTRAINT chk_customer_tier CHECK (customer_tier IN (
        'PHARMACEUTICAL_COMPANY', 'NATIONAL_DISTRIBUTOR', 'REGIONAL_DISTRIBUTOR',
        'PHARMACY_CHAIN', 'INDEPENDENT_PHARMACY', 'MEDICAL_STORE',
        'HOSPITAL', 'CLINIC', 'DIAGNOSTIC_CENTER', 'HEALTHCARE_CENTER'
      )),
      CONSTRAINT chk_customer_status CHECK (status IN (
        'ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_APPROVAL', 
        'REJECTED', 'UNDER_REVIEW', 'BLACKLISTED'
      ))
    );
    
    -- Indexes
    CREATE INDEX idx_customers_tier_status ON pharmaceutical_customers(customer_tier, status);
    CREATE INDEX idx_customers_dgda_reg ON pharmaceutical_customers(dgda_registration_number);
    CREATE INDEX idx_customers_created_at ON pharmaceutical_customers(created_at);
    
    -- Triggers for audit trail
    CREATE OR REPLACE FUNCTION update_customer_audit()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      NEW.version = OLD.version + 1;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    
    CREATE TRIGGER trigger_customer_audit
      BEFORE UPDATE ON pharmaceutical_customers
      FOR EACH ROW
      EXECUTE FUNCTION update_customer_audit();
  `,

  // Insert customer with proper audit trail
  INSERT_CUSTOMER: `
    INSERT INTO pharmaceutical_customers (
      id, company_id, customer_id, legal_name, trade_name,
      customer_tier, status, business_category, market_segment,
      addresses, primary_address_id, contacts, primary_contact_id,
      financial, licensing, hierarchy, territory, relationship, analytics,
      dgda_registration_number, dgda_license_expiry,
      created_by, updated_by
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
      $14, $15, $16, $17, $18, $19, $20, $21, $22, $22
    )
    RETURNING *;
  `,

  // Find customers with DGDA compliance issues
  FIND_COMPLIANCE_ISSUES: `
    SELECT 
      id,
      legal_name,
      dgda_registration_number,
      dgda_license_expiry,
      (licensing->>'lastComplianceCheck')::timestamp as last_check,
      CASE 
        WHEN dgda_license_expiry < NOW() + INTERVAL '30 days' THEN 'EXPIRING_SOON'
        WHEN dgda_license_expiry < NOW() THEN 'EXPIRED'
        WHEN (licensing->>'lastComplianceCheck')::timestamp < NOW() - INTERVAL '90 days' THEN 'REVIEW_NEEDED'
        ELSE 'COMPLIANT'
      END as compliance_status
    FROM pharmaceutical_customers
    WHERE 
      dgda_registration_number IS NOT NULL
      AND (
        dgda_license_expiry < NOW() + INTERVAL '30 days'
        OR (licensing->>'lastComplianceCheck')::timestamp < NOW() - INTERVAL '90 days'
      )
    ORDER BY dgda_license_expiry ASC;
  `,

  // Update customer with audit trail
  UPDATE_CUSTOMER: `
    UPDATE pharmaceutical_customers
    SET 
      legal_name = COALESCE($2, legal_name),
      trade_name = COALESCE($3, trade_name),
      status = COALESCE($4, status),
      financial = COALESCE($5, financial),
      licensing = COALESCE($6, licensing),
      updated_by = $7
    WHERE id = $1
    RETURNING *;
  `,

  // Customer analytics query
  CUSTOMER_ANALYTICS: `
    SELECT 
      customer_tier,
      status,
      COUNT(*) as customer_count,
      AVG((financial->>'creditLimit')::numeric) as avg_credit_limit,
      AVG((analytics->>'totalPurchaseValue')::numeric) as avg_purchase_value,
      COUNT(CASE WHEN dgda_license_expiry < NOW() + INTERVAL '30 days' THEN 1 END) as expiring_licenses
    FROM pharmaceutical_customers
    GROUP BY customer_tier, status
    ORDER BY customer_tier, status;
  `,

  // Document table creation
  CREATE_DOCUMENTS_TABLE: `
    CREATE TABLE pharmaceutical_documents (
      id VARCHAR(50) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      document_type VARCHAR(100) NOT NULL,
      status VARCHAR(50) NOT NULL,
      content TEXT,
      
      -- JSON columns for complex data
      metadata JSONB NOT NULL DEFAULT '{}',
      storage JSONB NOT NULL DEFAULT '{}',
      access JSONB NOT NULL DEFAULT '{}',
      workflow JSONB NOT NULL DEFAULT '{}',
      validation JSONB NOT NULL DEFAULT '{}',
      related_documents JSONB NOT NULL DEFAULT '[]',
      approvals JSONB NOT NULL DEFAULT '[]',
      revisions JSONB NOT NULL DEFAULT '[]',
      
      -- Audit fields
      created_by VARCHAR(100) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_by VARCHAR(100) NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      version INTEGER DEFAULT 1,
      
      -- Constraints
      CONSTRAINT chk_document_type CHECK (document_type IN (
        'DGDA_SUBMISSION', 'DRUG_REGISTRATION', 'MANUFACTURING_LICENSE',
        'IMPORT_PERMIT', 'EXPORT_PERMIT', 'CLINICAL_TRIAL_APPROVAL',
        'CERTIFICATE_OF_ANALYSIS', 'BATCH_RECORD', 'CONTRACT', 'INVOICE'
      )),
      CONSTRAINT chk_document_status CHECK (status IN (
        'DRAFT', 'UNDER_REVIEW', 'APPROVED', 'PUBLISHED', 'ACTIVE',
        'ARCHIVED', 'SUPERSEDED', 'OBSOLETE', 'REJECTED', 'EXPIRED', 'WITHDRAWN'
      ))
    );
    
    -- Indexes
    CREATE INDEX idx_documents_type_status ON pharmaceutical_documents(document_type, status);
    CREATE INDEX idx_documents_created_at ON pharmaceutical_documents(created_at);
    CREATE INDEX idx_documents_metadata ON pharmaceutical_documents USING GIN(metadata);
  `
};

/**
 * Raw SQL Service Class
 */
export class RawSQLService {
  /*
  constructor(private pool: Pool) {} // pg.Pool from 'pg' package
  
  async createCustomer(customer: PharmaceuticalCustomer): Promise<PharmaceuticalCustomer> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(SQL_TEMPLATES.INSERT_CUSTOMER, [
        customer.id,
        customer.companyId,
        customer.customerId,
        customer.legalName,
        customer.tradeName,
        customer.customerTier,
        customer.status,
        customer.businessCategory,
        customer.marketSegment,
        JSON.stringify(customer.addresses),
        customer.primaryAddressId,
        JSON.stringify(customer.contacts),
        customer.primaryContactId,
        JSON.stringify(customer.financial),
        JSON.stringify(customer.licensing),
        JSON.stringify(customer.hierarchy),
        JSON.stringify(customer.territory),
        JSON.stringify(customer.relationship),
        JSON.stringify(customer.analytics),
        customer.licensing.dgdaLicenseNumber,
        customer.licensing.licenseExpiry.dgdaLicense,
        customer.auditInfo.createdBy
      ]);
      
      return this.mapRowToCustomer(result.rows[0]);
    } finally {
      client.release();
    }
  }
  
  async findComplianceIssues(): Promise<any[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(SQL_TEMPLATES.FIND_COMPLIANCE_ISSUES);
      return result.rows;
    } finally {
      client.release();
    }
  }
  
  async getCustomerAnalytics(): Promise<any[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(SQL_TEMPLATES.CUSTOMER_ANALYTICS);
      return result.rows;
    } finally {
      client.release();
    }
  }
  
  private mapRowToCustomer(row: any): PharmaceuticalCustomer {
    return {
      id: row.id,
      companyId: row.company_id,
      customerId: row.customer_id,
      legalName: row.legal_name,
      tradeName: row.trade_name,
      customerTier: row.customer_tier,
      status: row.status,
      businessCategory: row.business_category,
      marketSegment: row.market_segment,
      addresses: row.addresses,
      primaryAddressId: row.primary_address_id,
      contacts: row.contacts,
      primaryContactId: row.primary_contact_id,
      financial: row.financial,
      licensing: row.licensing,
      hierarchy: row.hierarchy,
      territory: row.territory,
      relationship: row.relationship,
      analytics: row.analytics,
      auditInfo: {
        createdBy: row.created_by,
        createdAt: row.created_at,
        updatedBy: row.updated_by,
        updatedAt: row.updated_at,
        version: row.version
      }
    };
  }
  */
}

// ==========================================
// PERFORMANCE OPTIMIZATION TEMPLATES
// ==========================================

/**
 * Database optimization patterns for pharmaceutical models
 */
export const OPTIMIZATION_PATTERNS = {
  // Indexes for common query patterns
  PERFORMANCE_INDEXES: `
    -- Customer search indexes
    CREATE INDEX CONCURRENTLY idx_customers_search 
    ON pharmaceutical_customers USING GIN(
      to_tsvector('english', legal_name || ' ' || COALESCE(trade_name, ''))
    );
    
    -- DGDA compliance tracking indexes
    CREATE INDEX CONCURRENTLY idx_dgda_compliance_expiry 
    ON pharmaceutical_customers(dgda_license_expiry) 
    WHERE dgda_license_expiry IS NOT NULL;
    
    -- Document workflow indexes
    CREATE INDEX CONCURRENTLY idx_documents_workflow 
    ON pharmaceutical_documents USING GIN((workflow->'assignedTo'));
    
    -- Submission timeline indexes
    CREATE INDEX CONCURRENTLY idx_submissions_timeline 
    ON dgda_submissions(expected_completion_date, status);
  `,

  // Partitioning for large datasets
  PARTITIONING_STRATEGY: `
    -- Partition documents by year for better performance
    CREATE TABLE pharmaceutical_documents_partitioned (
      LIKE pharmaceutical_documents INCLUDING ALL
    ) PARTITION BY RANGE (created_at);
    
    -- Create yearly partitions
    CREATE TABLE pharmaceutical_documents_2024 
    PARTITION OF pharmaceutical_documents_partitioned
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
    
    CREATE TABLE pharmaceutical_documents_2025 
    PARTITION OF pharmaceutical_documents_partitioned
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');
  `,

  // Materialized views for analytics
  ANALYTICS_VIEWS: `
    -- Customer analytics materialized view
    CREATE MATERIALIZED VIEW customer_analytics_summary AS
    SELECT 
      customer_tier,
      status,
      COUNT(*) as total_customers,
      AVG((financial->>'creditLimit')::numeric) as avg_credit_limit,
      SUM((analytics->>'totalPurchaseValue')::numeric) as total_revenue,
      COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_customers,
      COUNT(CASE WHEN dgda_license_expiry < NOW() + INTERVAL '30 days' THEN 1 END) as expiring_licenses,
      EXTRACT(year FROM NOW()) as analysis_year,
      NOW() as last_updated
    FROM pharmaceutical_customers
    GROUP BY customer_tier, status;
    
    -- Refresh function
    CREATE OR REPLACE FUNCTION refresh_customer_analytics()
    RETURNS void AS $$
    BEGIN
      REFRESH MATERIALIZED VIEW CONCURRENTLY customer_analytics_summary;
    END;
    $$ LANGUAGE plpgsql;
    
    -- Schedule refresh (requires pg_cron extension)
    -- SELECT cron.schedule('refresh-analytics', '0 2 * * *', 'SELECT refresh_customer_analytics();');
  `
};

// ==========================================
// MIGRATION TEMPLATES
// ==========================================

/**
 * Database migration patterns for schema evolution
 */
export const MIGRATION_TEMPLATES = {
  ADD_COLUMN_WITH_DEFAULT: `
    -- Safe column addition with default value
    ALTER TABLE pharmaceutical_customers 
    ADD COLUMN IF NOT EXISTS new_field VARCHAR(100) DEFAULT 'default_value';
    
    -- Update audit info
    UPDATE pharmaceutical_customers 
    SET 
      updated_at = NOW(),
      version = version + 1
    WHERE new_field = 'default_value';
  `,

  MODIFY_ENUM_VALUES: `
    -- Safe enum modification (PostgreSQL)
    ALTER TYPE customer_tier ADD VALUE IF NOT EXISTS 'NEW_TIER_VALUE';
    
    -- For removing values, create new type and migrate
    CREATE TYPE customer_tier_new AS ENUM (
      'PHARMACEUTICAL_COMPANY',
      'NATIONAL_DISTRIBUTOR',
      'REGIONAL_DISTRIBUTOR',
      'HOSPITAL',
      'CLINIC'
      -- Removed deprecated values
    );
    
    -- Migrate data (in transaction)
    BEGIN;
    ALTER TABLE pharmaceutical_customers 
    ALTER COLUMN customer_tier TYPE customer_tier_new 
    USING customer_tier::text::customer_tier_new;
    
    DROP TYPE customer_tier;
    ALTER TYPE customer_tier_new RENAME TO customer_tier;
    COMMIT;
  `,

  ADD_JSONB_FIELD: `
    -- Add new JSONB field to existing table
    ALTER TABLE pharmaceutical_customers 
    ADD COLUMN IF NOT EXISTS extended_metadata JSONB DEFAULT '{}';
    
    -- Create GIN index for new JSONB field
    CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customers_extended_metadata 
    ON pharmaceutical_customers USING GIN(extended_metadata);
  `
};

/**
 * Usage Instructions:
 * 
 * 1. TypeORM Setup:
 *    npm install typeorm pg @types/pg reflect-metadata
 *    Use the TypeORM entity templates above
 * 
 * 2. Prisma Setup:
 *    npm install prisma @prisma/client
 *    Add the schema template to schema.prisma
 *    Run: npx prisma generate && npx prisma db push
 * 
 * 3. Raw SQL Setup:
 *    npm install pg @types/pg
 *    Execute the CREATE TABLE statements
 *    Use the SQL service templates
 * 
 * 4. Performance Optimization:
 *    Execute the index creation statements
 *    Consider partitioning for large datasets
 *    Set up materialized views for analytics
 * 
 * 5. Migrations:
 *    Use the migration templates for safe schema evolution
 *    Always test migrations in staging environment first
 *    Backup data before running migrations
 */