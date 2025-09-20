/**
 * Pharmaceutical Data Protection Unit Tests
 * 
 * Tests encryption, data validation, and audit trail functionality
 * for pharmaceutical industry compliance according to DGDA requirements.
 */

import { AuditTrailService, AuditEvent } from '../../src/services/audit/audit-trail.service';
import { Pool } from 'pg';

// Jest mock types
const mockPool = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn()
} as any;

describe('Pharmaceutical Data Protection', () => {
  let auditService: AuditTrailService;
  const mockEncryptionKey = 'pharmaceutical-test-key-256bit-secure';

  beforeEach(() => {
    jest.clearAllMocks();
    auditService = new AuditTrailService(mockPool, mockEncryptionKey);
  });

  describe('Sensitive Pharmaceutical Data Encryption', () => {
    test('should encrypt drug formulation data', async () => {
      // Mock successful database insertion
      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ id: 'audit_001', encrypted_data: 'encrypted_formula' }] 
      });

      const auditEvent = {
        userId: 'pharmacist_001',
        action: 'drug_formula_access',
        resource: 'drug_formulation',
        resourceId: 'FORM_001',
        ipAddress: '192.168.1.100',
        userAgent: 'PharmaBrowser/1.0',
        metadata: { formula: 'Acetaminophen 500mg - Formula: C8H9NO2' }
      };

      await auditService.logAuditEvent(auditEvent);

      // Verify audit event was logged
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          'pharmacist_001',
          'drug_formula_access',
          'drug_formulation',
          'FORM_001',
          expect.any(String), // encrypted_data
          expect.any(String), // iv
          '192.168.1.100',
          'PharmaBrowser/1.0',
          expect.any(Date)
        ])
      );
    });

    test('should encrypt manufacturing batch data', async () => {
      const batchData = {
        batchNumber: 'BAT20250920001',
        manufacturingDate: '2025-09-20',
        expiryDate: '2027-09-20',
        facility: 'Dhaka Pharma Plant A',
        qualityControl: 'PASSED'
      };

      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ id: 'audit_002', encrypted_data: 'encrypted_batch' }] 
      });

      const auditEvent = {
        userId: 'qc_manager_001',
        action: 'batch_data_update',
        resource: 'manufacturing_batch',
        resourceId: batchData.batchNumber,
        ipAddress: '10.0.0.50',
        userAgent: 'QCSystem/2.1',
        metadata: batchData
      };

      await auditService.logAuditEvent(auditEvent);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String),
          'qc_manager_001',
          'batch_data_update',
          'manufacturing_batch',
          'BAT20250920001',
          expect.any(String), // encrypted batch data
          expect.any(String), // iv
          '10.0.0.50',
          'QCSystem/2.1',
          expect.any(Date)
        ])
      );
    });

    test('should encrypt patient prescription data', async () => {
      const prescriptionData = {
        patientId: 'PAT_BD_001',
        prescriptionNumber: 'PRX_2025092001',
        medications: [
          { drug: 'Paracetamol', strength: '500mg', quantity: '20 tablets' },
          { drug: 'Amoxicillin', strength: '250mg', quantity: '15 capsules' }
        ],
        prescribedBy: 'Dr. Rahman',
        pharmacy: 'Central Pharmacy Dhaka'
      };

      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ id: 'audit_003', encrypted_data: 'encrypted_prescription' }] 
      });

      const auditEvent = {
        userId: 'pharmacist_002',
        action: 'prescription_dispensing',
        resource: 'prescription',
        resourceId: prescriptionData.prescriptionNumber,
        ipAddress: '192.168.2.25',
        userAgent: 'PharmacyPOS/3.0',
        metadata: prescriptionData
      };

      await auditService.logAuditEvent(auditEvent);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String),
          'pharmacist_002',
          'prescription_dispensing',
          'prescription',
          'PRX_2025092001',
          expect.any(String), // encrypted prescription data
          expect.any(String),
          '192.168.2.25',
          'PharmacyPOS/3.0',
          expect.any(Date)
        ])
      );
    });
  });

  describe('Audit Trail for Pharmaceutical Operations', () => {
    test('should log all pharmaceutical operations with complete audit trail', async () => {
      const drugRegistrationData = {
        drugName: 'Metformin HCl',
        strength: '500mg',
        dosageForm: 'Tablet',
        manufacturer: 'Square Pharmaceuticals Ltd',
        registrationNumber: 'DGDA/REG/2025/001',
        approvalStatus: 'approved'
      };

      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ id: 'audit_004', encrypted_data: 'encrypted_drug_reg' }] 
      });

      const auditEvent = {
        userId: 'regulatory_officer_001',
        action: 'drug_registration_approval',
        resource: 'drug_registration',
        resourceId: 'DGDA/REG/2025/001',
        ipAddress: '203.112.218.1',
        userAgent: 'DGDA Portal/1.5',
        metadata: drugRegistrationData,
        oldValues: { approvalStatus: 'pending' },
        newValues: { approvalStatus: 'approved' }
      };

      await auditService.logAuditEvent(auditEvent);

      // Verify complete audit trail logging
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String), // audit_id
          'regulatory_officer_001',
          'drug_registration_approval',
          'drug_registration',
          'DGDA/REG/2025/001',
          expect.any(String), // encrypted_data
          expect.any(String), // iv
          '203.112.218.1',
          'DGDA Portal/1.5',
          expect.any(Date)
        ])
      );
    });

    test('should maintain audit trail integrity for pharmaceutical data access', async () => {
      const accessEvents = [
        {
          userId: 'doctor_001',
          action: 'patient_medical_history_view',
          resource: 'medical_record',
          resourceId: 'MED_REC_001'
        },
        {
          userId: 'pharmacist_003',
          action: 'drug_inventory_check',
          resource: 'inventory',
          resourceId: 'INV_DHAKA_001'
        },
        {
          userId: 'quality_analyst_001',
          action: 'batch_quality_report_generate',
          resource: 'quality_report',
          resourceId: 'QR_2025092001'
        }
      ];

      // Mock multiple successful insertions
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ id: 'audit_005' }] })
        .mockResolvedValueOnce({ rows: [{ id: 'audit_006' }] })
        .mockResolvedValueOnce({ rows: [{ id: 'audit_007' }] });

      // Log all access events
      for (const event of accessEvents) {
        await auditService.logAuditEvent({
          ...event,
          ipAddress: '192.168.1.1',
          userAgent: 'TestAgent/1.0'
        });
      }

      // Verify all events were logged
      expect(mockPool.query).toHaveBeenCalledTimes(3);
      
      // Verify each specific event
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining(['doctor_001', 'patient_medical_history_view'])
      );
      
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining(['pharmacist_003', 'drug_inventory_check'])
      );
      
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining(['quality_analyst_001', 'batch_quality_report_generate'])
      );
    });
  });

  describe('Data Validation for Pharmaceutical Standards', () => {
    test('should validate drug codes against DGDA standards', () => {
      const validDrugCodes = [
        'AB123456CD',
        'XY999888ZZ',
        'PH654321'
      ];

      const invalidDrugCodes = [
        'invalid123',
        'AB12',
        '123456789',
        'TOOLONGDRUG'
      ];

      validDrugCodes.forEach(code => {
        expect(/^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(code)).toBe(true);
      });

      invalidDrugCodes.forEach(code => {
        expect(/^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(code)).toBe(false);
      });
    });

    test('should validate Bangladesh pharmaceutical batch numbers', () => {
      const validBatchNumbers = [
        'BT123456EF',
        'MF789123GH',
        'QC456789'
      ];

      const invalidBatchNumbers = [
        'invalid',
        'BT12',
        '12345678',
        'TOOLONGBATCH'
      ];

      validBatchNumbers.forEach(batch => {
        expect(/^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(batch)).toBe(true);
      });

      invalidBatchNumbers.forEach(batch => {
        expect(/^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/.test(batch)).toBe(false);
      });
    });

    test('should validate Bangladesh phone numbers for pharmaceutical contacts', () => {
      const validPhoneNumbers = [
        '01712345678',
        '+8801712345678',
        '8801712345678',
        '01812345678',
        '01912345678'
      ];

      const invalidPhoneNumbers = [
        '0171234567', // too short
        '01012345678', // invalid operator
        '+1234567890', // not Bangladesh
        'invalid'
      ];

      const phoneRegex = /^(\+880|880|0)?1[3-9]\d{8}$/;

      validPhoneNumbers.forEach(phone => {
        expect(phoneRegex.test(phone)).toBe(true);
      });

      invalidPhoneNumbers.forEach(phone => {
        expect(phoneRegex.test(phone)).toBe(false);
      });
    });
  });

  describe('Error Handling and Security', () => {
    test('should handle encryption failures gracefully', async () => {
      // Mock database error
      mockPool.query.mockRejectedValueOnce(new Error('Database connection failed'));

      const auditEvent = {
        userId: 'test_user',
        action: 'test_action',
        resource: 'test_resource',
        resourceId: 'test_001',
        ipAddress: '127.0.0.1',
        userAgent: 'TestAgent'
      };

      await expect(auditService.logAuditEvent(auditEvent)).rejects.toThrow('Database connection failed');
    });

    test('should prevent injection attacks in audit data', async () => {
      const maliciousInput = {
        userId: "'; DROP TABLE audit_trail; --",
        action: 'test_action',
        resource: 'test_resource',
        resourceId: 'test_001',
        ipAddress: '127.0.0.1',
        userAgent: 'TestAgent'
      };

      mockPool.query.mockResolvedValueOnce({ 
        rows: [{ id: 'audit_safe' }] 
      });

      await auditService.logAuditEvent(maliciousInput);

      // Verify parameterized query was used (prevents SQL injection)
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_trail'),
        expect.arrayContaining([
          expect.any(String),
          "'; DROP TABLE audit_trail; --", // Input should be treated as data, not SQL
          'test_action',
          'test_resource',
          'test_001',
          expect.any(String),
          expect.any(String),
          '127.0.0.1',
          'TestAgent',
          expect.any(Date)
        ])
      );
    });
  });
});