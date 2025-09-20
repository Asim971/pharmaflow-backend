/**
 * Comprehensive Jest Configuration for Pharmaceutical Testing
 * 
 * Advanced Jest setup with pharmaceutical-specific configurations,
 * mock services integration, and comprehensive testing utilities.
 */

import type { Config } from 'jest';
import { MockServiceManager } from './mock-services-config';

// Initialize mock services for testing
beforeAll(async () => {
  MockServiceManager.initialize({
    timeout: 15000,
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
});

// Cleanup after tests
afterAll(async () => {
  MockServiceManager.reset();
});

const jestConfig: Config = {
  // Test environment
  testEnvironment: 'node',
  
  // TypeScript support
  preset: 'ts-jest',
  
  // Root directory
  rootDir: '../..', // Points to project root from tests/config
  
  // Test file patterns
  testMatch: [
    '<rootDir>/tests/**/*.test.ts',
    '<rootDir>/tests/**/*.spec.ts'
  ],
  
  // Module path mapping
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@mocks/(.*)$': '<rootDir>/tests/mocks/$1',
    '^@config/(.*)$': '<rootDir>/tests/config/$1'
  },
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup.ts',
    '<rootDir>/tests/config/jest-pharmaceutical-setup.ts'
  ],
  
  // Coverage configuration
  collectCoverage: true,
  coverageDirectory: '<rootDir>/coverage',
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json-summary'
  ],
  
  // Coverage thresholds (95% requirement)
  coverageThreshold: {
    global: {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    // Specific thresholds for critical modules
    'src/services/dgda/**': {
      branches: 98,
      functions: 98,
      lines: 98,
      statements: 98
    },
    'src/services/payment/**': {
      branches: 96,
      functions: 96,
      lines: 96,
      statements: 96
    }
  },
  
  // Files to collect coverage from
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ],
  
  // Test timeout
  testTimeout: 15000,
  
  // Verbose output
  verbose: true,
  
  // Transform configuration
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      useESM: false,
      tsconfig: {
        compilerOptions: {
          target: 'es2020',
          module: 'commonjs',
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          strict: true,
          skipLibCheck: true
        }
      }
    }]
  },
  
  // Module file extensions
  moduleFileExtensions: [
    'ts',
    'js',
    'json'
  ],
  
  // Global variables
  globals: {
    'process.env.NODE_ENV': 'test',
    'process.env.DB_HOST': 'localhost',
    'process.env.DB_PORT': '5432',
    'process.env.DB_NAME': 'pharmaflow_test',
    'process.env.DGDA_API_URL': 'https://mock-dgda-api.test',
    'process.env.BKASH_API_URL': 'https://mock-bkash-api.test',
    'process.env.NAGAD_API_URL': 'https://mock-nagad-api.test',
    'process.env.SSL_API_URL': 'https://mock-sslcommerz-api.test',
    'process.env.SMS_API_URL': 'https://mock-sms-api.test'
  },
  
  // Clear mocks between tests
  clearMocks: true,
  restoreMocks: true,
  
  // Reporters
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: './coverage/html-report',
      filename: 'report.html',
      expand: true,
      hideIcon: false,
      pageTitle: 'PharmaFlow Pharmaceutical Testing Report'
    }]
  ],
  
  // Error handling
  errorOnDeprecated: true,
  
  // Test results processor
  testResultsProcessor: '<rootDir>/tests/config/test-results-processor.js'
};

export default jestConfig;