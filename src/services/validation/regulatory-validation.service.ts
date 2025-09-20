import axios from 'axios';

export interface DGDAValidationResult {
  isValid: boolean;
  drugCode?: string;
  registrationNumber?: string;
  manufacturer?: string;
  expiryDate?: Date | undefined;
  warnings?: string[];
  errors?: string[];
}

export interface ComplianceCheck {
  checkId: string;
  checkName: string;
  category: 'registration' | 'manufacturing' | 'distribution' | 'safety';
  status: 'pass' | 'fail' | 'warning';
  details: string;
  timestamp: Date;
}

export class RegulatoryValidationService {
  private dgdaApiUrl: string;
  private dgdaApiKey: string;

  constructor(dgdaApiUrl: string, dgdaApiKey: string) {
    this.dgdaApiUrl = dgdaApiUrl;
    this.dgdaApiKey = dgdaApiKey;
  }

  // Validate drug registration with DGDA
  async validateDrugRegistration(drugCode: string): Promise<DGDAValidationResult> {
    try {
      const response = await axios.get(`${this.dgdaApiUrl}/drugs/${drugCode}`, {
        headers: {
          'Authorization': `Bearer ${this.dgdaApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const drugData = response.data;

      return {
        isValid: drugData.status === 'registered',
        drugCode: drugData.drugCode,
        registrationNumber: drugData.registrationNumber,
        manufacturer: drugData.manufacturer,
        expiryDate: drugData.expiryDate ? new Date(drugData.expiryDate) : undefined,
        warnings: drugData.warnings || []
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        isValid: false,
        errors: [`Failed to validate drug registration: ${errorMessage}`]
      };
    }
  }

  // Validate manufacturer license
  async validateManufacturerLicense(licenseNumber: string): Promise<DGDAValidationResult> {
    try {
      const response = await axios.get(`${this.dgdaApiUrl}/manufacturers/${licenseNumber}`, {
        headers: {
          'Authorization': `Bearer ${this.dgdaApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const licenseData = response.data;

      return {
        isValid: licenseData.status === 'active',
        registrationNumber: licenseData.licenseNumber,
        manufacturer: licenseData.manufacturerName,
        expiryDate: licenseData.expiryDate ? new Date(licenseData.expiryDate) : undefined,
        warnings: licenseData.warnings || []
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        isValid: false,
        errors: [`Failed to validate manufacturer license: ${errorMessage}`]
      };
    }
  }

  // Perform comprehensive compliance check
  async performComplianceCheck(
    drugCode: string,
    manufacturerLicense: string,
    batchNumber?: string
  ): Promise<ComplianceCheck[]> {
    const checks: ComplianceCheck[] = [];

    // Drug registration check
    const drugValidation = await this.validateDrugRegistration(drugCode);
    checks.push({
      checkId: 'drug_registration',
      checkName: 'Drug Registration Validation',
      category: 'registration',
      status: drugValidation.isValid ? 'pass' : 'fail',
      details: drugValidation.isValid
        ? `Drug ${drugCode} is registered with DGDA`
        : `Drug ${drugCode} is not registered or invalid`,
      timestamp: new Date()
    });

    // Manufacturer license check
    const licenseValidation = await this.validateManufacturerLicense(manufacturerLicense);
    checks.push({
      checkId: 'manufacturer_license',
      checkName: 'Manufacturer License Validation',
      category: 'manufacturing',
      status: licenseValidation.isValid ? 'pass' : 'fail',
      details: licenseValidation.isValid
        ? `Manufacturer license ${manufacturerLicense} is active`
        : `Manufacturer license ${manufacturerLicense} is invalid or expired`,
      timestamp: new Date()
    });

    // Batch number validation (if provided)
    if (batchNumber) {
      checks.push({
        checkId: 'batch_validation',
        checkName: 'Batch Number Validation',
        category: 'manufacturing',
        status: this.validateBatchNumber(batchNumber) ? 'pass' : 'fail',
        details: this.validateBatchNumber(batchNumber)
          ? `Batch number ${batchNumber} format is valid`
          : `Batch number ${batchNumber} format is invalid`,
        timestamp: new Date()
      });
    }

    // Expiry date check
    if (drugValidation.expiryDate) {
      const daysUntilExpiry = Math.ceil(
        (drugValidation.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );

      checks.push({
        checkId: 'expiry_check',
        checkName: 'Drug Expiry Validation',
        category: 'safety',
        status: daysUntilExpiry > 90 ? 'pass' : daysUntilExpiry > 30 ? 'warning' : 'fail',
        details: `Drug expires in ${daysUntilExpiry} days`,
        timestamp: new Date()
      });
    }

    return checks;
  }

  // Validate batch number format
  private validateBatchNumber(batchNumber: string): boolean {
    // DGDA batch number format: typically alphanumeric with specific patterns
    const batchPattern = /^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/;
    return batchPattern.test(batchNumber);
  }

  // Validate drug distribution license
  async validateDistributionLicense(licenseNumber: string): Promise<DGDAValidationResult> {
    try {
      const response = await axios.get(`${this.dgdaApiUrl}/distributors/${licenseNumber}`, {
        headers: {
          'Authorization': `Bearer ${this.dgdaApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const licenseData = response.data;

      return {
        isValid: licenseData.status === 'active',
        registrationNumber: licenseData.licenseNumber,
        manufacturer: licenseData.distributorName,
        expiryDate: licenseData.expiryDate ? new Date(licenseData.expiryDate) : undefined,
        warnings: licenseData.warnings || []
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        isValid: false,
        errors: [`Failed to validate distribution license: ${errorMessage}`]
      };
    }
  }

  // Generate compliance report
  generateComplianceReport(checks: ComplianceCheck[]): any {
    const summary = {
      totalChecks: checks.length,
      passedChecks: checks.filter(c => c.status === 'pass').length,
      failedChecks: checks.filter(c => c.status === 'fail').length,
      warningChecks: checks.filter(c => c.status === 'warning').length,
      complianceRate: 0,
      criticalFailures: checks.filter(c => c.status === 'fail' && c.category === 'safety').length
    };

    summary.complianceRate = Math.round((summary.passedChecks / summary.totalChecks) * 100);

    return {
      summary,
      checks,
      generatedAt: new Date(),
      recommendations: this.generateRecommendations(checks)
    };
  }

  private generateRecommendations(checks: ComplianceCheck[]): string[] {
    const recommendations: string[] = [];

    const failedChecks = checks.filter(c => c.status === 'fail');
    const warningChecks = checks.filter(c => c.status === 'warning');

    if (failedChecks.length > 0) {
      recommendations.push('Address all failed compliance checks immediately');
    }

    if (warningChecks.length > 0) {
      recommendations.push('Review and resolve compliance warnings');
    }

    const safetyFailures = failedChecks.filter(c => c.category === 'safety');
    if (safetyFailures.length > 0) {
      recommendations.push('URGENT: Address safety-related compliance failures');
    }

    return recommendations;
  }
}

export default RegulatoryValidationService;