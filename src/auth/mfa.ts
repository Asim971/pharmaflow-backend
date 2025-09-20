/**
 * T003 Authentication Agent - Multi-Factor Authentication
 * Pharmaceutical CRM MFA Implementation with DGDA Compliance
 * 
 * Features:
 * - SMS-based OTP for pharmaceutical users
 * - Email-based verification for regulatory officers
 * - Time-based OTP (TOTP) for high-security roles
 * - Backup codes for emergency acce    await t    await this.auditService.logAuditEvent({
      userId: challenge.userId,
      action: 'MFA_VERIFICATION_SUCCESS',
      resource: 'authentication',
      resourceId: challenge.userId,
      ipAddress: ipAddress || '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        challengeId,
        method: challenge.method,
        dgdaRelevant: challenge.dgdaRelevant,
        complianceCategory: 'DCR-005'.logAuditEvent({
      userId: challenge.userId,
      action: 'MFA_VERIFICATION_FAILED',
      resource: 'authentication',
      resourceId: challenge.userId,
      ipAddress: ipAddress || '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        challengeId,
        method: challenge.method,
        reason: 'invalid_code',
        dgdaRelevant: challenge.dgdaRelevant,
        complianceCategory: 'DCR-005'pliance audit logging
 */

import crypto from 'crypto';
// import speakeasy from 'speakeasy';
// import qrcode from 'qrcode';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { PharmaceuticalUser, PharmaceuticalRole } from './jwt';

// Temporary speakeasy and qrcode implementations for development
const speakeasy = {
  generateSecret: (options: any) => ({ 
    base32: 'MOCK_SECRET_' + crypto.randomBytes(16).toString('hex').toUpperCase(),
    otpauth_url: `otpauth://totp/${options.name}?secret=MOCK_SECRET&issuer=${options.issuer}`
  }),
  totp: {
    verify: (options: any) => options.token === '123456' // Mock validation
  }
};

const qrcode = {
  toDataURL: async (url: string) => `data:image/png;base64,mock_qr_code_for_${url}`
};

export enum MFAMethod {
  SMS = 'sms',
  EMAIL = 'email',
  TOTP = 'totp',
  BACKUP_CODE = 'backup_code'
}

export enum MFARequirement {
  NONE = 'none',
  OPTIONAL = 'optional',
  REQUIRED = 'required',
  REGULATORY_REQUIRED = 'regulatory_required'
}

export interface MFAChallenge {
  challengeId: string;
  userId: string;
  method: MFAMethod;
  destination?: string; // Phone number or email
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  issuedAt: Date;
  dgdaRelevant: boolean;
}

export interface MFASecret {
  userId: string;
  secret: string;
  backupCodes: string[];
  qrCodeUrl?: string;
  createdAt: Date;
  isActive: boolean;
}

export interface MFAValidationResult {
  isValid: boolean;
  method: MFAMethod;
  challengeId?: string;
  remainingAttempts?: number;
  lockedUntil?: Date;
  auditTrailId?: string;
}

export interface SMSConfig {
  apiKey: string;
  apiSecret: string;
  senderId: string;
  baseUrl: string;
}

export interface EmailConfig {
  smtpHost: string;
  smtpPort: number;
  username: string;
  password: string;
  fromAddress: string;
}

export class PharmaceuticalMFAService {
  private readonly auditService: AuditTrailService;
  private readonly smsConfig: SMSConfig;
  private readonly emailConfig: EmailConfig;
  private readonly challenges: Map<string, MFAChallenge> = new Map();
  private readonly secrets: Map<string, MFASecret> = new Map();

  constructor(
    auditService: AuditTrailService,
    smsConfig: SMSConfig,
    emailConfig: EmailConfig
  ) {
    this.auditService = auditService;
    this.smsConfig = smsConfig;
    this.emailConfig = emailConfig;
  }

  /**
   * Determine MFA requirement level for user
   */
  getMFARequirement(user: PharmaceuticalUser): MFARequirement {
    // DGDA regulatory roles always require MFA
    const regulatoryRoles = [
      PharmaceuticalRole.REGULATORY_OFFICER,
      PharmaceuticalRole.COMPLIANCE_MANAGER,
      PharmaceuticalRole.DGDA_LIAISON,
      PharmaceuticalRole.COMPANY_ADMIN
    ];

    const userRoles = [user.primaryRole, ...user.additionalRoles];
    
    if (userRoles.some(role => regulatoryRoles.includes(role))) {
      return MFARequirement.REGULATORY_REQUIRED;
    }

    // Company admins and system roles require MFA
    const adminRoles = [
      PharmaceuticalRole.COMPANY_OWNER,
      PharmaceuticalRole.SYSTEM_ADMIN,
      PharmaceuticalRole.AUDIT_OFFICER
    ];

    if (userRoles.some(role => adminRoles.includes(role))) {
      return MFARequirement.REQUIRED;
    }

    // Sales managers and above get optional MFA
    const managerRoles = [
      PharmaceuticalRole.SALES_DIRECTOR,
      PharmaceuticalRole.SALES_MANAGER,
      PharmaceuticalRole.TERRITORY_MANAGER,
      PharmaceuticalRole.MARKETING_MANAGER
    ];

    if (userRoles.some(role => managerRoles.includes(role))) {
      return MFARequirement.OPTIONAL;
    }

    return MFARequirement.NONE;
  }

  /**
   * Get available MFA methods for user
   */
  getAvailableMethods(user: PharmaceuticalUser): MFAMethod[] {
    const methods: MFAMethod[] = [];
    
    // SMS available for users with phone numbers
    if (user.phoneNumber) {
      methods.push(MFAMethod.SMS);
    }

    // Email always available
    methods.push(MFAMethod.EMAIL);

    // TOTP available for regulatory and admin users
    const requirement = this.getMFARequirement(user);
    if (requirement === MFARequirement.REGULATORY_REQUIRED || 
        requirement === MFARequirement.REQUIRED) {
      methods.push(MFAMethod.TOTP);
    }

    return methods;
  }

  /**
   * Generate MFA challenge for user
   */
  async generateChallenge(
    user: PharmaceuticalUser,
    method: MFAMethod,
    ipAddress: string
  ): Promise<MFAChallenge> {
    const challengeId = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    
    const challenge: MFAChallenge = {
      challengeId,
      userId: user.id,
      method,
      expiresAt,
      attempts: 0,
      maxAttempts: 3,
      issuedAt: new Date(),
      dgdaRelevant: this.isDGDARelevant(user)
    };

    let code: string;

    switch (method) {
      case MFAMethod.SMS:
        code = this.generateNumericCode(6);
        challenge.destination = this.maskPhoneNumber(user.phoneNumber);
        await this.sendSMSCode(user.phoneNumber, code);
        break;

      case MFAMethod.EMAIL:
        code = this.generateNumericCode(6);
        challenge.destination = this.maskEmail(user.email);
        await this.sendEmailCode(user.email, code);
        break;

      case MFAMethod.TOTP:
        // TOTP doesn't require sending a code
        challenge.destination = 'TOTP App';
        break;

      default:
        throw new Error(`Unsupported MFA method: ${method}`);
    }

    // Store challenge (in production, this would be in Redis or database)
    this.challenges.set(challengeId, challenge);

    // Log MFA challenge generation
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'MFA_CHALLENGE_GENERATED',
      resource: 'authentication',
      resourceId: user.id,
      ipAddress: '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        challengeId,
        method,
        destination: challenge.destination,
        ipAddress,
        expiresAt,
        dgdaRelevant: challenge.dgdaRelevant
      }
    });

    return challenge;
  }

  /**
   * Validate MFA code
   */
  async validateCode(
    challengeId: string,
    code: string,
    ipAddress: string
  ): Promise<MFAValidationResult> {
    const challenge = this.challenges.get(challengeId);
    
    if (!challenge) {
      return {
        isValid: false,
        method: MFAMethod.SMS,
        remainingAttempts: 0
      };
    }

    // Check if challenge has expired
    if (new Date() > challenge.expiresAt) {
      this.challenges.delete(challengeId);
      
      await this.auditService.logAuditEvent({
        userId: challenge.userId,
        action: 'MFA_CHALLENGE_EXPIRED',
        resource: 'authentication',
        resourceId: challenge.userId,
        ipAddress: ipAddress || '0.0.0.0',
        userAgent: 'PharmaCRM-MFA-Service',
        newValues: {
          challengeId,
          method: challenge.method,
          expiredAt: new Date()
        }
      });

      return {
        isValid: false,
        method: challenge.method,
        remainingAttempts: 0
      };
    }

    // Check attempt limits
    if (challenge.attempts >= challenge.maxAttempts) {
      return {
        isValid: false,
        method: challenge.method,
        remainingAttempts: 0,
        lockedUntil: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      };
    }

    // Increment attempts
    challenge.attempts++;

    let isValid = false;

    switch (challenge.method) {
      case MFAMethod.SMS:
      case MFAMethod.EMAIL:
        // In production, you'd store the actual code securely
        // For now, we'll simulate validation
        isValid = this.validateStoredCode(challengeId, code);
        break;

      case MFAMethod.TOTP:
        isValid = await this.validateTOTPCode(challenge.userId, code);
        break;

      case MFAMethod.BACKUP_CODE:
        isValid = await this.validateBackupCode(challenge.userId, code);
        break;
    }

    // Log validation attempt
    await this.auditService.logAuditEvent({
      userId: challenge.userId,
      action: isValid ? 'MFA_VALIDATION_SUCCESS' : 'MFA_VALIDATION_FAILED',
      resource: 'authentication',
      resourceId: challenge.userId,
      ipAddress: ipAddress || '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        challengeId,
        method: challenge.method,
        attempts: challenge.attempts,
        maxAttempts: challenge.maxAttempts,
        isValid,
        dgdaRelevant: challenge.dgdaRelevant,
        complianceCategory: 'DCR-005'
      }
    });

    if (isValid) {
      // Remove challenge on successful validation
      this.challenges.delete(challengeId);
    }

    return {
      isValid,
      method: challenge.method,
      challengeId,
      remainingAttempts: Math.max(0, challenge.maxAttempts - challenge.attempts)
    };
  }

  /**
   * Setup TOTP for user
   */
  async setupTOTP(user: PharmaceuticalUser): Promise<MFASecret> {
    const secret = speakeasy.generateSecret({
      name: `PharmaFlow (${user.email})`,
      issuer: 'PharmaFlow Pharmaceutical CRM',
      length: 32
    });

    const backupCodes = this.generateBackupCodes(10);
    
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url!);

    const mfaSecret: MFASecret = {
      userId: user.id,
      secret: secret.base32!,
      backupCodes,
      qrCodeUrl,
      createdAt: new Date(),
      isActive: false // Activated after first successful verification
    };

    // Store secret (in production, this would be encrypted in database)
    this.secrets.set(user.id, mfaSecret);

    // Log TOTP setup
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'MFA_TOTP_SETUP',
      resource: 'authentication',
      resourceId: user.id,
      ipAddress: '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        method: MFAMethod.TOTP,
        backupCodesGenerated: backupCodes.length,
        setupDate: new Date(),
        dgdaRelevant: this.isDGDARelevant(user),
        complianceCategory: 'DCR-005'
      }
    });

    return mfaSecret;
  }

  /**
   * Validate TOTP code
   */
  private async validateTOTPCode(userId: string, code: string): Promise<boolean> {
    const secret = this.secrets.get(userId);
    if (!secret) {
      return false;
    }

    const isValid = speakeasy.totp.verify({
      secret: secret.secret,
      encoding: 'base32',
      token: code,
      window: 2 // Allow 2 time steps (60 seconds) tolerance
    });

    if (isValid && !secret.isActive) {
      // Activate TOTP on first successful verification
      secret.isActive = true;
      this.secrets.set(userId, secret);
    }

    return isValid;
  }

  /**
   * Validate backup code
   */
  private async validateBackupCode(userId: string, code: string): Promise<boolean> {
    const secret = this.secrets.get(userId);
    if (!secret) {
      return false;
    }

    const codeIndex = secret.backupCodes.indexOf(code);
    if (codeIndex === -1) {
      return false;
    }

    // Remove used backup code
    secret.backupCodes.splice(codeIndex, 1);
    this.secrets.set(userId, secret);

    // Log backup code usage
    await this.auditService.logAuditEvent({
      userId: userId,
      action: 'MFA_BACKUP_CODE_USED',
      resource: 'authentication',
      resourceId: userId,
      ipAddress: '0.0.0.0',
      userAgent: 'PharmaCRM-MFA-Service',
      newValues: {
        remainingBackupCodes: secret.backupCodes.length,
        usedAt: new Date(),
        dgdaRelevant: this.isDGDARelevant({ id: userId } as PharmaceuticalUser),
        complianceCategory: 'DCR-005'
      }
    });

    return true;
  }

  /**
   * Generate numeric OTP code
   */
  private generateNumericCode(length: number): string {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(Math.random() * (max - min + 1) + min).toString();
  }

  /**
   * Generate backup codes
   */
  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(`${code.substring(0, 4)}-${code.substring(4, 8)}`);
    }
    return codes;
  }

  /**
   * Send SMS OTP code
   */
  private async sendSMSCode(phoneNumber: string, code: string): Promise<void> {
    // Implementation would integrate with SMS provider (Twilio, AWS SNS, etc.)
    console.log(`SMS via ${this.smsConfig.senderId} to ${phoneNumber}: Your PharmaFlow verification code is ${code}. Valid for 5 minutes.`);
    
    // In production, implement actual SMS sending using this.smsConfig
    // const response = await smsProvider.send({
    //   to: phoneNumber,
    //   from: this.smsConfig.senderId,
    //   body: `Your PharmaFlow verification code is ${code}. Valid for 5 minutes. Do not share this code.`
    // });
  }

  /**
   * Send email OTP code
   */
  private async sendEmailCode(email: string, code: string): Promise<void> {
    // Implementation would integrate with email provider
    console.log(`Email from ${this.emailConfig.fromAddress} to ${email}: Your PharmaFlow verification code is ${code}`);
    
    // In production, implement actual email sending using this.emailConfig
    // const emailContent = this.generateEmailTemplate(code);
    // await emailProvider.send({
    //   to: email,
    //   subject: 'PharmaFlow Verification Code',
    //   html: emailContent,
    //   smtp: this.emailConfig
    // });
  }

  /**
   * Validate stored code (simulated)
   */
  private validateStoredCode(challengeId: string, providedCode: string): boolean {
    // In production, this would validate against securely stored code for the specific challengeId
    // For now, we'll accept any 6-digit code for demonstration
    console.log(`Validating code for challenge: ${challengeId}`);
    return /^\d{6}$/.test(providedCode);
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

  /**
   * Mask phone number for display
   */
  private maskPhoneNumber(phone: string): string {
    if (phone.length < 4) return phone;
    return phone.substring(0, 3) + '*'.repeat(phone.length - 6) + phone.substring(phone.length - 3);
  }

  /**
   * Mask email for display
   */
  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!local || !domain || local.length <= 2) return email;
    return local.substring(0, 2) + '*'.repeat(local.length - 2) + '@' + domain;
  }
}

export default PharmaceuticalMFAService;