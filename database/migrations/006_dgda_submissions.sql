-- T002 Database Schema Agent - DGDA Compliance Infrastructure
-- Phase 4.1: Regulatory Submissions Tracking
-- This script creates DGDA drug registration submissions tracking with Bangladesh reference format validation

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- DGDA drug registration submissions
CREATE TABLE compliance.dgda_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES pharma.pharmaceutical_companies(company_id) NOT NULL,
    submission_type VARCHAR(100) NOT NULL,
    drug_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255),
    therapeutic_category VARCHAR(100),
    submission_reference VARCHAR(100) UNIQUE NOT NULL,
    dgda_reference_number VARCHAR(100),
    submission_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    assigned_officer VARCHAR(255),
    review_deadline DATE,
    approval_date DATE,
    rejection_reason TEXT,
    created_by UUID REFERENCES pharma.pharma_users(user_id) NOT NULL,
    submitted_by UUID REFERENCES pharma.pharma_users(user_id),
    approved_by UUID REFERENCES pharma.pharma_users(user_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Bangladesh DGDA reference format validation
    CONSTRAINT chk_dgda_reference_format CHECK (
        dgda_reference_number IS NULL OR
        dgda_reference_number ~ '^DGDA-[0-9]{4}-[A-Z0-9]{6}$'
    ),
    CONSTRAINT chk_submission_reference_format CHECK (
        submission_reference ~ '^[A-Z0-9]{8}-[0-9]{4}$'
    ),
    CONSTRAINT chk_review_deadline_after_submission CHECK (
        review_deadline IS NULL OR review_deadline >= submission_date
    ),
    CONSTRAINT chk_approval_date_after_submission CHECK (
        approval_date IS NULL OR approval_date >= submission_date
    )
);

-- Submission documents with secure storage
CREATE TABLE compliance.submission_documents (
    document_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES compliance.dgda_submissions(submission_id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL,
    document_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES pharma.pharma_users(user_id) NOT NULL,
    version_number INTEGER DEFAULT 1,
    is_current_version BOOLEAN DEFAULT true,
    checksum VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- File integrity constraints
    CONSTRAINT chk_file_size_limit CHECK (file_size <= 52428800), -- 50MB limit
    CONSTRAINT chk_checksum_format CHECK (length(checksum) = 128),
    CONSTRAINT chk_mime_type_allowed CHECK (
        mime_type IN ('application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                     'image/jpeg', 'image/png', 'image/gif', 'text/plain', 'application/zip')
    )
);

-- Indexes for DGDA submissions
CREATE INDEX CONCURRENTLY idx_dgda_submissions_company ON compliance.dgda_submissions(company_id);
CREATE INDEX CONCURRENTLY idx_dgda_submissions_status ON compliance.dgda_submissions(status);
CREATE INDEX CONCURRENTLY idx_dgda_submissions_submission_date ON compliance.dgda_submissions(submission_date DESC);
CREATE INDEX CONCURRENTLY idx_dgda_submissions_dgda_reference ON compliance.dgda_submissions(dgda_reference_number) WHERE dgda_reference_number IS NOT NULL;
CREATE INDEX CONCURRENTLY idx_dgda_submissions_created_by ON compliance.dgda_submissions(created_by);
CREATE INDEX CONCURRENTLY idx_dgda_submissions_review_deadline ON compliance.dgda_submissions(review_deadline) WHERE status = 'under_review';

-- Indexes for submission documents
CREATE INDEX CONCURRENTLY idx_submission_documents_submission ON compliance.submission_documents(submission_id);
CREATE INDEX CONCURRENTLY idx_submission_documents_uploaded_by ON compliance.submission_documents(uploaded_by);
CREATE INDEX CONCURRENTLY idx_submission_documents_current_version ON compliance.submission_documents(submission_id, version_number DESC) WHERE is_current_version = true;

-- Partial indexes for active submissions
CREATE INDEX CONCURRENTLY idx_active_submissions ON compliance.dgda_submissions(company_id, status, submission_date DESC)
    WHERE status IN ('draft', 'submitted', 'under_review');

-- Function to generate submission reference number
CREATE OR REPLACE FUNCTION compliance.generate_submission_reference()
RETURNS TEXT AS $$
DECLARE
    ref_number TEXT;
    counter INTEGER := 1;
BEGIN
    LOOP
        ref_number := 'SUB-' || to_char(CURRENT_DATE, 'YYYY') || '-' || LPAD(counter::TEXT, 4, '0');
        EXIT WHEN NOT EXISTS (SELECT 1 FROM compliance.dgda_submissions WHERE submission_reference = ref_number);
        counter := counter + 1;
        IF counter > 9999 THEN
            RAISE EXCEPTION 'Unable to generate unique submission reference for today';
        END IF;
    END LOOP;
    RETURN ref_number;
END;
$$ LANGUAGE plpgsql;

-- Function to validate DGDA reference format
CREATE OR REPLACE FUNCTION compliance.validate_dgda_reference(ref_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN ref_text ~ '^DGDA-[0-9]{4}-[A-Z0-9]{6}$';
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at for submissions
CREATE TRIGGER update_dgda_submissions_updated_at
    BEFORE UPDATE ON compliance.dgda_submissions
    FOR EACH ROW EXECUTE FUNCTION pharma.update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE compliance.dgda_submissions IS 'DGDA drug registration submissions tracking';
COMMENT ON TABLE compliance.submission_documents IS 'Secure document storage for regulatory submissions';
COMMENT ON COLUMN compliance.dgda_submissions.submission_reference IS 'Internal reference in format SUB-YYYY-XXXX';
COMMENT ON COLUMN compliance.dgda_submissions.dgda_reference_number IS 'DGDA assigned reference in format DGDA-YYYY-XXXXXX';