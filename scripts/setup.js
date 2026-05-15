#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log("\n🎬 Setting up project...\n");

// Create necessary directories
const dirs = [
  path.join(__dirname, "../data"),
  path.join(__dirname, "../exports"),
  path.join(__dirname, "../logs"),
  path.join(__dirname, "../projects"),
];

dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✓ Created directory: ${dir}`);
  }
});

// Create .env if it doesn't exist
const envPath = path.join(__dirname, "../.env");
const envExamplePath = path.join(__dirname, "../.env.example");

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log("✓ Created .env file (copy of .env.example)");
  console.log("\n⚠️  IMPORTANT: Add your ANTHROPIC_API_KEY to .env\n");
}

console.log("✓ Setup complete!\n");
console.log("Next steps:");
console.log("1. Add your ANTHROPIC_API_KEY to .env");
console.log("2. Run: npm install");
console.log("3. Run: npm start\n");
