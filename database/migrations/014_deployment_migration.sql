-- T002 Database Schema Agent - Deployment and Migration Strategy
-- Phase 9: Deployment and Migration Strategy
-- This script sets up database migration framework with versioning, rollback capabilities, and deployment strategy

-- Connect to pharmaflow_db
\c pharmaflow_db;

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

-- Migration registry table for rollback SQL
CREATE TABLE IF NOT EXISTS migration_registry (
    migration_name VARCHAR(255) PRIMARY KEY,
    rollback_sql TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Function to register migration with rollback
CREATE OR REPLACE FUNCTION register_migration(
    p_migration_name VARCHAR,
    p_rollback_sql TEXT
) RETURNS VOID AS $$
BEGIN
    INSERT INTO migration_registry (migration_name, rollback_sql)
    VALUES (p_migration_name, p_rollback_sql)
    ON CONFLICT (migration_name) DO UPDATE SET
        rollback_sql = EXCLUDED.rollback_sql;
END;
$$ LANGUAGE plpgsql;

-- Function to get migration status
CREATE OR REPLACE FUNCTION get_migration_status()
RETURNS TABLE(migration_name TEXT, applied BOOLEAN, applied_at TIMESTAMP WITH TIME ZONE) AS $$
BEGIN
    RETURN QUERY
    SELECT
        mr.migration_name,
        CASE WHEN sm.id IS NOT NULL THEN true ELSE false END as applied,
        sm.applied_at
    FROM migration_registry mr
    LEFT JOIN schema_migrations sm ON mr.migration_name = sm.migration_name
    ORDER BY mr.migration_name;
END;
$$ LANGUAGE plpgsql;

-- Function to validate database integrity
CREATE OR REPLACE FUNCTION validate_database_integrity()
RETURNS JSONB AS $$
DECLARE
    result JSONB;
    table_count INTEGER;
    index_count INTEGER;
    constraint_count INTEGER;
    function_count INTEGER;
BEGIN
    -- Count tables
    SELECT COUNT(*) INTO table_count
    FROM information_schema.tables
    WHERE table_schema IN ('pharma', 'audit', 'compliance', 'reporting');

    -- Count indexes
    SELECT COUNT(*) INTO index_count
    FROM pg_indexes
    WHERE schemaname IN ('pharma', 'audit', 'compliance', 'reporting');

    -- Count constraints
    SELECT COUNT(*) INTO constraint_count
    FROM information_schema.table_constraints
    WHERE table_schema IN ('pharma', 'audit', 'compliance', 'reporting');

    -- Count functions
    SELECT COUNT(*) INTO function_count
    FROM information_schema.routines
    WHERE routine_schema IN ('pharma', 'audit', 'compliance', 'reporting')
    AND routine_type = 'FUNCTION';

    result := jsonb_build_object(
        'tables', table_count,
        'indexes', index_count,
        'constraints', constraint_count,
        'functions', function_count,
        'validation_timestamp', CURRENT_TIMESTAMP,
        'status', 'completed'
    );

    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to create database backup script
CREATE OR REPLACE FUNCTION generate_backup_script()
RETURNS TEXT AS $$
DECLARE
    backup_script TEXT := '';
    table_record RECORD;
BEGIN
    backup_script := backup_script || '-- Pharmaceutical CRM Database Backup Script' || E'\n';
    backup_script := backup_script || '-- Generated on: ' || CURRENT_TIMESTAMP || E'\n\n';

    -- Generate pg_dump commands for each schema
    FOR table_record IN
        SELECT schemaname, tablename
        FROM pg_tables
        WHERE schemaname IN ('pharma', 'audit', 'compliance', 'reporting')
        ORDER BY schemaname, tablename
    LOOP
        backup_script := backup_script || 'pg_dump -h localhost -U pharmaflow_user -d pharmaflow_db -t ' ||
                        table_record.schemaname || '.' || table_record.tablename ||
                        ' > ' || table_record.schemaname || '_' || table_record.tablename || '_backup.sql' || E'\n';
    END LOOP;

    RETURN backup_script;
END;
$$ LANGUAGE plpgsql;

-- Function to check system health
CREATE OR REPLACE FUNCTION check_system_health()
RETURNS JSONB AS $$
DECLARE
    result JSONB;
    db_size TEXT;
    connection_count INTEGER;
    active_transactions INTEGER;
BEGIN
    -- Get database size
    SELECT pg_size_pretty(pg_database_size(current_database())) INTO db_size;

    -- Get active connections
    SELECT COUNT(*) INTO connection_count
    FROM pg_stat_activity
    WHERE datname = current_database();

    -- Get active transactions
    SELECT COUNT(*) INTO active_transactions
    FROM pg_stat_activity
    WHERE datname = current_database()
    AND state = 'active';

    result := jsonb_build_object(
        'database_size', db_size,
        'active_connections', connection_count,
        'active_transactions', active_transactions,
        'server_version', version(),
        'check_timestamp', CURRENT_TIMESTAMP
    );

    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE schema_migrations IS 'Tracks applied database migrations with checksums';
COMMENT ON TABLE migration_registry IS 'Registry of migrations with rollback SQL';
COMMENT ON FUNCTION run_migration(VARCHAR, TEXT) IS 'Execute a database migration with error handling';
COMMENT ON FUNCTION rollback_migration(VARCHAR) IS 'Rollback a previously applied migration';
COMMENT ON FUNCTION validate_database_integrity() IS 'Validate database structure and constraints';