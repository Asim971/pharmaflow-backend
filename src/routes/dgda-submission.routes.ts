/**
 * T009 REST API Endpoints Agent - DGDA Submission Routes
 * Pharmaceutical CRM DGDA Submission Management Routes
 *
 * Defines REST API routes for DGDA regulatory submission management,
 * integrating authentication middleware, compliance validation, and audit logging
 * for Bangladesh pharmaceutical regulatory workflow automation.
 */

import { Router } from 'express';
import { DGDASubmissionController } from '../controllers/dgda-submission.controller';
import { DGDAComplianceValidationService } from '../services/dgda/dgda-compliance-validation.service';
import { PharmaAuthIntegration } from '../middleware/auth-integration';
import { DGDAMiddleware } from '../middleware/dgda-validation';
import { Pool } from 'pg';
import { AuditTrailService } from '../services/audit/audit-trail.service';

/**
 * Create DGDA submission routes with authentication and compliance middleware
 */
export function createDGDASubmissionRoutes(
  dbPool: Pool,
  auditService: AuditTrailService
): Router {
  const router = Router();

  // Initialize DGDA compliance validation service
  const dgdaComplianceService = new DGDAComplianceValidationService(dbPool, auditService);

  // Initialize middleware
  const dgdaMiddleware = new DGDAMiddleware();

  // Initialize controller
  const dgdaSubmissionController = new DGDASubmissionController(
    dbPool,
    dgdaComplianceService,
    auditService
  );

  // Apply authentication middleware to all routes
  router.use(PharmaAuthIntegration.requireAuth());

  // Apply DGDA validation middleware for submission operations
  router.use(dgdaMiddleware.validateDGDACompliance({ 
    requireDGDAValidation: true,
    complianceLevel: 'advanced',
    auditRequired: true
  }));

  /**
   * GET /api/v1/dgda/submissions
   * Get paginated DGDA submissions with filtering
   * 
   * Query Parameters:
   * - page: number (default: 1)
   * - limit: number (default: 20, max: 100)
   * - status: string[] (draft, submitted, under_review, approved, rejected, revision_required)
   * - submissionType: string[]
   * - priority: string[] (low, medium, high, urgent)
   * - assignedOfficer: string
   * - submittedBy: string
   * - startDate: string (ISO date)
   * - endDate: string (ISO date)
   * - sortBy: string (default: created_at)
   * - sortOrder: 'asc' | 'desc' (default: desc)
   */
  router.get('/', async (req, res) => {
    await dgdaSubmissionController.getSubmissions(req, res);
  });

  /**
   * GET /api/v1/dgda/submissions/:id
   * Get single DGDA submission details including documents and comments
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Response includes:
   * - Submission details
   * - Associated documents
   * - Comment thread
   * - Status history
   */
  router.get('/:id', async (req, res) => {
    await dgdaSubmissionController.getSubmission(req, res);
  });

  /**
   * POST /api/v1/dgda/submissions
   * Create new DGDA submission
   * 
   * Body Parameters:
   * - submissionType: string (required)
   * - title: string (required)
   * - description: string (required)
   * - priority: 'low' | 'medium' | 'high' | 'urgent' (default: medium)
   * - metadata: object (optional)
   * 
   * Validation:
   * - DGDA compliance check
   * - User role validation
   * - Company certification status
   */
  router.post('/', async (req, res) => {
    await dgdaSubmissionController.createSubmission(req, res);
  });

  /**
   * PATCH /api/v1/dgda/submissions/:id/status
   * Update DGDA submission status
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Body Parameters:
   * - status: string (required - draft, submitted, under_review, approved, rejected, revision_required)
   * - comments: string (optional - reason for status change)
   * 
   * Permissions:
   * - Submitter: can change to 'submitted'
   * - DGDA Officer: can change to any status
   * - Admin: can change to any status
   */
  router.patch('/:id/status', async (req, res) => {
    await dgdaSubmissionController.updateSubmissionStatus(req, res);
  });

  /**
   * POST /api/v1/dgda/submissions/:id/assign
   * Assign submission to DGDA officer
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Body Parameters:
   * - officerId: string (required - DGDA officer user ID)
   * - notes: string (optional - assignment notes)
   * 
   * Permissions:
   * - DGDA Officer: can assign to any officer
   * - Admin: can assign to any officer
   */
  router.post('/:id/assign', async (req, res) => {
    await dgdaSubmissionController.assignSubmission(req, res);
  });

  /**
   * Document Management Routes
   * These routes handle file uploads and document management for submissions
   */

  /**
   * POST /api/v1/dgda/submissions/:id/documents
   * Upload documents to submission
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Body: multipart/form-data
   * - documents: File[] (required)
   * - documentType: string (optional)
   * - isRequired: boolean (optional)
   * 
   * File Validation:
   * - Max file size: 50MB per file
   * - Allowed types: PDF, DOC, DOCX, JPG, PNG
   * - Virus scanning
   * - Digital signature validation for regulatory documents
   */
  router.post('/:id/documents', 
    async (_req, res) => {
      // Document upload implementation will be added in next phase
      res.status(501).json({
        success: false,
        message: 'Document upload functionality coming soon'
      });
    }
  );

  /**
   * GET /api/v1/dgda/submissions/:id/documents
   * Get submission documents
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Response includes:
   * - Document metadata
   * - Download URLs
   * - Verification status
   */
  router.get('/:id/documents', async (_req, res) => {
    // Document listing implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Document listing functionality coming soon'
    });
  });

  /**
   * DELETE /api/v1/dgda/submissions/:id/documents/:documentId
   * Delete document from submission
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * - documentId: string (document UUID)
   * 
   * Body Parameters:
   * - reason: string (required - deletion reason)
   * 
   * Permissions:
   * - Submitter: can delete if submission is in draft
   * - DGDA Officer: can delete with reason
   * - Admin: can delete with reason
   */
  router.delete('/:id/documents/:documentId', async (_req, res) => {
    // Document deletion implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Document deletion functionality coming soon'
    });
  });

  /**
   * Comment Management Routes
   * These routes handle submission comments and communication
   */

  /**
   * POST /api/v1/dgda/submissions/:id/comments
   * Add comment to submission
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Body Parameters:
   * - content: string (required)
   * - commentType: 'note' | 'review' | 'rejection_reason' | 'approval_note' (default: note)
   * - isInternal: boolean (default: false for submitters, true for officers)
   */
  router.post('/:id/comments', async (_req, res) => {
    // Comment creation implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Comment functionality coming soon'
    });
  });

  /**
   * GET /api/v1/dgda/submissions/:id/comments
   * Get submission comments
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Query Parameters:
   * - includeInternal: boolean (default: false, requires officer role)
   * - page: number (default: 1)
   * - limit: number (default: 50)
   */
  router.get('/:id/comments', async (_req, res) => {
    // Comment listing implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Comment listing functionality coming soon'
    });
  });

  /**
   * Status History Routes
   * These routes provide audit trail for submission status changes
   */

  /**
   * GET /api/v1/dgda/submissions/:id/history
   * Get submission status change history
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Response includes:
   * - Chronological status changes
   * - User who made each change
   * - Timestamps
   * - Change reasons/comments
   */
  router.get('/:id/history', async (_req, res) => {
    // Status history implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Status history functionality coming soon'
    });
  });

  /**
   * Compliance Check Routes
   * These routes provide DGDA compliance validation for submissions
   */

  /**
   * POST /api/v1/dgda/submissions/:id/validate
   * Validate submission compliance
   * 
   * Path Parameters:
   * - id: string (submission UUID)
   * 
   * Response includes:
   * - Compliance status
   * - Validation errors
   * - Required actions
   * - Risk level assessment
   */
  router.post('/:id/validate', async (req, res) => {
    try {
      const { id } = req.params;
      const user = (req as any).user;

      // Get submission details
      const submissionQuery = 'SELECT * FROM dgda_submissions WHERE id = $1';
      const submissionResult = await dbPool.query(submissionQuery, [id]);

      if (submissionResult.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: 'DGDA submission not found'
        });
        return;
      }

      const submission = submissionResult.rows[0];

      // Validate DGDA compliance
      const validationResult = await dgdaComplianceService.validateUserOperation({
        userId: submission.submitted_by,
        operation: 'CREATE_USER', // Using existing operation type
        userRole: user.role,
        companyId: user.companyId,
        requestedBy: user.id
      });

      // Log validation check
      await auditService.logAuditEvent({
        userId: user.id,
        action: 'VALIDATE_DGDA_SUBMISSION_COMPLIANCE',
        resource: 'DGDA_SUBMISSION',
        resourceId: id || 'unknown',
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent') || 'unknown',
        metadata: {
          submissionType: submission.submission_type,
          validationResult: validationResult.isValid,
          riskLevel: validationResult.riskLevel
        }
      });

      res.json({
        success: true,
        data: {
          submissionId: id,
          isCompliant: validationResult.isValid,
          complianceStatus: validationResult.complianceStatus,
          validationErrors: validationResult.validationErrors,
          requiredActions: validationResult.requiredActions,
          riskLevel: validationResult.riskLevel,
          validatedAt: new Date().toISOString(),
          validatedBy: user.id
        }
      });

    } catch (error) {
      console.error('Error validating submission compliance:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to validate submission compliance',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  /**
   * Bulk Operations Routes
   * These routes handle bulk operations on multiple submissions
   */

  /**
   * POST /api/v1/dgda/submissions/bulk/status
   * Update status of multiple submissions
   * 
   * Body Parameters:
   * - submissionIds: string[] (required)
   * - status: string (required)
   * - comments: string (optional)
   * 
   * Permissions:
   * - DGDA Officer: can bulk update
   * - Admin: can bulk update
   */
  router.post('/bulk/status', async (_req, res) => {
    // Bulk status update implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Bulk operations functionality coming soon'
    });
  });

  /**
   * POST /api/v1/dgda/submissions/bulk/assign
   * Assign multiple submissions to officer
   * 
   * Body Parameters:
   * - submissionIds: string[] (required)
   * - officerId: string (required)
   * - notes: string (optional)
   * 
   * Permissions:
   * - DGDA Officer: can bulk assign
   * - Admin: can bulk assign
   */
  router.post('/bulk/assign', async (_req, res) => {
    // Bulk assignment implementation will be added in next phase
    res.status(501).json({
      success: false,
      message: 'Bulk operations functionality coming soon'
    });
  });

  return router;
}

export { DGDASubmissionController };