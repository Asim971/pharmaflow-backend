import { RegulatoryValidationService, ComplianceCheck } from '../../../src/services/validation/regulatory-validation.service';
import axios from 'axios';

// Mock dependencies
jest.mock('axios');
const mockedAxios = axios as any;

// Add Jest types
declare const jest: any;
declare const describe: any;
declare const it: any;
declare const expect: any;
declare const beforeEach: any;

describe('RegulatoryValidationService', () => {
  let service: RegulatoryValidationService;
  const mockApiUrl = 'https://api.dgda.gov.bd/v1';
  const mockApiKey = 'test-dgda-api-key';

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RegulatoryValidationService(mockApiUrl, mockApiKey);
  });

  describe('validateDrugRegistration', () => {
    const mockDrugCode = 'AB123456CD';

    it('should successfully validate a registered drug', async () => {
      const mockResponse = {
        data: {
          status: 'registered',
          drugCode: 'AB123456CD',
          registrationNumber: 'REG2023001',
          manufacturer: 'PharmaCorp Ltd',
          expiryDate: '2025-12-31',
          warnings: ['Near expiry date']
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.validateDrugRegistration(mockDrugCode);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${mockApiUrl}/drugs/${mockDrugCode}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockApiKey}`,
            'Content-Type': 'application/json'
          })
        })
      );

      expect(result).toEqual({
        isValid: true,
        drugCode: 'AB123456CD',
        registrationNumber: 'REG2023001',
        manufacturer: 'PharmaCorp Ltd',
        expiryDate: new Date('2025-12-31'),
        warnings: ['Near expiry date']
      });
    });

    it('should handle unregistered drug', async () => {
      const mockResponse = {
        data: {
          status: 'not_registered',
          drugCode: 'INVALID123',
          errors: ['Drug not found in registry']
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.validateDrugRegistration(mockDrugCode);

      expect(result.isValid).toBe(false);
      expect(result.errors).toBeUndefined(); // Since the API returned status: 'not_registered'
    });

    it('should handle API errors gracefully', async () => {
      const apiError = new Error('Network timeout');
      mockedAxios.get.mockRejectedValue(apiError);

      const result = await service.validateDrugRegistration(mockDrugCode);

      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Failed to validate drug registration: Network timeout']);
    });

    it('should handle non-Error exceptions', async () => {
      mockedAxios.get.mockRejectedValue('String error');

      const result = await service.validateDrugRegistration(mockDrugCode);

      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Failed to validate drug registration: Unknown error']);
    });
  });

  describe('validateManufacturerLicense', () => {
    const mockLicenseNumber = 'LIC2023001';

    it('should successfully validate an active manufacturer license', async () => {
      const mockResponse = {
        data: {
          status: 'active',
          licenseNumber: 'LIC2023001',
          manufacturerName: 'BioPharm Industries',
          expiryDate: '2026-06-30',
          warnings: []
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.validateManufacturerLicense(mockLicenseNumber);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${mockApiUrl}/manufacturers/${mockLicenseNumber}`,
        expect.any(Object)
      );

      expect(result).toEqual({
        isValid: true,
        registrationNumber: 'LIC2023001',
        manufacturer: 'BioPharm Industries',
        expiryDate: new Date('2026-06-30'),
        warnings: []
      });
    });

    it('should handle inactive license', async () => {
      const mockResponse = {
        data: {
          status: 'expired',
          licenseNumber: 'LIC2023001'
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.validateManufacturerLicense(mockLicenseNumber);

      expect(result.isValid).toBe(false);
    });

    it('should handle API errors', async () => {
      mockedAxios.get.mockRejectedValue(new Error('API rate limit exceeded'));

      const result = await service.validateManufacturerLicense(mockLicenseNumber);

      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Failed to validate manufacturer license: API rate limit exceeded']);
    });
  });

  describe('validateDistributionLicense', () => {
    const mockLicenseNumber = 'DIST2023001';

    it('should successfully validate an active distribution license', async () => {
      const mockResponse = {
        data: {
          status: 'active',
          licenseNumber: 'DIST2023001',
          distributorName: 'MediDistributors Ltd',
          expiryDate: '2025-12-31'
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.validateDistributionLicense(mockLicenseNumber);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${mockApiUrl}/distributors/${mockLicenseNumber}`,
        expect.any(Object)
      );

      expect(result).toEqual({
        isValid: true,
        registrationNumber: 'DIST2023001',
        manufacturer: 'MediDistributors Ltd',
        expiryDate: new Date('2025-12-31'),
        warnings: []
      });
    });

    it('should handle API errors', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Invalid license number'));

      const result = await service.validateDistributionLicense(mockLicenseNumber);

      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Failed to validate distribution license: Invalid license number']);
    });
  });

  describe('performComplianceCheck', () => {
    const mockDrugCode = 'AB123456CD';
    const mockLicense = 'LIC2023001';
    const mockBatchNumber = 'BT123456EF';

    it('should perform comprehensive compliance check', async () => {
      // Mock successful drug validation
      mockedAxios.get
        .mockResolvedValueOnce({
          data: {
            status: 'registered',
            drugCode: mockDrugCode,
            expiryDate: '2025-12-31'
          }
        })
        // Mock successful manufacturer validation
        .mockResolvedValueOnce({
          data: {
            status: 'active',
            licenseNumber: mockLicense
          }
        });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense, mockBatchNumber);

      expect(result).toHaveLength(4); // drug, manufacturer, batch, expiry checks
      expect(result[0]).toMatchObject({
        checkId: 'drug_registration',
        checkName: 'Drug Registration Validation',
        category: 'registration',
        status: 'pass'
      });
      expect(result[1]).toMatchObject({
        checkId: 'manufacturer_license',
        checkName: 'Manufacturer License Validation',
        category: 'manufacturing',
        status: 'pass'
      });
      expect(result[2]).toMatchObject({
        checkId: 'batch_validation',
        checkName: 'Batch Number Validation',
        category: 'manufacturing',
        status: 'pass'
      });
      expect(result[3]).toMatchObject({
        checkId: 'expiry_check',
        checkName: 'Drug Expiry Validation',
        category: 'safety'
      });
    });

    it('should handle failed drug registration', async () => {
      mockedAxios.get.mockImplementation((url: string) => {
        if (url === `${mockApiUrl}/drugs/${mockDrugCode}`) {
          return Promise.resolve({ 
            data: { 
              status: 'not_registered',
              drugCode: mockDrugCode,
              registrationNumber: null,
              manufacturer: null,
              expiryDate: null,
              warnings: []
            } 
          });
        }
        if (url === `${mockApiUrl}/manufacturers/${mockLicense}`) {
          return Promise.resolve({ 
            data: { 
              status: 'active',
              licenseNumber: mockLicense,
              companyName: 'Test Company',
              expiryDate: '2025-12-31',
              warnings: []
            } 
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense);

      const drugCheck = result.find((c: ComplianceCheck) => c.checkId === 'drug_registration');
      expect(drugCheck?.status).toBe('fail');
    });

    it('should handle failed manufacturer license', async () => {
      mockedAxios.get.mockImplementation((url: string) => {
        if (url === `${mockApiUrl}/drugs/${mockDrugCode}`) {
          return Promise.resolve({ 
            data: { 
              status: 'registered',
              drugCode: mockDrugCode,
              registrationNumber: 'REG123',
              manufacturer: 'Test Manufacturer',
              expiryDate: '2025-12-31',
              warnings: []
            } 
          });
        }
        if (url === `${mockApiUrl}/manufacturers/${mockLicense}`) {
          return Promise.resolve({ 
            data: { 
              status: 'expired',
              licenseNumber: mockLicense,
              manufacturerName: 'Test Company',
              expiryDate: '2023-12-31',
              warnings: []
            } 
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense);

      const licenseCheck = result.find((c: ComplianceCheck) => c.checkId === 'manufacturer_license');
      expect(licenseCheck?.status).toBe('fail');
    });

    it('should skip batch validation when not provided', async () => {
      const result = await service.performComplianceCheck(mockDrugCode, mockLicense);

      const batchCheck = result.find((c: ComplianceCheck) => c.checkId === 'batch_validation');
      expect(batchCheck).toBeUndefined();
    });

    it('should handle expiry warnings correctly', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 60); // 60 days from now

      mockedAxios.get.mockImplementation((url: string) => {
        if (url === `${mockApiUrl}/drugs/${mockDrugCode}`) {
          return Promise.resolve({
            data: {
              status: 'registered',
              drugCode: mockDrugCode,
              registrationNumber: 'REG123',
              manufacturer: 'Test Manufacturer',
              expiryDate: futureDate.toISOString(),
              warnings: []
            }
          });
        }
        if (url === `${mockApiUrl}/manufacturers/${mockLicense}`) {
          return Promise.resolve({ 
            data: { 
              status: 'active',
              licenseNumber: mockLicense,
              manufacturerName: 'Test Company',
              expiryDate: '2025-12-31',
              warnings: []
            } 
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense);

      const expiryCheck = result.find((c: ComplianceCheck) => c.checkId === 'expiry_check');
      expect(expiryCheck?.status).toBe('warning');
    });
  });

  describe('validateBatchNumber', () => {
    const mockDrugCode = 'AB123456CD';
    const mockLicense = 'LIC2023001';

    it('should validate correct batch number formats', async () => {
      const validBatchNumber = 'AB123456';

      mockedAxios.get.mockImplementation((url: string) => {
        if (url.includes('/drugs/')) {
          return Promise.resolve({
            data: { status: 'registered' }
          });
        }
        if (url.includes('/manufacturers/')) {
          return Promise.resolve({
            data: { status: 'active' }
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense, validBatchNumber);

      const batchCheck = result.find((c: ComplianceCheck) => c.checkId === 'batch_validation');
      expect(batchCheck?.status).toBe('pass');
    });

    it('should reject invalid batch number formats', async () => {
      const invalidBatchNumber = 'AB12345'; // too short

      mockedAxios.get.mockImplementation((url: string) => {
        if (url.includes('/drugs/')) {
          return Promise.resolve({
            data: { status: 'registered' }
          });
        }
        if (url.includes('/manufacturers/')) {
          return Promise.resolve({
            data: { status: 'active' }
          });
        }
        return Promise.reject(new Error('Unexpected URL'));
      });

      const result = await service.performComplianceCheck(mockDrugCode, mockLicense, invalidBatchNumber);

      const batchCheck = result.find((c: ComplianceCheck) => c.checkId === 'batch_validation');
      expect(batchCheck?.status).toBe('fail');
    });
  });

  describe('generateComplianceReport', () => {
    it('should generate comprehensive compliance report', () => {
      const mockChecks: ComplianceCheck[] = [
        {
          checkId: 'drug_registration',
          checkName: 'Drug Registration',
          category: 'registration',
          status: 'pass',
          details: 'Drug is registered',
          timestamp: new Date()
        },
        {
          checkId: 'manufacturer_license',
          checkName: 'Manufacturer License',
          category: 'manufacturing',
          status: 'fail',
          details: 'License expired',
          timestamp: new Date()
        },
        {
          checkId: 'safety_check',
          checkName: 'Safety Check',
          category: 'safety',
          status: 'warning',
          details: 'Minor issue',
          timestamp: new Date()
        }
      ];

      const result = service.generateComplianceReport(mockChecks);

      expect(result.summary).toEqual({
        totalChecks: 3,
        passedChecks: 1,
        failedChecks: 1,
        warningChecks: 1,
        complianceRate: 33, // 1/3 * 100 rounded
        criticalFailures: 0 // no safety failures
      });

      expect(result.checks).toEqual(mockChecks);
      expect(result.generatedAt).toBeInstanceOf(Date);
      expect(result.recommendations).toContain('Address all failed compliance checks immediately');
      expect(result.recommendations).toContain('Review and resolve compliance warnings');
    });

    it('should handle all passing checks', () => {
      const mockChecks: ComplianceCheck[] = [
        {
          checkId: 'drug_registration',
          checkName: 'Drug Registration',
          category: 'registration',
          status: 'pass',
          details: 'Drug is registered',
          timestamp: new Date()
        },
        {
          checkId: 'manufacturer_license',
          checkName: 'Manufacturer License',
          category: 'manufacturing',
          status: 'pass',
          details: 'License is active',
          timestamp: new Date()
        }
      ];

      const result = service.generateComplianceReport(mockChecks);

      expect(result.summary.complianceRate).toBe(100);
      expect(result.summary.failedChecks).toBe(0);
      expect(result.summary.warningChecks).toBe(0);
      expect(result.recommendations).toEqual([]);
    });

    it('should identify critical safety failures', () => {
      const mockChecks: ComplianceCheck[] = [
        {
          checkId: 'safety_check',
          checkName: 'Safety Check',
          category: 'safety',
          status: 'fail',
          details: 'Critical safety violation',
          timestamp: new Date()
        }
      ];

      const result = service.generateComplianceReport(mockChecks);

      expect(result.summary.criticalFailures).toBe(1);
      expect(result.recommendations).toContain('URGENT: Address safety-related compliance failures');
    });
  });

  describe('generateRecommendations', () => {
    it('should generate appropriate recommendations based on check results', () => {
      // Access private method through type assertion
      const serviceInstance = service as any;

      const failedChecks: ComplianceCheck[] = [
        {
          checkId: 'safety_check',
          checkName: 'Safety Check',
          category: 'safety',
          status: 'fail',
          details: 'Critical issue',
          timestamp: new Date()
        }
      ];

      const warningChecks: ComplianceCheck[] = [
        {
          checkId: 'warning_check',
          checkName: 'Warning Check',
          category: 'registration',
          status: 'warning',
          details: 'Minor issue',
          timestamp: new Date()
        }
      ];

      const recommendations = serviceInstance.generateRecommendations([...failedChecks, ...warningChecks]);

      expect(recommendations).toContain('Address all failed compliance checks immediately');
      expect(recommendations).toContain('Review and resolve compliance warnings');
      expect(recommendations).toContain('URGENT: Address safety-related compliance failures');
    });

    it('should return empty recommendations for all passing checks', () => {
      const serviceInstance = service as any;

      const passingChecks: ComplianceCheck[] = [
        {
          checkId: 'passing_check',
          checkName: 'Passing Check',
          category: 'registration',
          status: 'pass',
          details: 'All good',
          timestamp: new Date()
        }
      ];

      const recommendations = serviceInstance.generateRecommendations(passingChecks);

      expect(recommendations).toEqual([]);
    });
  });
});