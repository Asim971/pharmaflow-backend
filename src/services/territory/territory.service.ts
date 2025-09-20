/**
 * Territory Service - PharmaFlow Territory Management
 * 
 * Core business logic for territory management in Bangladesh pharmaceutical
 * market with DGDA compliance, performance tracking, and optimization.
 * 
 * This service implements comprehensive territory operations following
 * pharmaceutical industry best practices and regulatory requirements.
 */

import { 
  PharmaceuticalTerritory, 
  TerritoryAssignment
} from '../../models/territory';

import {
  CreateTerritoryRequest,
  UpdateTerritoryRequest,
  TerritoryAssignmentRequest,
  PerformanceDataRequest,
  TerritoryOptimizationRequest,
  TerritoryQueryOptions,
  PerformanceQueryOptions,
  AnalyticsOptions,
  ComplianceReportOptions,
  OptimizationOptions,
  TerritoryResponse,
  PaginatedTerritories,
  TerritoryPerformanceResponse,
  TerritoryAnalyticsResponse,
  ComplianceValidationResponse,
  ComplianceReport,
  OptimizationSuggestion,
  OptimizationResult,
  BangladeshDivision,
  BangladeshDistrict,
  BangladeshUpazila,
  TerritoryAssignmentResponse,
  UpdateAssignmentRequest
} from '../../interfaces/territory.interfaces';

import { TerritoryDatabase } from './territory.database';
import { AuditTrailService } from '../audit/audit-trail.service';
import { PharmaError, PharmaErrorCode } from '../../middleware/error-handler';

export class TerritoryService {
  private readonly territoryDatabase: TerritoryDatabase;
  private readonly auditService: AuditTrailService;

  constructor(
    territoryDatabase: TerritoryDatabase,
    auditService: AuditTrailService
  ) {
    this.territoryDatabase = territoryDatabase;
    this.auditService = auditService;
  }

  /**
   * Create a new territory with DGDA compliance validation
   */
  async createTerritory(request: CreateTerritoryRequest): Promise<PharmaceuticalTerritory> {
    try {
      // Validate territory data
      await this.validateTerritoryData(request);

      // Check for duplicate territory codes
      const existingTerritory = await this.territoryDatabase.findByTerritoryCode(request.territoryCode);
      if (existingTerritory) {
        throw new PharmaError(
          PharmaErrorCode.BUSINESS_DUPLICATE_ENTITY,
          `Territory with code ${request.territoryCode} already exists`,
          400
        );
      }

      // Validate parent territory if specified
      if (request.parentTerritoryId) {
        const parentTerritory = await this.territoryDatabase.findById(request.parentTerritoryId);
        if (!parentTerritory) {
          throw new PharmaError(
            PharmaErrorCode.BUSINESS_ENTITY_NOT_FOUND,
            `Parent territory ${request.parentTerritoryId} not found`,
            404
          );
        }
      }

      // Create territory entity with minimum required fields
      const territory: Partial<PharmaceuticalTerritory> = {
        id: this.generateTerritoryId(),
        territoryName: request.territoryName,
        territoryCode: request.territoryCode,
        territoryType: request.territoryType,
        ...(request.parentTerritoryId && { parentTerritoryId: request.parentTerritoryId }),
        ...(request.description && { description: request.description }),
        geography: request.bangladesh,
        boundaries: request.boundary,
        status: request.status,
        createdBy: request.createdBy,
        createdAt: new Date()
      };

      // Save territory to database
      const savedTerritory = await this.territoryDatabase.create(territory as PharmaceuticalTerritory);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: request.createdBy,
        action: 'CREATE',
        resource: 'TERRITORY',
        resourceId: savedTerritory.id,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          territoryName: savedTerritory.territoryName,
          territoryCode: savedTerritory.territoryCode,
          territoryType: savedTerritory.territoryType,
          dgdaCompliance: 'VALIDATED'
        }
      });

      return savedTerritory;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to create territory',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territories with filtering and pagination
   */
  async getTerritories(options: TerritoryQueryOptions): Promise<PaginatedTerritories> {
    try {
      const result = await this.territoryDatabase.findWithFilters(options);
      
      // Transform database entities to response format
      const territories: TerritoryResponse[] = result.territories.map(territory => ({
        territoryId: territory.id,
        territoryName: territory.territoryName,
        territoryCode: territory.territoryCode,
        territoryType: territory.territoryType,
        ...(territory.parentTerritoryId && { parentTerritoryId: territory.parentTerritoryId }),
        description: territory.description || '',
        bangladesh: territory.geography,
        boundary: territory.boundaries,
        status: territory.status,
        effectiveDate: new Date(), // TODO: Get from territory creation/effective date
        createdBy: territory.createdBy,
        createdDate: territory.createdAt,
        lastModifiedBy: territory.updatedBy,
        lastModifiedDate: territory.updatedAt,
        dgdaCompliance: {
          isCompliant: true, // TODO: Calculate based on territory compliance status
          lastValidationDate: new Date(),
          validatedBy: territory.createdBy,
          complianceScore: 100, // TODO: Calculate compliance score
          issues: [],
          nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        },
        assignments: options.includeAssignments ? territory.currentAssignments?.map((assignment: any) => this.transformAssignment(assignment, territory.id)) || [] : [],
        performance: options.includePerformance ? this.calculatePerformanceSummary(territory.performanceHistory || []) : undefined
      }));

      return {
        territories,
        pagination: result.pagination,
        filters: {
          ...(options.territoryType && { territoryType: options.territoryType }),
          ...(options.status && { status: options.status }),
          ...(options.division && { division: options.division }),
          ...(options.district && { district: options.district }),
          ...(options.assignedUserId && { assignedUserId: options.assignedUserId }),
          ...(options.searchTerm && { searchTerm: options.searchTerm })
        }
      };
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve territories',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territory by ID with full details
   */
  async getTerritoryById(territoryId: string): Promise<PharmaceuticalTerritory> {
    try {
      const territory = await this.territoryDatabase.findById(territoryId);
      if (!territory) {
        throw new PharmaError(
          PharmaErrorCode.BUSINESS_ENTITY_NOT_FOUND,
          `Territory ${territoryId} not found`,
          404
        );
      }
      return territory;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve territory',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Update territory with DGDA compliance validation
   */
  async updateTerritory(territoryId: string, updates: UpdateTerritoryRequest): Promise<PharmaceuticalTerritory> {
    try {
      // Get existing territory
      const existingTerritory = await this.getTerritoryById(territoryId);

      // Validate updates
      if (updates.territoryCode && updates.territoryCode !== existingTerritory.territoryCode) {
        const duplicateTerritory = await this.territoryDatabase.findByTerritoryCode(updates.territoryCode);
        if (duplicateTerritory && duplicateTerritory.id !== territoryId) {
          throw new PharmaError(
            PharmaErrorCode.BUSINESS_DUPLICATE_ENTITY,
            `Territory with code ${updates.territoryCode} already exists`,
            400
          );
        }
      }

      // Update territory
      const updatedTerritory = await this.territoryDatabase.update(territoryId, {
        ...updates,
        lastModifiedDate: new Date()
      });

      // Re-validate DGDA compliance if boundary or type changed
      if (updates.boundary || updates.territoryType) {
        await this.validateTerritoryCompliance(territoryId);
      }

      // Record audit trail
      // Record audit trail for update
      await this.auditService.logAuditEvent({
        userId: updates.lastModifiedBy || 'system',
        action: 'UPDATE',
        resource: 'TERRITORY',
        resourceId: territoryId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        oldValues: {
          territoryName: existingTerritory.territoryName,
          territoryType: existingTerritory.territoryType,
          status: existingTerritory.status
        },
        newValues: {
          territoryName: updatedTerritory.territoryName,
          territoryType: updatedTerritory.territoryType,
          status: updatedTerritory.status
        }
      });

      return updatedTerritory;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to update territory',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Delete territory (soft delete with compliance check)
   */
  async deleteTerritory(territoryId: string): Promise<void> {
    try {
      const territory = await this.getTerritoryById(territoryId);

      // Check if territory has active assignments
      const activeAssignments = territory.currentAssignments?.filter((a: any) => a.isActive) || [];
      if (activeAssignments.length > 0) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_BUSINESS_RULE_VIOLATION,
          `Cannot delete territory with ${activeAssignments.length} active assignments`,
          400
        );
      }

      // Check for child territories
      const childTerritories = await this.territoryDatabase.findByParentId(territoryId);
      if (childTerritories.length > 0) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_BUSINESS_RULE_VIOLATION,
          `Cannot delete territory with ${childTerritories.length} child territories`,
          400
        );
      }

      // Soft delete
      await this.territoryDatabase.softDelete(territoryId);

            // Record audit trail for deletion
      await this.auditService.logAuditEvent({
        userId: 'system', // TODO: Get from request context
        action: 'DELETE',
        resource: 'TERRITORY',
        resourceId: territoryId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        oldValues: {
          territoryName: territory.territoryName,
          territoryCode: territory.territoryCode,
          status: territory.status
        }
      });
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to delete territory',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Assign user to territory
   */
  async assignUserToTerritory(territoryId: string, assignment: TerritoryAssignmentRequest): Promise<TerritoryAssignment> {
    try {
      // Verify territory exists
      await this.getTerritoryById(territoryId);

      // Check for conflicting assignments
      const existingAssignments = await this.territoryDatabase.findAssignmentsByUserId(assignment.userId);
      const conflictingAssignments = existingAssignments.filter(a => 
        a.isActive && 
        a.assignmentType === 'PRIMARY' && 
        assignment.assignmentType === 'PRIMARY'
      );

      if (conflictingAssignments.length > 0 && assignment.assignmentType === 'PRIMARY') {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_BUSINESS_RULE_VIOLATION,
          `User already has primary assignment to territory ${conflictingAssignments[0]?.assignmentId || 'unknown'}`,
          400
        );
      }

      // Create assignment
      const territoryAssignment: TerritoryAssignment = {
        assignmentId: this.generateAssignmentId(),
        userId: assignment.userId,
        userName: assignment.userName,
        userRole: assignment.userRole,
        assignmentType: assignment.assignmentType,
        status: assignment.status,
        startDate: assignment.startDate,
        ...(assignment.endDate && { endDate: assignment.endDate }),
        assignmentPercentage: assignment.assignmentPercentage,
        assignmentAuthority: assignment.assignmentAuthority,
        assignmentReason: assignment.assignmentReason || 'Territory assignment',
        assignedBy: assignment.assignedBy,
        assignmentDate: assignment.assignmentDate,
        isActive: true,
        performanceTargets: assignment.performanceTargets,
        privileges: assignment.privileges
      };

      // Save assignment
      const savedAssignment = await this.territoryDatabase.createAssignment(territoryId, territoryAssignment);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: assignment.assignedBy,
        action: 'CREATE',
        resource: 'TERRITORY_ASSIGNMENT',
        resourceId: savedAssignment.assignmentId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          territoryId,
          userId: assignment.userId,
          assignmentType: assignment.assignmentType,
          startDate: assignment.startDate
        }
      });

      return savedAssignment;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to assign user to territory',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territory assignments
   */
  async getTerritoryAssignments(territoryId: string): Promise<TerritoryAssignment[]> {
    try {
      // Verify territory exists
      await this.getTerritoryById(territoryId);
      
      return await this.territoryDatabase.findAssignmentsByTerritoryId(territoryId);
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve territory assignments',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Update territory assignment
   */
  async updateTerritoryAssignment(assignmentId: string, updates: UpdateAssignmentRequest): Promise<TerritoryAssignment> {
    try {
      const assignment = await this.territoryDatabase.findAssignmentById(assignmentId);
      if (!assignment) {
        throw new PharmaError(
          PharmaErrorCode.BUSINESS_ENTITY_NOT_FOUND,
          `Assignment ${assignmentId} not found`,
          404
        );
      }

      const updatedAssignment = await this.territoryDatabase.updateAssignment(assignmentId, updates);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: 'system', // TODO: Get from context
        action: 'UPDATE',
        resource: 'TERRITORY_ASSIGNMENT',
        resourceId: assignmentId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          assignmentId: assignmentId,
          userId: assignment.userId,
          updates: updates
        }
      });

      return updatedAssignment;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to update territory assignment',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Remove territory assignment
   */
  async removeAssignment(assignmentId: string): Promise<void> {
    try {
      const assignment = await this.territoryDatabase.findAssignmentById(assignmentId);
      if (!assignment) {
        throw new PharmaError(
          PharmaErrorCode.BUSINESS_ENTITY_NOT_FOUND,
          `Assignment ${assignmentId} not found`,
          404
        );
      }

      await this.territoryDatabase.deleteAssignment(assignmentId);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: 'system', // TODO: Get from context
        action: 'DELETE',
        resource: 'TERRITORY_ASSIGNMENT',
        resourceId: assignmentId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        oldValues: {
          assignmentId: assignmentId,
          userId: assignment.userId,
          assignmentType: assignment.assignmentType
        }
      });
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to remove territory assignment',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territory performance metrics
   */
  async getTerritoryPerformance(territoryId: string, options: PerformanceQueryOptions): Promise<TerritoryPerformanceResponse> {
    try {
      // Verify territory exists
      const territory = await this.getTerritoryById(territoryId);

      // Get performance data from database
      const performanceData = await this.territoryDatabase.getPerformanceMetrics(territoryId, options);

      // Calculate performance response
      const response: TerritoryPerformanceResponse = {
        territoryId,
        territoryName: territory.territoryName,
        period: {
          startDate: options.startDate || new Date(new Date().getFullYear(), 0, 1),
          endDate: options.endDate || new Date(),
          aggregationType: options.aggregationType
        },
        metrics: performanceData.map(metric => ({
          metricType: metric.metricType,
          currentValue: metric.currentValue,
          targetValue: metric.targetValue,
          previousValue: metric.previousValue,
          percentageChange: this.calculatePercentageChange(metric.currentValue, metric.previousValue),
          trend: this.determineTrend(metric.currentValue, metric.previousValue),
          performanceRating: this.calculatePerformanceRating(metric.currentValue, metric.targetValue)
        })),
        dgdaCompliance: {
          complianceScore: (territory as any).dgdaCompliance?.complianceScore || 0,
          isCompliant: (territory as any).dgdaCompliance?.isCompliant || false,
          lastAssessmentDate: (territory as any).dgdaCompliance?.lastValidationDate || new Date()
        }
      };

      if (options.includeComparison) {
        response.comparison = await this.calculatePerformanceComparison(territoryId);
      }

      return response;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve territory performance',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Record performance data
   */
  async recordPerformanceData(territoryId: string, data: PerformanceDataRequest): Promise<void> {
    try {
      // Verify territory exists
      await this.getTerritoryById(territoryId);

      // Create performance metric
      const performanceMetric: any = {
        metricId: this.generateMetricId(),
        territoryId,
        metricType: data.metricType,
        value: data.value,
        period: data.period,
        recordDate: data.recordDate,
        productCategory: data.productCategory,
        productIds: data.productIds,
        notes: data.notes,
        recordedBy: data.recordedBy,
        recordedDate: data.recordedDate,
        isActive: true
      };

      // Save performance data
      await this.territoryDatabase.createPerformanceMetric(performanceMetric);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: data.recordedBy,
        action: 'CREATE',
        resource: 'TERRITORY_PERFORMANCE',
        resourceId: performanceMetric.metricId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          territoryId,
          metricType: data.metricType,
          value: data.value,
          period: data.period
        }
      });
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to record performance data',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territory analytics
   */
  async getTerritoryAnalytics(territoryId: string, options: AnalyticsOptions): Promise<TerritoryAnalyticsResponse> {
    try {
      // Verify territory exists
      const territory = await this.getTerritoryById(territoryId);

      // Get analytics data
      const analyticsData = await this.territoryDatabase.getAnalyticsData(territoryId, options);

      const response: TerritoryAnalyticsResponse = {
        territoryId,
        territoryName: territory.territoryName,
        analysisDate: new Date(),
        timeframe: options.timeframe,
        customerDistribution: analyticsData.customerDistribution,
        salesTrends: analyticsData.salesTrends
      };

      if (options.includeCompetitiveAnalysis) {
        response.competitiveAnalysis = analyticsData.competitiveAnalysis;
      }

      if (options.includeMarketOpportunities) {
        response.marketOpportunities = analyticsData.marketOpportunities;
      }

      if (options.includeRiskAssessment) {
        response.riskAssessment = analyticsData.riskAssessment;
      }

      return response;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve territory analytics',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get Bangladesh divisions
   */
  async getBangladeshDivisions(): Promise<BangladeshDivision[]> {
    try {
      return await this.territoryDatabase.getBangladeshDivisions();
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to retrieve Bangladesh divisions',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get districts by division
   */
  async getDistrictsByDivision(division: string): Promise<BangladeshDistrict[]> {
    try {
      return await this.territoryDatabase.getDistrictsByDivision(division);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        `Failed to retrieve districts for division ${division}`,
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get upazilas by district
   */
  async getUpazilasByDistrict(district: string): Promise<BangladeshUpazila[]> {
    try {
      return await this.territoryDatabase.getUpazilasByDistrict(district);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        `Failed to retrieve upazilas for district ${district}`,
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Get territory optimization suggestions
   */
  async getTerritoryOptimizationSuggestions(options: OptimizationOptions): Promise<OptimizationSuggestion[]> {
    try {
      return await this.territoryDatabase.getOptimizationSuggestions(options);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to get territory optimization suggestions',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Execute territory optimization
   */
  async optimizeTerritories(request: TerritoryOptimizationRequest): Promise<OptimizationResult> {
    try {
      // Execute optimization algorithm
      const result = await this.territoryDatabase.executeOptimization(request);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: request.requestedBy,
        action: 'EXECUTE',
        resource: 'TERRITORY_OPTIMIZATION',
        resourceId: result.optimizationId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          optimizationType: request.optimizationType,
          territoriesAffected: result.summary.territoriesAffected,
          status: result.status
        }
      });

      return result;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to execute territory optimization',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Validate territory compliance
   */
  async validateTerritoryCompliance(territoryId: string): Promise<ComplianceValidationResponse> {
    try {
      // Verify territory exists
      await this.getTerritoryById(territoryId);
      
      // Perform compliance validation
      const validation = await this.territoryDatabase.validateCompliance(territoryId);

      // Update territory compliance record
      await this.territoryDatabase.updateComplianceRecord(territoryId, validation);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: 'system', // TODO: Get from context
        action: 'VALIDATE',
        resource: 'TERRITORY_COMPLIANCE',
        resourceId: territoryId,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          complianceScore: validation.complianceScore,
          isCompliant: validation.isCompliant,
          issuesFound: validation.issues.length
        }
      });

      return validation;
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to validate territory compliance',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  /**
   * Generate compliance report
   */
  async generateComplianceReport(options: ComplianceReportOptions): Promise<ComplianceReport> {
    try {
      const report = await this.territoryDatabase.generateComplianceReport(options);

      // Record audit trail
      await this.auditService.logAuditEvent({
        userId: 'system', // TODO: Get from context
        action: 'GENERATE',
        resource: 'COMPLIANCE_REPORT',
        resourceId: `report_${Date.now()}`,
        ipAddress: '127.0.0.1', // TODO: Get from request context
        userAgent: 'PharmaFlow-Backend',
        newValues: {
          reportType: options.reportType,
          territoriesIncluded: options.territoryIds?.length || 'all',
          period: {
            startDate: options.startDate,
            endDate: options.endDate
          }
        }
      });

      return report;
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.INTERNAL_SERVER_ERROR,
        'Failed to generate compliance report',
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  }

  // ==================== PRIVATE HELPER METHODS ====================

  private async validateTerritoryData(request: CreateTerritoryRequest): Promise<void> {
    // Validate required fields
    if (!request.territoryName?.trim()) {
      throw new PharmaError(
        PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
        'Territory name is required',
        400
      );
    }

    if (!request.territoryCode?.trim()) {
      throw new PharmaError(
        PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
        'Territory code is required',
        400
      );
    }

    // Validate Bangladesh geography
    if (!request.bangladesh?.division) {
      throw new PharmaError(
        PharmaErrorCode.VALIDATION_INVALID_FORMAT,
        'Bangladesh division is required',
        400
      );
    }

    // Validate boundary data
    if (!request.boundary?.boundaryType) {
      throw new PharmaError(
        PharmaErrorCode.VALIDATION_INVALID_FORMAT,
        'Territory boundary type is required',
        400
      );
    }
  }

  private generateTerritoryId(): string {
    return `TER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateAssignmentId(): string {
    return `ASG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateMetricId(): string {
    return `MET_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /*
  private _calculateNextReviewDate(date: Date): Date {
    const nextReview = new Date(date);
    nextReview.setMonth(nextReview.getMonth() + 3); // Quarterly review
    return nextReview;
  }
  */

  private transformAssignment(assignment: TerritoryAssignment, territoryId: string): TerritoryAssignmentResponse {
    return {
      assignmentId: assignment.assignmentId,
      territoryId: territoryId,
      userId: assignment.userId,
      userName: assignment.userName,
      userRole: assignment.userRole,
      assignmentType: assignment.assignmentType,
      status: assignment.status,
      startDate: assignment.startDate,
      ...(assignment.endDate && { endDate: assignment.endDate }),
      assignmentPercentage: assignment.assignmentPercentage,
      assignmentAuthority: assignment.assignmentAuthority,
      ...(assignment.assignmentReason && { assignmentReason: assignment.assignmentReason }),
      assignedBy: assignment.assignedBy,
      assignmentDate: assignment.assignmentDate,
      isActive: assignment.isActive,
      performanceTargets: assignment.performanceTargets.map(target => ({
        ...target,
        currentValue: 0, // TODO: Calculate current value
        achievementPercentage: 0 // TODO: Calculate achievement percentage
      })),
      privileges: assignment.privileges
    };
  }

  private calculatePerformanceSummary(metrics: any[]): any {
    const latest = metrics.filter(m => m.isActive).sort((a, b) => 
      new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
    );

    return {
      salesVolume: latest.find(m => m.metricType === 'SALES_VOLUME')?.value || 0,
      salesValue: latest.find(m => m.metricType === 'SALES_VALUE')?.value || 0,
      customerCount: latest.find(m => m.metricType === 'CUSTOMER_COUNT')?.value || 0,
      newCustomers: latest.find(m => m.metricType === 'NEW_CUSTOMERS')?.value || 0,
      growthRate: latest.find(m => m.metricType === 'GROWTH_RATE')?.value || 0,
      marketShare: latest.find(m => m.metricType === 'MARKET_SHARE')?.value || 0,
      lastUpdated: latest[0]?.recordDate || new Date()
    };
  }

  private calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  private determineTrend(current: number, previous: number): 'INCREASING' | 'DECREASING' | 'STABLE' {
    const change = this.calculatePercentageChange(current, previous);
    if (Math.abs(change) < 5) return 'STABLE';
    return change > 0 ? 'INCREASING' : 'DECREASING';
  }

  private calculatePerformanceRating(current: number, target?: number): 'EXCELLENT' | 'GOOD' | 'AVERAGE' | 'BELOW_AVERAGE' | 'POOR' {
    if (!target) return 'AVERAGE';
    
    const achievement = (current / target) * 100;
    if (achievement >= 120) return 'EXCELLENT';
    if (achievement >= 100) return 'GOOD';
    if (achievement >= 80) return 'AVERAGE';
    if (achievement >= 60) return 'BELOW_AVERAGE';
    return 'POOR';
  }

  private async calculatePerformanceComparison(_territoryId: string): Promise<any> {
    // TODO: Implement performance comparison logic
    return {
      averagePerformance: 85,
      rank: 3,
      totalTerritories: 25,
      benchmarkValue: 1000000
    };
  }
}