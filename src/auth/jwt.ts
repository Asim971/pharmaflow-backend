/**
 * T003 Authentication Agent - JWT Token Management
 * Pharmaceutical CRM JWT Authentication with DGDA Compliance
 * 
 * Features:
 * - JWT authentication with pharmaceutical role claims
 * - DGDA compliance metadata in tokens
 * - Secure token management with refresh capabilities
 * - Pharmaceutical industry security parameters
 * - Healthcare-grade session management
 */

import jwt, { JwtPayload, SignOptions, VerifyOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { AuditTrailService } from '../services/audit/audit-trail.service';

export enum PharmaceuticalRole {
  // Company Level Roles
  COMPANY_OWNER = 'company_owner',
  COMPANY_ADMIN = 'company_admin',
  REGULATORY_OFFICER = 'regulatory_officer',
  COMPLIANCE_MANAGER = 'compliance_manager',
  
  // Sales & Marketing Roles
  SALES_DIRECTOR = 'sales_director',
  SALES_MANAGER = 'sales_manager',
  TERRITORY_MANAGER = 'territory_manager',
  FIELD_REPRESENTATIVE = 'field_representative',
  MARKETING_MANAGER = 'marketing_manager',
  
  // Customer Hierarchy Roles
  DISTRIBUTOR_OWNER = 'distributor_owner',
  DISTRIBUTOR_ADMIN = 'distributor_admin',
  DISTRIBUTOR_SALES = 'distributor_sales',
  RETAILER_OWNER = 'retailer_owner',
  RETAILER_MANAGER = 'retailer_manager',
  RETAILER_STAFF = 'retailer_staff',
  HEALTHCARE_ADMIN = 'healthcare_admin',
  HEALTHCARE_STAFF = 'healthcare_staff',
  
  // System Roles
  SYSTEM_ADMIN = 'system_admin',
  AUDIT_OFFICER = 'audit_officer',
  DGDA_LIAISON = 'dgda_liaison',
  ERP_INTEGRATOR = 'erp_integrator',
  
  // External Roles
  DGDA_INSPECTOR = 'dgda_inspector',
  GOVERNMENT_AUDITOR = 'government_auditor',
  PARTNER_API_USER = 'partner_api_user'
}

export enum PharmaceuticalPermission {
  // Customer Management
  CREATE_CUSTOMER = 'create_customer',
  READ_CUSTOMER = 'read_customer',
  UPDATE_CUSTOMER = 'update_customer',
  DELETE_CUSTOMER = 'delete_customer',
  VIEW_CUSTOMER_HIERARCHY = 'view_customer_hierarchy',
  MANAGE_CUSTOMER_TERRITORY = 'manage_customer_territory',
  
  // Product Management
  CREATE_PRODUCT = 'create_product',
  READ_PRODUCT = 'read_product',
  UPDATE_PRODUCT = 'update_product',
  MANAGE_PRODUCT_PRICING = 'manage_product_pricing',
  VIEW_PRODUCT_ANALYTICS = 'view_product_analytics',
  
  // DGDA Compliance
  CREATE_DGDA_SUBMISSION = 'create_dgda_submission',
  SUBMIT_TO_DGDA = 'submit_to_dgda',
  VIEW_COMPLIANCE_REPORTS = 'view_compliance_reports',
  MANAGE_REGULATORY_DOCUMENTS = 'manage_regulatory_documents',
  ACCESS_AUDIT_TRAILS = 'access_audit_trails',
  
  // Sales & Transactions
  CREATE_TRANSACTION = 'create_transaction',
  APPROVE_TRANSACTION = 'approve_transaction',
  VIEW_SALES_ANALYTICS = 'view_sales_analytics',
  MANAGE_COMMISSION = 'manage_commission',
  
  // System Administration
  MANAGE_USERS = 'manage_users',
  CONFIGURE_SYSTEM = 'configure_system',
  VIEW_SYSTEM_LOGS = 'view_system_logs',
  BACKUP_DATA = 'backup_data'
}

export enum AccessLevel {
  BASIC = 'basic',
  STANDARD = 'standard',
  ADVANCED = 'advanced',
  ADMIN = 'admin',
  REGULATORY = 'regulatory'
}

export interface PharmaceuticalUser {
  id: string;
  userId: string;
  email: string;
  phoneNumber: string;
  
  // Personal Information
  fullName: string;
  designation: string;
  department: string;
  
  // Company & Hierarchy Context
  companyId: string;
  customerId?: string;
  territoryId?: string;
  reportingManagerId?: string;
  
  // Role & Permissions
  primaryRole: PharmaceuticalRole;
  additionalRoles: PharmaceuticalRole[];
  permissions: PharmaceuticalPermission[];
  accessLevel: AccessLevel;
  
  // DGDA Compliance
  dgdaCertifications: string[];
  regulatoryAuthorizations: string[];
  complianceTrainingStatus: 'pending' | 'completed' | 'expired';
  
  // Security Context
  isActive: boolean;
  isVerified: boolean;
  twoFactorEnabled: boolean;
  lastLoginAt: Date;
  passwordChangedAt: Date;
  
  // Session Management
  maxConcurrentSessions: number;
  sessionTimeoutMinutes: number;
  allowedIpRanges: string[];
  allowedDevices: string[];
}

export interface PharmaceuticalJWTPayload extends JwtPayload {
  // Standard JWT Claims
  iss: string;                  // Issuer (PharmaFlow)
  sub: string;                  // Subject (user ID)
  aud: string;                  // Audience (application)
  exp: number;                  // Expiration time
  iat: number;                  // Issued at
  jti: string;                  // JWT ID (for revocation)
  
  // Pharmaceutical Context
  userId: string;
  email: string;
  companyId: string;
  customerId?: string | undefined;
  territoryId?: string | undefined;
  
  // Role & Permissions
  roles: PharmaceuticalRole[];
  permissions: PharmaceuticalPermission[];
  accessLevel: AccessLevel;
  
  // DGDA Compliance Context
  dgdaAuthorized: boolean;
  complianceLevel: string;
  regulatoryPermissions: string[];
  
  // Security Context
  sessionId: string;
  deviceId: string;
  ipAddress: string;
  twoFactorVerified: boolean;
  
  // Hierarchy Context
  hierarchyPath: string[];
  territoryAccess: string[];
  customerAccess: string[];
  
  // Feature Flags
  features: string[];
  betaFeatures: string[];
}

export interface AuthContext {
  application: string;
  sessionId: string;
  deviceId: string;
  ipAddress: string;
  twoFactorVerified: boolean;
  browserFingerprint?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
  scope: string[];
}

export class PharmaceuticalJWTService {
  private readonly jwtSecret: string;
  private readonly refreshSecret: string;
  private readonly jwtIssuer = 'PharmaFlow';
  private readonly accessTokenTTL = 15 * 60; // 15 minutes
  private readonly refreshTokenTTL = 30 * 24 * 60 * 60; // 30 days
  private readonly auditService: AuditTrailService;
  
  constructor(
    jwtSecret: string, 
    refreshSecret: string,
    auditService: AuditTrailService
  ) {
    if (!jwtSecret || !refreshSecret) {
      throw new Error('JWT secrets are required for pharmaceutical authentication');
    }
    
    this.jwtSecret = jwtSecret;
    this.refreshSecret = refreshSecret;
    this.auditService = auditService;
  }

  /**
   * Generate access token with pharmaceutical context
   */
  async generateAccessToken(
    user: PharmaceuticalUser, 
    context: AuthContext
  ): Promise<string> {
    const payload: PharmaceuticalJWTPayload = {
      iss: this.jwtIssuer,
      sub: user.id,
      aud: context.application,
      exp: Math.floor(Date.now() / 1000) + this.accessTokenTTL,
      iat: Math.floor(Date.now() / 1000),
      jti: uuidv4(),
      
      userId: user.userId,
      email: user.email,
      companyId: user.companyId,
      customerId: user.customerId,
      territoryId: user.territoryId,
      
      roles: [user.primaryRole, ...user.additionalRoles],
      permissions: user.permissions,
      accessLevel: user.accessLevel,
      
      dgdaAuthorized: this.isDGDAAuthorized(user),
      complianceLevel: this.getComplianceLevel(user),
      regulatoryPermissions: this.getRegulatoryPermissions(user),
      
      sessionId: context.sessionId,
      deviceId: context.deviceId,
      ipAddress: context.ipAddress,
      twoFactorVerified: context.twoFactorVerified,
      
      hierarchyPath: await this.getHierarchyPath(user),
      territoryAccess: await this.getTerritoryAccess(user),
      customerAccess: await this.getCustomerAccess(user),
      
      features: await this.getEnabledFeatures(user),
      betaFeatures: await this.getBetaFeatures(user)
    };

    const signOptions: SignOptions = {
      algorithm: 'HS256',
      keyid: 'pharmaflow-access-key'
    };

    const token = jwt.sign(payload, this.jwtSecret, signOptions);

    // Log token generation for audit trail
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'JWT_ACCESS_TOKEN_GENERATED',
      resource: 'authentication',
      resourceId: user.id,
      ipAddress: context.ipAddress || '0.0.0.0',
      userAgent: 'PharmaCRM-JWT-Service',
      newValues: {
        tokenId: payload.jti,
        sessionId: context.sessionId,
        deviceId: context.deviceId,
        ipAddress: context.ipAddress,
        roles: payload.roles,
        dgdaAuthorized: payload.dgdaAuthorized
      }
    });

    return token;
  }

  /**
   * Generate refresh token for session management
   */
  async generateRefreshToken(
    user: PharmaceuticalUser, 
    context: AuthContext
  ): Promise<string> {
    const payload = {
      sub: user.id,
      userId: user.userId,
      sessionId: context.sessionId,
      deviceId: context.deviceId,
      tokenType: 'refresh',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + this.refreshTokenTTL,
      jti: uuidv4()
    };

    const token = jwt.sign(payload, this.refreshSecret, { algorithm: 'HS256' });

    // Log refresh token generation
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'JWT_REFRESH_TOKEN_GENERATED',
      resource: 'authentication',
      resourceId: user.id,
      ipAddress: '0.0.0.0',
      userAgent: 'PharmaCRM-JWT-Service',
      newValues: {
        tokenId: payload.jti,
        sessionId: context.sessionId,
        deviceId: context.deviceId,
        expiresAt: new Date(payload.exp * 1000)
      }
    });

    return token;
  }

  /**
   * Generate complete token pair for pharmaceutical user
   */
  async generateTokenPair(
    user: PharmaceuticalUser, 
    context: AuthContext
  ): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.generateAccessToken(user, context),
      this.generateRefreshToken(user, context)
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.accessTokenTTL,
      tokenType: 'Bearer',
      scope: user.permissions
    };
  }

  /**
   * Verify and decode access token
   */
  async verifyAccessToken(token: string): Promise<PharmaceuticalJWTPayload> {
    try {
      const verifyOptions: VerifyOptions = {
        issuer: this.jwtIssuer,
        algorithms: ['HS256']
      };

      const payload = jwt.verify(token, this.jwtSecret, verifyOptions) as PharmaceuticalJWTPayload;
      
      // Validate pharmaceutical context
      if (!payload.userId || !payload.companyId || !payload.roles) {
        throw new Error('Invalid pharmaceutical token payload');
      }

      // Check for DGDA compliance requirements
      if (this.requiresDGDACompliance(payload) && !payload.dgdaAuthorized) {
        throw new Error('DGDA authorization required for this operation');
      }

      return payload;
    } catch (error) {
      // Log failed verification attempt
      await this.auditService.logAuditEvent({
        userId: 'unknown',
        action: 'JWT_VERIFICATION_FAILED',
        resource: 'authentication',
        resourceId: 'unknown',
        ipAddress: '0.0.0.0',
        userAgent: 'PharmaCRM-JWT-Service',
        oldValues: { token: token.substring(0, 20) + '...' },
        newValues: { 
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date()
        }
      });

      throw error;
    }
  }

  /**
   * Verify refresh token
   */
  async verifyRefreshToken(token: string): Promise<any> {
    try {
      const payload = jwt.verify(token, this.refreshSecret, { 
        algorithms: ['HS256'] 
      }) as any;
      
      if (payload.tokenType !== 'refresh') {
        throw new Error('Invalid refresh token type');
      }

      return payload;
    } catch (error) {
      // Log failed refresh token verification
      await this.auditService.logAuditEvent({
        userId: 'unknown',
        action: 'JWT_REFRESH_VERIFICATION_FAILED',
        resource: 'authentication',
        resourceId: 'unknown',
        ipAddress: '0.0.0.0',
        userAgent: 'PharmaCRM-JWT-Service',
        newValues: { 
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date()
        }
      });

      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(
    refreshToken: string,
    context: Partial<AuthContext>
  ): Promise<TokenPair> {
    const refreshPayload = await this.verifyRefreshToken(refreshToken);
    
    // Here you would typically fetch the user from database
    // For now, we'll simulate this
    const user = await this.getUserById(refreshPayload.userId);
    
    const fullContext: AuthContext = {
      application: context.application || 'pharmaflow-web',
      sessionId: refreshPayload.sessionId,
      deviceId: context.deviceId || refreshPayload.deviceId,
      ipAddress: context.ipAddress || '',
      twoFactorVerified: context.twoFactorVerified || false
    };

    return this.generateTokenPair(user, fullContext);
  }

  /**
   * Generate secure token ID for revocation tracking
   */
  generateSecureTokenId(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Check if user is authorized for DGDA operations
   */
  private isDGDAAuthorized(user: PharmaceuticalUser): boolean {
    const dgdaRoles = [
      PharmaceuticalRole.REGULATORY_OFFICER,
      PharmaceuticalRole.COMPLIANCE_MANAGER,
      PharmaceuticalRole.COMPANY_ADMIN,
      PharmaceuticalRole.DGDA_LIAISON
    ];

    const userRoles = [user.primaryRole, ...user.additionalRoles];
    return userRoles.some((role: PharmaceuticalRole) => dgdaRoles.includes(role)) ||
           user.dgdaCertifications.length > 0;
  }

  /**
   * Get user compliance level
   */
  private getComplianceLevel(user: PharmaceuticalUser): string {
    if (user.complianceTrainingStatus === 'completed' && 
        user.dgdaCertifications.length > 0) {
      return 'FULL';
    }
    if (user.complianceTrainingStatus === 'completed') {
      return 'STANDARD';
    }
    return 'BASIC';
  }

  /**
   * Get regulatory permissions for user
   */
  private getRegulatoryPermissions(user: PharmaceuticalUser): string[] {
    const regulatory = user.permissions.filter(p => 
      p.toString().includes('DGDA') || 
      p.toString().includes('COMPLIANCE') ||
      p.toString().includes('REGULATORY')
    );
    
    return regulatory.map(p => p.toString());
  }

  /**
   * Check if operation requires DGDA compliance
   */
  private requiresDGDACompliance(payload: PharmaceuticalJWTPayload): boolean {
    return payload.regulatoryPermissions.length > 0 ||
           payload.permissions.some(p => p.toString().includes('DGDA'));
  }

  // Helper methods that would be implemented with actual user service
  private async getHierarchyPath(user: PharmaceuticalUser): Promise<string[]> {
    // Implementation would fetch actual hierarchy path
    return [`company:${user.companyId}`, `user:${user.id}`];
  }

  private async getTerritoryAccess(user: PharmaceuticalUser): Promise<string[]> {
    // Implementation would fetch accessible territories
    return user.territoryId ? [user.territoryId] : [];
  }

  private async getCustomerAccess(user: PharmaceuticalUser): Promise<string[]> {
    // Implementation would fetch accessible customers
    return user.customerId ? [user.customerId] : [];
  }

  private async getEnabledFeatures(_user: PharmaceuticalUser): Promise<string[]> {
    // Implementation would fetch feature flags
    return ['customer_management', 'dgda_compliance', 'analytics'];
  }

  private async getBetaFeatures(_user: PharmaceuticalUser): Promise<string[]> {
    // Implementation would fetch beta features
    return [];
  }

  private async getUserById(_userId: string): Promise<PharmaceuticalUser> {
    // This would be implemented with actual user service
    throw new Error('getUserById not implemented - requires user service integration');
  }
}

export default PharmaceuticalJWTService;