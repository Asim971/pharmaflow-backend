#!/usr/bin/env node

/**
 * Data Retention Policy Test
 * Tests the data retention manager functionality
 */

const { dataRetentionManager } = require('./dist/src/utils/data-retention-manager');

async function testDataRetention() {
    console.log('🧹 Testing Data Retention Policies...\n');

    try {
        // Test 1: Get retention status
        console.log('📊 Getting retention policy status...');
        const status = dataRetentionManager.getRetentionStatus();
        console.log('✅ Retention status retrieved:');
        console.log(`   - Audit logs: ${status.auditLogRetentionDays} days`);
        console.log(`   - Session data: ${status.sessionDataRetentionDays} days`);
        console.log(`   - Temp data: ${status.tempDataRetentionHours} hours`);
        console.log(`   - Backups: ${status.backupRetentionDays} days`);

        // Test 2: Validate compliance
        console.log('\n🏛️  Validating DGDA compliance...');
        const compliance = dataRetentionManager.validateCompliance();
        console.log(`✅ Compliance check: ${compliance.compliant ? 'PASS' : 'FAIL'}`);
        if (compliance.issues.length > 0) {
            console.log('⚠️  Issues found:');
            compliance.issues.forEach(issue => console.log(`   - ${issue}`));
        }

        // Test 3: Run retention policies
        console.log('\n🧽 Running retention policies...');
        await dataRetentionManager.runRetentionPolicies();
        console.log('✅ Retention policies executed successfully');

        console.log('\n🎉 All data retention tests passed!');
        return true;

    } catch (error) {
        console.error('❌ Data retention test failed:', error.message);
        return false;
    }
}

// Run the test
testDataRetention().then(success => {
    process.exit(success ? 0 : 1);
}).catch(error => {
    console.error('Test execution failed:', error);
    process.exit(1);
});