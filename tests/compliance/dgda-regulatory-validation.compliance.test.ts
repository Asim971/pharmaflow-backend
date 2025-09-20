/**
 * DGDA Regulatory Compliance Tests
 * 
 * Tests for Drug Administration and Medical Device Regulatory Authority (DGDA)
 * compliance validation, reporting, and regulatory workflow automation.
 */

import { RegulatoryValidationService, ComplianceCheck } from '../../src/services/validation/regulatory-validation.service';
import { DGDAMiddleware } from '../../src/middleware/dgda-validation';

// Mock DGDA API responses
const mockDGDAApiResponses = {
  validDrug: {
    status: 'registered',
    drugCode: 'DRUG-123456',
    registrationNumber: 'DGDA/REG/2025/001',
    manufacturer: 'Square Pharmaceuticals Ltd',
    approvalDate: '2025-01-15',
    expiryDate: '2030-01-15',
    warnings: []
  },
  invalidDrug: {
    status: 'not_found',
    drugCode: 'INVALID-001',
    error: 'Drug not found in DGDA registry'
  },
  validLicense: {
    status: 'active',
    licenseNumber: 'LIC-BD-2025-001',
    manufacturerName: 'Beximco Pharmaceuticals Ltd',
    licenseType: 'manufacturing',
    issueDate: '2025-01-01',
    expiryDate: '2025-12-31'
  },
  expiredLicense: {
    status: 'expired',
    licenseNumber: 'LIC-BD-2024-999',
    expiryDate: '2024-12-31',
    error: 'License has expired'
  }
};

describe('DGDA Regulatory Compliance', () => {
  let regulatoryService: RegulatoryValidationService;
  let dgdaMiddleware: DGDAMiddleware;

  beforeEach(() => {
    // Initialize services with mock API configurations
    regulatoryService = new RegulatoryValidationService(
      'https://api.dgda.gov.bd/v1',
      'test-api-key-dgda-2025'
    );
    
    dgdaMiddleware = new DGDAMiddleware();
    
    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Drug Registration Validation', () => {
    test('should validate registered drug with DGDA', async () => {
      // Mock successful DGDA API response
      jest.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => mockDGDAApiResponses.validDrug
      } as Response);

      const result = await regulatoryService.validateDrugRegistration('DRUG-123456');

      expect(result.isValid).toBe(true);
      expect(result.drugCode).toBe('DRUG-123456');
      expect(result.registrationNumber).toBe('DGDA/REG/2025/001');
      expect(result.manufacturer).toBe('Square Pharmaceuticals Ltd');
      expect(result.warnings).toEqual([]);
    });

    test('should handle invalid drug registration', async () => {
      // Mock failed DGDA API response with axios error
      const mockAxiosError = new Error('Request failed with status code 404');
      jest.spyOn(require('axios'), 'get').mockRejectedValueOnce(mockAxiosError);

      const result = await regulatoryService.validateDrugRegistration('INVALID-001');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Failed to validate drug registration: Request failed with status code 404');
    });

    test('should validate drug with expiry warning', async () => {
      const nearExpiryDate = new Date();
      nearExpiryDate.setDate(nearExpiryDate.getDate() + 60); // 60 days from now

      jest.spyOn(require('axios'), 'get').mockResolvedValueOnce({
        data: {
          ...mockDGDAApiResponses.validDrug,
          expiryDate: nearExpiryDate.toISOString()
        }
      });

      const result = await regulatoryService.validateDrugRegistration('DRUG-123456');

      expect(result.isValid).toBe(true);
      expect(result.expiryDate).toBeInstanceOf(Date);
      expect(result.expiryDate!.getTime()).toBeLessThan(
        Date.now() + 90 * 24 * 60 * 60 * 1000 // Less than 90 days
      );
    });
  });

  describe('Manufacturing License Validation', () => {
    test('should validate active manufacturing license', async () => {
      jest.spyOn(require('axios'), 'get').mockResolvedValueOnce({
        data: mockDGDAApiResponses.validLicense
      });

      const result = await regulatoryService.validateManufacturerLicense('LIC-BD-2025-001');

      expect(result.isValid).toBe(true);
      expect(result.registrationNumber).toBe('LIC-BD-2025-001');
      expect(result.manufacturer).toBe('Beximco Pharmaceuticals Ltd');
    });

    test('should detect expired manufacturing license', async () => {
      const mockAxiosError = new Error('Request failed with status code 410');
      jest.spyOn(require('axios'), 'get').mockRejectedValueOnce(mockAxiosError);

      const result = await regulatoryService.validateManufacturerLicense('LIC-BD-2024-999');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Failed to validate manufacturer license: Request failed with status code 410');
    });

    test('should validate license expiry warnings', async () => {
      const nearExpiryDate = new Date();
      nearExpiryDate.setDate(nearExpiryDate.getDate() + 30); // 30 days from now

      jest.spyOn(require('axios'), 'get').mockResolvedValueOnce({
        data: {
          ...mockDGDAApiResponses.validLicense,
          expiryDate: nearExpiryDate.toISOString(),
          warnings: ['License expires soon']
        }
      });

      const result = await regulatoryService.validateManufacturerLicense('LIC-BD-2025-001');

      expect(result.isValid).toBe(true);
      expect(result.warnings).toContain('License expires soon');
      expect(result.expiryDate).toBeInstanceOf(Date);
    });
  });

  describe('Comprehensive Compliance Check', () => {
    test('should perform complete compliance validation', async () => {
      // Mock successful drug validation
      jest.spyOn(regulatoryService, 'validateDrugRegistration').mockResolvedValueOnce({
        isValid: true,
        drugCode: 'DRUG-123456',
        registrationNumber: 'DGDA/REG/2025/001',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        warnings: []
      });

      // Mock successful license validation
      jest.spyOn(regulatoryService, 'validateManufacturerLicense').mockResolvedValueOnce({
        isValid: true,
        registrationNumber: 'LIC-BD-2025-001',
        manufacturer: 'Test Pharma Ltd',
        warnings: []
      });

      const checks = await regulatoryService.performComplianceCheck(
        'DRUG-123456',
        'LIC-BD-2025-001',
        'TC123456'
      );

      expect(checks).toBeInstanceOf(Array);
      expect(checks.length).toBeGreaterThanOrEqual(3);
      
      // Check drug registration validation
      const drugCheck = checks.find(c => c.checkId === 'drug_registration');
      expect(drugCheck).toBeDefined();
      expect(drugCheck!.status).toBe('pass');
      expect(drugCheck!.category).toBe('registration');

      // Check manufacturer license validation
      const licenseCheck = checks.find(c => c.checkId === 'manufacturer_license');
      expect(licenseCheck).toBeDefined();
      expect(licenseCheck!.status).toBe('pass');
      expect(licenseCheck!.category).toBe('manufacturing');

      // Check batch validation
      const batchCheck = checks.find(c => c.checkId === 'batch_validation');
      expect(batchCheck).toBeDefined();
      expect(batchCheck!.category).toBe('manufacturing');
    });

    test('should detect compliance failures', async () => {
      // Mock failed drug validation
      jest.spyOn(regulatoryService, 'validateDrugRegistration').mockResolvedValueOnce({
        isValid: false,
        errors: ['Drug not found in DGDA registry']
      });

      // Mock failed license validation
      jest.spyOn(regulatoryService, 'validateManufacturerLicense').mockResolvedValueOnce({
        isValid: false,
        errors: ['License expired']
      });

      const checks = await regulatoryService.performComplianceCheck(
        'INVALID-001',
        'LIC-EXPIRED-001'
      );

      expect(checks).toBeInstanceOf(Array);
      
      const drugCheck = checks.find(c => c.checkId === 'drug_registration');
      expect(drugCheck!.status).toBe('fail');

      const licenseCheck = checks.find(c => c.checkId === 'manufacturer_license');
      expect(licenseCheck!.status).toBe('fail');
    });
  });

  describe('Compliance Reports Generation', () => {
    test('should generate compliance report from checks', () => {
      const sampleChecks: ComplianceCheck[] = [
        {
          checkId: 'drug_registration',
          checkName: 'Drug Registration Validation',
          category: 'registration',
          status: 'pass',
          details: 'Drug DRUG-123456 is registered with DGDA',
          timestamp: new Date()
        },
        {
          checkId: 'manufacturer_license',
          checkName: 'Manufacturer License Validation',
          category: 'manufacturing',
          status: 'pass',
          details: 'Manufacturer license LIC-BD-2025-001 is active',
          timestamp: new Date()
        },
        {
          checkId: 'batch_validation',
          checkName: 'Batch Number Validation',
          category: 'manufacturing',
          status: 'warning',
          details: 'Batch number format needs review',
          timestamp: new Date()
        }
      ];

      const report = regulatoryService.generateComplianceReport(sampleChecks);

      expect(report.summary.totalChecks).toBe(3);
      expect(report.summary.passedChecks).toBe(2);
      expect(report.summary.failedChecks).toBe(0);
      expect(report.summary.warningChecks).toBe(1);
      expect(report.summary.complianceRate).toBe(67); // 2/3 * 100, rounded
      expect(report.checks).toEqual(sampleChecks);
      expect(report.generatedAt).toBeInstanceOf(Date);
      expect(report.recommendations).toContain('Review and resolve compliance warnings');
    });

    test('should generate critical failure warnings in report', () => {
      const criticalFailureChecks: ComplianceCheck[] = [
        {
          checkId: 'safety_check',
          checkName: 'Safety Validation',
          category: 'safety',
          status: 'fail',
          details: 'Critical safety violation detected',
          timestamp: new Date()
        }
      ];

      const report = regulatoryService.generateComplianceReport(criticalFailureChecks);

      expect(report.summary.criticalFailures).toBe(1);
      expect(report.recommendations).toContain('URGENT: Address safety-related compliance failures');
      expect(report.recommendations).toContain('Address all failed compliance checks immediately');
    });
  });

  describe('DGDA Middleware Integration', () => {
    test('should validate DGDA compliance in middleware with performComplianceCheck', async () => {
      const mockRequest = {
        body: {
          drugCode: 'DRUG-123456',
          manufacturerLicense: 'LIC-BD-2025-001'
        },
        headers: {
          'x-dgda-auth': 'valid-token'
        }
      } as any;

      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      const mockNext = jest.fn();

      // Mock successful compliance check
      const mockComplianceChecks: ComplianceCheck[] = [
        {
          checkId: 'drug_registration',
          checkName: 'Drug Registration Validation',
          category: 'registration',
          status: 'pass',
          details: 'Drug is registered',
          timestamp: new Date()
        }
      ];

      jest.spyOn(regulatoryService, 'performComplianceCheck').mockResolvedValueOnce(mockComplianceChecks);

      // Create middleware function
      const middlewareFunction = dgdaMiddleware.validateDGDACompliance({
        requireDGDAValidation: true,
        complianceLevel: 'basic'
      });

      await middlewareFunction(mockRequest, mockResponse, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled(); // Should not return error
    });
  });

  describe('Distribution License Validation', () => {
    test('should validate distribution license', async () => {
      jest.spyOn(require('axios'), 'get').mockResolvedValueOnce({
        data: {
          status: 'active',
          licenseNumber: 'DIST-BD-2025-001',
          distributorName: 'Test Distribution Ltd',
          expiryDate: '2025-12-31',
          warnings: []
        }
      });

      const result = await regulatoryService.validateDistributionLicense('DIST-BD-2025-001');

      expect(result.isValid).toBe(true);
      expect(result.registrationNumber).toBe('DIST-BD-2025-001');
      expect(result.manufacturer).toBe('Test Distribution Ltd');
    });

    test('should handle distribution license validation errors', async () => {
      const mockAxiosError = new Error('Distribution license not found');
      jest.spyOn(require('axios'), 'get').mockRejectedValueOnce(mockAxiosError);

      const result = await regulatoryService.validateDistributionLicense('INVALID-DIST-001');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Failed to validate distribution license: Distribution license not found');
    });
  });

  describe('Regulatory Data Integrity', () => {
    test('should handle API rate limiting gracefully', async () => {
      // Mock axios throwing a rate limit error
      const rateLimitError = new Error('Request failed with status code 429');
      jest.spyOn(require('axios'), 'get').mockRejectedValueOnce(rateLimitError);

      const result = await regulatoryService.validateDrugRegistration('DRUG-123456');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Failed to validate drug registration: Request failed with status code 429');
    });

    test('should validate batch number format correctly', async () => {
      // Test through compliance check which uses private validateBatchNumber method
      jest.spyOn(regulatoryService, 'validateDrugRegistration').mockResolvedValue({
        isValid: true,
        drugCode: 'DRUG-123456'
      });

      jest.spyOn(regulatoryService, 'validateManufacturerLicense').mockResolvedValue({
        isValid: true,
        registrationNumber: 'LIC-001'
      });

      // Test valid batch number
      const validChecks = await regulatoryService.performComplianceCheck(
        'DRUG-123456',
        'LIC-001',
        'TC123456'
      );
      
      const validBatchCheck = validChecks.find(c => c.checkId === 'batch_validation');
      expect(validBatchCheck!.status).toBe('pass');

      // Test invalid batch number
      const invalidChecks = await regulatoryService.performComplianceCheck(
        'DRUG-123456',
        'LIC-001',
        'invalid'
      );
      
      const invalidBatchCheck = invalidChecks.find(c => c.checkId === 'batch_validation');
      expect(invalidBatchCheck!.status).toBe('fail');
    });
  });
});