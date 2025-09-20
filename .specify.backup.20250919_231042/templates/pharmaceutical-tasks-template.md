# Pharmaceutical Tasks: [FEATURE NAME] - DGDA Compliance Required

**Input**: Pharmaceutical design documents from `/specs/[###-pharmaceutical-feature-name]/`
**Prerequisites**: pharmaceutical plan.md (required), pharmaceutical research.md, pharmaceutical data-model.md, pharmaceutical contracts/
**Pharmaceutical Context**: DGDA compliance, customer hierarchy, audit trails, Bangladesh market

## Pharmaceutical Execution Flow (main)
```
1. Load pharmaceutical plan.md from feature directory
   → If not found: ERROR "No pharmaceutical implementation plan found"
   → Extract: pharma tech stack, DGDA compliance libraries, pharmaceutical structure
   → Validate: DGDA compliance requirements, audit trail capabilities, customer hierarchy support
2. Load pharmaceutical design documents:
   → pharmaceutical data-model.md: Extract entities with customer hierarchy → pharmaceutical model tasks
   → pharmaceutical contracts/: Each API file → pharmaceutical contract test with DGDA validation
   → pharmaceutical research.md: Extract DGDA compliance decisions → pharmaceutical setup tasks
3. **DGDA Compliance Validation**:
   → Run pharmaceutical-agent-bridge.sh dgda-compliance for regulatory requirement validation
   → Ensure all pharmaceutical tasks include audit trail logging
   → Verify customer hierarchy complexity is addressed
4. Generate pharmaceutical tasks by category:
   → Pharmaceutical Setup: project init, DGDA compliance dependencies, pharmaceutical linting
   → DGDA Tests: contract tests with regulatory validation, integration tests with audit trails
   → Pharmaceutical Core: models with customer hierarchy, services with DGDA integration, CLI with regulatory reporting
   → Pharmaceutical Integration: DB with audit trails, middleware with DGDA logging, ERP integration
   → Pharmaceutical Polish: unit tests with regulatory scenarios, performance with Bangladesh data, pharmaceutical docs
5. Apply pharmaceutical task rules:
   → Different pharmaceutical files = mark [P] for parallel (with compliance coordination)
   → Same pharmaceutical file = sequential (no [P]) with DGDA compliance gates
   → DGDA compliance tests before pharmaceutical implementation (regulatory TDD)
   → Customer hierarchy validation before multi-tier operations
6. Number pharmaceutical tasks sequentially (PT001, PT002... - Pharmaceutical Task)
7. Generate pharmaceutical dependency graph with DGDA compliance gates
8. Create pharmaceutical parallel execution examples with compliance coordination
9. Validate pharmaceutical task completeness:
   → All pharmaceutical contracts have DGDA compliance tests?
   → All pharmaceutical entities have customer hierarchy models?
   → All pharmaceutical endpoints have audit trail implementation?
   → All DGDA regulatory requirements addressed?
10. Return: SUCCESS (pharmaceutical tasks ready for execution with regulatory compliance)
```

## Pharmaceutical Task Format: `[PT-ID] [P?] Description + DGDA Compliance`
- **[P]**: Can run in parallel (different pharmaceutical files, no compliance conflicts)
- **PT**: Pharmaceutical Task identifier for regulatory tracking
- Include exact pharmaceutical file paths with audit trail context in descriptions
- All pharmaceutical tasks must include DGDA compliance considerations

## Pharmaceutical Path Conventions
- **Single pharmaceutical project**: `src/pharma/`, `tests/pharma/` at repository root
- **Pharmaceutical web app**: `backend/src/pharma/`, `frontend/src/pharma/`
- **Pharmaceutical mobile**: `api/src/pharma/`, `ios/src/pharma/` or `android/src/pharma/`
- **DGDA compliance**: `src/dgda/`, `tests/dgda/` for regulatory features
- **Customer hierarchy**: `src/customers/`, `tests/customers/` for multi-tier management
- Paths shown below assume pharmaceutical project - adjust based on pharmaceutical plan.md structure

## Phase 3.1: Pharmaceutical Setup with DGDA Compliance
- [ ] PT001 Create pharmaceutical project structure per DGDA-compliant implementation plan
- [ ] PT002 Initialize [language] pharmaceutical project with [framework] dependencies + DGDA compliance libraries
- [ ] PT003 [P] Configure pharmaceutical linting and formatting tools with DGDA audit trail standards
- [ ] PT004 [P] Setup DGDA compliance logging framework with audit trail capabilities
- [ ] PT005 [P] Configure pharmaceutical customer hierarchy data validation framework

## Phase 3.2: DGDA Compliance Tests First (Regulatory TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These pharmaceutical tests MUST be written with DGDA compliance and MUST FAIL before ANY implementation**
- [ ] PT006 [P] DGDA Contract test POST /api/pharma/customers with regulatory validation in tests/pharma/contract/test_customers_post_dgda.py
- [ ] PT007 [P] DGDA Contract test GET /api/pharma/customers/{id} with audit trail in tests/pharma/contract/test_customers_get_dgda.py
- [ ] PT008 [P] Pharmaceutical integration test customer hierarchy registration with DGDA compliance in tests/pharma/integration/test_customer_hierarchy_dgda.py
- [ ] PT009 [P] DGDA integration test territory management with regulatory boundaries in tests/pharma/integration/test_territory_dgda.py
- [ ] PT010 [P] Pharmaceutical audit trail integration test with DGDA compliance logging in tests/pharma/integration/test_audit_trail_dgda.py
- [ ] PT011 [P] Customer hierarchy complexity test with multi-tier pharmaceutical relationships in tests/pharma/integration/test_multi_tier_customers.py

## Phase 3.3: Pharmaceutical Core Implementation with DGDA Compliance (ONLY after regulatory tests are failing)
- [ ] PT012 [P] Pharmaceutical customer model with hierarchy support in src/pharma/models/customer.py
- [ ] PT013 [P] DGDA audit trail model with regulatory logging in src/pharma/models/audit_trail.py
- [ ] PT014 [P] Territory model with Bangladesh pharmaceutical boundaries in src/pharma/models/territory.py
- [ ] PT015 [P] PharmaceuticalCustomerService with DGDA compliance CRUD in src/pharma/services/customer_service.py
- [ ] PT016 [P] DGDA audit service with regulatory trail logging in src/pharma/services/audit_service.py
- [ ] PT017 [P] Territory management service with pharmaceutical boundaries in src/pharma/services/territory_service.py
- [ ] PT018 [P] Pharmaceutical CLI --create-customer with DGDA compliance in src/pharma/cli/customer_commands.py
- [ ] PT019 [P] DGDA CLI --audit-report with regulatory compliance in src/pharma/cli/audit_commands.py
- [ ] PT020 POST /api/pharma/customers endpoint with customer hierarchy validation and audit trail
- [ ] PT021 GET /api/pharma/customers/{id} endpoint with DGDA compliance verification and audit logging
- [ ] PT022 Pharmaceutical input validation with customer hierarchy complexity and DGDA requirements
- [ ] PT023 DGDA error handling and regulatory compliance logging with audit trail
- [ ] PT024 Pharmaceutical customer hierarchy validation with multi-tier relationship support

## Phase 3.4: Pharmaceutical Integration with DGDA Compliance
- [ ] PT025 Connect PharmaceuticalCustomerService to DB with DGDA audit trail logging
- [ ] PT026 Pharmaceutical auth middleware with customer hierarchy role-based access control
- [ ] PT027 DGDA compliance request/response logging with regulatory audit trail
- [ ] PT028 Pharmaceutical CORS and security headers with healthcare data protection standards
- [ ] PT029 ERP integration middleware for pharmaceutical customer master data synchronization
- [ ] PT030 DGDA portal integration for real-time drug registration verification
- [ ] PT031 Bangladesh banking API integration for pharmaceutical payment processing with audit trails

## Phase 3.5: Pharmaceutical Polish with DGDA Compliance
- [ ] PT032 [P] Unit tests for pharmaceutical validation with DGDA compliance scenarios in tests/pharma/unit/test_pharma_validation.py
- [ ] PT033 [P] DGDA compliance performance tests (<200ms with audit trail logging) in tests/pharma/performance/test_dgda_performance.py
- [ ] PT034 [P] Customer hierarchy performance tests with Bangladesh pharmaceutical data volumes in tests/pharma/performance/test_hierarchy_performance.py
- [ ] PT035 [P] Update pharmaceutical documentation docs/pharma-api.md with DGDA compliance guidelines
- [ ] PT036 [P] Update DGDA compliance documentation docs/dgda-compliance.md with regulatory requirements
- [ ] PT037 Remove pharmaceutical code duplication while maintaining DGDA compliance standards
- [ ] PT038 Run pharmaceutical manual-testing.md with customer hierarchy and DGDA compliance scenarios
- [ ] PT039 DGDA compliance audit and regulatory validation review
- [ ] PT040 Pharmaceutical industry expert review and validation

## Pharmaceutical Dependencies with DGDA Compliance Gates
- DGDA compliance setup (PT001-PT005) before all pharmaceutical development
- Pharmaceutical tests with regulatory validation (PT006-PT011) before implementation (PT012-PT024)
- DGDA compliance gate: PT013 (audit trail model) blocks PT015, PT016, PT020, PT021, PT025
- Customer hierarchy gate: PT012 (customer model) blocks PT015, PT020, PT025
- Pharmaceutical territory gate: PT014 (territory model) blocks PT017, PT029
- DGDA integration gate: PT026 (auth middleware) blocks PT028, PT030, PT031
- Pharmaceutical implementation before polish (PT032-PT040)

## Pharmaceutical Parallel Execution Example with DGDA Compliance
```
# Launch DGDA compliance tests PT006-PT011 together:
Task: "DGDA Contract test POST /api/pharma/customers with regulatory validation in tests/pharma/contract/test_customers_post_dgda.py"
Task: "DGDA Contract test GET /api/pharma/customers/{id} with audit trail in tests/pharma/contract/test_customers_get_dgda.py"
Task: "Pharmaceutical integration test customer hierarchy registration with DGDA compliance in tests/pharma/integration/test_customer_hierarchy_dgda.py"
Task: "DGDA integration test territory management with regulatory boundaries in tests/pharma/integration/test_territory_dgda.py"
Task: "Pharmaceutical audit trail integration test with DGDA compliance logging in tests/pharma/integration/test_audit_trail_dgda.py"
Task: "Customer hierarchy complexity test with multi-tier pharmaceutical relationships in tests/pharma/integration/test_multi_tier_customers.py"

# Launch pharmaceutical models PT012-PT014 together (after tests fail):
Task: "Pharmaceutical customer model with hierarchy support in src/pharma/models/customer.py"
Task: "DGDA audit trail model with regulatory logging in src/pharma/models/audit_trail.py"  
Task: "Territory model with Bangladesh pharmaceutical boundaries in src/pharma/models/territory.py"
```

## Pharmaceutical Notes
- [P] pharmaceutical tasks = different files, no DGDA compliance conflicts
- Verify DGDA compliance tests fail before implementing pharmaceutical features
- Commit after each pharmaceutical task with audit trail message
- Avoid: vague pharmaceutical tasks, same file conflicts, missing DGDA compliance context

## Pharmaceutical Task Generation Rules
*Applied during pharmaceutical main() execution with DGDA compliance*

1. **From Pharmaceutical Contracts**:
   - Each pharmaceutical contract file → DGDA compliance contract test task [P]
   - Each pharmaceutical endpoint → implementation task with audit trail
   
2. **From Pharmaceutical Data Model**:
   - Each pharmaceutical entity → model creation task with customer hierarchy support [P]
   - Pharmaceutical relationships → service layer tasks with DGDA compliance
   
3. **From Pharmaceutical User Stories**:
   - Each pharmaceutical story → integration test with DGDA compliance [P]
   - Pharmaceutical quickstart scenarios → validation tasks with regulatory requirements

4. **Pharmaceutical Ordering with DGDA Compliance**:
   - Pharmaceutical Setup → DGDA Tests → Pharmaceutical Models → Pharmaceutical Services → Pharmaceutical Endpoints → Pharmaceutical Polish
   - DGDA compliance dependencies block parallel execution
   - Customer hierarchy complexity gates block multi-tier operations

## Pharmaceutical Validation Checklist with DGDA Compliance
*GATE: Checked by pharmaceutical main() before returning*

- [ ] All pharmaceutical contracts have corresponding DGDA compliance tests
- [ ] All pharmaceutical entities have customer hierarchy model tasks
- [ ] All DGDA compliance tests come before pharmaceutical implementation
- [ ] Pharmaceutical parallel tasks truly independent (no compliance conflicts)
- [ ] Each pharmaceutical task specifies exact file path with audit trail context
- [ ] No pharmaceutical task modifies same file as another [P] task without DGDA coordination
- [ ] All pharmaceutical tasks include DGDA compliance requirements
- [ ] Customer hierarchy complexity properly addressed in relevant pharmaceutical tasks
- [ ] Audit trail requirements included in all pharmaceutical data operations
- [ ] Bangladesh pharmaceutical market constraints considered in all tasks
- [ ] ERP integration requirements addressed for pharmaceutical customer management