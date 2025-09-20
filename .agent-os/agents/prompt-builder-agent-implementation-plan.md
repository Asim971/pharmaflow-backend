# Pharmaceutical Prompt Builder Agent - Implementation Plan

## Agent Overview
**Purpose**: Creates, optimizes, and manages prompts for PharmaFlow development agents
**Expertise**: Pharmaceutical industry context, DGDA regulatory compliance, Bangladesh market integration

## Implementation Architecture

### Core Components
```
prompt-builder-agent/
├── prompt-engine/
│   ├── template-processor.py
│   ├── context-injector.py
│   ├── optimization-engine.py
│   └── validation-framework.py
├── pharmaceutical-templates/
│   ├── dgda-compliance-templates.json
│   ├── stakeholder-communication-templates.json
│   ├── technical-implementation-templates.json
│   └── regulatory-workflow-templates.json
├── context-database/
│   ├── pharmaceutical-terminology.db
│   ├── dgda-regulations.db
│   ├── bangladesh-market-context.db
│   └── compliance-frameworks.db
└── quality-assurance/
    ├── prompt-validator.py
    ├── performance-analyzer.py
    └── feedback-processor.py
```

### Key Features Implementation

#### 1. Pharmaceutical Prompt Template System
- **Template Library**: Comprehensive collection of pharmaceutical-specific prompt templates
- **Dynamic Context Injection**: Automatic insertion of DGDA compliance and industry context
- **Multi-language Support**: Support for technical, business, and regulatory prompt styles
- **Version Control**: Track prompt template versions and effectiveness

#### 2. DGDA Compliance Integration
- **Regulatory Context**: Automatic inclusion of current DGDA regulations and requirements
- **Audit Trail Prompts**: Generate prompts requiring comprehensive logging specifications
- **Compliance Validation**: Built-in validation of prompt compliance with regulatory standards
- **Deadline Awareness**: Include regulatory timeline and deadline context in prompts

#### 3. Pharmaceutical Industry Context
- **Market Knowledge**: Bangladesh pharmaceutical market understanding (928+ companies)
- **Stakeholder Types**: Context for distributors, retailers, healthcare providers, manufacturers
- **Business Processes**: Pharmaceutical supply chain and operational workflow context
- **Integration Requirements**: ERP, DGDA portal, and system connectivity context

## Technical Implementation

### Technology Stack
- **Language**: Python 3.9+ with natural language processing capabilities
- **Framework**: FastAPI for API endpoints, spaCy/NLTK for text processing
- **Database**: PostgreSQL with full-text search for prompt and context storage
- **Machine Learning**: Scikit-learn for prompt optimization and performance analysis
- **Documentation**: MkDocs for prompt template documentation

### API Endpoints
```
POST /api/prompts/generate-pharma-prompt
POST /api/prompts/optimize-existing
GET  /api/prompts/pharma-templates
POST /api/prompts/validate-compliance
GET  /api/prompts/performance-metrics
POST /api/prompts/update-context
```

### Data Models
```python
class PharmaPromptTemplate:
    template_id: str
    template_name: str
    category: str  # dgda-compliance, stakeholder, technical, regulatory
    context_variables: list
    template_text: str
    compliance_requirements: list
    performance_metrics: dict

class PharmaceuticalContext:
    context_id: str
    context_type: str  # regulation, market, stakeholder, technical
    content: str
    last_updated: datetime
    validation_status: str
    usage_count: int

class PromptPerformance:
    prompt_id: str
    agent_target: str
    success_rate: float
    response_quality: float
    compliance_accuracy: float
    generation_time: float
```

## Integration Points

### With Task Manager Agent
- Receive task specifications for prompt generation
- Provide optimized prompts for agent assignments
- Update prompt performance based on task outcomes

### With Requirements Analysis Agent
- Generate prompts for stakeholder interviews and requirement gathering
- Create compliance validation prompts for regulatory requirements
- Build workflow analysis prompts for business process documentation

### With Architecture Design Agent
- Generate design specification prompts with pharmaceutical context
- Create integration requirement prompts for system connectivity
- Build validation prompts for architectural compliance

## Quality Assurance

### Validation Criteria
- **DGDA Compliance**: 100% regulatory accuracy in generated prompts
- **Pharmaceutical Accuracy**: Industry terminology and process correctness
- **Context Relevance**: Appropriate Bangladesh market and stakeholder context
- **Performance Optimization**: Continuous improvement of prompt effectiveness

### Testing Strategy
- **Unit Tests**: Individual prompt generation and validation functions
- **Integration Tests**: End-to-end prompt generation and agent consumption
- **Compliance Tests**: DGDA regulatory requirement validation
- **Performance Tests**: Prompt generation speed and quality metrics

## Deployment & Operations

### Environment Setup
```bash
# Create virtual environment
python -m venv pharma-prompt-builder-env
source pharma-prompt-builder-env/bin/activate

# Install dependencies
pip install fastapi uvicorn spacy scikit-learn psycopg2-binary nltk python-multipart

# Download NLP models
python -m spacy download en_core_web_sm
python -m nltk.downloader punkt stopwords wordnet

# Database setup
createdb pharma_prompt_builder_db
psql pharma_prompt_builder_db < schema.sql
```

### Configuration
```json
{
  "database": {
    "host": "localhost",
    "port": 5432,
    "database": "pharma_prompt_builder_db",
    "user": "pharma_prompt_user",
    "password": "secure_password"
  },
  "nlp_models": {
    "spacy_model": "en_core_web_sm",
    "nltk_data": "/usr/local/share/nltk_data"
  },
  "templates": {
    "dgda_templates": "templates/dgda_compliance/",
    "stakeholder_templates": "templates/stakeholder_communication/",
    "technical_templates": "templates/technical_implementation/"
  },
  "context_sources": {
    "dgda_regulations": "https://dgda.gov.bd/api/regulations",
    "pharma_market_data": "data/bangladesh_pharma_market.json",
    "stakeholder_profiles": "data/pharma_stakeholders.json"
  }
}
```

### Monitoring & Logging
- **Prompt Performance**: Generation success rates and response quality
- **Compliance Validation**: DGDA requirement accuracy metrics
- **Context Freshness**: Regulatory and market data update status
- **Agent Integration**: Prompt consumption and feedback rates

## Success Metrics

### Quantitative Metrics
- **Prompt Generation Rate**: <2 seconds average prompt generation time
- **Compliance Accuracy**: 99%+ DGDA regulatory requirement inclusion
- **Context Relevance**: 95%+ stakeholder satisfaction with prompt context
- **Performance Improvement**: 20%+ quarterly improvement in prompt effectiveness

### Qualitative Metrics
- **Regulatory Compliance**: Zero DGDA compliance violations in generated prompts
- **Industry Expertise**: Pharmaceutical professional validation of prompt accuracy
- **Market Alignment**: Bangladesh pharmaceutical market context accuracy
- **Agent Effectiveness**: Improved agent performance with optimized prompts

---

*This implementation plan ensures the Prompt Builder Agent creates highly effective, DGDA-compliant prompts that enhance all PharmaFlow development agents with pharmaceutical industry expertise and regulatory awareness.*</content>
<parameter name="filePath">/home/asim/Apps/Asim's_New_Projects/Pharma_App/.agent-os/agents/prompt-builder-agent-implementation-plan.md