/**
 * Provided CLI Runner for Assignment 1: Server Log & Access Audit Engine.
 *
 * Usage:
 *   node cli.js <window1.json> <window2.json> <admins.json>
 *
 * Shortcuts via npm:
 *   npm run audit1   (compare output against example_output1.txt)
 *   npm run audit2   (compare output against example_output2.txt)
 */

import fs from "node:fs";
import {
  buildAuditSummary,
  compareIncidentWindows,
  formatReport,
} from "./src/audit.js";

/**
 * Reads and parses a JSON file from disk.
 * @param {string} filePath
 * @returns {any}
 */
function loadJson(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

function main() {
  const args = process.argv.slice(2);
  const window1Path = args[0] ?? "data/window1.json";
  const window2Path = args[1] ?? "data/window2.json";
  const adminsPath = args[2] ?? "data/admins.json";

  const window1Records = loadJson(window1Path);
  const window2Records = loadJson(window2Path);
  const adminUsers = new Set(loadJson(adminsPath));

  const summary1 = buildAuditSummary(window1Records, adminUsers);
  const summary2 = buildAuditSummary(window2Records, adminUsers);
  const comparison = compareIncidentWindows(window1Records, window2Records, adminUsers);

  const report = formatReport(window1Path, window2Path, summary1, summary2, comparison);

  console.log(report);
  fs.writeFileSync("audit_report.txt", report, "utf8");
  console.log("Saved report to audit_report.txt");
}

main();
