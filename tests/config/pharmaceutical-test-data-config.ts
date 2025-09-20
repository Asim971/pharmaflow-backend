/**
 * Pharmaceutical Test Data Configuration
 * 
 * Comprehensive test data sets and configuration utilities for pharmaceutical testing.
 * Includes realistic data for Bangladesh pharmaceutical market with DGDA compliance.
 */

import { PharmaceuticalTestDataGenerator } from '../mocks/pharmaceutical-mock-services';

export interface TestDataSet {
  id: string;
  name: string;
  description: string;
  data: any;
  metadata: {
    generatedAt: Date;
    count: number;
    compliance: string;
    category: string;
  };
}

export class PharmaceuticalTestDataConfig {
  private static testDataSets: Map<string, TestDataSet> = new Map();

  static initialize() {
    // Generate core test data sets
    this.generateCoreTestData();
    this.generateComplianceTestData();
    this.generatePerformanceTestData();
    this.generateIntegrationTestData();
    this.generateEdgeCaseTestData();
  }

  private static generateCoreTestData() {
    // Standard pharmaceutical operations test data
    const coreData = PharmaceuticalTestDataGenerator.generateBatchTestData(50);
    
    // Generate prescriptions and orders
    coreData.prescriptions = coreData.customers.slice(0, 30).map((customer: any, index: number) => {
      const doctor = coreData.doctors[index % coreData.doctors.length];
      return PharmaceuticalTestDataGenerator.generatePrescription(customer.id || `CUSTOMER-${index}`, doctor.id || `DOCTOR-${index}`);
    });

    coreData.orders = coreData.customers.slice(0, 40).map((customer: any, index: number) => {
      const prescriptionId = index < 30 ? `PRESCRIPTION-${index}` : undefined;
      return PharmaceuticalTestDataGenerator.generateOrder(customer.id || `CUSTOMER-${index}`, prescriptionId);
    });

    this.testDataSets.set('core', {
      id: 'core',
      name: 'Core Pharmaceutical Operations',
      description: 'Standard test data for pharmaceutical operations including customers, doctors, drugs, prescriptions, and orders',
      data: coreData,
      metadata: {
        generatedAt: new Date(),
        count: 50,
        compliance: 'DGDA-compliant',
        category: 'functional'
      }
    });
  }

  private static generateComplianceTestData() {
    // DGDA compliance-specific test data
    const complianceData = {
      dgdaDrugs: [
        {
          code: 'DRUG-PARACETAMOL-500MG',
          registrationNumber: 'DGDA-REG-001',
          status: 'approved',
          manufacturer: 'Square Pharmaceuticals Ltd.',
          controlledSubstance: false,
          complianceScore: 95
        },
        {
          code: 'DRUG-INSULIN-RAPID',
          registrationNumber: 'DGDA-REG-002', 
          status: 'approved',
          manufacturer: 'Novo Nordisk Bangladesh',
          controlledSubstance: true,
          complianceScore: 98
        },
        {
          code: 'DRUG-MORPHINE-10MG',
          registrationNumber: 'DGDA-REG-003',
          status: 'restricted',
          manufacturer: 'Square Pharmaceuticals Ltd.',
          controlledSubstance: true,
          complianceScore: 100
        }
      ],
      verifiedDoctors: [
        {
          bmdc: 'BMDC-12345',
          name: 'Dr. Ahmed Rahman',
          status: 'verified',
          specialization: 'General Medicine',
          dgdaCompliant: true
        },
        {
          bmdc: 'BMDC-67890',
          name: 'Dr. Fatima Khatun',
          status: 'verified',
          specialization: 'Pediatrics',
          dgdaCompliant: true
        }
      ],
      complianceReports: [
        {
          reportId: 'DGDA-RPT-001',
          complianceScore: 85,
          status: 'compliant',
          findings: ['Minor documentation gaps'],
          recommendations: ['Update drug inventory logs']
        },
        {
          reportId: 'DGDA-RPT-002',
          complianceScore: 92,
          status: 'compliant',
          findings: [],
          recommendations: ['Maintain current standards']
        }
      ]
    };

    this.testDataSets.set('compliance', {
      id: 'compliance',
      name: 'DGDA Compliance Test Data',
      description: 'Test data specifically for DGDA regulatory compliance testing',
      data: complianceData,
      metadata: {
        generatedAt: new Date(),
        count: 3,
        compliance: 'DGDA-verified',
        category: 'compliance'
      }
    });
  }

  private static generatePerformanceTestData() {
    // Large datasets for performance testing
    const performanceData = PharmaceuticalTestDataGenerator.generateBatchTestData(1000);
    
    // Add performance-specific attributes
    performanceData.performanceMetrics = {
      expectedResponseTime: 500, // ms
      maxConcurrentUsers: 100,
      memoryThreshold: 512, // MB
      databaseConnectionPool: 20
    };

    this.testDataSets.set('performance', {
      id: 'performance',
      name: 'Performance Test Data',
      description: 'Large dataset for performance and load testing',
      data: performanceData,
      metadata: {
        generatedAt: new Date(),
        count: 1000,
        compliance: 'DGDA-compliant',
        category: 'performance'
      }
    });
  }

  private static generateIntegrationTestData() {
    // Bangladesh market integration test data
    const integrationData = {
      paymentMethods: [
        {
          type: 'bkash',
          testNumbers: ['+8801712345678', '+8801787654321'],
          testAmounts: [100, 500, 1000, 2500],
          expectedFees: [1.5, 7.5, 15, 37.5]
        },
        {
          type: 'nagad',
          testNumbers: ['+8801612345678', '+8801687654321'],
          testAmounts: [100, 500, 1000, 2500],
          expectedFees: [1.2, 6, 12, 30]
        },
        {
          type: 'sslcommerz',
          cardNumbers: ['4111111111111111', '5555555555554444'],
          testAmounts: [100, 500, 1000, 2500],
          expectedFees: [2.5, 12.5, 25, 62.5]
        }
      ],
      smsProviders: [
        {
          provider: 'bangladesh_sms',
          testNumbers: ['+8801712345678', '+8801812345678', '+8801912345678'],
          templates: [
            'order_confirmation',
            'payment_success',
            'prescription_ready',
            'delivery_update'
          ]
        }
      ],
      deliveryZones: [
        { area: 'Dhanmondi', city: 'Dhaka', deliveryTime: 60, charge: 50 },
        { area: 'Gulshan', city: 'Dhaka', deliveryTime: 45, charge: 60 },
        { area: 'Uttara', city: 'Dhaka', deliveryTime: 90, charge: 80 },
        { area: 'Chittagong City', city: 'Chittagong', deliveryTime: 1440, charge: 150 }
      ]
    };

    this.testDataSets.set('integration', {
      id: 'integration',
      name: 'Bangladesh Market Integration',
      description: 'Test data for Bangladesh payment gateways, SMS services, and delivery zones',
      data: integrationData,
      metadata: {
        generatedAt: new Date(),
        count: 10,
        compliance: 'Bangladesh-market',
        category: 'integration'
      }
    });
  }

  private static generateEdgeCaseTestData() {
    // Edge cases and error scenarios
    const edgeCaseData = {
      invalidData: {
        customers: [
          { name: '', phone: 'invalid', email: 'not-an-email' },
          { name: 'A'.repeat(300), phone: '+88012345', email: 'test@' }
        ],
        drugs: [
          { code: '', name: '', price: -100 },
          { code: 'INVALID', expiryDate: new Date('2020-01-01') }
        ],
        prescriptions: [
          { medicines: [], doctorId: 'INVALID' },
          { medicines: [{ quantity: -5 }] }
        ]
      },
      boundaryValues: {
        amounts: [0, 0.01, 999999.99, 1000000],
        quantities: [0, 1, 999, 1000],
        dates: [
          new Date('1900-01-01'),
          new Date(),
          new Date('2100-12-31')
        ]
      },
      networkErrors: {
        timeouts: [1000, 5000, 30000],
        statusCodes: [400, 401, 403, 404, 500, 502, 503, 504],
        errorMessages: [
          'Network timeout',
          'Service unavailable',
          'Payment gateway error',
          'DGDA service down'
        ]
      }
    };

    this.testDataSets.set('edge-cases', {
      id: 'edge-cases',
      name: 'Edge Cases and Error Scenarios',
      description: 'Test data for edge cases, boundary values, and error scenarios',
      data: edgeCaseData,
      metadata: {
        generatedAt: new Date(),
        count: 20,
        compliance: 'error-testing',
        category: 'edge-cases'
      }
    });
  }

  static getTestDataSet(id: string): TestDataSet | undefined {
    return this.testDataSets.get(id);
  }

  static getAllTestDataSets(): TestDataSet[] {
    return Array.from(this.testDataSets.values());
  }

  static getTestDataByCategory(category: string): TestDataSet[] {
    return Array.from(this.testDataSets.values())
      .filter(dataset => dataset.metadata.category === category);
  }

  static createCustomTestDataSet(
    id: string, 
    name: string, 
    description: string, 
    generator: () => any,
    category: string = 'custom'
  ): TestDataSet {
    const data = generator();
    const testDataSet: TestDataSet = {
      id,
      name,
      description,
      data,
      metadata: {
        generatedAt: new Date(),
        count: Array.isArray(data) ? data.length : 1,
        compliance: 'custom',
        category
      }
    };

    this.testDataSets.set(id, testDataSet);
    return testDataSet;
  }

  static regenerateTestData(id: string): boolean {
    const existing = this.testDataSets.get(id);
    if (!existing) return false;

    // Regenerate based on category
    switch (id) {
      case 'core':
        this.generateCoreTestData();
        break;
      case 'compliance':
        this.generateComplianceTestData();
        break;
      case 'performance':
        this.generatePerformanceTestData();
        break;
      case 'integration':
        this.generateIntegrationTestData();
        break;
      case 'edge-cases':
        this.generateEdgeCaseTestData();
        break;
      default:
        return false;
    }

    return true;
  }

  static exportTestDataSet(id: string): string {
    const dataset = this.testDataSets.get(id);
    if (!dataset) throw new Error(`Test dataset '${id}' not found`);

    return JSON.stringify(dataset, null, 2);
  }

  static importTestDataSet(jsonData: string): void {
    const dataset: TestDataSet = JSON.parse(jsonData);
    this.testDataSets.set(dataset.id, dataset);
  }

  static clearAllTestData(): void {
    this.testDataSets.clear();
  }

  static getTestDataSummary(): any {
    return {
      totalDataSets: this.testDataSets.size,
      categories: [...new Set(Array.from(this.testDataSets.values()).map(ds => ds.metadata.category))],
      totalRecords: Array.from(this.testDataSets.values()).reduce((sum, ds) => sum + ds.metadata.count, 0),
      lastGenerated: Array.from(this.testDataSets.values())
        .map(ds => ds.metadata.generatedAt)
        .sort((a, b) => b.getTime() - a.getTime())[0]
    };
  }
}

// Test environment configuration
export interface TestEnvironmentConfig {
  database: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
  };
  services: {
    dgdaApi: string;
    bkashApi: string;
    nagadApi: string;
    sslcommerzApi: string;
    smsApi: string;
  };
  performance: {
    maxResponseTime: number;
    maxMemoryUsage: number;
    concurrentUsers: number;
  };
  compliance: {
    dgdaEnabled: boolean;
    auditLogging: boolean;
    dataEncryption: boolean;
  };
}

export const TEST_ENVIRONMENT_CONFIG: TestEnvironmentConfig = {
  database: {
    host: 'localhost',
    port: 5432,
    database: 'pharmaflow_test',
    user: 'test_user',
    password: 'test_password'
  },
  services: {
    dgdaApi: 'https://mock-dgda-api.test',
    bkashApi: 'https://mock-bkash-api.test',
    nagadApi: 'https://mock-nagad-api.test',
    sslcommerzApi: 'https://mock-sslcommerz-api.test',
    smsApi: 'https://mock-sms-api.test'
  },
  performance: {
    maxResponseTime: 500, // milliseconds
    maxMemoryUsage: 512, // MB
    concurrentUsers: 100
  },
  compliance: {
    dgdaEnabled: true,
    auditLogging: true,
    dataEncryption: true
  }
};

// Initialize test data on module load
PharmaceuticalTestDataConfig.initialize();