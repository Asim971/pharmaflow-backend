/**
 * Territory Routes - PharmaFlow Territory Management API
 * 
 * REST API endpoints for territory management operations with DGDA compliance,
 * Bangladesh geographical integration, and pharmaceutical industry requirements.
 */

import { Router } from 'express';
import { Pool } from 'pg';
import { TerritoryController } from '../controllers/territory.controller';
import { TerritoryService } from '../services/territory/territory.service';
import { TerritoryDatabase } from '../services/territory/territory.database';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { DGDAMiddleware } from '../middleware/dgda-validation';
import { requireAuth } from '../middleware/auth-integration';

export const createTerritoryRoutes = (dbPool: Pool, auditService: AuditTrailService): Router => {
  const router = Router();

  // Initialize territory-specific services
  const territoryDatabase = new TerritoryDatabase(dbPool);
  const territoryService = new TerritoryService(territoryDatabase, auditService);
  const dgdaMiddleware = new DGDAMiddleware();
  const territoryController = new TerritoryController(territoryService, dgdaMiddleware);

  // Apply authentication middleware to all routes
  router.use(requireAuth);

  /**
   * @route   POST /api/territories
   * @desc    Create a new territory
   * @access  Private
   */
  router.post(
    '/',
    territoryController.createTerritory
  );

  /**
   * @route   GET /api/territories
   * @desc    Get territories with filtering and pagination
   * @access  Private
   */
  router.get(
    '/',
    territoryController.getTerritories
  );

  /**
   * @route   GET /api/territories/:id
   * @desc    Get a specific territory by ID
   * @access  Private
   */
  router.get(
    '/:id',
    territoryController.getTerritoryById
  );

  /**
   * @route   PUT /api/territories/:id
   * @desc    Update a territory
   * @access  Private
   */
  router.put(
    '/:id',
    territoryController.updateTerritory
  );

  /**
   * @route   DELETE /api/territories/:id
   * @desc    Delete a territory
   * @access  Private
   */
  router.delete(
    '/:id',
    territoryController.deleteTerritory
  );

  /**
   * @route   POST /api/territories/:id/assignments
   * @desc    Create territory assignment
   * @access  Private
   */
  router.post(
    '/:id/assignments',
    territoryController.assignUserToTerritory
  );

  /**
   * @route   GET /api/territories/:id/assignments
   * @desc    Get territory assignments
   * @access  Private
   */
  router.get(
    '/:id/assignments',
    territoryController.getTerritoryAssignments
  );

  /**
   * @route   PUT /api/territories/:id/assignments/:assignmentId
   * @desc    Update territory assignment
   * @access  Private
   */
  router.put(
    '/:id/assignments/:assignmentId',
    territoryController.assignUserToTerritory
  );

  /**
   * @route   DELETE /api/territories/:id/assignments/:assignmentId
   * @desc    Delete territory assignment
   * @access  Private
   */
  router.delete(
    '/:id/assignments/:assignmentId',
    territoryController.assignUserToTerritory
  );

  /**
   * @route   GET /api/territories/geography/divisions
   * @desc    Get Bangladesh divisions
   * @access  Private
   */
  router.get(
    '/geography/divisions',
    territoryController.getBangladeshDivisions
  );

  /**
   * @route   GET /api/territories/geography/districts/:divisionId
   * @desc    Get districts by division
   * @access  Private
   */
  router.get(
    '/geography/districts/:divisionId',
    territoryController.getDistrictsByDivision
  );

  /**
   * @route   GET /api/territories/geography/upazilas/:districtId
   * @desc    Get upazilas by district
   * @access  Private
   */
  router.get(
    '/geography/upazilas/:districtId',
    territoryController.getUpazilasByDistrict
  );

  /**
   * @route   GET /api/territories/:id/performance
   * @desc    Get territory performance data
   * @access  Private
   */
  router.get(
    '/:id/performance',
    territoryController.getTerritoryPerformance
  );

  /**
   * @route   POST /api/territories/:id/performance
   * @desc    Record territory performance data
   * @access  Private
   */
  router.post(
    '/:id/performance',
    territoryController.recordPerformanceData
  );

  /**
   * @route   GET /api/territories/:id/analytics
   * @desc    Get territory analytics
   * @access  Private
   */
  router.get(
    '/:id/analytics',
    territoryController.getTerritoryAnalytics
  );

  /**
   * @route   GET /api/territories/optimization/suggestions
   * @desc    Get territory optimization suggestions
   * @access  Private
   */
  router.get(
    '/optimization/suggestions',
    territoryController.getTerritoryOptimization
  );

  /**
   * @route   POST /api/territories/optimization/execute
   * @desc    Execute territory optimization
   * @access  Private
   */
  router.post(
    '/optimization/execute',
    territoryController.optimizeTerritories
  );

  /**
   * @route   POST /api/territories/:id/compliance/validate
   * @desc    Validate territory DGDA compliance
   * @access  Private
   */
  router.post(
    '/:id/compliance/validate',
    territoryController.validateTerritoryCompliance
  );

  /**
   * @route   POST /api/territories/compliance/report
   * @desc    Generate compliance report for territories
   * @access  Private
   */
  router.post(
    '/compliance/report',
    territoryController.generateComplianceReport
  );

  return router;
};