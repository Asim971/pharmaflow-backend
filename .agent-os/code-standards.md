# PharmaFlow Code Standards

## Overview
These standards ensure consistent, secure, and compliant code development for PharmaFlow's pharmaceutical CRM platform, with emphasis on DGDA regulatory compliance, data security, and pharmaceutical industry best practices.

## Technology Stack Standards

### Backend Development - Node.js with TypeScript

#### Modern JavaScript/TypeScript Features
- **Type Safety**: Use TypeScript strict mode with comprehensive type definitions
- **Variable Declarations**: Use `const` for immutable values, `let` for mutable variables
- **Functions**: Use typed arrow functions with explicit return types
- **Data Handling**: Use destructuring with type annotations for cleaner code
- **Async Operations**: Prefer async/await with proper error handling for pharmaceutical workflows

```typescript
// PharmaFlow Example: DGDA Submission Processing
interface DGDASubmissionData {
  companyId: string;
  submissionType: 'new_drug' | 'renewal' | 'variation';
  documents: SubmissionDocument[];
  deadline: Date;
}

const processDGDASubmission = async (
  submissionData: DGDASubmissionData
): Promise<SubmissionResult> => {
  try {
    const validatedData = await validateDGDASubmission(submissionData);
    const auditEntry = await createComplianceAuditTrail({
      action: 'DGDA_SUBMISSION_PROCESSING',
      companyId: submissionData.companyId,
      data: validatedData,
      timestamp: new Date()
    });
    
    const result = await DGDAService.submitToPortal(validatedData);
    await updateSubmissionStatus(result.submissionId, 'submitted');
    
    return { success: true, submissionId: result.submissionId };
  } catch (error) {
    Logger.error(`DGDA submission failed: ${error.message}`, {
      companyId: submissionData.companyId,
      submissionType: submissionData.submissionType
    });
    throw new ComplianceError('DGDA_SUBMISSION_FAILED', error.message, submissionData);
  }
};
```

#### Express.js API Standards
- **Route Organization**: Group routes by pharmaceutical domain (customers, compliance, marketing)
- **Middleware Pattern**: Use compliance-aware middleware for audit trails and DGDA requirements
- **Request Validation**: Joi or Zod schemas with pharmaceutical industry validation rules
- **Response Format**: Consistent API response structure with compliance metadata

```typescript
// PharmaFlow API Route Example
import { Router } from 'express';
import { validateComplianceMiddleware } from '../middleware/compliance';
import { auditTrailMiddleware } from '../middleware/audit';

const pharmaCustomerRouter = Router();

pharmaCustomerRouter.post(
  '/customers',
  validateComplianceMiddleware,
  auditTrailMiddleware('CUSTOMER_CREATION'),
  async (req: TypedRequest<CreateCustomerRequest>, res: TypedResponse<CustomerResponse>) => {
    const customerData = await CustomerService.createPharmaCustomer(req.body);
    res.status(201).json({
      success: true,
      data: customerData,
      compliance: {
        auditTrailId: req.auditTrail.id,
        dgdaCompliant: true
      }
    });
  }
);
```

### Frontend Development - React.js with TypeScript

#### React Component Standards
- **Functional Components**: Use React hooks with TypeScript interfaces
- **Component Organization**: Group by pharmaceutical feature domains
- **State Management**: Use Redux Toolkit with pharmaceutical domain slices
- **Props Validation**: Comprehensive TypeScript interfaces for pharmaceutical data

```typescript
// PharmaFlow React Component Example
interface DGDAComplianceStatusProps {
  companyId: string;
  submissionHistory: DGDASubmission[];
  onSubmissionClick: (submissionId: string) => void;
}

const DGDAComplianceStatus: React.FC<DGDAComplianceStatusProps> = ({
  companyId,
  submissionHistory,
  onSubmissionClick
}) => {
  const [complianceData, setComplianceData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchComplianceStatus = async () => {
      try {
        setLoading(true);
        const data = await pharmaAPI.getComplianceStatus(companyId);
        setComplianceData(data);
      } catch (error) {
        showNotification('Error loading compliance data', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchComplianceStatus();
  }, [companyId]);

  return (
    <div className="dgda-compliance-status">
      <ComplianceHeader companyId={companyId} status={complianceData?.status} />
      <SubmissionHistory 
        submissions={submissionHistory}
        onSubmissionClick={onSubmissionClick}
      />
    </div>
  );
};
```

### Database Standards - PostgreSQL with TypeORM

#### Schema Design for Pharmaceutical Domain
- **Compliance Tables**: Dedicated tables for DGDA submissions and audit trails
- **Customer Hierarchy**: Support for pharmaceutical supply chain relationships
- **Data Encryption**: Sensitive pharmaceutical data encrypted at column level
- **Audit Trails**: Complete history tracking for regulatory compliance

```typescript
// PharmaFlow Database Entity Example
@Entity('dgda_submissions')
export class DGDASubmission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  companyId: string;

  @Column({ type: 'enum', enum: SubmissionType })
  submissionType: SubmissionType;

  @Column({ type: 'json' })
  submissionData: Record<string, any>;

  @Column({ type: 'enum', enum: SubmissionStatus, default: 'draft' })
  status: SubmissionStatus;

  @Column({ type: 'timestamp' })
  submissionDeadline: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => AuditTrail, auditTrail => auditTrail.submission)
  auditTrails: AuditTrail[];
}
```

## Error Handling Standards

### Pharmaceutical Domain Error Classes
- **ComplianceError**: DGDA regulatory compliance violations
- **ValidationError**: Pharmaceutical data validation failures
- **IntegrationError**: ERP and external system connection issues
- **SecurityError**: Data protection and access control violations

```typescript
// PharmaFlow Error Handling
export class ComplianceError extends Error {
  constructor(
    public code: string,
    message: string,
    public context: {
      companyId?: string;
      submissionId?: string;
      dgdaRequirement?: string;
    } = {}
  ) {
    super(message);
    this.name = 'ComplianceError';
    this.timestamp = new Date().toISOString();
  }
}

export class PharmacuticalValidationError extends Error {
  constructor(
    public field: string,
    message: string,
    public value: any,
    public requirements: string[]
  ) {
    super(`Pharmaceutical validation failed for ${field}: ${message}`);
    this.name = 'PharmaceuticalValidationError';
  }
}
```

## Security Standards for Pharmaceutical Data

### DGDA Compliance Security
- **Data Encryption**: AES-256 encryption for all pharmaceutical customer data
- **Access Control**: Role-based permissions with pharmaceutical hierarchy support
- **Audit Logging**: Complete activity logs for DGDA compliance requirements
- **Session Management**: Secure session handling with pharmaceutical user roles

### API Security Standards
- **Authentication**: JWT tokens with pharmaceutical role claims
- **Authorization**: Endpoint-level permissions based on pharmaceutical access levels
- **Rate Limiting**: Protect against abuse while supporting legitimate pharmaceutical workflows
- **Input Validation**: Comprehensive validation for pharmaceutical industry data types

```typescript
// PharmaFlow Security Middleware
const validatePharmaceuticalAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user as PharmaceuticalUser;
    const requiredRole = req.route.path.includes('/dgda') ? 'regulatory_officer' : 'user';
    
    if (!user.hasRole(requiredRole)) {
      throw new SecurityError('INSUFFICIENT_PHARMACEUTICAL_PERMISSIONS', {
        userId: user.id,
        requiredRole,
        userRoles: user.roles
      });
    }

    // Log access for DGDA audit requirements
    await auditLogger.logAccess({
      userId: user.id,
      companyId: user.companyId,
      resource: req.path,
      action: req.method,
      timestamp: new Date()
    });

    next();
  } catch (error) {
    res.status(403).json({ error: 'Access denied for pharmaceutical resource' });
  }
};
```

## Testing Standards

### Unit Testing - Jest with TypeScript
- **Test Coverage**: Minimum 90% coverage for compliance-critical code paths
- **Pharmaceutical Scenarios**: Test cases covering DGDA submission workflows
- **Mock Data**: Realistic pharmaceutical industry test data and scenarios

```typescript
// PharmaFlow Test Example
describe('DGDA Submission Service', () => {
  let submissionService: DGDASubmissionService;
  let mockDGDAPortal: jest.Mocked<DGDAPortalAPI>;

  beforeEach(() => {
    mockDGDAPortal = createMockDGDAPortal();
    submissionService = new DGDASubmissionService(mockDGDAPortal);
  });

  describe('submitNewDrugApplication', () => {
    it('should successfully submit new drug application with valid data', async () => {
      const submissionData = createValidNewDrugSubmission();
      mockDGDAPortal.submitApplication.mockResolvedValue({
        submissionId: 'DGDA-2024-001',
        status: 'submitted'
      });

      const result = await submissionService.submitNewDrugApplication(submissionData);

      expect(result.success).toBe(true);
      expect(result.submissionId).toBe('DGDA-2024-001');
      expect(mockDGDAPortal.submitApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'new_drug',
          companyId: submissionData.companyId
        })
      );
    });

    it('should handle DGDA portal rejection with proper error handling', async () => {
      const submissionData = createInvalidNewDrugSubmission();
      mockDGDAPortal.submitApplication.mockRejectedValue(
        new DGDAPortalError('INVALID_DOCUMENTATION', 'Missing required certificates')
      );

      await expect(submissionService.submitNewDrugApplication(submissionData))
        .rejects.toThrow(ComplianceError);
    });
  });
});
```

### Integration Testing - Pharmaceutical Workflows
- **DGDA Portal Integration**: Test actual API connectivity and submission workflows
- **ERP Integration**: Validate customer data synchronization with pharmaceutical ERP systems
- **End-to-End Testing**: Complete pharmaceutical user journeys from customer creation to compliance reporting

## Documentation Standards

### API Documentation - OpenAPI/Swagger
- **Pharmaceutical Examples**: Real-world pharmaceutical industry data examples
- **Compliance Notes**: DGDA regulatory requirements for each endpoint
- **Error Scenarios**: Comprehensive error response documentation

### Code Documentation - TSDoc
- **Domain Explanation**: Pharmaceutical industry context for complex business logic
- **Compliance Notes**: DGDA regulatory requirements and audit trail explanations
- **Integration Details**: ERP and external system integration specifications

```typescript
/**
 * Processes DGDA submission for pharmaceutical companies
 * 
 * @param submissionData - Complete submission package including all required DGDA documents
 * @param options - Processing options including priority and validation strictness
 * @returns Promise resolving to submission result with DGDA tracking information
 * 
 * @throws {ComplianceError} When submission fails DGDA validation requirements
 * @throws {ValidationError} When pharmaceutical data doesn't meet industry standards
 * 
 * @compliance DGDA regulations require complete audit trail for all submissions
 * @auditTrail All submission attempts are logged for regulatory compliance
 */
export async function processDGDASubmission(
  submissionData: DGDASubmissionData,
  options: SubmissionOptions = {}
): Promise<SubmissionResult>
```

## Performance Standards

### Response Time Requirements
- **Customer Operations**: <2 seconds for standard CRM operations
- **DGDA Submissions**: <5 seconds for compliance workflow operations
- **Analytics Dashboards**: <3 seconds for pharmaceutical business intelligence
- **API Endpoints**: <200ms average response time for core operations

### Database Performance
- **Query Optimization**: All pharmaceutical customer queries under 100ms
- **Index Strategy**: Optimized indexes for customer hierarchy and compliance searches
- **Caching Strategy**: Redis caching for frequently accessed pharmaceutical data

## Pharmaceutical Industry Compliance

### DGDA Regulatory Requirements
- **Complete Audit Trails**: Every system action logged with user, timestamp, and data changes
- **Data Retention**: Minimum 5-year retention for all pharmaceutical compliance data
- **Submission Accuracy**: 99%+ accuracy rate for DGDA portal submissions
- **Documentation Standards**: All code changes require compliance impact assessment

### Data Protection Standards
- **Pharmaceutical Data Classification**: Sensitive, confidential, and public data handling
- **Encryption Requirements**: All pharmaceutical customer data encrypted in transit and at rest
- **Access Controls**: Pharmaceutical role-based access with principle of least privilege
- **Backup and Recovery**: DGDA-compliant backup procedures with verified recovery capabilities

---

*These code standards ensure PharmaFlow delivers a secure, compliant, and high-quality pharmaceutical CRM platform meeting all DGDA regulatory requirements while providing exceptional user experience for Bangladesh's pharmaceutical industry.*
