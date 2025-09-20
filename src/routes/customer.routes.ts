/**
 * T009 REST API Endpoints Agent - Customer Routes
 * Pharmaceutical CRM Customer Management API Routes
 *
 * Defines REST API routes for customer management with DGDA compliance,
 * authentication middleware, and comprehensive error handling for Bangladesh pharmaceutical market.
 */

import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller';
import { CustomerService } from '../services/customer/customer.service';
import { PharmaAuthIntegration } from '../middleware/auth-integration';
import { DGDAMiddleware } from '../middleware/dgda-validation';
import { Pool } from 'pg';
import { AuditTrailService } from '../services/audit/audit-trail.service';

// Initialize database connection
const dbPool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pharmaflow'
});

// Initialize audit service
const encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'default-key-change-in-production';
const auditService = new AuditTrailService(dbPool, encryptionKey);

// Initialize services
const customerService = new CustomerService(dbPool, auditService);
const dgdaMiddleware = new DGDAMiddleware();

// Initialize controller
const customerController = new CustomerController(
  customerService,
  dgdaMiddleware
);

// Create router
const router = Router();

/**
 * Customer Management Routes
 * All routes require authentication and include DGDA compliance validation
 */

// GET /api/customers - Get customers with filtering and pagination
router.get(
  '/',
  PharmaAuthIntegration.requireAuth(),
  customerController.getCustomers
);

// GET /api/customers/search - Search customers
router.get(
  '/search',
  PharmaAuthIntegration.requireAuth(),
  customerController.searchCustomers
);

// POST /api/customers - Create new customer
router.post(
  '/',
  PharmaAuthIntegration.requireAuth(),
  dgdaMiddleware.validateDGDACompliance({
    requireDGDAValidation: true,
    complianceLevel: 'intermediate',
    sensitiveFields: ['patientData', 'prescriptionData'],
    auditRequired: true
  }),
  customerController.createCustomer
);

// GET /api/customers/:id - Get customer by ID
router.get(
  '/:id',
  PharmaAuthIntegration.requireAuth(),
  customerController.getCustomer
);

// PUT /api/customers/:id - Update customer
router.put(
  '/:id',
  PharmaAuthIntegration.requireAuth(),
  dgdaMiddleware.validateDGDACompliance({
    requireDGDAValidation: true,
    complianceLevel: 'intermediate',
    sensitiveFields: ['patientData', 'prescriptionData'],
    auditRequired: true
  }),
  customerController.updateCustomer
);

// DELETE /api/customers/:id - Delete customer (admin only)
router.delete(
  '/:id',
  PharmaAuthIntegration.requireAdmin(),
  customerController.deleteCustomer
);

/**
 * Customer Hierarchy Routes
 */

// GET /api/customers/:id/hierarchy - Get customer hierarchy
router.get(
  '/:id/hierarchy',
  PharmaAuthIntegration.requireAuth(),
  customerController.getCustomerHierarchy
);

// POST /api/customers/:id/children - Add child customer to hierarchy
router.post(
  '/:id/children',
  PharmaAuthIntegration.requireAuth(),
  customerController.addChildCustomer
);

export { router as customerRoutes };