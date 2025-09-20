#!/usr/bin/env bash
set -e
REPO_ROOT=$(git rev-parse --show-toplevel)
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
FEATURE_DIR="$REPO_ROOT/specs/$CURRENT_BRANCH"
NEW_PLAN="$FEATURE_DIR/plan.md"

# Pharmaceutical AgentOS integration paths
PHARMAOS_AGENTS_DIR="$REPO_ROOT/.agent-os/agents"
PHARMAOS_PROMPTS_DIR="$REPO_ROOT/.agent-os/prompts"

# Standard agent files
CLAUDE_FILE="$REPO_ROOT/CLAUDE.md"
GEMINI_FILE="$REPO_ROOT/GEMINI.md" 
COPILOT_FILE="$REPO_ROOT/.github/copilot-instructions.md"

AGENT_TYPE="$1"
[ -f "$NEW_PLAN" ] || { echo "ERROR: No plan.md found at $NEW_PLAN"; exit 1; }

echo "=== Updating pharmaceutical agent context files for feature $CURRENT_BRANCH ==="

# Extract pharmaceutical context from plan
NEW_LANG=$(grep "^**Language/Version**: " "$NEW_PLAN" 2>/dev/null | head -1 | sed 's/^**Language\/Version**: //' | grep -v "NEEDS CLARIFICATION" || echo "")
NEW_FRAMEWORK=$(grep "^**Primary Dependencies**: " "$NEW_PLAN" 2>/dev/null | head -1 | sed 's/^**Primary Dependencies**: //' | grep -v "NEEDS CLARIFICATION" || echo "")
NEW_DB=$(grep "^**Storage**: " "$NEW_PLAN" 2>/dev/null | head -1 | sed 's/^**Storage**: //' | grep -v "N/A" | grep -v "NEEDS CLARIFICATION" || echo "")
NEW_PROJECT_TYPE=$(grep "^**Project Type**: " "$NEW_PLAN" 2>/dev/null | head -1 | sed 's/^**Project Type**: //' || echo "")

# Extract pharmaceutical-specific context
PHARMA_CONSTRAINTS=$(grep "^**Pharmaceutical Constraints**: " "$NEW_PLAN" 2>/dev/null | head -1 | sed 's/^**Pharmaceutical Constraints**: //' | grep -v "NEEDS CLARIFICATION" || echo "")
DGDA_REQUIREMENTS=$(grep -A 5 "DGDA Compliance First" "$NEW_PLAN" | tail -4 | sed 's/^- //' || echo "")

update_pharmaceutical_agent_context() {
    local agent_file="$1"
    local agent_name="$2"
    echo "Updating pharmaceutical context for $agent_name: $agent_file"
    
    if [ ! -f "$agent_file" ]; then
        echo "WARNING: Pharmaceutical agent file not found: $agent_file"
        return 1
    fi
    
    # Create backup
    cp "$agent_file" "$agent_file.backup"
    
    # Update pharmaceutical context section
    local temp_file=$(mktemp)
    python3 - "$agent_file" <<EOF
import re, sys, datetime

agent_file = sys.argv[1]
with open(agent_file) as f:
    content = f.read()

# Update pharmaceutical feature context
current_branch = "$CURRENT_BRANCH"
new_lang = "$NEW_LANG"
new_framework = "$NEW_FRAMEWORK"
pharma_constraints = "$PHARMA_CONSTRAINTS"

# Add pharmaceutical feature to recent changes
feature_context = f"- {current_branch}: Pharmaceutical feature with {new_lang} + {new_framework}"
if pharma_constraints:
    feature_context += f" (DGDA: {pharma_constraints})"

# Update recent pharmaceutical changes section
recent_pattern = r'## Recent Pharmaceutical Changes.*?(?=\n##|\n\n|$)'
if re.search(recent_pattern, content, re.DOTALL):
    # Update existing section
    content = re.sub(
        recent_pattern,
        f"## Recent Pharmaceutical Changes\\n{feature_context}\\n",
        content,
        flags=re.DOTALL
    )
else:
    # Add new section before manual additions
    manual_start = content.find('<!-- MANUAL ADDITIONS START -->')
    if manual_start > 0:
        content = content[:manual_start] + f"\\n## Recent Pharmaceutical Changes\\n{feature_context}\\n\\n" + content[manual_start:]

# Update last modified date
content = re.sub(
    r'Last updated: \d{4}-\d{2}-\d{2}',
    f'Last updated: {datetime.datetime.now().strftime("%Y-%m-%d")}',
    content
)

with open(agent_file + '.tmp', 'w') as f:
    f.write(content)
EOF
    
    mv "$agent_file.tmp" "$agent_file"
    echo "✅ Pharmaceutical agent context updated: $agent_name"
}

update_standard_agent_file() {
    local target_file="$1" 
    local agent_name="$2"
    echo "Updating $agent_name context file: $target_file"
    
    local temp_file=$(mktemp)
    
    if [ ! -f "$target_file" ]; then
        echo "Creating new pharmaceutical $agent_name context file..."
        if [ -f "$REPO_ROOT/.specify/templates/agent-file-template.md" ]; then
            cp "$REPO_ROOT/.specify/templates/agent-file-template.md" "$temp_file"
        else
            echo "ERROR: Pharmaceutical agent template not found"
            return 1
        fi
        
        # Customize for pharmaceutical project
        sed -i.bak "s/\[PROJECT NAME\]/PharmaFlow/" "$temp_file"
        sed -i.bak "s/\[DATE\]/$(date +%Y-%m-%d)/" "$temp_file"
        sed -i.bak "s/\[EXTRACTED FROM ALL PLAN.MD FILES\]/- $NEW_LANG + $NEW_FRAMEWORK (pharmaceutical: $CURRENT_BRANCH)/" "$temp_file"
        
        # Set pharmaceutical project structure
        if [[ "$NEW_PROJECT_TYPE" == *"pharmaceutical-web"* ]]; then
            sed -i.bak "s|\[ACTUAL STRUCTURE FROM PLANS\]|backend/\nfrontend/\nmobile/\ntests/pharmaceutical/|" "$temp_file"
        else
            sed -i.bak "s|\[ACTUAL STRUCTURE FROM PLANS\]|src/pharmaceutical/\ntests/dgda-compliance/|" "$temp_file"
        fi
        
        # Set pharmaceutical commands
        PHARMA_COMMANDS="npm run test:pharmaceutical && npm run lint:compliance && npm run audit:trail"
        sed -i.bak "s|\[ONLY COMMANDS FOR ACTIVE PHARMACEUTICAL TECHNOLOGIES\]|$PHARMA_COMMANDS|" "$temp_file"
        
        # Set pharmaceutical code style
        sed -i.bak "s|\[LANGUAGE-SPECIFIC FOR PHARMACEUTICAL DEVELOPMENT\]|$NEW_LANG: Pharmaceutical compliance patterns with DGDA requirements|" "$temp_file"
        
        # Set recent pharmaceutical changes
        sed -i.bak "s|\[LAST 3 FEATURES AND WHAT THEY ADDED\]|- $CURRENT_BRANCH: Added pharmaceutical $NEW_LANG + $NEW_FRAMEWORK with DGDA compliance|" "$temp_file"
        
        rm "$temp_file.bak"
    else
        echo "Updating existing pharmaceutical $agent_name context file..."
        cp "$target_file" "$temp_file"
        
        # Update pharmaceutical context using Python
        python3 - "$temp_file" <<'EOF'
import re, sys, datetime

target = sys.argv[1]
with open(target) as f:
    content = f.read()

NEW_LANG = os.getenv('NEW_LANG', '')
NEW_FRAMEWORK = os.getenv('NEW_FRAMEWORK', '')
CURRENT_BRANCH = os.getenv('CURRENT_BRANCH', '')
PHARMA_CONSTRAINTS = os.getenv('PHARMA_CONSTRAINTS', '')

# Update pharmaceutical technologies section
tech_match = re.search(r'## Active Pharmaceutical Technologies\n(.*?)\n\n', content, re.DOTALL)
if tech_match:
    existing = tech_match.group(1)
    new_entry = f"- {NEW_LANG} + {NEW_FRAMEWORK} (pharmaceutical: {CURRENT_BRANCH})"
    if new_entry not in existing:
        new_block = existing + "\n" + new_entry
        content = content.replace(tech_match.group(0), f"## Active Pharmaceutical Technologies\n{new_block}\n\n")

# Update recent pharmaceutical changes
recent_match = re.search(r'## Recent Pharmaceutical Changes\n(.*?)(\n\n|$)', content, re.DOTALL)
if recent_match:
    lines = [l for l in recent_match.group(1).strip().split('\n') if l]
    new_change = f"- {CURRENT_BRANCH}: Added pharmaceutical {NEW_LANG} + {NEW_FRAMEWORK}"
    if PHARMA_CONSTRAINTS:
        new_change += f" (DGDA: {PHARMA_CONSTRAINTS})"
    lines.insert(0, new_change)
    lines = lines[:3]  # Keep only last 3 changes
    content = re.sub(
        r'## Recent Pharmaceutical Changes\n.*?(\n\n|$)',
        '## Recent Pharmaceutical Changes\n' + "\n".join(lines) + '\n\n',
        content,
        flags=re.DOTALL
    )

# Update last modified date
content = re.sub(
    r'Last updated: \d{4}-\d{2}-\d{2}',
    f'Last updated: {datetime.datetime.now().strftime("%Y-%m-%d")}',
    content
)

with open(target + '.updated', 'w') as f:
    f.write(content)
EOF
        
        mv "$temp_file.updated" "$temp_file"
    fi
    
    mv "$temp_file" "$target_file"
    echo "✅ Pharmaceutical $agent_name context file updated successfully"
}

# Update pharmaceutical AgentOS agents
if [ -d "$PHARMAOS_AGENTS_DIR" ]; then
    echo "Updating pharmaceutical AgentOS agents..."
    for agent_file in "$PHARMAOS_AGENTS_DIR"/*.md; do
        if [ -f "$agent_file" ]; then
            agent_name=$(basename "$agent_file" .md)
            update_pharmaceutical_agent_context "$agent_file" "$agent_name"
        fi
    done
fi

# Update standard agent files based on agent type
case "$AGENT_TYPE" in
    claude) update_standard_agent_file "$CLAUDE_FILE" "Claude Code" ;;
    gemini) update_standard_agent_file "$GEMINI_FILE" "Gemini CLI" ;;
    copilot) update_standard_agent_file "$COPILOT_FILE" "GitHub Copilot" ;;
    "") 
        [ -f "$CLAUDE_FILE" ] && update_standard_agent_file "$CLAUDE_FILE" "Claude Code"
        [ -f "$GEMINI_FILE" ] && update_standard_agent_file "$GEMINI_FILE" "Gemini CLI" 
        [ -f "$COPILOT_FILE" ] && update_standard_agent_file "$COPILOT_FILE" "GitHub Copilot"
        if [ ! -f "$CLAUDE_FILE" ] && [ ! -f "$GEMINI_FILE" ] && [ ! -f "$COPILOT_FILE" ]; then
            update_standard_agent_file "$CLAUDE_FILE" "Claude Code"
        fi
        ;;
    pharmaceutical)
        echo "Pharmaceutical-only update mode - AgentOS agents updated only"
        ;;
    *) 
        echo "ERROR: Unknown agent type '$AGENT_TYPE'"
        echo "Usage: $0 [claude|gemini|copilot|pharmaceutical]"
        exit 1
        ;;
esac

echo
echo "=== Pharmaceutical Agent Context Update Summary ==="
[ -n "$NEW_LANG" ] && echo "- Added pharmaceutical language: $NEW_LANG"
[ -n "$NEW_FRAMEWORK" ] && echo "- Added pharmaceutical framework: $NEW_FRAMEWORK" 
[ -n "$NEW_DB" ] && [ "$NEW_DB" != "N/A" ] && echo "- Added pharmaceutical database: $NEW_DB"
[ -n "$PHARMA_CONSTRAINTS" ] && echo "- Added DGDA constraints: $PHARMA_CONSTRAINTS"
echo "- Updated pharmaceutical feature: $CURRENT_BRANCH"
echo
echo "Usage: $0 [claude|gemini|copilot|pharmaceutical]"
