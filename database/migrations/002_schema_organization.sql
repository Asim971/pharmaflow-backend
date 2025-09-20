-- T002 Database Schema Agent - Schema Organization
-- Phase 1.2: Schema Organization
-- This script creates the pharmaceutical schema structure with proper permissions

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Create pharmaceutical schema structure
CREATE SCHEMA IF NOT EXISTS pharma AUTHORIZATION pharmaflow_user;
CREATE SCHEMA IF NOT EXISTS audit AUTHORIZATION pharmaflow_user;
CREATE SCHEMA IF NOT EXISTS compliance AUTHORIZATION pharmaflow_user;
CREATE SCHEMA IF NOT EXISTS reporting AUTHORIZATION pharmaflow_user;

-- Grant permissions to application roles
GRANT USAGE ON SCHEMA pharma TO pharmaflow_app;
GRANT USAGE ON SCHEMA audit TO pharmaflow_app;
GRANT USAGE ON SCHEMA compliance TO pharmaflow_app;
GRANT USAGE ON SCHEMA reporting TO pharmaflow_readonly;

-- Grant create permissions for development
GRANT CREATE ON SCHEMA pharma TO pharmaflow_user;
GRANT CREATE ON SCHEMA audit TO pharmaflow_user;
GRANT CREATE ON SCHEMA compliance TO pharmaflow_user;
GRANT CREATE ON SCHEMA reporting TO pharmaflow_user;

-- Set default privileges for pharma schema
ALTER DEFAULT PRIVILEGES IN SCHEMA pharma GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO pharmaflow_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA pharma GRANT USAGE ON SEQUENCES TO pharmaflow_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA pharma GRANT EXECUTE ON FUNCTIONS TO pharmaflow_app;

-- Set default privileges for audit schema
ALTER DEFAULT PRIVILEGES IN SCHEMA audit GRANT SELECT, INSERT ON TABLES TO pharmaflow_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA audit GRANT USAGE ON SEQUENCES TO pharmaflow_app;

-- Set default privileges for compliance schema
ALTER DEFAULT PRIVILEGES IN SCHEMA compliance GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO pharmaflow_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA compliance GRANT USAGE ON SEQUENCES TO pharmaflow_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA compliance GRANT EXECUTE ON FUNCTIONS TO pharmaflow_app;

-- Set default privileges for reporting schema (read-only)
ALTER DEFAULT PRIVILEGES IN SCHEMA reporting GRANT SELECT ON TABLES TO pharmaflow_readonly;

-- Create indexes for better performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pharma_tables_schema ON pg_tables (schemaname, tablename) WHERE schemaname IN ('pharma', 'audit', 'compliance', 'reporting');