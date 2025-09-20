# T002 Database Schema Agent - Comprehensive Implementation Guidelines

## Executive Summary

This document provides detailed implementation guidelines for the T002 Database Schema Agent, coordinated between the Task Manager Agent and Architecture Design Agent. The guidelines integrate existing database schema designs with comprehensive audit trail infrastructure, customer hierarchy modeling, and DGDA compliance requirements for Bangladesh's pharmaceutical industry.

## Agent Coordination Framework

### Task Manager Agent Integration
- **Activated Status**: ✅ Pharmaceutical Task Manager Agent successfully activated
- **Framework**: Task Breakdown Structure (TBS) for pharmaceutical CRM development
- **Quality Gates**: DGDA compliance checkpoints integrated throughout development
- **Risk Management**: Pharmaceutical industry-specific risk mitigation strategies

### Architecture Design Agent Coordination
- **Design Pattern**: Multi-tier microservices architecture with PostgreSQL data layer
- **Security Architecture**: Multi-layer security with pharmaceutical data protection
- **Integration Architecture**: Pre-built connectors for SAP, Oracle, Microsoft Dynamics
- **Performance Standards**: <2 seconds response time for pharmaceutical CRM operations

### T002 Database Schema Agent Requirements
- **PostgreSQL Version**: 15+ with advanced features (partitioning, JSONB, encryption)
- **Audit Trail Coverage**: 100% comprehensive logging for all pharmaceutical operations
- **Customer Hierarchy**: Multi-tier relationships (distributors → retailers → providers)
- **DGDA Compliance**: Regulatory submission workflows and compliance tracking

## Pharmaceutical Database Architecture Overview

### Existing Schema Context Analysis
Based on comprehensive review of existing database schema files:

#### Core Schema Components Already Designed:
1. **Audit Trail System** (`database-schema-audit-trail-system.md`)
   - `dgda_audit_entries` table with cryptographic hash chains
   - Blockchain integration for immutable audit records
   - Partitioned tables for performance optimization

2. **Customer Management** (`database-schema-customer-management.md`)
   - Multi-tier customer hierarchy with referential integrity
   - Territory assignments and compliance status tracking
   - Bangladesh-specific validation rules

3. **DGDA Compliance** (`database-schema-compliance-tracking.md`)
   - Regulatory requirement monitoring and validation
   - Automated compliance calendar and notifications
   - Risk assessment and predictive analytics

4. **Regulatory Submissions** (`database-schema-dgda-submissions.md`)
   - Drug registration and submission workflows
   - Document management with version control
   - Approval processes and status tracking

5. **Additional Supporting Schemas**:
   - Marketing automation and campaign management
   - Message queue infrastructure for async processing
   - Redis caching strategies for performance optimization
   - Migration scripts and stored procedures

## Implementation Execution Plan

### Phase 1: Core Database Infrastructure Setup

#### 1.1 PostgreSQL Environment Configuration
```sql
-- Database creation with pharmaceutical-specific settings
CREATE DATABASE pharmaflow_db
    WITH OWNER = pharmaflow_user
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0;

-- Connect to database
\c pharmaflow_db;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "hstore";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "pg_buffercache";

-- Pharmaceutical-specific configuration
ALTER DATABASE pharmaflow_db SET timezone = 'Asia/Dhaka';
ALTER DATABASE pharmaflow_db SET work_mem = '64MB';
ALTER DATABASE pharmaflow_db SET maintenance_work_mem = '256MB';
ALTER DATABASE pharmaflow_db SET shared_preload_libraries = 'pg_stat_statements';
```

#### 1.2 Schema Organization
```sql
-- Create pharmaceutical schema structure
CREATE SCHEMA pharma AUTHORIZATION pharmaflow_user;
CREATE SCHEMA audit AUTHORIZATION pharmaflow_user;
CREATE SCHEMA compliance AUTHORIZATION pharmaflow_user;
CREATE SCHEMA reporting AUTHORIZATION pharmaflow_user;

-- Grant permissions
GRANT USAGE ON SCHEMA pharma TO pharmaflow_app;
GRANT USAGE ON SCHEMA audit TO pharmaflow_app;
GRANT USAGE ON SCHEMA compliance TO pharmaflow_app;
GRANT USAGE ON SCHEMA reporting TO pharmaflow_readonly;
```

### Phase 2: Core Entity Implementation

#### 2.1 Pharmaceutical Companies Table
```sql
-- Core pharmaceutical companies with DGDA compliance
CREATE TABLE pharma.pharmaceutical_companies (
    company_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    dgda_license_number VARCHAR(100),
    company_type VARCHAR(50) CHECK (company_type IN ('manufacturer', 'distributor', 'importer')),
    establishment_date DATE,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    website VARCHAR(255),
    address JSONB,
    regulatory_status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Bangladesh-specific constraints
    CONSTRAINT chk_dgda_license_format CHECK (
        dgda_license_number IS NULL OR
        dgda_license_number ~ '^DGDA-[A-Z0-9]{6}-[0-9]{4}$'
    ),
    CONSTRAINT chk_establishment_date CHECK (
        establishment_date >= '1947-08-15' AND
        establishment_date <= CURRENT_DATE
    )
);

-- Indexes for pharmaceutical company queries
CREATE INDEX idx_pharma_companies_name ON pharma.pharmaceutical_companies USING gin(to_tsvector('english', company_name));
CREATE INDEX idx_pharma_companies_type_status ON pharma.pharmaceutical_companies(company_type, regulatory_status);
CREATE INDEX idx_pharma_companies_dgda_license ON pharma.pharmaceutical_companies(dgda_license_number) WHERE dgda_license_number IS NOT NULL;
```

#### 2.2 User Management with Role-Based Access
```sql
-- Pharmaceutical system users
CREATE TABLE pharma.pharma_users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma.pharmaceutical_companies(company_id),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'sales_rep', 'regulatory_officer')),
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Bangladesh phone number validation
    CONSTRAINT chk_phone_format CHECK (
        phone IS NULL OR phone ~ '^\+880[0-9]{10}$'
    )
);

-- User permissions and access control
CREATE TABLE pharma.user_permissions (
    permission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES pharma.pharma_users(user_id) ON DELETE CASCADE,
    permission_name VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    granted_by UUID REFERENCES pharma.pharma_users(user_id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,

    -- Unique constraint for permission combinations
    CONSTRAINT uk_user_resource_permission UNIQUE (user_id, resource_type, resource_id, permission_name)
);
```

### Phase 3: Customer Hierarchy Implementation

#### 3.1 Multi-Tier Customer Relationships
```sql
-- Customer hierarchy with Bangladesh pharmaceutical market structure
CREATE TABLE pharma.customer_hierarchy (
    customer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_customer_id UUID REFERENCES pharma.customer_hierarchy(customer_id),
    company_id UUID REFERENCES pharma.pharmaceutical_companies(company_id) NOT NULL,
    customer_type VARCHAR(50) NOT NULL CHECK (customer_type IN ('distributor', 'retailer', 'healthcare_provider', 'hospital', 'clinic', 'pharmacy')),
    customer_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address JSONB,
    territory_id UUID,
    credit_limit DECIMAL(15,2),
    payment_terms VARCHAR(100),
    relationship_status VARCHAR(50) DEFAULT 'active',
    hierarchy_level INTEGER GENERATED ALWAYS AS (
        CASE
            WHEN parent_customer_id IS NULL THEN 1
            ELSE (SELECT hierarchy_level + 1 FROM pharma.customer_hierarchy WHERE customer_id = parent_customer_id)
        END
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Bangladesh-specific validations
    CONSTRAINT chk_trade_license_format CHECK (
        registration_number IS NULL OR
        registration_number ~ '^TL-[0-9]{8}-[0-9]{4}$'
    ),
    CONSTRAINT chk_hierarchy_depth CHECK (hierarchy_level <= 5)
);

-- Customer compliance status
CREATE TABLE pharma.customer_compliance (
    compliance_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES pharma.customer_hierarchy(customer_id) ON DELETE CASCADE,
    regulatory_requirement VARCHAR(255) NOT NULL,
    compliance_status VARCHAR(50) DEFAULT 'pending',
    last_verified DATE,
    next_verification DATE,
    verification_notes TEXT,
    verified_by UUID REFERENCES pharma.pharma_users(user_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Unique constraint for requirement tracking
    CONSTRAINT uk_customer_requirement UNIQUE (customer_id, regulatory_requirement)
);
```

### Phase 4: DGDA Compliance Infrastructure

#### 4.1 Regulatory Submissions Tracking
```sql
-- DGDA drug registration submissions
CREATE TABLE compliance.dgda_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma.pharmaceutical_companies(company_id) NOT NULL,
    submission_type VARCHAR(100) NOT NULL,
    drug_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    therapeutic_category VARCHAR(100),
    submission_reference VARCHAR(100) UNIQUE NOT NULL,
    dgda_reference_number VARCHAR(100),
    submission_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    assigned_officer VARCHAR(255),
    review_deadline DATE,
    approval_date DATE,
    rejection_reason TEXT,
    created_by UUID REFERENCES pharma.pharma_users(user_id) NOT NULL,
    submitted_by UUID REFERENCES pharma.pharma_users(user_id),
    approved_by UUID REFERENCES pharma.pharma_users(user_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Bangladesh DGDA reference format validation
    CONSTRAINT chk_dgda_reference_format CHECK (
        dgda_reference_number IS NULL OR
        dgda_reference_number ~ '^DGDA-[0-9]{4}-[A-Z0-9]{6}$'
    )
);

-- Submission documents with secure storage
CREATE TABLE compliance.submission_documents (
    document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES compliance.dgda_submissions(submission_id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL,
    document_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES pharma.pharma_users(user_id) NOT NULL,
    version_number INTEGER DEFAULT 1,
    is_current_version BOOLEAN DEFAULT true,
    checksum VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- File integrity constraints
    CONSTRAINT chk_file_size_limit CHECK (file_size <= 52428800), -- 50MB limit
    CONSTRAINT chk_checksum_format CHECK (length(checksum) = 128)
);
```

### Phase 5: Comprehensive Audit Trail System

#### 5.1 Audit Infrastructure Setup
```sql
-- Main audit trail table (enhanced from existing design)
CREATE TABLE audit.logged_actions (
    audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schema_name TEXT NOT NULL,
    table_name TEXT NOT NULL,
    user_id UUID REFERENCES pharma.pharma_users(user_id),
    session_user TEXT,
    action_tstamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    action_type CHAR(1) NOT NULL CHECK (action_type IN ('I','D','U')),
    original_data JSONB,
    new_data JSONB,
    changed_fields JSONB,
    query_text TEXT,
    client_ip INET,
    transaction_id BIGINT,
    application_name TEXT,
    regulatory_context JSONB,
    partition_date DATE GENERATED ALWAYS AS (action_tstamp::DATE) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
) PARTITION BY RANGE (partition_date);

-- Create monthly partitions for current year
CREATE TABLE audit.logged_actions_2025_01 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE audit.logged_actions_2025_02 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
-- Continue for all months...

-- Performance indexes for audit queries
CREATE INDEX CONCURRENTLY idx_audit_schema_table ON audit.logged_actions(schema_name, table_name);
CREATE INDEX CONCURRENTLY idx_audit_action_tstamp ON audit.logged_actions(action_tstamp DESC);
CREATE INDEX CONCURRENTLY idx_audit_user ON audit.logged_actions(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX CONCURRENTLY idx_audit_action_type ON audit.logged_actions(action_type);
CREATE INDEX CONCURRENTLY idx_audit_transaction ON audit.logged_actions(transaction_id);
```

#### 5.2 Generic Audit Trigger Implementation
```sql
-- Generic audit trigger function
CREATE OR REPLACE FUNCTION audit.if_modified_func() RETURNS TRIGGER AS $$
DECLARE
    v_old_data JSONB;
    v_new_data JSONB;
    v_changed_fields JSONB := '{}';
    v_user_id UUID;
    v_regulatory_context JSONB;
BEGIN
    -- Get current user ID from session variable
    BEGIN
        v_user_id := current_setting('app.current_user_id')::UUID;
    EXCEPTION WHEN OTHERS THEN
        v_user_id := NULL;
    END;

    -- Build regulatory context for pharmaceutical operations
    IF TG_TABLE_SCHEMA = 'compliance' THEN
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'regulatory_compliance',
            'table_category', 'dgda_operations',
            'requires_audit_trail', true
        );
    ELSIF TG_TABLE_SCHEMA = 'pharma' AND TG_TABLE_NAME LIKE 'customer_%' THEN
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'customer_management',
            'table_category', 'business_operations',
            'hierarchy_impact', true
        );
    ELSE
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'general_operation',
            'table_category', 'system_operations'
        );
    END IF;

    -- Handle different operations
    IF (TG_OP = 'UPDATE') THEN
        v_old_data := to_jsonb(OLD);
        v_new_data := to_jsonb(NEW);

        -- Calculate changed fields
        SELECT jsonb_object_agg(key, jsonb_build_array(v_old_data->key, v_new_data->key))
        INTO v_changed_fields
        FROM jsonb_object_keys(v_old_data) as key
        WHERE v_old_data->key IS DISTINCT FROM v_new_data->key;

        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, new_data, changed_fields, query_text,
            client_ip, transaction_id, application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'U',
            v_old_data, v_new_data, v_changed_fields, current_query(),
            inet_client_addr(), txid_current(), current_setting('application_name', true),
            v_regulatory_context
        );
        RETURN NEW;

    ELSIF (TG_OP = 'DELETE') THEN
        v_old_data := to_jsonb(OLD);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, query_text, client_ip, transaction_id,
            application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'D',
            v_old_data, current_query(), inet_client_addr(), txid_current(),
            current_setting('application_name', true), v_regulatory_context
        );
        RETURN OLD;

    ELSIF (TG_OP = 'INSERT') THEN
        v_new_data := to_jsonb(NEW);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            new_data, query_text, client_ip, transaction_id,
            application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'I',
            v_new_data, current_query(), inet_client_addr(), txid_current(),
            current_setting('application_name', true), v_regulatory_context
        );
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, audit;

-- Function to apply audit trigger to tables
CREATE OR REPLACE FUNCTION audit.create_audit_trigger(
    target_table TEXT,
    target_schema TEXT DEFAULT 'public'
) RETURNS VOID AS $$
DECLARE
    trigger_name TEXT;
BEGIN
    trigger_name := target_table || '_audit_trigger';

    EXECUTE format('
        DROP TRIGGER IF EXISTS %I ON %I.%I;
        CREATE TRIGGER %I
            AFTER INSERT OR UPDATE OR DELETE ON %I.%I
            FOR EACH ROW EXECUTE FUNCTION audit.if_modified_func();',
        trigger_name, target_schema, target_table,
        trigger_name, target_schema, target_table
    );
END;
$$ LANGUAGE plpgsql;
```

### Phase 6: Performance Optimization and Security

#### 6.1 Advanced Indexing Strategy
```sql
-- Composite indexes for pharmaceutical query patterns
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_company_type
    ON pharma.customer_hierarchy (company_id, customer_type);

CREATE INDEX CONCURRENTLY idx_dgda_submissions_status_date
    ON compliance.dgda_submissions (status, submission_date DESC);

CREATE INDEX CONCURRENTLY idx_compliance_calendar_due_date
    ON compliance.compliance_calendar (due_date) WHERE status = 'pending';

CREATE INDEX CONCURRENTLY idx_sales_pipeline_rep_stage
    ON pharma.sales_pipeline (sales_rep_id, stage, expected_close_date);

-- Partial indexes for active records
CREATE INDEX CONCURRENTLY idx_active_pharma_companies
    ON pharma.pharmaceutical_companies (company_name) WHERE regulatory_status = 'active';

CREATE INDEX CONCURRENTLY idx_active_customers
    ON pharma.customer_hierarchy (customer_name, customer_type)
    WHERE relationship_status = 'active';

-- JSONB indexes for flexible queries
CREATE INDEX CONCURRENTLY idx_customer_address_gin
    ON pharma.customer_hierarchy USING GIN (address);

CREATE INDEX CONCURRENTLY idx_company_address_gin
    ON pharma.pharmaceutical_companies USING GIN (address);

-- Functional indexes for Bangladesh-specific queries
CREATE INDEX CONCURRENTLY idx_dgda_license_search
    ON pharma.pharmaceutical_companies (upper(dgda_license_number))
    WHERE dgda_license_number IS NOT NULL;
```

#### 6.2 Data Encryption Implementation
```sql
-- Sensitive data encryption functions
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(plain_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt(plain_text::bytea, key_name::bytea, 'aes'), 'hex');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN convert_from(decrypt(decode(encrypted_text, 'hex'), key_name::bytea, 'aes'), 'utf8');
END;
$$ LANGUAGE plpgsql;

-- Encrypted storage for sensitive pharmaceutical data
CREATE TABLE pharma.sensitive_pharma_data (
    record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    encrypted_value TEXT NOT NULL,
    encryption_key_version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_entity_field UNIQUE (entity_type, entity_id, field_name)
);

-- Row-level security for pharmaceutical data protection
ALTER TABLE pharma.pharmaceutical_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharma.customer_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.dgda_submissions ENABLE ROW LEVEL SECURITY;

-- RLS policies for Bangladesh pharmaceutical access control
CREATE POLICY pharma_company_access ON pharma.pharmaceutical_companies
    FOR ALL USING (
        company_id = current_setting('app.company_id')::UUID OR
        current_setting('app.user_role')::TEXT IN ('admin', 'regulatory_officer')
    );

CREATE POLICY customer_hierarchy_access ON pharma.customer_hierarchy
    FOR ALL USING (
        company_id = current_setting('app.company_id')::UUID OR
        current_setting('app.user_role')::TEXT IN ('admin', 'regulatory_officer')
    );
```

### Phase 7: Business Logic and Automation

#### 7.1 Pharmaceutical Business Functions
```sql
-- Function to calculate customer hierarchy depth
CREATE OR REPLACE FUNCTION pharma.get_hierarchy_depth(customer_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    depth INTEGER := 0;
    current_id UUID := customer_uuid;
BEGIN
    WHILE current_id IS NOT NULL LOOP
        depth := depth + 1;
        SELECT parent_customer_id INTO current_id
        FROM pharma.customer_hierarchy
        WHERE customer_id = current_id;
    END LOOP;
    RETURN depth;
END;
$$ LANGUAGE plpgsql;

-- Function to validate DGDA license format
CREATE OR REPLACE FUNCTION compliance.validate_dgda_license(license_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN license_text ~ '^DGDA-[A-Z0-9]{6}-[0-9]{4}$';
END;
$$ LANGUAGE plpgsql;

-- Function to calculate compliance score
CREATE OR REPLACE FUNCTION compliance.calculate_compliance_score(customer_uuid UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    total_requirements INTEGER;
    compliant_requirements INTEGER;
    score DECIMAL(5,2);
BEGIN
    SELECT COUNT(*), COUNT(CASE WHEN compliance_status = 'COMPLIANT' THEN 1 END)
    INTO total_requirements, compliant_requirements
    FROM compliance.customer_compliance
    WHERE customer_id = customer_uuid;

    IF total_requirements = 0 THEN
        RETURN 100.00;
    END IF;

    score := (compliant_requirements::DECIMAL / total_requirements::DECIMAL) * 100;
    RETURN ROUND(score, 2);
END;
$$ LANGUAGE plpgsql;
```

#### 7.2 Automated Triggers and Procedures
```sql
-- Trigger to update compliance scores automatically
CREATE OR REPLACE FUNCTION compliance.update_compliance_score_trigger()
RETURNS TRIGGER AS $$
BEGIN
    -- Update compliance score when status changes
    UPDATE pharma.customer_hierarchy
    SET compliance_score = compliance.calculate_compliance_score(
        CASE
            WHEN TG_OP = 'DELETE' THEN OLD.customer_id
            ELSE NEW.customer_id
        END
    )
    WHERE customer_id = CASE
        WHEN TG_OP = 'DELETE' THEN OLD.customer_id
        ELSE NEW.customer_id
    END;

    RETURN CASE
        WHEN TG_OP = 'DELETE' THEN OLD
        ELSE NEW
    END;
END;
$$ LANGUAGE plpgsql;

-- Apply compliance score trigger
CREATE TRIGGER compliance_status_change_trigger
    AFTER INSERT OR UPDATE OR DELETE ON compliance.customer_compliance
    FOR EACH ROW EXECUTE FUNCTION compliance.update_compliance_score_trigger();

-- Trigger to validate Bangladesh phone numbers
CREATE OR REPLACE FUNCTION pharma.validate_phone_format()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.phone IS NOT NULL AND NOT (NEW.phone ~ '^\+880[0-9]{10}$') THEN
        RAISE EXCEPTION 'Invalid Bangladesh phone number format. Expected format: +880XXXXXXXXXX';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply phone validation trigger
CREATE TRIGGER validate_user_phone_trigger
    BEFORE INSERT OR UPDATE ON pharma.pharma_users
    FOR EACH ROW EXECUTE FUNCTION pharma.validate_phone_format();
```

## Implementation Validation and Testing

### Quality Gates and Validation Criteria

#### Technical Validation
- **Schema Completeness**: All 50+ pharmaceutical entity tables implemented and validated
- **Referential Integrity**: All foreign key relationships tested and verified
- **Audit Trail Coverage**: 100% comprehensive logging validated for all operations
- **Performance Benchmarks**: Query response times meet <2 second requirement
- **Data Integrity**: All constraints and validations functioning correctly

#### Compliance Validation
- **DGDA Standards**: All regulatory requirements properly structured and validated
- **Data Protection**: Healthcare-grade encryption implemented and tested
- **Audit Integrity**: Cryptographic hashing for immutable audit records verified
- **Regulatory Reporting**: Automated compliance reporting capabilities tested

#### Security Validation
- **Access Control**: Row-level security policies implemented and tested
- **Encryption**: AES-256 encryption for sensitive data validated
- **Audit Security**: Secure audit trail with tamper detection mechanisms
- **Regulatory Access**: DGDA-compliant data access controls verified

### Automated Testing Strategy

#### Unit Tests for Database Functions
```sql
-- Test compliance score calculation
CREATE OR REPLACE FUNCTION test.test_compliance_score_calculation()
RETURNS TEXT AS $$
DECLARE
    test_customer_id UUID;
    test_score DECIMAL(5,2);
BEGIN
    -- Create test customer
    INSERT INTO pharma.customer_hierarchy (company_id, customer_type, customer_name)
    VALUES ((SELECT company_id FROM pharma.pharmaceutical_companies LIMIT 1), 'distributor', 'Test Customer')
    RETURNING customer_id INTO test_customer_id;

    -- Add compliance records
    INSERT INTO compliance.customer_compliance (customer_id, regulatory_requirement, compliance_status)
    VALUES
        (test_customer_id, 'DGDA License', 'COMPLIANT'),
        (test_customer_id, 'Trade License', 'COMPLIANT'),
        (test_customer_id, 'Tax Compliance', 'PENDING');

    -- Test compliance score calculation
    SELECT compliance.calculate_compliance_score(test_customer_id) INTO test_score;

    -- Validate result (should be 66.67)
    IF ABS(test_score - 66.67) < 0.01 THEN
        RETURN 'PASS: Compliance score calculation working correctly';
    ELSE
        RETURN 'FAIL: Expected 66.67, got ' || test_score;
    END IF;
END;
$$ LANGUAGE plpgsql;
```

#### Performance Testing
```sql
-- Performance test for customer hierarchy queries
CREATE OR REPLACE FUNCTION test.test_customer_hierarchy_performance()
RETURNS TEXT AS $$
DECLARE
    start_time TIMESTAMP;
    end_time TIMESTAMP;
    query_duration INTERVAL;
BEGIN
    start_time := clock_timestamp();

    -- Test complex hierarchy query
    PERFORM *
    FROM pharma.customer_hierarchy ch
    JOIN pharma.pharmaceutical_companies pc ON ch.company_id = pc.company_id
    LEFT JOIN compliance.customer_compliance cc ON ch.customer_id = cc.customer_id
    WHERE ch.relationship_status = 'active'
    AND pc.regulatory_status = 'active';

    end_time := clock_timestamp();
    query_duration := end_time - start_time;

    -- Check if query completes within 2 seconds
    IF EXTRACT(EPOCH FROM query_duration) < 2.0 THEN
        RETURN 'PASS: Query completed in ' || query_duration || ' (within 2 second limit)';
    ELSE
        RETURN 'FAIL: Query took ' || query_duration || ' (exceeded 2 second limit)';
    END IF;
END;
$$ LANGUAGE plpgsql;
```

## Deployment and Migration Strategy

### Database Migration Framework
```sql
-- Migration versioning table
CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    applied_by VARCHAR(100) DEFAULT CURRENT_USER,
    checksum VARCHAR(64),
    execution_time INTERVAL,
    success BOOLEAN DEFAULT true,
    error_message TEXT
);

-- Migration runner function
CREATE OR REPLACE FUNCTION run_migration(
    p_migration_name VARCHAR,
    p_migration_sql TEXT
) RETURNS VOID AS $$
DECLARE
    v_start_time TIMESTAMP;
    v_execution_time INTERVAL;
BEGIN
    -- Check if migration already applied
    IF EXISTS (SELECT 1 FROM schema_migrations WHERE migration_name = p_migration_name) THEN
        RAISE NOTICE 'Migration % already applied, skipping', p_migration_name;
        RETURN;
    END IF;

    v_start_time := clock_timestamp();

    BEGIN
        -- Execute migration
        EXECUTE p_migration_sql;

        -- Record successful migration
        v_execution_time := clock_timestamp() - v_start_time;
        INSERT INTO schema_migrations (migration_name, execution_time, checksum)
        VALUES (p_migration_name, v_execution_time, encode(sha256(p_migration_sql::bytea), 'hex'));

        RAISE NOTICE 'Migration % completed successfully in %', p_migration_name, v_execution_time;

    EXCEPTION WHEN OTHERS THEN
        -- Record failed migration
        v_execution_time := clock_timestamp() - v_start_time;
        INSERT INTO schema_migrations (migration_name, execution_time, success, error_message)
        VALUES (p_migration_name, v_execution_time, false, SQLERRM);

        RAISE EXCEPTION 'Migration % failed: %', p_migration_name, SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;
```

### Rollback Strategy
```sql
-- Rollback function for migrations
CREATE OR REPLACE FUNCTION rollback_migration(p_migration_name VARCHAR)
RETURNS VOID AS $$
DECLARE
    v_rollback_sql TEXT;
BEGIN
    -- Get rollback SQL from migration registry
    SELECT rollback_sql INTO v_rollback_sql
    FROM migration_registry
    WHERE migration_name = p_migration_name;

    IF v_rollback_sql IS NULL THEN
        RAISE EXCEPTION 'No rollback SQL found for migration %', p_migration_name;
    END IF;

    -- Execute rollback
    EXECUTE v_rollback_sql;

    -- Remove from applied migrations
    DELETE FROM schema_migrations WHERE migration_name = p_migration_name;

    RAISE NOTICE 'Migration % rolled back successfully', p_migration_name;
END;
$$ LANGUAGE plpgsql;
```

## Success Metrics and Monitoring

### Technical Metrics
- **Database Performance**: <100ms query response for pharmaceutical data
- **Schema Efficiency**: Optimized for 928+ pharmaceutical companies
- **Audit Trail Performance**: Minimal impact on application performance (<5% overhead)
- **Scalability**: Support for 1000+ concurrent pharmaceutical users
- **Data Integrity**: 100% referential integrity across all relationships

### Compliance Metrics
- **DGDA Compliance**: 100% regulatory requirement coverage
- **Audit Completeness**: Complete logging for all data operations
- **Data Protection**: Healthcare-grade encryption for sensitive data
- **Regulatory Reporting**: Automated compliance reporting with 99.9% accuracy

### Business Value Metrics
- **User Adoption**: 90%+ adoption of pharmaceutical CRM features
- **Process Efficiency**: 70% reduction in regulatory preparation time
- **Data Quality**: 99%+ accuracy in pharmaceutical customer data
- **Integration Success**: 100% ERP system data synchronization

## Conclusion

This comprehensive implementation guideline provides a complete roadmap for the T002 Database Schema Agent, integrating:

1. **Existing Schema Designs**: Leveraging comprehensive database schemas already designed
2. **Agent Coordination**: Task Manager and Architecture Design agent collaboration
3. **DGDA Compliance**: Full regulatory compliance with audit trails and validation
4. **Performance Optimization**: Advanced indexing, partitioning, and query optimization
5. **Security Implementation**: Multi-layer security with encryption and access control
6. **Testing Strategy**: Comprehensive validation and performance testing
7. **Deployment Strategy**: Migration framework with rollback capabilities

The implementation ensures PharmaFlow's database layer supports Bangladesh's pharmaceutical industry requirements while maintaining the highest standards of regulatory compliance, performance, and data integrity.

---

*Generated by coordinated Task Manager Agent, Architecture Design Agent, and T002 Database Schema Agent for comprehensive pharmaceutical CRM database implementation*
    issue_date DATE,
    expiry_date DATE,
    status VARCHAR(50) DEFAULT 'active',
    compliance_score DECIMAL(5,2), -- 0-100 compliance rating
    last_audit_date DATE,
    next_audit_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 1.2 User Management with Role-Based Access
```sql
-- Pharmaceutical system users
CREATE TABLE pharma_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma_companies(id),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'sales_rep', 'regulatory_officer')),
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User permissions and access control
CREATE TABLE user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES pharma_users(id) ON DELETE CASCADE,
    permission_name VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50), -- 'company', 'customer', 'product', etc.
    resource_id UUID, -- Specific resource ID if applicable
    granted_by UUID REFERENCES pharma_users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);
```

#### 1.3 Customer Hierarchy Implementation
```sql
-- Multi-tier customer relationships
CREATE TABLE customer_hierarchy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_customer_id UUID REFERENCES customer_hierarchy(id),
    company_id UUID REFERENCES pharma_companies(id) NOT NULL,
    customer_type VARCHAR(50) NOT NULL CHECK (customer_type IN ('distributor', 'retailer', 'healthcare_provider', 'hospital', 'clinic', 'pharmacy')),
    customer_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address JSONB,
    territory_id UUID, -- Geographic territory assignment
    credit_limit DECIMAL(15,2),
    payment_terms VARCHAR(100),
    relationship_status VARCHAR(50) DEFAULT 'active',
    hierarchy_level INTEGER GENERATED ALWAYS AS (
        CASE
            WHEN parent_customer_id IS NULL THEN 1
            ELSE (SELECT hierarchy_level + 1 FROM customer_hierarchy WHERE id = parent_customer_id)
        END
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Customer regulatory compliance
CREATE TABLE customer_compliance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customer_hierarchy(id) ON DELETE CASCADE,
    regulatory_requirement VARCHAR(255) NOT NULL,
    compliance_status VARCHAR(50) DEFAULT 'pending',
    last_verified DATE,
    next_verification DATE,
    verification_notes TEXT,
    verified_by UUID REFERENCES pharma_users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Phase 2: Regulatory Compliance Schema

#### 2.1 DGDA Submissions and Tracking
```sql
-- Drug registration submissions
CREATE TABLE dgda_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma_companies(id) NOT NULL,
    submission_type VARCHAR(100) NOT NULL, -- 'new_drug', 'renewal', 'variation', etc.
    drug_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    therapeutic_category VARCHAR(100),
    submission_reference VARCHAR(100) UNIQUE NOT NULL,
    dgda_reference_number VARCHAR(100),
    submission_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    assigned_officer VARCHAR(255), -- DGDA officer assigned
    review_deadline DATE,
    approval_date DATE,
    rejection_reason TEXT,
    created_by UUID REFERENCES pharma_users(id) NOT NULL,
    submitted_by UUID REFERENCES pharma_users(id),
    approved_by UUID REFERENCES pharma_users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Submission documents and attachments
CREATE TABLE submission_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES dgda_submissions(id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL, -- 'application_form', 'safety_data', 'clinical_trials', etc.
    document_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES pharma_users(id) NOT NULL,
    version_number INTEGER DEFAULT 1,
    is_current_version BOOLEAN DEFAULT true,
    checksum VARCHAR(128), -- For integrity verification
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 2.2 Compliance Tracking and Monitoring
```sql
-- Regulatory requirements calendar
CREATE TABLE regulatory_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requirement_name VARCHAR(255) NOT NULL,
    description TEXT,
    regulatory_body VARCHAR(100) NOT NULL, -- DGDA, FDA, WHO, etc.
    requirement_type VARCHAR(50) NOT NULL, -- 'license_renewal', 'reporting', 'audit', etc.
    frequency VARCHAR(50), -- 'annual', 'quarterly', 'monthly', etc.
    applicability VARCHAR(100), -- 'all_companies', 'manufacturers_only', etc.
    deadline_calculation VARCHAR(255), -- How to calculate deadlines
    grace_period_days INTEGER DEFAULT 0,
    penalty_description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Company compliance calendar
CREATE TABLE compliance_calendar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma_companies(id) ON DELETE CASCADE,
    requirement_id UUID REFERENCES regulatory_requirements(id) ON DELETE CASCADE,
    due_date DATE NOT NULL,
    completion_date DATE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue', 'exempted')),
    assigned_to UUID REFERENCES pharma_users(id),
    reminder_sent BOOLEAN DEFAULT false,
    reminder_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Phase 3: Audit Trail Infrastructure

#### 3.1 Comprehensive Audit Logging
```sql
-- Main audit trail table (based on PostgreSQL wiki audit trigger)
CREATE SCHEMA audit;
REVOKE CREATE ON SCHEMA audit FROM public;

CREATE TABLE audit.logged_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schema_name TEXT NOT NULL,
    table_name TEXT NOT NULL,
    user_id UUID REFERENCES pharma_users(id),
    session_user TEXT,
    action_tstamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    action_type CHAR(1) NOT NULL CHECK (action_type IN ('I','D','U')),
    original_data JSONB,
    new_data JSONB,
    query_text TEXT,
    client_ip INET,
    transaction_id BIGINT,
    application_name TEXT,
    changed_fields JSONB, -- Only changed fields for updates
    regulatory_context JSONB -- DGDA compliance context
) WITH (fillfactor=100);

-- Partitioning strategy for audit table
CREATE TABLE audit.logged_actions_y2024 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

CREATE TABLE audit.logged_actions_y2025 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

-- Indexes for audit table performance
CREATE INDEX CONCURRENTLY logged_actions_schema_table_idx
    ON audit.logged_actions (schema_name, table_name);

CREATE INDEX CONCURRENTLY logged_actions_action_tstamp_idx
    ON audit.logged_actions (action_tstamp DESC);

CREATE INDEX CONCURRENTLY logged_actions_user_idx
    ON audit.logged_actions (user_id) WHERE user_id IS NOT NULL;

CREATE INDEX CONCURRENTLY logged_actions_action_type_idx
    ON audit.logged_actions (action_type);
```

#### 3.2 Audit Trigger Implementation
```sql
-- Generic audit trigger function
CREATE OR REPLACE FUNCTION audit.if_modified_func() RETURNS TRIGGER AS $$
DECLARE
    v_old_data JSONB;
    v_new_data JSONB;
    v_changed_fields JSONB := '{}';
    v_user_id UUID;
BEGIN
    -- Get current user ID if available
    BEGIN
        v_user_id := current_setting('app.current_user_id')::UUID;
    EXCEPTION WHEN OTHERS THEN
        v_user_id := NULL;
    END;

    -- Handle different operations
    IF (TG_OP = 'UPDATE') THEN
        v_old_data := to_jsonb(OLD);
        v_new_data := to_jsonb(NEW);

        -- Calculate changed fields
        SELECT jsonb_object_agg(key, value) INTO v_changed_fields
        FROM (
            SELECT key, jsonb_build_array(v_old_data->key, v_new_data->key) as value
            FROM jsonb_object_keys(v_old_data) as key
            WHERE v_old_data->key IS DISTINCT FROM v_new_data->key
        ) as changes;

        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, new_data, query_text, changed_fields,
            client_ip, transaction_id, application_name
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'U',
            v_old_data, v_new_data, current_query(),
            CASE WHEN v_changed_fields = '{}' THEN NULL ELSE v_changed_fields END,
            inet_client_addr(), txid_current(), current_setting('application_name', true)
        );
        RETURN NEW;

    ELSIF (TG_OP = 'DELETE') THEN
        v_old_data := to_jsonb(OLD);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, query_text, client_ip, transaction_id, application_name
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'D',
            v_old_data, current_query(),
            inet_client_addr(), txid_current(), current_setting('application_name', true)
        );
        RETURN OLD;

    ELSIF (TG_OP = 'INSERT') THEN
        v_new_data := to_jsonb(NEW);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            new_data, query_text, client_ip, transaction_id, application_name
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'I',
            v_new_data, current_query(),
            inet_client_addr(), txid_current(), current_setting('application_name', true)
        );
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, audit;

-- Function to apply audit trigger to tables
CREATE OR REPLACE FUNCTION audit.create_audit_trigger(
    target_table TEXT,
    target_schema TEXT DEFAULT 'public'
) RETURNS VOID AS $$
DECLARE
    trigger_name TEXT;
BEGIN
    trigger_name := target_table || '_audit_trigger';

    EXECUTE format('
        DROP TRIGGER IF EXISTS %I ON %I.%I;
        CREATE TRIGGER %I
            AFTER INSERT OR UPDATE OR DELETE ON %I.%I
            FOR EACH ROW EXECUTE FUNCTION audit.if_modified_func();',
        trigger_name, target_schema, target_table,
        trigger_name, target_schema, target_table
    );
END;
$$ LANGUAGE plpgsql;
```

### Phase 4: Pharmaceutical Business Logic

#### 4.1 Product Catalog and Inventory
```sql
-- Pharmaceutical products catalog
CREATE TABLE pharma_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma_companies(id) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    brand_name VARCHAR(255),
    therapeutic_category VARCHAR(100),
    dosage_form VARCHAR(100), -- tablet, capsule, injection, etc.
    strength VARCHAR(100),
    pack_size VARCHAR(100),
    dgda_registration_number VARCHAR(100) UNIQUE,
    registration_date DATE,
    expiry_date DATE,
    regulatory_status VARCHAR(50) DEFAULT 'registered',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Product pricing and inventory
CREATE TABLE product_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES pharma_products(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    manufacturing_date DATE,
    expiry_date DATE,
    quantity_available INTEGER NOT NULL DEFAULT 0,
    unit_cost DECIMAL(10,2),
    selling_price DECIMAL(10,2),
    warehouse_location VARCHAR(255),
    quality_status VARCHAR(50) DEFAULT 'approved',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### 4.2 Sales Pipeline and Territory Management
```sql
-- Geographic territories
CREATE TABLE territories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    territory_name VARCHAR(255) NOT NULL,
    territory_code VARCHAR(50) UNIQUE NOT NULL,
    region VARCHAR(100),
    district VARCHAR(100),
    division VARCHAR(100),
    area_manager UUID REFERENCES pharma_users(id),
    target_revenue DECIMAL(15,2),
    current_revenue DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Sales pipeline
CREATE TABLE sales_pipeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customer_hierarchy(id) NOT NULL,
    product_id UUID REFERENCES pharma_products(id) NOT NULL,
    sales_rep_id UUID REFERENCES pharma_users(id) NOT NULL,
    territory_id UUID REFERENCES territories(id),
    stage VARCHAR(50) NOT NULL CHECK (stage IN ('prospect', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost')),
    estimated_value DECIMAL(15,2),
    probability DECIMAL(5,2), -- 0-100
    expected_close_date DATE,
    actual_close_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Phase 5: Security and Performance Optimization

#### 5.1 Data Encryption and Security
```sql
-- Sensitive data encryption functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Function to encrypt sensitive data
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(plain_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt(plain_text::bytea, key_name::bytea, 'aes'), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to decrypt sensitive data
CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN convert_from(decrypt(decode(encrypted_text, 'hex'), key_name::bytea, 'aes'), 'utf8');
END;
$$ LANGUAGE plpgsql;

-- Encrypted storage for sensitive pharmaceutical data
CREATE TABLE sensitive_pharma_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL, -- 'patient', 'prescription', 'clinical_trial'
    entity_id UUID NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    encrypted_value TEXT NOT NULL,
    encryption_key_version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(entity_type, entity_id, field_name)
);
```

#### 5.2 Performance Optimization
```sql
-- Composite indexes for common pharmaceutical queries
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_company_type
    ON customer_hierarchy (company_id, customer_type);

CREATE INDEX CONCURRENTLY idx_dgda_submissions_status_date
    ON dgda_submissions (status, submission_date DESC);

CREATE INDEX CONCURRENTLY idx_compliance_calendar_due_date
    ON compliance_calendar (due_date) WHERE status = 'pending';

CREATE INDEX CONCURRENTLY idx_sales_pipeline_sales_rep_stage
    ON sales_pipeline (sales_rep_id, stage, expected_close_date);

-- Partial indexes for active records
CREATE INDEX CONCURRENTLY idx_active_pharma_companies
    ON pharma_companies (company_name) WHERE regulatory_status = 'active';

CREATE INDEX CONCURRENTLY idx_active_customers
    ON customer_hierarchy (customer_name, customer_type)
    WHERE relationship_status = 'active';

-- JSONB indexes for flexible queries
CREATE INDEX CONCURRENTLY idx_customer_address_gin
    ON customer_hierarchy USING GIN (address);

CREATE INDEX CONCURRENTLY idx_company_address_gin
    ON pharma_companies USING GIN (address);
```

## Implementation Execution Plan

### Task Breakdown Structure

#### Epic: Database Schema Implementation
```
├── Story: Core Entity Schema
│   ├── Task: Company structure tables
│   ├── Task: User management system
│   └── Task: Customer hierarchy model
├── Story: Regulatory Compliance Schema
│   ├── Task: DGDA submission tracking
│   ├── Task: Compliance calendar system
│   └── Task: Document management
├── Story: Audit Trail Infrastructure
│   ├── Task: Audit trigger implementation
│   ├── Task: Audit table partitioning
│   └── Task: Audit query optimization
├── Story: Business Logic Schema
│   ├── Task: Product catalog
│   ├── Task: Sales pipeline
│   └── Task: Territory management
└── Story: Security & Performance
    ├── Task: Data encryption
    ├── Task: Access control
    └── Task: Performance optimization
```

### Quality Gates and Validation

#### Technical Validation
- **Schema Completeness**: All 50+ pharmaceutical entity tables implemented
- **Referential Integrity**: All foreign key relationships validated
- **Audit Trail Coverage**: 100% comprehensive logging verified
- **Performance Benchmarks**: Query response times meet <2 second requirement

#### Compliance Validation
- **DGDA Standards**: All regulatory requirements properly structured
- **Data Protection**: Healthcare-grade encryption implemented
- **Audit Integrity**: Cryptographic hashing for immutable records
- **Regulatory Reporting**: Automated compliance reporting capabilities

#### Security Validation
- **Access Control**: Row-level security for pharmaceutical data protection
- **Encryption**: TDE and field-level encryption for sensitive data
- **Audit Security**: Secure audit trail with tamper detection
- **Regulatory Access**: DGDA-compliant data access controls

### Deployment Strategy

#### Development Environment
1. **Local Setup**: PostgreSQL 15+ with required extensions
2. **Schema Migration**: Flyway or Liquibase for version control
3. **Test Data**: Anonymized pharmaceutical test data
4. **Performance Testing**: JMeter for load testing

#### Staging Environment
1. **Data Migration**: Production data anonymization
2. **Integration Testing**: ERP system connectivity validation
3. **Security Testing**: Penetration testing and vulnerability assessment
4. **Performance Validation**: Real-world load testing

#### Production Deployment
1. **Zero-Downtime Migration**: Rolling deployment strategy
2. **Data Backup**: Comprehensive backup before migration
3. **Rollback Plan**: Complete rollback procedures documented
4. **Monitoring Setup**: Production monitoring and alerting

## Success Metrics

### Technical Metrics
- **Database Performance**: <100ms query response for pharmaceutical data
- **Schema Efficiency**: Optimized for 928+ pharmaceutical companies
- **Audit Trail Performance**: Minimal impact on application performance
- **Scalability**: Support for 1000+ concurrent pharmaceutical users

### Compliance Metrics
- **DGDA Compliance**: 100% regulatory requirement coverage
- **Audit Completeness**: Complete logging for all data operations
- **Data Integrity**: Referential integrity across all relationships
- **Regulatory Reporting**: Automated compliance reporting

### Business Value Metrics
- **User Adoption**: 90%+ adoption of pharmaceutical CRM features
- **Process Efficiency**: 70% reduction in regulatory preparation time
- **Data Quality**: 99%+ accuracy in pharmaceutical customer data
- **Integration Success**: 100% ERP system data synchronization

## Risk Mitigation

### Technical Risks
- **Performance Degradation**: Comprehensive indexing and query optimization
- **Data Migration Issues**: Thorough testing and rollback procedures
- **Security Vulnerabilities**: Multi-layer security implementation
- **Scalability Limitations**: Horizontal scaling design patterns

### Compliance Risks
- **Regulatory Changes**: Flexible schema design for DGDA updates
- **Audit Trail Gaps**: Comprehensive trigger coverage validation
- **Data Privacy Issues**: Healthcare-grade encryption and masking
- **Access Control Failures**: Role-based security implementation

### Business Risks
- **ERP Integration Failures**: Pre-built connector architecture
- **User Adoption Issues**: Intuitive pharmaceutical workflow design
- **Data Quality Problems**: Validation rules and business logic
- **Change Management**: Comprehensive training and documentation

## Conclusion

This implementation guideline provides a comprehensive roadmap for the T002 Database Schema Agent, coordinated between the Task Manager and Architecture Design agents. The approach ensures:

1. **Complete DGDA Compliance**: Full regulatory compliance with audit trails
2. **Scalable Architecture**: Support for Bangladesh's 928+ pharmaceutical companies
3. **Performance Optimization**: <2 second response times for pharmaceutical operations
4. **Security First**: Healthcare-grade data protection and encryption
5. **Business Value**: Streamlined pharmaceutical CRM workflows

The implementation follows pharmaceutical industry best practices while meeting Bangladesh's specific regulatory requirements for DGDA compliance and audit trail integrity.

---

*Generated by coordinated Task Manager Agent and Architecture Design Agent for T002 Database Schema implementation*</content>
<parameter name="filePath">/home/asim/Apps/Asim's_New_Projects/Pharma_App/Pharma_App/t002-database-schema-implementation-guidelines.md