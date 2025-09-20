#!/usr/bin/env node

/**
 * Audit Trail Validator
 * Tests the file-based audit logging functionality
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Import the audit logger
const { AuditLogger } = require('./dist/src/utils/audit-logger');

async function testAuditTrail() {
    console.log('🔍 Testing Audit Trail Functionality...\n');

    const logger = new AuditLogger();

    // Test 1: Check if audit directory exists
    const auditDir = path.join(process.cwd(), '.agent-os', 'compliance', 'audit-logs');
    if (!fs.existsSync(auditDir)) {
        console.log('❌ Audit directory does not exist');
        return false;
    }
    console.log('✅ Audit directory exists');

    // Test 2: Generate test audit events
    console.log('\n📝 Generating test audit events...');

    try {
        // Test authentication event
        await logger.logAuthentication('test-user-123', 'LOGIN', 'session-456', '192.168.1.1', 'Mozilla/5.0');

        // Test permission check
        await logger.logPermissionCheck('test-user-123', 'READ_PATIENT_DATA', 'patients', true, 'session-456', '192.168.1.1');

        // Test data access
        await logger.logDataAccess('test-user-123', 'READ', 'patients', 'patient-789', { reason: 'medical_review' }, 'session-456', '192.168.1.1');

        // Test compliance event
        await logger.logComplianceEvent('test-user-123', 'AUDIT_REVIEW', { reviewer: 'admin', findings: 'all_good' }, 'session-456', '192.168.1.1');

        console.log('✅ Test audit events generated successfully');
    } catch (error) {
        console.log('❌ Failed to generate test audit events:', error.message);
        return false;
    }

    // Test 3: Check if audit files were created
    console.log('\n📁 Checking for audit log files...');

    const files = fs.readdirSync(auditDir);
    if (files.length === 0) {
        console.log('❌ No audit log files found');
        return false;
    }

    console.log(`✅ Found ${files.length} audit log file(s)`);

    // Test 4: Validate log file content
    console.log('\n🔐 Validating audit log content...');

    for (const file of files) {
        if (!file.endsWith('.audit')) continue;

        const filePath = path.join(auditDir, file);
        const content = fs.readFileSync(filePath, 'utf8');

        try {
            // Try to decrypt and parse
            const decrypted = decryptAuditLog(content);
            const entries = JSON.parse(decrypted);

            if (!Array.isArray(entries)) {
                console.log(`❌ Invalid audit log format in ${file}`);
                return false;
            }

            // Validate required fields
            for (const entry of entries) {
                const requiredFields = ['timestamp', 'auditId', 'userId', 'action', 'resource', 'complianceLevel', 'entryHash'];
                for (const field of requiredFields) {
                    if (!entry[field]) {
                        console.log(`❌ Missing required field '${field}' in audit entry`);
                        return false;
                    }
                }
            }

            console.log(`✅ Audit log ${file} validated successfully (${entries.length} entries)`);

        } catch (error) {
            console.log(`❌ Failed to validate audit log ${file}:`, error.message);
            return false;
        }
    }

    console.log('\n🎉 All audit trail tests passed!');
    return true;
}

function decryptAuditLog(encryptedContent) {
    // Simple decryption for testing (matches the audit logger implementation)
    const key = process.env.AUDIT_ENCRYPTION_KEY || 'dev-32-character-audit-key';
    const decipher = crypto.createDecipher('aes-256-cbc', key);
    let decrypted = decipher.update(encryptedContent, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

// Run the test
testAuditTrail().then(success => {
    process.exit(success ? 0 : 1);
}).catch(error => {
    console.error('Test failed with error:', error);
    process.exit(1);
});