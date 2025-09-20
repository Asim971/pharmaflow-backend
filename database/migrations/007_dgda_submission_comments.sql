-- T009 REST API Endpoints Agent - DGDA Submission Comments Extension
-- Adds comment/communication tracking for DGDA submissions
-- This extends the existing schema with submission comment tracking

-- Connect to pharmaflow_db
\c pharmaflow_db;

-- DGDA submission comments for communication tracking
CREATE TABLE IF NOT EXISTS compliance.dgda_submission_comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES compliance.dgda_submissions(submission_id) ON DELETE CASCADE,
    user_id UUID REFERENCES pharma.pharma_users(user_id) NOT NULL,
    comment_text TEXT NOT NULL,
    comment_type VARCHAR(50) DEFAULT 'note' CHECK (comment_type IN ('note', 'review', 'rejection_reason', 'approval_note', 'request_info', 'response')),
    is_internal BOOLEAN DEFAULT false,
    parent_comment_id UUID REFERENCES compliance.dgda_submission_comments(comment_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Validation constraints
    CONSTRAINT chk_comment_text_not_empty CHECK (length(trim(comment_text)) > 0),
    CONSTRAINT chk_no_self_parent CHECK (comment_id != parent_comment_id)
);

-- Add missing columns to existing dgda_submissions table if they don't exist
DO $$
BEGIN
    -- Add company_id column mapping if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'compliance' 
                   AND table_name = 'dgda_submissions' 
                   AND column_name = 'company_id') THEN
        -- Map existing company_id to new structure if needed
        ALTER TABLE compliance.dgda_submissions 
        ADD COLUMN IF NOT EXISTS company_id UUID;
    END IF;

    -- Add compliance tracking columns if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'compliance' 
                   AND table_name = 'dgda_submissions' 
                   AND column_name = 'compliance_score') THEN
        ALTER TABLE compliance.dgda_submissions 
        ADD COLUMN compliance_score INTEGER DEFAULT 100,
        ADD COLUMN risk_level VARCHAR(20) DEFAULT 'LOW' CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'));
    END IF;

    -- Add assignment tracking columns if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'compliance' 
                   AND table_name = 'dgda_submissions' 
                   AND column_name = 'assigned_at') THEN
        ALTER TABLE compliance.dgda_submissions 
        ADD COLUMN assigned_at TIMESTAMP WITH TIME ZONE,
        ADD COLUMN reviewed_at TIMESTAMP WITH TIME ZONE,
        ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

-- Update existing columns to match service expectations
DO $$
BEGIN
    -- Update status column to match service enum values
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_schema = 'compliance' 
               AND table_name = 'dgda_submissions' 
               AND column_name = 'status') THEN
        
        -- Drop existing constraint
        ALTER TABLE compliance.dgda_submissions 
        DROP CONSTRAINT IF EXISTS dgda_submissions_status_check;
        
        -- Add new constraint with updated values
        ALTER TABLE compliance.dgda_submissions 
        ADD CONSTRAINT dgda_submissions_status_check 
        CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'revision_required', 'withdrawn'));
    END IF;

    -- Update priority column to match service enum values  
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_schema = 'compliance' 
               AND table_name = 'dgda_submissions' 
               AND column_name = 'priority') THEN
        
        -- Drop existing constraint
        ALTER TABLE compliance.dgda_submissions 
        DROP CONSTRAINT IF EXISTS dgda_submissions_priority_check;
        
        -- Add new constraint with updated values
        ALTER TABLE compliance.dgda_submissions 
        ADD CONSTRAINT dgda_submissions_priority_check 
        CHECK (priority IN ('low', 'medium', 'high', 'urgent'));
    END IF;
END $$;

-- Create indexes for submission comments
CREATE INDEX IF NOT EXISTS idx_dgda_submission_comments_submission 
ON compliance.dgda_submission_comments(submission_id);

CREATE INDEX IF NOT EXISTS idx_dgda_submission_comments_user 
ON compliance.dgda_submission_comments(user_id);

CREATE INDEX IF NOT EXISTS idx_dgda_submission_comments_created 
ON compliance.dgda_submission_comments(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_dgda_submission_comments_type 
ON compliance.dgda_submission_comments(comment_type);

CREATE INDEX IF NOT EXISTS idx_dgda_submission_comments_internal 
ON compliance.dgda_submission_comments(is_internal);

-- Create trigger for comment updated_at
CREATE OR REPLACE FUNCTION compliance.update_comment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_dgda_submission_comments_updated_at 
ON compliance.dgda_submission_comments;

CREATE TRIGGER update_dgda_submission_comments_updated_at
    BEFORE UPDATE ON compliance.dgda_submission_comments
    FOR EACH ROW EXECUTE FUNCTION compliance.update_comment_updated_at();

-- Add foreign key constraint for assigned_officer if column exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_schema = 'compliance' 
               AND table_name = 'dgda_submissions' 
               AND column_name = 'assigned_officer') THEN
        
        -- Check if assigned_officer is UUID type, if not update the column type
        IF EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_schema = 'compliance' 
                   AND table_name = 'dgda_submissions' 
                   AND column_name = 'assigned_officer'
                   AND data_type = 'character varying') THEN
            
            -- Convert to UUID if it contains valid UUIDs, otherwise set to NULL
            UPDATE compliance.dgda_submissions 
            SET assigned_officer = NULL 
            WHERE assigned_officer IS NOT NULL 
            AND assigned_officer !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
            
            -- Change column type to UUID
            ALTER TABLE compliance.dgda_submissions 
            ALTER COLUMN assigned_officer TYPE UUID USING assigned_officer::UUID;
        END IF;
        
        -- Add foreign key constraint
        ALTER TABLE compliance.dgda_submissions 
        DROP CONSTRAINT IF EXISTS fk_dgda_submissions_assigned_officer;
        
        ALTER TABLE compliance.dgda_submissions 
        ADD CONSTRAINT fk_dgda_submissions_assigned_officer 
        FOREIGN KEY (assigned_officer) REFERENCES pharma.pharma_users(user_id);
    END IF;
END $$;

-- Create view for submission with related data (for service layer)
CREATE OR REPLACE VIEW compliance.dgda_submissions_with_details AS
SELECT 
    s.submission_id as id,
    s.submission_type,
    s.drug_name as title,
    s.generic_name as description,
    s.status,
    s.priority,
    s.created_by as submitted_by,
    s.submission_date as submitted_at,
    s.assigned_officer,
    s.assigned_at,
    s.reviewed_at,
    s.completed_at,
    s.created_at,
    s.updated_at,
    s.company_id,
    s.compliance_score,
    s.risk_level,
    COALESCE(s.dgda_reference_number, s.submission_reference) as reference_number,
    json_build_object(
        'therapeutic_category', s.therapeutic_category,
        'review_deadline', s.review_deadline,
        'approval_date', s.approval_date,
        'rejection_reason', s.rejection_reason
    ) as metadata
FROM compliance.dgda_submissions s;

-- Add comments for documentation
COMMENT ON TABLE compliance.dgda_submission_comments IS 'Communication tracking for DGDA submissions';
COMMENT ON COLUMN compliance.dgda_submission_comments.comment_type IS 'Type of comment: note, review, rejection_reason, approval_note, request_info, response';
COMMENT ON COLUMN compliance.dgda_submission_comments.is_internal IS 'Whether comment is internal (DGDA officer only) or visible to submitter';
COMMENT ON COLUMN compliance.dgda_submission_comments.parent_comment_id IS 'Reference to parent comment for threaded discussions';

COMMENT ON VIEW compliance.dgda_submissions_with_details IS 'Unified view of DGDA submissions with standardized column names for API service layer';

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON compliance.dgda_submission_comments TO pharma_app_user;
GRANT SELECT ON compliance.dgda_submissions_with_details TO pharma_app_user;
GRANT USAGE ON SEQUENCE compliance.dgda_submission_comments_comment_id_seq TO pharma_app_user;

-- Final verification queries
SELECT 'Schema update completed successfully' as status;