/**
 * Author: Kamo Mphirime
 * Creation Date: DATE YOU STARTED THE ASSIGNMENT

 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  union,
  intersection,
  difference,
  symmetricDifference,
  isSubset,
} from "../src/setOps.js";

import {
  makeFieldMatcher,
  andPredicate,
  orPredicate,
  notPredicate,
  composeAll,
  filterRecords,
  groupAndCount,
} from "../src/query.js";

import {
  SERVER_ERROR_STATUS,
  SLOW_LATENCY_MS,
  isErrorRecord,
  extractUserSet,
  findImpactedCustomers,
  compareIncidentWindows,
  buildAuditSummary,
} from "../src/audit.js";

// =========================================================================
// PART 1 TESTS: setOps.js
// =========================================================================

describe("Part 1: setOps", () => {
  it("union combines elements from both sets without mutating inputs", () => {
    const a = new Set(["u1", "u2"]);
    const b = new Set(["u2", "u3"]);
    const result = union(a, b);

    assert.deepEqual(result, new Set(["u1", "u2", "u3"]));
    // Verify immutability: inputs must remain unchanged
    assert.deepEqual(a, new Set(["u1", "u2"]));
    assert.deepEqual(b, new Set(["u2", "u3"]));
    assert.notEqual(result, a);
    assert.notEqual(result, b);

    // TODO: Add at least 1 additional test case for union (e.g., empty sets or disjoint sets)
  });

  it("intersection returns only elements present in both sets", () => {
    const a = new Set([1, 2, 3]);
    const b = new Set([2, 3, 4]);
    assert.deepEqual(intersection(a, b), new Set([2, 3]));
    assert.deepEqual(a, new Set([1, 2, 3]));

    // TODO: Add at least 1 additional test case for intersection (e.g., no overlap)
  });

  it("difference returns elements in setA that are not in setB", () => {
    const a = new Set(["alice", "bob", "cara"]);
    const b = new Set(["bob", "dan"]);
    assert.deepEqual(difference(a, b), new Set(["alice", "cara"]));
    // Note: difference is NOT symmetric!
    assert.deepEqual(difference(b, a), new Set(["dan"]));

    // TODO: Add at least 1 additional test case for difference
  });

  it("symmetricDifference returns elements in exactly one set", () => {
    const a = new Set([1, 2, 3]);
    const b = new Set([3, 4, 5]);
    assert.deepEqual(symmetricDifference(a, b), new Set([1, 2, 4, 5]));

    // TODO: Add at least 1 additional test case for symmetricDifference (e.g., identical sets)
  });

  it("isSubset checks containment including empty set edge case", () => {
    assert.equal(isSubset(new Set([1, 2]), new Set([1, 2, 3])), true);
    assert.equal(isSubset(new Set([1, 4]), new Set([1, 2, 3])), false);
    assert.equal(isSubset(new Set(), new Set([1, 2])), true);

    // TODO: Add at least 1 additional test case for isSubset
  });
});

// =========================================================================
// PART 2 TESTS: query.js
// =========================================================================

describe("Part 2: query combinators", () => {
  it("makeFieldMatcher matches exact field values using strict equality", () => {
    const isAuth = makeFieldMatcher("service", "auth");
    assert.equal(isAuth({ service: "auth", status: 200 }), true);
    assert.equal(isAuth({ service: "billing", status: 200 }), false);

    const isStatus200 = makeFieldMatcher("status", 200);
    assert.equal(isStatus200({ status: "200" }), false); // strict equality!

    // TODO: Add at least 1 additional test case for makeFieldMatcher
  });

  it("andPredicate, orPredicate, and notPredicate combine boolean logic", () => {
    /** @param {number} n */
    const isEven = (n) => n % 2 === 0;
    /** @param {number} n */
    const isPositive = (n) => n > 0;

    const isPosEven = andPredicate(isEven, isPositive);
    assert.equal(isPosEven(4), true);
    assert.equal(isPosEven(-4), false);
    assert.equal(isPosEven(3), false);

    const isPosOrEven = orPredicate(isEven, isPositive);
    assert.equal(isPosOrEven(-4), true);
    assert.equal(isPosOrEven(3), true);
    assert.equal(isPosOrEven(-3), false);

    const isOdd = notPredicate(isEven);
    assert.equal(isOdd(3), true);
    assert.equal(isOdd(4), false);

    // TODO: Add at least 1 additional test case combining predicates on objects
  });

  it("composeAll requires every predicate to pass, and handles empty array", () => {
    /** @param {number} n */
    const gt10 = (n) => n > 10;
    /** @param {number} n */
    const lt20 = (n) => n < 20;
    /** @param {number} n */
    const isEven = (n) => n % 2 === 0;

    const combined = composeAll([gt10, lt20, isEven]);
    assert.equal(combined(14), true);
    assert.equal(combined(15), false);
    assert.equal(combined(22), false);

    const alwaysTrue = composeAll([]);
    assert.equal(alwaysTrue(999), true);

    // TODO: Add at least 1 additional test case for composeAll
  });

  it("filterRecords filters without mutating the original array", () => {
    const items = [
      { id: 1, service: "auth" },
      { id: 2, service: "billing" },
      { id: 3, service: "auth" },
    ];
    const snapshot = structuredClone(items);

    const filtered = filterRecords(items, makeFieldMatcher("service", "auth"));
    assert.deepEqual(filtered, [
      { id: 1, service: "auth" },
      { id: 3, service: "auth" },
    ]);
    assert.deepEqual(items, snapshot);

    // TODO: Add at least 1 additional test case for filterRecords
  });

  it("groupAndCount tallies items using keyFn", () => {
    const logs = [
      { service: "auth", level: "INFO" },
      { service: "billing", level: "ERROR" },
      { service: "auth", level: "ERROR" },
    ];

    const byService = groupAndCount(logs, (r) => r.service);
    assert.deepEqual(
      byService,
      new Map([
        ["auth", 2],
        ["billing", 1],
      ])
    );

    // TODO: Add at least 1 additional test case for groupAndCount (e.g., empty array)
  });
});

// =========================================================================
// PART 3 TESTS: audit.js
// =========================================================================

describe("Part 3: audit pipeline", () => {
  /** @type {import("../src/audit.js").LogRecord[]} */
  const sampleW1 = [
    {
      id: "1",
      timestamp: "2027-01-12T08:00:00Z",
      service: "auth",
      level: "INFO",
      status: 200,
      userId: "u_alice",
      latencyMs: 100,
      message: "ok",
    },
    {
      id: "2",
      timestamp: "2027-01-12T08:01:00Z",
      service: "billing",
      level: "ERROR",
      status: 400,
      userId: "u_bob",
      latencyMs: 250,
      message: "bad card",
    },
    {
      id: "3",
      timestamp: "2027-01-12T08:02:00Z",
      service: "billing",
      level: "WARN",
      status: SERVER_ERROR_STATUS,
      userId: "u_cara",
      latencyMs: SLOW_LATENCY_MS,
      message: "gateway 500",
    },
    {
      id: "4",
      timestamp: "2027-01-12T08:03:00Z",
      service: "storage",
      level: "ERROR",
      status: 503,
      userId: "admin_1",
      latencyMs: 1500,
      message: "probe fail",
    },
  ];

  /** @type {import("../src/audit.js").LogRecord[]} */
  const sampleW2 = [
    {
      id: "5",
      timestamp: "2027-01-12T09:00:00Z",
      service: "billing",
      level: "ERROR",
      status: 502,
      userId: "u_bob",
      latencyMs: 1200,
      message: "still failing",
    },
    {
      id: "6",
      timestamp: "2027-01-12T09:01:00Z",
      service: "search",
      level: "ERROR",
      status: 500,
      userId: "u_dan",
      latencyMs: 999,
      message: "new incident",
    },
  ];

  const admins = new Set(["admin_1"]);

  it("isErrorRecord detects ERROR level or status >= 500", () => {
    assert.equal(isErrorRecord(sampleW1[0]), false);
    assert.equal(isErrorRecord(sampleW1[1]), true); // ERROR + 400
    assert.equal(isErrorRecord(sampleW1[2]), true); // WARN + 500

    // TODO: Add at least 1 additional test case for isErrorRecord (e.g., status 499 WARN)
  });

  it("extractUserSet extracts deduplicated userIds matching predicate", () => {
    const billingUsers = extractUserSet(sampleW1, makeFieldMatcher("service", "billing"));
    assert.deepEqual(billingUsers, new Set(["u_bob", "u_cara"]));

    // TODO: Add at least 1 additional test case for extractUserSet
  });

  it("findImpactedCustomers finds error users while excluding admins", () => {
    const impacted = findImpactedCustomers(sampleW1, admins);
    assert.deepEqual(impacted, new Set(["u_bob", "u_cara"]));

    // TODO: Add at least 1 additional test case for findImpactedCustomers
  });

  it("compareIncidentWindows classifies recurring, resolved, and new customers", () => {
    const comp = compareIncidentWindows(sampleW1, sampleW2, admins);
    assert.deepEqual(comp.recurringUsers, new Set(["u_bob"]));
    assert.deepEqual(comp.resolvedUsers, new Set(["u_cara"]));
    assert.deepEqual(comp.newUsers, new Set(["u_dan"]));

    // TODO: Add at least 1 additional test case for compareIncidentWindows
  });

  it("buildAuditSummary aggregates all metrics accurately", () => {
    const summary = buildAuditSummary(sampleW1, admins);
    assert.equal(summary.totalEvents, 4);
    assert.equal(summary.errorCount, 3);
    assert.equal(summary.slowErrorCount, 2); // evt 3 (1000ms) and evt 4 (1500ms)
    assert.deepEqual(summary.impactedCustomers, new Set(["u_bob", "u_cara"]));
    assert.deepEqual(
      summary.countsByService,
      new Map([
        ["auth", 1],
        ["billing", 2],
        ["storage", 1],
      ])
    );
    assert.deepEqual(
      summary.countsByLevel,
      new Map([
        ["INFO", 1],
        ["ERROR", 2],
        ["WARN", 1],
      ])
    );

    // TODO: Add at least 1 additional test case for buildAuditSummary (e.g., empty log list)
  });
});
