/**
 * Comprehensive Mock Services Test Configuration
 * 
 * Central configuration for all mock services, test data, and testing utilities.
 * Provides unified setup for pharmaceutical testing framework.
 */

import {
  MockDGDAService,
  MockBKashService, 
  MockNagadService,
  MockSSLCommerzService,
  MockBangladeshSMSService,
  PharmaceuticalTestDataGenerator,
  DGDAAPIResponse,
  PaymentRequest,
  PaymentResponse,
  SMSRequest,
  SMSResponse
} from '../mocks/pharmaceutical-mock-services';

import {
  PharmaceuticalTestDataConfig,
  TestDataSet,
  TestEnvironmentConfig,
  TEST_ENVIRONMENT_CONFIG
} from '../config/pharmaceutical-test-data-config';

// Test suite configuration
export interface TestSuiteConfig {
  timeout: number;
  retries: number;
  coverage: {
    threshold: number;
    include: string[];
    exclude: string[];
  };
  mocks: {
    dgda: boolean;
    payments: boolean;
    sms: boolean;
  };
  performance: {
    loadTesting: boolean;
    memoryMonitoring: boolean;
    responseTimeTracking: boolean;
  };
}

export const DEFAULT_TEST_SUITE_CONFIG: TestSuiteConfig = {
  timeout: 10000, // 10 seconds
  retries: 2,
  coverage: {
    threshold: 95, // 95% coverage requirement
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
};

// Mock service manager
export class MockServiceManager {
  private static isInitialized = false;
  private static config: TestSuiteConfig = DEFAULT_TEST_SUITE_CONFIG;

  static initialize(customConfig?: Partial<TestSuiteConfig>): void {
    if (this.isInitialized) return;

    this.config = { ...DEFAULT_TEST_SUITE_CONFIG, ...customConfig };

    // Initialize mock services based on configuration
    if (this.config.mocks.dgda) {
      MockDGDAService.initialize();
      console.log('✓ DGDA Mock Service initialized');
    }

    if (this.config.mocks.payments) {
      console.log('✓ Payment Gateway Mock Services ready (bKash, Nagad, SSLCommerz)');
    }

    if (this.config.mocks.sms) {
      console.log('✓ Bangladesh SMS Mock Service initialized');
    }

    // Initialize test data
    PharmaceuticalTestDataConfig.initialize();
    console.log('✓ Pharmaceutical Test Data initialized');

    this.isInitialized = true;
    console.log('🧪 Mock Service Manager fully initialized');
  }

  static getConfig(): TestSuiteConfig {
    return this.config;
  }

  static updateConfig(updates: Partial<TestSuiteConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  static reset(): void {
    this.isInitialized = false;
    PharmaceuticalTestDataConfig.clearAllTestData();
    console.log('🔄 Mock Service Manager reset');
  }

  static getStatus(): any {
    return {
      initialized: this.isInitialized,
      config: this.config,
      testDataSummary: PharmaceuticalTestDataConfig.getTestDataSummary(),
      mockServices: {
        dgda: this.config.mocks.dgda,
        payments: this.config.mocks.payments,
        sms: this.config.mocks.sms
      }
    };
  }
}

// Test helper utilities
export class TestHelpers {
  static async simulateNetworkDelay(min = 100, max = 500): Promise<void> {
    const delay = Math.random() * (max - min) + min;
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  static generateRandomBangladeshPhone(): string {
    const operators = ['017', '018', '019', '013', '014', '015', '016'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    const number = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    return `+880${operator}${number}`;
  }

  static generateRandomAmount(min = 10, max = 5000): number {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
  }

  static isValidBangladeshPhone(phone: string): boolean {
    const regex = /^(\+88)?01[3-9]\d{8}$/;
    return regex.test(phone);
  }

  static formatBDT(amount: number): string {
    return `৳${amount.toFixed(2)}`;
  }

  static createMockPaymentRequest(customData?: Partial<PaymentRequest>): PaymentRequest {
    return {
      amount: this.generateRandomAmount(),
      currency: 'BDT',
      orderId: `ORDER-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      customerPhone: this.generateRandomBangladeshPhone(),
      description: 'Pharmaceutical order payment',
      ...customData
    };
  }

  static createMockSMSRequest(customData?: Partial<SMSRequest>): SMSRequest {
    return {
      recipient: this.generateRandomBangladeshPhone(),
      message: 'Your order has been confirmed and is being processed.',
      priority: 'normal',
      ...customData
    };
  }

  static async testAllPaymentGateways(amount: number = 100): Promise<any> {
    const orderId = `TEST-ORDER-${Date.now()}`;
    const phone = this.generateRandomBangladeshPhone();

    const request: PaymentRequest = {
      amount,
      currency: 'BDT',
      orderId,
      customerPhone: phone,
      description: 'Test payment'
    };

    const [bkashResult, nagadResult, sslResult] = await Promise.all([
      MockBKashService.initiatePayment(request),
      MockNagadService.initiatePayment(request),
      MockSSLCommerzService.initiatePayment(request)
    ]);

    return {
      orderId,
      amount,
      phone,
      results: {
        bkash: bkashResult,
        nagad: nagadResult,
        sslcommerz: sslResult
      },
      summary: {
        successful: [bkashResult, nagadResult, sslResult].filter(r => r.success).length,
        failed: [bkashResult, nagadResult, sslResult].filter(r => !r.success).length,
        totalFees: [bkashResult, nagadResult, sslResult]
          .filter(r => r.success)
          .reduce((sum, r) => sum + r.fee, 0)
      }
    };
  }

  static async testDGDACompliance(drugCode: string, doctorBMDC?: string): Promise<any> {
    const [drugVerification, doctorVerification] = await Promise.all([
      MockDGDAService.verifyDrugRegistration(drugCode),
      doctorBMDC ? MockDGDAService.verifyDoctor(doctorBMDC) : Promise.resolve(null)
    ]);

    return {
      drugCode,
      doctorBMDC,
      drugCompliant: drugVerification.success,
      doctorCompliant: doctorVerification?.success || null,
      overallCompliant: drugVerification.success && (doctorVerification?.success !== false),
      details: {
        drug: drugVerification,
        doctor: doctorVerification
      }
    };
  }

  static generateTestReport(testResults: any[]): any {
    const totalTests = testResults.length;
    const passedTests = testResults.filter(r => r.passed || r.success).length;
    const failedTests = totalTests - passedTests;
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    return {
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        successRate: Math.round(successRate * 100) / 100
      },
      timestamp: new Date(),
      details: testResults,
      compliance: {
        dgdaCompliant: testResults.every(r => r.dgdaCompliant !== false),
        coverageThreshold: successRate >= DEFAULT_TEST_SUITE_CONFIG.coverage.threshold
      }
    };
  }
}

// Performance monitoring utilities
export class PerformanceMonitor {
  private static metrics: Map<string, any[]> = new Map();

  static startTimer(testName: string): string {
    const timerId = `${testName}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const startTime = process.hrtime.bigint();
    
    if (!this.metrics.has(testName)) {
      this.metrics.set(testName, []);
    }

    this.metrics.get(testName)?.push({
      timerId,
      startTime,
      endTime: null,
      duration: null,
      memoryBefore: process.memoryUsage()
    });

    return timerId;
  }

  static endTimer(testName: string, timerId: string): number {
    const metrics = this.metrics.get(testName);
    if (!metrics) return 0;

    const metric = metrics.find(m => m.timerId === timerId);
    if (!metric) return 0;

    metric.endTime = process.hrtime.bigint();
    metric.duration = Number(metric.endTime - metric.startTime) / 1000000; // Convert to milliseconds
    metric.memoryAfter = process.memoryUsage();

    return metric.duration;
  }

  static getMetrics(testName?: string): any {
    if (testName) {
      const testMetrics = this.metrics.get(testName) || [];
      const completedMetrics = testMetrics.filter(m => m.duration !== null);
      
      if (completedMetrics.length === 0) return null;

      const durations = completedMetrics.map(m => m.duration);
      const memoryUsages = completedMetrics.map(m => 
        m.memoryAfter.heapUsed - m.memoryBefore.heapUsed
      );

      return {
        testName,
        count: completedMetrics.length,
        avgDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
        minDuration: Math.min(...durations),
        maxDuration: Math.max(...durations),
        avgMemoryDelta: memoryUsages.reduce((a, b) => a + b, 0) / memoryUsages.length,
        details: completedMetrics
      };
    }

    // Return all metrics
    const allMetrics: any = {};
    for (const [name, _data] of this.metrics.entries()) {
      allMetrics[name] = this.getMetrics(name);
    }
    return allMetrics;
  }

  static clearMetrics(testName?: string): void {
    if (testName) {
      this.metrics.delete(testName);
    } else {
      this.metrics.clear();
    }
  }

  static generatePerformanceReport(): any {
    const allMetrics = this.getMetrics();
    const testNames = Object.keys(allMetrics);
    
    if (testNames.length === 0) {
      return { message: 'No performance metrics available' };
    }

    const overallStats = {
      totalTests: testNames.length,
      totalMeasurements: testNames.reduce((sum, name) => 
        sum + (allMetrics[name]?.count || 0), 0),
      avgResponseTime: testNames.reduce((sum, name) => 
        sum + (allMetrics[name]?.avgDuration || 0), 0) / testNames.length,
      slowestTest: testNames.length > 0 ? testNames.reduce((slowest, name) => {
        const current = allMetrics[name];
        const slowestName = slowest as string;
        const slowestMetric = allMetrics[slowestName];
        const currentMax = current?.maxDuration || 0;
        const slowestMax = slowestMetric?.maxDuration || 0;
        return currentMax > slowestMax ? name : slowest;
      }, testNames[0]) : '',
      fastestTest: testNames.length > 0 ? testNames.reduce((fastest, name) => {
        const current = allMetrics[name];
        const fastestName = fastest as string;
        const fastestMetric = allMetrics[fastestName];
        const currentMin = current?.minDuration || Infinity;
        const fastestMin = fastestMetric?.minDuration || Infinity;
        return currentMin < fastestMin ? name : fastest;
      }, testNames[0]) : ''
    };

    return {
      summary: overallStats,
      testMetrics: allMetrics,
      timestamp: new Date(),
      performanceThresholds: {
        maxResponseTime: DEFAULT_TEST_SUITE_CONFIG.timeout,
        passed: overallStats.avgResponseTime < DEFAULT_TEST_SUITE_CONFIG.timeout
      }
    };
  }
}

// Export all utilities and configurations
export {
  // Mock Services
  MockDGDAService,
  MockBKashService,
  MockNagadService, 
  MockSSLCommerzService,
  MockBangladeshSMSService,
  PharmaceuticalTestDataGenerator,
  
  // Test Data Configuration
  PharmaceuticalTestDataConfig,
  TEST_ENVIRONMENT_CONFIG,
  
  // Types
  DGDAAPIResponse,
  PaymentRequest,
  PaymentResponse,
  SMSRequest,
  SMSResponse,
  TestDataSet,
  TestEnvironmentConfig
};

// Auto-initialize on import for seamless testing
MockServiceManager.initialize();