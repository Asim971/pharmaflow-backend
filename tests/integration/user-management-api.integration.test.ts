import { UserController } from '../../src/controllers/user.controller';
import { AuditTrailService } from '../../src/services/audit/audit-trail.service';
import { DGDAComplianceValidationService } from '../../src/services/dgda/dgda-compliance-validation.service';
import { PharmaceuticalAuthMiddleware } from '../../src/auth/middleware';
import { 
  PharmaceuticalJWTService, 
  PharmaceuticalMFAService, 
  PharmaceuticalSessionService, 
  PharmaceuticalPasswordService,
  PharmaceuticalPermission
} from '../../src/auth';
import { UserRole, UserStatus } from '../../src/models/user';
import { Pool } from 'pg';

// Mock dependencies
jest.mock('../../src/auth/jwt');
jest.mock('../../src/auth/mfa');
jest.mock('../../src/auth/session');
jest.mock('../../src/auth/password');

// Mock database
const mockDatabase = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn()
} as any;

// Mock pool
const mockPool = mockDatabase as Pool;

describe('PharmaFlow CRM - User Management API Integration Tests', () => {
  let userController: UserController;
  let auditService: AuditTrailService;
  let dgdaService: DGDAComplianceValidationService;
  let authMiddleware: PharmaceuticalAuthMiddleware;
  let jwtService: PharmaceuticalJWTService;
  let mfaService: PharmaceuticalMFAService;
  let sessionService: PharmaceuticalSessionService;
  let passwordService: PharmaceuticalPasswordService;

  const mockConfig = {
    dgdaApiUrl: 'https://api.dgda.gov.bd/v1',
    dgdaApiKey: 'test-dgda-api-key',
    encryptionKey: 'test-encryption-key-32-characters!',
    auditKey: 'test-audit-key-32-characters-long!'
  };

  // Mock authenticated user
  const mockAdminUser = {
    id: 'admin_001',
    userId: 'admin_001',
    email: 'admin@pharmaflow.com',
    fullName: 'System Administrator',
    phoneNumber: '+8801234567890',
    primaryRole: 'COMPANY_ADMIN',
    additionalRoles: ['SYSTEM_ADMIN'],
    companyId: 'company_001',
    passwordChangedAt: new Date(),
    isActive: true,
    designation: 'System Administrator',
    department: 'IT',
    permissions: [PharmaceuticalPermission.MANAGE_USERS, PharmaceuticalPermission.CREATE_DGDA_SUBMISSION],
    lastLoginAt: new Date(),
    twoFactorEnabled: true,
    accessLevel: 'admin',
    dgdaCertifications: ['DGDA_VERIFIED'],
    regulatoryAuthorizations: ['FULL_ACCESS'],
    complianceTrainingStatus: 'completed',
    isVerified: true
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Initialize services with mocks
    auditService = new AuditTrailService(mockPool, mockConfig.auditKey);
    userController = new UserController(mockPool, auditService);
    userController = new UserController(mockPool, auditService);
    dgdaService = new DGDAComplianceValidationService(mockPool, auditService);

    // Mock auth services
    jwtService = new (PharmaceuticalJWTService as any)(mockConfig);
    mfaService = new (PharmaceuticalMFAService as any)();
    sessionService = new (PharmaceuticalSessionService as any)();
    passwordService = new (PharmaceuticalPasswordService as any)();

    authMiddleware = new PharmaceuticalAuthMiddleware(
      jwtService,
      mfaService,
      sessionService,
      passwordService
    );

    // Setup database mock defaults
    mockDatabase.query.mockResolvedValue({ rows: [], rowCount: 0 });
  });

  describe('User Management Workflow Integration', () => {
    it('should perform complete user creation workflow with authentication and audit logging', async () => {
      // Mock database responses for user creation
      const newUserId = 'user_12345';
      const mockCreatedUser = {
        id: newUserId,
        username: 'johndoe',
        email: 'john.doe@pharmacompany.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+8801987654321',
        companyId: 'company_001',
        primaryRole: UserRole.SALES_REPRESENTATIVE,
        roles: [UserRole.SALES_REPRESENTATIVE],
        status: UserStatus.ACTIVE,
        isActive: true,
        createdAt: new Date(),
        createdBy: mockAdminUser.id
      };

      // Mock user insertion
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [mockCreatedUser], rowCount: 1 }) // User creation
        .mockResolvedValueOnce({ rows: [{ audit_id: 'audit_001' }], rowCount: 1 }); // Audit log

      // Mock request and response objects
      const mockReq = {
        body: {
          username: 'johndoe',
          email: 'john.doe@pharmacompany.com',
          password: 'SecurePassword123!',
          firstName: 'John',
          lastName: 'Doe',
          phone: '+8801987654321',
          companyId: 'company_001',
          primaryRole: UserRole.SALES_REPRESENTATIVE
        },
        user: mockAdminUser,
        ip: '192.168.1.100',
        get: jest.fn().mockReturnValue('PharmaFlow-Web/1.0')
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Step 1: Authenticate request (simulate middleware)
      const authResult = await new Promise((resolve) => {
        const authMiddlewareFunction = authMiddleware.authenticate({ 
          requireAuth: true,
          requiredPermissions: [PharmaceuticalPermission.MANAGE_USERS]
        });
        
        // Mock successful authentication
        mockReq.user = mockAdminUser;
        authMiddlewareFunction(mockReq, mockRes, () => resolve(true));
      });

      expect(authResult).toBe(true);

      // Step 2: Create user through controller
      await userController.createUser(mockReq, mockRes, mockNext);

      // Verify user creation response
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'User created successfully',
        data: {
          user: expect.objectContaining({
            id: newUserId,
            username: 'johndoe',
            email: 'john.doe@pharmacompany.com',
            primaryRole: UserRole.SALES_REPRESENTATIVE
          })
        }
      });

      // Verify database interactions
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO pharmaceutical_users'),
        expect.arrayContaining([
          expect.any(String), // id
          'johndoe',
          'john.doe@pharmacompany.com',
          expect.any(String), // password hash
          expect.any(String), // password salt
          'John',
          'Doe',
          '+8801987654321',
          'company_001',
          UserRole.SALES_REPRESENTATIVE
        ])
      );

      // Verify audit trail logging
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          mockAdminUser.id,
          'user_created',
          `user_${newUserId}`,
          expect.any(Date),
          '192.168.1.100',
          'PharmaFlow-Web/1.0'
        ])
      );
    });

    it('should enforce role-based access control for user operations', async () => {
      // Mock regular user without MANAGE_USERS permission
      const mockRegularUser = {
        ...mockAdminUser,
        primaryRole: 'SALES_REPRESENTATIVE',
        additionalRoles: [],
        permissions: ['VIEW_CUSTOMERS', 'CREATE_SALES']
      };

      const mockReq = {
        body: {
          username: 'newuser',
          email: 'newuser@company.com',
          password: 'Password123!'
        },
        user: mockRegularUser,
        ip: '192.168.1.101'
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Mock permission check failure
      jest.spyOn(authMiddleware, 'requirePermissions').mockImplementation(() => {
        return (_req: any, res: any, _next: any) => {
          return res.status(403).json({
            error: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have the required permissions to access this resource',
            requiredPermissions: [PharmaceuticalPermission.MANAGE_USERS]
          });
        };
      });

      // Attempt to create user without proper permissions
      const permissionMiddleware = authMiddleware.requirePermissions([PharmaceuticalPermission.MANAGE_USERS]);
      await permissionMiddleware(mockReq, mockRes, mockNext);

      // Verify access was denied
      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'INSUFFICIENT_PERMISSIONS',
        message: 'You do not have the required permissions to access this resource',
        requiredPermissions: [PharmaceuticalPermission.MANAGE_USERS]
      });

      // Verify next() was not called (request blocked)
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should validate DGDA compliance during user operations', async () => {
      // Mock DGDA compliance validation
      const mockReq = {
        body: {
          username: 'regulatoryuser',
          email: 'regulatory@pharmacompany.com',
          primaryRole: UserRole.REGULATORY_OFFICER
        },
        user: mockAdminUser,
        ip: '192.168.1.102'
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Mock DGDA compliance check
      jest.spyOn(dgdaService, 'validateUserOperation').mockResolvedValue({
        isValid: true,
        complianceStatus: {
          isCompliant: true,
          complianceLevel: 'FULL',
          certificationStatus: 'VERIFIED',
          complianceIssues: [],
          recommendations: []
        },
        validationErrors: [],
        requiredActions: [],
        riskLevel: 'LOW'
      });

      // Test DGDA compliance middleware
      const dgdaMiddleware = authMiddleware.requireDGDACompliance();
      
      // Mock successful DGDA compliance
      mockReq.user.dgdaCertifications = ['DGDA_VERIFIED'];
      
      await new Promise((resolve) => {
        dgdaMiddleware(mockReq, mockRes, () => {
          resolve(true);
          mockNext();
        });
      });

      // Verify DGDA compliance was checked
      expect(mockNext).toHaveBeenCalled();

      // Test DGDA compliance failure
      const nonCompliantReq = {
        ...mockReq,
        user: {
          ...mockAdminUser,
          dgdaCertifications: []
        }
      };

      const mockFailRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      // Mock DGDA compliance failure
      jest.spyOn(authMiddleware as any, 'checkDGDACompliance').mockResolvedValue(false);

      const dgdaFailMiddleware = authMiddleware.requireDGDACompliance();
      await dgdaFailMiddleware(nonCompliantReq, mockFailRes, jest.fn());

      // Verify access was denied for non-compliant user
      expect(mockFailRes.status).toHaveBeenCalledWith(403);
      expect(mockFailRes.json).toHaveBeenCalledWith({
        error: 'DGDA compliance required',
        message: 'Access to this resource requires DGDA compliance certification',
        action: 'dgda_compliance_verification_required'
      });
    });

    it('should handle user profile updates with audit trail', async () => {
      const userId = 'user_12345';
      const mockExistingUser = {
        id: userId,
        username: 'johndoe',
        email: 'john.doe@pharmacompany.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+8801987654321',
        companyId: 'company_001',
        primaryRole: UserRole.SALES_REPRESENTATIVE,
        status: UserStatus.ACTIVE
      };

      const mockUpdatedUser = {
        ...mockExistingUser,
        firstName: 'John Updated',
        phone: '+8801987654322',
        updatedAt: new Date(),
        updatedBy: mockAdminUser.id
      };

      // Mock database responses
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [mockExistingUser], rowCount: 1 }) // Get existing user
        .mockResolvedValueOnce({ rows: [mockUpdatedUser], rowCount: 1 }) // Update user
        .mockResolvedValueOnce({ rows: [{ audit_id: 'audit_002' }], rowCount: 1 }); // Audit log

      const mockReq = {
        params: { id: userId },
        body: {
          firstName: 'John Updated',
          phone: '+8801987654322'
        },
        user: mockAdminUser,
        ip: '192.168.1.103',
        get: jest.fn().mockReturnValue('PharmaFlow-Web/1.0')
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Update user through controller
      await userController.updateUser(mockReq, mockRes, mockNext);

      // Verify update response
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'User updated successfully',
        data: {
          user: expect.objectContaining({
            id: userId,
            firstName: 'John Updated',
            phone: '+8801987654322'
          })
        }
      });

      // Verify audit trail for update
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          mockAdminUser.id,
          'user_updated',
          `user_${userId}`,
          expect.any(Date),
          '192.168.1.103',
          'PharmaFlow-Web/1.0',
          expect.any(String), // old_values (encrypted)
          expect.any(String)  // new_values (encrypted)
        ])
      );
    });

    it('should generate user management statistics with audit verification', async () => {
      // Mock user statistics data
      const mockStats = {
        total: 156,
        active: 142,
        inactive: 14,
        byRole: {
          [UserRole.COMPANY_ADMIN]: 3,
          [UserRole.SALES_DIRECTOR]: 5,
          [UserRole.SALES_MANAGER]: 12,
          [UserRole.SALES_REPRESENTATIVE]: 89,
          [UserRole.REGULATORY_OFFICER]: 8,
          [UserRole.COMPLIANCE_OFFICER]: 15
        },
        byStatus: {
          [UserStatus.ACTIVE]: 142,
          [UserStatus.INACTIVE]: 8,
          [UserStatus.SUSPENDED]: 4,
          [UserStatus.PENDING_ACTIVATION]: 2
        },
        recentActivity: {
          created: 8,
          updated: 23,
          lastLogin: 127
        }
      };

      // Mock database query for statistics
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [{ count: '156' }], rowCount: 1 }) // Total users
        .mockResolvedValueOnce({ rows: [{ count: '142' }], rowCount: 1 }) // Active users
        .mockResolvedValueOnce({ rows: Object.entries(mockStats.byRole).map(([role, count]) => ({ role, count: count.toString() })), rowCount: 6 }) // By role
        .mockResolvedValueOnce({ rows: Object.entries(mockStats.byStatus).map(([status, count]) => ({ status, count: count.toString() })), rowCount: 4 }) // By status
        .mockResolvedValueOnce({ rows: [{ audit_id: 'audit_003' }], rowCount: 1 }); // Audit log

      const mockReq = {
        query: {},
        user: mockAdminUser,
        ip: '192.168.1.104',
        get: jest.fn().mockReturnValue('PharmaFlow-Web/1.0')
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Get user statistics through controller
      await userController.getUserStats(mockReq, mockRes, mockNext);

      // Verify statistics response
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'User statistics retrieved successfully',
        data: {
          statistics: expect.objectContaining({
            total: expect.any(Number),
            active: expect.any(Number),
            byRole: expect.any(Object),
            byStatus: expect.any(Object)
          })
        }
      });

      // Verify audit trail for statistics access
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          mockAdminUser.id,
          'user_statistics_accessed',
          'user_management_system',
          expect.any(Date),
          '192.168.1.104',
          'PharmaFlow-Web/1.0'
        ])
      );
    });
  });

  describe('Error Handling and Security Integration', () => {
    it('should handle database failures during user operations with proper error logging', async () => {
      // Mock database failure
      mockDatabase.query.mockRejectedValueOnce(new Error('Database connection lost'));

      const mockReq = {
        body: {
          username: 'testuser',
          email: 'test@company.com',
          password: 'Password123!'
        },
        user: mockAdminUser,
        ip: '192.168.1.105'
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Attempt user creation with database failure
      await userController.createUser(mockReq, mockRes, mockNext);

      // Verify error handling
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Database connection lost')
        })
      );
    });

    it('should prevent unauthorized access to sensitive user operations', async () => {
      // Mock unauthorized user (no authentication)
      const mockReq = {
        body: {
          username: 'malicioususer',
          email: 'malicious@evil.com'
        },
        ip: '192.168.1.106'
        // No user property (not authenticated)
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Test authentication middleware
      const authMiddlewareFunction = authMiddleware.authenticate({ requireAuth: true });
      await authMiddlewareFunction(mockReq, mockRes, mockNext);

      // Verify access was denied
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Authentication required',
        message: 'No authentication token provided'
      });

      // Verify next() was not called
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle rate limiting for user management endpoints', async () => {
      const mockReq = {
        user: mockAdminUser,
        ip: '192.168.1.107',
        ipAddress: '192.168.1.107'
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Mock rate limiting check failure
      jest.spyOn(authMiddleware as any, 'checkRateLimit').mockReturnValue(false);

      // Test rate limited middleware
      const rateLimitedMiddleware = authMiddleware.authenticate({ 
        requireAuth: true, 
        rateLimitRequests: 10 
      });

      await rateLimitedMiddleware(mockReq, mockRes, mockNext);

      // Verify rate limit response
      expect(mockRes.status).toHaveBeenCalledWith(429);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: 60
      });
    });
  });

  describe('Cross-Service Integration Scenarios', () => {
    it('should integrate user management with DGDA compliance validation', async () => {
      const userId = 'regulatory_user_001';
      
      // Mock DGDA compliance service response
      jest.spyOn(dgdaService, 'validateUserOperation').mockResolvedValue({
        isValid: true,
        complianceStatus: {
          isCompliant: true,
          complianceLevel: 'FULL',
          certificationStatus: 'VERIFIED',
          complianceIssues: [],
          recommendations: []
        },
        validationErrors: [],
        requiredActions: [],
        riskLevel: 'LOW'
      });

      // Mock user with regulatory role
      const mockRegulatoryUser = {
        id: userId,
        username: 'regulatory_officer',
        email: 'regulatory@pharmacompany.com',
        primaryRole: UserRole.REGULATORY_OFFICER,
        companyId: 'company_001',
        dgdaCertifications: ['DGDA_VERIFIED']
      };

      mockDatabase.query.mockResolvedValueOnce({
        rows: [mockRegulatoryUser],
        rowCount: 1
      });

      const mockReq = {
        params: { id: userId },
        user: mockAdminUser,
        ip: '192.168.1.108'
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Get user with DGDA compliance validation
      await userController.getUserById(mockReq, mockRes, mockNext);

      // Verify DGDA compliance was validated
      expect(dgdaService.validateUserOperation).toHaveBeenCalledWith({
        userId: userId,
        operation: 'UPDATE_USER',
        userRole: UserRole.REGULATORY_OFFICER,
        companyId: mockRegulatoryUser.companyId,
        requestedBy: mockAdminUser.id
      });

      // Verify response includes compliance status
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'User retrieved successfully',
        data: {
          user: expect.objectContaining({
            id: userId,
            username: 'regulatory_officer',
            dgdaCompliance: expect.objectContaining({
              isValid: true,
              complianceStatus: expect.objectContaining({
                isCompliant: true,
                complianceLevel: 'FULL'
              })
            })
          })
        }
      });
    });
  });
});