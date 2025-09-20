# PharmaFlow Constitution
<!-- Pharmaceutical CRM Development Governance -->

## Core Principles

### I. DGDA Compliance First
Every feature, design decision, and implementation must prioritize DGDA (Directorate General of Drug Administration) regulatory compliance. No feature ships without complete audit trail capability and regulatory validation. All pharmaceutical data operations must maintain full traceability for regulatory inspections and submissions.

### II. Pharmaceutical Industry Context
Every component must understand Bangladesh pharmaceutical industry structure: customer hierarchy (distributors → retailers → healthcare providers), drug registration workflows, DGDA submission processes, and pharmaceutical supply chain relationships. Generic business solutions are insufficient for pharmaceutical complexity.

### III. Customer Hierarchy Integrity (NON-NEGOTIABLE)
Multi-tier pharmaceutical relationships are complex and critical. Customer management must support parent companies, subsidiaries, manufacturing sites, multiple contacts per entity, and territory-based relationships. Pharmaceutical customer data integrity is essential for business operations and regulatory compliance.

### IV. Audit Trail Everything
Complete change tracking mandatory for all data operations: user identification, timestamps, approval workflows, regulatory context, and business justification. Every modification must be traceable for DGDA audits and regulatory submissions. No exceptions for any pharmaceutical data.

### V. Security & Data Protection
Healthcare data protection standards enforced throughout system. Role-based access control for pharmaceutical operations, encryption for sensitive data, comprehensive logging of all access, and protection against unauthorized pharmaceutical information disclosure. Bangladesh pharmaceutical company data confidentiality is paramount.

## Pharmaceutical Development Standards

### Technical Requirements
- **Node.js/TypeScript Backend**: Express.js with comprehensive error handling for pharmaceutical operations
- **React.js/TypeScript Frontend**: Component-based architecture supporting pharmaceutical workflows
- **PostgreSQL Database**: Relational structure supporting pharmaceutical customer hierarchy and audit requirements
- **React Native Mobile**: Field sales team support with offline capability for pharmaceutical territories
- **API-First Architecture**: RESTful APIs supporting pharmaceutical integrations (ERP, DGDA systems)

### Pharmaceutical Integration Standards
- **DGDA Portal Integration**: Real-time company and drug registration verification
- **ERP System Connectivity**: SAP, Oracle, Microsoft Dynamics integration for pharmaceutical companies
- **Bangladesh Banking**: Local payment system integration with pharmaceutical industry requirements
- **Communication APIs**: Email, SMS, WhatsApp with compliance logging for pharmaceutical communications

### Quality Assurance for Pharmaceutical Systems
- **DGDA Compliance Testing**: Automated validation of regulatory submission workflows and data requirements
- **Pharmaceutical User Testing**: Validation with actual pharmaceutical industry professionals and workflows
- **Security Testing**: Healthcare data protection validation and pharmaceutical industry security standards
- **Performance Testing**: Large pharmaceutical dataset handling and multi-user pharmaceutical operations

## Governance

### Constitutional Authority
This constitution supersedes all other development practices and must be verified in every PR/review. Any complexity or deviation must be justified with pharmaceutical business requirements and DGDA compliance needs. Use `.agent-os/ai-guidelines.md` for runtime pharmaceutical development guidance.

### Amendment Process
Constitution changes require:
1. Documentation of pharmaceutical industry requirement driving change
2. DGDA compliance validation and impact assessment
3. Approval from pharmaceutical domain experts
4. Migration plan for existing pharmaceutical features
5. Update to all pharmaceutical agents and templates

### Compliance Enforcement
- All development tasks must pass pharmaceutical compliance gates
- DGDA regulatory requirements are non-negotiable
- Pharmaceutical customer data integrity checks mandatory
- Audit trail completeness validation required
- Bangladesh pharmaceutical market alignment verification

**Version**: 1.0.0 | **Ratified**: 2025-09-16 | **Last Amended**: 2025-09-16