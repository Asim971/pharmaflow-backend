import { describe, beforeEach, it, expect, jest } from '@jest/globals';
import { Pool } from 'pg';

// Mock the pg module
jest.mock('pg', () => ({
  Pool: jest.fn().mockImplementation(() => ({
    query: jest.fn(),
    connect: jest.fn(),
    end: jest.fn()
  }))
}));

describe('User Onboarding Integration Tests - Basic', () => {
  let mockDatabase: any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Get the mocked Pool
    const MockedPool = Pool as jest.MockedClass<typeof Pool>;
    mockDatabase = new MockedPool();
  });

  describe('Service Instantiation Tests', () => {
    it('should create UserManagementService without errors', async () => {
      const { UserManagementService } = await import('../../src/services/user/user-management.service');
      
      expect(() => {
        const service = new UserManagementService(mockDatabase);
        expect(service).toBeDefined();
      }).not.toThrow();
    });

    it('should create AuditTrailService without errors', async () => {
      const { AuditTrailService } = await import('../../src/services/audit/audit-trail.service');
      
      expect(() => {
        const service = new AuditTrailService(mockDatabase, 'test-key');
        expect(service).toBeDefined();
      }).not.toThrow();
    });
  });

  describe('User Registration Flow', () => {
    it('should handle successful user registration', async () => {
      // Mock the client returned by connect()
      const mockClient = {
        query: jest.fn(),
        release: jest.fn()
      };

      // Mock connect to return the client
      mockDatabase.connect.mockResolvedValue(mockClient);

      // Mock successful database responses
      (mockClient.query as jest.MockedFunction<any>)
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({ // INSERT user
          rows: [{
            user_id: 'test-123',
            email: 'test@example.com',
            phone_number: '+8801234567890',
            first_name: 'John',
            last_name: 'Doe',
            user_type: 'pharmacy_owner',
            is_active: true,
            is_verified: false,
            created_at: new Date(),
            updated_at: new Date()
          }],
          rowCount: 1
        })
        .mockResolvedValueOnce({}); // COMMIT

      const { UserManagementService } = await import('../../src/services/user/user-management.service');
      const service = new UserManagementService(mockDatabase);

      const userData = {
        email: 'test@example.com',
        phoneNumber: '+8801234567890',
        firstName: 'John',
        lastName: 'Doe',
        userType: 'pharmacy_owner' as const,
        password: 'testpass123',
        address: 'Test Address'
      };

      const result = await service.registerUser(userData);

      expect(result).toBeDefined();
      expect(result.email).toBe('test@example.com');
      expect(mockClient.query).toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });

    it('should handle database errors during registration', async () => {
      // Mock the client returned by connect()
      const mockClient = {
        query: jest.fn(),
        release: jest.fn()
      };

      // Mock connect to return the client
      mockDatabase.connect.mockResolvedValue(mockClient);

      // Mock database error
      (mockClient.query as jest.MockedFunction<any>).mockRejectedValueOnce(new Error('Database error'));

      const { UserManagementService } = await import('../../src/services/user/user-management.service');
      const service = new UserManagementService(mockDatabase);

      const userData = {
        email: 'test@example.com',
        phoneNumber: '+8801234567890',
        firstName: 'John',
        lastName: 'Doe',
        userType: 'pharmacy_owner' as const,
        password: 'testpass123',
        address: 'Test Address'
      };

      await expect(service.registerUser(userData)).rejects.toThrow('Database error');
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('KYC Document Management', () => {
    it('should handle KYC document upload', async () => {
      // Mock the client returned by connect()
      const mockClient = {
        query: jest.fn(),
        release: jest.fn()
      };

      // Mock connect to return the client
      mockDatabase.connect.mockResolvedValue(mockClient);

      // Mock successful database responses
      (mockClient.query as jest.MockedFunction<any>)
        .mockResolvedValueOnce({}) // BEGIN
        .mockResolvedValueOnce({ // INSERT document
          rows: [{
            document_id: 'doc-123',
            user_id: 'user-123',
            document_type: 'national_id',
            document_number: 'NID123456',
            document_path: '/uploads/nid.pdf',
            verification_status: 'pending',
            uploaded_at: new Date()
          }],
          rowCount: 1
        })
        .mockResolvedValueOnce({}); // COMMIT

      const { UserManagementService } = await import('../../src/services/user/user-management.service');
      const service = new UserManagementService(mockDatabase);

      const documentData = {
        documentType: 'national_id' as const,
        documentNumber: 'NID123456',
        documentPath: '/uploads/nid.pdf',
        verificationStatus: 'pending' as const
      };

      const result = await service.uploadKYCDocument('user-123', documentData);

      expect(result).toBeDefined();
      expect(result.documentType).toBe('national_id');
      expect(result.verificationStatus).toBe('pending');
      expect(mockClient.query).toHaveBeenCalled();
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('User Verification Process', () => {
    it('should check user verification status', async () => {
      // Mock user query
      mockDatabase.query
        .mockResolvedValueOnce({
          rows: [{
            user_id: 'user-123',
            first_name: 'John',
            last_name: 'Doe',
            user_type: 'pharmacy_owner',
            phone_number: '+8801234567890'
          }],
          rowCount: 1
        })
        .mockResolvedValueOnce({
          rows: [
            { document_type: 'national_id', verification_status: 'verified' },
            { document_type: 'trade_license', verification_status: 'verified' }
          ],
          rowCount: 2
        });

      const { UserManagementService } = await import('../../src/services/user/user-management.service');
      const service = new UserManagementService(mockDatabase);

      const status = await service.checkUserVerificationStatus('user-123');

      expect(status).toBeDefined();
      expect(typeof status.isFullyVerified).toBe('boolean');
      expect(Array.isArray(status.missingDocuments)).toBe(true);
    });
  });

  describe('Audit Trail Integration', () => {
    it('should log audit events', async () => {
      // Mock successful audit log
      mockDatabase.query.mockResolvedValueOnce({
        rows: [],
        rowCount: 0
      });

      const { AuditTrailService } = await import('../../src/services/audit/audit-trail.service');
      const service = new AuditTrailService(mockDatabase, 'test-key');

      const auditEvent = {
        userId: 'user-123',
        action: 'USER_REGISTRATION',
        resource: 'USER',
        resourceId: 'user-123',
        ipAddress: '127.0.0.1',
        userAgent: 'test-agent'
      };

      await service.logAuditEvent(auditEvent);

      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT'),
        expect.any(Array)
      );
    });
  });
});