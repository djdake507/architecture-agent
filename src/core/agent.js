import Anthropic from "@anthropic-ai/sdk";
import {
  agentConfig,
  agentSystemPrompt,
  refinementPrompt,
  learningPrompt,
} from "../config/agent-config.js";

export class ArchitectureAgent {
  constructor(knowledgeBase, projectContext) {
    this.client = new Anthropic();
    this.knowledgeBase = knowledgeBase;
    this.projectContext = projectContext;
    this.conversationHistory = [];
    this.currentSessionId = null;
    this.messageCount = 0;
  }

  async proposeArchitecture(userRequest, includeHistoricalContext = true) {
    console.log("\n🤔 Agent analyzing requirements...");

    const similarDiagrams = this.knowledgeBase.findSimilarDiagrams(userRequest);
    const projectInfo = this.projectContext.getContext();

    const enrichedPrompt = this.buildEnrichedPrompt(
      userRequest,
      similarDiagrams,
      projectInfo,
      includeHistoricalContext
    );

    const response = await this.getAgentResponse(enrichedPrompt);
    this.messageCount++;

    return {
      proposal: response,
      referenceCount: similarDiagrams.length,
      timestamp: new Date().toISOString(),
    };
  }

  buildEnrichedPrompt(
    userRequest,
    similarDiagrams,
    projectInfo,
    includeHistoricalContext
  ) {
    let prompt = "## Project Context\n";
    prompt += projectInfo.projectName + "\n";
    prompt += `**Current Scope:** ${projectInfo.currentScope}\n\n`;

    if (projectInfo.requirements.length > 0) {
      prompt += "**Requirements:**\n";
      projectInfo.requirements.forEach((r) => {
        prompt += `- [${r.priority}] ${r.requirement}\n`;
      });
      prompt += "\n";
    }

    if (projectInfo.constraints.length > 0) {
      prompt += "**Constraints:**\n";
      projectInfo.constraints.forEach((c) => {
        prompt += `- ${c.constraint}\n`;
      });
      prompt += "\n";
    }

    if (projectInfo.assumptions.length > 0) {
      prompt += "**Assumptions:**\n";
      projectInfo.assumptions.forEach((a) => {
        prompt += `- ${a.assumption}\n`;
      });
      prompt += "\n";
    }

    if (similarDiagrams && similarDiagrams.length > 0) {
      prompt += "## Similar Historical Solutions\n";
      prompt += "Reference these proven solutions:\n\n";
      similarDiagrams.forEach((diagram) => {
        prompt += `### ${diagram.title}\n`;
        prompt += `**Type:** ${diagram.architecture_type}\n`;
        prompt += `**Year:** ${diagram.year_created}\n`;
        if (diagram.technologies) {
          try {
            const techs = JSON.parse(diagram.technologies);
            prompt += `**Technologies:** ${techs.join(", ")}\n`;
          } catch (e) {
            prompt += `**Technologies:** ${diagram.technologies}\n`;
          }
        }
        prompt += `**Overview:** ${diagram.description}\n\n`;
      });
    }

    if (includeHistoricalContext && projectInfo.previousVersions.length > 0) {
      prompt += "## Evolution History\n";
      prompt += `Previous versions: ${projectInfo.previousVersions.length}\n`;
      if (projectInfo.recentFeedback.length > 0) {
        prompt += "\nRecent Feedback:\n";
        projectInfo.recentFeedback.slice(-3).forEach((fb) => {
          prompt += `- [${fb.category}] ${fb.feedback}\n`;
        });
      }
      prompt += "\n";
    }

    prompt += "## New Request\n";
    prompt += userRequest;

    return prompt;
  }

  async getAgentResponse(userMessage, systemPrompt = agentSystemPrompt) {
    this.conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    try {
      const response = await this.client.messages.create({
        model: agentConfig.model,
        max_tokens: agentConfig.maxTokens,
        system: systemPrompt,
        messages: this.conversationHistory,
      });

      const assistantMessage = response.content[0].text;

      this.conversationHistory.push({
        role: "assistant",
        content: assistantMessage,
      });

      return assistantMessage;
    } catch (error) {
      console.error("Agent API Error:", error.message);
      throw error;
    }
  }

  async refineSolution(feedback) {
    console.log("\n🔄 Agent refining architecture...");

    this.projectContext.recordFeedback(feedback, false, "refinement");

    const refinementMessage = `## Refinement Request\n\nUser Feedback: ${feedback}\n\nPlease refine the previous architecture proposal based on this feedback. Explain what changed and why it addresses the concern.`;

    const response = await this.getAgentResponse(
      refinementMessage,
      refinementPrompt + "\n\n" + agentSystemPrompt
    );
    this.messageCount++;

    return {
      refinement: response,
      timestamp: new Date().toISOString(),
    };
  }

  async compareArchitectures(architecture1, architecture2) {
    console.log("\n⚖️  Agent comparing architectures...");

    const comparisonPrompt = `## Architecture Comparison\n\n### Option 1:\n${architecture1}\n\n### Option 2:\n${architecture2}\n\nPlease provide a detailed comparison including:\n- Key differences\n- Trade-offs\n- Pros and cons of each\n- Recommendation with reasoning`;

    const response = await this.getAgentResponse(comparisonPrompt);
    this.messageCount++;

    return {
      comparison: response,
      timestamp: new Date().toISOString(),
    };
  }

  async validateArchitecture(architectureProposal, validationCriteria = []) {
    console.log("\n✓ Agent validating architecture...");

    let prompt =
      `## Architecture Validation\n\nArchitecture:\n${architectureProposal}\n\n`;

    if (validationCriteria.length > 0) {
      prompt += "Validation Criteria:\n";
      validationCriteria.forEach((c) => {
        prompt += `- ${c}\n`;
      });
      prompt += "\n";
    }

    prompt +=
      "Please validate this architecture against all known constraints and best practices. Highlight any issues or risks.";

    const response = await this.getAgentResponse(prompt);
    this.messageCount++;

    return {
      validation: response,
      timestamp: new Date().toISOString(),
    };
  }

  async learnFromApprovedArchitecture(architecture, lessons = []) {
    console.log("\n📚 Agent learning from approved architecture...");

    const archVersion = this.projectContext.recordArchitectureVersion(
      this.projectContext.architectureVersions.length + 1,
      architecture,
      true
    );

    let learningMessage = learningPrompt + "\n\n" + `## Approved Architecture\n${architecture}\n\n`;

    if (lessons.length > 0) {
      learningMessage += "Documented Lessons:\n";
      lessons.forEach((l) => {
        learningMessage += `- ${l}\n`;
      });
    }

    const response = await this.getAgentResponse(learningMessage);
    this.messageCount++;

    return {
      archVersionId: archVersion,
      learnings: response,
      timestamp: new Date().toISOString(),
    };
  }

  async askAgent(question) {
    console.log("\n💬 Agent thinking...");

    const response = await this.getAgentResponse(question);
    this.messageCount++;

    return {
      answer: response,
      timestamp: new Date().toISOString(),
    };
  }

  getConversationHistory() {
    return this.conversationHistory;
  }

  getConversationSummary() {
    return {
      messageCount: this.conversationHistory.length,
      userMessages: this.conversationHistory.filter(
        (m) => m.role === "user"
      ).length,
      agentMessages: this.conversationHistory.filter(
        (m) => m.role === "assistant"
      ).length,
      turnCount: Math.ceil(this.conversationHistory.length / 2),
    };
  }

  reset() {
    this.conversationHistory = [];
    this.messageCount = 0;
    console.log("Conversation history cleared.");
  }

  exportConversation() {
    return {
      project: this.projectContext.projectName,
      exportedAt: new Date().toISOString(),
      summary: this.getConversationSummary(),
      history: this.conversationHistory.map((msg, idx) => ({
        turn: Math.floor(idx / 2) + 1,
        role: msg.role,
        content: msg.content.substring(0, 500) + "...", // Truncate for summary
      })),
    };
  }
}
