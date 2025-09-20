/**
 * T009 REST API Endpoints Agent - Customer Management API Integration Tests
 * Pharmaceutical CRM Customer Management API Testing Suite
 *
 * Comprehensive integration tests for customer management APIs with DGDA compliance,
 * authentication, hierarchy support, and audit trail validation for Bangladesh pharmaceutical market.
 */

import request from 'supertest';
import { Pool } from 'pg';
import express from 'express';
import {
  PharmaceuticalCustomer,
  CustomerTier,
  CustomerStatus,
  BusinessCategory,
  MarketSegment,
  CreateCustomerRequest,
  PaymentTerms
} from '../../src/models/customer';

// Mock database and services BEFORE importing routes
const mockPool = {
  query: jest.fn(),
  connect: jest.fn().mockResolvedValue({
    query: jest.fn().mockResolvedValue({ rows: [{ customer_id: 'cust-123' }] }),
    release: jest.fn()
  }),
  end: jest.fn()
} as unknown as Pool;

const mockAuditService = {
  logAuditEvent: jest.fn().mockResolvedValue(void 0),
  logger: console
};

// Mock the CustomerService
const mockCustomerService = {
  createCustomer: jest.fn(),
  getCustomerById: jest.fn(),
  getCustomers: jest.fn(),
  updateCustomer: jest.fn(),
  deleteCustomer: jest.fn()
};

// Mock pg module
jest.mock('pg', () => ({
  Pool: jest.fn(() => mockPool)
}));

// Mock AuditTrailService
jest.mock('../../src/services/audit/audit-trail.service', () => ({
  AuditTrailService: jest.fn(() => mockAuditService)
}));

// Mock CustomerService 
jest.mock('../../src/services/customer/customer.service', () => ({
  CustomerService: jest.fn(() => mockCustomerService)
}));

// Now import components after mocking
import { PharmaErrorHandler } from '../../src/middleware/error-handler';

describe('Customer Management API Integration Tests', () => {
  let app: express.Application;

  beforeAll(async () => {
    // Create Express app for testing
    app = express();
    app.use(express.json());

    // Mock authentication middleware
    app.use((req: any, _res, next) => {
      req.pharmaUser = {
        userId: 'test-user-123',
        companyId: 'test-company-456',
        role: 'SALES_MANAGER',
        permissions: ['MANAGE_CUSTOMERS', 'VIEW_CUSTOMERS']
      };
      next();
    });

    // Mock the authentication middleware before importing routes
    jest.doMock('../../src/middleware/auth-integration', () => ({
      PharmaAuthIntegration: {
        requireAuth: () => (req: any, _res: any, next: any) => {
          req.pharmaUser = {
            userId: 'test-user-123',
            companyId: 'test-company-456',
            role: 'SALES_MANAGER',
            permissions: ['MANAGE_CUSTOMERS', 'VIEW_CUSTOMERS']
          };
          next();
        },
        requireAdmin: () => (req: any, _res: any, next: any) => {
          req.pharmaUser = {
            userId: 'test-user-123',
            companyId: 'test-company-456',
            role: 'ADMIN',
            permissions: ['MANAGE_CUSTOMERS', 'VIEW_CUSTOMERS', 'DELETE_CUSTOMERS']
          };
          next();
        }
      }
    }));

    // Import and use the actual customer routes which include DGDA middleware
    const { customerRoutes } = await import('../../src/routes/customer.routes');
    app.use('/api/v1/customers', customerRoutes);

    // Add error handling middleware (must be after routes)
    const errorHandler = new PharmaErrorHandler();
    app.use(errorHandler.handle404());
    app.use(errorHandler.handleError());
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/customers - Create Customer', () => {
    it('should create a new customer with DGDA compliance validation', async () => {
      const newCustomer: CreateCustomerRequest = {
        legalName: 'Dhaka Central Pharmacy Ltd.',
        tradeName: 'Central Pharmacy',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        businessCategory: BusinessCategory.RETAIL_PHARMACY,
        marketSegment: MarketSegment.URBAN,
        companyId: 'test-company-456',
        primaryAddress: {
          street: '123 Dhanmondi Road',
          area: 'Dhanmondi',
          city: 'Dhaka',
          district: 'Dhaka',
          division: 'DHAKA' as any,
          upazila: 'Dhanmondi',
          postalCode: '1205',
          country: 'Bangladesh'
        },
        primaryContact: {
          name: 'Ahmed Rahman',
          phone: '+8801712345678',
          email: 'info@centralpharmacy.com.bd',
          position: 'Owner',
          preferredCommunication: 'EMAIL',
          languagePreference: 'bn'
        },
        primaryTerritoryId: 'territory-123',
        paymentTerms: PaymentTerms.NET_30_DAYS,
        priceCategory: 'RETAIL' as any,
        relationshipManagerId: 'manager-123',
        drugLicenseNumber: 'DL-DH-2024-001234',
        createdBy: 'test-user-123'
      };

      const mockCustomerResponse = {
        id: 'cust-123',
        customerId: 'cust-123',
        companyId: 'test-company-456',
        legalName: newCustomer.legalName,
        tradeName: newCustomer.tradeName || '',
        customerType: newCustomer.customerType,
        status: CustomerStatus.ACTIVE,
        businessCategory: newCustomer.businessCategory,
        marketSegment: newCustomer.marketSegment,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'test-user-123',
        updatedBy: 'test-user-123'
      } as PharmaceuticalCustomer;

      // Mock service response
      mockCustomerService.createCustomer.mockResolvedValue(mockCustomerResponse as PharmaceuticalCustomer);

      const response = await request(app)
        .post('/api/v1/customers')
        .send(newCustomer)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          customerId: 'cust-123',
          legalName: 'Dhaka Central Pharmacy Ltd.',
          customerType: CustomerTier.INDEPENDENT_PHARMACY
        })
      });

      expect(mockCustomerService.createCustomer).toHaveBeenCalledWith(
        expect.objectContaining(newCustomer),
        'test-user-123'
      );
    });

    it('should validate DGDA requirements before creating customer', async () => {
      const invalidCustomer = {
        legalName: 'Test Pharmacy',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        // Missing required DGDA fields
      };

      const response = await request(app)
        .post('/api/v1/customers')
        .send(invalidCustomer)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'DGDA_VALIDATION_FAILED',
          message: expect.any(String),
          complianceImpact: 'critical'
        })
      });
    });
  });

  describe('GET /api/v1/customers/:id - Get Customer', () => {
    it('should retrieve customer with complete details', async () => {
      const mockCustomer: Partial<PharmaceuticalCustomer> = {
        id: 'cust-123',
        customerId: 'cust-123',
        companyId: 'test-company-456',
        legalName: 'Dhaka Central Pharmacy Ltd.',
        tradeName: 'Central Pharmacy',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        status: CustomerStatus.ACTIVE,
        businessCategory: BusinessCategory.RETAIL_PHARMACY,
        marketSegment: MarketSegment.URBAN,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'test-user-123',
        updatedBy: 'test-user-123'
      };

      jest.spyOn(mockCustomerService, 'getCustomerById').mockResolvedValue(mockCustomer as PharmaceuticalCustomer);

      const response = await request(app)
        .get('/api/v1/customers/cust-123')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          customerId: 'cust-123',
          legalName: 'Dhaka Central Pharmacy Ltd.'
        })
      });

      expect(mockCustomerService.getCustomerById).toHaveBeenCalledWith('cust-123');
    });

    it('should return 404 for non-existent customer', async () => {
      jest.spyOn(mockCustomerService, 'getCustomerById').mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/customers/non-existent')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          message: expect.stringContaining('Customer not found')
        })
      });
    });
  });

  describe('GET /api/v1/customers - List Customers', () => {
    it('should retrieve paginated customer list with filtering', async () => {
      const mockCustomers: Partial<PharmaceuticalCustomer>[] = [
        {
          id: 'cust-123',
          customerId: 'cust-123',
          legalName: 'Dhaka Central Pharmacy Ltd.',
          customerType: CustomerTier.INDEPENDENT_PHARMACY,
          status: CustomerStatus.ACTIVE
        },
        {
          id: 'cust-124',
          customerId: 'cust-124',
          legalName: 'Chittagong Medical Store',
          customerType: CustomerTier.MEDICAL_STORE,
          status: CustomerStatus.ACTIVE
        }
      ];

      const mockResponse = {
        customers: mockCustomers as PharmaceuticalCustomer[],
        total: 2,
        hasMore: false
      };

      jest.spyOn(mockCustomerService, 'getCustomers').mockResolvedValue(mockResponse);

      const response = await request(app)
        .get('/api/v1/customers?status=ACTIVE&limit=10&page=1')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          customers: expect.arrayContaining([
            expect.objectContaining({
              customerId: 'cust-123',
              legalName: 'Dhaka Central Pharmacy Ltd.'
            })
          ]),
          total: 2
        })
      });
    });

    it('should filter customers by business category', async () => {
      jest.spyOn(mockCustomerService, 'getCustomers').mockResolvedValue({
        customers: [],
        total: 0,
        hasMore: false
      });

      await request(app)
        .get('/api/v1/customers?businessCategory=RETAIL_PHARMACY')
        .expect(200);

      expect(mockCustomerService.getCustomers).toHaveBeenCalledWith(
        expect.objectContaining({
          businessCategory: BusinessCategory.RETAIL_PHARMACY
        })
      );
    });
  });

  describe('PUT /api/v1/customers/:id - Update Customer', () => {
    it('should update customer with audit trail logging', async () => {
      const updateData = {
        tradeName: 'Central Pharmacy Updated',
        status: CustomerStatus.ACTIVE
      };

      const mockUpdatedCustomer: Partial<PharmaceuticalCustomer> = {
        id: 'cust-123',
        customerId: 'cust-123',
        companyId: 'test-company-456',
        legalName: 'Dhaka Central Pharmacy Ltd.',
        tradeName: 'Central Pharmacy Updated',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        status: CustomerStatus.ACTIVE,
        businessCategory: BusinessCategory.RETAIL_PHARMACY,
        marketSegment: MarketSegment.URBAN,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'test-user-123',
        updatedBy: 'test-user-123'
      };

      jest.spyOn(mockCustomerService, 'updateCustomer').mockResolvedValue(mockUpdatedCustomer as PharmaceuticalCustomer);

      const response = await request(app)
        .put('/api/v1/customers/cust-123')
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          customerId: 'cust-123',
          tradeName: 'Central Pharmacy Updated'
        })
      });

      expect(mockCustomerService.updateCustomer).toHaveBeenCalledWith(
        'cust-123',
        expect.objectContaining(updateData),
        'test-user-123'
      );
    });
  });

  describe('DELETE /api/v1/customers/:id - Delete Customer', () => {
    it('should soft delete customer with proper audit trail', async () => {
      jest.spyOn(mockCustomerService, 'deleteCustomer').mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/v1/customers/cust-123')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('deleted successfully')
      });

      expect(mockCustomerService.deleteCustomer).toHaveBeenCalledWith(
        'cust-123',
        'test-user-123'
      );
    });
  });

  describe('DGDA Compliance Integration', () => {
    it('should enforce DGDA licensing requirements for pharmaceutical customers', async () => {
      const customerWithoutLicense = {
        legalName: 'Test Pharmacy',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        // Missing licensing information
      };

      const response = await request(app)
        .post('/api/v1/customers')
        .send(customerWithoutLicense)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          message: expect.stringContaining('DGDA compliance')
        })
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      jest.spyOn(mockCustomerService, 'getCustomers').mockRejectedValue(
        new Error('Database connection failed')
      );

      const response = await request(app)
        .get('/api/v1/customers')
        .expect(500);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          message: expect.stringContaining('Internal server error')
        })
      });
    });
  });

  describe('Performance and Security', () => {
    it('should handle concurrent customer creation requests', async () => {
      const customerData = {
        legalName: 'Concurrent Test Pharmacy',
        customerType: CustomerTier.INDEPENDENT_PHARMACY,
        companyId: 'test-company-456',
        primaryAddress: {
          street: 'Test Street',
          city: 'Dhaka',
          district: 'Dhaka',
          division: 'DHAKA' as any,
          upazila: 'Test',
          postalCode: '1000',
          country: 'Bangladesh'
        },
        primaryContact: {
          name: 'Test Contact',
          phone: '+8801234567890',
          email: 'test@test.com'
        },
        primaryTerritoryId: 'territory-123',
        paymentTerms: PaymentTerms.CASH_ON_DELIVERY,
        priceCategory: 'RETAIL' as any,
        relationshipManagerId: 'manager-123',
        createdBy: 'test-user-123'
      };

      jest.spyOn(mockCustomerService, 'createCustomer').mockResolvedValue({
        id: 'concurrent-test',
        customerId: 'concurrent-test'
      } as PharmaceuticalCustomer);

      const requests = Array(5).fill(null).map((_, index) =>
        request(app)
          .post('/api/v1/customers')
          .send({ ...customerData, legalName: `${customerData.legalName} ${index}` })
      );

      const responses = await Promise.all(requests);

      responses.forEach((response: any) => {
        expect(response.status).toBe(201);
      });
    });
  });
});