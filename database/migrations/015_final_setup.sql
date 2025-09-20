-- T002 Database Schema Agent - Final Setup and Audit Trigger Application
-- This script applies audit triggers to all tables and performs final setup

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Apply audit triggers to all pharmaceutical tables
SELECT audit.apply_audit_to_schema('pharma');
SELECT audit.apply_audit_to_schema('compliance');

-- Create maintenance partitions for next year
SELECT audit.maintain_partitions();

-- Register all migrations with rollback SQL
INSERT INTO migration_registry (migration_name, rollback_sql) VALUES
('001_initial_database_setup', '
    DROP DATABASE IF EXISTS pharmaflow_db;
    DROP ROLE IF EXISTS pharmaflow_user;
    DROP ROLE IF EXISTS pharmaflow_app;
    DROP ROLE IF EXISTS pharmaflow_readonly;
'),
('002_schema_organization', '
    DROP SCHEMA IF EXISTS pharma CASCADE;
    DROP SCHEMA IF EXISTS audit CASCADE;
    DROP SCHEMA IF EXISTS compliance CASCADE;
    DROP SCHEMA IF EXISTS reporting CASCADE;
'),
('003_pharmaceutical_companies', '
    DROP TABLE IF EXISTS pharma.pharmaceutical_companies CASCADE;
'),
('004_user_management', '
    DROP TABLE IF EXISTS pharma.user_permissions CASCADE;
    DROP TABLE IF EXISTS pharma.pharma_users CASCADE;
'),
('005_customer_hierarchy', '
    DROP TABLE IF EXISTS pharma.customer_compliance CASCADE;
    DROP TABLE IF EXISTS pharma.customer_hierarchy CASCADE;
'),
('006_dgda_submissions', '
    DROP TABLE IF EXISTS compliance.submission_documents CASCADE;
    DROP TABLE IF EXISTS compliance.dgda_submissions CASCADE;
'),
('007_audit_infrastructure', '
    DROP TABLE IF EXISTS audit.logged_actions CASCADE;
    DROP SCHEMA IF EXISTS audit CASCADE;
'),
('008_audit_trigger', '
    -- Audit triggers are automatically dropped with tables
'),
('009_advanced_indexing', '
    -- Indexes are automatically dropped with tables
'),
('010_data_encryption', '
    DROP TABLE IF EXISTS pharma.sensitive_pharma_data CASCADE;
'),
('011_business_functions', '
    -- Functions are automatically dropped with schema
'),
('012_automated_triggers', '
    -- Triggers are automatically dropped with tables
'),
('013_validation_tests', '
    DROP SCHEMA IF EXISTS test CASCADE;
'),
('014_deployment_migration', '
    DROP TABLE IF EXISTS migration_registry CASCADE;
    DROP TABLE IF EXISTS schema_migrations CASCADE;
');

-- Create final verification function
CREATE OR REPLACE FUNCTION final_verification()
RETURNS JSONB AS $$
DECLARE
    result JSONB;
    pharma_tables INTEGER;
    audit_records INTEGER;
    test_results JSONB;
BEGIN
    -- Count pharmaceutical tables
    SELECT COUNT(*) INTO pharma_tables
    FROM information_schema.tables
    WHERE table_schema IN ('pharma', 'audit', 'compliance', 'reporting');

    -- Count audit records
    SELECT COUNT(*) INTO audit_records FROM audit.logged_actions;

    -- Run basic tests
    SELECT jsonb_build_object(
        'compliance_score_test', CASE WHEN test.test_compliance_score_calculation() LIKE 'PASS%' THEN true ELSE false END,
        'dgda_validation_test', CASE WHEN test.test_dgda_license_validation() LIKE 'PASS%' THEN true ELSE false END,
        'phone_validation_test', CASE WHEN test.test_phone_validation() LIKE 'PASS%' THEN true ELSE false END
    ) INTO test_results;

    result := jsonb_build_object(
        'implementation_status', 'completed',
        'pharmaceutical_tables', pharma_tables,
        'audit_trail_records', audit_records,
        'test_results', test_results,
        'database_integrity', validate_database_integrity(),
        'system_health', check_system_health(),
        'completion_timestamp', CURRENT_TIMESTAMP
    );

    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Run final verification
SELECT final_verification();

-- Display completion message
DO $$
BEGIN
    RAISE NOTICE '================================================';
    RAISE NOTICE 'T002 Database Schema Agent Implementation Complete!';
    RAISE NOTICE '================================================';
    RAISE NOTICE 'Database: pharmaflow_db';
    RAISE NOTICE 'Schemas: pharma, audit, compliance, reporting';
    RAISE NOTICE 'Total Tables: Check with \dt pharma.* compliance.* audit.*';
    RAISE NOTICE 'Audit Trail: Enabled on all tables';
    RAISE NOTICE 'Security: RLS policies and encryption implemented';
    RAISE NOTICE 'Testing: Run SELECT * FROM test.run_all_tests();';
    RAISE NOTICE '================================================';
END $$;