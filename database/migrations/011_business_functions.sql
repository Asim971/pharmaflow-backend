-- T002 Database Schema Agent - Pharmaceutical Business Functions
-- Phase 7.1: Pharmaceutical Business Functions
-- This script creates pharmaceutical business functions for hierarchy depth, compliance scoring, and DGDA validation

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- Function to calculate customer hierarchy depth
CREATE OR REPLACE FUNCTION pharma.get_hierarchy_depth(customer_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    depth INTEGER := 0;
    current_id UUID := customer_uuid;
BEGIN
    WHILE current_id IS NOT NULL LOOP
        depth := depth + 1;
        SELECT parent_customer_id INTO current_id
        FROM pharma.customer_hierarchy
        WHERE customer_id = current_id;
    END LOOP;
    RETURN depth;
END;
$$ LANGUAGE plpgsql;

-- Function to validate DGDA license format
CREATE OR REPLACE FUNCTION compliance.validate_dgda_license(license_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN license_text ~ '^DGDA-[A-Z0-9]{6}-[0-9]{4}$';
END;
$$ LANGUAGE plpgsql;

-- Function to calculate compliance score
CREATE OR REPLACE FUNCTION compliance.calculate_compliance_score(customer_uuid UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    total_requirements INTEGER;
    compliant_requirements INTEGER;
    score DECIMAL(5,2);
BEGIN
    SELECT COUNT(*), COUNT(CASE WHEN compliance_status = 'compliant' THEN 1 END)
    INTO total_requirements, compliant_requirements
    FROM pharma.customer_compliance
    WHERE customer_id = customer_uuid;

    IF total_requirements = 0 THEN
        RETURN 100.00;
    END IF;

    score := (compliant_requirements::DECIMAL / total_requirements::DECIMAL) * 100;
    RETURN ROUND(score, 2);
END;
$$ LANGUAGE plpgsql;

-- Function to get customer hierarchy path
CREATE OR REPLACE FUNCTION pharma.get_hierarchy_path(customer_uuid UUID)
RETURNS TEXT AS $$
DECLARE
    path TEXT := '';
    current_id UUID := customer_uuid;
    customer_name TEXT;
BEGIN
    WHILE current_id IS NOT NULL LOOP
        SELECT customer_name, parent_customer_id INTO customer_name, current_id
        FROM pharma.customer_hierarchy
        WHERE customer_id = current_id;

        IF path = '' THEN
            path := customer_name;
        ELSE
            path := customer_name || ' > ' || path;
        END IF;
    END LOOP;
    RETURN path;
END;
$$ LANGUAGE plpgsql;

-- Function to validate Bangladesh trade license format
CREATE OR REPLACE FUNCTION pharma.validate_trade_license(license_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN license_text ~ '^TL-[0-9]{8}-[0-9]{4}$';
END;
$$ LANGUAGE plpgsql;

-- Function to calculate submission processing time
CREATE OR REPLACE FUNCTION compliance.get_submission_processing_time(submission_uuid UUID)
RETURNS INTERVAL AS $$
DECLARE
    submit_date TIMESTAMP WITH TIME ZONE;
    approval_date TIMESTAMP WITH TIME ZONE;
BEGIN
    SELECT submission_date, approval_date INTO submit_date, approval_date
    FROM compliance.dgda_submissions
    WHERE submission_id = submission_uuid;

    IF approval_date IS NULL THEN
        RETURN CURRENT_TIMESTAMP - submit_date;
    ELSE
        RETURN approval_date - submit_date;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to get company compliance status summary
CREATE OR REPLACE FUNCTION compliance.get_company_compliance_summary(company_uuid UUID)
RETURNS JSONB AS $$
DECLARE
    result JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total_submissions', COUNT(*),
        'approved_submissions', COUNT(CASE WHEN status = 'approved' THEN 1 END),
        'pending_submissions', COUNT(CASE WHEN status = 'under_review' THEN 1 END),
        'rejected_submissions', COUNT(CASE WHEN status = 'rejected' THEN 1 END),
        'avg_processing_days', AVG(EXTRACT(EPOCH FROM (approval_date - submission_date))/86400),
        'compliance_rate', ROUND(
            COUNT(CASE WHEN status = 'approved' THEN 1 END)::DECIMAL /
            NULLIF(COUNT(*), 0) * 100, 2
        )
    ) INTO result
    FROM compliance.dgda_submissions
    WHERE company_id = company_uuid;

    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to check regulatory deadline compliance
CREATE OR REPLACE FUNCTION compliance.check_deadline_compliance(submission_uuid UUID)
RETURNS TEXT AS $$
DECLARE
    deadline DATE;
    processing_days INTEGER;
BEGIN
    SELECT review_deadline, EXTRACT(DAY FROM (CURRENT_DATE - submission_date))
    INTO deadline, processing_days
    FROM compliance.dgda_submissions
    WHERE submission_id = submission_uuid;

    IF deadline IS NULL THEN
        RETURN 'no_deadline_set';
    ELSIF CURRENT_DATE <= deadline THEN
        RETURN 'compliant';
    ELSIF CURRENT_DATE <= deadline + INTERVAL '30 days' THEN
        RETURN 'warning';
    ELSE
        RETURN 'overdue';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to generate compliance report
CREATE OR REPLACE FUNCTION reporting.generate_compliance_report(
    p_company_id UUID DEFAULT NULL,
    p_start_date DATE DEFAULT CURRENT_DATE - INTERVAL '30 days',
    p_end_date DATE DEFAULT CURRENT_DATE
) RETURNS JSONB AS $$
DECLARE
    report JSONB;
BEGIN
    SELECT jsonb_build_object(
        'report_period', jsonb_build_object('start', p_start_date, 'end', p_end_date),
        'summary', jsonb_build_object(
            'total_companies', COUNT(DISTINCT pc.company_id),
            'active_companies', COUNT(DISTINCT CASE WHEN pc.regulatory_status = 'active' THEN pc.company_id END),
            'total_submissions', COUNT(ds.submission_id),
            'approved_submissions', COUNT(CASE WHEN ds.status = 'approved' THEN 1 END),
            'pending_submissions', COUNT(CASE WHEN ds.status = 'under_review' THEN 1 END)
        ),
        'company_details', COALESCE(
            jsonb_agg(
                jsonb_build_object(
                    'company_id', pc.company_id,
                    'company_name', pc.company_name,
                    'regulatory_status', pc.regulatory_status,
                    'submissions_count', COUNT(ds.submission_id),
                    'approved_count', COUNT(CASE WHEN ds.status = 'approved' THEN 1 END)
                )
            ), '[]'::jsonb
        )
    ) INTO report
    FROM pharma.pharmaceutical_companies pc
    LEFT JOIN compliance.dgda_submissions ds ON pc.company_id = ds.company_id
        AND ds.submission_date BETWEEN p_start_date AND p_end_date
    WHERE (p_company_id IS NULL OR pc.company_id = p_company_id);

    RETURN report;
END;
$$ LANGUAGE plpgsql;

-- Comments for documentation
COMMENT ON FUNCTION pharma.get_hierarchy_depth(UUID) IS 'Calculate the depth level of a customer in the hierarchy';
COMMENT ON FUNCTION compliance.validate_dgda_license(TEXT) IS 'Validate DGDA license number format';
COMMENT ON FUNCTION compliance.calculate_compliance_score(UUID) IS 'Calculate compliance score for a customer (0-100)';
COMMENT ON FUNCTION pharma.get_hierarchy_path(UUID) IS 'Get the full hierarchy path for a customer';
COMMENT ON FUNCTION compliance.get_company_compliance_summary(UUID) IS 'Get comprehensive compliance summary for a company';