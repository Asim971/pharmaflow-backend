/**
 * T009 REST API Endpoints Agent - DGDA Submission Controller
 * Pharmaceutical CRM DGDA Submission Management Controller
 *
 * Handles REST API endpoints for DGDA regulatory submission management,
 * integrating frontend submission workflows with backend compliance validation
 * for Bangladesh pharmaceutical regulatory requirements.
 */

import { Request, Response } from 'express';
import { Pool } from 'pg';
import { DGDAComplianceValidationService } from '../services/dgda/dgda-compliance-validation.service';
import { AuditTrailService } from '../services/audit/audit-trail.service';

export interface DGDASubmission {
  id?: string;
  submissionType: string;
  title: string;
  description: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'revision_required';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  submittedBy: string;
  submittedAt?: Date;
  assignedOfficer?: string;
  assignedAt?: Date;
  reviewedAt?: Date;
  completedAt?: Date;
  metadata?: Record<string, any>;
  documents?: DGDASubmissionDocument[];
  comments?: DGDASubmissionComment[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DGDASubmissionDocument {
  id: string;
  submissionId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
  documentType: string;
  isRequired: boolean;
  status: 'pending' | 'verified' | 'rejected';
}

export interface DGDASubmissionComment {
  id: string;
  submissionId: string;
  userId: string;
  content: string;
  commentType: 'note' | 'review' | 'rejection_reason' | 'approval_note';
  isInternal: boolean;
  createdAt: Date;
}

export class DGDASubmissionController {
  private pool: Pool;
  private dgdaComplianceService: DGDAComplianceValidationService;
  private auditService: AuditTrailService;

  constructor(
    pool: Pool,
    dgdaComplianceService: DGDAComplianceValidationService,
    auditService: AuditTrailService
  ) {
    this.pool = pool;
    this.dgdaComplianceService = dgdaComplianceService;
    this.auditService = auditService;
  }

  /**
   * Get paginated DGDA submissions with filtering
   * GET /api/v1/dgda/submissions
   */
  async getSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        submissionType,
        priority,
        assignedOfficer,
        submittedBy,
        startDate,
        endDate,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const user = (req as any).user;

      // Build WHERE clause based on filters
      const conditions: string[] = ['1=1'];
      const params: any[] = [];
      let paramCount = 0;

      if (status) {
        const statusArray = Array.isArray(status) ? status : [status];
        conditions.push(`status = ANY($${++paramCount})`);
        params.push(statusArray);
      }

      if (submissionType) {
        const typeArray = Array.isArray(submissionType) ? submissionType : [submissionType];
        conditions.push(`submission_type = ANY($${++paramCount})`);
        params.push(typeArray);
      }

      if (priority) {
        const priorityArray = Array.isArray(priority) ? priority : [priority];
        conditions.push(`priority = ANY($${++paramCount})`);
        params.push(priorityArray);
      }

      if (assignedOfficer) {
        conditions.push(`assigned_officer = $${++paramCount}`);
        params.push(assignedOfficer);
      }

      if (submittedBy) {
        conditions.push(`submitted_by = $${++paramCount}`);
        params.push(submittedBy);
      }

      if (startDate) {
        conditions.push(`created_at >= $${++paramCount}`);
        params.push(new Date(startDate as string));
      }

      if (endDate) {
        conditions.push(`created_at <= $${++paramCount}`);
        params.push(new Date(endDate as string));
      }

      // Permission-based filtering
      if (user.role !== 'dgda_officer' && user.role !== 'admin') {
        conditions.push(`submitted_by = $${++paramCount}`);
        params.push(user.id);
      }

      const whereClause = conditions.join(' AND ');
      const orderClause = `ORDER BY ${sortBy} ${String(sortOrder).toUpperCase()}`;

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM compliance.dgda_submissions_with_details
        WHERE ${whereClause}
      `;
      const countResult = await this.pool.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);

      // Get submissions
      const submissionsQuery = `
        SELECT 
          id,
          submission_type,
          title,
          description,
          status,
          priority,
          submitted_by,
          submitted_at,
          assigned_officer,
          assigned_at,
          reviewed_at,
          completed_at,
          metadata,
          created_at,
          updated_at
        FROM compliance.dgda_submissions_with_details
        WHERE ${whereClause}
        ${orderClause}
        LIMIT $${++paramCount} OFFSET $${++paramCount}
      `;

      params.push(Number(limit), offset);
      const submissionsResult = await this.pool.query(submissionsQuery, params);

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: user.id,
        action: 'LIST_DGDA_SUBMISSIONS',
        resource: 'DGDA_SUBMISSIONS',
        resourceId: 'bulk',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          page: Number(page),
          limit: Number(limit),
          filters: { status, submissionType, priority, assignedOfficer, submittedBy },
          resultCount: submissionsResult.rows.length
        }
      });

      res.json({
        success: true,
        data: {
          items: submissionsResult.rows,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            totalPages: Math.ceil(total / Number(limit))
          }
        }
      });

    } catch (error) {
      console.error('Error fetching DGDA submissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch DGDA submissions',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get single DGDA submission details
   * GET /api/v1/dgda/submissions/:id
   */
  async getSubmission(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = (req as any).user;

      const submissionQuery = `
        SELECT 
          s.*,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', d.document_id,
                'submissionId', d.submission_id,
                'filename', d.document_name,
                'originalName', d.document_name,
                'mimeType', d.mime_type,
                'size', d.file_size,
                'uploadedBy', d.uploaded_by,
                'uploadedAt', d.upload_date,
                'documentType', d.document_type,
                'isRequired', true,
                'status', 'verified'
              )
            ) FILTER (WHERE d.document_id IS NOT NULL), '[]'
          ) as documents,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', c.comment_id,
                'submissionId', c.submission_id,
                'userId', c.user_id,
                'content', c.comment_text,
                'commentType', c.comment_type,
                'isInternal', c.is_internal,
                'createdAt', c.created_at
              ) ORDER BY c.created_at DESC
            ) FILTER (WHERE c.comment_id IS NOT NULL), '[]'
          ) as comments
        FROM compliance.dgda_submissions_with_details s
        LEFT JOIN compliance.submission_documents d ON s.id = d.submission_id
        LEFT JOIN compliance.dgda_submission_comments c ON s.id = c.submission_id
        WHERE s.id = $1
        GROUP BY s.id
      `;

      const result = await this.pool.query(submissionQuery, [id]);

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: 'DGDA submission not found'
        });
        return;
      }

      const submission = result.rows[0];

      // Check permissions
      if (user.role !== 'dgda_officer' && user.role !== 'admin' && submission.submitted_by !== user.id) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions to view this submission'
        });
        return;
      }

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: user.id,
        action: 'VIEW_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: id || 'unknown',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          submissionType: submission.submission_type,
          status: submission.status
        }
      });

      res.json({
        success: true,
        data: submission
      });

    } catch (error) {
      console.error('Error fetching DGDA submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch DGDA submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Create new DGDA submission
   * POST /api/v1/dgda/submissions
   */
  async createSubmission(req: Request, res: Response): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      const {
        submissionType,
        title,
        description,
        priority = 'medium'
      } = req.body;
      const user = (req as any).user;

      // Validate required fields
      if (!submissionType || !title || !description) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields: submissionType, title, description'
        });
        return;
      }

      // Validate DGDA compliance for submission creation
      const complianceValidation = await this.dgdaComplianceService.validateUserOperation({
        userId: user.id,
        operation: 'CREATE_USER', // Using existing operation type
        userRole: user.role,
        companyId: user.companyId,
        requestedBy: user.id
      });

      if (!complianceValidation.isValid) {
        res.status(403).json({
          success: false,
          message: 'DGDA compliance validation failed',
          errors: complianceValidation.validationErrors,
          requiredActions: complianceValidation.requiredActions
        });
        return;
      }

      // Create submission
      const insertQuery = `
        INSERT INTO compliance.dgda_submissions (
          submission_type,
          drug_name,
          generic_name,
          status,
          priority,
          created_by,
          submission_date,
          submission_reference,
          company_id,
          compliance_score,
          risk_level,
          created_at,
          updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const now = new Date();
      const submissionRef = `SUB-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
      const result = await client.query(insertQuery, [
        submissionType,
        title,
        description,
        'draft',
        priority,
        user.id,
        now,
        submissionRef,
        user.companyId,
        complianceValidation.complianceStatus.complianceLevel === 'FULL' ? 100 : 
        complianceValidation.complianceStatus.complianceLevel === 'PARTIAL' ? 75 : 50,
        complianceValidation.riskLevel,
        now,
        now
      ]);

      const submission = result.rows[0];

      await client.query('COMMIT');

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: user.id,
        action: 'CREATE_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: submission.id,
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          submissionType,
          title,
          priority,
          complianceLevel: complianceValidation.complianceStatus.complianceLevel
        }
      });

      res.status(201).json({
        success: true,
        message: 'DGDA submission created successfully',
        data: submission
      });

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating DGDA submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create DGDA submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      client.release();
    }
  }

  /**
   * Update DGDA submission status
   * PATCH /api/v1/dgda/submissions/:id/status
   */
  async updateSubmissionStatus(req: Request, res: Response): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      const { id } = req.params;
      const { status, comments } = req.body;
      const user = (req as any).user;

      // Validate status
      const validStatuses = ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'revision_required'];
      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid status value'
        });
        return;
      }

      // Check if submission exists and get current status
      const currentSubmission = await client.query(
        'SELECT * FROM dgda_submissions WHERE id = $1',
        [id]
      );

      if (currentSubmission.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: 'DGDA submission not found'
        });
        return;
      }

      const submission = currentSubmission.rows[0];

      // Check permissions for status update
      const canUpdate = 
        user.role === 'dgda_officer' || 
        user.role === 'admin' || 
        (submission.submitted_by === user.id && status === 'submitted');

      if (!canUpdate) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions to update submission status'
        });
        return;
      }

      // Update submission status
      const updateQuery = `
        UPDATE compliance.dgda_submissions 
        SET 
          status = $1,
          updated_at = $2,
          reviewed_at = CASE WHEN $1 IN ('approved', 'rejected', 'revision_required') THEN $2 ELSE reviewed_at END,
          completed_at = CASE WHEN $1 IN ('approved', 'rejected') THEN $2 ELSE completed_at END
        WHERE submission_id = $3
        RETURNING *
      `;

      const now = new Date();
      const updateResult = await client.query(updateQuery, [status, now, id]);

      // Add comment if provided
      if (comments) {
        await client.query(`
          INSERT INTO compliance.dgda_submission_comments (
            submission_id, user_id, comment_text, comment_type, is_internal, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [id, user.id, comments, 'review', user.role === 'dgda_officer', now]);
      }

      await client.query('COMMIT');

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: user.id,
        action: 'UPDATE_DGDA_SUBMISSION_STATUS',
        resource: 'DGDA_SUBMISSION',
        resourceId: id || 'unknown',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          oldStatus: submission.status,
          newStatus: status,
          comments: comments || null
        }
      });

      res.json({
        success: true,
        message: 'Submission status updated successfully',
        data: updateResult.rows[0]
      });

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating submission status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update submission status',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      client.release();
    }
  }

  /**
   * Assign submission to DGDA officer
   * POST /api/v1/dgda/submissions/:id/assign
   */
  async assignSubmission(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { officerId, notes } = req.body;
      const user = (req as any).user;

      // Check permissions (only DGDA officers and admins can assign)
      if (user.role !== 'dgda_officer' && user.role !== 'admin') {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions to assign submissions'
        });
        return;
      }

      // Update assignment
      const updateQuery = `
        UPDATE compliance.dgda_submissions 
        SET 
          assigned_officer = $1,
          assigned_at = $2,
          updated_at = $2
        WHERE submission_id = $3
        RETURNING *
      `;

      const now = new Date();
      const result = await this.pool.query(updateQuery, [officerId, now, id]);

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: 'DGDA submission not found'
        });
        return;
      }

      // Add assignment note if provided
      if (notes) {
        await this.pool.query(`
          INSERT INTO dgda_submission_comments (
            submission_id, user_id, content, comment_type, is_internal, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [id, user.id, notes, 'note', true, now]);
      }

      // Log audit event
      await this.auditService.logAuditEvent({
        userId: user.id,
        action: 'ASSIGN_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: id || 'unknown',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          assignedTo: officerId,
          assignedBy: user.id,
          notes: notes || null
        }
      });

      res.json({
        success: true,
        message: 'Submission assigned successfully',
        data: result.rows[0]
      });

    } catch (error) {
      console.error('Error assigning submission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to assign submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}