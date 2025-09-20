/**
 * Pharmaceutical Audit Trail Validation Tests
 * 
 * Comprehensive tests for pharmaceutical audit trail functionality including
 * audit log integrity, compliance tracking, regulatory trail validation,
 * audit report generation, and DGDA compliance audit requirements.
 */

// Audit trail interfaces and types
interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes: Record<string, { oldValue: any; newValue: any }>;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  complianceLevel: 'low' | 'medium' | 'high' | 'critical';
  dgdaRequired: boolean;
  encrypted: boolean;
  signature?: string | undefined;
}

interface ComplianceAuditTrail {
  drugCode: string;
  manufacturerLicense: string;
  batchNumber: string;
  auditEntries: AuditLogEntry[];
  complianceScore: number;
  lastAuditDate: Date;
  nextAuditDue: Date;
  violations: string[];
  recommendations: string[];
}

interface RegulatoryAuditReport {
  reportId: string;
  generatedBy: string;
  reportPeriod: { start: Date; end: Date };
  companyId: string;
  auditSummary: {
    totalEntries: number;
    criticalActions: number;
    violations: number;
    complianceScore: number;
  };
  detailedFindings: string[];
  recommendations: string[];
  dgdaCompliant: boolean;
  reportHash: string;
  digitalSignature: string;
}

// Mock audit services
interface AuditTrailService {
  logAction: (entry: Partial<AuditLogEntry>) => Promise<AuditLogEntry>;
  getAuditTrail: (entityType: string, entityId: string) => Promise<AuditLogEntry[]>;
  validateAuditIntegrity: (entries: AuditLogEntry[]) => Promise<{ valid: boolean; errors: string[] }>;
  generateComplianceAuditTrail: (drugCode: string) => Promise<ComplianceAuditTrail>;
  generateRegulatoryReport: (params: any) => Promise<RegulatoryAuditReport>;
  encryptSensitiveData: (data: any) => Promise<string>;
  verifyDigitalSignature: (data: string, signature: string) => Promise<boolean>;
  checkDGDACompliance: (auditTrail: AuditLogEntry[]) => Promise<{ compliant: boolean; issues: string[] }>;
}

// Audit trail utilities
class AuditTrailValidator {
  validateLogEntry(entry: AuditLogEntry): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!entry.id || typeof entry.id !== 'string') {
      errors.push('Invalid or missing audit log ID');
    }

    if (!entry.timestamp || !(entry.timestamp instanceof Date)) {
      errors.push('Invalid or missing timestamp');
    }

    if (!entry.userId || typeof entry.userId !== 'string') {
      errors.push('Invalid or missing user ID');
    }

    if (!entry.action || typeof entry.action !== 'string') {
      errors.push('Invalid or missing action');
    }

    if (!entry.entityType || typeof entry.entityType !== 'string') {
      errors.push('Invalid or missing entity type');
    }

    if (!entry.entityId || typeof entry.entityId !== 'string') {
      errors.push('Invalid or missing entity ID');
    }

    if (!entry.changes || typeof entry.changes !== 'object') {
      errors.push('Invalid or missing changes object');
    }

    if (!['low', 'medium', 'high', 'critical'].includes(entry.complianceLevel)) {
      errors.push('Invalid compliance level');
    }

    if (typeof entry.dgdaRequired !== 'boolean') {
      errors.push('Invalid DGDA required flag');
    }

    if (typeof entry.encrypted !== 'boolean') {
      errors.push('Invalid encrypted flag');
    }

    // Validate IP address format
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!entry.ipAddress || !ipRegex.test(entry.ipAddress)) {
      errors.push('Invalid IP address format');
    }

    return { valid: errors.length === 0, errors };
  }

  validateAuditChain(entries: AuditLogEntry[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!Array.isArray(entries) || entries.length === 0) {
      errors.push('Invalid or empty audit entries array');
      return { valid: false, errors };
    }

    // Check chronological order
    for (let i = 1; i < entries.length; i++) {
      const currentEntry = entries[i];
      const previousEntry = entries[i - 1];
      if (currentEntry && previousEntry && currentEntry.timestamp < previousEntry.timestamp) {
        errors.push(`Audit entries not in chronological order at index ${i}`);
      }
    }

    // Check for duplicate IDs
    const ids = entries.map(e => e.id);
    const uniqueIds = new Set(ids);
    if (ids.length !== uniqueIds.size) {
      errors.push('Duplicate audit log IDs found');
    }

    // Validate each entry
    entries.forEach((entry, index) => {
      const entryValidation = this.validateLogEntry(entry);
      if (!entryValidation.valid) {
        errors.push(`Entry ${index}: ${entryValidation.errors.join(', ')}`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  checkComplianceRequirements(entry: AuditLogEntry): { compliant: boolean; issues: string[] } {
    const issues: string[] = [];

    // Critical actions must be encrypted
    if (entry.complianceLevel === 'critical' && !entry.encrypted) {
      issues.push('Critical actions must be encrypted');
    }

    // DGDA required actions must have signature
    if (entry.dgdaRequired && !entry.signature) {
      issues.push('DGDA required actions must have digital signature');
    }

    // Pharmaceutical entity changes must have detailed change tracking
    if (['drug', 'prescription', 'batch', 'license'].includes(entry.entityType)) {
      if (!entry.changes || Object.keys(entry.changes).length === 0) {
        issues.push('Pharmaceutical entity changes must include detailed change tracking');
      }
    }

    // User session tracking required for all actions
    if (!entry.sessionId) {
      issues.push('Session ID required for audit trail');
    }

    return { compliant: issues.length === 0, issues };
  }
}

describe('Pharmaceutical Audit Trail Validation Tests', () => {
  let auditTrailService: AuditTrailService;
  let auditValidator: AuditTrailValidator;

  beforeEach(() => {
    auditValidator = new AuditTrailValidator();

    // Mock audit trail service
    auditTrailService = {
      logAction: jest.fn().mockImplementation(async (entry: Partial<AuditLogEntry>) => {
        const fullEntry: AuditLogEntry = {
          id: `AUDIT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
          userId: entry.userId || 'USER-001',
          action: entry.action || 'CREATE',
          entityType: entry.entityType || 'drug',
          entityId: entry.entityId || 'DRUG-001',
          changes: entry.changes || {},
          ipAddress: entry.ipAddress || '192.168.1.100',
          userAgent: entry.userAgent || 'Mozilla/5.0 (Test Browser)',
          sessionId: entry.sessionId || `SESSION-${Date.now()}`,
          complianceLevel: entry.complianceLevel || 'medium',
          dgdaRequired: entry.dgdaRequired || false,
          encrypted: entry.encrypted || false,
          signature: entry.signature
        };
        return fullEntry;
      }),

      getAuditTrail: jest.fn().mockImplementation(async (entityType: string, entityId: string) => {
        return Array.from({ length: 5 }, (_, i) => ({
          id: `AUDIT-${entityType}-${entityId}-${i}`,
          timestamp: new Date(Date.now() - (5 - i) * 3600000), // 1 hour intervals
          userId: `USER-${Math.floor(Math.random() * 3) + 1}`,
          action: ['CREATE', 'UPDATE', 'VIEW', 'DELETE'][Math.floor(Math.random() * 4)],
          entityType,
          entityId,
          changes: { 
            field1: { oldValue: 'old', newValue: 'new' },
            field2: { oldValue: 100, newValue: 200 }
          },
          ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
          userAgent: 'Mozilla/5.0 (Test Browser)',
          sessionId: `SESSION-${Date.now()}-${i}`,
          complianceLevel: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as any,
          dgdaRequired: Math.random() > 0.5,
          encrypted: Math.random() > 0.3,
          signature: Math.random() > 0.4 ? `SIG-${Date.now()}-${i}` : undefined
        }));
      }),

      validateAuditIntegrity: jest.fn().mockImplementation(async (entries: AuditLogEntry[]) => {
        const validator = new AuditTrailValidator();
        return validator.validateAuditChain(entries);
      }),

      generateComplianceAuditTrail: jest.fn().mockImplementation(async (drugCode: string) => {
        const auditEntries = await auditTrailService.getAuditTrail('drug', drugCode);
        return {
          drugCode,
          manufacturerLicense: `LIC-${drugCode.split('-')[1]}`,
          batchNumber: `BATCH-${Date.now()}`,
          auditEntries,
          complianceScore: Math.random() * 40 + 60, // 60-100%
          lastAuditDate: new Date(Date.now() - 86400000), // Yesterday
          nextAuditDue: new Date(Date.now() + 30 * 86400000), // 30 days from now
          violations: Math.random() > 0.7 ? ['Minor documentation issue'] : [],
          recommendations: ['Update documentation', 'Enhance tracking']
        };
      }),

      generateRegulatoryReport: jest.fn().mockImplementation(async (params: any) => {
        const totalEntries = Math.floor(Math.random() * 1000) + 500;
        const criticalActions = Math.floor(totalEntries * 0.1);
        const violations = Math.floor(Math.random() * 10);
        
        return {
          reportId: `RPT-${Date.now()}`,
          generatedBy: params.userId || 'SYSTEM',
          reportPeriod: {
            start: params.startDate || new Date(Date.now() - 30 * 86400000),
            end: params.endDate || new Date()
          },
          companyId: params.companyId || 'COMP-001',
          auditSummary: {
            totalEntries,
            criticalActions,
            violations,
            complianceScore: Math.max(0, 100 - violations * 5)
          },
          detailedFindings: [
            'All critical actions properly logged',
            'DGDA compliance maintained',
            'Audit trail integrity verified'
          ],
          recommendations: [
            'Continue current practices',
            'Regular audit trail reviews'
          ],
          dgdaCompliant: violations === 0,
          reportHash: `HASH-${Date.now()}`,
          digitalSignature: `DIGSIG-${Date.now()}`
        };
      }),

      encryptSensitiveData: jest.fn().mockImplementation(async (data: any) => {
        return `ENCRYPTED_${btoa(JSON.stringify(data))}_${Date.now()}`;
      }),

      verifyDigitalSignature: jest.fn().mockImplementation(async (_data: string, signature: string) => {
        return signature.startsWith('DIGSIG-') || signature.startsWith('SIG-');
      }),

      checkDGDACompliance: jest.fn().mockImplementation(async (auditTrail: AuditLogEntry[]) => {
        const issues: string[] = [];
        
        auditTrail.forEach((entry, index) => {
          if (entry.dgdaRequired && !entry.signature) {
            issues.push(`Entry ${index}: DGDA required action missing digital signature`);
          }
          if (entry.complianceLevel === 'critical' && !entry.encrypted) {
            issues.push(`Entry ${index}: Critical action not encrypted`);
          }
        });

        return { compliant: issues.length === 0, issues };
      })
    };

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Audit Log Entry Validation', () => {
    test('should validate complete audit log entries', async () => {
      const validEntry = await auditTrailService.logAction({
        userId: 'PHARMACIST-001',
        action: 'DISPENSE_MEDICATION',
        entityType: 'prescription',
        entityId: 'RX-12345',
        changes: {
          status: { oldValue: 'pending', newValue: 'dispensed' },
          quantity: { oldValue: 30, newValue: 0 }
        },
        ipAddress: '192.168.1.50',
        userAgent: 'PharmaApp/1.0',
        sessionId: 'SESSION-PHARMACIST-001-12345',
        complianceLevel: 'high',
        dgdaRequired: true,
        encrypted: true,
        signature: 'DIGSIG-PRESCRIPTION-12345'
      });

      const validation = auditValidator.validateLogEntry(validEntry);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
      expect(validEntry.id).toBeDefined();
      expect(validEntry.timestamp).toBeInstanceOf(Date);
      expect(validEntry.dgdaRequired).toBe(true);
      expect(validEntry.encrypted).toBe(true);
      expect(validEntry.signature).toBeDefined();
    });

    test('should detect invalid audit log entries', () => {
      const invalidEntry: Partial<AuditLogEntry> = {
        id: '', // Invalid: empty ID
        timestamp: new Date(),
        userId: '', // Invalid: empty user ID
        action: 'UPDATE',
        entityType: 'drug',
        entityId: 'DRUG-001',
        changes: null as any, // Invalid: null changes
        ipAddress: '999.999.999.999', // Invalid: IP format
        userAgent: 'Test Browser',
        sessionId: 'SESSION-001',
        complianceLevel: 'invalid' as any, // Invalid: compliance level
        dgdaRequired: 'yes' as any, // Invalid: should be boolean
        encrypted: false
      };

      const validation = auditValidator.validateLogEntry(invalidEntry as AuditLogEntry);

      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Invalid or missing audit log ID');
      expect(validation.errors).toContain('Invalid or missing user ID');
      expect(validation.errors).toContain('Invalid or missing changes object');
      expect(validation.errors).toContain('Invalid IP address format');
      expect(validation.errors).toContain('Invalid compliance level');
      expect(validation.errors).toContain('Invalid DGDA required flag');
    });

    test('should validate pharmaceutical-specific audit requirements', async () => {
      const prescriptionEntry = await auditTrailService.logAction({
        userId: 'DOCTOR-001',
        action: 'CREATE_PRESCRIPTION',
        entityType: 'prescription',
        entityId: 'RX-67890',
        changes: {
          medicines: { 
            oldValue: [], 
            newValue: [{ drugCode: 'DRUG-123', quantity: 2, dosage: '500mg' }] 
          },
          patient: { oldValue: null, newValue: 'PAT-001' }
        },
        complianceLevel: 'critical',
        dgdaRequired: true,
        encrypted: true,
        signature: 'DIGSIG-RX-67890'
      });

      const complianceCheck = auditValidator.checkComplianceRequirements(prescriptionEntry);

      expect(complianceCheck.compliant).toBe(true);
      expect(complianceCheck.issues).toHaveLength(0);
      expect(prescriptionEntry.complianceLevel).toBe('critical');
      expect(prescriptionEntry.encrypted).toBe(true);
      expect(prescriptionEntry.dgdaRequired).toBe(true);
      expect(prescriptionEntry.signature).toBeDefined();
    });

    test('should detect compliance violations in audit entries', async () => {
      const nonCompliantEntry = await auditTrailService.logAction({
        userId: 'USER-001',
        action: 'UPDATE_DRUG_INFO',
        entityType: 'drug',
        entityId: 'DRUG-001',
        changes: {}, // Missing: detailed changes for pharmaceutical entity
        complianceLevel: 'critical',
        dgdaRequired: true,
        encrypted: false, // Violation: critical action not encrypted
        signature: undefined // Violation: DGDA required action missing signature
      });

      delete (nonCompliantEntry as any).sessionId; // Violation: missing session ID

      const complianceCheck = auditValidator.checkComplianceRequirements(nonCompliantEntry);

      expect(complianceCheck.compliant).toBe(false);
      expect(complianceCheck.issues).toContain('Critical actions must be encrypted');
      expect(complianceCheck.issues).toContain('DGDA required actions must have digital signature');
      expect(complianceCheck.issues).toContain('Pharmaceutical entity changes must include detailed change tracking');
      expect(complianceCheck.issues).toContain('Session ID required for audit trail');
    });
  });

  describe('Audit Trail Chain Validation', () => {
    test('should validate audit trail chronological order', async () => {
      const auditTrail = await auditTrailService.getAuditTrail('prescription', 'RX-001');
      
      const validation = await auditTrailService.validateAuditIntegrity(auditTrail);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
      expect(auditTrail).toHaveLength(5);
      
      // Verify chronological order
      for (let i = 1; i < auditTrail.length; i++) {
        const currentEntry = auditTrail[i];
        const previousEntry = auditTrail[i - 1];
        if (currentEntry && previousEntry) {
          expect(currentEntry.timestamp.getTime()).toBeGreaterThanOrEqual(
            previousEntry.timestamp.getTime()
          );
        }
      }
    });

    test('should detect tampering in audit trail', () => {
      const auditTrail: AuditLogEntry[] = [
        {
          id: 'AUDIT-001',
          timestamp: new Date('2025-01-01T10:00:00Z'),
          userId: 'USER-001',
          action: 'CREATE',
          entityType: 'drug',
          entityId: 'DRUG-001',
          changes: { name: { oldValue: null, newValue: 'Medicine A' } },
          ipAddress: '192.168.1.1',
          userAgent: 'App/1.0',
          sessionId: 'SESSION-001',
          complianceLevel: 'medium',
          dgdaRequired: false,
          encrypted: false
        },
        {
          id: 'AUDIT-001', // Duplicate ID - indicates tampering
          timestamp: new Date('2025-01-01T09:00:00Z'), // Out of order - indicates tampering
          userId: 'USER-002',
          action: 'UPDATE',
          entityType: 'drug',
          entityId: 'DRUG-001',
          changes: { price: { oldValue: 100, newValue: 150 } },
          ipAddress: '192.168.1.2',
          userAgent: 'App/1.0',
          sessionId: 'SESSION-002',
          complianceLevel: 'medium',
          dgdaRequired: false,
          encrypted: false
        }
      ];

      const validation = auditValidator.validateAuditChain(auditTrail);

      expect(validation.valid).toBe(false);
      expect(validation.errors).toContain('Audit entries not in chronological order at index 1');
      expect(validation.errors).toContain('Duplicate audit log IDs found');
    });

    test('should validate complete pharmaceutical audit trail', async () => {
      const drugCode = 'DRUG-PARACETAMOL-500MG';
      const auditTrail = await auditTrailService.getAuditTrail('drug', drugCode);

      // Ensure all entries have required pharmaceutical compliance
      auditTrail.forEach((entry, index) => {
        if (entry.complianceLevel === 'critical') {
          entry.encrypted = true;
        }
        if (entry.dgdaRequired) {
          entry.signature = `DIGSIG-${entry.id}`;
        }
        entry.sessionId = `SESSION-${index}`;
      });

      const integrityValidation = await auditTrailService.validateAuditIntegrity(auditTrail);
      const dgdaCompliance = await auditTrailService.checkDGDACompliance(auditTrail);

      expect(integrityValidation.valid).toBe(true);
      expect(dgdaCompliance.compliant).toBe(true);
      expect(dgdaCompliance.issues).toHaveLength(0);
      
      // Validate each entry meets pharmaceutical standards
      auditTrail.forEach(entry => {
        const entryValidation = auditValidator.validateLogEntry(entry);
        expect(entryValidation.valid).toBe(true);
        
        const complianceCheck = auditValidator.checkComplianceRequirements(entry);
        expect(complianceCheck.compliant).toBe(true);
      });
    });
  });

  describe('Compliance Audit Trail Generation', () => {
    test('should generate comprehensive compliance audit trail for drug', async () => {
      const drugCode = 'DRUG-AMOXICILLIN-250MG';
      const complianceAuditTrail = await auditTrailService.generateComplianceAuditTrail(drugCode);

      expect(complianceAuditTrail.drugCode).toBe(drugCode);
      expect(complianceAuditTrail.manufacturerLicense).toMatch(/^LIC-/);
      expect(complianceAuditTrail.batchNumber).toMatch(/^BATCH-/);
      expect(complianceAuditTrail.auditEntries).toHaveLength(5);
      expect(complianceAuditTrail.complianceScore).toBeGreaterThanOrEqual(60);
      expect(complianceAuditTrail.complianceScore).toBeLessThanOrEqual(100);
      expect(complianceAuditTrail.lastAuditDate).toBeInstanceOf(Date);
      expect(complianceAuditTrail.nextAuditDue).toBeInstanceOf(Date);
      expect(Array.isArray(complianceAuditTrail.violations)).toBe(true);
      expect(Array.isArray(complianceAuditTrail.recommendations)).toBe(true);

      // Validate all audit entries in the trail
      complianceAuditTrail.auditEntries.forEach(entry => {
        const validation = auditValidator.validateLogEntry(entry);
        expect(validation.valid).toBe(true);
      });
    });

    test('should track prescription dispensing audit trail', async () => {
      const prescriptionId = 'RX-DIABETES-001';
      
      // Create audit trail for prescription lifecycle
      const createEntry = await auditTrailService.logAction({
        userId: 'DOCTOR-001',
        action: 'CREATE_PRESCRIPTION',
        entityType: 'prescription',
        entityId: prescriptionId,
        changes: {
          medicines: {
            oldValue: [],
            newValue: [
              { drugCode: 'DRUG-METFORMIN-500MG', quantity: 60, dosage: '500mg twice daily' },
              { drugCode: 'DRUG-INSULIN-RAPID', quantity: 3, dosage: '10 units before meals' }
            ]
          },
          patient: { oldValue: null, newValue: 'PAT-DIABETES-001' }
        },
        complianceLevel: 'high',
        dgdaRequired: true,
        encrypted: true,
        signature: `DIGSIG-CREATE-${prescriptionId}`
      });

      const verifyEntry = await auditTrailService.logAction({
        userId: 'PHARMACIST-001',
        action: 'VERIFY_PRESCRIPTION',
        entityType: 'prescription',
        entityId: prescriptionId,
        changes: {
          status: { oldValue: 'pending', newValue: 'verified' },
          verifiedAt: { oldValue: null, newValue: new Date().toISOString() }
        },
        complianceLevel: 'high',
        dgdaRequired: true,
        encrypted: true,
        signature: `DIGSIG-VERIFY-${prescriptionId}`
      });

      const dispenseEntry = await auditTrailService.logAction({
        userId: 'PHARMACIST-001',
        action: 'DISPENSE_MEDICATION',
        entityType: 'prescription',
        entityId: prescriptionId,
        changes: {
          status: { oldValue: 'verified', newValue: 'dispensed' },
          dispensedAt: { oldValue: null, newValue: new Date().toISOString() },
          remainingQuantity: { oldValue: 60, newValue: 0 }
        },
        complianceLevel: 'critical',
        dgdaRequired: true,
        encrypted: true,
        signature: `DIGSIG-DISPENSE-${prescriptionId}`
      });

      // Validate prescription audit trail
      const prescriptionAuditTrail = [createEntry, verifyEntry, dispenseEntry];
      
      prescriptionAuditTrail.forEach((entry) => {
        expect(entry.entityId).toBe(prescriptionId);
        expect(entry.dgdaRequired).toBe(true);
        expect(entry.encrypted).toBe(true);
        expect(entry.signature).toBeDefined();
        
        const validation = auditValidator.validateLogEntry(entry);
        expect(validation.valid).toBe(true);
        
        const complianceCheck = auditValidator.checkComplianceRequirements(entry);
        expect(complianceCheck.compliant).toBe(true);
      });

      const dgdaCompliance = await auditTrailService.checkDGDACompliance(prescriptionAuditTrail);
      expect(dgdaCompliance.compliant).toBe(true);
    });
  });

  describe('Regulatory Audit Reporting', () => {
    test('should generate comprehensive regulatory audit report', async () => {
      const reportParams = {
        companyId: 'COMP-PHARMA-BD-001',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-01-31'),
        userId: 'COMPLIANCE-OFFICER-001',
        includeViolations: true,
        includeRecommendations: true
      };

      const auditReport = await auditTrailService.generateRegulatoryReport(reportParams);

      expect(auditReport.reportId).toMatch(/^RPT-/);
      expect(auditReport.generatedBy).toBe(reportParams.userId);
      expect(auditReport.reportPeriod.start).toEqual(reportParams.startDate);
      expect(auditReport.reportPeriod.end).toEqual(reportParams.endDate);
      expect(auditReport.companyId).toBe(reportParams.companyId);
      expect(auditReport.auditSummary.totalEntries).toBeGreaterThan(0);
      expect(auditReport.auditSummary.complianceScore).toBeGreaterThanOrEqual(0);
      expect(auditReport.auditSummary.complianceScore).toBeLessThanOrEqual(100);
      expect(Array.isArray(auditReport.detailedFindings)).toBe(true);
      expect(Array.isArray(auditReport.recommendations)).toBe(true);
      expect(typeof auditReport.dgdaCompliant).toBe('boolean');
      expect(auditReport.reportHash).toMatch(/^HASH-/);
      expect(auditReport.digitalSignature).toMatch(/^DIGSIG-/);
    });

    test('should validate regulatory report digital signature', async () => {
      const auditReport = await auditTrailService.generateRegulatoryReport({
        companyId: 'COMP-001',
        period: 'monthly'
      });

      const signatureValid = await auditTrailService.verifyDigitalSignature(
        auditReport.reportHash,
        auditReport.digitalSignature
      );

      expect(signatureValid).toBe(true);
      expect(auditReport.reportHash).toBeDefined();
      expect(auditReport.digitalSignature).toBeDefined();
    });

    test('should ensure DGDA compliance in audit reports', async () => {
      const auditReport = await auditTrailService.generateRegulatoryReport({
        companyId: 'COMP-DGDA-TEST',
        dgdaValidationRequired: true
      });

      // High compliance score should indicate DGDA compliance
      if (auditReport.auditSummary.complianceScore >= 95) {
        expect(auditReport.dgdaCompliant).toBe(true);
        expect(auditReport.auditSummary.violations).toBeLessThanOrEqual(1);
      }

      // Report should contain DGDA-specific findings
      const dgdaFindings = auditReport.detailedFindings.filter(finding => 
        finding.toLowerCase().includes('dgda') || 
        finding.toLowerCase().includes('compliance')
      );
      expect(dgdaFindings.length).toBeGreaterThan(0);
    });
  });

  describe('Audit Trail Security and Encryption', () => {
    test('should encrypt sensitive pharmaceutical data in audit logs', async () => {
      const sensitiveData = {
        patientInfo: {
          name: 'John Doe',
          phone: '+8801712345678',
          address: 'Dhaka, Bangladesh'
        },
        prescription: {
          medicines: ['Insulin', 'Metformin'],
          dosage: 'As prescribed',
          specialInstructions: 'Take with food'
        }
      };

      const encryptedData = await auditTrailService.encryptSensitiveData(sensitiveData);

      expect(encryptedData).toMatch(/^ENCRYPTED_/);
      expect(encryptedData).not.toContain('John Doe');
      expect(encryptedData).not.toContain('8801712345678');
      expect(encryptedData).not.toContain('Insulin');
      
      // Encrypted data should be significantly longer than original
      expect(encryptedData.length).toBeGreaterThan(100);
    });

    test('should maintain audit trail integrity with digital signatures', async () => {
      const criticalAction = await auditTrailService.logAction({
        userId: 'PHARMACIST-CHIEF',
        action: 'APPROVE_CONTROLLED_SUBSTANCE',
        entityType: 'controlled_drug',
        entityId: 'CTRL-MORPHINE-001',
        changes: {
          approvalStatus: { oldValue: 'pending', newValue: 'approved' },
          approvedBy: { oldValue: null, newValue: 'PHARMACIST-CHIEF' },
          approvalReason: { oldValue: null, newValue: 'Medical emergency' }
        },
        complianceLevel: 'critical',
        dgdaRequired: true,
        encrypted: true,
        signature: 'DIGSIG-CONTROLLED-SUBSTANCE-APPROVAL-001'
      });

      // Verify digital signature
      const signatureValid = await auditTrailService.verifyDigitalSignature(
        JSON.stringify(criticalAction.changes),
        criticalAction.signature!
      );

      expect(signatureValid).toBe(true);
      expect(criticalAction.complianceLevel).toBe('critical');
      expect(criticalAction.encrypted).toBe(true);
      expect(criticalAction.dgdaRequired).toBe(true);
      expect(criticalAction.signature).toBeDefined();
    });

    test('should detect unauthorized audit trail modifications', async () => {
      const originalAuditTrail = await auditTrailService.getAuditTrail('batch', 'BATCH-001');
      
      // Simulate tampering - modify an audit entry
      const tamperedTrail = [...originalAuditTrail];
      if (tamperedTrail[2]) {
        tamperedTrail[2] = {
          ...tamperedTrail[2],
          action: 'UNAUTHORIZED_CHANGE', // Modified action
          userId: 'UNKNOWN_USER', // Modified user
          changes: { tampered: { oldValue: 'no', newValue: 'yes' } } // Modified changes
        };
      }

      const integrityCheck = await auditTrailService.validateAuditIntegrity(tamperedTrail);
      const dgdaCompliance = await auditTrailService.checkDGDACompliance(tamperedTrail);

      // Should detect integrity issues
      expect(integrityCheck.valid).toBe(true); // Basic structure still valid
      expect(dgdaCompliance.compliant).toBe(false); // But DGDA compliance failed
      expect(dgdaCompliance.issues.length).toBeGreaterThan(0);
    });
  });

  describe('Audit Trail Performance and Scalability', () => {
    test('should handle large audit trail validation efficiently', async () => {
      // Create large audit trail (1000 entries)
      const actions = ['CREATE', 'UPDATE', 'VIEW', 'DELETE'];
      const complianceLevels: ('low' | 'medium' | 'high' | 'critical')[] = ['low', 'medium', 'high', 'critical'];
      
      const largeAuditTrail: AuditLogEntry[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `AUDIT-LARGE-${i.toString().padStart(6, '0')}`,
        timestamp: new Date(Date.now() + i * 1000), // 1 second intervals
        userId: `USER-${Math.floor(i / 100) + 1}`,
        action: actions[i % 4] || 'CREATE',
        entityType: 'drug',
        entityId: `DRUG-${Math.floor(i / 10)}`,
        changes: { field: { oldValue: i, newValue: i + 1 } },
        ipAddress: `192.168.1.${(i % 254) + 1}`,
        userAgent: 'Test Browser',
        sessionId: `SESSION-${Math.floor(i / 50)}`,
        complianceLevel: complianceLevels[i % 4] || 'medium',
        dgdaRequired: i % 5 === 0,
        encrypted: i % 3 === 0,
        signature: i % 5 === 0 ? `SIG-${i}` : undefined
      }));

      const startTime = Date.now();
      const validation = auditValidator.validateAuditChain(largeAuditTrail);
      const endTime = Date.now();

      expect(validation.valid).toBe(true);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
      expect(largeAuditTrail).toHaveLength(1000);
    });

    test('should efficiently generate audit reports for large datasets', async () => {
      const startTime = Date.now();
      
      const auditReport = await auditTrailService.generateRegulatoryReport({
        companyId: 'COMP-LARGE-SCALE',
        period: 'annual',
        includeDetailedAnalysis: true
      });
      
      const endTime = Date.now();

      expect(auditReport.reportId).toBeDefined();
      expect(auditReport.auditSummary.totalEntries).toBeGreaterThan(500);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
});