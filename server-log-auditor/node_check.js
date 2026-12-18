/**
 * Author: CS 180 Prep Curriculum
 *
 * A quick environment verification script (similar to matplotlib_test.py in CS 150).
 * Run with: node node_check.js  (or: npm run check)
 */

const [major] = process.versions.node.split(".").map(Number);

console.log(`Detected Node.js version: v${process.versions.node}`);

if (major < 18) {
  console.error(
    "ERROR: Node.js v18 or higher is required to use the built-in `node:test` runner."
  );
  console.error("Please install the latest LTS release from https://nodejs.org/");
  process.exit(1);
}

console.log("ES Modules (import/export): OK");
console.log("Built-in test runner (node --test): OK");
console.log("Environment check passed! You are ready to start Assignment 1.");
