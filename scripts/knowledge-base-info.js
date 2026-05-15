#!/usr/bin/env node
import { KnowledgeBase } from "../core/knowledge-base.js";

const knowledgeBase = new KnowledgeBase();
knowledgeBase.init();

const summary = knowledgeBase.getKnowledgeBaseSummary();

console.log("\n📊 KNOWLEDGE BASE SUMMARY\n");
console.log("═".repeat(50));
console.log(`Total Solution Diagrams: ${summary.totalDiagrams}`);
console.log(`Total Patterns: ${summary.totalPatterns}`);
console.log(`Total Projects: ${summary.totalProjects}`);
console.log(`Total Architectures: ${summary.totalArchitectures}`);
console.log("═".repeat(50));

if (summary.recentDiagrams.length > 0) {
  console.log("\n📚 Recent Diagrams:");
  summary.recentDiagrams.forEach((d) => {
    console.log(`  • ${d.title} (${d.year_created})`);
  });
}

console.log("\n");

knowledgeBase.close();
