# Pharmaceutical Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Pharmaceutical feature specification from `/specs/[###-feature-name]/spec.md`

## Pharmaceutical Execution Flow (/plan command scope)
```
1. Load pharmaceutical feature spec from Input path
   → If not found: ERROR "No pharmaceutical feature spec at {path}"
2. Fill Pharmaceutical Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type: pharmaceutical CRM (web=React frontend+Node.js backend)
   → Set Pharmaceutical Structure Decision based on DGDA compliance needs
3. Evaluate Pharmaceutical Constitution Check section below
   → If DGDA compliance violations exist: Document in Pharmaceutical Complexity Tracking
   → If no pharmaceutical justification possible: ERROR "Simplify approach for pharmaceutical compliance"
   → Update Progress Tracking: Initial Pharmaceutical Constitution Check
4. Execute Phase 0 → pharmaceutical-research.md
   → If pharmaceutical NEEDS CLARIFICATION remain: ERROR "Resolve pharmaceutical unknowns"
5. Execute Phase 1 → pharmaceutical-contracts, pharmaceutical-data-model.md, pharmaceutical-quickstart.md, pharmaceutical-agent-specific template file
6. Re-evaluate Pharmaceutical Constitution Check section
   → If new DGDA compliance violations: Refactor pharmaceutical design, return to Phase 1
   → Update Progress Tracking: Post-Design Pharmaceutical Constitution Check
7. Plan Phase 2 → Describe pharmaceutical task generation approach with DGDA compliance (DO NOT create tasks.md)
8. STOP - Ready for pharmaceutical /tasks command
```

**IMPORTANT**: The pharmaceutical /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates pharmaceutical-tasks.md with DGDA compliance
- Phase 3-4: Pharmaceutical implementation execution with regulatory validation

## Pharmaceutical Summary
[Extract from pharmaceutical feature spec: primary DGDA requirement + technical approach from pharmaceutical research]

## Pharmaceutical Technical Context
**Language/Version**: [Node.js 18+, TypeScript 5+ for pharmaceutical compliance or NEEDS CLARIFICATION]  
**Primary Dependencies**: [Express.js, React.js, PostgreSQL for pharmaceutical CRM or NEEDS CLARIFICATION]  
**Storage**: [PostgreSQL with audit trails for DGDA compliance or NEEDS CLARIFICATION]  
**Testing**: [Jest, Cypress for pharmaceutical workflow testing or NEEDS CLARIFICATION]  
**Target Platform**: [Web application with React Native mobile for pharmaceutical field teams or NEEDS CLARIFICATION]
**Project Type**: [pharmaceutical-web - React frontend + Node.js backend for CRM]  
**Performance Goals**: [<2s pharmaceutical workflow response, 1000+ concurrent pharmaceutical users or NEEDS CLARIFICATION]  
**Pharmaceutical Constraints**: [DGDA compliance, audit trail requirements, customer hierarchy support or NEEDS CLARIFICATION]  
**Scale/Scope**: [928+ pharmaceutical companies, multi-tier customer relationships, DGDA integration or NEEDS CLARIFICATION]

## Pharmaceutical Constitution Check
*GATE: Must pass before Phase 0 pharmaceutical research. Re-check after Phase 1 pharmaceutical design.*

**DGDA Compliance First**:
- All pharmaceutical data operations include audit trail? 
- DGDA regulatory validation included in workflows?
- Customer hierarchy complexity properly addressed?
- Drug registration tracking capabilities included?

**Pharmaceutical Industry Context**:
- Bangladesh pharmaceutical market understanding demonstrated?
- Customer hierarchy (distributors → retailers → providers) supported?
- Territory management for pharmaceutical sales included?
- Integration with pharmaceutical ERP systems considered?

**Customer Hierarchy Integrity**:
- Multi-tier pharmaceutical relationships supported?
- Parent company, subsidiary, manufacturing site structure?
- Multiple contacts per pharmaceutical entity?
- Territory-based pharmaceutical sales management?

**Audit Trail Everything**:
- Complete change tracking for all pharmaceutical data?
- User identification, timestamps, approval workflows?
- Regulatory context and business justification logging?
- DGDA submission and compliance documentation?

**Security & Data Protection**:
- Healthcare data protection standards implemented?
- Role-based access control for pharmaceutical operations?
- Encryption for sensitive pharmaceutical information?
- Comprehensive access logging for regulatory audits?
- Using framework directly? (no wrapper classes)
- Single data model? (no DTOs unless serialization differs)
- Avoiding patterns? (no Repository/UoW without proven need)

**Architecture**:
- EVERY feature as library? (no direct app code)
- Libraries listed: [name + purpose for each]
- CLI per library: [commands with --help/--version/--format]
- Library docs: llms.txt format planned?

**Testing (NON-NEGOTIABLE)**:
- RED-GREEN-Refactor cycle enforced? (test MUST fail first)
- Git commits show tests before implementation?
- Order: Contract→Integration→E2E→Unit strictly followed?
- Real dependencies used? (actual DBs, not mocks)
- Integration tests for: new libraries, contract changes, shared schemas?
- FORBIDDEN: Implementation before test, skipping RED phase

**Observability**:
- Structured logging included?
- Frontend logs → backend? (unified stream)
- Error context sufficient?

**Versioning**:
- Version number assigned? (MAJOR.MINOR.BUILD)
- BUILD increments on every change?
- Breaking changes handled? (parallel tests, migration plan)

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure]
```

**Structure Decision**: [DEFAULT to Option 1 unless Technical Context indicates web/mobile app]

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `/scripts/bash/update-agent-context.sh gemini` for your AI assistant
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Each contract → contract test task [P]
- Each entity → model creation task [P] 
- Each user story → integration test task
- Implementation tasks to make tests pass

**Ordering Strategy**:
- TDD order: Tests before implementation 
- Dependency order: Models before services before UI
- Mark [P] for parallel execution (independent files)

**Estimated Output**: 25-30 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [ ] Phase 0: Research complete (/plan command)
- [ ] Phase 1: Design complete (/plan command)
- [ ] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [ ] Initial Constitution Check: PASS
- [ ] Post-Design Constitution Check: PASS
- [ ] All NEEDS CLARIFICATION resolved
- [ ] Complexity deviations documented

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*