import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { exec } from 'child_process';

const execAsync = promisify(exec);

/**
 * DGDA Compliant Data Retention Policy Manager
 * Manages data retention, cleanup, and archival for regulatory compliance
 */
export class DataRetentionManager {
    private auditLogRetentionDays: number;
    private sessionDataRetentionDays: number;
    private tempDataRetentionHours: number;
    private backupRetentionDays: number;
    private logArchivePath: string;

    constructor() {
        // DGDA compliance requirements - audit logs must be retained for 7 years
        this.auditLogRetentionDays = parseInt(process.env.AUDIT_RETENTION_DAYS || '2555'); // 7 years
        this.sessionDataRetentionDays = parseInt(process.env.SESSION_RETENTION_DAYS || '90'); // 90 days
        this.tempDataRetentionHours = parseInt(process.env.TEMP_RETENTION_HOURS || '24'); // 24 hours
        this.backupRetentionDays = parseInt(process.env.BACKUP_RETENTION_DAYS || '365'); // 1 year

        this.logArchivePath = path.join(process.cwd(), '.agent-os', 'compliance', 'archives');

        // Ensure archive directory exists
        if (!fs.existsSync(this.logArchivePath)) {
            fs.mkdirSync(this.logArchivePath, { recursive: true });
        }
    }

    /**
     * Run all retention policies
     */
    async runRetentionPolicies(): Promise<void> {
        console.log('🧹 Running data retention policies...');

        try {
            await Promise.all([
                this.cleanupAuditLogs(),
                this.cleanupSessionData(),
                this.cleanupTempData(),
                this.cleanupOldBackups(),
                this.rotateApplicationLogs()
            ]);

            console.log('✅ All retention policies executed successfully');
        } catch (error) {
            console.error('❌ Error running retention policies:', error);
            throw error;
        }
    }

    /**
     * Clean up old audit logs beyond retention period
     */
    private async cleanupAuditLogs(): Promise<void> {
        const auditLogDir = path.join(process.cwd(), '.agent-os', 'compliance', 'audit-logs');
        const retentionDate = new Date();
        retentionDate.setDate(retentionDate.getDate() - this.auditLogRetentionDays);

        if (!fs.existsSync(auditLogDir)) {
            return;
        }

        const files = fs.readdirSync(auditLogDir);
        let archivedCount = 0;
        let deletedCount = 0;

        for (const file of files) {
            if (!file.endsWith('.audit')) continue;

            const filePath = path.join(auditLogDir, file);
            const stats = fs.statSync(filePath);
            const fileDate = new Date(stats.mtime);

            if (fileDate < retentionDate) {
                // Archive before deleting
                await this.archiveFile(filePath, 'audit-logs');
                fs.unlinkSync(filePath);
                deletedCount++;
            }
        }

        console.log(`📋 Audit logs: ${archivedCount} archived, ${deletedCount} deleted`);
    }

    /**
     * Clean up old session data
     */
    private async cleanupSessionData(): Promise<void> {
        // This would typically clean up database session data
        // For now, we'll implement file-based session cleanup if applicable
        const sessionDir = path.join(process.cwd(), '.agent-os', 'sessions');

        if (!fs.existsSync(sessionDir)) {
            return;
        }

        const retentionDate = new Date();
        retentionDate.setDate(retentionDate.getDate() - this.sessionDataRetentionDays);

        const files = fs.readdirSync(sessionDir);
        let deletedCount = 0;

        for (const file of files) {
            const filePath = path.join(sessionDir, file);
            const stats = fs.statSync(filePath);
            const fileDate = new Date(stats.mtime);

            if (fileDate < retentionDate) {
                fs.unlinkSync(filePath);
                deletedCount++;
            }
        }

        console.log(`📋 Session data: ${deletedCount} files cleaned up`);
    }

    /**
     * Clean up temporary data
     */
    private async cleanupTempData(): Promise<void> {
        const tempDirs = [
            path.join(process.cwd(), 'temp'),
            path.join(process.cwd(), '.agent-os', 'temp'),
            '/tmp/pharmaflow-*'
        ];

        const retentionDate = new Date();
        retentionDate.setHours(retentionDate.getHours() - this.tempDataRetentionHours);

        let totalDeleted = 0;

        for (const tempDir of tempDirs) {
            try {
                if (tempDir.includes('*')) {
                    // Handle glob patterns
                    const { stdout } = await execAsync(`find ${tempDir} -type f -mtime +${this.tempDataRetentionHours / 24} 2>/dev/null || true`);
                    const files = stdout.trim().split('\n').filter(f => f);
                    for (const file of files) {
                        if (fs.existsSync(file)) {
                            fs.unlinkSync(file);
                            totalDeleted++;
                        }
                    }
                } else if (fs.existsSync(tempDir)) {
                    const files = fs.readdirSync(tempDir);
                    for (const file of files) {
                        const filePath = path.join(tempDir, file);
                        const stats = fs.statSync(filePath);
                        const fileDate = new Date(stats.mtime);

                        if (fileDate < retentionDate) {
                            fs.unlinkSync(filePath);
                            totalDeleted++;
                        }
                    }
                }
            } catch (error) {
                // Ignore errors for temp cleanup
            }
        }

        console.log(`📋 Temporary data: ${totalDeleted} files cleaned up`);
    }

    /**
     * Clean up old database backups
     */
    private async cleanupOldBackups(): Promise<void> {
        const backupDirs = [
            path.join(process.cwd(), 'database', 'backups'),
            path.join(process.cwd(), '.agent-os', 'backups')
        ];

        const retentionDate = new Date();
        retentionDate.setDate(retentionDate.getDate() - this.backupRetentionDays);

        let totalDeleted = 0;

        for (const backupDir of backupDirs) {
            if (!fs.existsSync(backupDir)) continue;

            const files = fs.readdirSync(backupDir);
            for (const file of files) {
                if (!file.includes('backup') && !file.includes('.sql') && !file.includes('.dump')) continue;

                const filePath = path.join(backupDir, file);
                const stats = fs.statSync(filePath);
                const fileDate = new Date(stats.mtime);

                if (fileDate < retentionDate) {
                    // Archive before deleting
                    await this.archiveFile(filePath, 'backups');
                    fs.unlinkSync(filePath);
                    totalDeleted++;
                }
            }
        }

        console.log(`📋 Database backups: ${totalDeleted} old backups archived and removed`);
    }

    /**
     * Rotate application logs
     */
    private async rotateApplicationLogs(): Promise<void> {
        const logDirs = [
            path.join(process.cwd(), 'logs'),
            path.join(process.cwd(), '.agent-os', 'logs')
        ];

        const maxLogSize = 50 * 1024 * 1024; // 50MB
        let rotatedCount = 0;

        for (const logDir of logDirs) {
            if (!fs.existsSync(logDir)) continue;

            const files = fs.readdirSync(logDir);
            for (const file of files) {
                if (!file.endsWith('.log')) continue;

                const filePath = path.join(logDir, file);
                const stats = fs.statSync(filePath);

                if (stats.size > maxLogSize) {
                    // Rotate the log file
                    await this.rotateLogFile(filePath);
                    rotatedCount++;
                }
            }
        }

        console.log(`📋 Application logs: ${rotatedCount} logs rotated`);
    }

    /**
     * Archive a file before deletion
     */
    private async archiveFile(filePath: string, category: string): Promise<void> {
        const archiveDir = path.join(this.logArchivePath, category);
        if (!fs.existsSync(archiveDir)) {
            fs.mkdirSync(archiveDir, { recursive: true });
        }

        const fileName = path.basename(filePath);
        const timestamp = new Date().toISOString().split('T')[0];
        const archiveName = `${fileName}.${timestamp}.archived`;
        const archivePath = path.join(archiveDir, archiveName);

        // Compress and archive
        await execAsync(`gzip -c "${filePath}" > "${archivePath}.gz"`);
    }

    /**
     * Rotate a log file
     */
    private async rotateLogFile(filePath: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const rotatedPath = `${filePath}.${timestamp}.rotated`;

        // Copy current log to rotated file
        fs.copyFileSync(filePath, rotatedPath);

        // Compress the rotated file
        await execAsync(`gzip "${rotatedPath}"`);

        // Truncate the original log file
        fs.writeFileSync(filePath, '');
    }

    /**
     * Get retention policy status
     */
    getRetentionStatus(): object {
        return {
            auditLogRetentionDays: this.auditLogRetentionDays,
            sessionDataRetentionDays: this.sessionDataRetentionDays,
            tempDataRetentionHours: this.tempDataRetentionHours,
            backupRetentionDays: this.backupRetentionDays,
            logArchivePath: this.logArchivePath,
            lastRun: new Date().toISOString()
        };
    }

    /**
     * Validate retention policies against DGDA requirements
     */
    validateCompliance(): { compliant: boolean; issues: string[] } {
        const issues: string[] = [];

        if (this.auditLogRetentionDays < 2555) { // 7 years minimum
            issues.push(`Audit log retention (${this.auditLogRetentionDays} days) is below DGDA minimum requirement of 2555 days (7 years)`);
        }

        if (this.sessionDataRetentionDays < 90) {
            issues.push(`Session data retention (${this.sessionDataRetentionDays} days) is below recommended minimum of 90 days`);
        }

        if (this.backupRetentionDays < 365) {
            issues.push(`Backup retention (${this.backupRetentionDays} days) is below recommended minimum of 365 days`);
        }

        return {
            compliant: issues.length === 0,
            issues
        };
    }
}

// Export singleton instance
export const dataRetentionManager = new DataRetentionManager();