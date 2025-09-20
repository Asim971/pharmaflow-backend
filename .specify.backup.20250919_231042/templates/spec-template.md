# Pharmaceutical Feature Specification: [FEATURE NAME]

**Feature Branch**: `[###-feature-name]`  
**Created**: [DATE]  
**Status**: Draft  
**Input**: User description: "$ARGUMENTS"

## Pharmaceutical Execution Flow (main)
```
1. Parse pharmaceutical feature description from Input
   → If empty: ERROR "No pharmaceutical feature description provided"
2. Extract pharmaceutical key concepts from description
   → Identify: pharmaceutical stakeholders, DGDA requirements, customer hierarchy impact, compliance needs
3. For each pharmaceutical unclear aspect:
   → Mark with [NEEDS CLARIFICATION: pharmaceutical-specific question]
4. Fill Pharmaceutical User Scenarios & DGDA Compliance Testing section
   → If no clear pharmaceutical workflow: ERROR "Cannot determine pharmaceutical user scenarios"
5. Generate Pharmaceutical Functional Requirements with DGDA compliance
   → Each requirement must be testable and DGDA-compliant
   → Mark ambiguous pharmaceutical requirements
6. Identify Key Pharmaceutical Entities (customer hierarchy, drug registrations, regulatory data)
7. Run Pharmaceutical Review Checklist including DGDA compliance
   → If any [NEEDS CLARIFICATION]: WARN "Pharmaceutical spec has uncertainties"
   → If implementation details found: ERROR "Remove tech details"
8. Validate DGDA Compliance Requirements
   → Ensure audit trail capabilities included
   → Verify regulatory submission support
9. Return: SUCCESS (pharmaceutical spec ready for planning)
```

---

## ⚡ Pharmaceutical Guidelines
- ✅ Focus on WHAT pharmaceutical users need and WHY for DGDA compliance
- ❌ Avoid HOW to implement (no tech stack, APIs, code structure)
- 👥 Written for pharmaceutical industry stakeholders, not developers
- 🏥 Include DGDA regulatory context and compliance requirements
- 📋 Consider customer hierarchy and pharmaceutical supply chain impact

### Pharmaceutical Section Requirements
- **Mandatory sections**: Must be completed for every pharmaceutical feature
- **DGDA Compliance**: Required for all features affecting regulatory data
- **Audit Trail**: Required for all features affecting pharmaceutical business data
- When a section doesn't apply to pharmaceutical operations, remove it entirely

### For AI Generation of Pharmaceutical Features
When creating this pharmaceutical spec from a user prompt:
1. **Mark pharmaceutical ambiguities**: Use [NEEDS CLARIFICATION: pharmaceutical-specific question] for any pharmaceutical assumption
2. **Don't guess pharmaceutical requirements**: If the prompt doesn't specify DGDA compliance needs, mark it
3. **Think like a pharmaceutical auditor**: Every vague requirement should fail DGDA compliance validation
4. **Common pharmaceutical underspecified areas**:
   - DGDA compliance requirements and regulatory validation
   - Customer hierarchy levels and pharmaceutical supply chain impact
   - Audit trail requirements and regulatory documentation
   - Integration with pharmaceutical ERP systems
   - Territory management and pharmaceutical sales workflows
   - Drug registration tracking and renewal requirements

---

## Pharmaceutical User Scenarios & DGDA Compliance Testing *(mandatory)*

### Primary Pharmaceutical User Story
[Describe the main pharmaceutical user journey with industry context and DGDA compliance needs]

### DGDA Compliance Scenarios
1. **Given** [pharmaceutical initial state], **When** [regulatory action], **Then** [DGDA-compliant outcome]
2. **Given** [customer hierarchy state], **When** [pharmaceutical business action], **Then** [compliant result]

### Pharmaceutical Edge Cases
- What happens when DGDA registration status changes?
- How does system handle pharmaceutical customer hierarchy conflicts?
- What occurs during DGDA submission deadlines?
- How are pharmaceutical territory boundary conflicts resolved?

## Pharmaceutical Requirements *(mandatory)*

### Pharmaceutical Functional Requirements
- **PFR-001**: System MUST [pharmaceutical capability with DGDA compliance, e.g., "track drug registration renewal deadlines"]
- **PFR-002**: System MUST [regulatory capability, e.g., "maintain complete audit trail for DGDA submissions"]  
- **PFR-003**: Pharmaceutical users MUST be able to [key interaction, e.g., "manage multi-tier customer relationships"]
- **PFR-004**: System MUST [pharmaceutical data requirement, e.g., "sync with DGDA registration database"]
- **PFR-005**: System MUST [compliance behavior, e.g., "log all regulatory submission activities"]

*Example of marking unclear pharmaceutical requirements:*
- **PFR-006**: System MUST validate pharmaceutical customer licensing via [NEEDS CLARIFICATION: DGDA verification method not specified]
- **PFR-007**: System MUST retain pharmaceutical audit data for [NEEDS CLARIFICATION: regulatory retention period not specified]

### DGDA Compliance Requirements *(mandatory)*
- **DCR-001**: All pharmaceutical data changes MUST include complete audit trail with user, timestamp, and business justification
- **DCR-002**: System MUST support DGDA submission workflow with document management and approval tracking
- **DCR-003**: Pharmaceutical customer data MUST be validated against DGDA registration database
- **DCR-004**: System MUST generate regulatory compliance reports for DGDA review
- **DCR-005**: All pharmaceutical communications MUST be logged for regulatory audit purposes

### Key Pharmaceutical Entities *(include for all pharmaceutical features)*
- **Pharmaceutical Company**: [Customer hierarchy level, DGDA registration status, business relationship type]
- **Drug Registration**: [DGDA submission status, renewal timeline, regulatory documentation]
- **Territory Management**: [Geographic boundaries, regulatory zones, pharmaceutical sales coverage]
- **Compliance Record**: [Audit trail entry, regulatory submission, DGDA correspondence]

---

## Pharmaceutical Review & Acceptance Checklist
*GATE: Pharmaceutical compliance checks run during main() execution*

### Pharmaceutical Content Quality
- [ ] No implementation details (languages, frameworks, APIs)
- [ ] Focused on pharmaceutical user value and DGDA compliance
- [ ] Written for pharmaceutical industry stakeholders
- [ ] All mandatory pharmaceutical sections completed
- [ ] DGDA regulatory context included throughout

### Pharmaceutical Requirement Completeness
- [ ] No [NEEDS CLARIFICATION] markers remain for pharmaceutical aspects
- [ ] Requirements are testable with DGDA compliance validation
- [ ] Success criteria include pharmaceutical business and regulatory metrics
- [ ] Pharmaceutical scope clearly bounded with customer hierarchy impact
- [ ] Audit trail requirements specified for all data operations

### DGDA Compliance Validation
- [ ] All regulatory submission workflows identified
- [ ] Audit trail capabilities specified for pharmaceutical data
- [ ] Customer hierarchy complexity properly addressed
- [ ] Territory management requirements defined
- [ ] Integration with DGDA systems considered
- [ ] Dependencies and assumptions identified

---

## Execution Status
*Updated by main() during processing*

- [ ] User description parsed
- [ ] Key concepts extracted
- [ ] Ambiguities marked
- [ ] User scenarios defined
- [ ] Requirements generated
- [ ] Entities identified
- [ ] Review checklist passed

---
