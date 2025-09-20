import { AuditTrailService } from '../../src/services/audit/audit-trail.service';
// import { EncryptionService } from '../../src/services/encryption/encryption.service';
import { RegulatoryValidationService, ComplianceCheck } from '../../src/services/validation/regulatory-validation.service';
import axios from 'axios';

// Mock dependencies
jest.mock('axios');
const mockedAxios = axios as any;

// Mock database
const mockDatabase = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn()
};

describe('PharmaFlow CRM - Compliance Monitoring Integration Tests', () => {
  let auditService: AuditTrailService;
  let regulatoryService: RegulatoryValidationService;

  const mockConfig = {
    dgdaApiUrl: 'https://api.dgda.gov.bd/v1',
    dgdaApiKey: 'test-dgda-api-key',
    encryptionKey: 'test-encryption-key-32-characters!',
    auditKey: 'test-audit-key-32-characters-long!'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Initialize services
    // encryptionService = new EncryptionService(mockConfig.encryptionKey, mockConfig.auditKey);
    auditService = new AuditTrailService(mockDatabase as any, mockConfig.auditKey);
    regulatoryService = new RegulatoryValidationService(mockConfig.dgdaApiUrl, mockConfig.dgdaApiKey);

    // Setup database mock
    mockDatabase.query.mockResolvedValue({ rows: [], rowCount: 0 });
  });

  describe('Compliance Monitoring Workflow Integration', () => {
    it('should perform complete compliance monitoring with audit logging', async () => {
      // Mock DGDA API responses for successful compliance check
      mockedAxios.get
        .mockResolvedValueOnce({
          data: {
            status: 'registered',
            drugCode: 'AB123456CD',
            registrationNumber: 'REG2023001',
            manufacturer: 'PharmaCorp Ltd',
            expiryDate: '2025-12-31',
            warnings: []
          }
        })
        .mockResolvedValueOnce({
          data: {
            status: 'active',
            licenseNumber: 'LIC2023001',
            manufacturerName: 'PharmaCorp Ltd',
            expiryDate: '2025-12-31',
            warnings: []
          }
        });

      // Mock audit trail database insertion
      mockDatabase.query.mockResolvedValueOnce({
        rows: [{ 
          audit_id: 'audit_12345',
          user_id: 'user_001',
          action: 'compliance_monitoring',
          resource: 'drug_AB123456CD',
          timestamp: new Date()
        }],
        rowCount: 1
      });

      const drugCode = 'AB123456CD';
      const manufacturerLicense = 'LIC2023001';
      const userId = 'user_001';
      const batchNumber = 'BT123456EF';

      // Step 1: Perform compliance check
      const complianceResult = await regulatoryService.performComplianceCheck(
        drugCode, 
        manufacturerLicense, 
        batchNumber
      );

      // Step 2: Log compliance check activity
      await auditService.logAuditEvent({
        userId,
        action: 'compliance_monitoring',
        resource: `drug_${drugCode}`,
        resourceId: drugCode,
        metadata: {
          drugCode,
          manufacturerLicense,
          batchNumber,
          complianceChecks: complianceResult.length,
          checksStatus: complianceResult.map((check: ComplianceCheck) => ({ id: check.checkId, status: check.status }))
        },
        oldValues: {
          manufacturerDetails: 'PharmaCorp Ltd',
          registrationNumber: 'REG2023001'
        },
        ipAddress: '192.168.1.100',
        userAgent: 'PharmaFlow-Web/1.0'
      });

      // Verify compliance check results
      expect(complianceResult).toHaveLength(4); // drug, manufacturer, batch, expiry checks
      expect(complianceResult.every((check: ComplianceCheck) => check.status === 'pass')).toBe(true);

      // Verify DGDA API calls
      expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      expect(mockedAxios.get).toHaveBeenNthCalledWith(1, 
        `${mockConfig.dgdaApiUrl}/drugs/${drugCode}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockConfig.dgdaApiKey}`
          })
        })
      );

      // Verify audit logging
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          userId,
          'compliance_monitoring',
          `drug_${drugCode}`,
          drugCode, // resourceId
          expect.any(Date), // timestamp
          '192.168.1.100',
          'PharmaFlow-Web/1.0',
          expect.any(String), // old_values (encrypted)
          null, // new_values
          expect.any(String) // metadata (encrypted)
        ])
      );
    });

    it('should handle compliance failures with comprehensive audit logging', async () => {
      // Mock DGDA API responses for failed compliance
      mockedAxios.get
        .mockResolvedValueOnce({
          data: {
            status: 'not_registered',
            drugCode: 'INVALID123',
            registrationNumber: null,
            manufacturer: null,
            expiryDate: null,
            warnings: ['Drug not found in DGDA registry']
          }
        })
        .mockResolvedValueOnce({
          data: {
            status: 'expired',
            licenseNumber: 'EXPIRED001',
            manufacturerName: 'Expired Pharma',
            expiryDate: '2023-01-01',
            warnings: ['License has expired']
          }
        });

      // Mock audit trail database insertion
      mockDatabase.query.mockResolvedValueOnce({
        rows: [{ 
          audit_id: 'audit_67890',
          user_id: 'user_002',
          action: 'compliance_failure',
          resource: 'drug_INVALID123',
          timestamp: new Date()
        }],
        rowCount: 1
      });

      const drugCode = 'INVALID123';
      const manufacturerLicense = 'EXPIRED001';
      const userId = 'user_002';

      // Step 1: Perform compliance check (should fail)
      const complianceResult = await regulatoryService.performComplianceCheck(
        drugCode, 
        manufacturerLicense
      );

      // Step 2: Log compliance failure with details
      const failedChecks = complianceResult.filter((check: ComplianceCheck) => check.status === 'fail');
      
      await auditService.logAuditEvent({
        userId,
        action: 'compliance_failure',
        resource: `drug_${drugCode}`,
        resourceId: drugCode,
        metadata: {
          drugCode,
          manufacturerLicense,
          totalChecks: complianceResult.length,
          failedChecks: failedChecks.length,
          failures: failedChecks.map((check: ComplianceCheck) => ({
            checkId: check.checkId,
            checkName: check.checkName,
            category: check.category,
            details: check.details
          }))
        },
        oldValues: {
          complianceViolations: failedChecks.map((check: ComplianceCheck) => check.details),
          regulatoryWarnings: ['Drug not registered', 'License expired']
        },
        ipAddress: '192.168.1.101',
        userAgent: 'PharmaFlow-Web/1.0'
      });

      // Verify compliance check failed appropriately
      expect(complianceResult).toHaveLength(2); // drug and manufacturer checks only
      expect(failedChecks).toHaveLength(2); // both checks should fail
      
      const drugCheck = complianceResult.find((check: ComplianceCheck) => check.checkId === 'drug_registration');
      const licenseCheck = complianceResult.find((check: ComplianceCheck) => check.checkId === 'manufacturer_license');
      
      expect(drugCheck?.status).toBe('fail');
      expect(licenseCheck?.status).toBe('fail');

      // Verify audit logging for compliance failure
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          userId,
          'compliance_failure',
          `drug_${drugCode}`,
          expect.any(String), // encrypted details
          expect.any(String), // encrypted sensitive data
          '192.168.1.101',
          'PharmaFlow-Web/1.0',
          expect.any(Date)
        ])
      );
    });

    it('should monitor batch-level compliance with expiry warnings', async () => {
      // Mock DGDA API responses with expiry warnings
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 45); // 45 days from now (warning zone)

      mockedAxios.get
        .mockResolvedValueOnce({
          data: {
            status: 'registered',
            drugCode: 'AB789012CD',
            registrationNumber: 'REG2023002',
            manufacturer: 'WarningPharma Ltd',
            expiryDate: expiryDate.toISOString(),
            warnings: ['Expiring soon']
          }
        })
        .mockResolvedValueOnce({
          data: {
            status: 'active',
            licenseNumber: 'LIC2023002',
            manufacturerName: 'WarningPharma Ltd',
            expiryDate: '2025-12-31',
            warnings: []
          }
        });

      // Mock audit trail database insertion
      mockDatabase.query.mockResolvedValueOnce({
        rows: [{ 
          audit_id: 'audit_11111',
          user_id: 'user_003',
          action: 'compliance_warning',
          resource: 'batch_WARNING123',
          timestamp: new Date()
        }],
        rowCount: 1
      });

      const drugCode = 'AB789012CD';
      const manufacturerLicense = 'LIC2023002';
      const batchNumber = 'WARNING123';
      const userId = 'user_003';

      // Step 1: Perform compliance check with batch
      const complianceResult = await regulatoryService.performComplianceCheck(
        drugCode, 
        manufacturerLicense, 
        batchNumber
      );

      // Step 2: Check for warnings
      const warningChecks = complianceResult.filter((check: ComplianceCheck) => check.status === 'warning');
      
      // Step 3: Log compliance warning
      if (warningChecks.length > 0) {
        await auditService.logAuditEvent({
          userId,
          action: 'compliance_warning',
          resource: `batch_${batchNumber}`,
          resourceId: batchNumber,
          metadata: {
            drugCode,
            batchNumber,
            manufacturerLicense,
            warnings: warningChecks.map((check: ComplianceCheck) => ({
              checkId: check.checkId,
              checkName: check.checkName,
              category: check.category,
              details: check.details
            }))
          },
          oldValues: {
            expiryDate: expiryDate.toISOString(),
            registrationDetails: 'REG2023002'
          },
          ipAddress: '192.168.1.102',
          userAgent: 'PharmaFlow-Batch/1.0'
        });
      }

      // Verify compliance result includes expiry warning
      expect(complianceResult).toHaveLength(4); // drug, manufacturer, batch, expiry checks
      expect(warningChecks).toHaveLength(1); // expiry warning
      
      const expiryCheck = complianceResult.find((check: ComplianceCheck) => check.checkId === 'expiry_check');
      expect(expiryCheck?.status).toBe('warning');
      expect(expiryCheck?.details).toContain('45 days');

      // Verify warning audit logging
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          userId,
          'compliance_warning',
          `batch_${batchNumber}`,
          expect.any(String), // encrypted details
          expect.any(String), // encrypted sensitive data
          '192.168.1.102',
          'PharmaFlow-Batch/1.0',
          expect.any(Date)
        ])
      );
    });

    it('should generate compliance report with audit trail retrieval', async () => {
      // Mock audit trail retrieval for compliance report - matches actual service method
      const mockAuditGroupedData = [
        {
          action: 'compliance_monitoring',
          resource: 'drug_AB123456CD',
          count: '1',
          unique_users: '1'
        },
        {
          action: 'compliance_failure', 
          resource: 'drug_INVALID123',
          count: '1',
          unique_users: '1'
        },
        {
          action: 'compliance_warning',
          resource: 'batch_WARNING123', 
          count: '1',
          unique_users: '1'
        }
      ];

      mockDatabase.query.mockResolvedValueOnce({
        rows: mockAuditGroupedData,
        rowCount: mockAuditGroupedData.length
      });

      const startDate = new Date('2025-09-15T00:00:00Z');
      const endDate = new Date('2025-09-15T23:59:59Z');

      // Generate compliance report from audit trail
      const complianceReport = await auditService.getComplianceReport(startDate, endDate);

      // Verify compliance report structure matches actual service implementation
      expect(complianceReport).toHaveProperty('totalEvents', 3);
      expect(complianceReport).toHaveProperty('period');
      expect(complianceReport.period).toEqual({ startDate, endDate });
      
      expect(complianceReport).toHaveProperty('summary');
      expect(complianceReport.summary).toEqual(mockAuditGroupedData);

      // Verify database query for compliance report matches actual implementation
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        expect.arrayContaining([startDate, endDate])
      );
    });
  });

  describe('Cross-Service Error Handling Integration', () => {
    it('should handle DGDA API failures with audit logging', async () => {
      // Mock DGDA API failure
      mockedAxios.get.mockRejectedValueOnce(new Error('DGDA API unavailable'));

      // Mock audit trail database insertion for error  
      mockDatabase.query.mockResolvedValueOnce({
        rows: [{ 
          audit_id: 'audit_error_001',
          user_id: 'user_004',
          action: 'compliance_error',
          resource: 'dgda_api',
          timestamp: new Date()
        }],
        rowCount: 1
      });

      const drugCode = 'AB123456CD';
      const userId = 'user_004';

      // Perform validation that handles API failure gracefully
      const validationResult = await regulatoryService.validateDrugRegistration(drugCode);

      // Verify API failure was handled properly
      expect(validationResult.isValid).toBe(false);
      expect(validationResult.errors).toContain('Failed to validate drug registration: DGDA API unavailable');

      // Manually test audit logging for the error scenario
      await auditService.logAuditEvent({
        userId,
        action: 'compliance_error',
        resource: 'dgda_api',
        resourceId: 'dgda_api_service',
        metadata: {
          error: 'DGDA API unavailable',
          drugCode,
          failedOperation: 'validateDrugRegistration'
        },
        oldValues: {
          errorDetails: 'DGDA API unavailable'
        },
        ipAddress: '192.168.1.103',
        userAgent: 'PharmaFlow-Web/1.0'
      });

      // Verify error was logged in audit trail
      expect(mockDatabase.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          userId,
          'compliance_error',
          'dgda_api',
          expect.any(String), // encrypted details
          expect.any(String), // encrypted sensitive data
          '192.168.1.103',
          'PharmaFlow-Web/1.0',
          expect.any(Date)
        ])
      );
    });

    it('should handle database failures during audit logging', async () => {
      // Mock successful DGDA API response
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: 'registered',
          drugCode: 'AB123456CD',
          registrationNumber: 'REG2023001',
          manufacturer: 'PharmaCorp Ltd',
          expiryDate: '2025-12-31',
          warnings: []
        }
      });

      const drugCode = 'AB123456CD';
      const manufacturerLicense = 'LIC2023001';
      const userId = 'user_005';

      // Perform compliance check (should succeed)
      const complianceResult = await regulatoryService.performComplianceCheck(
        drugCode, 
        manufacturerLicense
      );

      // Mock database failure for audit logging specifically
      mockDatabase.query.mockRejectedValueOnce(new Error('Database connection failed'));

      // Attempt to log audit event (should handle database error gracefully)
      let auditError = null;
      try {
        await auditService.logAuditEvent({
          userId,
          action: 'compliance_monitoring',
          resource: `drug_${drugCode}`,
          resourceId: drugCode,
          metadata: { drugCode, status: 'success' },
          ipAddress: '192.168.1.104',
          userAgent: 'PharmaFlow-Web/1.0'
        });
      } catch (error) {
        auditError = error;
      }

      // Verify compliance check succeeded despite audit failure
      expect(complianceResult).toBeDefined();
      expect(complianceResult.length).toBeGreaterThan(0);

      // Verify audit error was captured
      expect(auditError).toBeInstanceOf(Error);
      expect((auditError as Error).message).toContain('Database connection failed');
    });
  });
});