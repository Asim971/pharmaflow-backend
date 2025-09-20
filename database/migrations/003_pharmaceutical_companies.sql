-- T002 Database Schema Agent - Core Entity Implementation
-- Phase 2.1: Pharmaceutical Companies Table
-- This script creates the pharmaceutical companies table with DGDA compliance validations

-- Connect to pharmaflow_db
\c pharmaflow_db;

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
    ),
    CONSTRAINT chk_email_format CHECK (
        contact_email IS NULL OR
        contact_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    ),
    CONSTRAINT chk_website_format CHECK (
        website IS NULL OR
        website ~ '^https?://[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
    )
);

-- Indexes for pharmaceutical company queries
CREATE INDEX CONCURRENTLY idx_pharma_companies_name ON pharma.pharmaceutical_companies USING gin(to_tsvector('english', company_name));
CREATE INDEX CONCURRENTLY idx_pharma_companies_type_status ON pharma.pharmaceutical_companies(company_type, regulatory_status);
CREATE INDEX CONCURRENTLY idx_pharma_companies_dgda_license ON pharma.pharmaceutical_companies(dgda_license_number) WHERE dgda_license_number IS NOT NULL;
CREATE INDEX CONCURRENTLY idx_pharma_companies_regulatory_status ON pharma.pharmaceutical_companies(regulatory_status);
CREATE INDEX CONCURRENTLY idx_pharma_companies_created_at ON pharma.pharmaceutical_companies(created_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION pharma.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_pharma_companies_updated_at
    BEFORE UPDATE ON pharma.pharmaceutical_companies
    FOR EACH ROW EXECUTE FUNCTION pharma.update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE pharma.pharmaceutical_companies IS 'Core table for pharmaceutical companies with DGDA compliance tracking';
COMMENT ON COLUMN pharma.pharmaceutical_companies.dgda_license_number IS 'DGDA license number in format DGDA-XXXXXX-YYYY';
COMMENT ON COLUMN pharma.pharmaceutical_companies.regulatory_status IS 'Current regulatory status: active, suspended, revoked, under_review';