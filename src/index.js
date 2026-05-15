import dotenv from "dotenv";
import { KnowledgeBase } from "./core/knowledge-base.js";
import { ProjectContext } from "./core/project-context.js";
import { ArchitectureAgent } from "./core/agent.js";
import { InteractiveSession } from "./ui/interactive-session.js";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

dotenv.config();

async function main() {
  try {
    // Initialize Knowledge Base
    const dbPath = process.env.DB_PATH || "./data/knowledge-base.db";
    const knowledgeBase = new KnowledgeBase(dbPath);
    knowledgeBase.init();

    // Load sample diagrams if database is empty
    await loadSampleDiagrams(knowledgeBase);

    // Create or load project
    const projectId = uuidv4();
    const project = new ProjectContext(
      projectId,
      "Enterprise Architecture Platform",
      "Design scalable, maintainable enterprise-grade solutions"
    );

    // Add some initial context
    project.addRequirement("High availability across regions", "high");
    project.addRequirement("Real-time data processing", "high");
    project.addRequirement(
      "Support for 100k concurrent users",
      "high"
    );
    project.addConstraint("AWS-only deployment", "infrastructure");
    project.addConstraint("Sub-100ms latency requirements", "performance");
    project.setTechStack([
      "Node.js",
      "React",
      "PostgreSQL",
      "Redis",
      "Kubernetes",
      "Lambda",
    ]);

    // Initialize Agent
    const agent = new ArchitectureAgent(knowledgeBase, project);

    // Start Interactive Session
    const session = new InteractiveSession(agent, project);
    await session.start();

    // Cleanup
    knowledgeBase.close();
  } catch (error) {
    console.error("Fatal Error:", error.message);
    process.exit(1);
  }
}

async function loadSampleDiagrams(knowledgeBase) {
  const summary = knowledgeBase.getKnowledgeBaseSummary();

  if (summary.totalDiagrams === 0) {
    console.log("📚 Loading sample diagrams into knowledge base...\n");

    const sampleDiagrams = [
      {
        id: "diagram-001",
        title: "Microservices with Event-Driven Architecture",
        description:
          "Scalable microservices architecture using event streaming for inter-service communication",
        diagramContent: `
          API Gateway → Service Mesh (Istio)
          ├── User Service (Node.js)
          ├── Payment Service (Go)
          ├── Inventory Service (Python)
          └── Notification Service (Node.js)
          
          All connected via:
          - Event Stream (Kafka/RabbitMQ)
          - Service Discovery (Consul/Eureka)
          - Distributed Tracing (Jaeger)
          - Metrics (Prometheus + Grafana)
        `,
        architectureType: "Microservices",
        technologies: [
          "Node.js",
          "Go",
          "Python",
          "Kafka",
          "Kubernetes",
          "Docker",
        ],
        useCases: [
          "E-commerce platforms",
          "SaaS applications",
          "Real-time systems",
        ],
        constraints: ["Complex deployment", "Operational overhead"],
        pros: ["Independent scaling", "Technology diversity", "Fault isolation"],
        cons: ["Network latency", "Data consistency challenges"],
        yearCreated: 2023,
      },
      {
        id: "diagram-002",
        title: "Serverless Event-Driven Architecture",
        description:
          "Fully managed serverless architecture for cost-optimized, auto-scaling applications",
        diagramContent: `
          API Gateway (AWS)
          ├── Lambda Functions (async)
          │   ├── AuthHandler
          │   ├── ProcessPayment
          │   └── GenerateReport
          
          Event Sources:
          ├── S3 Events
          ├── DynamoDB Streams
          └── SNS/SQS
          
          Storage:
          ├── DynamoDB (NoSQL)
          └── S3 (Object Storage)
        `,
        architectureType: "Serverless",
        technologies: ["AWS Lambda", "DynamoDB", "S3", "API Gateway", "SQS"],
        useCases: [
          "Batch processing",
          "Cost-sensitive startups",
          "Event-driven workflows",
        ],
        constraints: ["Cold start latency", "Vendor lock-in"],
        pros: ["No ops overhead", "Pay-per-use", "Auto-scaling"],
        cons: ["Debugging complexity", "State management"],
        yearCreated: 2024,
      },
      {
        id: "diagram-003",
        title: "Hybrid Cloud - Multi-Region Architecture",
        description:
          "Multi-cloud/region setup for disaster recovery and global latency optimization",
        diagramContent: `
          Global Load Balancer
          ├── US Region (Primary)
          │   └── EKS Cluster (Kubernetes)
          │       ├── API Services
          │       ├── Cache Layer (Redis)
          │       └── Database Read Replicas
          │
          └── EU Region (Secondary)
              └── EKS Cluster
                  └── Read-only services
          
          Shared:
          - Global Database (RTO: cross-region replication)
          - CDN (CloudFront/Cloudflare)
          - DNS Failover (Route53)
        `,
        architectureType: "Multi-Region",
        technologies: [
          "EKS",
          "RDS",
          "CloudFront",
          "Route53",
          "Terraform",
        ],
        useCases: ["Global applications", "High availability", "DR planning"],
        constraints: ["Operational complexity", "Cost multiplier"],
        pros: ["Global coverage", "Disaster recovery", "Low latency"],
        cons: ["Data consistency", "Complexity"],
        yearCreated: 2023,
      },
      {
        id: "diagram-004",
        title: "Modular Monolith with Hexagonal Architecture",
        description:
          "Single deployable with clear boundaries between modules for maintainability",
        diagramContent: `
          API Layer
          └── Application Core
              ├── User Module
              │   ├── Domain
              │   ├── Application
              │   └── Infrastructure
              ├── Order Module
              │   ├── Domain
              │   ├── Application
              │   └── Infrastructure
              └── Product Module
                  ├── Domain
                  ├── Application
                  └── Infrastructure
          
          Shared Infrastructure:
          - Database (PostgreSQL)
          - Cache (Redis)
          - Message Queue
        `,
        architectureType: "Monolith",
        technologies: ["Node.js", "Express", "PostgreSQL", "Jest"],
        useCases: [
          "Mid-size teams",
          "Faster initial delivery",
          "Tight coupling acceptable",
        ],
        constraints: ["Single deployment", "Shared database"],
        pros: ["Simpler deployment", "Easier testing", "Shared resources"],
        cons: ["Scaling limitations", "Technology lock-in"],
        yearCreated: 2022,
      },
    ];

    sampleDiagrams.forEach((diagram) => {
      try {
        knowledgeBase.addSolutionDiagram(diagram);
      } catch (error) {
        // Ignore duplicate key errors
      }
    });

    console.log(`✓ Loaded ${sampleDiagrams.length} sample diagrams\n`);
  }
}

main().catch(console.error);
