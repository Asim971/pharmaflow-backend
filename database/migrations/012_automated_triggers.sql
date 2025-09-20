-- T002 Database Schema Agent - Automated Triggers and Procedures
-- Phase 7.2: Automated Triggers and Procedures
-- This script implements automated triggers for compliance score updates and Bangladesh phone validation

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Trigger to update compliance scores automatically
CREATE OR REPLACE FUNCTION compliance.update_compliance_score_trigger()
RETURNS TRIGGER AS $$
BEGIN
    -- Update compliance score when status changes
    UPDATE pharma.customer_hierarchy
    SET compliance_score = compliance.calculate_compliance_score(
        CASE
            WHEN TG_OP = 'DELETE' THEN OLD.customer_id
            ELSE NEW.customer_id
        END
    )
    WHERE customer_id = CASE
        WHEN TG_OP = 'DELETE' THEN OLD.customer_id
        ELSE NEW.customer_id
    END;

    RETURN CASE
        WHEN TG_OP = 'DELETE' THEN OLD
        ELSE NEW
    END;
END;
$$ LANGUAGE plpgsql;

-- Apply compliance score trigger
DROP TRIGGER IF EXISTS compliance_status_change_trigger ON pharma.customer_compliance;
CREATE TRIGGER compliance_status_change_trigger
    AFTER INSERT OR UPDATE OR DELETE ON pharma.customer_compliance
    FOR EACH ROW EXECUTE FUNCTION compliance.update_compliance_score_trigger();

-- Trigger to validate Bangladesh phone numbers
CREATE OR REPLACE FUNCTION pharma.validate_phone_format()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.phone IS NOT NULL AND NOT (NEW.phone ~ '^\+880[0-9]{10}$') THEN
        RAISE EXCEPTION 'Invalid Bangladesh phone number format. Expected format: +880XXXXXXXXXX';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply phone validation trigger to users
DROP TRIGGER IF EXISTS validate_user_phone_trigger ON pharma.pharma_users;
CREATE TRIGGER validate_user_phone_trigger
    BEFORE INSERT OR UPDATE ON pharma.pharma_users
    FOR EACH ROW EXECUTE FUNCTION pharma.validate_phone_format();

-- Apply phone validation trigger to customers
DROP TRIGGER IF EXISTS validate_customer_phone_trigger ON pharma.customer_hierarchy;
CREATE TRIGGER validate_customer_phone_trigger
    BEFORE INSERT OR UPDATE ON pharma.customer_hierarchy
    FOR EACH ROW EXECUTE FUNCTION pharma.validate_phone_format();

-- Trigger to validate DGDA license format
CREATE OR REPLACE FUNCTION pharma.validate_dgda_license_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.dgda_license_number IS NOT NULL AND NOT compliance.validate_dgda_license(NEW.dgda_license_number) THEN
        RAISE EXCEPTION 'Invalid DGDA license format. Expected format: DGDA-XXXXXX-YYYY';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply DGDA license validation trigger
DROP TRIGGER IF EXISTS validate_dgda_license_trigger ON pharma.pharmaceutical_companies;
CREATE TRIGGER validate_dgda_license_trigger
    BEFORE INSERT OR UPDATE ON pharma.pharmaceutical_companies
    FOR EACH ROW EXECUTE FUNCTION pharma.validate_dgda_license_trigger();

-- Trigger to validate trade license format
CREATE OR REPLACE FUNCTION pharma.validate_trade_license_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.registration_number IS NOT NULL AND NOT pharma.validate_trade_license(NEW.registration_number) THEN
        RAISE EXCEPTION 'Invalid trade license format. Expected format: TL-XXXXXXXX-YYYY';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trade license validation trigger
DROP TRIGGER IF EXISTS validate_trade_license_trigger ON pharma.customer_hierarchy;
CREATE TRIGGER validate_trade_license_trigger
    BEFORE INSERT OR UPDATE ON pharma.customer_hierarchy
    FOR EACH ROW EXECUTE FUNCTION pharma.validate_trade_license_trigger();

-- Trigger to automatically set submission reference
CREATE OR REPLACE FUNCTION compliance.set_submission_reference()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.submission_reference IS NULL THEN
        NEW.submission_reference := compliance.generate_submission_reference();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply submission reference trigger
DROP TRIGGER IF EXISTS set_submission_reference_trigger ON compliance.dgda_submissions;
CREATE TRIGGER set_submission_reference_trigger
    BEFORE INSERT ON compliance.dgda_submissions
    FOR EACH ROW EXECUTE FUNCTION compliance.set_submission_reference();

-- Trigger to update submission status timestamps
CREATE OR REPLACE FUNCTION compliance.update_submission_status()
RETURNS TRIGGER AS $$
BEGIN
    -- Set submitted timestamp when status changes to submitted
    IF NEW.status = 'submitted' AND (OLD.status IS NULL OR OLD.status != 'submitted') THEN
        NEW.submitted_by := current_setting('app.user_id')::UUID;
    END IF;

    -- Set approved timestamp when status changes to approved
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        NEW.approved_by := current_setting('app.user_id')::UUID;
        NEW.approval_date := CURRENT_DATE;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply submission status trigger
DROP TRIGGER IF EXISTS update_submission_status_trigger ON compliance.dgda_submissions;
CREATE TRIGGER update_submission_status_trigger
    BEFORE UPDATE ON compliance.dgda_submissions
    FOR EACH ROW EXECUTE FUNCTION compliance.update_submission_status();

-- Trigger to log security events
CREATE OR REPLACE FUNCTION pharma.log_security_event()
RETURNS TRIGGER AS $$
BEGIN
    -- Log authentication events
    IF TG_TABLE_NAME = 'pharma_users' AND TG_OP = 'UPDATE' THEN
        IF OLD.last_login IS DISTINCT FROM NEW.last_login THEN
            PERFORM pharma.security_audit_log('user_login', TG_TABLE_NAME, NEW.user_id,
                jsonb_build_object('login_time', NEW.last_login, 'ip_address', inet_client_addr()));
        END IF;
    END IF;

    -- Log sensitive data access
    IF TG_TABLE_NAME = 'sensitive_pharma_data' THEN
        PERFORM pharma.security_audit_log(TG_OP || '_sensitive_data', TG_TABLE_NAME,
            COALESCE(NEW.record_id, OLD.record_id),
            jsonb_build_object('entity_type', COALESCE(NEW.entity_type, OLD.entity_type),
                             'field_name', COALESCE(NEW.field_name, OLD.field_name)));
    END IF;

    RETURN CASE
        WHEN TG_OP = 'DELETE' THEN OLD
        ELSE NEW
    END;
END;
$$ LANGUAGE plpgsql;

-- Apply security logging triggers
DROP TRIGGER IF EXISTS log_user_security_trigger ON pharma.pharma_users;
CREATE TRIGGER log_user_security_trigger
    AFTER UPDATE ON pharma.pharma_users
    FOR EACH ROW EXECUTE FUNCTION pharma.log_security_event();

DROP TRIGGER IF EXISTS log_sensitive_data_trigger ON pharma.sensitive_pharma_data;
CREATE TRIGGER log_sensitive_data_trigger
    AFTER INSERT OR UPDATE OR DELETE ON pharma.sensitive_pharma_data
    FOR EACH ROW EXECUTE FUNCTION pharma.log_security_event();

-- Comments for documentation
COMMENT ON FUNCTION compliance.update_compliance_score_trigger() IS 'Automatically update compliance scores when compliance status changes';
COMMENT ON FUNCTION pharma.validate_phone_format() IS 'Validate Bangladesh phone number format (+880XXXXXXXXXX)';
COMMENT ON FUNCTION pharma.validate_dgda_license_trigger() IS 'Validate DGDA license number format';
COMMENT ON FUNCTION compliance.set_submission_reference() IS 'Automatically generate submission reference numbers';