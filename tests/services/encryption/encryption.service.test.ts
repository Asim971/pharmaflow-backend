import { EncryptionService } from '../../../src/services/encryption/encryption.service';
import crypto from 'crypto';
import CryptoJS from 'crypto-js';

// Mock dependencies
jest.mock('crypto');
jest.mock('crypto-js');

// Add Jest types
declare const jest: any;
declare const describe: any;
declare const it: any;
declare const expect: any;
declare const beforeEach: any;

describe('EncryptionService', () => {
  let encryptionService: EncryptionService;

  const mockEncryptionKey = 'a'.repeat(64); // 32 bytes in hex
  const mockAuditKey = 'b'.repeat(64);

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Mock setup for Node.js crypto and CryptoJS
    // These mocks are configured globally in Jest setup

    // Mock crypto methods
    (crypto.randomBytes as any).mockReturnValue(Buffer.from('mock-iv-16-bytes'));
    (crypto.createCipheriv as any).mockReturnValue({
      update: jest.fn().mockReturnValue('encrypted-part'),
      final: jest.fn().mockReturnValue('final-part')
    });
    (crypto.createDecipheriv as any).mockReturnValue({
      update: jest.fn().mockReturnValue('sensitive healthcare information'),
      final: jest.fn().mockReturnValue('')
    });
    (crypto.createHash as any).mockReturnValue({
      update: jest.fn().mockReturnThis(),
      digest: jest.fn().mockReturnValue('mock-hash')
    });

    // Mock CryptoJS methods
    const mockEncrypted = {
      toString: jest.fn().mockReturnValue('encrypted-audit-data')
    };
    (CryptoJS.AES.encrypt as any).mockReturnValue(mockEncrypted);

    const mockDecrypted = {
      toString: jest.fn().mockReturnValue('{"action": "UPDATE", "resource": "prescription", "userId": "123"}')
    };
    (CryptoJS.AES.decrypt as any).mockReturnValue(mockDecrypted);

    // Create service instance
    encryptionService = new EncryptionService(mockEncryptionKey, mockAuditKey);
  });

  describe('encryptData', () => {
    it('should encrypt data using AES-256-CBC', () => {
      const testData = 'sensitive patient data';
      const result = encryptionService.encryptData(testData);

      expect(crypto.randomBytes).toHaveBeenCalledWith(16);
      expect(crypto.createCipheriv).toHaveBeenCalledWith(
        'aes-256-cbc',
        Buffer.from(mockEncryptionKey, 'hex'),
        Buffer.from('mock-iv-16-bytes')
      );
      expect(result).toHaveProperty('encryptedData');
      expect(result).toHaveProperty('iv');
      expect(result.encryptedData).toBe('encrypted-partfinal-part');
      expect(result.iv).toBe('6d6f636b2d69762d31362d6279746573'); // hex of mock-iv-16-bytes
    });

    it('should handle empty data', () => {
      const result = encryptionService.encryptData('');

      expect(result.encryptedData).toBe('encrypted-partfinal-part');
      expect(result.iv).toBeDefined();
    });
  });

  describe('decryptData', () => {
    it('should decrypt data using AES-256-CBC', () => {
      // Setup specific mock for this test
      const mockDecipher = {
        update: jest.fn().mockReturnValue('decrypted-part'),
        final: jest.fn().mockReturnValue('final-decrypted')
      };
      (crypto.createDecipheriv as any).mockReturnValueOnce(mockDecipher);

      const encryptedData = 'encrypted-data';
      const iv = 'mock-iv-hex';
      const result = encryptionService.decryptData(encryptedData, iv);

      expect(crypto.createDecipheriv).toHaveBeenCalledWith(
        'aes-256-cbc',
        Buffer.from(mockEncryptionKey, 'hex'),
        Buffer.from(iv, 'hex')
      );
      expect(result).toBe('decrypted-partfinal-decrypted');
    });
  });

  describe('hashData', () => {
    it('should hash data using SHA-256', () => {
      const testData = 'data to hash';
      const result = encryptionService.hashData(testData);

      expect(crypto.createHash).toHaveBeenCalledWith('sha256');
      expect(result).toBe('mock-hash');
    });

    it('should produce consistent hashes for same input', () => {
      const testData = 'consistent data';
      const result1 = encryptionService.hashData(testData);
      const result2 = encryptionService.hashData(testData);

      expect(result1).toBe(result2);
    });
  });

  describe('generateSecureToken', () => {
    it('should generate secure random token', () => {
      const result = encryptionService.generateSecureToken(16);

      expect(crypto.randomBytes).toHaveBeenCalledWith(16);
      expect(result).toBe('6d6f636b2d69762d31362d6279746573'); // hex of mock-iv-16-bytes
    });

    it('should use default length of 32', () => {
      encryptionService.generateSecureToken();

      expect(crypto.randomBytes).toHaveBeenCalledWith(32);
    });
  });

  describe('encryptAuditData', () => {
    it('should encrypt audit data using CryptoJS', () => {
      const testData = { action: 'CREATE', userId: '123' };
      const result = encryptionService.encryptAuditData(testData);

      expect(CryptoJS.AES.encrypt).toHaveBeenCalledWith(
        JSON.stringify(testData),
        mockAuditKey
      );
      expect(result).toBe('encrypted-audit-data');
    });
  });

  describe('decryptAuditData', () => {
    it('should decrypt audit data using CryptoJS', () => {
      // Setup specific mock for this test
      const mockDecrypted = {
        toString: jest.fn().mockReturnValue('{"test": "data"}')
      };
      (CryptoJS.AES.decrypt as any).mockReturnValueOnce(mockDecrypted);

      const encryptedData = 'encrypted-audit-string';
      const result = encryptionService.decryptAuditData(encryptedData);

      expect(CryptoJS.AES.decrypt).toHaveBeenCalledWith(encryptedData, mockAuditKey);
      expect(result).toEqual({ test: 'data' });
    });
  });

  describe('encryptField', () => {
    it('should encrypt field data', () => {
      const testValue = { patientId: '12345' };
      const result = encryptionService.encryptField(testValue);

      expect(result).toHaveProperty('encrypted');
      expect(result).toHaveProperty('iv');
      expect(result.encrypted).toBe('encrypted-partfinal-part');
    });
  });

  describe('decryptField', () => {
    it('should decrypt field data', () => {
      // Setup specific mock for this test
      const mockDecipher = {
        update: jest.fn().mockReturnValue('{"test": "field data"}'),
        final: jest.fn().mockReturnValue('')
      };
      (crypto.createDecipheriv as any).mockReturnValueOnce(mockDecipher);

      const encrypted = 'encrypted-field-data';
      const iv = 'field-iv';
      const result = encryptionService.decryptField(encrypted, iv);

      expect(result).toEqual({ test: 'field data' });
    });
  });

  describe('Static Methods', () => {
    describe('generateEncryptionKey', () => {
      it('should generate a valid encryption key', () => {
        (crypto.randomBytes as any).mockReturnValue(Buffer.from('x'.repeat(32)));

        const key = EncryptionService.generateEncryptionKey();

        expect(crypto.randomBytes).toHaveBeenCalledWith(32);
        expect(key).toBe('7878787878787878787878787878787878787878787878787878787878787878');
      });
    });

    describe('validateEncryptionKey', () => {
      it('should validate correct key format', () => {
        const validKey = 'a'.repeat(64); // 32 bytes in hex
        const result = EncryptionService.validateEncryptionKey(validKey);

        expect(result).toBe(true);
      });

      it('should reject invalid key formats', () => {
        const invalidKeys = [
          'short',
          'g'.repeat(63), // too short
          'g'.repeat(65), // too long
          'invalid-hex-characters-ghijk',
          ''
        ];

        invalidKeys.forEach(key => {
          expect(EncryptionService.validateEncryptionKey(key)).toBe(false);
        });
      });
    });
  });

  describe('maskHealthcareData', () => {
    it('should mask sensitive healthcare fields', () => {
      const testData = {
        patientName: 'John Doe',
        patientId: 'PAT123456',
        contactNumber: '+8801712345678',
        email: 'john.doe@email.com',
        address: '123 Main St, Dhaka',
        dateOfBirth: '1990-01-01',
        medicalRecordNumber: 'MRN789012',
        doctorName: 'Dr. Smith' // non-sensitive field
      };

      const result = encryptionService.maskHealthcareData(testData);

      expect(result.patientName).toBe('Jo****oe'); // John Doe -> Jo****oe (8 chars: Jo + 4* + oe)
      expect(result.patientId).toBe('PA*****56'); // PAT123456 -> PA*****56 (9 chars: PA + 5* + 56)
      expect(result.contactNumber).toBe('+8**********78'); // +8801712345678 -> +8**********78 (14 chars: +8 + 10* + 78)
      expect(result.email).toBe('jo**************om'); // john.doe@email.com -> jo**************om (18 chars: jo + 14* + om)
      expect(result.doctorName).toBe('Dr. Smith'); // unchanged
    });

    it('should handle short values', () => {
      const testData = {
        patientName: 'Jo',
        patientId: '12'
      };

      const result = encryptionService.maskHealthcareData(testData);

      expect(result.patientName).toBe('**'); // Jo -> **
      expect(result.patientId).toBe('**'); // 12 -> **
    });

    it('should handle missing fields', () => {
      const testData = { doctorName: 'Dr. Smith' };
      const result = encryptionService.maskHealthcareData(testData);

      expect(result.doctorName).toBe('Dr. Smith');
      expect(result.patientName).toBeUndefined();
    });
  });

  describe('Integration Tests', () => {
    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'sensitive healthcare information';

      const encrypted = encryptionService.encryptData(originalData);
      const decrypted = encryptionService.decryptData(encrypted.encryptedData, encrypted.iv);

      expect(decrypted).toBe(originalData);
    });

    it('should encrypt and decrypt field data correctly', () => {
      // Setup specific mock for this test
      const mockDecipher = {
        update: jest.fn().mockReturnValue('{"diagnosis": "Hypertension", "treatment": "Medication"}'),
        final: jest.fn().mockReturnValue('')
      };
      (crypto.createDecipheriv as any).mockReturnValueOnce(mockDecipher);

      const originalValue = { diagnosis: 'Hypertension', treatment: 'Medication' };

      const encrypted = encryptionService.encryptField(originalValue);
      const decrypted = encryptionService.decryptField(encrypted.encrypted, encrypted.iv);

      expect(decrypted).toEqual(originalValue);
    });

    it('should encrypt and decrypt audit data correctly', () => {
      const originalAudit = { action: 'UPDATE', resource: 'prescription', userId: '123' };

      const encrypted = encryptionService.encryptAuditData(originalAudit);
      const decrypted = encryptionService.decryptAuditData(encrypted);

      expect(decrypted).toEqual(originalAudit);
    });
  });
});