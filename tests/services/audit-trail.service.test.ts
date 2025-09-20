import { AuditTrailService, AuditEvent } from '../../src/services/audit/audit-trail.service';

// Add Jest types
declare const jest: any;
declare const describe: any;
declare const it: any;
declare const expect: any;
declare const beforeEach: any;

// Mock dependencies
jest.mock('winston', () => ({
  createLogger: jest.fn().mockReturnValue({
    info: jest.fn(),
    error: jest.fn()
  }),
  format: {
    combine: jest.fn().mockReturnValue({}),
    timestamp: jest.fn().mockReturnValue({}),
    errors: jest.fn().mockReturnValue({}),
    json: jest.fn().mockReturnValue({}),
    simple: jest.fn().mockReturnValue({})
  },
  transports: {
    File: jest.fn().mockImplementation(() => ({})),
    Console: jest.fn().mockImplementation(() => ({}))
  }
}));
jest.mock('crypto-js');
jest.mock('pg', () => ({
  Pool: jest.fn().mockImplementation(() => ({
    query: jest.fn()
  }))
}));

describe('AuditTrailService', () => {
  let auditService: AuditTrailService;
  let mockPool: any;
  let mockLogger: any;
  let mockCryptoJS: any;

  const mockEncryptionKey = 'test-encryption-key-12345';

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup mock pool
    mockPool = {
      query: jest.fn()
    };

    // Setup mock logger
    mockLogger = {
      info: jest.fn(),
      error: jest.fn()
    };

    // Setup mock CryptoJS
    mockCryptoJS = {
      AES: {
        encrypt: jest.fn().mockReturnValue({
          toString: jest.fn().mockReturnValue('encrypted-data')
        })
      }
    };

    // Mock CryptoJS
    const cryptoJS = require('crypto-js');
    (cryptoJS.AES.encrypt as any).mockReturnValue({
      toString: jest.fn().mockReturnValue('encrypted-data')
    });

    // Mock winston.createLogger
    const winston = require('winston');
    (winston.createLogger as any).mockReturnValue(mockLogger);

    // Create service instance
    auditService = new AuditTrailService(mockPool, mockEncryptionKey);
  });

  describe('logAuditEvent', () => {
    const mockAuditEvent = {
      userId: 'user-123',
      action: 'CREATE',
      resource: 'prescription',
      resourceId: 'rx-456',
      ipAddress: '192.168.1.1',
      userAgent: 'Mozilla/5.0',
      oldValues: { status: 'draft' },
      newValues: { status: 'approved' },
      metadata: { approvedBy: 'dr-smith' }
    };

    it('should successfully log an audit event', async () => {
      mockPool.query.mockResolvedValue({});

      await auditService.logAuditEvent(mockAuditEvent);

      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockLogger.info).toHaveBeenCalledTimes(1);
    });

    it('should generate unique audit ID', async () => {
      mockPool.query.mockResolvedValue({});

      await auditService.logAuditEvent(mockAuditEvent);

      const queryCall = mockPool.query.mock.calls[0];
      const values = queryCall[1];
      expect(values[0]).toMatch(/^audit_\d+_[a-z0-9]+$/);
    });

    it('should encrypt sensitive fields', async () => {
      mockPool.query.mockResolvedValue({});

      await auditService.logAuditEvent(mockAuditEvent);

      // Verify CryptoJS.AES.encrypt was called for each sensitive field
      const cryptoJS = require('crypto-js');
      expect(cryptoJS.AES.encrypt).toHaveBeenCalledTimes(3);
      expect(cryptoJS.AES.encrypt).toHaveBeenCalledWith(
        JSON.stringify(mockAuditEvent.oldValues),
        mockEncryptionKey
      );
      expect(cryptoJS.AES.encrypt).toHaveBeenCalledWith(
        JSON.stringify(mockAuditEvent.newValues),
        mockEncryptionKey
      );
      expect(cryptoJS.AES.encrypt).toHaveBeenCalledWith(
        JSON.stringify(mockAuditEvent.metadata),
        mockEncryptionKey
      );
    });

    it('should handle database errors gracefully', async () => {
      const dbError = new Error('Database connection failed');
      mockPool.query.mockRejectedValue(dbError);

      await expect(auditService.logAuditEvent(mockAuditEvent)).rejects.toThrow('Database connection failed');

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Failed to store audit event in database',
        expect.objectContaining({
          error: dbError,
          event: expect.any(Object)
        })
      );
    });

    it('should handle events without sensitive data', async () => {
      const simpleEvent = {
        userId: 'user-123',
        action: 'VIEW',
        resource: 'dashboard',
        resourceId: 'dash-456',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0'
      };

      mockPool.query.mockResolvedValue({});

      await auditService.logAuditEvent(simpleEvent);

      expect(mockCryptoJS.AES.encrypt).not.toHaveBeenCalled();
    });
  });

  describe('getAuditTrail', () => {
    it('should retrieve audit events without filters', async () => {
      const mockRows = [
        {
          id: 'audit-1',
          user_id: 'user-123',
          action: 'CREATE',
          resource: 'prescription',
          resource_id: 'rx-456',
          timestamp: new Date(),
          ip_address: '192.168.1.1',
          user_agent: 'Mozilla/5.0'
        }
      ];

      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await auditService.getAuditTrail();

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM audit_trail'),
        [100, 0]
      );
      expect(result).toEqual(mockRows);
    });

    it('should filter by user ID', async () => {
      const mockRows: any[] = [];
      mockPool.query.mockResolvedValue({ rows: mockRows });

      await auditService.getAuditTrail('user-123');

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('user_id = $1'),
        ['user-123', 100, 0]
      );
    });

    it('should filter by resource', async () => {
      const mockRows: any[] = [];
      mockPool.query.mockResolvedValue({ rows: mockRows });

      await auditService.getAuditTrail(undefined, 'prescription');

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('resource = $1'),
        ['prescription', 100, 0]
      );
    });

    it('should filter by both user ID and resource', async () => {
      const mockRows: any[] = [];
      mockPool.query.mockResolvedValue({ rows: mockRows });

      await auditService.getAuditTrail('user-123', 'prescription');

      const queryCall = mockPool.query.mock.calls[0];
      expect(queryCall[0]).toContain('user_id = $1');
      expect(queryCall[0]).toContain('resource = $2');
      expect(queryCall[1]).toEqual(['user-123', 'prescription', 100, 0]);
    });

    it('should apply custom limit and offset', async () => {
      const mockRows: any[] = [];
      mockPool.query.mockResolvedValue({ rows: mockRows });

      await auditService.getAuditTrail(undefined, undefined, 50, 10);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.any(String),
        [50, 10]
      );
    });
  });

  describe('getComplianceReport', () => {
    it('should generate compliance report for date range', async () => {
      const startDate = new Date('2025-01-01');
      const endDate = new Date('2025-01-31');

      const mockRows = [
        { action: 'CREATE', resource: 'prescription', count: '10', unique_users: '5' },
        { action: 'UPDATE', resource: 'patient', count: '25', unique_users: '8' }
      ];

      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await auditService.getComplianceReport(startDate, endDate);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        [startDate, endDate]
      );

      expect(result).toEqual({
        period: { startDate, endDate },
        summary: mockRows,
        totalEvents: 35
      });
    });

    it('should handle empty results', async () => {
      const startDate = new Date('2025-01-01');
      const endDate = new Date('2025-01-31');

      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await auditService.getComplianceReport(startDate, endDate);

      expect(result.totalEvents).toBe(0);
      expect(result.summary).toEqual([]);
    });
  });

  describe('Encryption functionality', () => {
    it('should encrypt sensitive fields correctly', () => {
      const testEvent: AuditEvent = {
        id: 'test-id',
        userId: 'user-123',
        action: 'UPDATE',
        resource: 'prescription',
        resourceId: 'rx-456',
        timestamp: new Date(),
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
        oldValues: { status: 'draft' },
        newValues: { status: 'approved' },
        metadata: { reason: 'medical necessity' }
      };

      // Access private method through type assertion
      const service = auditService as any;
      const result = service.encryptAuditData(testEvent);

      expect(result.oldValues).toBe('encrypted-data');
      expect(result.newValues).toBe('encrypted-data');
      expect(result.metadata).toBe('encrypted-data');
      expect(result.id).toBe(testEvent.id); // Non-sensitive fields unchanged
    });

    it('should handle missing sensitive fields', () => {
      const testEvent: AuditEvent = {
        id: 'test-id',
        userId: 'user-123',
        action: 'VIEW',
        resource: 'dashboard',
        resourceId: 'dash-456',
        timestamp: new Date(),
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0'
      };

      const service = auditService as any;
      const result = service.encryptAuditData(testEvent);

      expect(result.oldValues).toBeUndefined();
      expect(result.newValues).toBeUndefined();
      expect(result.metadata).toBeUndefined();
    });
  });
});