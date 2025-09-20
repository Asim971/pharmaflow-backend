# Pharmaceutical Development Workflow Documentation

**PharmaFlow + .specify + AgentOS Integration Guide**

## Overview

This documentation covers the complete pharmaceutical development workflow that integrates the .specify framework with pharmaceutical AgentOS agents to create a unified development environment for Bangladesh's pharmaceutical industry with DGDA compliance.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Getting Started](#getting-started)
3. [DGDA Compliance Guidelines](#dgda-compliance-guidelines)
4. [Customer Hierarchy Management](#customer-hierarchy-management)
5. [Development Workflow](#development-workflow)
6. [VS Code Commands](#vs-code-commands)
7. [Pharmaceutical Agent Bridge](#pharmaceutical-agent-bridge)
8. [Templates and Scripts](#templates-and-scripts)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)

## Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                   Pharmaceutical Development                 │
│                        Workflow                            │
├─────────────────────────────────────────────────────────────┤
│  VS Code Commands (.vscode/commands/*.toml)                │
│  ├── specify.toml (Pharmaceutical feature specification)    │
│  ├── plan.toml (DGDA-compliant implementation planning)     │
│  └── tasks.toml (Pharmaceutical task generation)           │
├─────────────────────────────────────────────────────────────┤
│  .specify Framework (Pharmaceutical-Enhanced)              │
│  ├── constitution.md (DGDA compliance principles)          │
│  ├── Templates (Pharmaceutical-specific)                    │
│  │   ├── pharmaceutical-spec-template.md                   │
│  │   ├── pharmaceutical-tasks-template.md                  │
│  │   ├── spec-template.md (DGDA-enhanced)                  │
│  │   ├── plan-template.md (Compliance-aware)               │
│  │   └── agent-file-template.md (Pharma context)          │
│  └── Scripts (Pharmaceutical Integration)                   │
│      ├── update-agent-context.sh (AgentOS integration)     │
│      └── pharmaceutical-agent-bridge.sh (Agent coordination)│
├─────────────────────────────────────────────────────────────┤
│  Pharmaceutical AgentOS Agents                             │
│  ├── requirements-analysis-agent.md (DGDA requirements)    │
│  ├── architecture-design-agent.md (Compliance architecture)│
│  ├── task-manager-agent.md (Pharmaceutical task planning)  │
│  └── prompt-builder-agent.md (Industry-specific prompts)   │
├─────────────────────────────────────────────────────────────┤
│  PharmaFlow Application (Target System)                    │
│  ├── DGDA Compliance Features                              │
│  ├── Customer Hierarchy Management                         │
│  ├── Territory Management (Bangladesh)                     │
│  └── Audit Trail System                                    │
└─────────────────────────────────────────────────────────────┘
```

### Integration Benefits

1. **Structured Development**: .specify framework provides structured approach to pharmaceutical feature development
2. **DGDA Compliance by Design**: Built-in regulatory requirements in all development phases
3. **Expert Pharmaceutical Knowledge**: AgentOS agents provide industry-specific expertise and context
4. **Customer Hierarchy Awareness**: Multi-tier pharmaceutical relationships considered throughout development
5. **Audit Trail Everything**: Complete operation logging for regulatory compliance

## Getting Started

### Prerequisites

1. **Development Environment**:
   - VS Code with .specify extension
   - Node.js/Express for backend development
   - PostgreSQL for database with audit trail support
   - React.js/TypeScript for frontend development

2. **Pharmaceutical Context**:
   - Understanding of Bangladesh pharmaceutical industry
   - DGDA regulatory requirements knowledge
   - Customer hierarchy complexity awareness
   - Territory management requirements

### Initial Setup

1. **Clone and Initialize**:
   ```bash
   cd /path/to/pharma-project
   git init
   ```

2. **Verify Integration**:
   ```bash
   # Check .specify framework
   ls .specify/memory/constitution.md
   ls .specify/templates/pharmaceutical-*.md
   
   # Check AgentOS agents
   ls .agent-os/agents/*.md
   
   # Check VS Code commands
   ls .vscode/commands/*.toml
   ```

3. **Test Pharmaceutical Agent Bridge**:
   ```bash
   ./.specify/scripts/bash/pharmaceutical-agent-bridge.sh --help
   ```

## DGDA Compliance Guidelines

### Core DGDA Requirements

The pharmaceutical development workflow includes mandatory DGDA compliance requirements:

#### DCR-001: Audit Trail Compliance
```
Requirement: All pharmaceutical operations must generate immutable audit trails
Implementation: Complete change tracking with timestamps, user ID, operation details
Validation: Audit logs exportable in DGDA-approved formats
Code Example:
  await auditService.logOperation({
    entity: 'customer',
    operation: 'CREATE',
    userId: req.user.id,
    changes: customerData,
    dgdaCompliant: true
  });
```

#### DCR-002: Drug Registration Verification
```
Requirement: All pharmaceutical products verified against DGDA registration
Implementation: Real-time API integration with DGDA portal
Validation: Reject operations for non-registered drugs
Code Example:
  const dgdaStatus = await dgdaService.verifyRegistration(drugId);
  if (!dgdaStatus.isValid) {
    throw new DGDAComplianceError('Drug not registered');
  }
```

#### DCR-003: Regulatory Reporting
```
Requirement: Generate DGDA-compliant reports for regulatory submission
Implementation: Automated report generation in DGDA formats
Validation: Reports pass DGDA validation criteria
Code Example:
  const report = await reportingService.generateDGDAReport({
    type: 'MONTHLY_SUBMISSION',
    format: 'DGDA_STANDARD',
    period: currentMonth
  });
```

#### DCR-004: Data Retention and Archival
```
Requirement: Pharmaceutical data retained per DGDA guidelines (5+ years)
Implementation: Automated archival with DGDA-compliant retention
Validation: Data accessible throughout retention period
Code Example:
  await archivalService.scheduleRetention({
    entityType: 'pharmaceutical_transaction',
    retentionPeriod: '5_YEARS',
    dgdaCompliant: true
  });
```

#### DCR-005: Security and Access Control
```
Requirement: Pharmaceutical data access complies with DGDA security standards
Implementation: Role-based access control with pharmaceutical hierarchy
Validation: Access logs demonstrate DGDA security compliance
Code Example:
  @RequirePharmaceuticalRole(['REGULATORY_OFFICER', 'COMPANY_ADMIN'])
  @AuditTrail('DGDA_COMPLIANCE')
  async updateDrugRegistration(req, res) { ... }
```

### DGDA Compliance Validation

Use the pharmaceutical agent bridge for compliance validation:

```bash
# Validate feature for DGDA compliance
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh dgda-compliance

# Full pharmaceutical workflow with compliance gates
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all
```

## Customer Hierarchy Management

### Understanding Pharmaceutical Customer Hierarchy

The Bangladesh pharmaceutical industry operates with a complex customer hierarchy:

```
Pharmaceutical Company
├── Distributors (Tier 1)
│   ├── Regional Distributors
│   └── National Distributors
├── Retailers (Tier 2)
│   ├── Pharmacy Chains
│   ├── Independent Pharmacies
│   └── Medical Stores
└── Healthcare Providers (Tier 3)
    ├── Hospitals
    ├── Clinics
    └── Healthcare Centers
```

### Customer Hierarchy Implementation

#### Data Model Example
```typescript
interface PharmaceuticalCustomer {
  id: string;
  companyId: string;
  customerType: 'DISTRIBUTOR' | 'RETAILER' | 'PROVIDER';
  parentCustomerId?: string; // For hierarchy
  territoryId: string;
  dgdaComplianceStatus: boolean;
  hierarchyLevel: number;
  auditTrail: AuditTrail[];
}
```

#### Customer Hierarchy Service
```typescript
class CustomerHierarchyService {
  async createCustomerWithHierarchy(customerData: CreateCustomerRequest): Promise<PharmaceuticalCustomer> {
    // Validate customer hierarchy rules
    await this.validateHierarchyRules(customerData);
    
    // Create customer with audit trail
    const customer = await this.customerRepository.create({
      ...customerData,
      auditTrail: [{
        operation: 'CREATE',
        timestamp: new Date(),
        userId: customerData.createdBy,
        dgdaCompliant: true
      }]
    });
    
    // Update hierarchy relationships
    await this.updateHierarchyRelationships(customer);
    
    return customer;
  }
}
```

### Territory Management

Bangladesh pharmaceutical territory management considers:

1. **Administrative Boundaries**: 64 districts, 8 divisions
2. **Regulatory Zones**: DGDA regional offices
3. **Market Segments**: Urban vs rural pharmaceutical distribution
4. **Supply Chain Logistics**: Transportation and storage requirements

## Development Workflow

### Step 1: Create Pharmaceutical Feature Specification

Use the pharmaceutical-enhanced VS Code command:

```
Ctrl+Shift+P → "Specify: Create Pharmaceutical Feature"
```

Or use command directly:
```bash
# Command automatically uses pharmaceutical context
# Input: "DGDA customer management with audit trail"
# Output: Pharmaceutical feature spec with compliance requirements
```

**Generated Spec Includes**:
- DGDA compliance requirements (DCR-001 through DCR-005)
- Customer hierarchy considerations
- Audit trail specifications
- Bangladesh market context
- Territory management requirements

### Step 2: Plan Pharmaceutical Implementation

Use the pharmaceutical-enhanced planning command:

```
Ctrl+Shift+P → "Plan: Create Pharmaceutical Implementation Plan"
```

**Generated Plan Includes**:
- DGDA compliance architecture design
- Customer hierarchy data model
- Audit trail implementation strategy
- Territory management design
- ERP integration requirements

### Step 3: Generate Pharmaceutical Tasks

Use the pharmaceutical-enhanced task generation:

```
Ctrl+Shift+P → "Tasks: Generate Pharmaceutical Tasks"
```

**Generated Tasks Include**:
- DGDA compliance setup tasks
- Customer hierarchy implementation tasks
- Audit trail logging tasks
- Territory management tasks
- Regulatory testing tasks

### Step 4: Coordinate with Pharmaceutical Agents

Use the pharmaceutical agent bridge for coordination:

```bash
# Validate specification with requirements agent
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh validate-spec

# Design architecture with architecture agent
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh design-architecture

# Plan tasks with task manager agent
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh plan-tasks

# Build prompts with prompt builder agent
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh build-prompts

# Full coordination workflow
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all
```

## VS Code Commands

### Enhanced Pharmaceutical Commands

#### 1. Pharmaceutical Feature Specification (`specify.toml`)

**Purpose**: Create pharmaceutical feature specifications with DGDA compliance

**Usage**:
```
Ctrl+Shift+P → "Specify: Create Pharmaceutical Feature"
Input: "Customer hierarchy management with DGDA compliance"
```

**Output**:
- Feature specification with DGDA compliance requirements
- Customer hierarchy considerations
- Audit trail specifications
- Bangladesh market context

#### 2. Pharmaceutical Implementation Planning (`plan.toml`)

**Purpose**: Generate pharmaceutical implementation plans with compliance gates

**Usage**:
```
Ctrl+Shift+P → "Plan: Create Pharmaceutical Implementation Plan"
Input: Implementation details and pharmaceutical context
```

**Output**:
- DGDA-compliant architecture design
- Customer hierarchy data model
- Audit trail implementation strategy
- Pharmaceutical task dependencies

#### 3. Pharmaceutical Task Generation (`tasks.toml`)

**Purpose**: Generate pharmaceutical tasks with DGDA compliance gates

**Usage**:
```
Ctrl+Shift+P → "Tasks: Generate Pharmaceutical Tasks"
Input: Pharmaceutical context and compliance requirements
```

**Output**:
- Tasks with DGDA compliance requirements
- Customer hierarchy implementation tasks
- Audit trail logging tasks
- Regulatory testing tasks

## Pharmaceutical Agent Bridge

### Purpose

The pharmaceutical agent bridge (`pharmaceutical-agent-bridge.sh`) provides integration between the .specify framework and pharmaceutical AgentOS agents for unified workflow management.

### Available Operations

#### 1. Specification Validation
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh validate-spec [context]
```
**Purpose**: Validate pharmaceutical feature specifications for DGDA compliance
**Agent**: requirements-analysis-agent.md
**Output**: Validation results with compliance assessment

#### 2. Architecture Design
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh design-architecture [context]
```
**Purpose**: Design pharmaceutical architecture with DGDA compliance
**Agent**: architecture-design-agent.md
**Output**: Architecture requirements with compliance considerations

#### 3. Task Planning
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh plan-tasks [context]
```
**Purpose**: Plan pharmaceutical tasks with compliance gates
**Agent**: task-manager-agent.md
**Output**: Task planning with regulatory dependencies

#### 4. Prompt Building
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh build-prompts [context]
```
**Purpose**: Build pharmaceutical industry-specific prompts
**Agent**: prompt-builder-agent.md
**Output**: Industry-specific prompts with DGDA context

#### 5. DGDA Compliance Validation
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh dgda-compliance
```
**Purpose**: Validate complete DGDA compliance across all requirements
**Output**: Compliance report with pass/fail status

#### 6. Full Coordination
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all [context]
```
**Purpose**: Complete pharmaceutical workflow coordination
**Output**: All agents coordinated with comprehensive pharmaceutical artifacts

### Pharmaceutical Context Options

Use these context options for targeted pharmaceutical workflows:

- `customer-hierarchy`: Focus on pharmaceutical customer management
- `drug-registration`: Focus on DGDA drug registration workflows  
- `territory-management`: Focus on pharmaceutical territory sales
- `compliance-automation`: Focus on DGDA compliance automation

**Example**:
```bash
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all customer-hierarchy
```

## Templates and Scripts

### Pharmaceutical Templates

#### 1. Pharmaceutical Feature Specification Template
**File**: `.specify/templates/pharmaceutical-spec-template.md`
**Purpose**: Comprehensive pharmaceutical feature specification with DGDA compliance
**Sections**:
- Pharmaceutical context and DGDA alignment
- Customer hierarchy considerations
- DGDA compliance requirements (DCR-001 through DCR-005)
- Territory management requirements
- Audit trail specifications

#### 2. Pharmaceutical Tasks Template
**File**: `.specify/templates/pharmaceutical-tasks-template.md`
**Purpose**: Pharmaceutical task generation with DGDA compliance gates
**Features**:
- DGDA compliance setup tasks
- Pharmaceutical test-driven development
- Customer hierarchy implementation tasks
- Audit trail logging tasks
- Regulatory validation tasks

#### 3. Enhanced Standard Templates
**Files**: 
- `.specify/templates/spec-template.md` (DGDA-enhanced)
- `.specify/templates/plan-template.md` (Compliance-aware)
- `.specify/templates/agent-file-template.md` (Pharmaceutical context)

### Pharmaceutical Scripts

#### 1. Pharmaceutical Agent Context Update
**File**: `.specify/scripts/bash/update-agent-context.sh`
**Purpose**: Update AgentOS agents with pharmaceutical context
**Features**:
- Pharmaceutical context extraction
- AgentOS agent updates
- DGDA compliance context integration

#### 2. Pharmaceutical Agent Bridge
**File**: `.specify/scripts/bash/pharmaceutical-agent-bridge.sh`
**Purpose**: Coordinate between .specify framework and pharmaceutical AgentOS agents
**Features**:
- Multi-agent coordination
- DGDA compliance validation
- Pharmaceutical workflow management

## Best Practices

### 1. DGDA Compliance Best Practices

**Always Include Audit Trails**:
```typescript
// ✅ Good: Include audit trail in all operations
const result = await customerService.create(customerData, {
  auditTrail: true,
  dgdaCompliant: true,
  userId: req.user.id
});

// ❌ Bad: Missing audit trail
const result = await customerService.create(customerData);
```

**Validate Drug Registration**:
```typescript
// ✅ Good: Validate against DGDA registration
await dgdaService.validateDrugRegistration(drugId);
const customer = await customerService.addDrug(customerId, drugId);

// ❌ Bad: No DGDA validation
const customer = await customerService.addDrug(customerId, drugId);
```

**Use DGDA-Compliant Data Retention**:
```typescript
// ✅ Good: DGDA-compliant retention
await archivalService.scheduleRetention({
  entityId: customer.id,
  retentionPeriod: '5_YEARS', // DGDA requirement
  complianceFramework: 'DGDA'
});

// ❌ Bad: No retention policy
// Data might be lost before regulatory requirement period
```

### 2. Customer Hierarchy Best Practices

**Validate Hierarchy Rules**:
```typescript
// ✅ Good: Validate customer hierarchy relationships
const isValidHierarchy = await customerHierarchyService.validateRelationship({
  parentType: 'DISTRIBUTOR',
  childType: 'RETAILER',
  territory: 'DHAKA_NORTH'
});

if (!isValidHierarchy) {
  throw new HierarchyValidationError('Invalid customer relationship');
}

// ❌ Bad: No hierarchy validation
await customerService.createRelationship(parentId, childId);
```

**Territory Boundary Enforcement**:
```typescript
// ✅ Good: Enforce Bangladesh pharmaceutical territories
const territory = await territoryService.validateAssignment({
  customerId: customer.id,
  district: 'DHAKA',
  division: 'DHAKA',
  customerType: customer.type
});

// ❌ Bad: No territory validation
```

### 3. Development Workflow Best Practices

**Use Pharmaceutical Agent Bridge**:
```bash
# ✅ Good: Coordinate with pharmaceutical agents
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all customer-hierarchy

# ❌ Bad: Develop without pharmaceutical agent coordination
```

**Follow DGDA Compliance Gates**:
```bash
# ✅ Good: Validate compliance before implementation
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh dgda-compliance
# Only proceed if compliance validation passes

# ❌ Bad: Implement without compliance validation
```

**Use Pharmaceutical Templates**:
```bash
# ✅ Good: Use pharmaceutical-specific templates
# Templates automatically include DGDA compliance requirements

# ❌ Bad: Use generic templates without pharmaceutical context
```

## Troubleshooting

### Common Issues and Solutions

#### 1. DGDA Compliance Validation Failures

**Issue**: DGDA compliance validation fails with missing requirements
```
ERROR: DGDA compliance validation failed - audit trail requirements missing
```

**Solution**:
1. Check feature specification includes all DCR requirements
2. Verify audit trail implementation in data models
3. Ensure DGDA compliance context in all operations

```bash
# Re-run compliance validation
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh dgda-compliance

# Check compliance requirements
grep -r "DCR-" specs/current-feature/
```

#### 2. Customer Hierarchy Validation Errors

**Issue**: Customer hierarchy relationships fail validation
```
ERROR: Invalid customer hierarchy - RETAILER cannot be parent of DISTRIBUTOR
```

**Solution**:
1. Review pharmaceutical customer hierarchy rules
2. Validate customer types and relationships
3. Check territory assignments

```typescript
// Correct hierarchy: DISTRIBUTOR → RETAILER → PROVIDER
const hierarchyRules = {
  DISTRIBUTOR: { canHaveParent: [], canHaveChildren: ['RETAILER'] },
  RETAILER: { canHaveParent: ['DISTRIBUTOR'], canHaveChildren: ['PROVIDER'] },
  PROVIDER: { canHaveParent: ['RETAILER'], canHaveChildren: [] }
};
```

#### 3. Pharmaceutical Agent Bridge Issues

**Issue**: Agent bridge fails to coordinate with AgentOS agents
```
ERROR: Pharmaceutical agent not found: requirements-analysis-agent.md
```

**Solution**:
1. Verify AgentOS agents directory exists
2. Check agent file paths and permissions
3. Validate pharmaceutical context setup

```bash
# Check AgentOS agents
ls -la .agent-os/agents/

# Verify pharmaceutical agent bridge permissions
chmod +x .specify/scripts/bash/pharmaceutical-agent-bridge.sh

# Test agent bridge
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh --help
```

#### 4. Template and Script Issues

**Issue**: Pharmaceutical templates not found or corrupted
```
ERROR: Pharmaceutical template not found: pharmaceutical-spec-template.md
```

**Solution**:
1. Verify pharmaceutical templates exist
2. Check template content and format
3. Regenerate templates if necessary

```bash
# Check pharmaceutical templates
ls -la .specify/templates/pharmaceutical-*.md

# Verify template content
head -20 .specify/templates/pharmaceutical-spec-template.md
```

### Debug Mode

Enable debug mode for detailed pharmaceutical workflow logging:

```bash
# Set debug environment
export PHARMA_DEBUG=true

# Run with verbose logging
./.specify/scripts/bash/pharmaceutical-agent-bridge.sh coordinate-all customer-hierarchy
```

### Support and Documentation

For additional support with pharmaceutical development workflow:

1. **DGDA Compliance**: Review Bangladesh DGDA regulations and requirements
2. **Customer Hierarchy**: Study pharmaceutical supply chain relationships
3. **Territory Management**: Understand Bangladesh administrative boundaries
4. **Integration Issues**: Check .specify framework and AgentOS documentation

---

## Conclusion

This pharmaceutical development workflow successfully integrates the .specify framework with pharmaceutical AgentOS agents to provide:

1. **Structured Pharmaceutical Development** with .specify framework templates and workflows
2. **DGDA Compliance by Design** with built-in regulatory requirements
3. **Customer Hierarchy Management** for complex pharmaceutical relationships
4. **Audit Trail Everything** for complete regulatory compliance
5. **Bangladesh Market Ready** with local industry context

The integrated workflow ensures that all pharmaceutical features developed follow DGDA compliance requirements, address customer hierarchy complexity, and maintain complete audit trails for regulatory review.

**Ready for Production**: The pharmaceutical development workflow is now complete and ready for use in developing DGDA-compliant pharmaceutical applications for the Bangladesh market.