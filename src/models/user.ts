/**
 * User Model - T004: Core Entity Models Agent
 * 
 * Pharmaceutical user model with role-based permissions and security profiles.
 * Supports multi-company environments with DGDA compliance tracking and audit trails.
 * 
 * This model represents users operating in the pharmaceutical CRM system
 * with comprehensive role management and regulatory compliance.
 */

import { AuditableEntity } from './audit-trail';

export enum UserRole {
  // Executive roles
  COMPANY_ADMIN = 'COMPANY_ADMIN',
  REGULATORY_AFFAIRS_HEAD = 'REGULATORY_AFFAIRS_HEAD',
  SALES_DIRECTOR = 'SALES_DIRECTOR',
  
  // Management roles
  TERRITORY_MANAGER = 'TERRITORY_MANAGER',
  SALES_MANAGER = 'SALES_MANAGER',
  COMPLIANCE_MANAGER = 'COMPLIANCE_MANAGER',
  PRODUCT_MANAGER = 'PRODUCT_MANAGER',
  
  // Operational roles
  SALES_REPRESENTATIVE = 'SALES_REPRESENTATIVE',
  REGULATORY_OFFICER = 'REGULATORY_OFFICER',
  COMPLIANCE_OFFICER = 'COMPLIANCE_OFFICER',
  MEDICAL_REPRESENTATIVE = 'MEDICAL_REPRESENTATIVE',
  
  // Support roles
  DATA_ANALYST = 'DATA_ANALYST',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
  TECHNICAL_SUPPORT = 'TECHNICAL_SUPPORT',
  
  // System roles
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  AUDIT_VIEWER = 'AUDIT_VIEWER',
  READ_ONLY = 'READ_ONLY'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  LOCKED = 'LOCKED',
  PENDING_ACTIVATION = 'PENDING_ACTIVATION',
  PASSWORD_RESET_REQUIRED = 'PASSWORD_RESET_REQUIRED',
  DGDA_VERIFICATION_PENDING = 'DGDA_VERIFICATION_PENDING'
}

export enum DepartmentType {
  REGULATORY_AFFAIRS = 'REGULATORY_AFFAIRS',
  SALES_MARKETING = 'SALES_MARKETING',
  MEDICAL_AFFAIRS = 'MEDICAL_AFFAIRS',
  QUALITY_ASSURANCE = 'QUALITY_ASSURANCE',
  MANUFACTURING = 'MANUFACTURING',
  RESEARCH_DEVELOPMENT = 'RESEARCH_DEVELOPMENT',
  BUSINESS_DEVELOPMENT = 'BUSINESS_DEVELOPMENT',
  FINANCE_ACCOUNTING = 'FINANCE_ACCOUNTING',
  HUMAN_RESOURCES = 'HUMAN_RESOURCES',
  INFORMATION_TECHNOLOGY = 'INFORMATION_TECHNOLOGY',
  LEGAL_COMPLIANCE = 'LEGAL_COMPLIANCE',
  SUPPLY_CHAIN = 'SUPPLY_CHAIN'
}

export interface UserPermissions {
  /** Can view customer information */
  canViewCustomers: boolean;
  /** Can create new customers */
  canCreateCustomers: boolean;
  /** Can edit customer information */
  canEditCustomers: boolean;
  /** Can delete customers */
  canDeleteCustomers: boolean;
  
  /** Can view sales data */
  canViewSales: boolean;
  /** Can create sales records */
  canCreateSales: boolean;
  /** Can edit sales records */
  canEditSales: boolean;
  
  /** Can view DGDA submissions */
  canViewDGDASubmissions: boolean;
  /** Can create DGDA submissions */
  canCreateDGDASubmissions: boolean;
  /** Can approve DGDA submissions */
  canApproveDGDASubmissions: boolean;
  
  /** Can view audit trails */
  canViewAuditTrails: boolean;
  /** Can generate compliance reports */
  canGenerateReports: boolean;
  
  /** Can manage territories */
  canManageTerritories: boolean;
  /** Can assign territory managers */
  canAssignTerritories: boolean;
  
  /** Can manage user accounts */
  canManageUsers: boolean;
  /** Can view system settings */
  canViewSystemSettings: boolean;
  /** Can modify system settings */
  canModifySystemSettings: boolean;
  
  /** Territory restrictions (empty array = all territories) */
  territoryRestrictions: string[];
  /** Customer type restrictions */
  customerTypeRestrictions: string[];
  /** Data access level */
  dataAccessLevel: 'FULL' | 'RESTRICTED' | 'READ_ONLY';
}

export interface UserProfile {
  /** Employee ID */
  employeeId?: string;
  /** Manager user ID */
  managerId?: string;
  /** Direct reports */
  directReports: string[];
  
  /** Emergency contact */
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  
  /** Professional information */
  jobTitle: string;
  department: DepartmentType;
  joinDate: Date;
  probationEndDate?: Date;
  
  /** Skills and certifications */
  skills: string[];
  certifications: {
    name: string;
    issuingOrganization: string;
    issueDate: Date;
    expiryDate?: Date;
    credentialId?: string;
  }[];
  
  /** Performance metrics */
  performanceRating?: number; // 1-5 scale
  lastPerformanceReview?: Date;
  nextPerformanceReview?: Date;
  
  /** Training records */
  trainingRecords: {
    trainingName: string;
    trainingType: 'COMPLIANCE' | 'TECHNICAL' | 'SOFT_SKILLS' | 'REGULATORY';
    completedDate: Date;
    expiryDate?: Date;
    score?: number;
    certified: boolean;
  }[];
}

export interface UserSecurityProfile {
  /** Last login timestamp */
  lastLogin?: Date;
  /** Last password change */
  lastPasswordChange: Date;
  /** Failed login attempts */
  failedLoginAttempts: number;
  /** Account locked until */
  lockedUntil?: Date;
  
  /** Two-factor authentication enabled */
  twoFactorEnabled: boolean;
  /** Backup codes for 2FA */
  backupCodes?: string[];
  
  /** Session management */
  activeSessions: {
    sessionId: string;
    deviceInfo: string;
    ipAddress: string;
    loginTime: Date;
    lastActivity: Date;
    location?: string;
  }[];
  
  /** Security preferences */
  securityPreferences: {
    sessionTimeout: number; // minutes
    requirePasswordChange: boolean;
    allowMultipleSessions: boolean;
    notifyOnNewLogin: boolean;
  };
  
  /** Compliance and regulatory */
  dgdaVerification: {
    verified: boolean;
    verificationDate?: Date;
    verifiedBy?: string;
    dgdaOfficerId?: string;
    verificationDocument?: string;
  };
  
  /** Access history for audit */
  accessHistory: {
    timestamp: Date;
    action: string;
    resource: string;
    ipAddress: string;
    userAgent: string;
    result: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
  }[];
}

export interface UserPreferences {
  /** System preferences */
  language: 'en' | 'bn';
  timezone: string;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
  
  /** Notification preferences */
  notifications: {
    email: {
      enabled: boolean;
      dailyDigest: boolean;
      immediateAlerts: boolean;
      complianceReminders: boolean;
      salesUpdates: boolean;
    };
    sms: {
      enabled: boolean;
      criticalAlertsOnly: boolean;
      complianceDeadlines: boolean;
    };
    inApp: {
      enabled: boolean;
      soundEnabled: boolean;
      desktopNotifications: boolean;
    };
  };
  
  /** Dashboard preferences */
  dashboard: {
    defaultView: 'SALES' | 'COMPLIANCE' | 'CUSTOMERS' | 'ANALYTICS';
    widgetLayout: Record<string, any>;
    refreshInterval: number; // seconds
  };
  
  /** Privacy settings */
  privacy: {
    shareProfileInfo: boolean;
    allowAnalytics: boolean;
    showOnlineStatus: boolean;
  };
}

export interface PharmaceuticalUser extends AuditableEntity {
  /** Unique user identifier */
  id: string;
  
  /** Basic information */
  username: string;
  email: string;
  /** Encrypted password hash */
  passwordHash: string;
  /** Password salt */
  passwordSalt: string;
  
  /** Personal information */
  firstName: string;
  lastName: string;
  middleName?: string;
  displayName?: string;
  
  /** Contact information */
  phone: string;
  mobile?: string;
  alternateEmail?: string;
  
  /** Company and role information */
  companyId: string;
  roles: UserRole[];
  primaryRole: UserRole;
  permissions: UserPermissions;
  
  /** Professional profile */
  profile: UserProfile;
  
  /** Security and compliance */
  status: UserStatus;
  security: UserSecurityProfile;
  
  /** User preferences */
  preferences: UserPreferences;
  
  /** System metadata */
  isActive: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  
  /** Territory assignments */
  assignedTerritories: string[];
  /** Customer assignments */
  assignedCustomers: string[];
  
  /** Data retention */
  dataRetentionPolicy: string;
  /** Account expiry (for temporary accounts) */
  accountExpiryDate?: Date;
}

export interface CreateUserRequest {
  /** Basic information */
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  
  /** Company and role */
  companyId: string;
  primaryRole: UserRole;
  roles: UserRole[];
  
  /** Professional information */
  jobTitle: string;
  department: DepartmentType;
  managerId?: string;
  
  /** Territory assignments */
  assignedTerritories?: string[];
  
  /** Created by */
  createdBy: string;
  
  /** Send welcome email */
  sendWelcomeEmail?: boolean;
}

export interface UpdateUserRequest {
  /** Updatable fields */
  firstName?: string;
  lastName?: string;
  phone?: string;
  alternateEmail?: string;
  
  /** Role and permissions */
  roles?: UserRole[];
  primaryRole?: UserRole;
  status?: UserStatus;
  
  /** Professional information */
  jobTitle?: string;
  department?: DepartmentType;
  managerId?: string;
  
  /** Territory assignments */
  assignedTerritories?: string[];
  assignedCustomers?: string[];
  
  /** Updated by */
  updatedBy: string;
}

export interface UserQuery {
  /** Filter by company */
  companyId?: string;
  /** Filter by role */
  role?: UserRole;
  /** Filter by status */
  status?: UserStatus;
  /** Filter by department */
  department?: DepartmentType;
  /** Filter by territory */
  territoryId?: string;
  /** Search term */
  searchTerm?: string;
  
  /** Pagination */
  page?: number;
  limit?: number;
  
  /** Sorting */
  sortBy?: 'firstName' | 'lastName' | 'email' | 'createdAt' | 'lastLogin';
  sortOrder?: 'asc' | 'desc';
}

/**
 * User model utility functions
 */
export class UserUtils {
  /**
   * Get full name of user
   */
  static getFullName(user: PharmaceuticalUser): string {
    const parts = [user.firstName, user.middleName, user.lastName].filter(Boolean);
    return parts.join(' ');
  }

  /**
   * Get display name (preferred name or full name)
   */
  static getDisplayName(user: PharmaceuticalUser): string {
    return user.displayName || this.getFullName(user);
  }

  /**
   * Check if user has specific permission
   */
  static hasPermission(user: PharmaceuticalUser, permission: keyof UserPermissions): boolean {
    return user.permissions[permission] as boolean;
  }

  /**
   * Check if user has any of the specified roles
   */
  static hasAnyRole(user: PharmaceuticalUser, roles: UserRole[]): boolean {
    return user.roles.some(role => roles.includes(role));
  }

  /**
   * Check if user can access specific territory
   */
  static canAccessTerritory(user: PharmaceuticalUser, territoryId: string): boolean {
    // If no territory restrictions, user can access all
    if (user.permissions.territoryRestrictions.length === 0) {
      return true;
    }
    return user.permissions.territoryRestrictions.includes(territoryId);
  }

  /**
   * Check if user needs attention (security, compliance, etc.)
   */
  static needsAttention(user: PharmaceuticalUser): {
    needsAttention: boolean;
    reasons: string[];
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    const reasons: string[] = [];
    let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

    // Check account status
    if (user.status === UserStatus.SUSPENDED || user.status === UserStatus.LOCKED) {
      reasons.push(`Account ${user.status.toLowerCase()}`);
      priority = 'CRITICAL';
    }

    // Check DGDA verification
    if (!user.security.dgdaVerification.verified) {
      reasons.push('DGDA verification pending');
      if (priority === 'LOW') priority = 'HIGH';
    }

    // Check password age
    const passwordAge = Date.now() - user.security.lastPasswordChange.getTime();
    const daysOld = Math.floor(passwordAge / (1000 * 60 * 60 * 24));
    if (daysOld > 90) {
      reasons.push('Password needs update');
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check failed login attempts
    if (user.security.failedLoginAttempts >= 3) {
      reasons.push('Multiple failed login attempts');
      if (priority !== 'CRITICAL') priority = 'HIGH';
    }

    // Check expired certifications
    const expiredCerts = user.profile.certifications.filter(cert => 
      cert.expiryDate && cert.expiryDate < new Date()
    );
    if (expiredCerts.length > 0) {
      reasons.push(`${expiredCerts.length} expired certification(s)`);
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    // Check training compliance
    const expiredTraining = user.profile.trainingRecords.filter(training =>
      training.expiryDate && training.expiryDate < new Date()
    );
    if (expiredTraining.length > 0) {
      reasons.push(`${expiredTraining.length} expired training(s)`);
      if (priority === 'LOW') priority = 'MEDIUM';
    }

    return {
      needsAttention: reasons.length > 0,
      reasons,
      priority
    };
  }

  /**
   * Generate default permissions for a role
   */
  static getDefaultPermissions(role: UserRole): Partial<UserPermissions> {
    const basePermissions: Partial<UserPermissions> = {
      territoryRestrictions: [],
      customerTypeRestrictions: [],
      dataAccessLevel: 'RESTRICTED'
    };

    switch (role) {
      case UserRole.COMPANY_ADMIN:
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

      case UserRole.SALES_REPRESENTATIVE:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canCreateCustomers: true,
          canEditCustomers: true,
          canViewSales: true,
          canCreateSales: true,
          canEditSales: true,
          canViewDGDASubmissions: false,
          canGenerateReports: true,
          dataAccessLevel: 'RESTRICTED'
        };

      case UserRole.REGULATORY_OFFICER:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canViewSales: false,
          canViewDGDASubmissions: true,
          canCreateDGDASubmissions: true,
          canViewAuditTrails: true,
          canGenerateReports: true,
          dataAccessLevel: 'RESTRICTED'
        };

      case UserRole.READ_ONLY:
        return {
          ...basePermissions,
          canViewCustomers: true,
          canViewSales: true,
          canViewDGDASubmissions: true,
          canViewAuditTrails: false,
          canGenerateReports: true,
          dataAccessLevel: 'READ_ONLY'
        };

      default:
        return basePermissions;
    }
  }

  /**
   * Validate email format
   */
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate phone number (Bangladesh format)
   */
  static validatePhone(phone: string): boolean {
    // Bangladesh phone format: +880XXXXXXXXX or 01XXXXXXXXX
    const phoneRegex = /^(\+880|880|0)?(1[3-9]\d{8})$/;
    return phoneRegex.test(phone.replace(/\s|-/g, ''));
  }

  /**
   * Check password strength
   */
  static checkPasswordStrength(password: string): {
    strength: 'WEAK' | 'FAIR' | 'GOOD' | 'STRONG';
    score: number;
    feedback: string[];
  } {
    let score = 0;
    const feedback: string[] = [];

    if (password.length >= 8) score += 1;
    else feedback.push('Password should be at least 8 characters long');

    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Include lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Include uppercase letters');

    if (/\d/.test(password)) score += 1;
    else feedback.push('Include numbers');

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
    else feedback.push('Include special characters');

    const strength: 'WEAK' | 'FAIR' | 'GOOD' | 'STRONG' = 
      score <= 2 ? 'WEAK' : score === 3 ? 'FAIR' : score === 4 ? 'GOOD' : 'STRONG';

    return { strength, score, feedback };
  }
}

export default {
  UserRole,
  UserStatus,
  DepartmentType,
  UserUtils
};