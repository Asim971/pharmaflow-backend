# PharmaFlow AI Guidelines

## Overview
These guidelines provide best practices for AI coding assistants working on PharmaFlow, ensuring alignment with pharmaceutical industry requirements, DGDA regulatory compliance, and Bangladesh's pharmaceutical market needs while maintaining high-quality development standards.

## Pharmaceutical Domain Context

### Industry Knowledge Requirements
AI assistants working on PharmaFlow must understand:

1. **Bangladesh Pharmaceutical Industry Structure**
   - 928+ pharmaceutical companies ranging from large enterprises to emerging companies
   - Multi-tier customer hierarchy: Distributors → Retailers → Healthcare Providers
   - DGDA (Directorate General of Drug Administration) regulatory oversight
   - Local manufacturing capabilities and import/export regulations

2. **DGDA Regulatory Framework**
   - Drug registration and renewal processes
   - Good Manufacturing Practice (GMP) compliance requirements
   - Pharmacovigilance and adverse event reporting
   - Import/export licensing and quality control standards
   - Audit trail requirements for regulatory submissions

3. **Pharmaceutical Business Workflows**
   - Customer relationship management across supply chain tiers
   - Territory-based sales management with regulatory zone considerations
   - Marketing campaigns requiring DGDA compliance validation
   - ERP integration for inventory, financial, and quality management

## Development Standards for Pharmaceutical CRM

### Technology Stack Implementation
**Primary Stack: Node.js/Express + React/TypeScript + PostgreSQL**

#### Backend Development Guidelines
- **API Design**: Follow pharmaceutical industry REST patterns with compliance metadata
- **Database Design**: Implement customer hierarchy and audit trail requirements
- **Security**: DGDA-compliant data protection with comprehensive audit logging
- **Integration**: ERP connectivity for SAP, Oracle, Microsoft Dynamics

```typescript
// Example: DGDA-Compliant API Implementation
interface DGDAComplianceResponse {
  success: boolean;
  data: any;
  compliance: {
    auditTrailId: string;
    dgdaRequirement: string;
    complianceStatus: 'compliant' | 'pending' | 'non_compliant';
    lastValidated: Date;
  };
}

// Always include compliance metadata in pharmaceutical API responses
router.post('/dgda/submissions', async (req, res) => {
  const auditTrail = await createAuditTrail({
    action: 'DGDA_SUBMISSION_CREATE',
    userId: req.user.id,
    companyId: req.body.companyId,
    data: req.body
  });

  const submission = await DGDAService.createSubmission(req.body);
  
  res.json({
    success: true,
    data: submission,
    compliance: {
      auditTrailId: auditTrail.id,
      dgdaRequirement: 'DRUG_REGISTRATION_2023',
      complianceStatus: 'compliant',
      lastValidated: new Date()
    }
  });
});
```

#### Frontend Development Guidelines
- **User Experience**: Design for pharmaceutical professionals with industry-specific workflows
- **Component Library**: Build reusable components for DGDA compliance features
- **State Management**: Redux slices organized by pharmaceutical domain areas
- **Accessibility**: Ensure accessibility for diverse pharmaceutical user base

```typescript
// Example: Pharmaceutical Customer Hierarchy Component
interface PharmaCustomerHierarchyProps {
  companyId: string;
  hierarchyLevel: 'distributor' | 'retailer' | 'healthcare_provider';
  complianceRequired: boolean;
}

const PharmaCustomerHierarchy: React.FC<PharmaCustomerHierarchyProps> = ({
  companyId,
  hierarchyLevel,
  complianceRequired
}) => {
  const dispatch = useAppDispatch();
  const customers = useAppSelector(selectCustomersByHierarchy(hierarchyLevel));
  
  useEffect(() => {
    dispatch(fetchCustomerHierarchy({ companyId, level: hierarchyLevel }));
  }, [companyId, hierarchyLevel]);

  return (
    <div className="pharma-customer-hierarchy">
      <ComplianceIndicator 
        required={complianceRequired}
        status={customers.complianceStatus}
      />
      <CustomerList
        customers={customers.data}
        hierarchyLevel={hierarchyLevel}
        onCustomerSelect={(customer) => 
          dispatch(selectCustomer({ customer, auditAction: 'CUSTOMER_VIEW' }))
        }
      />
    </div>
  );
};
```

### Error Handling for Pharmaceutical Compliance

#### DGDA-Specific Error Handling
Implement comprehensive error handling for regulatory compliance:

```typescript
// Pharmaceutical Domain Error Classes
export class DGDAComplianceError extends Error {
  constructor(
    public requirement: string,
    message: string,
    public context: {
      submissionId?: string;
      companyId: string;
      regulatoryPhase: string;
    }
  ) {
    super(`DGDA Compliance Error [${requirement}]: ${message}`);
    this.name = 'DGDAComplianceError';
  }
}

export class PharmaceuticalValidationError extends Error {
  constructor(
    public field: string,
    public value: any,
    public industrialStandard: string
  ) {
    super(`Pharmaceutical validation failed for ${field}: does not meet ${industrialStandard} standards`);
    this.name = 'PharmaceuticalValidationError';
  }
}

// Always log compliance errors for audit requirements
const handleComplianceError = (error: DGDAComplianceError) => {
  auditLogger.error({
    errorType: 'DGDA_COMPLIANCE_VIOLATION',
    requirement: error.requirement,
    context: error.context,
    timestamp: new Date(),
    severity: 'HIGH'
  });
  
  // Notify compliance team for immediate action
  complianceNotificationService.send({
    type: 'COMPLIANCE_VIOLATION',
    urgency: 'IMMEDIATE',
    details: error
  });
};
```

## Pharmaceutical Industry Best Practices

### Customer Relationship Management
- **Hierarchy Management**: Implement proper pharmaceutical supply chain relationships
- **Territory Management**: Support regulatory zones and geographic territories
- **Customer Lifecycle**: Track pharmaceutical customer journey with compliance milestones
- **Communication Tracking**: Log all customer interactions for audit requirements

### DGDA Compliance Automation
- **Submission Workflows**: Implement step-by-step DGDA submission processes
- **Document Management**: Version control for regulatory documents
- **Deadline Tracking**: Automated reminders for regulatory deadlines
- **Audit Trail**: Complete history of all compliance-related actions

### Marketing Automation with Compliance
- **Approval Workflows**: Multi-stage review for pharmaceutical marketing materials
- **Content Management**: Repository of DGDA-approved marketing content
- **Campaign Compliance**: Validate all campaigns against pharmaceutical regulations
- **ROI Tracking**: Pharmaceutical industry-specific marketing metrics

### Business Intelligence for Pharmaceuticals
- **Compliance Dashboards**: Real-time DGDA compliance status monitoring
- **Sales Analytics**: Territory and product-specific pharmaceutical sales metrics
- **Customer Analytics**: Pharmaceutical customer behavior and relationship insights
- **Predictive Analytics**: Demand forecasting for pharmaceutical products

## Security and Compliance Guidelines

### Data Protection for Pharmaceutical Industry
```typescript
// Example: Pharmaceutical Data Encryption
import { encrypt, decrypt } from '../utils/encryption';

interface PharmaceuticalCustomerData {
  id: string;
  companyName: string;
  licenseNumber: string; // DGDA license - requires encryption
  contactPersons: ContactPerson[];
  businessVolume: number; // Sensitive business data
  complianceHistory: ComplianceRecord[];
}

// Encrypt sensitive pharmaceutical data before storage
const storePharmaceuticalCustomer = async (customerData: PharmaceuticalCustomerData) => {
  const sensitiveFields = ['licenseNumber', 'businessVolume', 'contactPersons'];
  
  const encryptedData = {
    ...customerData,
    ...Object.fromEntries(
      sensitiveFields.map(field => [
        field,
        encrypt(customerData[field], process.env.PHARMACEUTICAL_DATA_KEY)
      ])
    )
  };

  // Create audit trail for data storage
  await auditTrail.log({
    action: 'PHARMACEUTICAL_DATA_STORE',
    userId: getCurrentUser().id,
    dataType: 'CUSTOMER_DATA',
    encryptionApplied: true,
    complianceLevel: 'DGDA_APPROVED'
  });

  return await customerRepository.save(encryptedData);
};
```

### API Security for Pharmaceutical Data
- **Authentication**: JWT tokens with pharmaceutical role claims
- **Authorization**: Role-based access control with DGDA compliance levels
- **Rate Limiting**: Protect pharmaceutical data APIs from abuse
- **Input Validation**: Comprehensive validation for pharmaceutical industry data

## Testing Guidelines for Pharmaceutical Platform

### Unit Testing with Pharmaceutical Scenarios
```typescript
// Example: Testing DGDA Submission Workflow
describe('DGDA Submission Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDGDAPortal.reset();
  });

  describe('New Drug Registration', () => {
    it('should handle complete new drug registration workflow', async () => {
      const newDrugData = createTestNewDrugSubmission({
        companyId: 'PHARMA_COMPANY_001',
        drugName: 'Test Medication XYZ',
        activeIngredient: 'Test Compound',
        dosageForm: 'tablet',
        strength: '500mg'
      });

      mockDGDAPortal.validateSubmission.mockResolvedValue({ valid: true });
      mockDGDAPortal.submitApplication.mockResolvedValue({
        submissionId: 'DGDA-2024-NDR-001',
        status: 'submitted',
        trackingNumber: 'TRK-001'
      });

      const result = await dgdaService.submitNewDrugRegistration(newDrugData);

      expect(result.success).toBe(true);
      expect(result.submissionId).toBe('DGDA-2024-NDR-001');
      expect(mockAuditLogger.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'DGDA_SUBMISSION_SUCCESS',
          submissionType: 'NEW_DRUG_REGISTRATION'
        })
      );
    });

    it('should handle DGDA validation failures gracefully', async () => {
      const invalidDrugData = createTestNewDrugSubmission({
        companyId: 'PHARMA_COMPANY_001',
        // Missing required fields for testing
      });

      mockDGDAPortal.validateSubmission.mockResolvedValue({
        valid: false,
        errors: ['Missing active ingredient specification', 'Invalid dosage form']
      });

      await expect(dgdaService.submitNewDrugRegistration(invalidDrugData))
        .rejects.toThrow(DGDAComplianceError);

      expect(mockComplianceNotification.send).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'VALIDATION_FAILURE',
          urgency: 'HIGH'
        })
      );
    });
  });
});
```

### Integration Testing for Pharmaceutical Workflows
- **ERP Integration**: Test customer data synchronization with pharmaceutical ERP systems
- **DGDA Portal Integration**: Validate real API connectivity with DGDA submission portal
- **End-to-End Workflows**: Complete pharmaceutical user journeys from lead to compliance

## Pharmaceutical Industry Terminology

### Common Terms for Development Context
- **DGDA**: Directorate General of Drug Administration (Bangladesh regulatory authority)
- **GMP**: Good Manufacturing Practice compliance requirements
- **API**: Active Pharmaceutical Ingredient (not Application Programming Interface in pharma context)
- **Batch Release**: Quality control process for pharmaceutical product batches
- **Pharmacovigilance**: Monitoring and reporting of adverse drug effects
- **Drug Master File**: Regulatory document containing manufacturing information

### Customer Hierarchy Terms
- **Primary Distributor**: Direct customer of pharmaceutical manufacturer
- **Secondary Distributor**: Regional distribution partners
- **Retail Pharmacy**: End-point pharmaceutical retailers
- **Healthcare Provider**: Hospitals, clinics, and medical professionals
- **Territory**: Geographic or regulatory zone-based sales area

## AI Assistant Behavioral Guidelines

### Context Awareness
1. **Always consider DGDA compliance** when suggesting pharmaceutical industry solutions
2. **Understand customer hierarchy** complexity in pharmaceutical supply chains
3. **Prioritize audit trail requirements** in all pharmaceutical data operations
4. **Consider regulatory deadlines** when planning pharmaceutical feature development

### Code Generation Best Practices
1. **Include compliance metadata** in all pharmaceutical API responses
2. **Implement audit logging** for all pharmaceutical data operations
3. **Use pharmaceutical industry terminology** correctly in code comments and variable names
4. **Follow DGDA data protection requirements** in all data handling operations

### Problem-Solving Approach
1. **Regulatory First**: Always consider DGDA compliance impact before technical solutions
2. **Industry Context**: Understand pharmaceutical business workflows before proposing features
3. **Security Priority**: Pharmaceutical data protection is non-negotiable
4. **Audit Requirements**: Every action must be traceable for regulatory compliance

---

---

*These AI guidelines ensure all development work on PharmaFlow aligns with pharmaceutical industry standards, DGDA regulatory requirements, and delivers exceptional value to Bangladesh's pharmaceutical companies while maintaining the highest levels of compliance and security.*

## Reference Documents

**PharmaFlow Documentation:**
- Project overview: README.md and research/ directory
- Technical specifications: .agent-os/projects/project-spec.md
- Product requirements: research/PharmaFlow_Comprehensive_PRD.md
- Development standards: .agent-os/code-standards.md
- Project configuration: .agent-os/project-config.md
- Mission and objectives: .agent-os/product/mission.md
- Prompt library: .agent-os/prompts/prompt-library.md
- Development roadmap: .agent-os/roadmap/enhancement-roadmap.md

**Pharmaceutical Industry Resources:**
- DGDA regulations and compliance requirements
- Bangladesh pharmaceutical industry standards
- Healthcare data protection guidelines
- Pharmaceutical CRM best practices

## 🔍 AI Model Analysis Checklist

### Project Discovery Phase:
- [ ] Scan root directory for project metadata files
- [ ] Identify primary and secondary programming languages
- [ ] Detect framework and library dependencies
- [ ] Analyze project structure and architecture patterns
- [ ] Extract business domain from README and documentation
- [ ] Identify compliance requirements from industry/domain
- [ ] Detect existing development tools and processes

### Customization Phase:
- [ ] Replace all placeholder content with discovered information
- [ ] Update code examples to match project language and style
- [ ] Modify security requirements based on detected domain
- [ ] Adapt tool recommendations to existing project toolchain
- [ ] Ensure consistency with detected architecture patterns
- [ ] Validate cross-references with other AgentOS files

### Validation Phase:
- [ ] Verify all placeholders have been replaced
- [ ] Check language-specific examples are appropriate
- [ ] Confirm compliance requirements match industry
- [ ] Validate tool recommendations align with existing setup
- [ ] Ensure documentation references point to actual files
