-- Fix Customer Hierarchy Table
\c pharmaflow_db;

-- Drop existing attempts if any
DROP TABLE IF EXISTS pharma.customer_hierarchy CASCADE;
DROP TABLE IF EXISTS pharma.customer_compliance CASCADE;

-- Create simplified customer_hierarchy table
CREATE TABLE pharma.customer_hierarchy (
    customer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_customer_id UUID,
    company_id UUID REFERENCES pharma.pharmaceutical_companies(company_id) NOT NULL,
    customer_type VARCHAR(50) NOT NULL CHECK (customer_type IN ('distributor', 'retailer', 'healthcare_provider', 'hospital', 'clinic', 'pharmacy')),
    customer_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address JSONB,
    territory_id UUID,
    credit_limit DECIMAL(15,2) DEFAULT 0,
    payment_terms VARCHAR(100),
    relationship_status VARCHAR(50) DEFAULT 'active',
    hierarchy_level INTEGER DEFAULT 1,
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

-- Add foreign key after table creation
ALTER TABLE pharma.customer_hierarchy 
ADD CONSTRAINT fk_parent_customer 
FOREIGN KEY (parent_customer_id) REFERENCES pharma.customer_hierarchy(customer_id);

-- Create customer_compliance table
CREATE TABLE pharma.customer_compliance (
    compliance_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES pharma.customer_hierarchy(customer_id) NOT NULL,
    dgda_license_number VARCHAR(100),
    dgda_license_status VARCHAR(50) DEFAULT 'pending',
    dgda_compliance_score INTEGER DEFAULT 0,
    dgda_license_expiry DATE,
    last_audit_date DATE,
    next_audit_due DATE,
    compliance_officer VARCHAR(255),
    compliance_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_compliance_score CHECK (dgda_compliance_score >= 0 AND dgda_compliance_score <= 100),
    CONSTRAINT chk_license_status CHECK (
        dgda_license_status IN ('active', 'expired', 'suspended', 'pending', 'revoked')
    )
);

-- Create indexes
CREATE INDEX idx_customer_hierarchy_company_id ON pharma.customer_hierarchy(company_id);
CREATE INDEX idx_customer_hierarchy_parent_id ON pharma.customer_hierarchy(parent_customer_id);
CREATE INDEX idx_customer_hierarchy_type ON pharma.customer_hierarchy(customer_type);
CREATE INDEX idx_customer_hierarchy_status ON pharma.customer_hierarchy(relationship_status);
CREATE INDEX idx_customer_hierarchy_territory ON pharma.customer_hierarchy(territory_id);

CREATE INDEX idx_customer_compliance_customer_id ON pharma.customer_compliance(customer_id);
CREATE INDEX idx_customer_compliance_license_status ON pharma.customer_compliance(dgda_license_status);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON pharma.customer_hierarchy TO pharmaflow_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON pharma.customer_compliance TO pharmaflow_app;

-- Comments
COMMENT ON TABLE pharma.customer_hierarchy IS 'Multi-tier customer hierarchy for Bangladesh pharmaceutical market';
COMMENT ON TABLE pharma.customer_compliance IS 'DGDA compliance tracking for pharmaceutical customers';

COMMIT;