# 🏗️ Architecture Agent - AI-Powered Solution Design System

A production-ready JavaScript framework for collaborative architecture design with AI. Combines 5+ years of solution diagrams with an intelligent agent that learns from human feedback to design scalable, enterprise-grade architectures.

## 🎯 Features

- **AI-Powered Architecture Design**: Claude-powered agent with context awareness
- **Knowledge Base Integration**: Store and reference 5+ years of proven solution patterns
- **Human-in-the-Loop**: Interactive refinement with real-time feedback incorporation
- **Learning System**: Agent learns from approved architectures and feedback
- **Project Evolution Tracking**: Monitor scope changes and architectural versions
- **Conversation Memory**: Maintains context across multiple design iterations
- **Pattern Recognition**: Finds similar historical solutions for current projects
- **Export & Audit Trail**: Full conversation and context export for documentation

## 📁 Project Structure

```
architecture-agent/
├── src/
│   ├── config/
│   │   └── agent-config.js           # Agent configuration and system prompts
│   ├── core/
│   │   ├── agent.js                  # Main agent orchestrator
│   │   ├── knowledge-base.js          # SQLite knowledge base management
│   │   └── project-context.js         # Project state and history tracking
│   ├── ui/
│   │   └── interactive-session.js     # Interactive CLI interface
│   └── index.js                       # Entry point
├── scripts/
│   ├── setup.js                       # Initial setup script
│   └── knowledge-base-info.js         # KB information utility
├── data/                              # SQLite database (created on first run)
├── exports/                           # Session exports directory
├── logs/                              # Log files
├── package.json
├── README.md                          # This file
└── .env.example                       # Environment template
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Anthropic API key

### Installation

```bash
# Clone or setup the project
cd architecture-agent

# Run setup script
node scripts/setup.js

# Install dependencies
npm install

# Add your Anthropic API key to .env
echo "ANTHROPIC_API_KEY=your_key_here" >> .env
```

### Start the Agent

```bash
npm start
```

## 💬 Interactive Commands

Once the agent starts, use these commands:

### Core Design Commands
- **`request [description]`** - Propose new architecture based on requirements
- **`refine [feedback]`** - Refine current architecture with new constraints
- **`validate [criteria]`** - Validate architecture against constraints
- **`compare`** - Compare two architecture options side-by-side

### Project Management
- **`scope [new_scope]`** - Update project scope
- **`requirement [text]`** - Add a requirement
- **`constraint [text]`** - Add a constraint
- **`assumption [text]`** - Add an assumption
- **`setup`** - Configure project interactively

### Learning & Feedback
- **`ask [question]`** - Ask the agent any architecture question
- **`approve`** - Approve architecture and record lessons learned
- **`history`** - View conversation history
- **`context`** - Display current project context

### Utilities
- **`export`** - Export session to JSON
- **`summary`** - Show session statistics
- **`reset`** - Clear conversation history
- **`help`** - Show all commands
- **`exit`** - Quit the agent

## 📊 Example Workflow

### 1. Initialize Project Context
```
you@agent> setup

⚙️  Project Setup

Project scope: Build a real-time payment processing platform
Add requirements? (y/n): y
Requirement: Process 10,000 transactions/second
Requirement: Sub-50ms latency for user-facing APIs
Requirement: Multi-region deployment for regulatory compliance
Add another? (y/n): n
Tech stack (comma-separated): Node.js, PostgreSQL, Redis, Kafka, Docker, Kubernetes
```

### 2. Get Architecture Proposal
```
you@agent> request Our startup needs to process real-time payments with 99.99% uptime. We have 5 engineers and a $500k infrastructure budget. What architecture would you recommend?

🤔 Agent analyzing requirements...

[Agent proposes microservices with event-driven architecture]
🎯 ARCHITECTURE PROPOSAL

...detailed proposal...

References: 3 similar historical diagrams

Record this proposal in project history? (y/n): y
✓ Proposal recorded.
```

### 3. Refine Based on Feedback
```
you@agent> refine We need better separation of concerns. Can we use a serverless approach instead to reduce ops burden?

🔄 Agent refining architecture...

[Agent explains why serverless could work for certain components]
🔄 REFINED ARCHITECTURE

...modified proposal...
```

### 4. Validate Against Constraints
```
you@agent> validate

✓ VALIDATION RESULTS

[Validation report checking all constraints]
```

### 5. Approve and Learn
```
you@agent> approve

✅ Approve current architecture? (y/n): y
Enter key lessons learned: Event-based payment processing reduces coupling, Serverless Lambda reduces ops costs for batch jobs, Multi-region replication critical for compliance

✓ Architecture approved and learning recorded.
📚 Extracted Learnings

[Agent extracts patterns and lessons for future projects]
```

## 🗄️ Knowledge Base

The agent references a comprehensive knowledge base of proven architecture patterns. Current included patterns:

- **Microservices with Event-Driven Architecture** (2023) - For scalable, loosely-coupled systems
- **Serverless Event-Driven Architecture** (2024) - For cost-optimized, auto-scaling apps
- **Multi-Region Hybrid Cloud** (2023) - For global applications with DR needs
- **Modular Monolith with Hexagonal Architecture** (2022) - For faster initial delivery

### Adding Custom Diagrams

```javascript
const diagram = {
  id: "your-diagram-001",
  title: "Your Architecture Name",
  description: "Detailed description",
  diagramContent: "ASCII art or text description",
  architectureType: "Microservices|Serverless|Monolith|etc",
  technologies: ["Tech1", "Tech2"],
  useCases: ["Use case 1", "Use case 2"],
  constraints: ["Constraint 1"],
  pros: ["Advantage 1"],
  cons: ["Limitation 1"],
  yearCreated: 2024
};

knowledgeBase.addSolutionDiagram(diagram);
```

## 🧠 Agent Capabilities

### Architecture Proposal
The agent analyzes project requirements, references similar historical solutions, and proposes detailed architectures including:
- Component breakdown and responsibilities
- Data flow and integration points
- Technology recommendations with trade-offs
- Scalability and performance considerations
- Security and compliance aspects
- Deployment strategies
- Monitoring and operational concerns

### Iterative Refinement
- Incorporates feedback to modify proposals
- Explains what changed and why
- Validates updates against all constraints
- Maintains conversation context across iterations

### Learning from Success
Records approved architectures and extracts patterns:
- Effective technology combinations
- Common success factors
- Trade-offs that proved optimal
- Decision criteria that guided good choices

## 📊 Session Export

Export complete session data for documentation:

```
you@agent> export

✓ Session exported to: /exports/session-2026-05-15.json
```

Exported JSON includes:
- Full project context (scope, requirements, constraints)
- Complete conversation history
- Architecture versions
- Feedback log
- Session metadata

## 🔧 API Usage (Programmatic)

```javascript
import { ArchitectureAgent } from './src/core/agent.js';
import { ProjectContext } from './src/core/project-context.js';
import { KnowledgeBase } from './src/core/knowledge-base.js';

const kb = new KnowledgeBase();
kb.init();

const project = new ProjectContext('proj-1', 'My Project', 'Build a SaaS platform');
project.addRequirement('High availability');
project.addConstraint('AWS-only deployment');

const agent = new ArchitectureAgent(kb, project);

// Propose architecture
const proposal = await agent.proposeArchitecture('Build a real-time analytics platform');
console.log(proposal.proposal);

// Refine based on feedback
const refined = await agent.refineSolution('Use serverless for cost optimization');
console.log(refined.refinement);

// Validate
const validation = await agent.validateArchitecture(proposal.proposal);
console.log(validation.validation);

// Learn from approved architecture
const learned = await agent.learnFromApprovedArchitecture(
  proposal.proposal,
  ["Microservices reduce deployment friction", "Event streams improve scalability"]
);
console.log(learned.learnings);
```

## 🗂️ Database Schema

The SQLite database includes tables for:
- `solution_diagrams` - Architecture patterns and diagrams
- `patterns` - Reusable architecture patterns
- `projects` - Project definitions
- `project_scope_history` - Scope evolution tracking
- `architecture_versions` - Archived architecture designs
- `feedback_log` - User feedback and refinements
- `learned_lessons` - Extracted learnings from approved architectures
- `conversation_sessions` - Conversation session tracking

## 🔐 Environment Variables

```bash
ANTHROPIC_API_KEY=sk-...                    # Your Anthropic API key (required)
DB_PATH=./data/knowledge-base.db            # Path to SQLite database
LOG_LEVEL=info                              # Log verbosity
CONVERSATION_CONTEXT_SIZE=10                # Messages to keep in context window
```

## 📈 Advanced Features

### Context Window Management
The agent automatically maintains a sliding window of recent conversation context to stay within token limits while preserving key decisions.

### Pattern Matching
Semantic search across the knowledge base finds the most relevant historical solutions based on:
- Architecture type
- Technologies mentioned
- Use case similarities
- Constraint patterns

### Multi-Project Support
Create and manage multiple parallel architecture design sessions for different projects within the same workspace.

## 🎓 Use Cases

- **Enterprise Architecture Planning** - Design complex enterprise systems with multiple stakeholder inputs
- **Startup Technical Planning** - Rapid architecture iteration for MVPs and scale planning
- **Solution Design** - Propose architectures for RFPs and customer solutions
- **Technology Evaluation** - Compare different architecture approaches for specific constraints
- **Team Knowledge Sharing** - Capture architectural decisions and patterns learned over time
- **Training & Documentation** - Use approved architectures as training material for team onboarding

## 🚧 Roadmap

- [ ] Web UI for visual architecture diagramming
- [ ] Integration with architecture documentation tools
- [ ] Cost estimation engine
- [ ] Automated architecture diagram generation (ASCII & visual)
- [ ] Team collaboration features (multi-user sessions)
- [ ] Integration with cloud provider APIs for real deployment validation
- [ ] Performance benchmarking recommendations
- [ ] Security architecture guidelines integration

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Additional sample architectural patterns
- Enhanced pattern matching algorithms
- New validation criteria
- UI improvements

---

**Built with ❤️ using Claude AI and Node.js**

Need help? Check the `help` command in the interactive session for command reference.
