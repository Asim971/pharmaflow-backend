-- T002 Database Schema Agent - Comprehensive Audit Trail System
-- Phase 5.1: Audit Infrastructure Setup
-- This script sets up comprehensive audit trail infrastructure with partitioned tables for performance

-- Connect to pharmaflow_db
\c pharmaflow_db;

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

-- Create monthly partitions for current year (2025)
CREATE TABLE audit.logged_actions_2025_01 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE audit.logged_actions_2025_02 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
CREATE TABLE audit.logged_actions_2025_03 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-03-01') TO ('2025-04-01');
CREATE TABLE audit.logged_actions_2025_04 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');
CREATE TABLE audit.logged_actions_2025_05 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');
CREATE TABLE audit.logged_actions_2025_06 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');
CREATE TABLE audit.logged_actions_2025_07 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-07-01') TO ('2025-08-01');
CREATE TABLE audit.logged_actions_2025_08 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');
CREATE TABLE audit.logged_actions_2025_09 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');
CREATE TABLE audit.logged_actions_2025_10 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
CREATE TABLE audit.logged_actions_2025_11 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
CREATE TABLE audit.logged_actions_2025_12 PARTITION OF audit.logged_actions
    FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');

-- Performance indexes for audit queries
CREATE INDEX CONCURRENTLY idx_audit_schema_table ON audit.logged_actions(schema_name, table_name);
CREATE INDEX CONCURRENTLY idx_audit_action_tstamp ON audit.logged_actions(action_tstamp DESC);
CREATE INDEX CONCURRENTLY idx_audit_user ON audit.logged_actions(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX CONCURRENTLY idx_audit_action_type ON audit.logged_actions(action_type);
CREATE INDEX CONCURRENTLY idx_audit_transaction ON audit.logged_actions(transaction_id);
CREATE INDEX CONCURRENTLY idx_audit_partition_date ON audit.logged_actions(partition_date);

-- Partial indexes for specific audit patterns
CREATE INDEX CONCURRENTLY idx_audit_pharma_operations ON audit.logged_actions(schema_name, table_name, action_tstamp DESC)
    WHERE schema_name = 'pharma';
CREATE INDEX CONCURRENTLY idx_audit_compliance_operations ON audit.logged_actions(schema_name, table_name, action_tstamp DESC)
    WHERE schema_name = 'compliance';

-- Function to create monthly partitions automatically
CREATE OR REPLACE FUNCTION audit.create_monthly_partition(target_date DATE)
RETURNS VOID AS $$
DECLARE
    partition_name TEXT;
    start_date DATE;
    end_date DATE;
BEGIN
    start_date := date_trunc('month', target_date);
    end_date := start_date + INTERVAL '1 month';
    partition_name := 'logged_actions_' || to_char(start_date, 'YYYY_MM');

    -- Check if partition already exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_inherits i
        JOIN pg_class c ON i.inhrelid = c.oid
        WHERE c.relname = partition_name
    ) THEN
        EXECUTE format('
            CREATE TABLE audit.%I PARTITION OF audit.logged_actions
            FOR VALUES FROM (%L) TO (%L)',
            partition_name, start_date, end_date
        );

        RAISE NOTICE 'Created partition: %', partition_name;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to maintain partitions (create future partitions)
CREATE OR REPLACE FUNCTION audit.maintain_partitions()
RETURNS VOID AS $$
DECLARE
    current_date DATE := CURRENT_DATE;
    future_date DATE;
    i INTEGER;
BEGIN
    -- Create partitions for next 12 months
    FOR i IN 0..11 LOOP
        future_date := current_date + (i || ' months')::INTERVAL;
        PERFORM audit.create_monthly_partition(future_date);
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE audit.logged_actions IS 'Comprehensive audit trail for all pharmaceutical operations';
COMMENT ON COLUMN audit.logged_actions.regulatory_context IS 'DGDA compliance context for regulatory operations';
COMMENT ON COLUMN audit.logged_actions.changed_fields IS 'JSON object showing only the fields that changed in updates';