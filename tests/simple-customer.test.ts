/**
 * Simplified Customer Management API Test
 * Basic test to check customer creation functionality
 */

import request from 'supertest';
import express from 'express';
import { CustomerTier, BusinessCategory, MarketSegment, PaymentTerms } from '../src/models/customer';

// Set up test database environment
process.env.DATABASE_URL = 'postgresql://pharmaflow_user:secure_password_change_me@localhost:5432/pharmaflow_db';

// Unmock pg to use real database
jest.unmock('pg');

// Mock audit trail service to avoid connection issues
jest.mock('../src/services/audit/audit-trail.service', () => ({
  AuditTrailService: jest.fn(() => ({
    logAuditEvent: jest.fn().mockResolvedValue(undefined)
  }))
}));

describe('Simple Customer API Test', () => {
  let app: express.Application;

  beforeAll(async () => {
    app = express();
    app.use(express.json());

    // Mock authentication middleware
    app.use((req: any, _res, next) => {
      req.pharmaUser = {
        userId: 'test-user-123',
        companyId: '27ca4e96-74f1-4626-bddb-d63226f79137', // Valid UUID
        role: 'SALES_MANAGER',
        permissions: ['MANAGE_CUSTOMERS']
      };
      next();
    });

    // Mock auth integration
    jest.doMock('../src/middleware/auth-integration', () => ({
      PharmaAuthIntegration: {
        requireAuth: () => (req: any, _res: any, next: any) => {
          req.pharmaUser = {
            userId: 'test-user-123',
            companyId: '27ca4e96-74f1-4626-bddb-d63226f79137', // Valid UUID
            role: 'SALES_MANAGER',
            permissions: ['MANAGE_CUSTOMERS']
          };
          next();
        },
        requireAdmin: () => (req: any, _res: any, next: any) => {
          req.pharmaUser = {
            userId: 'test-user-123',
            companyId: '27ca4e96-74f1-4626-bddb-d63226f79137', // Valid UUID
            role: 'ADMIN',
            permissions: ['MANAGE_CUSTOMERS', 'DELETE_CUSTOMERS']
          };
          next();
        }
      }
    }));

    // Import routes after mocking
    const { customerRoutes } = await import('../src/routes/customer.routes');
    app.use('/api/v1/customers', customerRoutes);

    // Error handler
    app.use((error: any, _req: any, res: any, _next: any) => {
      console.error('Test Error:', error);
      res.status(500).json({ success: false, error: { message: error.message } });
    });
  });

  it('should handle customer creation request', async () => {
    const newCustomer = {
      legalName: 'Test Pharmacy Ltd.',
      customerType: CustomerTier.INDEPENDENT_PHARMACY,
      businessCategory: BusinessCategory.RETAIL_PHARMACY,
      marketSegment: MarketSegment.URBAN,
      companyId: '27ca4e96-74f1-4626-bddb-d63226f79137', // Valid UUID
      primaryAddress: {
        street: '123 Test Street',
        city: 'Dhaka',
        district: 'Dhaka',
        division: 'DHAKA',
        upazila: 'Test',
        postalCode: '1000',
        country: 'Bangladesh'
      },
      primaryContact: {
        name: 'Test Contact',
        phone: '+8801234567890',
        email: 'test@test.com'
      },
      primaryTerritoryId: '7251c729-cc17-49b8-bde3-a10382cb5ac9', // Valid UUID
      paymentTerms: PaymentTerms.NET_30_DAYS,
      priceCategory: 'RETAIL',
      relationshipManagerId: '29b0de62-d413-4083-b25b-fdb65678b957', // Valid UUID
      createdBy: 'test-user-123'
    };

    const response = await request(app)
      .post('/api/v1/customers')
      .send(newCustomer);

    console.log('Response status:', response.status);
    console.log('Response body:', response.body);

    // Check for successful customer creation
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.customerId).toBeDefined();
  });
});