/**
 * T009 REST API Endpoints Agent - DGDA Submission Service
 * Pharmaceutical CRM DGDA Submission Management Service Layer
 *
 * Provides business logic for DGDA regulatory submission management,
 * handling submission lifecycle, status tracking, document management,
 * and officer assignment with comprehensive audit trail logging
 * for Bangladesh pharmaceutical regulatory compliance.
 */

import { Pool } from 'pg';
import { DGDAComplianceValidationService } from '../dgda/dgda-compliance-validation.service';
import { AuditTrailService } from '../audit/audit-trail.service';

export interface DGDASubmissionCreateRequest {
  submissionType: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  metadata?: Record<string, any>;
  submittedBy: string;
}

export interface DGDASubmissionUpdateRequest {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  metadata?: Record<string, any>;
  updatedBy: string;
}

export interface DGDASubmissionStatusUpdate {
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'revision_required';
  comments?: string;
  updatedBy: string;
}

export interface DGDASubmissionAssignment {
  officerId: string;
  notes?: string;
  assignedBy: string;
}

export interface DGDASubmissionFilter {
  status?: string[];
  submissionType?: string[];
  priority?: string[];
  assignedOfficer?: string;
  submittedBy?: string;
  startDate?: Date;
  endDate?: Date;
  companyId?: string;
}

export interface DGDASubmissionQueryOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  filters: DGDASubmissionFilter;
}

export interface DGDASubmissionServiceResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  metadata?: Record<string, any>;
}

export class DGDASubmissionService {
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
   * Create new DGDA submission with compliance validation
   */
  async createSubmission(
    request: DGDASubmissionCreateRequest,
    userContext: { id: string; role: string; companyId: string }
  ): Promise<DGDASubmissionServiceResponse> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Validate DGDA compliance before creating submission
      const complianceValidation = await this.dgdaComplianceService.validateUserOperation({
        userId: userContext.id,
        operation: 'CREATE_USER', // Using existing operation type
        userRole: userContext.role as any,
        companyId: userContext.companyId,
        requestedBy: userContext.id
      });

      if (!complianceValidation.isValid) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'DGDA compliance validation failed',
          error: 'Compliance requirements not met',
          metadata: {
            validationErrors: complianceValidation.validationErrors,
            requiredActions: complianceValidation.requiredActions,
            riskLevel: complianceValidation.riskLevel
          }
        };
      }

      // Create submission record
      const insertQuery = `
        INSERT INTO dgda_submissions (
          submission_type,
          title,
          description,
          status,
          priority,
          submitted_by,
          submitted_at,
          metadata,
          company_id,
          compliance_score,
          risk_level,
          created_at,
          updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const now = new Date();
      const submissionResult = await client.query(insertQuery, [
        request.submissionType,
        request.title,
        request.description,
        'draft',
        request.priority,
        request.submittedBy,
        now,
        JSON.stringify(request.metadata || {}),
        userContext.companyId,
        complianceValidation.complianceStatus.complianceLevel === 'FULL' ? 100 : 
        complianceValidation.complianceStatus.complianceLevel === 'PARTIAL' ? 75 : 50,
        complianceValidation.riskLevel,
        now,
        now
      ]);

      const submission = submissionResult.rows[0];

      // Log creation in audit trail
      await this.auditService.logAuditEvent({
        userId: userContext.id,
        action: 'CREATE_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: submission.id,
        ipAddress: 'service-layer',
        userAgent: 'dgda-submission-service',
        metadata: {
          submissionType: request.submissionType,
          title: request.title,
          priority: request.priority,
          complianceScore: submission.compliance_score,
          riskLevel: submission.risk_level
        }
      });

      await client.query('COMMIT');

      return {
        success: true,
        data: submission,
        message: 'DGDA submission created successfully',
        metadata: {
          complianceStatus: complianceValidation.complianceStatus,
          submissionId: submission.id
        }
      };

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error creating DGDA submission:', error);

      return {
        success: false,
        message: 'Failed to create DGDA submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      client.release();
    }
  }

  /**
   * Get submissions with advanced filtering and pagination
   */
  async getSubmissions(
    options: DGDASubmissionQueryOptions,
    userContext: { id: string; role: string; companyId: string }
  ): Promise<DGDASubmissionServiceResponse> {
    try {
      const { page, limit, sortBy, sortOrder, filters } = options;
      const offset = (page - 1) * limit;

      // Build dynamic WHERE clause
      const conditions: string[] = ['1=1'];
      const params: any[] = [];
      let paramCount = 0;

      // Apply role-based filtering
      if (userContext.role !== 'dgda_officer' && userContext.role !== 'admin') {
        conditions.push(`submitted_by = $${++paramCount}`);
        params.push(userContext.id);
      } else if (userContext.role !== 'admin') {
        // DGDA officers can see submissions assigned to them or unassigned
        conditions.push(`(assigned_officer = $${++paramCount} OR assigned_officer IS NULL)`);
        params.push(userContext.id);
      }

      // Apply filters
      if (filters.status && filters.status.length > 0) {
        conditions.push(`status = ANY($${++paramCount})`);
        params.push(filters.status);
      }

      if (filters.submissionType && filters.submissionType.length > 0) {
        conditions.push(`submission_type = ANY($${++paramCount})`);
        params.push(filters.submissionType);
      }

      if (filters.priority && filters.priority.length > 0) {
        conditions.push(`priority = ANY($${++paramCount})`);
        params.push(filters.priority);
      }

      if (filters.assignedOfficer) {
        conditions.push(`assigned_officer = $${++paramCount}`);
        params.push(filters.assignedOfficer);
      }

      if (filters.submittedBy) {
        conditions.push(`submitted_by = $${++paramCount}`);
        params.push(filters.submittedBy);
      }

      if (filters.startDate) {
        conditions.push(`created_at >= $${++paramCount}`);
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        conditions.push(`created_at <= $${++paramCount}`);
        params.push(filters.endDate);
      }

      if (filters.companyId) {
        conditions.push(`company_id = $${++paramCount}`);
        params.push(filters.companyId);
      }

      const whereClause = conditions.join(' AND ');
      const orderClause = `ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;

      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM dgda_submissions
        WHERE ${whereClause}
      `;
      const countResult = await this.pool.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);

      // Get submissions with user information
      const submissionsQuery = `
        SELECT 
          s.*,
          u.full_name as submitted_by_name,
          u.email as submitted_by_email,
          ao.full_name as assigned_officer_name,
          ao.email as assigned_officer_email,
          COUNT(d.id) as document_count,
          COUNT(c.id) as comment_count
        FROM dgda_submissions s
        LEFT JOIN pharmaceutical_users u ON s.submitted_by = u.id
        LEFT JOIN pharmaceutical_users ao ON s.assigned_officer = ao.id
        LEFT JOIN dgda_submission_documents d ON s.id = d.submission_id
        LEFT JOIN dgda_submission_comments c ON s.id = c.submission_id
        WHERE ${whereClause}
        GROUP BY s.id, u.full_name, u.email, ao.full_name, ao.email
        ${orderClause}
        LIMIT $${++paramCount} OFFSET $${++paramCount}
      `;

      params.push(limit, offset);
      const submissionsResult = await this.pool.query(submissionsQuery, params);

      // Log access in audit trail
      await this.auditService.logAuditEvent({
        userId: userContext.id,
        action: 'LIST_DGDA_SUBMISSIONS',
        resource: 'DGDA_SUBMISSIONS',
        resourceId: 'bulk',
        ipAddress: 'service-layer',
        userAgent: 'dgda-submission-service',
        metadata: {
          page,
          limit,
          filters,
          resultCount: submissionsResult.rows.length,
          totalCount: total
        }
      });

      return {
        success: true,
        data: {
          items: submissionsResult.rows,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            hasNext: page * limit < total,
            hasPrev: page > 1
          }
        },
        message: 'Submissions retrieved successfully'
      };

    } catch (error) {
      console.error('Error getting DGDA submissions:', error);
      return {
        success: false,
        message: 'Failed to retrieve DGDA submissions',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get single submission with full details
   */
  async getSubmissionById(
    submissionId: string,
    userContext: { id: string; role: string; companyId: string }
  ): Promise<DGDASubmissionServiceResponse> {
    try {
      const submissionQuery = `
        SELECT 
          s.*,
          u.full_name as submitted_by_name,
          u.email as submitted_by_email,
          u.phone_number as submitted_by_phone,
          ao.full_name as assigned_officer_name,
          ao.email as assigned_officer_email,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', d.id,
                'filename', d.filename,
                'originalName', d.original_name,
                'mimeType', d.mime_type,
                'size', d.size,
                'uploadedBy', d.uploaded_by,
                'uploadedAt', d.uploaded_at,
                'documentType', d.document_type,
                'isRequired', d.is_required,
                'status', d.status
              )
            ) FILTER (WHERE d.id IS NOT NULL), '[]'
          ) as documents,
          COALESCE(
            json_agg(
              DISTINCT jsonb_build_object(
                'id', c.id,
                'userId', c.user_id,
                'userName', cu.full_name,
                'content', c.content,
                'commentType', c.comment_type,
                'isInternal', c.is_internal,
                'createdAt', c.created_at
              ) ORDER BY c.created_at DESC
            ) FILTER (WHERE c.id IS NOT NULL), '[]'
          ) as comments
        FROM dgda_submissions s
        LEFT JOIN pharmaceutical_users u ON s.submitted_by = u.id
        LEFT JOIN pharmaceutical_users ao ON s.assigned_officer = ao.id
        LEFT JOIN dgda_submission_documents d ON s.id = d.submission_id
        LEFT JOIN dgda_submission_comments c ON s.id = c.submission_id
        LEFT JOIN pharmaceutical_users cu ON c.user_id = cu.id
        WHERE s.id = $1
        GROUP BY s.id, u.full_name, u.email, u.phone_number, ao.full_name, ao.email
      `;

      const result = await this.pool.query(submissionQuery, [submissionId]);

      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'DGDA submission not found',
          error: 'Submission does not exist'
        };
      }

      const submission = result.rows[0];

      // Check access permissions
      const hasAccess = 
        userContext.role === 'admin' ||
        userContext.role === 'dgda_officer' ||
        submission.submitted_by === userContext.id ||
        submission.assigned_officer === userContext.id;

      if (!hasAccess) {
        return {
          success: false,
          message: 'Access denied',
          error: 'Insufficient permissions to view this submission'
        };
      }

      // Log access in audit trail
      await this.auditService.logAuditEvent({
        userId: userContext.id,
        action: 'VIEW_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: submissionId,
        ipAddress: 'service-layer',
        userAgent: 'dgda-submission-service',
        metadata: {
          submissionType: submission.submission_type,
          status: submission.status,
          priority: submission.priority
        }
      });

      return {
        success: true,
        data: submission,
        message: 'Submission retrieved successfully'
      };

    } catch (error) {
      console.error('Error getting DGDA submission:', error);
      return {
        success: false,
        message: 'Failed to retrieve DGDA submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Update submission status with business logic validation
   */
  async updateSubmissionStatus(
    submissionId: string,
    statusUpdate: DGDASubmissionStatusUpdate,
    userContext: { id: string; role: string; companyId: string }
  ): Promise<DGDASubmissionServiceResponse> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get current submission
      const currentSubmission = await client.query(
        'SELECT * FROM dgda_submissions WHERE id = $1',
        [submissionId]
      );

      if (currentSubmission.rows.length === 0) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'DGDA submission not found',
          error: 'Submission does not exist'
        };
      }

      const submission = currentSubmission.rows[0];

      // Validate status transition permissions
      const canUpdate = this.validateStatusUpdatePermissions(
        submission,
        statusUpdate,
        userContext
      );

      if (!canUpdate.allowed) {
        await client.query('ROLLBACK');
        return {
          success: false,
          message: 'Status update not allowed',
          error: canUpdate.reason || 'Status update not permitted'
        };
      }

      // Update submission status
      const updateQuery = `
        UPDATE dgda_submissions 
        SET 
          status = $1,
          updated_at = $2,
          reviewed_at = CASE WHEN $1 IN ('approved', 'rejected', 'revision_required') THEN $2 ELSE reviewed_at END,
          completed_at = CASE WHEN $1 IN ('approved', 'rejected') THEN $2 ELSE completed_at END
        WHERE id = $3
        RETURNING *
      `;

      const now = new Date();
      const updateResult = await client.query(updateQuery, [
        statusUpdate.status,
        now,
        submissionId
      ]);

      // Add status change comment if provided
      if (statusUpdate.comments) {
        await client.query(`
          INSERT INTO dgda_submission_comments (
            submission_id, user_id, content, comment_type, is_internal, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          submissionId,
          statusUpdate.updatedBy,
          statusUpdate.comments,
          this.getCommentTypeForStatus(statusUpdate.status),
          userContext.role === 'dgda_officer',
          now
        ]);
      }

      await client.query('COMMIT');

      // Log status change in audit trail
      await this.auditService.logAuditEvent({
        userId: statusUpdate.updatedBy,
        action: 'UPDATE_DGDA_SUBMISSION_STATUS',
        resource: 'DGDA_SUBMISSION',
        resourceId: submissionId,
        ipAddress: 'service-layer',
        userAgent: 'dgda-submission-service',
        metadata: {
          oldStatus: submission.status,
          newStatus: statusUpdate.status,
          comments: statusUpdate.comments || null,
          userRole: userContext.role
        }
      });

      return {
        success: true,
        data: updateResult.rows[0],
        message: `Submission status updated to ${statusUpdate.status}`,
        metadata: {
          oldStatus: submission.status,
          newStatus: statusUpdate.status
        }
      };

    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating submission status:', error);
      return {
        success: false,
        message: 'Failed to update submission status',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      client.release();
    }
  }

  /**
   * Assign submission to DGDA officer
   */
  async assignSubmission(
    submissionId: string,
    assignment: DGDASubmissionAssignment,
    userContext: { id: string; role: string; companyId: string }
  ): Promise<DGDASubmissionServiceResponse> {
    try {
      // Check assignment permissions
      if (userContext.role !== 'dgda_officer' && userContext.role !== 'admin') {
        return {
          success: false,
          message: 'Assignment not allowed',
          error: 'Insufficient permissions to assign submissions'
        };
      }

      // Verify the officer exists and has appropriate role
      const officerQuery = await this.pool.query(
        'SELECT id, full_name, primary_role FROM pharmaceutical_users WHERE id = $1',
        [assignment.officerId]
      );

      if (officerQuery.rows.length === 0) {
        return {
          success: false,
          message: 'Officer not found',
          error: 'Specified officer does not exist'
        };
      }

      const officer = officerQuery.rows[0];
      if (officer.primary_role !== 'dgda_officer' && officer.primary_role !== 'admin') {
        return {
          success: false,
          message: 'Invalid assignment',
          error: 'Can only assign to DGDA officers or administrators'
        };
      }

      // Update assignment
      const updateQuery = `
        UPDATE dgda_submissions 
        SET 
          assigned_officer = $1,
          assigned_at = $2,
          updated_at = $2
        WHERE id = $3
        RETURNING *
      `;

      const now = new Date();
      const result = await this.pool.query(updateQuery, [
        assignment.officerId,
        now,
        submissionId
      ]);

      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'DGDA submission not found',
          error: 'Submission does not exist'
        };
      }

      // Add assignment note if provided
      if (assignment.notes) {
        await this.pool.query(`
          INSERT INTO dgda_submission_comments (
            submission_id, user_id, content, comment_type, is_internal, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [submissionId, assignment.assignedBy, assignment.notes, 'note', true, now]);
      }

      // Log assignment in audit trail
      await this.auditService.logAuditEvent({
        userId: assignment.assignedBy,
        action: 'ASSIGN_DGDA_SUBMISSION',
        resource: 'DGDA_SUBMISSION',
        resourceId: submissionId,
        ipAddress: 'service-layer',
        userAgent: 'dgda-submission-service',
        metadata: {
          assignedTo: assignment.officerId,
          assignedToName: officer.full_name,
          assignedBy: assignment.assignedBy,
          notes: assignment.notes || null
        }
      });

      return {
        success: true,
        data: result.rows[0],
        message: `Submission assigned to ${officer.full_name}`,
        metadata: {
          assignedOfficer: {
            id: officer.id,
            name: officer.full_name
          }
        }
      };

    } catch (error) {
      console.error('Error assigning submission:', error);
      return {
        success: false,
        message: 'Failed to assign submission',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Validate status update permissions based on user role and current status
   */
  private validateStatusUpdatePermissions(
    submission: any,
    statusUpdate: DGDASubmissionStatusUpdate,
    userContext: { id: string; role: string }
  ): { allowed: boolean; reason?: string } {
    const { role, id: userId } = userContext;
    const { status: newStatus } = statusUpdate;
    const currentStatus = submission.status;

    // Admin can do anything
    if (role === 'admin') {
      return { allowed: true };
    }

    // DGDA officers can change most statuses
    if (role === 'dgda_officer') {
      // Can't move from draft to submitted (that's for submitters)
      if (currentStatus === 'draft' && newStatus === 'submitted') {
        return { allowed: false, reason: 'Only submitters can change from draft to submitted' };
      }
      return { allowed: true };
    }

    // Submitters have limited permissions
    if (submission.submitted_by === userId) {
      // Can only change draft to submitted
      if (currentStatus === 'draft' && newStatus === 'submitted') {
        return { allowed: true };
      }
      // Can't change any other statuses
      return { allowed: false, reason: 'Submitters can only change from draft to submitted' };
    }

    return { allowed: false, reason: 'No permission to update this submission' };
  }

  /**
   * Get appropriate comment type based on status
   */
  private getCommentTypeForStatus(status: string): string {
    switch (status) {
      case 'approved':
        return 'approval_note';
      case 'rejected':
        return 'rejection_reason';
      case 'revision_required':
        return 'review';
      default:
        return 'note';
    }
  }
}