-- T002 Database Schema Agent - Generic Audit Trigger Implementation
-- Phase 5.2: Generic Audit Trigger Implementation
-- This script implements the generic audit trigger function with regulatory context for pharmaceutical operations

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Generic audit trigger function
CREATE OR REPLACE FUNCTION audit.if_modified_func() RETURNS TRIGGER AS $$
DECLARE
    v_old_data JSONB;
    v_new_data JSONB;
    v_changed_fields JSONB := '{}';
    v_user_id UUID;
    v_regulatory_context JSONB;
BEGIN
    -- Get current user ID from session variable
    BEGIN
        v_user_id := current_setting('app.current_user_id')::UUID;
    EXCEPTION WHEN OTHERS THEN
        v_user_id := NULL;
    END;

    -- Build regulatory context for pharmaceutical operations
    IF TG_TABLE_SCHEMA = 'compliance' THEN
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'regulatory_compliance',
            'table_category', 'dgda_operations',
            'requires_audit_trail', true,
            'dgda_relevance', 'high'
        );
    ELSIF TG_TABLE_SCHEMA = 'pharma' AND TG_TABLE_NAME LIKE 'customer_%' THEN
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'customer_management',
            'table_category', 'business_operations',
            'hierarchy_impact', true,
            'dgda_relevance', 'medium'
        );
    ELSIF TG_TABLE_SCHEMA = 'pharma' AND TG_TABLE_NAME LIKE 'pharma_%' THEN
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'company_operations',
            'table_category', 'core_business',
            'regulatory_impact', true,
            'dgda_relevance', 'high'
        );
    ELSE
        v_regulatory_context := jsonb_build_object(
            'operation_type', 'general_operation',
            'table_category', 'system_operations',
            'dgda_relevance', 'low'
        );
    END IF;

    -- Handle different operations
    IF (TG_OP = 'UPDATE') THEN
        v_old_data := to_jsonb(OLD);
        v_new_data := to_jsonb(NEW);

        -- Calculate changed fields
        SELECT jsonb_object_agg(key, jsonb_build_array(v_old_data->key, v_new_data->key))
        INTO v_changed_fields
        FROM jsonb_object_keys(v_old_data) as key
        WHERE v_old_data->key IS DISTINCT FROM v_new_data->key;

        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, new_data, changed_fields, query_text,
            client_ip, transaction_id, application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'U',
            v_old_data, v_new_data, v_changed_fields, current_query(),
            inet_client_addr(), txid_current(), current_setting('application_name', true),
            v_regulatory_context
        );
        RETURN NEW;

    ELSIF (TG_OP = 'DELETE') THEN
        v_old_data := to_jsonb(OLD);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            original_data, query_text, client_ip, transaction_id,
            application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'D',
            v_old_data, current_query(), inet_client_addr(), txid_current(),
            current_setting('application_name', true), v_regulatory_context
        );
        RETURN OLD;

    ELSIF (TG_OP = 'INSERT') THEN
        v_new_data := to_jsonb(NEW);
        INSERT INTO audit.logged_actions (
            schema_name, table_name, user_id, session_user, action_type,
            new_data, query_text, client_ip, transaction_id,
            application_name, regulatory_context
        ) VALUES (
            TG_TABLE_SCHEMA, TG_TABLE_NAME, v_user_id, session_user, 'I',
            v_new_data, current_query(), inet_client_addr(), txid_current(),
            current_setting('application_name', true), v_regulatory_context
        );
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, audit;

-- Function to apply audit trigger to tables
CREATE OR REPLACE FUNCTION audit.create_audit_trigger(
    target_table TEXT,
    target_schema TEXT DEFAULT 'public'
) RETURNS VOID AS $$
DECLARE
    trigger_name TEXT;
BEGIN
    trigger_name := target_table || '_audit_trigger';

    EXECUTE format('
        DROP TRIGGER IF EXISTS %I ON %I.%I;
        CREATE TRIGGER %I
            AFTER INSERT OR UPDATE OR DELETE ON %I.%I
            FOR EACH ROW EXECUTE FUNCTION audit.if_modified_func();',
        trigger_name, target_schema, target_table,
        trigger_name, target_schema, target_table
    );
END;
$$ LANGUAGE plpgsql;

-- Function to apply audit triggers to all tables in a schema
CREATE OR REPLACE FUNCTION audit.apply_audit_to_schema(target_schema TEXT)
RETURNS VOID AS $$
DECLARE
    table_record RECORD;
BEGIN
    FOR table_record IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = target_schema
        AND tablename NOT LIKE 'logged_actions%'
    LOOP
        PERFORM audit.create_audit_trigger(table_record.tablename, target_schema);
        RAISE NOTICE 'Applied audit trigger to %.%', target_schema, table_record.tablename;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to get audit trail for a specific record
CREATE OR REPLACE FUNCTION audit.get_record_history(
    p_schema_name TEXT,
    p_table_name TEXT,
    p_record_id UUID
) RETURNS TABLE (
    audit_id UUID,
    action_tstamp TIMESTAMP WITH TIME ZONE,
    action_type CHAR(1),
    user_id UUID,
    changed_fields JSONB,
    regulatory_context JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        la.audit_id,
        la.action_tstamp,
        la.action_type,
        la.user_id,
        la.changed_fields,
        la.regulatory_context
    FROM audit.logged_actions la
    WHERE la.schema_name = p_schema_name
    AND la.table_name = p_table_name
    AND (
        (la.action_type = 'I' AND la.new_data->>'id' = p_record_id::TEXT) OR
        (la.action_type = 'U' AND la.new_data->>'id' = p_record_id::TEXT) OR
        (la.action_type = 'D' AND la.original_data->>'id' = p_record_id::TEXT)
    )
    ORDER BY la.action_tstamp DESC;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON FUNCTION audit.if_modified_func() IS 'Generic audit trigger function for all pharmaceutical operations';
COMMENT ON FUNCTION audit.create_audit_trigger(TEXT, TEXT) IS 'Apply audit trigger to a specific table';
COMMENT ON FUNCTION audit.apply_audit_to_schema(TEXT) IS 'Apply audit triggers to all tables in a schema';
COMMENT ON FUNCTION audit.get_record_history(TEXT, TEXT, UUID) IS 'Get complete audit history for a specific record';