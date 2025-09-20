# Pharmaceutical CRM Models - Extension Guide

## Overview

This guide provides patterns and guidelines for extending the pharmaceutical models following established conventions. Use this guide when adding new models, modifying existing ones, or integrating with external systems.

## Table of Contents

1. [Model Architecture](#model-architecture)
2. [Naming Conventions](#naming-conventions)
3. [Adding New Models](#adding-new-models)
4. [Conflict Resolution](#conflict-resolution)
5. [DGDA Compliance Patterns](#dgda-compliance-patterns)
6. [Audit Trail Integration](#audit-trail-integration)
7. [TypeScript Best Practices](#typescript-best-practices)
8. [Testing Guidelines](#testing-guidelines)

## Model Architecture

### Core Design Principles

1. **Auditable Entities**: All models extend `AuditableEntity` for compliance tracking
2. **Bangladesh Focus**: Models are designed specifically for Bangladesh pharmaceutical regulations
3. **DGDA Compliance**: Integrated regulatory compliance with Bangladesh DGDA requirements
4. **Type Safety**: Comprehensive TypeScript typing with enum-based validation
5. **Conflict Prevention**: Explicit aliases for conflicting type names

### Model Categories

```
src/models/
├── audit-trail.ts          # Base auditable entity interface
├── company.ts              # Pharmaceutical company models
├── customer.ts             # Customer and distribution hierarchy
├── document.ts             # Document management
├── dgda-submission.ts      # DGDA regulatory submissions
├── compliance.ts           # Compliance tracking
├── territory.ts            # Sales territory management
├── sales-pipeline.ts       # Sales process management
├── campaign.ts             # Marketing campaigns
├── analytics.ts            # Business intelligence
├── erp-integration.ts      # ERP system integration
├── payment-integration.ts  # Payment system integration
├── validation-integration.ts # Data validation
├── message-queue.ts        # Messaging system
└── index.ts                # Main export file with conflict resolution
```

## Naming Conventions

### Interface Naming

- **Primary Entities**: Use `Pharmaceutical` prefix
  ```typescript
  // ✓ Correct
  export interface PharmaceuticalCustomer extends AuditableEntity
  export interface PharmaceuticalDocument extends AuditableEntity
  
  // ✗ Avoid (conflicts with generic types)
  export interface Customer extends AuditableEntity
  export interface Document extends AuditableEntity
  ```

- **Supporting Interfaces**: Use descriptive domain names
  ```typescript
  export interface CustomerAddress
  export interface CustomerContact
  export interface CustomerFinancial
  export interface DocumentWorkflow
  export interface SubmissionTimeline
  ```

### Enum Naming

- **Domain-Specific**: Include context to avoid conflicts
  ```typescript
  // ✓ Correct - Clear context
  export enum CustomerTier
  export enum SubmissionStatus
  export enum DocumentStatus
  
  // ✗ Avoid - Too generic, likely to conflict
  export enum Status
  export enum Type
  ```

- **Value Naming**: Use UPPER_SNAKE_CASE with clear meaning
  ```typescript
  export enum CustomerTier {
    PHARMACEUTICAL_COMPANY = 'PHARMACEUTICAL_COMPANY',
    NATIONAL_DISTRIBUTOR = 'NATIONAL_DISTRIBUTOR',
    REGIONAL_DISTRIBUTOR = 'REGIONAL_DISTRIBUTOR',
    HOSPITAL = 'HOSPITAL',
    CLINIC = 'CLINIC'
  }
  ```

### File Naming

- Use kebab-case for file names
- Include domain context: `customer-analytics.ts`, `dgda-submission.ts`
- Group related models in single files when logical

## Adding New Models

### Step 1: Create the Model File

```typescript
/**
 * New Model - T004: Core Entity Models Agent
 * 
 * Brief description of the model's purpose and scope.
 * Include Bangladesh pharmaceutical context and DGDA compliance notes.
 * 
 * This model represents [entity] in Bangladesh pharmaceutical operations
 * with [specific features] and [compliance requirements].
 */

import { AuditableEntity } from './audit-trail';

// Define enums first
export enum NewModelStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

// Define supporting interfaces
export interface NewModelConfig {
  // Configuration properties
}

// Define main entity interface
export interface PharmaceuticalNewModel extends AuditableEntity {
  /** Unique identifier */
  id: string;
  
  /** Required properties */
  name: string;
  status: NewModelStatus;
  
  /** Optional properties */
  description?: string;
  
  /** Nested objects */
  config: NewModelConfig;
}

// Define request/response interfaces
export interface CreateNewModelRequest {
  name: string;
  status: NewModelStatus;
  config: NewModelConfig;
}

export interface UpdateNewModelRequest {
  name?: string;
  status?: NewModelStatus;
  config?: Partial<NewModelConfig>;
}

// Define query interface
export interface NewModelQuery {
  id?: string;
  name?: string;
  status?: NewModelStatus;
  // Pagination
  limit?: number;
  offset?: number;
  // Sorting
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'ASC' | 'DESC';
}

// Define utility class
export class NewModelUtils {
  static validateModel(model: PharmaceuticalNewModel): boolean {
    return Boolean(model.id && model.name && model.status);
  }
  
  static formatDisplayName(model: PharmaceuticalNewModel): string {
    return `${model.name} (${model.status})`;
  }
}
```

### Step 2: Update the Index File

Add exports to `src/models/index.ts`:

```typescript
// ==========================================
// New Model Section
// ==========================================

export * from './new-model';

// OR if there are conflicts, use explicit exports:
export {
  NewModelStatus,
  NewModelConfig,
  PharmaceuticalNewModel,
  CreateNewModelRequest,
  UpdateNewModelRequest,
  NewModelQuery,
  NewModelUtils,
  // Use alias if needed to avoid conflicts
  ConflictingType as NewModelConflictingType
} from './new-model';
```

### Step 3: Update Usage Examples

Add examples to `examples/usage.ts`:

```typescript
import { 
  PharmaceuticalNewModel,
  NewModelStatus,
  NewModelUtils
} from '../src/models/index.js';

export function createNewModelExample(): Partial<PharmaceuticalNewModel> {
  return {
    id: 'NEW-001',
    name: 'Example New Model',
    status: NewModelStatus.ACTIVE,
    config: {
      // Configuration properties
    },
    auditInfo: {
      createdBy: 'system',
      createdAt: new Date(),
      updatedBy: 'system',
      updatedAt: new Date(),
      version: 1
    }
  };
}
```

## Conflict Resolution

### Identifying Conflicts

When adding new models, check for naming conflicts:

1. **Enum Conflicts**: Multiple enums with same name
2. **Interface Conflicts**: Generic interface names
3. **Type Conflicts**: Common type names like `Status`, `Type`, `Config`

### Resolution Strategies

#### 1. Explicit Exports with Aliases

```typescript
// In index.ts
export {
  DocumentType as GeneralDocumentType  // From document.ts
} from './document';

export {
  DocumentType as DGDADocumentType     // From dgda-submission.ts  
} from './dgda-submission';
```

#### 2. Namespace-Based Naming

```typescript
// Instead of generic names
export enum Status
export enum Type

// Use domain-specific names
export enum CustomerStatus
export enum DocumentType
export enum SubmissionType
```

#### 3. Prefixed Interfaces

```typescript
// Instead of
export interface Customer
export interface Document

// Use prefixed names
export interface PharmaceuticalCustomer
export interface PharmaceuticalDocument
```

## DGDA Compliance Patterns

### Required DGDA Fields

All entities dealing with regulatory matters should include:

```typescript
export interface DGDACompliantEntity extends AuditableEntity {
  /** DGDA registration number */
  dgdaRegistrationNumber?: string;
  
  /** DGDA compliance status */
  dgdaComplianceStatus: ComplianceStatus;
  
  /** Last DGDA compliance check */
  lastDGDACheck?: Date;
  
  /** Next DGDA review date */
  nextDGDAReview?: Date;
  
  /** DGDA license number */
  dgdaLicenseNumber?: string;
  
  /** DGDA license expiry */
  dgdaLicenseExpiry?: Date;
}
```

### DGDA Validation Patterns

```typescript
export class DGDAValidationUtils {
  static validateDGDARegistration(registrationNumber: string): boolean {
    // DGDA registration number format validation
    return /^DGDA-[A-Z]{2,4}-\d{3,6}-\d{4}$/.test(registrationNumber);
  }
  
  static validateDGDALicense(licenseNumber: string): boolean {
    // DGDA license number format validation
    return /^DGDA-[A-Z]{1,3}-\d{3,6}-\d{4}$/.test(licenseNumber);
  }
  
  static isComplianceExpiringSoon(entity: DGDACompliantEntity): boolean {
    if (!entity.nextDGDAReview) return false;
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return entity.nextDGDAReview <= thirtyDaysFromNow;
  }
}
```

## Audit Trail Integration

### Required Implementation

All models MUST extend `AuditableEntity`:

```typescript
import { AuditableEntity } from './audit-trail';

export interface YourModel extends AuditableEntity {
  // Your model properties
}
```

### Audit Info Usage

```typescript
export function createModelWithAudit(data: CreateModelRequest, userId: string): YourModel {
  return {
    ...data,
    id: generateId(),
    auditInfo: {
      createdBy: userId,
      createdAt: new Date(),
      updatedBy: userId,
      updatedAt: new Date(),
      version: 1
    }
  };
}

export function updateModelWithAudit(
  existing: YourModel, 
  updates: UpdateModelRequest, 
  userId: string
): YourModel {
  return {
    ...existing,
    ...updates,
    auditInfo: {
      ...existing.auditInfo,
      updatedBy: userId,
      updatedAt: new Date(),
      version: existing.auditInfo.version + 1
    }
  };
}
```

## TypeScript Best Practices

### 1. Strict Type Definitions

```typescript
// ✓ Use specific types
export interface CustomerFinancial {
  creditLimit: number;              // Specific number type
  paymentTerms: PaymentTerms;       // Specific enum type
  currency: 'BDT' | 'USD' | 'EUR';  // Union type for known values
}

// ✗ Avoid loose types
export interface CustomerFinancial {
  creditLimit: any;                 // Too loose
  paymentTerms: string;             // Should use enum
  currency: string;                 // Should use union type
}
```

### 2. Optional vs Required Fields

```typescript
export interface PharmaceuticalModel {
  // Required fields
  id: string;
  name: string;
  status: ModelStatus;
  
  // Optional fields with clear defaults
  description?: string;
  metadata?: Record<string, any>;
  
  // Required nested objects
  auditInfo: AuditInfo;
  
  // Optional nested objects
  settings?: ModelSettings;
}
```

### 3. Enum Best Practices

```typescript
// ✓ Use string enums for serialization
export enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

// ✓ Include comprehensive values
export enum CustomerTier {
  PHARMACEUTICAL_COMPANY = 'PHARMACEUTICAL_COMPANY',
  NATIONAL_DISTRIBUTOR = 'NATIONAL_DISTRIBUTOR',
  REGIONAL_DISTRIBUTOR = 'REGIONAL_DISTRIBUTOR',
  // ... all possible values
}

// ✗ Avoid numeric enums in business logic
export enum Status {
  ACTIVE,      // Becomes 0
  INACTIVE     // Becomes 1
}
```

## Testing Guidelines

### Unit Test Structure

```typescript
// tests/models/new-model.test.ts
import {
  PharmaceuticalNewModel,
  NewModelStatus,
  NewModelUtils,
  CreateNewModelRequest
} from '../../src/models/new-model';

describe('PharmaceuticalNewModel', () => {
  describe('NewModelUtils', () => {
    it('should validate model correctly', () => {
      const validModel: PharmaceuticalNewModel = {
        id: 'TEST-001',
        name: 'Test Model',
        status: NewModelStatus.ACTIVE,
        config: {},
        auditInfo: {
          createdBy: 'test',
          createdAt: new Date(),
          updatedBy: 'test',
          updatedAt: new Date(),
          version: 1
        }
      };
      
      expect(NewModelUtils.validateModel(validModel)).toBe(true);
    });
    
    it('should format display name correctly', () => {
      const model: PharmaceuticalNewModel = {
        // ... model properties
      };
      
      const displayName = NewModelUtils.formatDisplayName(model);
      expect(displayName).toBe('Test Model (ACTIVE)');
    });
  });
});
```

### Integration Test Patterns

```typescript
// tests/integration/model-integration.test.ts
describe('Model Integration', () => {
  it('should handle DGDA compliance workflow', () => {
    // Test full workflow from creation to compliance tracking
  });
  
  it('should maintain audit trail through updates', () => {
    // Test audit trail integrity
  });
  
  it('should resolve import conflicts correctly', () => {
    // Test that aliased imports work correctly
  });
});
```

## Migration Guidelines

### Adding Fields to Existing Models

1. **Always use optional fields for new additions**:
   ```typescript
   export interface ExistingModel extends AuditableEntity {
     // Existing fields
     id: string;
     name: string;
     
     // New fields - always optional
     newField?: string;
     newNestedObject?: NewObjectType;
   }
   ```

2. **Provide default values in utilities**:
   ```typescript
   export class ModelUtils {
     static withDefaults(model: Partial<ExistingModel>): ExistingModel {
       return {
         ...model,
         newField: model.newField ?? 'default-value',
         newNestedObject: model.newNestedObject ?? {},
       } as ExistingModel;
     }
   }
   ```

### Version Management

Track model changes with version numbers:

```typescript
/**
 * Model Version History:
 * v1.0 - Initial implementation
 * v1.1 - Added DGDA compliance fields
 * v1.2 - Added payment integration
 * v2.0 - Breaking: Restructured hierarchy
 */

export const MODEL_VERSION = '2.0';

export interface ModelVersionInfo {
  version: string;
  compatibleVersions: string[];
  breakingChanges?: string[];
}
```

## Conclusion

Following these patterns ensures:

1. **Consistency** across all pharmaceutical models
2. **Type Safety** with comprehensive TypeScript typing
3. **DGDA Compliance** for Bangladesh regulatory requirements
4. **Conflict Prevention** through proper naming and aliasing
5. **Maintainability** with clear conventions and documentation
6. **Extensibility** for future pharmaceutical requirements

For questions or clarifications, refer to existing model implementations in the `src/models/` directory or the usage examples in `examples/usage.ts`.