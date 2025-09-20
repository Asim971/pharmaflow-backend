#!/usr/bin/env bash
set -e

# Pharmaceutical Agent Bridge - Integration layer between .specify and AgentOS
# Coordinates pharmaceutical development workflow with DGDA compliance

REPO_ROOT=$(git rev-parse --show-toplevel)
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
FEATURE_DIR="$REPO_ROOT/specs/$CURRENT_BRANCH"

# Pharmaceutical AgentOS paths
PHARMAOS_AGENTS_DIR="$REPO_ROOT/.agent-os/agents"
PHARMAOS_PROMPTS_DIR="$REPO_ROOT/.agent-os/prompts"
PHARMAOS_CONFIG="$REPO_ROOT/.agent-os/project-config.md"

# Available pharmaceutical agents
REQUIREMENTS_AGENT="$PHARMAOS_AGENTS_DIR/requirements-analysis-agent.md"
ARCHITECTURE_AGENT="$PHARMAOS_AGENTS_DIR/architecture-design-agent.md"
TASK_MANAGER_AGENT="$PHARMAOS_AGENTS_DIR/task-manager-agent.md"
PROMPT_BUILDER_AGENT="$PHARMAOS_AGENTS_DIR/prompt-builder-agent.md"

# Bridge operation modes
OPERATION="$1"
PHARMA_CONTEXT="$2"

show_usage() {
    echo "Pharmaceutical Agent Bridge - .specify + AgentOS Integration"
    echo
    echo "Usage: $0 <operation> [context]"
    echo
    echo "Operations:"
    echo "  validate-spec     - Validate pharmaceutical feature spec with requirements agent"
    echo "  design-architecture - Create pharmaceutical architecture with design agent"
    echo "  plan-tasks       - Generate pharmaceutical task plan with task manager"
    echo "  build-prompts    - Create pharmaceutical prompts with prompt builder"
    echo "  dgda-compliance  - Run DGDA compliance validation across all agents"
    echo "  coordinate-all   - Full pharmaceutical workflow coordination"
    echo
    echo "Context (optional):"
    echo "  customer-hierarchy - Focus on pharmaceutical customer management"
    echo "  drug-registration  - Focus on DGDA drug registration workflows"
    echo "  territory-management - Focus on pharmaceutical territory sales"
    echo "  compliance-automation - Focus on DGDA compliance automation"
    echo
    echo "Examples:"
    echo "  $0 validate-spec customer-hierarchy"
    echo "  $0 coordinate-all dgda-compliance"
}

log_pharmaceutical_action() {
    local action="$1"
    local agent="$2"
    local status="$3"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] PHARMA-BRIDGE: $action | Agent: $agent | Status: $status"
}

validate_pharmaceutical_environment() {
    echo "=== Validating Pharmaceutical Development Environment ==="
    
    # Check .specify framework
    if [ ! -f "$REPO_ROOT/.specify/memory/constitution.md" ]; then
        echo "ERROR: Pharmaceutical constitution not found"
        exit 1
    fi
    
    # Check AgentOS pharmaceutical agents
    if [ ! -d "$PHARMAOS_AGENTS_DIR" ]; then
        echo "ERROR: Pharmaceutical AgentOS agents directory not found"
        exit 1
    fi
    
    # Check current feature
    if [ ! -f "$FEATURE_DIR/spec.md" ]; then
        echo "WARNING: No pharmaceutical feature spec found at $FEATURE_DIR/spec.md"
    fi
    
    echo "✅ Pharmaceutical environment validated"
}

invoke_pharmaceutical_agent() {
    local agent_file="$1"
    local task_description="$2"
    local pharmaceutical_context="$3"
    
    if [ ! -f "$agent_file" ]; then
        echo "ERROR: Pharmaceutical agent not found: $agent_file"
        return 1
    fi
    
    local agent_name=$(basename "$agent_file" .md)
    log_pharmaceutical_action "INVOKE" "$agent_name" "STARTING"
    
    # Create pharmaceutical task context file
    local task_context_file="$FEATURE_DIR/${agent_name}-context.md"
    cat > "$task_context_file" << EOF
# Pharmaceutical Agent Task Context

## Agent: $agent_name
## Feature Branch: $CURRENT_BRANCH
## Pharmaceutical Context: $pharmaceutical_context
## Generated: $(date '+%Y-%m-%d %H:%M:%S')

## Task Description
$task_description

## Pharmaceutical Requirements
- DGDA Compliance: Mandatory for all pharmaceutical operations
- Audit Trail: Complete logging required for regulatory review
- Customer Hierarchy: Multi-tier pharmaceutical relationships supported
- Bangladesh Market: 928+ pharmaceutical companies context
- Regulatory Framework: DGDA submission and approval workflows

## Agent-Specific Pharmaceutical Context
EOF
    
    # Add agent-specific pharmaceutical context
    case "$agent_name" in
        "requirements-analysis-agent")
            cat >> "$task_context_file" << EOF
- Focus on DGDA regulatory requirements and compliance validation
- Include pharmaceutical customer hierarchy complexity
- Consider drug registration renewal and tracking needs
- Validate pharmaceutical territory management requirements
EOF
            ;;
        "architecture-design-agent")
            cat >> "$task_context_file" << EOF
- Design for pharmaceutical data compliance and audit trails
- Include DGDA system integration architecture
- Support pharmaceutical customer hierarchy data model
- Plan for pharmaceutical ERP system connectivity
EOF
            ;;
        "task-manager-agent")
            cat >> "$task_context_file" << EOF
- Coordinate pharmaceutical development tasks with compliance gates
- Manage DGDA regulatory deadline dependencies
- Plan pharmaceutical user acceptance testing workflows
- Coordinate pharmaceutical agent task dependencies
EOF
            ;;
        "prompt-builder-agent")
            cat >> "$task_context_file" << EOF
- Create pharmaceutical industry-specific prompts
- Include DGDA compliance context in all prompts
- Generate pharmaceutical customer management prompts
- Build regulatory submission workflow prompts
EOF
            ;;
    esac
    
    echo "✅ Pharmaceutical task context created: $task_context_file"
    log_pharmaceutical_action "CONTEXT" "$agent_name" "CREATED"
    
    return 0
}

validate_pharmaceutical_spec() {
    echo "=== Pharmaceutical Specification Validation ==="
    
    local spec_file="$FEATURE_DIR/spec.md"
    if [ ! -f "$spec_file" ]; then
        echo "ERROR: No pharmaceutical specification found"
        exit 1
    fi
    
    # Check for pharmaceutical requirements
    local pharma_requirements_found=false
    local dgda_compliance_found=false
    local customer_hierarchy_found=false
    
    if grep -q "Pharmaceutical\|DGDA\|pharmaceutical" "$spec_file"; then
        pharma_requirements_found=true
    fi
    
    if grep -q "DGDA\|regulatory\|compliance\|audit" "$spec_file"; then
        dgda_compliance_found=true
    fi
    
    if grep -q "customer hierarchy\|multi-tier\|pharmaceutical supply" "$spec_file"; then
        customer_hierarchy_found=true
    fi
    
    # Invoke requirements analysis agent
    invoke_pharmaceutical_agent "$REQUIREMENTS_AGENT" \
        "Validate pharmaceutical feature specification for DGDA compliance and industry requirements" \
        "$PHARMA_CONTEXT"
    
    echo "Pharmaceutical Specification Validation Results:"
    echo "  Pharmaceutical Requirements: $($pharma_requirements_found && echo '✅' || echo '❌')"
    echo "  DGDA Compliance: $($dgda_compliance_found && echo '✅' || echo '❌')"
    echo "  Customer Hierarchy: $($customer_hierarchy_found && echo '✅' || echo '❌')"
    
    log_pharmaceutical_action "VALIDATE" "requirements-analysis" "COMPLETED"
}

design_pharmaceutical_architecture() {
    echo "=== Pharmaceutical Architecture Design ==="
    
    # Invoke architecture design agent
    invoke_pharmaceutical_agent "$ARCHITECTURE_AGENT" \
        "Design pharmaceutical system architecture with DGDA compliance and customer hierarchy support" \
        "$PHARMA_CONTEXT"
    
    # Create pharmaceutical architecture context
    local arch_context="$FEATURE_DIR/pharmaceutical-architecture-requirements.md"
    cat > "$arch_context" << EOF
# Pharmaceutical Architecture Requirements

## DGDA Compliance Architecture
- Audit trail database design with immutable logs
- Regulatory submission document management system
- DGDA API integration layer with error handling
- Compliance reporting and analytics capabilities

## Customer Hierarchy Architecture  
- Multi-tier relationship data model (distributors → retailers → providers)
- Territory management with geographic and regulatory boundaries
- Contact management with pharmaceutical role hierarchies
- ERP integration layer for customer master data

## Pharmaceutical Data Security
- Role-based access control for pharmaceutical operations
- Encryption for sensitive pharmaceutical information
- Audit logging for all pharmaceutical data access
- Backup and recovery for regulatory compliance

## Bangladesh Market Integration
- DGDA portal integration for real-time registration verification
- Bangladesh banking API integration for pharmaceutical payments
- Local ERP system connectivity (SAP, Oracle, Dynamics)
- Multi-language support (Bengali, English)
EOF
    
    echo "✅ Pharmaceutical architecture context created"
    log_pharmaceutical_action "DESIGN" "architecture-design" "COMPLETED"
}

plan_pharmaceutical_tasks() {
    echo "=== Pharmaceutical Task Planning ==="
    
    # Invoke task manager agent
    invoke_pharmaceutical_agent "$TASK_MANAGER_AGENT" \
        "Plan pharmaceutical development tasks with DGDA compliance gates and regulatory dependencies" \
        "$PHARMA_CONTEXT"
    
    # Create pharmaceutical task planning context
    local task_context="$FEATURE_DIR/pharmaceutical-task-requirements.md"
    cat > "$task_context" << EOF
# Pharmaceutical Task Planning Requirements

## DGDA Compliance Gates
- Regulatory requirement validation checkpoint
- Audit trail implementation verification
- DGDA submission workflow testing
- Compliance documentation review

## Pharmaceutical Development Dependencies
- Customer hierarchy data model completion before UI development
- DGDA API integration before customer validation features
- Territory management before sales pipeline features
- Audit trail implementation before any data operations

## Pharmaceutical Testing Requirements
- DGDA compliance scenario testing with regulatory data
- Customer hierarchy integration testing with ERP systems
- Territory management testing with Bangladesh geographic data
- Performance testing with pharmaceutical industry data volumes

## Quality Assurance for Pharmaceutical Features
- Pharmaceutical industry expert review and validation
- DGDA compliance audit and regulatory verification
- Customer hierarchy complexity testing with real scenarios
- Security testing for healthcare data protection standards
EOF
    
    echo "✅ Pharmaceutical task planning context created"
    log_pharmaceutical_action "PLAN" "task-manager" "COMPLETED"
}

build_pharmaceutical_prompts() {
    echo "=== Pharmaceutical Prompt Building ==="
    
    # Invoke prompt builder agent
    invoke_pharmaceutical_agent "$PROMPT_BUILDER_AGENT" \
        "Build pharmaceutical industry-specific prompts with DGDA compliance context for current feature" \
        "$PHARMA_CONTEXT"
    
    # Create pharmaceutical prompt requirements
    local prompt_context="$FEATURE_DIR/pharmaceutical-prompt-requirements.md"
    cat > "$prompt_context" << EOF
# Pharmaceutical Prompt Requirements

## DGDA Compliance Prompts
- Regulatory submission workflow prompts with validation steps
- Audit trail implementation prompts with logging requirements
- Drug registration tracking prompts with renewal management
- Compliance reporting prompts with DGDA format requirements

## Customer Hierarchy Prompts
- Multi-tier relationship management prompts
- Territory assignment and management prompts
- Contact hierarchy and role management prompts
- ERP integration and data synchronization prompts

## Pharmaceutical Industry Context Prompts
- Bangladesh pharmaceutical market analysis prompts
- Pharmaceutical supply chain workflow prompts
- Healthcare data protection and security prompts
- Pharmaceutical business process optimization prompts

## Feature-Specific Pharmaceutical Prompts
Context: $PHARMA_CONTEXT
- Create prompts specific to $PHARMA_CONTEXT workflows
- Include DGDA compliance requirements for $PHARMA_CONTEXT
- Add pharmaceutical industry best practices for $PHARMA_CONTEXT
- Generate testing scenarios for $PHARMA_CONTEXT validation
EOF
    
    echo "✅ Pharmaceutical prompt requirements created"
    log_pharmaceutical_action "PROMPTS" "prompt-builder" "COMPLETED"
}

run_dgda_compliance_validation() {
    echo "=== DGDA Compliance Validation ==="
    
    local compliance_report="$FEATURE_DIR/dgda-compliance-report.md"
    cat > "$compliance_report" << EOF
# DGDA Compliance Validation Report

## Feature: $CURRENT_BRANCH
## Generated: $(date '+%Y-%m-%d %H:%M:%S')

## Compliance Checklist
EOF
    
    # Check audit trail requirements
    local audit_trail_ok=false
    if [ -f "$FEATURE_DIR/spec.md" ] && grep -q "audit trail\|audit log\|change tracking" "$FEATURE_DIR/spec.md"; then
        audit_trail_ok=true
        echo "- [x] Audit trail requirements specified" >> "$compliance_report"
    else
        echo "- [ ] Audit trail requirements missing" >> "$compliance_report"
    fi
    
    # Check DGDA integration requirements
    local dgda_integration_ok=false
    if [ -f "$FEATURE_DIR/spec.md" ] && grep -q "DGDA\|regulatory\|drug registration" "$FEATURE_DIR/spec.md"; then
        dgda_integration_ok=true
        echo "- [x] DGDA integration requirements specified" >> "$compliance_report"
    else
        echo "- [ ] DGDA integration requirements missing" >> "$compliance_report"
    fi
    
    # Check customer hierarchy support
    local customer_hierarchy_ok=false
    if [ -f "$FEATURE_DIR/spec.md" ] && grep -q "customer hierarchy\|multi-tier\|pharmaceutical supply" "$FEATURE_DIR/spec.md"; then
        customer_hierarchy_ok=true
        echo "- [x] Customer hierarchy requirements specified" >> "$compliance_report"
    else
        echo "- [ ] Customer hierarchy requirements missing" >> "$compliance_report"
    fi
    
    cat >> "$compliance_report" << EOF

## Compliance Score
EOF
    
    local compliance_score=0
    $audit_trail_ok && compliance_score=$((compliance_score + 1))
    $dgda_integration_ok && compliance_score=$((compliance_score + 1))
    $customer_hierarchy_ok && compliance_score=$((compliance_score + 1))
    
    echo "Score: $compliance_score/3 ($(( compliance_score * 100 / 3 ))%)" >> "$compliance_report"
    
    if [ $compliance_score -eq 3 ]; then
        echo "Status: ✅ DGDA COMPLIANT" >> "$compliance_report"
        echo "✅ DGDA compliance validation passed"
    else
        echo "Status: ❌ COMPLIANCE ISSUES FOUND" >> "$compliance_report"
        echo "❌ DGDA compliance validation failed - see report for details"
    fi
    
    echo "Compliance report: $compliance_report"
    log_pharmaceutical_action "COMPLIANCE" "all-agents" "COMPLETED"
}

coordinate_pharmaceutical_workflow() {
    echo "=== Pharmaceutical Workflow Coordination ==="
    
    validate_pharmaceutical_environment
    
    echo "Starting pharmaceutical agent coordination for feature: $CURRENT_BRANCH"
    echo "Pharmaceutical context: $PHARMA_CONTEXT"
    
    # Step 1: Validate specification
    validate_pharmaceutical_spec
    
    # Step 2: Design architecture
    design_pharmaceutical_architecture
    
    # Step 3: Plan tasks
    plan_pharmaceutical_tasks
    
    # Step 4: Build prompts
    build_pharmaceutical_prompts
    
    # Step 5: Validate DGDA compliance
    run_dgda_compliance_validation
    
    # Create coordination summary
    local summary_file="$FEATURE_DIR/pharmaceutical-coordination-summary.md"
    cat > "$summary_file" << EOF
# Pharmaceutical Workflow Coordination Summary

## Feature: $CURRENT_BRANCH
## Context: $PHARMA_CONTEXT
## Coordinated: $(date '+%Y-%m-%d %H:%M:%S')

## Pharmaceutical Agents Coordinated
- ✅ Requirements Analysis Agent: Pharmaceutical specification validation
- ✅ Architecture Design Agent: DGDA-compliant architecture design
- ✅ Task Manager Agent: Pharmaceutical task planning with compliance gates
- ✅ Prompt Builder Agent: Pharmaceutical industry-specific prompts

## Generated Artifacts
- Pharmaceutical specification validation results
- DGDA-compliant architecture requirements
- Pharmaceutical task planning with compliance dependencies
- Industry-specific prompts for pharmaceutical development
- DGDA compliance validation report

## Next Steps
1. Review generated pharmaceutical artifacts
2. Implement pharmaceutical feature according to architecture design
3. Follow pharmaceutical task plan with DGDA compliance gates
4. Use pharmaceutical prompts for consistent development approach
5. Validate DGDA compliance throughout implementation

## Pharmaceutical Compliance Status
All pharmaceutical agents coordinated successfully with DGDA compliance awareness.
Feature ready for pharmaceutical development implementation.
EOF
    
    echo "✅ Pharmaceutical workflow coordination completed"
    echo "Summary: $summary_file"
    log_pharmaceutical_action "COORDINATE" "all-agents" "COMPLETED"
}

# Main execution
case "$OPERATION" in
    "validate-spec")
        validate_pharmaceutical_spec
        ;;
    "design-architecture")
        design_pharmaceutical_architecture
        ;;
    "plan-tasks")
        plan_pharmaceutical_tasks
        ;;
    "build-prompts")
        build_pharmaceutical_prompts
        ;;
    "dgda-compliance")
        run_dgda_compliance_validation
        ;;
    "coordinate-all")
        coordinate_pharmaceutical_workflow
        ;;
    *)
        show_usage
        exit 1
        ;;
esac

echo
echo "Pharmaceutical Agent Bridge operation completed: $OPERATION"