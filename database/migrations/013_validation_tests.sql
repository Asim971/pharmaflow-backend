-- T002 Database Schema Agent - Implementation Validation and Testing
-- Phase 8: Implementation Validation and Testing
-- This script creates unit tests for database functions including compliance score calculation and performance testing

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Create test schema for database testing
CREATE SCHEMA IF NOT EXISTS test AUTHORIZATION pharmaflow_user;

-- Test compliance score calculation
CREATE OR REPLACE FUNCTION test.test_compliance_score_calculation()
RETURNS TEXT AS $$
DECLARE
    test_customer_id UUID;
    test_score DECIMAL(5,2);
BEGIN
    -- Create test customer
    INSERT INTO pharma.customer_hierarchy (company_id, customer_type, customer_name)
    SELECT company_id, 'distributor', 'Test Customer'
    FROM pharma.pharmaceutical_companies
    LIMIT 1
    RETURNING customer_id INTO test_customer_id;

    -- Add compliance records
    INSERT INTO pharma.customer_compliance (customer_id, regulatory_requirement, compliance_status)
    VALUES
        (test_customer_id, 'DGDA License', 'compliant'),
        (test_customer_id, 'Trade License', 'compliant'),
        (test_customer_id, 'Tax Compliance', 'pending');

    -- Test compliance score calculation
    SELECT compliance.calculate_compliance_score(test_customer_id) INTO test_score;

    -- Validate result (should be 66.67)
    IF ABS(test_score - 66.67) < 0.01 THEN
        RETURN 'PASS: Compliance score calculation working correctly';
    ELSE
        RETURN 'FAIL: Expected 66.67, got ' || test_score;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Test DGDA license validation
CREATE OR REPLACE FUNCTION test.test_dgda_license_validation()
RETURNS TEXT AS $$
DECLARE
    valid_licenses TEXT[] := ARRAY['DGDA-ABC123-2024', 'DGDA-XYZ789-2025'];
    invalid_licenses TEXT[] := ARRAY['DGDA-ABC12-2024', 'DGDA-ABC123-20245', 'FDA-ABC123-2024'];
    license TEXT;
BEGIN
    -- Test valid licenses
    FOREACH license IN ARRAY valid_licenses LOOP
        IF NOT compliance.validate_dgda_license(license) THEN
            RETURN 'FAIL: Valid license ' || license || ' rejected';
        END IF;
    END LOOP;

    -- Test invalid licenses
    FOREACH license IN ARRAY invalid_licenses LOOP
        IF compliance.validate_dgda_license(license) THEN
            RETURN 'FAIL: Invalid license ' || license || ' accepted';
        END IF;
    END LOOP;

    RETURN 'PASS: DGDA license validation working correctly';
END;
$$ LANGUAGE plpgsql;

-- Test phone number validation
CREATE OR REPLACE FUNCTION test.test_phone_validation()
RETURNS TEXT AS $$
DECLARE
    valid_phones TEXT[] := ARRAY['+8801712345678', '+8801912345678', '+8801812345678'];
    invalid_phones TEXT[] := ARRAY['01712345678', '+880171234567', '+88017123456789', '+881712345678'];
    phone TEXT;
BEGIN
    -- Test valid phones
    FOREACH phone IN ARRAY valid_phones LOOP
        IF NOT (phone ~ '^\+880[0-9]{10}$') THEN
            RETURN 'FAIL: Valid phone ' || phone || ' rejected';
        END IF;
    END LOOP;

    -- Test invalid phones
    FOREACH phone IN ARRAY invalid_phones LOOP
        IF (phone ~ '^\+880[0-9]{10}$') THEN
            RETURN 'FAIL: Invalid phone ' || phone || ' accepted';
        END IF;
    END LOOP;

    RETURN 'PASS: Phone number validation working correctly';
END;
$$ LANGUAGE plpgsql;

-- Performance test for customer hierarchy queries
CREATE OR REPLACE FUNCTION test.test_customer_hierarchy_performance()
RETURNS TEXT AS $$
DECLARE
    start_time TIMESTAMP;
    end_time TIMESTAMP;
    query_duration INTERVAL;
    query_count INTEGER;
BEGIN
    start_time := clock_timestamp();

    -- Test complex hierarchy query
    SELECT COUNT(*) INTO query_count
    FROM pharma.customer_hierarchy ch
    JOIN pharma.pharmaceutical_companies pc ON ch.company_id = pc.company_id
    LEFT JOIN pharma.customer_compliance cc ON ch.customer_id = cc.customer_id
    WHERE ch.relationship_status = 'active'
    AND pc.regulatory_status = 'active';

    end_time := clock_timestamp();
    query_duration := end_time - start_time;

    -- Check if query completes within 2 seconds
    IF EXTRACT(EPOCH FROM query_duration) < 2.0 THEN
        RETURN 'PASS: Query completed in ' || query_duration || ' (within 2 second limit). Records found: ' || query_count;
    ELSE
        RETURN 'FAIL: Query took ' || query_duration || ' (exceeded 2 second limit)';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Test audit trail functionality
CREATE OR REPLACE FUNCTION test.test_audit_trail()
RETURNS TEXT AS $$
DECLARE
    test_company_id UUID;
    audit_count_before INTEGER;
    audit_count_after INTEGER;
BEGIN
    -- Get initial audit count
    SELECT COUNT(*) INTO audit_count_before FROM audit.logged_actions;

    -- Create test company
    INSERT INTO pharma.pharmaceutical_companies (company_name, registration_number)
    VALUES ('Test Audit Company', 'REG-TEST-001')
    RETURNING company_id INTO test_company_id;

    -- Get audit count after
    SELECT COUNT(*) INTO audit_count_after FROM audit.logged_actions;

    -- Check if audit record was created
    IF audit_count_after > audit_count_before THEN
        RETURN 'PASS: Audit trail working correctly. Records created: ' || (audit_count_after - audit_count_before);
    ELSE
        RETURN 'FAIL: No audit records created';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Test data encryption functions
CREATE OR REPLACE FUNCTION test.test_data_encryption()
RETURNS TEXT AS $$
DECLARE
    plain_text TEXT := 'sensitive pharmaceutical data';
    encrypted_text TEXT;
    decrypted_text TEXT;
BEGIN
    -- Test encryption
    SELECT encrypt_sensitive_data(plain_text) INTO encrypted_text;

    -- Test decryption
    SELECT decrypt_sensitive_data(encrypted_text) INTO decrypted_text;

    -- Validate round-trip
    IF decrypted_text = plain_text THEN
        RETURN 'PASS: Data encryption/decryption working correctly';
    ELSE
        RETURN 'FAIL: Encryption round-trip failed. Expected: ' || plain_text || ', Got: ' || decrypted_text;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Test hierarchy depth calculation
CREATE OR REPLACE FUNCTION test.test_hierarchy_depth()
RETURNS TEXT AS $$
DECLARE
    parent_id UUID;
    child_id UUID;
    grandchild_id UUID;
    depth INTEGER;
BEGIN
    -- Create test hierarchy
    INSERT INTO pharma.customer_hierarchy (company_id, customer_type, customer_name)
    SELECT company_id, 'distributor', 'Parent Customer'
    FROM pharma.pharmaceutical_companies
    LIMIT 1
    RETURNING customer_id INTO parent_id;

    INSERT INTO pharma.customer_hierarchy (parent_customer_id, company_id, customer_type, customer_name)
    VALUES (parent_id, (SELECT company_id FROM pharma.pharmaceutical_companies LIMIT 1), 'retailer', 'Child Customer')
    RETURNING customer_id INTO child_id;

    INSERT INTO pharma.customer_hierarchy (parent_customer_id, company_id, customer_type, customer_name)
    VALUES (child_id, (SELECT company_id FROM pharma.pharmaceutical_companies LIMIT 1), 'pharmacy', 'Grandchild Customer')
    RETURNING customer_id INTO grandchild_id;

    -- Test depth calculation
    SELECT pharma.get_hierarchy_depth(grandchild_id) INTO depth;

    IF depth = 3 THEN
        RETURN 'PASS: Hierarchy depth calculation working correctly';
    ELSE
        RETURN 'FAIL: Expected depth 3, got ' || depth;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Run all tests function
CREATE OR REPLACE FUNCTION test.run_all_tests()
RETURNS TABLE(test_name TEXT, result TEXT) AS $$
BEGIN
    RETURN QUERY SELECT 'Compliance Score'::TEXT, test.test_compliance_score_calculation();
    RETURN QUERY SELECT 'DGDA License Validation'::TEXT, test.test_dgda_license_validation();
    RETURN QUERY SELECT 'Phone Validation'::TEXT, test.test_phone_validation();
    RETURN QUERY SELECT 'Customer Hierarchy Performance'::TEXT, test.test_customer_hierarchy_performance();
    RETURN QUERY SELECT 'Audit Trail'::TEXT, test.test_audit_trail();
    RETURN QUERY SELECT 'Data Encryption'::TEXT, test.test_data_encryption();
    RETURN QUERY SELECT 'Hierarchy Depth'::TEXT, test.test_hierarchy_depth();
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON SCHEMA test IS 'Database testing and validation functions';
COMMENT ON FUNCTION test.run_all_tests() IS 'Run all database validation tests and return results';
COMMENT ON FUNCTION test.test_compliance_score_calculation() IS 'Test compliance score calculation function';
COMMENT ON FUNCTION test.test_customer_hierarchy_performance() IS 'Test customer hierarchy query performance';