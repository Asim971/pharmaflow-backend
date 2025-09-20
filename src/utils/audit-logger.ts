import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

/**
 * DGDA Compliant Audit Logger
 * Provides comprehensive logging for regulatory compliance
 */
export class AuditLogger {
    private logDirectory: string;
    private encryptionKey: string;

    constructor() {
        this.logDirectory = path.join(process.cwd(), '.agent-os', 'compliance', 'audit-logs');
        this.encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'dev-32-character-audit-key';

        // Ensure log directory exists
        if (!fs.existsSync(this.logDirectory)) {
            fs.mkdirSync(this.logDirectory, { recursive: true });
        }
    }

    /**
     * Log an audit event
     */
    async logAuditEvent(event: AuditEvent): Promise<void> {
        try {
            // Create comprehensive audit entry
            const auditEntry: Partial<AuditLogEntry> = {
                timestamp: new Date().toISOString(),
                auditId: crypto.randomUUID(),
                userId: event.userId,
                action: event.action,
                resource: event.resource,
                complianceLevel: event.complianceLevel || 'MEDIUM',
                riskLevel: event.riskLevel || 'LOW',
                riskScore: event.riskScore || 0,
                metadata: event.metadata
            };

            // Conditionally add optional properties
            if (event.regulatoryContext) auditEntry.regulatoryContext = event.regulatoryContext;
            if (event.resourceId) auditEntry.resourceId = event.resourceId;
            if (event.sessionId) auditEntry.sessionId = event.sessionId;
            if (event.ipAddress) auditEntry.ipAddress = event.ipAddress;
            if (event.userAgent) auditEntry.userAgent = event.userAgent;
            if (event.oldValues) auditEntry.oldValues = event.oldValues;
            if (event.newValues) auditEntry.newValues = event.newValues;
            if (event.changedFields) auditEntry.changedFields = event.changedFields;
            if (event.businessTransactionId) auditEntry.businessTransactionId = event.businessTransactionId;
            if (event.workflowInstanceId) auditEntry.workflowInstanceId = event.workflowInstanceId;
            if (event.location) auditEntry.location = event.location;

            // Generate log entry hash for integrity
            auditEntry.entryHash = this.generateEntryHash(auditEntry);

            // Write to daily log file
            await this.writeLogEntry(auditEntry as AuditLogEntry);

        } catch (error) {
            console.error('Failed to write audit log:', error);
            // In production, this should trigger an alert
        }
    }

    /**
     * Log user authentication events
     */
    async logAuthentication(userId: string, action: 'LOGIN' | 'LOGOUT' | 'FAILED_LOGIN', sessionId?: string, ipAddress?: string, userAgent?: string): Promise<void> {
        const event: AuditEvent = {
            userId,
            action: `AUTH_${action}`,
            resource: 'USER_SESSION',
            complianceLevel: 'HIGH',
            regulatoryContext: {
                operationType: 'authentication',
                securityLevel: 'high',
                dgdaRelevance: 'high'
            },
            riskLevel: action === 'FAILED_LOGIN' ? 'MEDIUM' : 'LOW'
        };

        if (sessionId) event.sessionId = sessionId;
        if (ipAddress) event.ipAddress = ipAddress;
        if (userAgent) event.userAgent = userAgent;

        await this.logAuditEvent(event);
    }

    /**
     * Log data access events
     */
    async logDataAccess(userId: string, action: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE', resource: string, resourceId: string, sessionId?: string, ipAddress?: string, oldValues?: any, newValues?: any): Promise<void> {
        const changedFields = this.calculateChangedFields(oldValues, newValues);

        const event: AuditEvent = {
            userId,
            action: `DATA_${action}`,
            resource,
            resourceId,
            oldValues,
            newValues,
            changedFields,
            complianceLevel: 'HIGH',
            regulatoryContext: {
                operationType: 'data_operation',
                tableCategory: this.getTableCategory(resource),
                dgdaRelevance: this.getDgdaRelevance(resource)
            },
            riskLevel: this.calculateRiskLevel(action, resource),
            riskScore: this.calculateRiskScore(action, resource, changedFields)
        };

        if (sessionId) event.sessionId = sessionId;
        if (ipAddress) event.ipAddress = ipAddress;

        await this.logAuditEvent(event);
    }

    /**
     * Log permission/access control events
     */
    async logPermissionCheck(userId: string, action: string, resource: string, allowed: boolean, sessionId?: string, ipAddress?: string): Promise<void> {
        const event: AuditEvent = {
            userId,
            action: allowed ? 'PERMISSION_GRANTED' : 'PERMISSION_DENIED',
            resource,
            complianceLevel: 'HIGH',
            regulatoryContext: {
                operationType: 'access_control',
                securityLevel: 'high',
                dgdaRelevance: 'high'
            },
            riskLevel: allowed ? 'LOW' : 'HIGH',
            riskScore: allowed ? 10 : 80,
            metadata: { requestedAction: action }
        };

        if (sessionId) event.sessionId = sessionId;
        if (ipAddress) event.ipAddress = ipAddress;

        await this.logAuditEvent(event);
    }

    /**
     * Log compliance-related events
     */
    async logComplianceEvent(userId: string, eventType: string, details: any, sessionId?: string, ipAddress?: string): Promise<void> {
        const event: AuditEvent = {
            userId,
            action: `COMPLIANCE_${eventType}`,
            resource: 'COMPLIANCE_SYSTEM',
            complianceLevel: 'CRITICAL',
            regulatoryContext: {
                operationType: 'compliance_operation',
                dgdaRelevance: 'critical'
            },
            riskLevel: 'MEDIUM',
            riskScore: 50,
            metadata: details
        };

        if (sessionId) event.sessionId = sessionId;
        if (ipAddress) event.ipAddress = ipAddress;

        await this.logAuditEvent(event);
    }

    /**
     * Generate cryptographic hash for log entry integrity
     */
    private generateEntryHash(entry: Partial<AuditLogEntry>): string {
        const hashData = [
            entry.auditId,
            entry.timestamp,
            entry.userId,
            entry.action,
            entry.resource,
            entry.resourceId,
            JSON.stringify(entry.oldValues || {}),
            JSON.stringify(entry.newValues || {})
        ].join('|');

        return crypto.createHash('sha256').update(hashData).digest('hex');
    }

    /**
     * Write log entry to file (with optional encryption)
     */
    private async writeLogEntry(entry: AuditLogEntry): Promise<void> {
        const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const logFile = path.join(this.logDirectory, `audit-${date}.log`);

        // Encrypt the log entry for compliance
        const logLine = this.encryptLogEntry(JSON.stringify(entry)) + '\n';

        // Append to log file
        await fs.promises.appendFile(logFile, logLine, 'utf8');
    }

    /**
     * Encrypt log entry for compliance (basic encryption)
     */
    private encryptLogEntry(data: string): string {
        try {
            const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
            let encrypted = cipher.update(data, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            return encrypted;
        } catch (error) {
            // Fallback to plain text if encryption fails
            console.warn('Audit log encryption failed, using plain text');
            return data;
        }
    }

    /**
     * Calculate changed fields between old and new values
     */
    private calculateChangedFields(oldValues?: any, newValues?: any): string[] {
        if (!oldValues || !newValues) return [];

        const changes: string[] = [];
        const allKeys = new Set([...Object.keys(oldValues), ...Object.keys(newValues)]);

        for (const key of allKeys) {
            if (JSON.stringify(oldValues[key]) !== JSON.stringify(newValues[key])) {
                changes.push(key);
            }
        }

        return changes;
    }

    /**
     * Get table category for regulatory context
     */
    private getTableCategory(resource: string): string {
        if (resource.includes('customer') || resource.includes('user')) return 'business_operations';
        if (resource.includes('compliance') || resource.includes('dgda')) return 'regulatory_operations';
        if (resource.includes('pharma') || resource.includes('drug')) return 'pharmaceutical_data';
        return 'system_operations';
    }

    /**
     * Get DGDA relevance level
     */
    private getDgdaRelevance(resource: string): string {
        if (resource.includes('dgda') || resource.includes('compliance')) return 'high';
        if (resource.includes('customer') || resource.includes('pharma')) return 'medium';
        return 'low';
    }

    /**
     * Calculate risk level based on action and resource
     */
    private calculateRiskLevel(action: string, resource: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
        if (action.includes('DELETE') && resource.includes('compliance')) return 'CRITICAL';
        if (action.includes('DELETE') || action.includes('UPDATE')) return 'HIGH';
        if (resource.includes('user') || resource.includes('auth')) return 'MEDIUM';
        return 'LOW';
    }

    /**
     * Calculate risk score (0-100)
     */
    private calculateRiskScore(action: string, resource: string, changedFields: string[]): number {
        let score = 0;

        // Action risk
        if (action.includes('DELETE')) score += 40;
        else if (action.includes('UPDATE')) score += 20;
        else if (action.includes('CREATE')) score += 10;

        // Resource risk
        if (resource.includes('compliance') || resource.includes('dgda')) score += 30;
        else if (resource.includes('customer') || resource.includes('pharma')) score += 20;
        else if (resource.includes('user')) score += 15;

        // Field sensitivity
        const sensitiveFields = ['password', 'ssn', 'medical', 'financial', 'personal'];
        const sensitiveChanges = changedFields.filter(field =>
            sensitiveFields.some(sensitive => field.toLowerCase().includes(sensitive))
        );
        score += sensitiveChanges.length * 10;

        return Math.min(score, 100);
    }
}

/**
 * Audit event interface
 */
export interface AuditEvent {
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    sessionId?: string;
    ipAddress?: string;
    userAgent?: string;
    complianceLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    regulatoryContext?: {
        operationType?: string;
        tableCategory?: string;
        dgdaRelevance?: string;
        securityLevel?: string;
    };
    oldValues?: any;
    newValues?: any;
    changedFields?: string[];
    riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    riskScore?: number;
    businessTransactionId?: string;
    workflowInstanceId?: string;
    location?: any;
    metadata?: any;
}

/**
 * Complete audit log entry interface
 */
export interface AuditLogEntry {
    timestamp: string;
    auditId: string;
    userId: string;
    action: string;
    resource: string;
    resourceId?: string;
    sessionId?: string;
    ipAddress?: string;
    userAgent?: string;
    complianceLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    regulatoryContext?: {
        operationType?: string;
        tableCategory?: string;
        dgdaRelevance?: string;
        securityLevel?: string;
    };
    oldValues?: any;
    newValues?: any;
    changedFields?: string[];
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    riskScore: number;
    businessTransactionId?: string;
    workflowInstanceId?: string;
    location?: any;
    metadata?: any;
    entryHash: string;
}

// Export singleton instance
export const auditLogger = new AuditLogger();