import axios from 'axios';

export interface DrugRegistration {
  drugCode: string;
  registrationNumber: string;
  genericName: string;
  brandName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  registrationDate: Date;
  expiryDate: Date;
  status: 'active' | 'suspended' | 'expired';
}

export interface ManufacturerLicense {
  licenseNumber: string;
  companyName: string;
  address: string;
  contactPerson: string;
  phone: string;
  email: string;
  licenseType: string;
  issueDate: Date;
  expiryDate: Date;
  status: 'active' | 'suspended' | 'revoked';
}

export interface DGDAConfig {
  apiUrl: string;
  apiKey: string;
  clientId: string;
  clientSecret: string;
}

export class DGDARegulatoryService {
  private config: DGDAConfig;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(config: DGDAConfig) {
    this.config = config;
  }

  // Authenticate with DGDA API
  private async authenticate(): Promise<void> {
    try {
      if (this.accessToken && this.tokenExpiry && this.tokenExpiry > new Date()) {
        return; // Token still valid
      }

      const response = await axios.post(`${this.config.apiUrl}/oauth/token`, {
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      });

      this.accessToken = response.data.access_token;
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`DGDA authentication failed: ${errorMessage}`);
    }
  }

  // Get drug registration details
  async getDrugRegistration(drugCode: string): Promise<DrugRegistration | null> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/drugs/${drugCode}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = response.data;
      return {
        drugCode: data.drug_code,
        registrationNumber: data.registration_number,
        genericName: data.generic_name,
        brandName: data.brand_name,
        manufacturer: data.manufacturer,
        strength: data.strength,
        dosageForm: data.dosage_form,
        registrationDate: new Date(data.registration_date),
        expiryDate: new Date(data.expiry_date),
        status: data.status
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null; // Drug not found
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get drug registration: ${errorMessage}`);
    }
  }

  // Get manufacturer license details
  async getManufacturerLicense(licenseNumber: string): Promise<ManufacturerLicense | null> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/manufacturers/${licenseNumber}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = response.data;
      return {
        licenseNumber: data.license_number,
        companyName: data.company_name,
        address: data.address,
        contactPerson: data.contact_person,
        phone: data.phone,
        email: data.email,
        licenseType: data.license_type,
        issueDate: new Date(data.issue_date),
        expiryDate: new Date(data.expiry_date),
        status: data.status
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null; // License not found
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get manufacturer license: ${errorMessage}`);
    }
  }

  // Validate drug batch
  async validateDrugBatch(drugCode: string, batchNumber: string): Promise<any> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/drugs/${drugCode}/batches/${batchNumber}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        valid: response.data.status === 'valid',
        batchNumber: response.data.batch_number,
        manufacturingDate: new Date(response.data.manufacturing_date),
        expiryDate: new Date(response.data.expiry_date),
        status: response.data.status,
        recallStatus: response.data.recall_status
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to validate drug batch: ${errorMessage}`);
    }
  }

  // Check for drug recalls
  async checkDrugRecalls(drugCode?: string): Promise<any[]> {
    try {
      await this.authenticate();

      const url = drugCode
        ? `${this.config.apiUrl}/recalls?drug_code=${drugCode}`
        : `${this.config.apiUrl}/recalls`;

      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.recalls.map((recall: any) => ({
        recallId: recall.recall_id,
        drugCode: recall.drug_code,
        batchNumber: recall.batch_number,
        reason: recall.reason,
        recallDate: new Date(recall.recall_date),
        status: recall.status,
        affectedQuantity: recall.affected_quantity
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to check drug recalls: ${errorMessage}`);
    }
  }

  // Get regulatory updates
  async getRegulatoryUpdates(since?: Date): Promise<any[]> {
    try {
      await this.authenticate();

      const params = since ? { since: since.toISOString() } : {};
      const response = await axios.get(
        `${this.config.apiUrl}/regulatory-updates`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          params
        }
      );

      return response.data.updates.map((update: any) => ({
        updateId: update.update_id,
        title: update.title,
        description: update.description,
        category: update.category,
        effectiveDate: new Date(update.effective_date),
        publishedDate: new Date(update.published_date),
        severity: update.severity
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get regulatory updates: ${errorMessage}`);
    }
  }

  // Submit adverse drug reaction report
  async submitADRReport(report: any): Promise<any> {
    try {
      await this.authenticate();

      const response = await axios.post(
        `${this.config.apiUrl}/adr-reports`,
        report,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        reportId: response.data.report_id,
        status: response.data.status,
        submittedAt: new Date(response.data.submitted_at)
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to submit ADR report: ${errorMessage}`);
    }
  }

  // Get inspection schedule
  async getInspectionSchedule(companyId: string): Promise<any[]> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/inspections/${companyId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.inspections.map((inspection: any) => ({
        inspectionId: inspection.inspection_id,
        type: inspection.type,
        scheduledDate: new Date(inspection.scheduled_date),
        status: inspection.status,
        inspector: inspection.inspector,
        findings: inspection.findings
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get inspection schedule: ${errorMessage}`);
    }
  }

  // Validate compliance status
  async validateComplianceStatus(companyId: string): Promise<any> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/compliance/${companyId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        companyId: response.data.company_id,
        overallStatus: response.data.overall_status,
        lastInspectionDate: new Date(response.data.last_inspection_date),
        nextInspectionDate: new Date(response.data.next_inspection_date),
        complianceScore: response.data.compliance_score,
        criticalFindings: response.data.critical_findings,
        recommendations: response.data.recommendations
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to validate compliance status: ${errorMessage}`);
    }
  }

  // Get drug pricing information
  async getDrugPricing(drugCode: string): Promise<any> {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.config.apiUrl}/pricing/${drugCode}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        drugCode: response.data.drug_code,
        maximumRetailPrice: response.data.mrp,
        tradePrice: response.data.trade_price,
        lastUpdated: new Date(response.data.last_updated),
        currency: 'BDT'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get drug pricing: ${errorMessage}`);
    }
  }
}

export default DGDARegulatoryService;