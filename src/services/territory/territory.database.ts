/**
 * Territory Database Service - PharmaFlow Territory Management
 * 
 * Database operations for territory management with PostgreSQL integration,
 * DGDA compliance tracking, and Bangladesh geographical data support.
 */

import { 
  PharmaceuticalTerritory,
  TerritoryAssignment,
  TerritoryQuota,
  TerritoryCustomerMapping,
  TerritoryAnalytics
} from '../../models/territory';

import {
  TerritoryQueryOptions,
  PerformanceQueryOptions,
  AnalyticsOptions,
  ComplianceReportOptions,
  OptimizationOptions,
  ComplianceValidationResponse,
  ComplianceReport,
  OptimizationSuggestion,
  OptimizationResult,
  BangladeshDivision,
  BangladeshDistrict,
  BangladeshUpazila,
  UpdateAssignmentRequest,
  UpdateTerritoryRequest
} from '../../interfaces/territory.interfaces';

import { Pool } from 'pg';
import { PharmaError, PharmaErrorCode } from '../../middleware/error-handler';

export class TerritoryDatabase {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Create a new territory
   */
  async create(territory: PharmaceuticalTerritory): Promise<PharmaceuticalTerritory> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const insertQuery = `
        INSERT INTO territories (
          territory_id, territory_code, territory_name, description, territory_type, status,
          company_id, parent_territory_id, hierarchy_level, geography, boundaries,
          assignment_status, total_customers, active_customers, customer_density,
          market_characteristics, settings, is_active, created_by, created_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
        RETURNING *
      `;

      const values = [
        territory.id,
        territory.territoryCode,
        territory.territoryName,
        territory.description,
        territory.territoryType,
        territory.status,
        territory.companyId,
        territory.parentTerritoryId,
        territory.hierarchyLevel,
        JSON.stringify(territory.geography),
        JSON.stringify(territory.boundaries),
        territory.assignmentStatus,
        territory.totalCustomers,
        territory.activeCustomers,
        territory.customerDensity,
        JSON.stringify(territory.marketCharacteristics),
        JSON.stringify(territory.settings),
        territory.isActive,
        territory.createdBy,
        territory.createdAt
      ];

      const result = await client.query(insertQuery, values);
      
      await client.query('COMMIT');
      return this.mapRowToTerritory(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to create territory in database',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find territory by ID
   */
  async findById(territoryId: string): Promise<PharmaceuticalTerritory | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT t.*, 
               array_agg(DISTINCT ta.*) as assignments,
               array_agg(DISTINCT tq.*) as quotas,
               array_agg(DISTINCT tcm.*) as customer_mappings
        FROM territories t
        LEFT JOIN territory_assignments ta ON t.territory_id = ta.territory_id AND ta.is_active = true
        LEFT JOIN territory_quotas tq ON t.territory_id = tq.territory_id AND tq.is_active = true
        LEFT JOIN territory_customer_mappings tcm ON t.territory_id = tcm.territory_id AND tcm.is_active = true
        WHERE t.territory_id = $1 AND t.is_active = true
        GROUP BY t.territory_id
      `;

      const result = await client.query(query, [territoryId]);
      
      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToTerritory(result.rows[0]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve territory from database',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find territory by territory code
   */
  async findByTerritoryCode(territoryCode: string): Promise<PharmaceuticalTerritory | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM territories 
        WHERE territory_code = $1 AND is_active = true
      `;

      const result = await client.query(query, [territoryCode]);
      
      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToTerritory(result.rows[0]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to find territory by code',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find territories with filters and pagination
   */
  async findWithFilters(options: TerritoryQueryOptions): Promise<{
    territories: PharmaceuticalTerritory[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const client = await this.pool.connect();
    try {
      // Build WHERE clause
      const conditions: string[] = ['t.is_active = true'];
      const params: any[] = [];
      let paramIndex = 1;

      if (options.territoryType) {
        conditions.push(`t.territory_type = $${paramIndex++}`);
        params.push(options.territoryType);
      }

      if (options.status) {
        conditions.push(`t.status = $${paramIndex++}`);
        params.push(options.status);
      }

      if (options.division) {
        conditions.push(`t.geography->>'division' = $${paramIndex++}`);
        params.push(options.division);
      }

      if (options.district) {
        conditions.push(`t.geography->>'district' = $${paramIndex++}`);
        params.push(options.district);
      }

      if (options.assignedUserId) {
        conditions.push(`ta.user_id = $${paramIndex++}`);
        params.push(options.assignedUserId);
      }

      if (options.searchTerm) {
        conditions.push(`(t.territory_name ILIKE $${paramIndex++} OR t.territory_code ILIKE $${paramIndex++})`);
        params.push(`%${options.searchTerm}%`, `%${options.searchTerm}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Count total records
      const countQuery = `
        SELECT COUNT(DISTINCT t.territory_id) as total
        FROM territories t
        LEFT JOIN territory_assignments ta ON t.territory_id = ta.territory_id AND ta.is_active = true
        ${whereClause}
      `;

      const countResult = await client.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);

      // Calculate pagination
      const totalPages = Math.ceil(total / options.limit);
      const offset = (options.page - 1) * options.limit;

      // Build main query with joins if needed
      let joinClause = '';
      if (options.includeAssignments) {
        joinClause += ' LEFT JOIN territory_assignments ta2 ON t.territory_id = ta2.territory_id AND ta2.is_active = true';
      }

      const dataQuery = `
        SELECT t.*, 
               ${options.includeAssignments ? 'array_agg(DISTINCT ta2.*) as assignments,' : ''}
               COUNT(*) OVER() as total_count
        FROM territories t
        LEFT JOIN territory_assignments ta ON t.territory_id = ta.territory_id AND ta.is_active = true
        ${joinClause}
        ${whereClause}
        GROUP BY t.territory_id
        ORDER BY ${options.sortBy} ${options.sortOrder}
        LIMIT $${paramIndex++} OFFSET $${paramIndex++}
      `;

      params.push(options.limit, offset);

      const result = await client.query(dataQuery, params);

      const territories = result.rows.map(row => this.mapRowToTerritory(row));

      return {
        territories,
        pagination: {
          page: options.page,
          limit: options.limit,
          total,
          totalPages,
          hasNext: options.page < totalPages,
          hasPrev: options.page > 1
        }
      };
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve territories with filters',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find territories by parent ID
   */
  async findByParentId(parentTerritoryId: string): Promise<PharmaceuticalTerritory[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM territories 
        WHERE parent_territory_id = $1 AND is_active = true
        ORDER BY territory_name
      `;

      const result = await client.query(query, [parentTerritoryId]);
      return result.rows.map(row => this.mapRowToTerritory(row));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to find child territories',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Update territory
   */
  async update(territoryId: string, updates: UpdateTerritoryRequest): Promise<PharmaceuticalTerritory> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Build dynamic update query
      const setClause: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (updates.territoryName) {
        setClause.push(`territory_name = $${paramIndex++}`);
        params.push(updates.territoryName);
      }

      if (updates.description !== undefined) {
        setClause.push(`description = $${paramIndex++}`);
        params.push(updates.description);
      }

      if (updates.status) {
        setClause.push(`status = $${paramIndex++}`);
        params.push(updates.status);
      }

      if (updates.boundary) {
        setClause.push(`boundaries = $${paramIndex++}`);
        params.push(JSON.stringify(updates.boundary));
      }

      if (updates.metadata) {
        setClause.push(`settings = $${paramIndex++}`);
        params.push(JSON.stringify(updates.metadata));
      }

      setClause.push(`updated_by = $${paramIndex++}`);
      params.push(updates.lastModifiedBy);

      setClause.push(`updated_date = $${paramIndex++}`);
      params.push(updates.lastModifiedDate);

      params.push(territoryId);

      const updateQuery = `
        UPDATE territories 
        SET ${setClause.join(', ')}
        WHERE territory_id = $${paramIndex} AND is_active = true
        RETURNING *
      `;

      const result = await client.query(updateQuery, params);

      if (result.rows.length === 0) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          `Territory ${territoryId} not found`,
          404
        );
      }

      await client.query('COMMIT');
      return this.mapRowToTerritory(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to update territory',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Soft delete territory
   */
  async softDelete(territoryId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      const updateQuery = `
        UPDATE territories 
        SET is_active = false, deleted_date = NOW()
        WHERE territory_id = $1 AND is_active = true
      `;

      await client.query(updateQuery, [territoryId]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to delete territory',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Create territory assignment
   */
  async createAssignment(territoryId: string, assignment: TerritoryAssignment): Promise<TerritoryAssignment> {
    const client = await this.pool.connect();
    try {
      const insertQuery = `
        INSERT INTO territory_assignments (
          assignment_id, territory_id, user_id, user_name, user_role, assignment_type,
          status, start_date, end_date, assignment_percentage, assignment_authority,
          assignment_reason, assigned_by, assignment_date, is_active,
          performance_targets, privileges
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
      `;

      const values = [
        assignment.assignmentId,
        territoryId, // Pass territoryId as parameter
        assignment.userId,
        assignment.userName,
        assignment.userRole,
        assignment.assignmentType,
        assignment.status,
        assignment.startDate,
        assignment.endDate,
        assignment.assignmentPercentage,
        assignment.assignmentAuthority,
        assignment.assignmentReason,
        assignment.assignedBy,
        assignment.assignmentDate,
        assignment.isActive,
        JSON.stringify(assignment.performanceTargets),
        JSON.stringify(assignment.privileges)
      ];

      const result = await client.query(insertQuery, values);
      return this.mapRowToAssignment(result.rows[0]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to create territory assignment',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find assignments by territory ID
   */
  async findAssignmentsByTerritoryId(territoryId: string): Promise<TerritoryAssignment[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM territory_assignments 
        WHERE territory_id = $1 AND is_active = true
        ORDER BY assignment_date DESC
      `;

      const result = await client.query(query, [territoryId]);
      return result.rows.map(row => this.mapRowToAssignment(row));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve territory assignments',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find assignments by user ID
   */
  async findAssignmentsByUserId(userId: string): Promise<TerritoryAssignment[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM territory_assignments 
        WHERE user_id = $1 AND is_active = true
        ORDER BY assignment_date DESC
      `;

      const result = await client.query(query, [userId]);
      return result.rows.map(row => this.mapRowToAssignment(row));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve user assignments',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Find assignment by ID
   */
  async findAssignmentById(assignmentId: string): Promise<TerritoryAssignment | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT * FROM territory_assignments 
        WHERE assignment_id = $1 AND is_active = true
      `;

      const result = await client.query(query, [assignmentId]);
      
      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToAssignment(result.rows[0]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve assignment',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Update territory assignment
   */
  async updateAssignment(assignmentId: string, updates: UpdateAssignmentRequest): Promise<TerritoryAssignment> {
    const client = await this.pool.connect();
    try {
      // Build dynamic update query
      const setClause: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (updates.assignmentType) {
        setClause.push(`assignment_type = $${paramIndex++}`);
        params.push(updates.assignmentType);
      }

      if (updates.status) {
        setClause.push(`status = $${paramIndex++}`);
        params.push(updates.status);
      }

      if (updates.startDate) {
        setClause.push(`start_date = $${paramIndex++}`);
        params.push(updates.startDate);
      }

      if (updates.endDate !== undefined) {
        setClause.push(`end_date = $${paramIndex++}`);
        params.push(updates.endDate);
      }

      if (updates.assignmentPercentage) {
        setClause.push(`assignment_percentage = $${paramIndex++}`);
        params.push(updates.assignmentPercentage);
      }

      if (updates.performanceTargets) {
        setClause.push(`performance_targets = $${paramIndex++}`);
        params.push(JSON.stringify(updates.performanceTargets));
      }

      if (updates.privileges) {
        setClause.push(`privileges = $${paramIndex++}`);
        params.push(JSON.stringify(updates.privileges));
      }

      setClause.push(`updated_date = $${paramIndex++}`);
      params.push(new Date());

      params.push(assignmentId);

      const updateQuery = `
        UPDATE territory_assignments 
        SET ${setClause.join(', ')}
        WHERE assignment_id = $${paramIndex} AND is_active = true
        RETURNING *
      `;

      const result = await client.query(updateQuery, params);

      if (result.rows.length === 0) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          `Assignment ${assignmentId} not found`,
          404
        );
      }

      return this.mapRowToAssignment(result.rows[0]);
    } catch (error) {
      if (error instanceof PharmaError) {
        throw error;
      }
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to update assignment',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Delete assignment
   */
  async deleteAssignment(assignmentId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      const updateQuery = `
        UPDATE territory_assignments 
        SET is_active = false, deleted_date = NOW()
        WHERE assignment_id = $1 AND is_active = true
      `;

      await client.query(updateQuery, [assignmentId]);
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to delete assignment',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Get Bangladesh divisions
   */
  async getBangladeshDivisions(): Promise<BangladeshDivision[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT 
          division_id,
          division_name,
          division_code,
          area,
          population,
          pharmaceutical_companies
        FROM bangladesh_divisions
        ORDER BY division_name
      `;

      const result = await client.query(query);
      
      return result.rows.map(row => ({
        divisionId: row.division_id,
        divisionName: row.division_name,
        divisionCode: row.division_code,
        districts: [], // Will be populated when needed
        area: row.area,
        population: row.population,
        pharmaceuticalCompanies: row.pharmaceutical_companies
      }));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve Bangladesh divisions',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Get districts by division
   */
  async getDistrictsByDivision(division: string): Promise<BangladeshDistrict[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT 
          district_id,
          district_name,
          district_code,
          division_id,
          division_name,
          area,
          population,
          pharmaceutical_distributors
        FROM bangladesh_districts
        WHERE division_name = $1
        ORDER BY district_name
      `;

      const result = await client.query(query, [division]);
      
      return result.rows.map(row => ({
        districtId: row.district_id,
        districtName: row.district_name,
        districtCode: row.district_code,
        divisionId: row.division_id,
        divisionName: row.division_name,
        upazilas: [], // Will be populated when needed
        area: row.area,
        population: row.population,
        pharmaceuticalDistributors: row.pharmaceutical_distributors
      }));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve districts',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  /**
   * Get upazilas by district
   */
  async getUpazilasByDistrict(district: string): Promise<BangladeshUpazila[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT 
          upazila_id,
          upazila_name,
          upazila_code,
          district_id,
          district_name,
          area,
          population,
          healthcare_facilities
        FROM bangladesh_upazilas
        WHERE district_name = $1
        ORDER BY upazila_name
      `;

      const result = await client.query(query, [district]);
      
      return result.rows.map(row => ({
        upazilaId: row.upazila_id,
        upazilaName: row.upazila_name,
        upazilaCode: row.upazila_code,
        districtId: row.district_id,
        districtName: row.district_name,
        unions: [], // Will be populated when needed
        area: row.area,
        population: row.population,
        healthcareFacilities: row.healthcare_facilities
      }));
    } catch (error) {
      throw new PharmaError(
        PharmaErrorCode.DATABASE_CONNECTION_ERROR,
        'Failed to retrieve upazilas',
        500,
        error as Record<string, any>
      );
    } finally {
      client.release();
    }
  }

  // ==================== STUB METHODS (TO BE IMPLEMENTED) ====================

  async getPerformanceMetrics(_territoryId: string, _options: PerformanceQueryOptions): Promise<any[]> {
    // TODO: Implement performance metrics retrieval
    return [];
  }

  async createPerformanceMetric(_metric: any): Promise<void> {
    // TODO: Implement performance metric creation
  }

  async getAnalyticsData(_territoryId: string, _options: AnalyticsOptions): Promise<any> {
    // TODO: Implement analytics data retrieval
    return {
      customerDistribution: {
        totalCustomers: 0,
        byType: { hospitals: 0, pharmacies: 0, clinics: 0, distributors: 0, others: 0 },
        byGeography: []
      },
      salesTrends: []
    };
  }

  async getOptimizationSuggestions(_options: OptimizationOptions): Promise<OptimizationSuggestion[]> {
    // TODO: Implement optimization suggestions
    return [];
  }

  async executeOptimization(_request: any): Promise<OptimizationResult> {
    // TODO: Implement territory optimization
    return {
      optimizationId: 'opt_' + Date.now(),
      requestId: 'req_' + Date.now(),
      status: 'COMPLETED',
      executionDate: new Date(),
      summary: {
        territoriesAffected: 0,
        improvementAchieved: 0,
        issuesEncountered: []
      },
      changes: [],
      rollbackAvailable: false,
      nextRecommendations: []
    };
  }

  async validateCompliance(territoryId: string): Promise<ComplianceValidationResponse> {
    // TODO: Implement compliance validation
    return {
      territoryId,
      isCompliant: true,
      validationDate: new Date(),
      validatedBy: 'system',
      complianceScore: 100,
      issues: [],
      recommendations: [],
      nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
    };
  }

  async updateComplianceRecord(_territoryId: string, _validation: ComplianceValidationResponse): Promise<void> {
    // TODO: Implement compliance record update
  }

  async generateComplianceReport(options: ComplianceReportOptions): Promise<ComplianceReport> {
    // TODO: Implement compliance report generation
    return {
      reportType: options.reportType,
      generatedDate: new Date(),
      period: {
        startDate: options.startDate || new Date(),
        endDate: options.endDate || new Date()
      },
      summary: {
        totalTerritories: 0,
        compliantTerritories: 0,
        nonCompliantTerritories: 0,
        overallComplianceRate: 100
      },
      territories: [],
      trends: [],
      recommendations: []
    };
  }

  // ==================== PRIVATE HELPER METHODS ====================

  private mapRowToTerritory(row: any): PharmaceuticalTerritory {
    return {
      id: row.territory_id,
      territoryCode: row.territory_code,
      territoryName: row.territory_name,
      description: row.description,
      territoryType: row.territory_type,
      status: row.status,
      companyId: row.company_id,
      businessUnit: row.business_unit,
      salesDivision: row.sales_division,
      region: row.region,
      parentTerritoryId: row.parent_territory_id,
      childTerritoryIds: row.child_territory_ids || [],
      hierarchyLevel: row.hierarchy_level,
      territoryPath: row.territory_path || [],
      geography: row.geography ? JSON.parse(row.geography) : {},
      boundaries: row.boundaries ? JSON.parse(row.boundaries) : {},
      centerPoint: row.center_point ? JSON.parse(row.center_point) : undefined,
      areaSize: row.area_size,
      currentAssignments: row.assignments ? row.assignments.filter((a: any) => a).map((a: any) => this.mapRowToAssignment(a)) : [],
      assignmentHistory: [],
      primaryAssignedUserId: row.primary_assigned_user_id,
      assignmentStatus: row.assignment_status,
      quotas: row.quotas ? row.quotas.filter((q: any) => q).map((q: any) => this.mapRowToQuota(q)) : [],
      performanceHistory: [],
      targetMetrics: {},
      customerMappings: row.customer_mappings ? row.customer_mappings.filter((cm: any) => cm).map((cm: any) => this.mapRowToCustomerMapping(cm)) : [],
      totalCustomers: row.total_customers || 0,
      activeCustomers: row.active_customers || 0,
      customerCapacity: row.customer_capacity,
      customerDensity: row.customer_density || 0,
      marketCharacteristics: row.market_characteristics ? JSON.parse(row.market_characteristics) : {},
      analytics: {} as TerritoryAnalytics,
      visitFrequencyRequirements: [],
      coverageRequirements: {} as any,
      operatingCosts: {} as any,
      activeAlerts: [],
      alertCount: 0,
      lastPerformanceReview: row.last_performance_review,
      nextPerformanceReview: row.next_performance_review,
      settings: row.settings ? JSON.parse(row.settings) : {},
      strategicObjectives: [],
      actionPlans: [],
      externalReferences: [],
      isActive: row.is_active,
      priorityLevel: row.priority_level || 'MEDIUM',
      tags: row.tags || [],
      customFields: row.custom_fields ? JSON.parse(row.custom_fields) : {},
      auditTrail: [], // Will be populated separately if needed
      version: row.version || 1,
      createdBy: row.created_by,
      createdAt: row.created_date,
      updatedBy: row.updated_by,
      updatedAt: row.updated_date
    };
  }

  private mapRowToAssignment(row: any): TerritoryAssignment {
    return {
      assignmentId: row.assignment_id,
      userId: row.user_id,
      userName: row.user_name,
      userRole: row.user_role,
      assignmentType: row.assignment_type,
      status: row.status,
      startDate: row.start_date,
      endDate: row.end_date,
      assignmentPercentage: row.assignment_percentage,
      assignmentAuthority: row.assignment_authority,
      assignmentReason: row.assignment_reason,
      assignedBy: row.assigned_by,
      assignmentDate: row.assignment_date,
      isActive: row.is_active,
      performanceTargets: row.performance_targets ? JSON.parse(row.performance_targets) : [],
      privileges: row.privileges ? JSON.parse(row.privileges) : {}
    };
  }

  private mapRowToQuota(row: any): TerritoryQuota {
    return {
      quotaId: row.quota_id,
      quotaName: row.quota_name,
      quotaType: row.quota_type,
      targetValue: row.target_value,
      achievementValue: row.achievement_value,
      achievementPercentage: row.achievement_percentage,
      quotaPeriod: row.quota_period,
      periodStartDate: row.period_start_date,
      periodEndDate: row.period_end_date,
      productCategory: row.product_category,
      productIds: row.product_ids,
      weightage: row.weightage,
      isMandatory: row.is_mandatory,
      quotaStatus: row.quota_status,
      variance: row.variance,
      variancePercentage: row.variance_percentage
    };
  }

  private mapRowToCustomerMapping(row: any): TerritoryCustomerMapping {
    return {
      customerId: row.customer_id,
      customerName: row.customer_name,
      customerType: row.customer_type,
      customerGeography: row.customer_geography ? JSON.parse(row.customer_geography) : {},
      assignmentDate: row.assignment_date,
      assignmentReason: row.assignment_reason,
      isPrimaryTerritory: row.is_primary_territory,
      assignmentPriority: row.assignment_priority,
      lastVisitDate: row.last_visit_date,
      nextPlannedVisit: row.next_planned_visit,
      visitFrequency: row.visit_frequency,
      customerStatus: row.customer_status,
      potentialValue: row.potential_value,
      currentValue: row.current_value,
      performanceMetrics: row.performance_metrics ? JSON.parse(row.performance_metrics) : {}
    };
  }
}