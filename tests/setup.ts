// Test setup file for Jest
import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.development' });

// Set test environment
process.env.NODE_ENV = 'test';

// Global test setup
beforeAll(async () => {
  // Setup code that runs before all tests
  console.log('🚀 Starting PharmaFlow CRM test suite...');
});

afterAll(async () => {
  // Cleanup code that runs after all tests
  console.log('✅ PharmaFlow CRM test suite completed.');
});

// Mock external services for testing
jest.mock('axios');
jest.mock('pg', () => ({
  Pool: jest.fn(() => ({
    query: jest.fn(),
    connect: jest.fn(),
    end: jest.fn()
  }))
}));

jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn()
  }))
}));

// Custom matchers for pharmaceutical testing
expect.extend({
  toBeValidDrugCode(received) {
    const pass = /^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(received);
    return {
      message: () => `expected ${received} to be a valid drug code`,
      pass
    };
  },

  toBeValidBangladeshPhone(received) {
    const pass = /^(\+880|880|0)?1[3-9]\d{8}$/.test(received);
    return {
      message: () => `expected ${received} to be a valid Bangladesh phone number`,
      pass
    };
  },

  toBeValidBatchNumber(received) {
    const pass = /^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(received);
    return {
      message: () => `expected ${received} to be a valid batch number`,
      pass
    };
  }
});

// Helper functions for tests
(global as any).testHelpers = {
  generateValidDrugCode: () => 'AB123456CD',
  generateValidBatchNumber: () => 'BT123456EF',
  generateValidBangladeshPhone: () => '01712345678',
  createMockAuditEvent: () => ({
    id: 'audit_123',
    userId: 'user_123',
    action: 'CREATE',
    resource: 'drug',
    resourceId: 'drug_123',
    timestamp: new Date(),
    ipAddress: '192.168.1.1',
    userAgent: 'Test Agent'
  })
};

// Configure test timeouts
jest.setTimeout(10000);