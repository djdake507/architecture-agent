import readline from "readline";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class InteractiveSession {
  constructor(agent, projectContext) {
    this.agent = agent;
    this.projectContext = projectContext;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: "you@agent> ",
    });

    this.commands = {
      help: "Show available commands",
      request: "Propose new architecture based on scope",
      refine: "Refine current architecture with feedback",
      validate: "Validate current architecture",
      compare: "Compare two architectures",
      scope: "Update project scope",
      requirement: "Add a requirement",
      constraint: "Add a constraint",
      assumption: "Add an assumption",
      setup: "Configure project context",
      context: "Show current project context",
      history: "Show conversation history",
      summary: "Get session summary",
      ask: "Ask the agent a question",
      approve: "Approve current architecture and learn",
      export: "Export conversation and context",
      reset: "Clear conversation history",
      exit: "Exit the session",
    };
  }

  async start() {
    console.clear();
    console.log("\n");
    console.log(
      "╔════════════════════════════════════════════════════════════╗"
    );
    console.log(
      "║   🏗️  AI ARCHITECTURE DESIGN AGENT - HUMAN-IN-THE-LOOP    ║"
    );
    console.log(
      "╚════════════════════════════════════════════════════════════╝"
    );
    console.log("\nWelcome to the Architecture Agent!\n");
    console.log(`Project: ${this.projectContext.projectName}`);
    console.log(`Scope: ${this.projectContext.scope}\n`);
    console.log("Type 'help' for available commands.\n");

    this.rl.prompt();
    await this.promptUser();
  }

  async promptUser() {
    return new Promise((resolve) => {
      this.rl.on("line", async (input) => {
        const trimmedInput = input.trim();

        if (!trimmedInput) {
          this.rl.prompt();
          return;
        }

        const [command, ...args] = trimmedInput.split(" ");
        const argString = args.join(" ");

        try {
          await this.handleCommand(command.toLowerCase(), argString);
        } catch (error) {
          console.error("\n❌ Error:", error.message, "\n");
        }

        this.rl.prompt();
      });

      this.rl.on("close", () => {
        console.log("\n\n👋 Goodbye!\n");
        resolve();
      });
    });
  }

  async handleCommand(command, args) {
    switch (command) {
      case "help":
        this.showHelp();
        break;

      case "request":
        await this.handleRequest(args);
        break;

      case "refine":
        await this.handleRefine(args);
        break;

      case "validate":
        await this.handleValidate(args);
        break;

      case "compare":
        await this.handleCompare();
        break;

      case "scope":
        await this.handleScopeUpdate(args);
        break;

      case "requirement":
        await this.handleAddRequirement(args);
        break;

      case "constraint":
        await this.handleAddConstraint(args);
        break;

      case "assumption":
        await this.handleAddAssumption(args);
        break;

      case "setup":
        await this.handleSetup();
        break;

      case "context":
        this.showContext();
        break;

      case "history":
        this.showHistory();
        break;

      case "summary":
        this.showSummary();
        break;

      case "ask":
        await this.handleAsk(args);
        break;

      case "approve":
        await this.handleApprove();
        break;

      case "export":
        this.handleExport();
        break;

      case "reset":
        this.agent.reset();
        console.log("✓ Conversation history cleared.");
        break;

      case "exit":
        this.rl.close();
        break;

      default:
        console.log(`\n❓ Unknown command: '${command}'. Type 'help' for options.\n`);
    }
  }

  showHelp() {
    console.log("\n📋 Available Commands:\n");
    Object.entries(this.commands).forEach(([cmd, desc]) => {
      console.log(`  ${cmd.padEnd(15)} - ${desc}`);
    });
    console.log("\nExamples:");
    console.log("  request Build a microservices architecture for real-time payment processing");
    console.log("  refine Move payment service to serverless to reduce operational overhead");
    console.log("  constraint Add: High availability required across multiple regions");
    console.log("\n");
  }

  async handleRequest(args) {
    if (!args) {
      args = await this.getUserInput(
        "\n📝 Describe the architecture requirements and scope: "
      );
    }

    const result = await this.agent.proposeArchitecture(args);

    console.log("\n" + "═".repeat(60));
    console.log("🎯 ARCHITECTURE PROPOSAL\n");
    console.log(result.proposal);
    console.log("\n" + "═".repeat(60));
    console.log(
      `References: ${result.referenceCount} similar historical diagrams\n`
    );

    const recordIt = await this.getUserInput(
      "Record this proposal in project history? (y/n): "
    );
    if (recordIt.toLowerCase() === "y") {
      this.projectContext.recordArchitectureVersion(
        this.projectContext.architectureVersions.length + 1,
        result.proposal.substring(0, 500)
      );
      console.log("✓ Proposal recorded.\n");
    }
  }

  async handleRefine(args) {
    if (!args) {
      args = await this.getUserInput(
        "\n💭 What feedback or constraint should we address? "
      );
    }

    const result = await this.agent.refineSolution(args);

    console.log("\n" + "═".repeat(60));
    console.log("🔄 REFINED ARCHITECTURE\n");
    console.log(result.refinement);
    console.log("\n" + "═".repeat(60) + "\n");
  }

  async handleValidate(args) {
    const history = this.agent.getConversationHistory();
    const lastProposal = history
      .slice()
      .reverse()
      .find((msg) => msg.role === "assistant");

    if (!lastProposal) {
      console.log("\n⚠️  No architecture proposal to validate. Try 'request' first.\n");
      return;
    }

    const result = await this.agent.validateArchitecture(lastProposal.content);

    console.log("\n" + "═".repeat(60));
    console.log("✓ VALIDATION RESULTS\n");
    console.log(result.validation);
    console.log("\n" + "═".repeat(60) + "\n");
  }

  async handleCompare() {
    const arch1 = await this.getUserInput(
      "\n📌 Paste first architecture (end with ';'):\n"
    );
    const arch2 = await this.getUserInput(
      "📌 Paste second architecture (end with ';'):\n"
    );

    if (arch1.trim() && arch2.trim()) {
      const result = await this.agent.compareArchitectures(arch1, arch2);
      console.log("\n" + "═".repeat(60));
      console.log("⚖️  COMPARISON ANALYSIS\n");
      console.log(result.comparison);
      console.log("\n" + "═".repeat(60) + "\n");
    }
  }

  async handleScopeUpdate(args) {
    if (!args) {
      args = await this.getUserInput("\n📌 Enter new scope: ");
    }

    const reason = await this.getUserInput("Reason for change: ");
    this.projectContext.updateScope(args, reason);
    console.log(`✓ Scope updated: "${args}"\n`);
  }

  async handleAddRequirement(args) {
    if (!args) {
      args = await this.getUserInput("\n📋 Enter requirement: ");
    }

    const priority = await this.getUserInput(
      "Priority (high/medium/low) [medium]: "
    );
    this.projectContext.addRequirement(args, priority || "medium");
    console.log(`✓ Requirement added.\n`);
  }

  async handleAddConstraint(args) {
    if (!args) {
      args = await this.getUserInput("\n⛔ Enter constraint: ");
    }

    const category = await this.getUserInput(
      "Category (technical/business/operational) [technical]: "
    );
    this.projectContext.addConstraint(args, category || "technical");
    console.log(`✓ Constraint added.\n`);
  }

  async handleAddAssumption(args) {
    if (!args) {
      args = await this.getUserInput("\n💡 Enter assumption: ");
    }

    this.projectContext.addAssumption(args);
    console.log(`✓ Assumption added.\n`);
  }

  async handleSetup() {
    console.log("\n⚙️  Project Setup\n");

    const scope = await this.getUserInput("Project scope: ");
    if (scope) this.projectContext.updateScope(scope);

    const addReqs = await this.getUserInput("Add requirements? (y/n): ");
    if (addReqs.toLowerCase() === "y") {
      let addMore = true;
      while (addMore) {
        const req = await this.getUserInput("Requirement: ");
        if (req) {
          this.projectContext.addRequirement(req);
        }
        addMore = (await this.getUserInput("Add another? (y/n): ")).toLowerCase() === "y";
      }
    }

    const techStack = await this.getUserInput(
      "Tech stack (comma-separated): "
    );
    if (techStack) {
      this.projectContext.setTechStack(
        techStack.split(",").map((t) => t.trim())
      );
    }

    console.log("✓ Project setup complete.\n");
  }

  showContext() {
    const context = this.projectContext.getContext();
    console.log("\n" + "═".repeat(60));
    console.log("📊 PROJECT CONTEXT\n");
    console.log(`Project: ${context.projectName}`);
    console.log(`Scope: ${context.currentScope}\n`);

    if (context.requirements.length > 0) {
      console.log("Requirements:");
      context.requirements.forEach((r) => {
        console.log(`  [${r.priority}] ${r.requirement}`);
      });
    }

    if (context.constraints.length > 0) {
      console.log("\nConstraints:");
      context.constraints.forEach((c) => {
        console.log(`  [${c.category}] ${c.constraint}`);
      });
    }

    if (context.techStack.length > 0) {
      console.log(`\nTech Stack: ${context.techStack.join(", ")}`);
    }

    console.log(
      `\nArchitecture Versions: ${context.previousVersions.length}`
    );
    console.log(`Feedback Items: ${context.totalFeedbackItems}`);
    console.log("═".repeat(60) + "\n");
  }

  showHistory() {
    const history = this.agent.getConversationHistory();

    if (history.length === 0) {
      console.log("\n📭 No conversation history yet.\n");
      return;
    }

    console.log("\n📜 CONVERSATION HISTORY\n");
    let turn = 0;
    for (let i = 0; i < history.length; i += 2) {
      turn++;
      console.log(`--- Turn ${turn} ---`);
      console.log(`You: ${history[i].content.substring(0, 100)}...`);
      if (i + 1 < history.length) {
        console.log(
          `Agent: ${history[i + 1].content.substring(0, 100)}...\n`
        );
      }
    }
    console.log();
  }

  showSummary() {
    const summary = this.agent.getConversationSummary();
    console.log("\n📈 SESSION SUMMARY\n");
    console.log(`Total Messages: ${summary.messageCount}`);
    console.log(`User Messages: ${summary.userMessages}`);
    console.log(`Agent Messages: ${summary.agentMessages}`);
    console.log(`Total Turns: ${summary.turnCount}\n`);
  }

  async handleAsk(args) {
    if (!args) {
      args = await this.getUserInput("\n❓ Ask the agent: ");
    }

    const result = await this.agent.askAgent(args);

    console.log("\n" + "═".repeat(60));
    console.log("💬 AGENT RESPONSE\n");
    console.log(result.answer);
    console.log("\n" + "═".repeat(60) + "\n");
  }

  async handleApprove() {
    const approved = await this.getUserInput(
      "\n✅ Approve current architecture? (y/n): "
    );

    if (approved.toLowerCase() === "y") {
      const lessons = await this.getUserInput(
        "Enter key lessons learned (comma-separated): "
      );

      const result = await this.agent.learnFromApprovedArchitecture(
        "Approved architecture",
        lessons.split(",").map((l) => l.trim())
      );

      console.log("\n✓ Architecture approved and learning recorded.\n");
      console.log("📚 Extracted Learnings:\n");
      console.log(result.learnings);
      console.log("\n");
    }
  }

  handleExport() {
    const timestamp = new Date().toISOString().split("T")[0];
    const exportData = {
      project: this.projectContext.toJSON(),
      conversation: this.agent.exportConversation(),
      exportedAt: new Date().toISOString(),
    };

    const filename = path.join(
      __dirname,
      `../../exports/session-${timestamp}.json`
    );

    try {
      fs.mkdirSync(path.dirname(filename), { recursive: true });
      fs.writeFileSync(filename, JSON.stringify(exportData, null, 2));
      console.log(`\n✓ Session exported to: ${filename}\n`);
    } catch (error) {
      console.error("\n❌ Export failed:", error.message, "\n");
    }
  }

  async getUserInput(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }
}
