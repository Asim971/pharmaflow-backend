/**
 * T003 Authentication Agent - Main Authentication Module
 * Pharmaceutical CRM Authentication & Authorization System
 * 
 * This module exports all authentication components for easy integration
 * throughout the pharmaceutical CRM application.
 */

// Core Authentication Services
export { 
  PharmaceuticalJWTService,
  PharmaceuticalUser,
  PharmaceuticalRole,
  PharmaceuticalPermission,
  AccessLevel,
  PharmaceuticalJWTPayload
} from './jwt';

export {
  PharmaceuticalMFAService,
  MFAMethod,
  MFAChallenge,
  MFAValidationResult
} from './mfa';

export {
  PharmaceuticalSessionService,
  SessionData,
  SessionValidationResult
} from './session';

export {
  PharmaceuticalPasswordService,
  PasswordPolicy,
  PasswordValidationResult,
  PasswordHistoryEntry,
  PasswordAttempt,
  PasswordStrength,
  ComplianceLevel
} from './password';

// Authentication Middleware
export {
  PharmaceuticalAuthMiddleware,
  AuthenticatedRequest,
  AuthMiddlewareOptions,
  createAuthMiddleware,
  createMiddlewareFunctions
} from './middleware';

// Utility Functions for Setting Up Authentication
export async function initializeAuthenticationServices() {
  // Mock audit service for development
  const mockAuditService = {
    // This would be replaced with actual audit service
    logOperation: async () => console.log('Audit log created'),
    createEntry: async () => console.log('Audit entry created')
  };

  // Import classes for instantiation
  const { PharmaceuticalJWTService } = await import('./jwt');
  const { PharmaceuticalMFAService } = await import('./mfa');
  const { PharmaceuticalSessionService } = await import('./session');
  const { PharmaceuticalPasswordService } = await import('./password');
  const { createAuthMiddleware, createMiddlewareFunctions } = await import('./middleware');

  // Initialize services
  const jwtService = new PharmaceuticalJWTService(
    process.env.JWT_SECRET || 'dev-secret-key',
    process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    mockAuditService as any
  );

  const mfaService = new PharmaceuticalMFAService(
    mockAuditService as any,
    { 
      apiKey: 'mock-sms-key', 
      apiSecret: 'mock-sms-secret',
      senderId: 'PHARMA-CRM',
      baseUrl: 'https://mock-sms-api.com'
    },
    { 
      smtpHost: 'smtp.mock.com',
      smtpPort: 587,
      username: 'mock-user',
      password: 'mock-password',
      fromAddress: 'noreply@pharmacrm.com'
    }
  );
  const sessionService = new PharmaceuticalSessionService(mockAuditService as any);
  const passwordService = new PharmaceuticalPasswordService(mockAuditService as any);

  // Create middleware
  const authMiddleware = createAuthMiddleware(
    jwtService,
    mfaService,
    sessionService,
    passwordService
  );

  // Create pre-configured middleware functions
  const middlewareFunctions = createMiddlewareFunctions(authMiddleware);

  return {
    jwtService,
    mfaService,
    sessionService,
    passwordService,
    authMiddleware,
    middlewareFunctions
  };
}

/**
 * Authentication Configuration
 */
export interface AuthConfig {
  jwtSecret: string;
  refreshSecret: string;
  tokenExpiryMinutes: number;
  refreshTokenExpiryDays: number;
  
  // Session Configuration
  sessionTimeoutMinutes: number;
  maxConcurrentSessions: number;
  
  // Security Configuration
  enableMFA: boolean;
  requirePasswordRotation: boolean;
  maxFailedAttempts: number;
  accountLockoutMinutes: number;
  
  // DGDA Compliance
  auditAllOperations: boolean;
  dgdaComplianceRequired: boolean;
  regulatoryRetentionDays: number;
}

/**
 * Default authentication configuration for pharmaceutical CRM
 */
export const defaultAuthConfig: AuthConfig = {
  jwtSecret: process.env.JWT_SECRET || 'pharmaceutical-crm-secret',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'pharmaceutical-crm-refresh-secret',
  tokenExpiryMinutes: 60, // 1 hour
  refreshTokenExpiryDays: 7, // 1 week
  
  sessionTimeoutMinutes: 480, // 8 hours
  maxConcurrentSessions: 5,
  
  enableMFA: true,
  requirePasswordRotation: true,
  maxFailedAttempts: 5,
  accountLockoutMinutes: 15,
  
  auditAllOperations: true,
  dgdaComplianceRequired: true,
  regulatoryRetentionDays: 2555 // 7 years
};

/**
 * Create authentication system with custom configuration
 */
export async function createAuthenticationSystem(config: Partial<AuthConfig> = {}) {
  const finalConfig = { ...defaultAuthConfig, ...config };
  
  // Initialize with configuration
  const services = await initializeAuthenticationServices();
  
  return {
    ...services,
    config: finalConfig
  };
}

export default {
  initializeAuthenticationServices,
  createAuthenticationSystem,
  defaultAuthConfig
};