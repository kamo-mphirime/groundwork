/**
 * Author: Kamo Mphirime
 * Creation Date: 16-Dec-2026
 *
 * Part 3: Server Log & Access Audit Engine.

 */

import { difference, intersection } from "./setOps.js";
import { andPredicate, filterRecords, groupAndCount } from "./query.js";

/**
 * @typedef {Object} LogRecord
 * @property {string} id
 * @property {string} timestamp
 * @property {string} service
 * @property {"INFO" | "WARN" | "ERROR"} level
 * @property {number} status
 * @property {string} userId
 * @property {number} latencyMs
 * @property {string} message
 */

/**
 * @typedef {Object} AuditSummary
 * @property {number} totalEvents
 * @property {number} errorCount
 * @property {number} slowErrorCount
 * @property {Set<string>} impactedCustomers
 * @property {Map<string, number>} countsByService
 * @property {Map<string, number>} countsByLevel
 */

/**
 * @typedef {Object} WindowComparison
 * @property {Set<string>} recurringUsers
 * @property {Set<string>} resolvedUsers
 * @property {Set<string>} newUsers
 */

// Constants — ALWAYS use these constants instead of hard-coding magic numbers!
export const SERVER_ERROR_STATUS = 500;
export const SLOW_LATENCY_MS = 1000;

/**
 * Returns `true` if `record` represents an error event:
 * either its `level` is strictly `"ERROR"` OR its HTTP `status` is
 * greater than or equal to `SERVER_ERROR_STATUS`.
 *
 * @param {LogRecord} record
 * @returns {boolean}
 */
export function isErrorRecord(record) {
  // TODO: Implement me!
  if (( record['level'] ==='ERROR') || (record['status']>=SERVER_ERROR_STATUS)){
    return true;
  }
  else return false

  
  
}

/**
 * Filters `records` using `predicate` and returns a `Set` of the unique
 * `userId` values from all matching records.
 *
 * @param {readonly LogRecord[]} records
 * @param {(record: LogRecord) => boolean} predicate
 * @returns {Set<string>}
 */
export function extractUserSet(records, predicate) {
  // TODO: Implement me!
  let filtered_records = filterRecords(records, predicate)
  /** @type {Set<string>} */   
  let result= new Set()
  for (let record  of filtered_records){
    
    result.add(record.userId)

  }
  return result;
}

/**
 * Returns the Set of unique customer `userId`s who experienced at least one
 * error record (`isErrorRecord`), EXCLUDING any user in `adminUsers`.
 *
 * Hint: Use `extractUserSet`, `isErrorRecord`, and `difference`.
 *
 * @param {readonly LogRecord[]} records
 * @param {ReadonlySet<string>} adminUsers
 * @returns {Set<string>}
 */
export function findImpactedCustomers(records, adminUsers) {
  // TODO: Implement me!
  /** @type {Set<string} */
  let result = new Set()  
  for (let record of records){
    if (isErrorRecord(record) && !(adminUsers.has(record.userId) )){
        result.add(record.userId);
    }

  }
  return result;
}

/**
 * Compares impacted (non-admin) customers across two time windows:
 * - `recurringUsers`: customers impacted in BOTH window 1 and window 2
 * - `resolvedUsers`:  customers impacted in window 1, but NOT in window 2
 * - `newUsers`:       customers impacted in window 2, but NOT in window 1
 *
 * Hint: Use `findImpactedCustomers`, `intersection`, and `difference`.
 *
 * @param {readonly LogRecord[]} window1Records
 * @param {readonly LogRecord[]} window2Records
 * @param {ReadonlySet<string>} adminUsers
 * @returns {WindowComparison}
 */
export function compareIncidentWindows(window1Records, window2Records, adminUsers) {
  // TODO: Implement me!
  let ImpactedWindow1=findImpactedCustomers(window1Records, adminUsers);
  let ImpactedWindow2 =findImpactedCustomers(window2Records, adminUsers);
  let recurring = intersection(ImpactedWindow1, ImpactedWindow2);
  let resolved =difference(ImpactedWindow1,ImpactedWindow2);
  let nouvelleUsers= difference(ImpactedWindow2,ImpactedWindow1)
  let CompareWindows={
    recurringUsers:recurring,
    resolvedUsers: resolved,
    newUsers: nouvelleUsers,
    
  }
  return CompareWindows

  
}

/**
 * Produces a full `AuditSummary` object for a single log window:
 * - `totalEvents`: total number of records in `records`
 * - `errorCount`: number of records satisfying `isErrorRecord`
 * - `slowErrorCount`: number of records satisfying BOTH `isErrorRecord`
 *    AND `record.latencyMs >= SLOW_LATENCY_MS` (try using `andPredicate`!)
 * - `impactedCustomers`: Set of non-admin users who hit an error
 * - `countsByService`: Map of service name -> count of events
 * - `countsByLevel`: Map of log level -> count of events
 *
 * @param {readonly LogRecord[]} records
 * @param {ReadonlySet<string>} adminUsers
 * @returns {AuditSummary}
 */
export function buildAuditSummary(records, adminUsers) {
  const isSlowError = andPredicate(
    isErrorRecord,
    (record) => record.latencyMs >= SLOW_LATENCY_MS
  );

  return {
    totalEvents: records.length,
    errorCount: filterRecords(records, isErrorRecord).length,
    slowErrorCount: filterRecords(records, isSlowError).length,
    impactedCustomers: findImpactedCustomers(records, adminUsers),
    countsByService: groupAndCount(records, (record) => record.service),
    countsByLevel: groupAndCount(records, (record) => record.level),
  };
}

// =========================================================================
// PROVIDED FORMATTING HELPERS (DO NOT MODIFY BELOW THIS LINE)
// =========================================================================

/**
 * Formats a Set of strings in sorted alphabetical order.
 * @param {ReadonlySet<string>} values
 * @returns {string}
 */
function formatSet(values) {
  if (values.size === 0) {
    return "(none)";
  }
  return [...values].sort().join(", ");
}

/**
 * Formats a Map of string -> number sorted alphabetically by key.
 * @param {ReadonlyMap<string, number>} counts
 * @returns {string}
 */
function formatCountMap(counts) {
  if (counts.size === 0) {
    return "  (none)";
  }
  return [...counts.keys()]
    .sort()
    .map((key) => `  - ${key}: ${counts.get(key)}`)
    .join("\n");
}

/**
 * Formats a complete two-window incident audit report.
 * Used by `cli.js` to print output and write `audit_report.txt`.
 *
 * @param {string} window1Name
 * @param {string} window2Name
 * @param {AuditSummary} summary1
 * @param {AuditSummary} summary2
 * @param {WindowComparison} comparison
 * @returns {string}
 */
export function formatReport(window1Name, window2Name, summary1, summary2, comparison) {
  const lines = [
    "========================================",
    "SERVER LOG & ACCESS AUDIT REPORT",
    "========================================",
    `Window 1: ${window1Name}`,
    `  Total Events:       ${summary1.totalEvents}`,
    `  Error Events:       ${summary1.errorCount}`,
    `  Slow Error Events:  ${summary1.slowErrorCount}`,
    `  Impacted Customers: ${formatSet(summary1.impactedCustomers)}`,
    "  Events by Service:",
    formatCountMap(summary1.countsByService),
    "  Events by Level:",
    formatCountMap(summary1.countsByLevel),
    "----------------------------------------",
    `Window 2: ${window2Name}`,
    `  Total Events:       ${summary2.totalEvents}`,
    `  Error Events:       ${summary2.errorCount}`,
    `  Slow Error Events:  ${summary2.slowErrorCount}`,
    `  Impacted Customers: ${formatSet(summary2.impactedCustomers)}`,
    "  Events by Service:",
    formatCountMap(summary2.countsByService),
    "  Events by Level:",
    formatCountMap(summary2.countsByLevel),
    "----------------------------------------",
    "Incident Window Comparison (Customers Only)",
    `  Recurring Impacted: ${formatSet(comparison.recurringUsers)}`,
    `  Resolved Customers: ${formatSet(comparison.resolvedUsers)}`,
    `  Newly Impacted:     ${formatSet(comparison.newUsers)}`,
    "========================================",
  ];
  return lines.join("\n") + "\n";
}
