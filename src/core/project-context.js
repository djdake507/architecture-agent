export class ProjectContext {
  constructor(projectId, name, initialScope) {
    this.projectId = projectId;
    this.projectName = name;
    this.scope = initialScope;
    this.requirements = [];
    this.constraints = [];
    this.assumptions = [];
    this.stakeholders = [];
    this.timeline = null;
    this.budget = null;
    this.techStack = [];
    this.history = [];
    this.architectureVersions = [];
    this.feedbackLog = [];
    this.tags = [];
  }

  updateScope(newScope, reason = "") {
    this.history.push({
      type: "scope_change",
      previous: this.scope,
      current: newScope,
      reason,
      timestamp: new Date().toISOString(),
    });
    this.scope = newScope;
  }

  addRequirement(requirement, priority = "medium") {
    this.requirements.push({
      requirement,
      priority,
      addedAt: new Date().toISOString(),
    });
  }

  addConstraint(constraint, category = "general") {
    this.constraints.push({
      constraint,
      category,
      addedAt: new Date().toISOString(),
    });
  }

  addAssumption(assumption) {
    this.assumptions.push({
      assumption,
      addedAt: new Date().toISOString(),
    });
  }

  addStakeholder(name, role, contact = "") {
    this.stakeholders.push({
      name,
      role,
      contact,
      addedAt: new Date().toISOString(),
    });
  }

  setTimeline(startDate, endDate, phases = []) {
    this.timeline = {
      startDate,
      endDate,
      phases,
      updatedAt: new Date().toISOString(),
    };
  }

  setBudget(amount, currency = "USD") {
    this.budget = {
      amount,
      currency,
      updatedAt: new Date().toISOString(),
    };
  }

  setTechStack(technologies) {
    this.techStack = technologies;
  }

  recordArchitectureVersion(version, summary, approved = false) {
    const versionRecord = {
      version,
      summary,
      approved,
      timestamp: new Date().toISOString(),
      requirements: [...this.requirements],
      constraints: [...this.constraints],
    };
    this.architectureVersions.push(versionRecord);
    return versionRecord;
  }

  recordFeedback(feedback, approved = false, category = "general") {
    const feedbackRecord = {
      feedback,
      approved,
      category,
      timestamp: new Date().toISOString(),
    };
    this.feedbackLog.push(feedbackRecord);
    return feedbackRecord;
  }

  addTag(tag) {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }

  getContext() {
    return {
      projectId: this.projectId,
      projectName: this.projectName,
      currentScope: this.scope,
      requirements: this.requirements,
      constraints: this.constraints,
      assumptions: this.assumptions,
      stakeholders: this.stakeholders,
      timeline: this.timeline,
      budget: this.budget,
      techStack: this.techStack,
      tags: this.tags,
      previousVersions: this.architectureVersions.slice(-3),
      recentFeedback: this.feedbackLog.slice(-5),
      totalFeedbackItems: this.feedbackLog.length,
    };
  }

  getFormattedContext() {
    const ctx = this.getContext();
    let formatted = `## Project: ${ctx.projectName}\n`;
    formatted += `**ID:** ${ctx.projectId}\n`;
    formatted += `**Current Scope:** ${ctx.currentScope}\n\n`;

    if (ctx.requirements.length > 0) {
      formatted += `### Requirements:\n`;
      ctx.requirements.forEach((r) => {
        formatted += `- [${r.priority.toUpperCase()}] ${r.requirement}\n`;
      });
    }

    if (ctx.constraints.length > 0) {
      formatted += `\n### Constraints:\n`;
      ctx.constraints.forEach((c) => {
        formatted += `- [${c.category}] ${c.constraint}\n`;
      });
    }

    if (ctx.techStack.length > 0) {
      formatted += `\n### Tech Stack: ${ctx.techStack.join(", ")}\n`;
    }

    if (ctx.previousVersions.length > 0) {
      formatted += `\n### Previous Versions: ${ctx.previousVersions.length}\n`;
    }

    return formatted;
  }

  toJSON() {
    return {
      projectId: this.projectId,
      projectName: this.projectName,
      scope: this.scope,
      requirements: this.requirements,
      constraints: this.constraints,
      assumptions: this.assumptions,
      stakeholders: this.stakeholders,
      timeline: this.timeline,
      budget: this.budget,
      techStack: this.techStack,
      tags: this.tags,
      architectureVersions: this.architectureVersions,
      feedbackLog: this.feedbackLog,
      lastUpdated: new Date().toISOString(),
    };
  }
}
