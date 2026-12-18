# groundwork

A collection of small, dependency-light backend and systems utilities built in Node.js (JavaScript, transitioning to TypeScript). Each tool focuses on foundational engineering patterns—pure functions, immutable data structures, composable abstractions, and automated testing—modeled after real-world command-line and infrastructure workflows.

## Projects

| Tool | Directory | Status | Description |
| :--- | :--- | :--- | :--- |
| Server Log & Access Audit Engine | `server-log-auditor/` | Completed | Analyzes structured JSON server logs across time windows to surface errors, latency issues, and customer impact. |
| Virtual File System & Recursive Search Tool | *TBD* | Planned | Models directory trees and implements recursive traversal, filtering, and disk-usage utilities (`find` / `du` / `tree` style). |
| Retry Job Queue | *TBD* | Planned | Executes background tasks with retry policies, failure tracking, and predictable state transitions. |

---

## 1. Server Log & Access Audit Engine

Located in [`server-log-auditor/`](./server-log-auditor), this CLI utility parses structured server logs, separates internal monitoring noise from customer-facing incidents, and compares error windows to track whether issues are new, recurring, or resolved.

### Highlights
- **Pure Set Operations (`src/setOps.js`):** Immutable implementations of `union`, `intersection`, `difference`, `symmetricDifference`, and `isSubset` for cross-window comparisons.
- **Composable Queries (`src/query.js`):** Higher-order predicate combinators, filtering, and grouping utilities treating behavior as data.
- **Audit Pipeline (`src/audit.js`):** Error classification, latency evaluation, internal/admin ID exclusion, and formatted incident reporting.
- **Testing & Tooling:** Standalone unit test suite (`test/test.js`), Node environment check (`node_check.js`), and ES Modules configuration (`package.json`, `jsconfig.json`).

### Project Layout

```text
server-log-auditor/
├── cli.js                  # Command-line entry point
├── node_check.js           # Node.js environment verification script
├── package.json            # ES Module configuration and project metadata
├── jsconfig.json           # Editor type-checking and JS language settings
├── src/
│   ├── setOps.js           # Pure set algebra operations
│   ├── query.js            # Predicate combinators, filtering, and grouping
│   └── audit.js            # Log audit pipeline and report formatter
├── data/
│   ├── admins.json         # Internal/monitoring IDs excluded from customer impact
│   ├── window1.json        # Sample structured log window 1
│   ├── window2.json        # Sample structured log window 2
│   └── window3.json        # Sample structured log window 3
├── test/
│   └── test.js             # Unit tests
├── example_output1.txt     # Reference audit output 1
├── example_output2.txt     # Reference audit output 2
└── summary.txt             # Audit summary output
```

### Running Locally

Requires [Node.js](https://nodejs.org/).

```bash
git clone [https://github.com/kamo-mphirime/groundwork.git](https://github.com/kamo-mphirime/groundwork.git)
cd groundwork/server-log-auditor

# Verify local Node.js setup
node node_check.js

# Run unit tests
node test/test.js

# Run the CLI (pass your target log window files/options as supported by cli.js)
node cli.js
```

---

## Engineering Principles

- **Pure, predictable core logic:** Data transformations avoid side effects and unintended mutation, keeping business logic separate from CLI I/O.
- **Modular ES Modules:** Small, single-responsibility modules with clear boundaries between core data operations, query composition, and reporting.
- **Tested behavior:** Critical edge cases are verified against unit tests and reference outputs before adding new features.
- **Minimal dependencies:** Built directly on standard Node.js capabilities rather than heavy frameworks.
