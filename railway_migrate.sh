#!/bin/bash

# PharmaFlow Railway Database Migration Script
# Simplified migration for Railway PostgreSQL database

set -euo pipefail

# Color definitions
readonly GREEN='\033[0;32m'
readonly YELLOW='\033[0;33m'
readonly RED='\033[0;31m'
readonly NC='\033[0m'

# Configuration
readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly MIGRATIONS_DIR="$SCRIPT_DIR/database/migrations"

log() {
    local level="$1"
    shift
    local message="$*"
    case "$level" in
        "INFO")  echo -e "${GREEN}[INFO]${NC} $message" ;;
        "WARN")  echo -e "${YELLOW}[WARN]${NC} $message" ;;
        "ERROR") echo -e "${RED}[ERROR]${NC} $message" ;;
    esac
}

# Create Railway-compatible migration file
create_railway_migration() {
    local migration_file="$SCRIPT_DIR/railway_migration.sql"
    
    log "INFO" "Creating Railway-compatible migration file..."
    
    cat > "$migration_file" << 'EOF'
-- PharmaFlow Railway Database Initial Setup
-- Pharmaceutical CRM System for Bangladesh Market with DGDA Compliance

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "hstore";

-- Set timezone for Bangladesh
SET timezone = 'Asia/Dhaka';

-- Create pharmaceutical schema structure
CREATE SCHEMA IF NOT EXISTS pharma;
CREATE SCHEMA IF NOT EXISTS audit;
CREATE SCHEMA IF NOT EXISTS compliance;
CREATE SCHEMA IF NOT EXISTS reporting;

-- Create migration tracking table
CREATE TABLE IF NOT EXISTS _migration_history (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) NOT NULL UNIQUE,
    checksum VARCHAR(64),
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    execution_time_ms INTEGER,
    status VARCHAR(20) DEFAULT 'completed',
    migration_batch INTEGER DEFAULT 1,
    rollback_sql TEXT
);

-- Create pharmaceutical companies table
CREATE TABLE IF NOT EXISTS pharma.pharmaceutical_companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    dgda_license_number VARCHAR(100) UNIQUE NOT NULL,
    company_type VARCHAR(50) NOT NULL CHECK (company_type IN ('manufacturer', 'importer', 'distributor', 'wholesaler', 'pharmacy', 'hospital')),
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    division VARCHAR(50),
    postal_code VARCHAR(10),
    country VARCHAR(100) DEFAULT 'Bangladesh',
    registration_date DATE,
    license_expiry_date DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'expired')),
    dgda_compliance_status VARCHAR(20) DEFAULT 'pending' CHECK (dgda_compliance_status IN ('compliant', 'non_compliant', 'pending', 'under_review')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

-- Create pharmaceutical products table
CREATE TABLE IF NOT EXISTS pharma.pharmaceutical_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES pharma.pharmaceutical_companies(id),
    product_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    brand_name VARCHAR(255),
    dosage_form VARCHAR(100),
    strength VARCHAR(100),
    pack_size VARCHAR(100),
    dgda_registration_number VARCHAR(100) UNIQUE,
    product_category VARCHAR(100),
    therapeutic_class VARCHAR(100),
    price_per_unit DECIMAL(10,2),
    manufacturer_price DECIMAL(10,2),
    mrp DECIMAL(10,2),
    vat_percentage DECIMAL(5,2) DEFAULT 15.00,
    registration_date DATE,
    expiry_date DATE,
    batch_number VARCHAR(100),
    manufacturing_date DATE,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'recalled')),
    dgda_approval_status VARCHAR(20) DEFAULT 'pending' CHECK (dgda_approval_status IN ('approved', 'pending', 'rejected', 'under_review')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

-- Create users table
CREATE TABLE IF NOT EXISTS pharma.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES pharma.pharmaceutical_companies(id),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'sales_rep', 'pharmacist', 'doctor', 'dgda_official')),
    permissions TEXT[],
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    last_login TIMESTAMP WITH TIME ZONE,
    login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP WITH TIME ZONE,
    dgda_official_id VARCHAR(100),
    license_number VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create DGDA submissions table
CREATE TABLE IF NOT EXISTS compliance.dgda_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES pharma.pharmaceutical_companies(id),
    product_id UUID REFERENCES pharma.pharmaceutical_products(id),
    submission_type VARCHAR(100) NOT NULL,
    submission_number VARCHAR(100) UNIQUE,
    submission_date DATE NOT NULL,
    submission_status VARCHAR(50) DEFAULT 'submitted' CHECK (submission_status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'requires_modification')),
    dgda_reference_number VARCHAR(100),
    documents JSONB,
    submission_fee DECIMAL(10,2),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    review_comments TEXT,
    approval_date DATE,
    expiry_date DATE,
    assigned_reviewer UUID,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

-- Create audit trail table
CREATE TABLE IF NOT EXISTS audit.audit_trail (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    user_id UUID,
    user_ip INET,
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    session_id VARCHAR(255),
    transaction_id BIGINT,
    compliance_flag BOOLEAN DEFAULT true,
    retention_until TIMESTAMP WITH TIME ZONE DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 years')
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_companies_registration ON pharma.pharmaceutical_companies(registration_number);
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_companies_dgda_license ON pharma.pharmaceutical_companies(dgda_license_number);
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_companies_status ON pharma.pharmaceutical_companies(status);
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_companies_compliance ON pharma.pharmaceutical_companies(dgda_compliance_status);

CREATE INDEX IF NOT EXISTS idx_pharmaceutical_products_company ON pharma.pharmaceutical_products(company_id);
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_products_dgda_reg ON pharma.pharmaceutical_products(dgda_registration_number);
CREATE INDEX IF NOT EXISTS idx_pharmaceutical_products_status ON pharma.pharmaceutical_products(status);

CREATE INDEX IF NOT EXISTS idx_users_company ON pharma.users(company_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON pharma.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON pharma.users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON pharma.users(role);

CREATE INDEX IF NOT EXISTS idx_dgda_submissions_company ON compliance.dgda_submissions(company_id);
CREATE INDEX IF NOT EXISTS idx_dgda_submissions_product ON compliance.dgda_submissions(product_id);
CREATE INDEX IF NOT EXISTS idx_dgda_submissions_status ON compliance.dgda_submissions(submission_status);
CREATE INDEX IF NOT EXISTS idx_dgda_submissions_date ON compliance.dgda_submissions(submission_date);

CREATE INDEX IF NOT EXISTS idx_audit_trail_table_record ON audit.audit_trail(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_trail_timestamp ON audit.audit_trail(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_trail_user ON audit.audit_trail(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_pharmaceutical_companies_updated_at BEFORE UPDATE ON pharma.pharmaceutical_companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmaceutical_products_updated_at BEFORE UPDATE ON pharma.pharmaceutical_products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON pharma.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dgda_submissions_updated_at BEFORE UPDATE ON compliance.dgda_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert migration record
INSERT INTO _migration_history (migration_name, checksum, execution_time_ms, status) 
VALUES ('001_railway_initial_setup', 'railway_initial', 0, 'completed')
ON CONFLICT (migration_name) DO NOTHING;

-- Create sample pharmaceutical company data for Bangladesh
INSERT INTO pharma.pharmaceutical_companies (
    company_name, registration_number, dgda_license_number, company_type,
    contact_person, phone, email, address, city, division,
    registration_date, license_expiry_date, status, dgda_compliance_status
) VALUES 
(
    'Square Pharmaceuticals Ltd.', 'SQUARE-001', 'DGDA-MF-001', 'manufacturer',
    'Managing Director', '+880-2-8144400', 'info@squarepharma.com.bd',
    'Square Centre, 48 Mohakhali C/A', 'Dhaka', 'Dhaka',
    '1985-01-01', '2025-12-31', 'active', 'compliant'
),
(
    'Beximco Pharmaceuticals Ltd.', 'BEXIMCO-001', 'DGDA-MF-002', 'manufacturer',
    'Managing Director', '+880-2-9566051', 'info@beximcopharma.com',
    '17 Dhanmondi R/A', 'Dhaka', 'Dhaka',
    '1976-01-01', '2025-12-31', 'active', 'compliant'
),
(
    'Incepta Pharmaceuticals Ltd.', 'INCEPTA-001', 'DGDA-MF-003', 'manufacturer',
    'Managing Director', '+880-2-9143357', 'info@inceptapharma.com',
    '40 Kazi Nazrul Islam Avenue', 'Dhaka', 'Dhaka',
    '1999-01-01', '2025-12-31', 'active', 'compliant'
)
ON CONFLICT (registration_number) DO NOTHING;

COMMIT;
EOF

    echo "$migration_file"
}

# Run migration using Railway CLI
run_railway_migration() {
    local migration_file="$1"
    
    log "INFO" "Running migration on Railway PostgreSQL database..."
    
    if railway connect postgres < "$migration_file"; then
        log "INFO" "Migration completed successfully!"
        return 0
    else
        log "ERROR" "Migration failed!"
        return 1
    fi
}

# Main execution
main() {
    log "INFO" "PharmaFlow Railway Database Migration"
    log "INFO" "Setting up pharmaceutical CRM with DGDA compliance..."
    
    # Create Railway-compatible migration
    local migration_file
    migration_file=$(create_railway_migration)
    
    # Run the migration
    if run_railway_migration "$migration_file"; then
        log "INFO" "Database migration completed successfully!"
        log "INFO" "Pharmaceutical CRM database is ready with DGDA compliance features"
        
        # Clean up
        rm -f "$migration_file"
        
        return 0
    else
        log "ERROR" "Migration failed. Please check the logs."
        return 1
    fi
}

# Run main function
main "$@"