import winston from 'winston';
import CryptoJS from 'crypto-js';
import { Pool } from 'pg';

export interface AuditEvent {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  metadata?: Record<string, any>;
}

export class AuditTrailService {
  private logger: winston.Logger;
  private dbPool: Pool;
  private encryptionKey: string;

  constructor(dbPool: Pool, encryptionKey: string) {
    this.dbPool = dbPool;
    this.encryptionKey = encryptionKey;

    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
      defaultMeta: { service: 'pharmaflow-audit' },
      transports: [
        new winston.transports.File({ filename: 'logs/audit.log' }),
        new winston.transports.Console()
      ]
    });
  }

  async logAuditEvent(event: Omit<AuditEvent, 'id' | 'timestamp'>): Promise<void> {
    const auditEvent: AuditEvent = {
      ...event,
      id: this.generateAuditId(),
      timestamp: new Date()
    };

    // Encrypt sensitive data
    const encryptedEvent = this.encryptAuditData(auditEvent);

    // Log to file
    this.logger.info('Audit Event', encryptedEvent);

    // Store in database
    await this.storeAuditEvent(auditEvent);
  }

  private generateAuditId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private encryptAuditData(event: AuditEvent): AuditEvent {
    const sensitiveFields = ['oldValues', 'newValues', 'metadata'];

    const encrypted = { ...event };
    sensitiveFields.forEach(field => {
      if ((encrypted as any)[field]) {
        (encrypted as any)[field] = CryptoJS.AES.encrypt(
          JSON.stringify((encrypted as any)[field]),
          this.encryptionKey
        ).toString();
      }
    });

    return encrypted;
  }

  private async storeAuditEvent(event: AuditEvent): Promise<void> {
    const query = `
      INSERT INTO audit_trail (
        id, user_id, action, resource, resource_id,
        timestamp, ip_address, user_agent,
        old_values, new_values, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;

    const values = [
      event.id,
      event.userId,
      event.action,
      event.resource,
      event.resourceId,
      event.timestamp,
      event.ipAddress,
      event.userAgent,
      event.oldValues ? JSON.stringify(event.oldValues) : null,
      event.newValues ? JSON.stringify(event.newValues) : null,
      event.metadata ? JSON.stringify(event.metadata) : null
    ];

    try {
      await this.dbPool.query(query, values);
    } catch (error) {
      this.logger.error('Failed to store audit event in database', { error, event });
      throw error;
    }
  }

  async getAuditTrail(
    userId?: string,
    resource?: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<AuditEvent[]> {
    let query = `
      SELECT * FROM audit_trail
      WHERE 1=1
    `;
    const values: any[] = [];
    let paramIndex = 1;

    if (userId) {
      query += ` AND user_id = $${paramIndex}`;
      values.push(userId);
      paramIndex++;
    }

    if (resource) {
      query += ` AND resource = $${paramIndex}`;
      values.push(resource);
      paramIndex++;
    }

    query += ` ORDER BY timestamp DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const result = await this.dbPool.query(query, values);
    return result.rows;
  }

  async getComplianceReport(startDate: Date, endDate: Date): Promise<any> {
    const query = `
      SELECT
        action,
        resource,
        COUNT(*) as count,
        COUNT(DISTINCT user_id) as unique_users
      FROM audit_trail
      WHERE timestamp BETWEEN $1 AND $2
      GROUP BY action, resource
      ORDER BY count DESC
    `;

    const result = await this.dbPool.query(query, [startDate, endDate]);
    return {
      period: { startDate, endDate },
      summary: result.rows,
      totalEvents: result.rows.reduce((sum, row) => sum + parseInt(row.count), 0)
    };
  }
}

export default AuditTrailService;