/**
 * T003 Authentication Agent - Session Management
 * Pharmaceutical CRM Session Management with DGDA Compliance
 * 
 * Features:
 * - Secure session creation and management
 * - Concurrent session limiting for regulatory compliance
 * - Session timeout and renewal policies
 * - Device fingerprinting and tracking
 * - DGDA compliance audit logging
 * - IP address validation and geolocation
 */

import crypto from 'crypto';
import { AuditTrailService } from '../services/audit/audit-trail.service';
import { PharmaceuticalUser, PharmaceuticalRole } from './jwt';

export interface SessionData {
  sessionId: string;
  userId: string;
  deviceId: string;
  deviceFingerprint: string;
  ipAddress: string;
  userAgent: string;
  location?: GeoLocation | undefined;
  
  // Session State
  isActive: boolean;
  createdAt: Date;
  lastAccessedAt: Date;
  expiresAt: Date;
  
  // Security Context
  isSecure: boolean;
  mfaVerified: boolean;
  dgdaAuthorized: boolean;
  
  // Session Metadata
  sessionType: SessionType;
  accessLevel: string;
  permissions: string[];
  
  // Audit Information
  loginMethod: string;
  browserInfo: BrowserInfo;
  securityFlags: SecurityFlag[];
}

export interface GeoLocation {
  country: string;
  region: string;
  city: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
}

export interface BrowserInfo {
  name: string;
  version: string;
  platform: string;
  isMobile: boolean;
  language: string;
}

export enum SessionType {
  WEB = 'web',
  MOBILE = 'mobile',
  API = 'api',
  ADMIN = 'admin'
}

export enum SecurityFlag {
  SUSPICIOUS_IP = 'suspicious_ip',
  NEW_DEVICE = 'new_device',
  CONCURRENT_LOGIN = 'concurrent_login',
  UNUSUAL_LOCATION = 'unusual_location',
  REGULATORY_ACCESS = 'regulatory_access'
}

export interface SessionConfig {
  maxConcurrentSessions: number;
  sessionTimeoutMinutes: number;
  extendedTimeoutMinutes: number;
  allowedIpRanges?: string[];
  requireMFAForExtension: boolean;
  enableGeolocationTracking: boolean;
}

export interface SessionValidationResult {
  isValid: boolean;
  session?: SessionData;
  reason?: string;
  securityFlags?: SecurityFlag[];
  requiresReauth?: boolean;
}

export class PharmaceuticalSessionService {
  private readonly auditService: AuditTrailService;
  private readonly sessions: Map<string, SessionData> = new Map();
  private readonly userSessions: Map<string, Set<string>> = new Map();
  private readonly deviceSessions: Map<string, string[]> = new Map();

  constructor(auditService: AuditTrailService) {
    this.auditService = auditService;
    
    // Start session cleanup interval
    setInterval(() => this.cleanupExpiredSessions(), 60000); // Every minute
  }

  /**
   * Create new session for authenticated user
   */
  async createSession(
    user: PharmaceuticalUser,
    deviceInfo: {
      deviceId: string;
      fingerprint: string;
      ipAddress: string;
      userAgent: string;
    },
    sessionType: SessionType = SessionType.WEB
  ): Promise<SessionData> {
    const sessionId = this.generateSecureSessionId();
    const config = this.getSessionConfig(user);
    
    // Check concurrent session limits
    await this.enforceConcurrentSessionLimits(user, config);
    
    // Detect security flags
    const securityFlags = await this.detectSecurityFlags(user, deviceInfo);
    
    // Get geolocation if enabled
    const location = config.enableGeolocationTracking ? 
      await this.getGeolocation(deviceInfo.ipAddress) : undefined;
    
    // Parse browser information
    const browserInfo = this.parseBrowserInfo(deviceInfo.userAgent);
    
    const session: SessionData = {
      sessionId,
      userId: user.id,
      deviceId: deviceInfo.deviceId,
      deviceFingerprint: deviceInfo.fingerprint,
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent,
      location,
      
      isActive: true,
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      expiresAt: new Date(Date.now() + config.sessionTimeoutMinutes * 60 * 1000),
      
      isSecure: this.isSecureConnection(deviceInfo.ipAddress),
      mfaVerified: false, // Will be set after MFA validation
      dgdaAuthorized: this.isDGDAAuthorized(user),
      
      sessionType,
      accessLevel: user.accessLevel,
      permissions: user.permissions.map(p => p.toString()),
      
      loginMethod: 'password', // Will be updated based on auth method
      browserInfo,
      securityFlags
    };

    // Store session
    this.sessions.set(sessionId, session);
    
    // Track user sessions
    if (!this.userSessions.has(user.id)) {
      this.userSessions.set(user.id, new Set());
    }
    this.userSessions.get(user.id)!.add(sessionId);
    
    // Track device sessions
    if (!this.deviceSessions.has(deviceInfo.deviceId)) {
      this.deviceSessions.set(deviceInfo.deviceId, []);
    }
    this.deviceSessions.get(deviceInfo.deviceId)!.push(sessionId);

    // Log session creation
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'SESSION_CREATED',
      resource: 'session',
      resourceId: sessionId,
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent,
      newValues: {
        sessionId,
        sessionType,
        deviceId: deviceInfo.deviceId,
        location: location?.city,
        securityFlags,
        expiresAt: session.expiresAt,
        dgdaAuthorized: session.dgdaAuthorized,
        complianceCategory: 'DCR-005'
      }
    });

    return session;
  }

  /**
   * Validate session and update last access
   */
  async validateSession(sessionId: string): Promise<SessionValidationResult> {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return {
        isValid: false,
        reason: 'Session not found'
      };
    }

    // Check if session is active
    if (!session.isActive) {
      return {
        isValid: false,
        reason: 'Session is inactive',
        requiresReauth: true
      };
    }

    // Check if session has expired
    if (new Date() > session.expiresAt) {
      await this.terminateSession(sessionId, 'Session expired');
      return {
        isValid: false,
        reason: 'Session expired',
        requiresReauth: true
      };
    }

    // Update last accessed time
    session.lastAccessedAt = new Date();
    this.sessions.set(sessionId, session);

    return {
      isValid: true,
      session,
      securityFlags: session.securityFlags
    };
  }

  /**
   * Extend session timeout
   */
  async extendSession(
    sessionId: string, 
    user: PharmaceuticalUser,
    mfaVerified: boolean = false
  ): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (!session || !session.isActive) {
      return false;
    }

    const config = this.getSessionConfig(user);
    
    // Check if MFA is required for extension
    if (config.requireMFAForExtension && !mfaVerified) {
      return false;
    }

    const extensionMinutes = mfaVerified ? 
      config.extendedTimeoutMinutes : 
      config.sessionTimeoutMinutes;

    session.expiresAt = new Date(Date.now() + extensionMinutes * 60 * 1000);
    session.lastAccessedAt = new Date();
    
    this.sessions.set(sessionId, session);

    // Log session extension
    await this.auditService.logAuditEvent({
      userId: user.id,
      action: 'SESSION_EXTENDED',
      resource: 'session',
      resourceId: sessionId,
      ipAddress: '0.0.0.0', // Would get from request context
      userAgent: 'PharmaCRM-Session-Service',
      newValues: {
        newExpiresAt: session.expiresAt,
        extensionMinutes,
        mfaVerified,
        dgdaAuthorized: session.dgdaAuthorized,
        complianceCategory: 'DCR-005'
      }
    });

    return true;
  }

  /**
   * Terminate specific session
   */
  async terminateSession(sessionId: string, reason: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Mark session as inactive
    session.isActive = false;
    this.sessions.set(sessionId, session);

    // Remove from user sessions
    const userSessionSet = this.userSessions.get(session.userId);
    if (userSessionSet) {
      userSessionSet.delete(sessionId);
    }

    // Remove from device sessions
    const deviceSessionList = this.deviceSessions.get(session.deviceId);
    if (deviceSessionList) {
      const index = deviceSessionList.indexOf(sessionId);
      if (index > -1) {
        deviceSessionList.splice(index, 1);
      }
    }

    // Log session termination
    await this.auditService.logAuditEvent({
      userId: session.userId,
      action: 'SESSION_TERMINATED',
      resource: 'session',
      resourceId: sessionId,
      ipAddress: '0.0.0.0', // Would get from request context
      userAgent: 'PharmaCRM-Session-Service',
      newValues: {
        reason,
        terminatedAt: new Date(),
        sessionDuration: Date.now() - session.createdAt.getTime(),
        dgdaAuthorized: session.dgdaAuthorized,
        complianceCategory: 'DCR-005'
      }
    });

    // Remove session after logging
    setTimeout(() => this.sessions.delete(sessionId), 1000);
  }

  /**
   * Terminate all sessions for user
   */
  async terminateAllUserSessions(userId: string, reason: string): Promise<void> {
    const userSessionSet = this.userSessions.get(userId);
    if (!userSessionSet) return;

    const sessionIds = Array.from(userSessionSet);
    
    for (const sessionId of sessionIds) {
      await this.terminateSession(sessionId, reason);
    }

    this.userSessions.delete(userId);
  }

  /**
   * Get active sessions for user
   */
  getUserSessions(userId: string): SessionData[] {
    const userSessionSet = this.userSessions.get(userId);
    if (!userSessionSet) return [];

    return Array.from(userSessionSet)
      .map(sessionId => this.sessions.get(sessionId))
      .filter(session => session && session.isActive) as SessionData[];
  }

  /**
   * Update session MFA status
   */
  updateSessionMFA(sessionId: string, mfaVerified: boolean): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.mfaVerified = mfaVerified;
      this.sessions.set(sessionId, session);
    }
  }

  /**
   * Generate secure session ID
   */
  private generateSecureSessionId(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Get session configuration based on user role
   */
  private getSessionConfig(user: PharmaceuticalUser): SessionConfig {
    const regulatoryRoles = [
      PharmaceuticalRole.REGULATORY_OFFICER,
      PharmaceuticalRole.COMPLIANCE_MANAGER,
      PharmaceuticalRole.DGDA_LIAISON
    ];

    const userRoles = [user.primaryRole, ...user.additionalRoles];
    const isRegulatory = userRoles.some(role => regulatoryRoles.includes(role));

    return {
      maxConcurrentSessions: isRegulatory ? 2 : 5,
      sessionTimeoutMinutes: isRegulatory ? 30 : 60,
      extendedTimeoutMinutes: isRegulatory ? 120 : 240,
      requireMFAForExtension: isRegulatory,
      enableGeolocationTracking: true
    };
  }

  /**
   * Enforce concurrent session limits
   */
  private async enforceConcurrentSessionLimits(
    user: PharmaceuticalUser, 
    config: SessionConfig
  ): Promise<void> {
    const activeSessions = this.getUserSessions(user.id);
    
    if (activeSessions.length >= config.maxConcurrentSessions) {
      // Terminate oldest session
      const oldestSession = activeSessions
        .sort((a, b) => a.lastAccessedAt.getTime() - b.lastAccessedAt.getTime())[0];
      
      if (oldestSession) {
        await this.terminateSession(
          oldestSession.sessionId, 
          'Concurrent session limit exceeded'
        );
      }
    }
  }

  /**
   * Detect security flags
   */
  private async detectSecurityFlags(
    user: PharmaceuticalUser,
    deviceInfo: { deviceId: string; ipAddress: string }
  ): Promise<SecurityFlag[]> {
    const flags: SecurityFlag[] = [];

    // Check for new device
    if (!this.deviceSessions.has(deviceInfo.deviceId)) {
      flags.push(SecurityFlag.NEW_DEVICE);
    }

    // Check for concurrent logins
    const activeSessions = this.getUserSessions(user.id);
    if (activeSessions.length > 0) {
      flags.push(SecurityFlag.CONCURRENT_LOGIN);
    }

    // Check for DGDA regulatory access
    if (this.isDGDAAuthorized(user)) {
      flags.push(SecurityFlag.REGULATORY_ACCESS);
    }

    return flags;
  }

  /**
   * Check if user is authorized for DGDA operations
   */
  private isDGDAAuthorized(user: PharmaceuticalUser): boolean {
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
   * Check if connection is secure
   */
  private isSecureConnection(ipAddress: string): boolean {
    // Implementation would check if request came over HTTPS
    // and validate IP against security policies
    return !ipAddress.startsWith('192.168.'); // Mock implementation
  }

  /**
   * Get geolocation from IP address
   */
  private async getGeolocation(ipAddress: string): Promise<GeoLocation | undefined> {
    // Implementation would use IP geolocation service
    // For now, return mock data for demonstration
    if (ipAddress.startsWith('192.168.')) {
      return {
        country: 'Bangladesh',
        region: 'Dhaka',
        city: 'Dhaka',
        timezone: 'Asia/Dhaka'
      };
    }
    return undefined;
  }

  /**
   * Parse browser information from user agent
   */
  private parseBrowserInfo(userAgent: string): BrowserInfo {
    // Simple user agent parsing - in production, use a library like ua-parser-js
    const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent);
    const isChrome = userAgent.includes('Chrome');
    const isFirefox = userAgent.includes('Firefox');
    
    let name = 'Unknown';
    if (isChrome) name = 'Chrome';
    else if (isFirefox) name = 'Firefox';

    return {
      name,
      version: '1.0', // Would be parsed from user agent
      platform: isMobile ? 'Mobile' : 'Desktop',
      isMobile,
      language: 'en-US' // Would be detected from Accept-Language header
    };
  }

  /**
   * Clean up expired sessions
   */
  private async cleanupExpiredSessions(): Promise<void> {
    const now = new Date();
    const expiredSessions: string[] = [];

    for (const [sessionId, session] of this.sessions) {
      if (now > session.expiresAt) {
        expiredSessions.push(sessionId);
      }
    }

    for (const sessionId of expiredSessions) {
      await this.terminateSession(sessionId, 'Session expired during cleanup');
    }
  }
}

export default PharmaceuticalSessionService;