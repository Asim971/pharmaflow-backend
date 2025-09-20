-- T002 Database Schema Agent - User Management System
-- Phase 2.2: User Management with Role-Based Access
-- This script creates the user management system with role-based access control

-- Connect to pharmaflow_db
\c pharmaflow_db;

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
    ),
    CONSTRAINT chk_email_format_users CHECK (
        email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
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

-- Indexes for user management
CREATE INDEX CONCURRENTLY idx_pharma_users_company ON pharma.pharma_users(company_id);
CREATE INDEX CONCURRENTLY idx_pharma_users_email ON pharma.pharma_users(email);
CREATE INDEX CONCURRENTLY idx_pharma_users_role ON pharma.pharma_users(role);
CREATE INDEX CONCURRENTLY idx_pharma_users_active ON pharma.pharma_users(is_active) WHERE is_active = true;
CREATE INDEX CONCURRENTLY idx_pharma_users_last_login ON pharma.pharma_users(last_login DESC);

-- Indexes for permissions
CREATE INDEX CONCURRENTLY idx_user_permissions_user ON pharma.user_permissions(user_id);
CREATE INDEX CONCURRENTLY idx_user_permissions_resource ON pharma.user_permissions(resource_type, resource_id);
CREATE INDEX CONCURRENTLY idx_user_permissions_active ON pharma.user_permissions(is_active) WHERE is_active = true;

-- Trigger to automatically update updated_at for users
CREATE TRIGGER update_pharma_users_updated_at
    BEFORE UPDATE ON pharma.pharma_users
    FOR EACH ROW EXECUTE FUNCTION pharma.update_updated_at_column();

-- Function to validate password strength
CREATE OR REPLACE FUNCTION pharma.validate_password_strength(password_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    -- Password must be at least 8 characters, contain uppercase, lowercase, number, and special character
    RETURN length(password_text) >= 8
        AND password_text ~ '[A-Z]'
        AND password_text ~ '[a-z]'
        AND password_text ~ '[0-9]'
        AND password_text ~ '[^A-Za-z0-9]';
END;
$$ LANGUAGE plpgsql;

-- Function to hash password using pgcrypto
CREATE OR REPLACE FUNCTION pharma.hash_password(plain_password TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN crypt(plain_password, gen_salt('bf', 8));
END;
$$ LANGUAGE plpgsql;

-- Function to verify password
CREATE OR REPLACE FUNCTION pharma.verify_password(password_hash TEXT, plain_password TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN password_hash = crypt(plain_password, password_hash);
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE pharma.pharma_users IS 'Pharmaceutical system users with role-based access';
COMMENT ON TABLE pharma.user_permissions IS 'Granular permissions for users on specific resources';
COMMENT ON COLUMN pharma.pharma_users.role IS 'User roles: admin, manager, sales_rep, regulatory_officer';
COMMENT ON COLUMN pharma.pharma_users.phone IS 'Bangladesh phone number in format +880XXXXXXXXXX';