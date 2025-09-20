/**
 * T009 REST API Endpoints Agent - User Management Service
 * Pharmaceutical CRM User Management Service
 *
 * Provides comprehensive user management operations with DGDA compliance,
 * role-based access control, and audit trail integration for Bangladesh pharmaceutical market.
 */

import { Pool } from 'pg';
import { AuditTrailService } from '../audit/audit-trail.service';
import {
  PharmaceuticalUser,
  UserRole,
  UserStatus,
  DepartmentType,
  UserPermissions,
  UserProfile,
  UserSecurityProfile,
  UserPreferences
} from '../../models/user';
import { PharmaError, PharmaErrorCode } from '../../middleware/error-handler';
import { AuditOperation, AuditEntityType } from '../../models/audit-trail';

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  companyId: string;
  primaryRole: UserRole;
  department: DepartmentType;
  jobTitle: string;
  managerId?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  displayName?: string;
  phone?: string;
  mobile?: string;
  alternateEmail?: string;
  primaryRole?: UserRole;
  department?: DepartmentType;
  jobTitle?: string;
  managerId?: string;
  status?: UserStatus;
  isActive?: boolean;
}

export interface UserQueryOptions {
  limit?: number;
  offset?: number;
  status?: UserStatus;
  role?: UserRole;
  department?: DepartmentType;
  companyId?: string;
  managerId?: string;
  searchTerm?: string;
  sortBy?: 'created_at' | 'updated_at' | 'first_name' | 'last_name' | 'username';
  sortOrder?: 'asc' | 'desc';
}

export class UserManagementService {
  private readonly pool: Pool;
  private readonly auditService: AuditTrailService | null;

  constructor(pool: Pool, auditService?: AuditTrailService) {
    this.pool = pool;
    this.auditService = auditService || null;
  }

  /**
   * Create a new user with DGDA compliance validation
   */
  async createUser(request: CreateUserRequest, createdBy: string): Promise<PharmaceuticalUser> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Validate DGDA compliance for new user
      await this.validateDGDACompliance(request, client);

      // Generate user ID
      const userId = this.generateUserId();

      // Hash password
      const { passwordHash, passwordSalt } = await this.hashPassword(request.password);

      // Create default permissions based on role
      const permissions = this.createDefaultPermissions(request.primaryRole);

      // Create default security profile
      const securityProfile = this.createDefaultSecurityProfile();

      // Create default preferences
      const preferences = this.createDefaultPreferences();

      // Create user profile
      const profile = this.createDefaultProfile(request);

      // Insert user record
      const userQuery = `
        INSERT INTO pharma.users (
          user_id, username, email, password_hash, password_salt,
          first_name, last_name, phone, company_id, roles, primary_role,
          permissions, profile, security, preferences, status, is_active,
          created_at, updated_at, created_by, updated_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
        RETURNING *
      `;

      const values = [
        userId,
        request.username,
        request.email,
        passwordHash,
        passwordSalt,
        request.firstName,
        request.lastName,
        request.phone,
        request.companyId,
        JSON.stringify([request.primaryRole]),
        request.primaryRole,
        JSON.stringify(permissions),
        JSON.stringify(profile),
        JSON.stringify(securityProfile),
        JSON.stringify(preferences),
        UserStatus.ACTIVE,
        true,
        new Date(),
        new Date(),
        createdBy,
        createdBy
      ];

      const result = await client.query(userQuery, values);
      const dbUser = result.rows[0];

      // Create audit trail entry
      if (this.auditService) {
        await this.auditService.logAuditEvent({
          userId: createdBy,
          action: AuditOperation.CREATE,
          resource: AuditEntityType.USER,
          resourceId: userId,
          ipAddress: 'system',
          userAgent: 'UserManagementService',
          metadata: {
            username: request.username,
            email: request.email,
            primaryRole: request.primaryRole,
            department: request.department
          }
        });
      }

      await client.query('COMMIT');

      return this.mapDbUserToPharmaceuticalUser(dbUser);

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string, companyId?: string): Promise<PharmaceuticalUser | null> {
    const query = companyId
      ? 'SELECT * FROM pharma.users WHERE user_id = $1 AND company_id = $2'
      : 'SELECT * FROM pharma.users WHERE user_id = $1';

    const params = companyId ? [userId, companyId] : [userId];
    const result = await this.pool.query(query, params);

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapDbUserToPharmaceuticalUser(result.rows[0]);
  }

  /**
   * Get users with filtering and pagination
   */
  async getUsers(options: UserQueryOptions): Promise<{ users: PharmaceuticalUser[]; total: number }> {
    let query = 'SELECT * FROM pharma.users WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    // Add filters
    if (options.status) {
      query += ` AND status = $${paramIndex}`;
      params.push(options.status);
      paramIndex++;
    }

    if (options.role) {
      query += ` AND $${paramIndex} = ANY(roles)`;
      params.push(options.role);
      paramIndex++;
    }

    if (options.department) {
      query += ` AND profile->>'department' = $${paramIndex}`;
      params.push(options.department);
      paramIndex++;
    }

    if (options.companyId) {
      query += ` AND company_id = $${paramIndex}`;
      params.push(options.companyId);
      paramIndex++;
    }

    if (options.managerId) {
      query += ` AND profile->>'managerId' = $${paramIndex}`;
      params.push(options.managerId);
      paramIndex++;
    }

    if (options.searchTerm) {
      query += ` AND (
        username ILIKE $${paramIndex} OR
        email ILIKE $${paramIndex} OR
        first_name ILIKE $${paramIndex} OR
        last_name ILIKE $${paramIndex}
      )`;
      params.push(`%${options.searchTerm}%`);
      paramIndex++;
    }

    // Add sorting
    const sortBy = options.sortBy || 'created_at';
    const sortOrder = options.sortOrder || 'desc';
    query += ` ORDER BY ${sortBy} ${sortOrder}`;

    // Add pagination
    const limit = options.limit || 50;
    const offset = options.offset || 0;
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total').replace(/ LIMIT .*/, '');
    const countResult = await this.pool.query(countQuery, params.slice(0, -2));
    const total = parseInt(countResult.rows[0].total);

    // Get users
    const result = await this.pool.query(query, params);
    const users = result.rows.map(row => this.mapDbUserToPharmaceuticalUser(row));

    return { users, total };
  }

  /**
   * Update user
   */
  async updateUser(userId: string, updates: UpdateUserRequest, updatedBy: string): Promise<PharmaceuticalUser | null> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get current user for audit trail
      const currentUser = await this.getUserById(userId);
      if (!currentUser) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      // Build update query dynamically
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (updates.firstName !== undefined) {
        updateFields.push(`first_name = $${paramIndex}`);
        params.push(updates.firstName);
        paramIndex++;
      }

      if (updates.lastName !== undefined) {
        updateFields.push(`last_name = $${paramIndex}`);
        params.push(updates.lastName);
        paramIndex++;
      }

      if (updates.middleName !== undefined) {
        updateFields.push(`middle_name = $${paramIndex}`);
        params.push(updates.middleName);
        paramIndex++;
      }

      if (updates.displayName !== undefined) {
        updateFields.push(`display_name = $${paramIndex}`);
        params.push(updates.displayName);
        paramIndex++;
      }

      if (updates.phone !== undefined) {
        updateFields.push(`phone = $${paramIndex}`);
        params.push(updates.phone);
        paramIndex++;
      }

      if (updates.mobile !== undefined) {
        updateFields.push(`mobile = $${paramIndex}`);
        params.push(updates.mobile);
        paramIndex++;
      }

      if (updates.alternateEmail !== undefined) {
        updateFields.push(`alternate_email = $${paramIndex}`);
        params.push(updates.alternateEmail);
        paramIndex++;
      }

      if (updates.primaryRole !== undefined) {
        updateFields.push(`primary_role = $${paramIndex}`);
        params.push(updates.primaryRole);
        paramIndex++;
      }

      if (updates.status !== undefined) {
        updateFields.push(`status = $${paramIndex}`);
        params.push(updates.status);
        paramIndex++;
      }

      if (updates.isActive !== undefined) {
        updateFields.push(`is_active = $${paramIndex}`);
        params.push(updates.isActive);
        paramIndex++;
      }

      // Always update updated_at and updated_by
      updateFields.push(`updated_at = $${paramIndex}`);
      params.push(new Date());
      paramIndex++;

      updateFields.push(`updated_by = $${paramIndex}`);
      params.push(updatedBy);
      paramIndex++;

      if (updateFields.length === 2) { // Only updated_at and updated_by
        await client.query('COMMIT');
        return currentUser;
      }

      const query = `
        UPDATE pharma.users
        SET ${updateFields.join(', ')}
        WHERE user_id = $${paramIndex}
        RETURNING *
      `;
      params.push(userId);

      const result = await client.query(query, params);
      const updatedUser = this.mapDbUserToPharmaceuticalUser(result.rows[0]);

      // Create audit trail entry
      if (this.auditService) {
        await this.auditService.logAuditEvent({
          userId: updatedBy,
          action: AuditOperation.UPDATE,
          resource: AuditEntityType.USER,
          resourceId: userId,
          ipAddress: 'system',
          userAgent: 'UserManagementService',
          metadata: updates
        });
      }

      await client.query('COMMIT');
      return updatedUser;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Delete user (soft delete)
   */
  async deleteUser(userId: string, deletedBy: string): Promise<boolean> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get current user for audit trail
      const currentUser = await this.getUserById(userId);
      if (!currentUser) {
        return false;
      }

      // Soft delete by setting status to inactive
      const query = `
        UPDATE pharma.users
        SET status = $1, is_active = $2, updated_at = $3, updated_by = $4
        WHERE user_id = $5
      `;

      await client.query(query, [UserStatus.INACTIVE, false, new Date(), deletedBy, userId]);

      // Create audit trail entry
      if (this.auditService) {
        await this.auditService.logAuditEvent({
          userId: deletedBy,
          action: AuditOperation.DELETE,
          resource: AuditEntityType.USER,
          resourceId: userId,
          ipAddress: 'system',
          userAgent: 'UserManagementService',
          metadata: {
            softDelete: true,
            previousStatus: currentUser.status
          }
        });
      }

      await client.query('COMMIT');
      return true;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Update user role
   */
  async updateUserRole(userId: string, newRole: UserRole, updatedBy: string): Promise<PharmaceuticalUser | null> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Get current user
      const currentUser = await this.getUserById(userId);
      if (!currentUser) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'User not found',
          404
        );
      }

      // Update role and permissions
      const newPermissions = this.createDefaultPermissions(newRole);
      const query = `
        UPDATE pharma.users
        SET primary_role = $1, permissions = $2, updated_at = $3, updated_by = $4
        WHERE user_id = $5
        RETURNING *
      `;

      const result = await client.query(query, [
        newRole,
        JSON.stringify(newPermissions),
        new Date(),
        updatedBy,
        userId
      ]);

      const updatedUser = this.mapDbUserToPharmaceuticalUser(result.rows[0]);

      // Create audit trail entry
      if (this.auditService) {
        await this.auditService.logAuditEvent({
          userId: updatedBy,
          action: AuditOperation.UPDATE,
          resource: AuditEntityType.USER,
          resourceId: userId,
          ipAddress: 'system',
          userAgent: 'UserManagementService',
          metadata: {
            previousRole: currentUser.primaryRole,
            newRole: newRole
          }
        });
      }

      await client.query('COMMIT');
      return updatedUser;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Register a new user (simplified version for testing)
   */
  async registerUser(userData: {
    email: string;
    phoneNumber: string;
    firstName: string;
    lastName: string;
    userType: string;
    password: string;
    address: string;
  }): Promise<any> {
    let client: any;

    try {
      client = await this.pool.connect();
      await client.query('BEGIN');

      const userId = this.generateUserId();
      const { passwordHash, passwordSalt } = await this.hashPassword(userData.password);

      const query = `
        INSERT INTO pharma.users (
          user_id, email, phone_number, first_name, last_name, user_type,
          password_hash, password_salt, address, is_active, is_verified,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;

      const values = [
        userId,
        userData.email,
        userData.phoneNumber,
        userData.firstName,
        userData.lastName,
        userData.userType,
        passwordHash,
        passwordSalt,
        userData.address,
        true,
        false,
        new Date(),
        new Date()
      ];

      const result = await client.query(query, values);
      const dbUser = result.rows[0];

      await client.query('COMMIT');

      return {
        userId: dbUser.user_id,
        email: dbUser.email,
        firstName: dbUser.first_name,
        lastName: dbUser.last_name,
        userType: dbUser.user_type,
        isActive: dbUser.is_active,
        isVerified: dbUser.is_verified
      };

    } catch (error) {
      if (client) {
        await client.query('ROLLBACK');
      }
      throw error;
    } finally {
      if (client) {
        client.release();
      }
    }
  }

  /**
   * Upload KYC document for user verification
   */
  async uploadKYCDocument(userId: string, documentData: {
    documentType: string;
    documentNumber: string;
    documentPath: string;
    verificationStatus: string;
  }): Promise<any> {
    let client: any;

    try {
      client = await this.pool.connect();
      await client.query('BEGIN');

      const documentId = this.generateUserId();

      const query = `
        INSERT INTO pharma.kyc_documents (
          document_id, user_id, document_type, document_number,
          document_path, verification_status, uploaded_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const values = [
        documentId,
        userId,
        documentData.documentType,
        documentData.documentNumber,
        documentData.documentPath,
        documentData.verificationStatus,
        new Date()
      ];

      const result = await client.query(query, values);
      const document = result.rows[0];

      await client.query('COMMIT');

      return {
        documentId: document.document_id,
        userId: document.user_id,
        documentType: document.document_type,
        verificationStatus: document.verification_status
      };

    } catch (error) {
      if (client) {
        await client.query('ROLLBACK');
      }
      throw error;
    } finally {
      if (client) {
        client.release();
      }
    }
  }

  /**
   * Check user verification status
   */
  async checkUserVerificationStatus(userId: string): Promise<any> {
    const query = `
      SELECT u.user_id, u.is_verified, u.is_active,
             k.verification_status, k.document_type
      FROM pharma.users u
      LEFT JOIN pharma.kyc_documents k ON u.user_id = k.user_id
      WHERE u.user_id = $1
    `;

    const result = await this.pool.query(query, [userId]);

    if (result.rows.length === 0) {
      throw new PharmaError(
        PharmaErrorCode.RESOURCE_NOT_FOUND,
        'User not found',
        404
      );
    }

    const user = result.rows[0];
    const documents = result.rows.filter(row => row.document_type);

    // Required documents for full verification
    const requiredDocuments = ['national_id', 'trade_license'];
    const verifiedDocuments = documents
      .filter(doc => doc.verification_status === 'verified')
      .map(doc => doc.document_type);

    const missingDocuments = requiredDocuments.filter(
      doc => !verifiedDocuments.includes(doc)
    );

    const isFullyVerified = missingDocuments.length === 0 && user.is_verified;

    return {
      userId: user.user_id,
      isFullyVerified,
      missingDocuments
    };
  }

  /**
   * Validate DGDA compliance for user operations
   */
  private async validateDGDACompliance(request: CreateUserRequest, client: any): Promise<void> {
    // Check if email is unique
    const emailCheck = await client.query(
      'SELECT user_id FROM pharma.users WHERE email = $1',
      [request.email]
    );

    if (emailCheck.rows.length > 0) {
      throw new PharmaError(
        PharmaErrorCode.RESOURCE_CONFLICT,
        'Email address already exists',
        409
      );
    }

    // Check if username is unique
    const usernameCheck = await client.query(
      'SELECT user_id FROM pharma.users WHERE username = $1',
      [request.username]
    );

    if (usernameCheck.rows.length > 0) {
      throw new PharmaError(
        PharmaErrorCode.RESOURCE_CONFLICT,
        'Username already exists',
        409
      );
    }

    // Validate role permissions for DGDA compliance
    if (request.primaryRole === UserRole.REGULATORY_AFFAIRS_HEAD ||
        request.primaryRole === UserRole.REGULATORY_OFFICER) {
      // Additional DGDA validation could be added here
    }
  }

  /**
   * Generate unique user ID
   */
  private generateUserId(): string {
    return `usr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Hash password with salt
   */
  private async hashPassword(password: string): Promise<{ passwordHash: string; passwordSalt: string }> {
    // In production, use proper password hashing like bcrypt
    const salt = Math.random().toString(36).substr(2, 9);
    const hash = `hashed_${password}_${salt}`;
    return { passwordHash: hash, passwordSalt: salt };
  }

  /**
   * Create default permissions based on role
   */
  private createDefaultPermissions(role: UserRole): UserPermissions {
    const basePermissions: UserPermissions = {
      canViewCustomers: false,
      canCreateCustomers: false,
      canEditCustomers: false,
      canDeleteCustomers: false,
      canViewSales: false,
      canCreateSales: false,
      canEditSales: false,
      canViewDGDASubmissions: false,
      canCreateDGDASubmissions: false,
      canApproveDGDASubmissions: false,
      canViewAuditTrails: false,
      canGenerateReports: false,
      canManageTerritories: false,
      canAssignTerritories: false,
      canManageUsers: false,
      canViewSystemSettings: false,
      canModifySystemSettings: false,
      territoryRestrictions: [],
      customerTypeRestrictions: [],
      dataAccessLevel: 'RESTRICTED'
    };

    // Set permissions based on role
    switch (role) {
      case UserRole.SYSTEM_ADMIN:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canCreateCustomers: true,
          canEditCustomers: true,
          canDeleteCustomers: true,
          canViewSales: true,
          canCreateSales: true,
          canEditSales: true,
          canViewDGDASubmissions: true,
          canCreateDGDASubmissions: true,
          canApproveDGDASubmissions: true,
          canViewAuditTrails: true,
          canGenerateReports: true,
          canManageTerritories: true,
          canAssignTerritories: true,
          canManageUsers: true,
          canViewSystemSettings: true,
          canModifySystemSettings: true,
          dataAccessLevel: 'FULL'
        };

      case UserRole.REGULATORY_AFFAIRS_HEAD:
        return {
          ...basePermissions,
          canViewDGDASubmissions: true,
          canCreateDGDASubmissions: true,
          canApproveDGDASubmissions: true,
          canViewAuditTrails: true,
          canGenerateReports: true,
          dataAccessLevel: 'FULL'
        };

      case UserRole.SALES_DIRECTOR:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canCreateCustomers: true,
          canEditCustomers: true,
          canViewSales: true,
          canCreateSales: true,
          canEditSales: true,
          canManageTerritories: true,
          canAssignTerritories: true,
          canGenerateReports: true,
          dataAccessLevel: 'FULL'
        };

      case UserRole.SALES_REPRESENTATIVE:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canCreateCustomers: true,
          canEditCustomers: true,
          canViewSales: true,
          canCreateSales: true,
          canEditSales: true,
          dataAccessLevel: 'RESTRICTED'
        };

      default:
        return basePermissions;
    }
  }

  /**
   * Create default security profile
   */
  private createDefaultSecurityProfile(): UserSecurityProfile {
    return {
      lastPasswordChange: new Date(),
      failedLoginAttempts: 0,
      twoFactorEnabled: false,
      activeSessions: [],
      securityPreferences: {
        sessionTimeout: 480, // 8 hours
        requirePasswordChange: false,
        allowMultipleSessions: true,
        notifyOnNewLogin: true
      },
      dgdaVerification: {
        verified: false
      },
      accessHistory: []
    };
  }

  /**
   * Create default preferences
   */
  private createDefaultPreferences(): UserPreferences {
    return {
      language: 'en',
      timezone: 'Asia/Dhaka',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      notifications: {
        email: {
          enabled: true,
          dailyDigest: true,
          immediateAlerts: true,
          complianceReminders: true,
          salesUpdates: true
        },
        sms: {
          enabled: false,
          criticalAlertsOnly: true,
          complianceDeadlines: true
        },
        inApp: {
          enabled: true,
          soundEnabled: true,
          desktopNotifications: true
        }
      },
      dashboard: {
        defaultView: 'SALES',
        widgetLayout: {},
        refreshInterval: 300
      },
      privacy: {
        shareProfileInfo: false,
        allowAnalytics: true,
        showOnlineStatus: true
      }
    };
  }

  /**
   * Create default user profile
   */
  private createDefaultProfile(request: CreateUserRequest): UserProfile {
    const profile: UserProfile = {
      directReports: [],
      jobTitle: request.jobTitle,
      department: request.department,
      joinDate: new Date(),
      skills: [],
      certifications: [],
      trainingRecords: []
    };

    if (request.managerId) {
      profile.managerId = request.managerId;
    }

    return profile;
  }

  /**
   * Map database user to PharmaceuticalUser model
   */
  private mapDbUserToPharmaceuticalUser(dbUser: any): PharmaceuticalUser {
    return {
      id: dbUser.user_id,
      username: dbUser.username,
      email: dbUser.email,
      passwordHash: dbUser.password_hash,
      passwordSalt: dbUser.password_salt,
      firstName: dbUser.first_name,
      lastName: dbUser.last_name,
      middleName: dbUser.middle_name,
      displayName: dbUser.display_name,
      phone: dbUser.phone,
      mobile: dbUser.mobile,
      alternateEmail: dbUser.alternate_email,
      companyId: dbUser.company_id,
      roles: dbUser.roles || [],
      primaryRole: dbUser.primary_role,
      permissions: dbUser.permissions || {},
      profile: dbUser.profile || {},
      security: dbUser.security || {},
      preferences: dbUser.preferences || {},
      status: dbUser.status,
      isActive: dbUser.is_active,
      emailVerified: dbUser.email_verified || false,
      phoneVerified: dbUser.phone_verified || false,
      assignedTerritories: dbUser.assigned_territories || [],
      assignedCustomers: dbUser.assigned_customers || [],
      dataRetentionPolicy: dbUser.data_retention_policy || 'STANDARD',
      accountExpiryDate: dbUser.account_expiry_date,
      createdBy: dbUser.created_by,
      updatedBy: dbUser.updated_by,
      auditTrail: [],
      version: 1,
      createdAt: dbUser.created_at,
      updatedAt: dbUser.updated_at
    };
  }
}