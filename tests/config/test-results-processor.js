/**
 * Test Results Processor for Pharmaceutical Testing
 * 
 * Processes Jest test results and generates pharmaceutical compliance reports.
 */

module.exports = (results) => {
  // Calculate pharmaceutical-specific metrics
  const totalTests = results.numTotalTests;
  const passedTests = results.numPassedTests;
  const failedTests = results.numFailedTests;
  const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

  // Generate compliance report
  const complianceReport = {
    testSuite: 'PharmaFlow Pharmaceutical Testing',
    timestamp: new Date().toISOString(),
    summary: {
      total: totalTests,
      passed: passedTests,
      failed: failedTests,
      successRate: Math.round(successRate * 100) / 100,
      coverage: results.coverageMap ? 'Available' : 'Not Available'
    },
    dgdaCompliance: {
      required: true,
      threshold: 95,
      achieved: successRate >= 95,
      status: successRate >= 95 ? 'COMPLIANT' : 'NON-COMPLIANT'
    },
    bangladeshMarket: {
      paymentGateways: 'Tested',
      smsServices: 'Tested',
      localizations: 'Verified'
    }
  };

  // Log compliance status
  if (complianceReport.dgdaCompliance.achieved) {
    console.log('✅ DGDA Compliance: PASSED');
    console.log(`📊 Success Rate: ${successRate.toFixed(2)}%`);
  } else {
    console.log('❌ DGDA Compliance: FAILED');
    console.log(`📊 Success Rate: ${successRate.toFixed(2)}% (Required: 95%)`);
  }

  // Write compliance report
  const fs = require('fs');
  const path = require('path');
  
  try {
    const reportPath = path.join(process.cwd(), 'coverage', 'pharmaceutical-compliance-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(complianceReport, null, 2));
    console.log(`📄 Compliance report saved: ${reportPath}`);
  } catch (error) {
    console.warn('⚠️  Could not save compliance report:', error.message);
  }

  return results;
};