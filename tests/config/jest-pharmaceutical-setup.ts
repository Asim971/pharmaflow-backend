/**
 * Jest Pharmaceutical Setup
 * 
 * Setup file for pharmaceutical testing with mock services initialization
 * and test environment configuration.
 */

import { MockServiceManager, PerformanceMonitor } from './mock-services-config';

// Global test setup
beforeAll(async () => {
  console.log('🧪 Initializing Pharmaceutical Testing Environment...');
  
  // Initialize mock services
  MockServiceManager.initialize({
    timeout: 15000,
    retries: 2,
    coverage: {
      threshold: 95,
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/*.spec.ts']
    },
    mocks: {
      dgda: true,
      payments: true,
      sms: true
    },
    performance: {
      loadTesting: true,
      memoryMonitoring: true,
      responseTimeTracking: true
    }
  });
  
  console.log('✅ Mock services initialized successfully');
});

// Global test cleanup
afterAll(async () => {
  console.log('🧹 Cleaning up test environment...');
  
  // Generate performance report
  const performanceReport = PerformanceMonitor.generatePerformanceReport();
  if (performanceReport.summary) {
    console.log('📊 Performance Summary:', {
      totalTests: performanceReport.summary.totalTests,
      avgResponseTime: `${Math.round(performanceReport.summary.avgResponseTime)}ms`,
      slowestTest: performanceReport.summary.slowestTest,
      fastestTest: performanceReport.summary.fastestTest
    });
  }
  
  // Reset mock services
  MockServiceManager.reset();
  PerformanceMonitor.clearMetrics();
  
  console.log('✅ Test environment cleanup completed');
});

// Global error handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Console log setup
console.log('🏥 PharmaFlow Pharmaceutical Testing Framework');
console.log('📋 DGDA Compliance Testing Enabled');
console.log('🇧🇩 Bangladesh Market Integration Ready');
console.log('💊 Pharmaceutical Operations Testing Initialized');