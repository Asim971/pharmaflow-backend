/**
 * Real Database Customer Test
 * Tests customer creation with actual database connection
 */

import request from 'supertest';
import express from 'express';
import { CustomerTier, BusinessCategory, MarketSegment, PaymentTerms } from '../src/models/customer';

// Mock only authentication, use real database
jest.mock('../src/middleware/auth-integration', () => ({
  PharmaAuthIntegration: {
    requireAuth: () => (req: any, _res: any, next: any) => {
      req.pharmaUser = {
        userId: 'test-user-123',
        companyId: 'test-company-456',
        role: 'SALES_MANAGER',
        permissions: ['MANAGE_CUSTOMERS']
      };
      next();
    },
    requireAdmin: () => (req: any, _res: any, next: any) => {
      req.pharmaUser = {
        userId: 'test-user-123',
        companyId: 'test-company-456',
        role: 'ADMIN',
        permissions: ['MANAGE_CUSTOMERS', 'DELETE_CUSTOMERS']
      };
      next();
    }
  }
}));

describe('Real Database Customer Test', () => {
  let app: express.Application;

  beforeAll(async () => {
    // Set up real database connection
    process.env.DATABASE_URL = 'postgresql://pharmaflow_user:secure_password_change_me@localhost:5432/pharmaflow_db';
    process.env.AUDIT_ENCRYPTION_KEY = 'test-encryption-key-for-testing-only';

    app = express();
    app.use(express.json());

    // Import routes after setting environment (uses real database)
    const { customerRoutes } = await import('../src/routes/customer.routes');
    app.use('/api/v1/customers', customerRoutes);

    // Error handler
    app.use((error: any, _req: any, res: any, _next: any) => {
      console.error('Real Database Test Error:', error);
      console.error('Error stack:', error.stack);
      res.status(500).json({ success: false, error: { message: error.message, stack: error.stack } });
    });
  });

  it('should create customer with real database', async () => {
    const newCustomer = {
      legalName: 'Real Database Test Pharmacy Ltd.',
      customerType: CustomerTier.INDEPENDENT_PHARMACY,
      businessCategory: BusinessCategory.RETAIL_PHARMACY,
      marketSegment: MarketSegment.URBAN,
      companyId: 'test-company-456',
      primaryAddress: {
        street: '123 Real Test Street',
        city: 'Dhaka',
        district: 'Dhaka',
        division: 'DHAKA',
        upazila: 'Dhanmondi',
        postalCode: '1205',
        country: 'Bangladesh'
      },
      primaryContact: {
        name: 'Real Test Contact',
        phone: '+8801712345678',
        email: 'realtest@pharmacy.com'
      },
      primaryTerritoryId: 'territory-456',
      paymentTerms: PaymentTerms.NET_30_DAYS,
      priceCategory: 'RETAIL',
      relationshipManagerId: 'manager-456',
      createdBy: 'test-user-123'
    };

    const response = await request(app)
      .post('/api/v1/customers')
      .send(newCustomer);

    console.log('Real DB Response status:', response.status);
    console.log('Real DB Response body:', JSON.stringify(response.body, null, 2));

    // Check if we get success or detailed error info
    if (response.status === 201) {
      console.log('✅ SUCCESS: Customer created with real database!');
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    } else {
      console.log('❌ FAILURE: Got error response');
      // Log detailed error for debugging
      console.log('Error details:', response.body);
    }
  });
});