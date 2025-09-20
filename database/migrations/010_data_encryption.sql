-- T002 Database Schema Agent - Data Encryption Implementation
-- Phase 6.2: Data Encryption Implementation
-- This script implements data encryption functions and row-level security policies for pharmaceutical data protection

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Sensitive data encryption functions
CREATE OR REPLACE FUNCTION encrypt_sensitive_data(plain_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN encode(encrypt(plain_text::bytea, key_name::bytea, 'aes'), 'hex');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION decrypt_sensitive_data(encrypted_text TEXT, key_name TEXT DEFAULT 'pharma_key')
RETURNS TEXT AS $$
BEGIN
    RETURN convert_from(decrypt(decode(encrypted_text, 'hex'), key_name::bytea, 'aes'), 'utf8');
END;
$$ LANGUAGE plpgsql;

-- Encrypted storage for sensitive pharmaceutical data
CREATE TABLE pharma.sensitive_pharma_data (
    record_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    encrypted_value TEXT NOT NULL,
    encryption_key_version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_entity_field UNIQUE (entity_type, entity_id, field_name)
);

-- Row-level security for pharmaceutical data protection
ALTER TABLE pharma.pharmaceutical_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharma.customer_hierarchy ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance.dgda_submissions ENABLE ROW LEVEL SECURITY;

-- RLS policies for Bangladesh pharmaceutical access control
CREATE POLICY pharma_company_access ON pharma.pharmaceutical_companies
    FOR ALL USING (
        company_id = current_setting('app.company_id')::UUID OR
        current_setting('app.user_role')::TEXT IN ('admin', 'regulatory_officer')
    );

CREATE POLICY customer_hierarchy_access ON pharma.customer_hierarchy
    FOR ALL USING (
        company_id = current_setting('app.company_id')::UUID OR
        current_setting('app.user_role')::TEXT IN ('admin', 'regulatory_officer')
    );

CREATE POLICY dgda_submissions_access ON compliance.dgda_submissions
    FOR ALL USING (
        company_id = current_setting('app.company_id')::UUID OR
        current_setting('app.user_role')::TEXT IN ('admin', 'regulatory_officer') OR
        created_by = current_setting('app.user_id')::UUID
    );

-- Function to set application context
CREATE OR REPLACE FUNCTION pharma.set_app_context(
    p_user_id UUID,
    p_company_id UUID,
    p_user_role TEXT
) RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.user_id', p_user_id::TEXT, false);
    PERFORM set_config('app.company_id', p_company_id::TEXT, false);
    PERFORM set_config('app.user_role', p_user_role, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clear application context
CREATE OR REPLACE FUNCTION pharma.clear_app_context() RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.user_id', '', false);
    PERFORM set_config('app.company_id', '', false);
    PERFORM set_config('app.user_role', '', false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to encrypt sensitive fields automatically
CREATE OR REPLACE FUNCTION pharma.encrypt_field(
    p_entity_type TEXT,
    p_entity_id UUID,
    p_field_name TEXT,
    p_plain_value TEXT
) RETURNS VOID AS $$
DECLARE
    encrypted_val TEXT;
BEGIN
    -- Only encrypt if the field contains sensitive data
    IF p_field_name IN ('password', 'ssn', 'bank_account', 'credit_card', 'medical_record') THEN
        encrypted_val := encrypt_sensitive_data(p_plain_value);
        INSERT INTO pharma.sensitive_pharma_data (
            entity_type, entity_id, field_name, encrypted_value
        ) VALUES (
            p_entity_type, p_entity_id, p_field_name, encrypted_val
        )
        ON CONFLICT (entity_type, entity_id, field_name)
        DO UPDATE SET
            encrypted_value = EXCLUDED.encrypted_value,
            encryption_key_version = pharma.sensitive_pharma_data.encryption_key_version + 1;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to decrypt sensitive fields
CREATE OR REPLACE FUNCTION pharma.decrypt_field(
    p_entity_type TEXT,
    p_entity_id UUID,
    p_field_name TEXT
) RETURNS TEXT AS $$
DECLARE
    encrypted_val TEXT;
BEGIN
    SELECT encrypted_value INTO encrypted_val
    FROM pharma.sensitive_pharma_data
    WHERE entity_type = p_entity_type
    AND entity_id = p_entity_id
    AND field_name = p_field_name;

    IF encrypted_val IS NOT NULL THEN
        RETURN decrypt_sensitive_data(encrypted_val);
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to rotate encryption keys
CREATE OR REPLACE FUNCTION pharma.rotate_encryption_key(
    p_old_key TEXT,
    p_new_key TEXT
) RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER := 0;
BEGIN
    -- Update all encrypted values with new key
    UPDATE pharma.sensitive_pharma_data
    SET encrypted_value = encode(
            encrypt(
                decrypt(decode(encrypted_value, 'hex'), p_old_key::bytea, 'aes'),
                p_new_key::bytea,
                'aes'
            ),
            'hex'
        ),
        encryption_key_version = encryption_key_version + 1
    WHERE encrypted_value IS NOT NULL;

    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Security audit function
CREATE OR REPLACE FUNCTION pharma.security_audit_log(
    p_action TEXT,
    p_table_name TEXT,
    p_record_id UUID,
    p_details JSONB DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    INSERT INTO audit.logged_actions (
        schema_name, table_name, user_id, action_type,
        new_data, regulatory_context
    ) VALUES (
        'pharma', p_table_name, current_setting('app.user_id')::UUID, 'S',
        jsonb_build_object(
            'security_action', p_action,
            'record_id', p_record_id,
            'details', p_details,
            'client_ip', inet_client_addr(),
            'timestamp', CURRENT_TIMESTAMP
        ),
        jsonb_build_object(
            'operation_type', 'security_operation',
            'security_level', 'high',
            'dgda_relevance', 'high'
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON TABLE pharma.sensitive_pharma_data IS 'Encrypted storage for sensitive pharmaceutical data';
COMMENT ON FUNCTION encrypt_sensitive_data(TEXT, TEXT) IS 'Encrypt sensitive data using AES encryption';
COMMENT ON FUNCTION decrypt_sensitive_data(TEXT, TEXT) IS 'Decrypt sensitive data using AES decryption';
COMMENT ON FUNCTION pharma.set_app_context(UUID, UUID, TEXT) IS 'Set application context for RLS policies';
COMMENT ON FUNCTION pharma.encrypt_field(TEXT, UUID, TEXT, TEXT) IS 'Automatically encrypt sensitive fields';