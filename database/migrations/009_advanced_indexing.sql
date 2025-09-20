-- T002 Database Schema Agent - Performance Optimization and Security
-- Phase 6.1: Advanced Indexing Strategy
-- This script creates advanced indexing strategy with composite, partial, and JSONB indexes for pharmaceutical queries

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Composite indexes for pharmaceutical query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_hierarchy_company_type
    ON pharma.customer_hierarchy (company_id, customer_type);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dgda_submissions_status_date
    ON compliance.dgda_submissions (status, submission_date DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_compliance_calendar_due_date
    ON compliance.compliance_calendar (due_date) WHERE status = 'pending';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sales_pipeline_rep_stage
    ON pharma.sales_pipeline (sales_rep_id, stage, expected_close_date);

-- Partial indexes for active records
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_active_pharma_companies
    ON pharma.pharmaceutical_companies (company_name) WHERE regulatory_status = 'active';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_active_customers
    ON pharma.customer_hierarchy (customer_name, customer_type)
    WHERE relationship_status = 'active';

-- JSONB indexes for flexible queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_address_gin
    ON pharma.customer_hierarchy USING gin (address);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_company_address_gin
    ON pharma.pharmaceutical_companies USING gin (address);

-- Functional indexes for Bangladesh-specific queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dgda_license_search
    ON pharma.pharmaceutical_companies (upper(dgda_license_number))
    WHERE dgda_license_number IS NOT NULL;

-- Advanced indexes for audit trail performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_user_action_date
    ON audit.logged_actions (user_id, action_type, action_tstamp DESC)
    WHERE user_id IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_regulatory_high
    ON audit.logged_actions (schema_name, table_name, action_tstamp DESC)
    WHERE regulatory_context->>'dgda_relevance' = 'high';

-- Multi-column indexes for complex pharmaceutical queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pharma_user_company_role
    ON pharma.pharma_users (company_id, role, is_active)
    WHERE is_active = true;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_compliance_status_date
    ON pharma.customer_compliance (compliance_status, last_verified DESC);

-- Covering indexes for common query patterns
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_dgda_submissions_covering
    ON compliance.dgda_submissions (company_id, status, submission_date DESC, priority)
    INCLUDE (drug_name, therapeutic_category);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_hierarchy_covering
    ON pharma.customer_hierarchy (company_id, customer_type, relationship_status)
    INCLUDE (customer_name, contact_person, contact_email);

-- Expression indexes for calculated fields
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_hierarchy_level_type
    ON pharma.customer_hierarchy (hierarchy_level, customer_type);

-- Partial indexes for specific business rules
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_urgent_submissions
    ON compliance.dgda_submissions (review_deadline)
    WHERE status = 'under_review' AND priority = 'urgent';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_overdue_compliance
    ON compliance.compliance_calendar (due_date)
    WHERE status IN ('pending', 'overdue') AND due_date < CURRENT_DATE;

-- JSONB path indexes for nested queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_address_district
    ON pharma.customer_hierarchy ((address->>'district'))
    WHERE address->>'district' IS NOT NULL;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_address_division
    ON pharma.pharmaceutical_companies ((address->>'division'))
    WHERE address->>'division' IS NOT NULL;

-- Full-text search indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pharma_company_fts
    ON pharma.pharmaceutical_companies
    USING gin(to_tsvector('english', company_name || ' ' || COALESCE(generic_name, '')));

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customer_fts
    ON pharma.customer_hierarchy
    USING gin(to_tsvector('english', customer_name || ' ' || COALESCE(contact_person, '')));

-- Unique indexes for business constraints
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_unique_dgda_license_active
    ON pharma.pharmaceutical_companies (dgda_license_number)
    WHERE regulatory_status = 'active' AND dgda_license_number IS NOT NULL;

-- Performance monitoring indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_performance
    ON audit.logged_actions (action_tstamp DESC, schema_name, action_type)
    INCLUDE (transaction_id, client_ip);

-- Comments for documentation
COMMENT ON INDEX idx_customer_hierarchy_company_type IS 'Composite index for customer queries by company and type';
COMMENT ON INDEX idx_dgda_submissions_status_date IS 'Composite index for submission queries by status and date';
COMMENT ON INDEX idx_active_pharma_companies IS 'Partial index for active pharmaceutical companies only';
COMMENT ON INDEX idx_customer_address_gin IS 'GIN index for JSONB address searches';
COMMENT ON INDEX idx_dgda_license_search IS 'Functional index for case-insensitive DGDA license searches';