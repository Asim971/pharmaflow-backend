-- T002 Database Schema Agent - Customer Hierarchy Implementation
-- Phase 3.1: Multi-Tier Customer Relationships
-- This script creates the multi-tier customer hierarchy with Bangladesh pharmaceutical market structure

-- Connect to pharmaflow_db
\c pharmaflow_db;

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
    CONSTRAINT chk_hierarchy_depth CHECK (hierarchy_level <= 5),
    CONSTRAINT chk_customer_email_format CHECK (
        contact_email IS NULL OR
        contact_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    ),
    CONSTRAINT chk_customer_phone_format CHECK (
        contact_phone IS NULL OR contact_phone ~ '^\+880[0-9]{10}$'
    ),
    CONSTRAINT chk_credit_limit_positive CHECK (credit_limit >= 0),
    CONSTRAINT chk_relationship_status CHECK (
        relationship_status IN ('active', 'inactive', 'suspended', 'terminated')
    )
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
    CONSTRAINT uk_customer_requirement UNIQUE (customer_id, regulatory_requirement),
    CONSTRAINT chk_compliance_status CHECK (
        compliance_status IN ('compliant', 'non_compliant', 'pending', 'under_review', 'exempted')
    )
);

-- Indexes for customer hierarchy
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_parent ON pharma.customer_hierarchy(parent_customer_id);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_company ON pharma.customer_hierarchy(company_id);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_type ON pharma.customer_hierarchy(customer_type);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_status ON pharma.customer_hierarchy(relationship_status);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_level ON pharma.customer_hierarchy(hierarchy_level);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_territory ON pharma.customer_hierarchy(territory_id);
CREATE INDEX CONCURRENTLY idx_customer_hierarchy_name ON pharma.customer_hierarchy USING gin(to_tsvector('english', customer_name));

-- Indexes for customer compliance
CREATE INDEX CONCURRENTLY idx_customer_compliance_customer ON pharma.customer_compliance(customer_id);
CREATE INDEX CONCURRENTLY idx_customer_compliance_status ON pharma.customer_compliance(compliance_status);
CREATE INDEX CONCURRENTLY idx_customer_compliance_verified_by ON pharma.customer_compliance(verified_by);
CREATE INDEX CONCURRENTLY idx_customer_compliance_next_verification ON pharma.customer_compliance(next_verification);

-- Partial indexes for active customers
CREATE INDEX CONCURRENTLY idx_active_customers ON pharma.customer_hierarchy(customer_name, customer_type)
    WHERE relationship_status = 'active';

-- JSONB indexes for address searches
CREATE INDEX CONCURRENTLY idx_customer_address_gin ON pharma.customer_hierarchy USING gin(address);

-- Trigger to automatically update updated_at for customers
CREATE TRIGGER update_customer_hierarchy_updated_at
    BEFORE UPDATE ON pharma.customer_hierarchy
    FOR EACH ROW EXECUTE FUNCTION pharma.update_updated_at_column();

-- Function to prevent circular references in hierarchy
CREATE OR REPLACE FUNCTION pharma.check_circular_reference()
RETURNS TRIGGER AS $$
DECLARE
    current_parent UUID;
    check_id UUID;
BEGIN
    -- Only check if parent_customer_id is being set
    IF NEW.parent_customer_id IS NOT NULL THEN
        -- Check if the new parent is the same as the current record
        IF NEW.parent_customer_id = NEW.customer_id THEN
            RAISE EXCEPTION 'Customer cannot be its own parent';
        END IF;

        -- Check for circular reference by traversing up the hierarchy
        current_parent := NEW.parent_customer_id;
        WHILE current_parent IS NOT NULL LOOP
            IF current_parent = NEW.customer_id THEN
                RAISE EXCEPTION 'Circular reference detected in customer hierarchy';
            END IF;

            SELECT parent_customer_id INTO current_parent
            FROM pharma.customer_hierarchy
            WHERE customer_id = current_parent;
        END LOOP;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to prevent circular references
CREATE TRIGGER check_customer_hierarchy_circular_ref
    BEFORE INSERT OR UPDATE ON pharma.customer_hierarchy
    FOR EACH ROW EXECUTE FUNCTION pharma.check_circular_reference();

-- Comments for documentation
COMMENT ON TABLE pharma.customer_hierarchy IS 'Multi-tier customer hierarchy for Bangladesh pharmaceutical market';
COMMENT ON TABLE pharma.customer_compliance IS 'Regulatory compliance tracking for customers';
COMMENT ON COLUMN pharma.customer_hierarchy.hierarchy_level IS 'Automatically calculated hierarchy depth (1-5 levels)';
COMMENT ON COLUMN pharma.customer_hierarchy.registration_number IS 'Trade license in format TL-XXXXXXXX-YYYY';