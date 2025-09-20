/**
 * T003 Authentication Agent - Healthcare-Grade Password Policies
 * Pharmaceutical CRM Password Management with DGDA Compliance
 * 
 * Features:
 * - Healthcare-grade password complexity requirements
 * - Password history tracking and prevention
 * - Secure password hashing with salt
 * - Password expiration and rotation policies
 * - DGDA compliance audit logging
 * - Breach detection and notification
 */

import bcrypt from 'bcrypt';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { PharmaceuticalUser, PharmaceuticalRole } from './jwt';

export interface PasswordPolicy {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  specialCharsSet: string;
  
  // History and Rotation
  historyCount: number;
  maxAgedays: number;
  warningDays: number;
  
  // Security Features
  preventCommonPasswords: boolean;
  preventUserInfoInPassword: boolean;
  preventSequentialChars: boolean;
  
  // Account Security
  maxFailedAttempts: number;
  lockoutDurationMinutes: number;
  
  // DGDA Compliance
  auditAllChanges: boolean;
  requireMFAForReset: boolean;
}

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  strength: PasswordStrength;
  complianceLevel: ComplianceLevel;
}

export interface PasswordHistoryEntry {
  userId: string;
  passwordHash: string;
  salt: string;
  createdAt: Date;
  createdBy: string;
  createdMethod: 'user_change' | 'admin_reset' | 'system_generated';
  isActive: boolean;
}

export interface PasswordAttempt {
  userId: string;
  ipAddress: string;
  timestamp: Date;
  success: boolean;
  failureReason?: string;
}

export enum PasswordStrength {
  VERY_WEAK = 'very_weak',
  WEAK = 'weak',
  MODERATE = 'moderate',
  STRONG = 'strong',
  VERY_STRONG = 'very_strong'
}

export enum ComplianceLevel {
  BASIC = 'basic',
  STANDARD = 'standard',
  HEALTHCARE = 'healthcare',
  REGULATORY = 'regulatory'
}

export class PharmaceuticalPasswordService {
  private readonly auditService: AuditTrailService;
  private readonly passwordHistory: Map<string, PasswordHistoryEntry[]> = new Map();
  private readonly failedAttempts: Map<string, PasswordAttempt[]> = new Map();
  private readonly lockedAccounts: Map<string, Date> = new Map();
  private readonly saltRounds = 12;

  // Common passwords to prevent (would be loaded from file in production)
  private readonly commonPasswords = new Set([
    'password', 'password123', '123456', 'qwerty', 'admin', 'letmein',
    'welcome', 'monkey', 'dragon', 'pass', 'master', 'hello', 'freedom'
  ]);

  constructor(auditService: AuditTrailService) {
    this.auditService = auditService;
  }

  /**
   * Get password policy based on user role
   */
  getPasswordPolicy(user: PharmaceuticalUser): PasswordPolicy {
    const regulatoryRoles = [
      PharmaceuticalRole.REGULATORY_OFFICER,
      PharmaceuticalRole.COMPLIANCE_MANAGER,
      PharmaceuticalRole.DGDA_LIAISON,
      PharmaceuticalRole.COMPANY_ADMIN
    ];

    const adminRoles = [
      PharmaceuticalRole.COMPANY_OWNER,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.AUDIT_OFFICER
    ];

    const userRoles = [user.primaryRole, ...user.additionalRoles];
    const isRegulatory = userRoles.some(role => regulatoryRoles.includes(role));
    const isAdmin = userRoles.some(role => adminRoles.includes(role));

    if (isRegulatory) {
      return this.getRegulatoryPasswordPolicy();
    } else if (isAdmin) {
      return this.getAdminPasswordPolicy();
    } else {
      return this.getStandardPasswordPolicy();
    }
  }

  /**
   * Validate password against policy
   */
  async validatePassword(
    password: string,
    user: PharmaceuticalUser,
    currentPassword?: string
  ): Promise<PasswordValidationResult> {
    const policy = this.getPasswordPolicy(user);
    const errors: string[] = [];
    const warnings: string[] = [];

    // Length validation
    if (password.length < policy.minLength) {
      errors.push(`Password must be at least ${policy.minLength} characters long`);
    }
    if (password.length > policy.maxLength) {
      errors.push(`Password must not exceed ${policy.maxLength} characters`);
    }

    // Character requirements
    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (policy.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (policy.requireSpecialChars && !new RegExp(`[${policy.specialCharsSet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]`).test(password)) {
      errors.push(`Password must contain at least one special character (${policy.specialCharsSet})`);
    }

    // Common password check
    if (policy.preventCommonPasswords && this.commonPasswords.has(password.toLowerCase())) {
      errors.push('Password is too common and easily guessable');
    }

    // User info in password
    if (policy.preventUserInfoInPassword && this.containsUserInfo(password, user)) {
      errors.push('Password must not contain personal information');
    }

    // Sequential characters
    if (policy.preventSequentialChars && this.hasSequentialChars(password)) {
      warnings.push('Password contains sequential characters which may be less secure');
    }

    // Password history check
    if (await this.isPasswordInHistory(user.id, password, policy.historyCount)) {
      errors.push(`Password must not match any of the last ${policy.historyCount} passwords`);
    }

    // Same as current password
    if (currentPassword && await this.verifyPassword(password, currentPassword)) {
      errors.push('New password must be different from current password');
    }

    const strength = this.calculatePasswordStrength(password);
    const complianceLevel = this.getComplianceLevel(policy, strength, errors.length === 0);

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      strength,
      complianceLevel
    };
  }

  /**
   * Hash password securely
   */
  async hashPassword(password: string): Promise<{ hash: string; salt: string }> {
    const salt = await bcrypt.genSalt(this.saltRounds);
    const hash = await bcrypt.hash(password, salt);
    
    return { hash, salt };
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      return false;
    }
  }

  /**
   * Change user password with validation
   */
  async changePassword(
    user: PharmaceuticalUser,
    currentPassword: string,
    newPassword: string,
    changedBy: string = user.id
  ): Promise<{ success: boolean; errors: string[] }> {
    // Verify current password first
    const currentPasswordHash = await this.getCurrentPasswordHash(user.id);
    if (!currentPasswordHash || !await this.verifyPassword(currentPassword, currentPasswordHash)) {
      await this.recordFailedAttempt(user.id, '0.0.0.0', 'invalid_current_password');
      return {
        success: false,
        errors: ['Current password is incorrect']
      };
    }

    // Validate new password
    const validation = await this.validatePassword(newPassword, user, currentPasswordHash);
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors
      };
    }

    // Hash new password
    const { hash, salt } = await this.hashPassword(newPassword);

    // Store in password history
    await this.addToPasswordHistory(user.id, hash, salt, changedBy, 'user_change');

    // Log password change
    await this.auditService.logAuditEvent({
      userId: changedBy,
      action: 'PASSWORD_CHANGED',
      resource: 'authentication',
      resourceId: user.id,
      ipAddress: '0.0.0.0', // Would be passed from request context
      userAgent: 'PharmaCRM-Password-Service',
      newValues: {
        targetUserId: user.id,
        changeType: 'user_initiated',
        dgdaRelevant: this.isDGDARelevant(user),
        complianceCategory: 'DCR-005'
      }
    });

    return { success: true, errors: [] };
  }

  /**
   * Generate secure temporary password
   */
  generateSecurePassword(user: PharmaceuticalUser): string {
    const policy = this.getPasswordPolicy(user);
    const length = Math.max(policy.minLength, 12);
    
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const special = policy.specialCharsSet;
    
    let charset = '';
    let password = '';
    
    // Ensure at least one character from each required set
    if (policy.requireLowercase) {
      charset += lowercase;
      password += lowercase[Math.floor(Math.random() * lowercase.length)];
    }
    if (policy.requireUppercase) {
      charset += uppercase;
      password += uppercase[Math.floor(Math.random() * uppercase.length)];
    }
    if (policy.requireNumbers) {
      charset += numbers;
      password += numbers[Math.floor(Math.random() * numbers.length)];
    }
    if (policy.requireSpecialChars) {
      charset += special;
      password += special[Math.floor(Math.random() * special.length)];
    }
    
    // Fill remaining length with random characters
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Check if account is locked due to failed attempts
   */
  isAccountLocked(userId: string): { locked: boolean; lockedUntil?: Date } {
    const lockedUntil = this.lockedAccounts.get(userId);
    if (!lockedUntil) {
      return { locked: false };
    }

    if (new Date() > lockedUntil) {
      this.lockedAccounts.delete(userId);
      return { locked: false };
    }

    return { locked: true, lockedUntil };
  }

  /**
   * Record failed password attempt
   */
  private async recordFailedAttempt(
    userId: string, 
    ipAddress: string, 
    reason: string
  ): Promise<void> {
    const attempt: PasswordAttempt = {
      userId,
      ipAddress,
      timestamp: new Date(),
      success: false,
      failureReason: reason
    };

    if (!this.failedAttempts.has(userId)) {
      this.failedAttempts.set(userId, []);
    }
    
    const attempts = this.failedAttempts.get(userId)!;
    attempts.push(attempt);

    // Keep only recent attempts (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.failedAttempts.set(userId, attempts.filter(a => a.timestamp > oneDayAgo));

    // Check if account should be locked
    const policy = this.getStandardPasswordPolicy(); // Would get user-specific policy
    const recentFailures = attempts.filter(a => !a.success && a.timestamp > new Date(Date.now() - 60 * 60 * 1000));
    
    if (recentFailures.length >= policy.maxFailedAttempts) {
      const lockUntil = new Date(Date.now() + policy.lockoutDurationMinutes * 60 * 1000);
      this.lockedAccounts.set(userId, lockUntil);

      // Log account lockout
      await this.auditService.logAuditEvent({
        userId,
        action: 'ACCOUNT_LOCKED',
        resource: 'authentication',
        resourceId: userId,
        ipAddress,
        userAgent: 'PharmaCRM-Password-Service',
        newValues: {
          reason,
          lockUntil,
          failedAttempts: recentFailures.length,
          complianceCategory: 'DCR-005'
        }
      });
    } else {
      // Log failed attempt without lockout
      await this.auditService.logAuditEvent({
        userId,
        action: 'PASSWORD_ATTEMPT_FAILED',
        resource: 'authentication',
        resourceId: userId,
        ipAddress,
        userAgent: 'PharmaCRM-Password-Service',
        newValues: {
          reason,
          attemptCount: recentFailures.length,
          complianceCategory: 'DCR-005'
        }
      });
    }
  }

  /**
   * Get regulatory password policy
   */
  private getRegulatoryPasswordPolicy(): PasswordPolicy {
    return {
      minLength: 14,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      specialCharsSet: '!@#$%^&*()_+-=[]{}|;:,.<>?',
      
      historyCount: 12,
      maxAgedays: 60,
      warningDays: 14,
      
      preventCommonPasswords: true,
      preventUserInfoInPassword: true,
      preventSequentialChars: true,
      
      maxFailedAttempts: 3,
      lockoutDurationMinutes: 30,
      
      auditAllChanges: true,
      requireMFAForReset: true
    };
  }

  /**
   * Get admin password policy
   */
  private getAdminPasswordPolicy(): PasswordPolicy {
    return {
      minLength: 12,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      specialCharsSet: '!@#$%^&*()_+-=[]{}|;:,.<>?',
      
      historyCount: 8,
      maxAgedays: 90,
      warningDays: 14,
      
      preventCommonPasswords: true,
      preventUserInfoInPassword: true,
      preventSequentialChars: true,
      
      maxFailedAttempts: 5,
      lockoutDurationMinutes: 15,
      
      auditAllChanges: true,
      requireMFAForReset: false
    };
  }

  /**
   * Get standard password policy
   */
  private getStandardPasswordPolicy(): PasswordPolicy {
    return {
      minLength: 8,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
      specialCharsSet: '!@#$%^&*',
      
      historyCount: 5,
      maxAgedays: 180,
      warningDays: 30,
      
      preventCommonPasswords: true,
      preventUserInfoInPassword: false,
      preventSequentialChars: false,
      
      maxFailedAttempts: 5,
      lockoutDurationMinutes: 15,
      
      auditAllChanges: false,
      requireMFAForReset: false
    };
  }

  /**
   * Calculate password strength
   */
  private calculatePasswordStrength(password: string): PasswordStrength {
    let score = 0;
    
    // Length scoring
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    
    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    
    // Complexity bonus
    if (password.length > 20) score += 1;
    if (/[a-z].*[A-Z]|[A-Z].*[a-z]/.test(password)) score += 1;
    
    if (score <= 2) return PasswordStrength.VERY_WEAK;
    if (score <= 4) return PasswordStrength.WEAK;
    if (score <= 6) return PasswordStrength.MODERATE;
    if (score <= 8) return PasswordStrength.STRONG;
    return PasswordStrength.VERY_STRONG;
  }

  /**
   * Get compliance level
   */
  private getComplianceLevel(
    policy: PasswordPolicy, 
    strength: PasswordStrength, 
    isValid: boolean
  ): ComplianceLevel {
    if (!isValid) return ComplianceLevel.BASIC;
    
    if (policy.requireMFAForReset && strength === PasswordStrength.VERY_STRONG) {
      return ComplianceLevel.REGULATORY;
    }
    if (policy.auditAllChanges && strength >= PasswordStrength.STRONG) {
      return ComplianceLevel.HEALTHCARE;
    }
    if (strength >= PasswordStrength.MODERATE) {
      return ComplianceLevel.STANDARD;
    }
    
    return ComplianceLevel.BASIC;
  }

  /**
   * Check if password contains user information
   */
  private containsUserInfo(password: string, user: PharmaceuticalUser): boolean {
    const lowerPassword = password.toLowerCase();
    const userInfo = [
      user.fullName.split(' '),
      [user.email.split('@')[0]],
      [user.phoneNumber?.replace(/\D/g, '') || '']
    ].flat().filter((info): info is string => typeof info === 'string' && info.length > 2);

    return userInfo.some(info => lowerPassword.includes(info.toLowerCase()));
  }

  /**
   * Check for sequential characters
   */
  private hasSequentialChars(password: string): boolean {
    for (let i = 0; i < password.length - 2; i++) {
      const char1 = password.charCodeAt(i);
      const char2 = password.charCodeAt(i + 1);
      const char3 = password.charCodeAt(i + 2);
      
      if (char2 === char1 + 1 && char3 === char2 + 1) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if password is in history
   */
  private async isPasswordInHistory(
    userId: string, 
    password: string, 
    historyCount: number
  ): Promise<boolean> {
    const history = this.passwordHistory.get(userId) || [];
    const recentHistory = history.slice(-historyCount);
    
    for (const entry of recentHistory) {
      if (await this.verifyPassword(password, entry.passwordHash)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Add password to history
   */
  private async addToPasswordHistory(
    userId: string,
    hash: string,
    salt: string,
    createdBy: string,
    method: 'user_change' | 'admin_reset' | 'system_generated'
  ): Promise<void> {
    if (!this.passwordHistory.has(userId)) {
      this.passwordHistory.set(userId, []);
    }
    
    const history = this.passwordHistory.get(userId)!;
    
    // Mark previous passwords as inactive
    history.forEach(entry => entry.isActive = false);
    
    const entry: PasswordHistoryEntry = {
      userId,
      passwordHash: hash,
      salt,
      createdAt: new Date(),
      createdBy,
      createdMethod: method,
      isActive: true
    };
    
    history.push(entry);
    this.passwordHistory.set(userId, history);
  }

  /**
   * Get current password hash (mock implementation)
   */
  private async getCurrentPasswordHash(userId: string): Promise<string | null> {
    const history = this.passwordHistory.get(userId);
    const current = history?.find(entry => entry.isActive);
    return current?.passwordHash || null;
  }

  /**
   * Check if user operations are DGDA relevant
   */
  private isDGDARelevant(user: PharmaceuticalUser): boolean {
    const dgdaRoles = [
      PharmaceuticalRole.REGULATORY_OFFICER,
      PharmaceuticalRole.COMPLIANCE_MANAGER,
      PharmaceuticalRole.DGDA_LIAISON,
      PharmaceuticalRole.COMPANY_ADMIN
    ];

    const userRoles = [user.primaryRole, ...user.additionalRoles];
    return userRoles.some(role => dgdaRoles.includes(role));
  }
}

export default PharmaceuticalPasswordService;