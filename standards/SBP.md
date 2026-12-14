# Standard Build Protocol (SBP)

Version 1.1 · Parent: [SDP](SDP.md) v1.1 draft · Rule IDs: SBP-<section>.<item>, for example SBP-5.2

## Agent card

Load this for build, test and review work (SDP gates G4–G6). The work order's tier comes from SDP section 5; this protocol says what each tier requires.

- Pick a tier per facet before building (section 3). A human picks the tier for security and privacy facets.
- The tier lowers build depth only. Risk-class minimums, issued criteria and security floors apply at every tier (section 1).
- Every placeholder gets an SBP-STUB marker and a register row in the same commit (section 5).
- A placeholder on a security, permission or data path fails closed: deny, empty or error.
- What blocks a merge, and the round cap, depend on the tier (section 4).
- Every guard placeholder has a test proving it denies. No deploy while one is open (section 5).
- Fill the requirement-to-evidence matrix at G3 (section 7). Pick model and effort per task (section 8).
- At closure, record actual hours per tier.

## 1. Core rule

The tier follows the data. Rigor is set per facet, per work order, before building starts.

- A facet that can reach real users or real data is Final (SDP hard rule 3).
- A human picks the tier for security and privacy facets.
- A facet's tier can be raised at any time; lowering it needs a human's OK, recorded as SDP section 10 says.

What a tier can't do:

1. **Remove a minimum.** The tier sets how complete the build is. It never removes something the risk class (SDP section 5), an issued acceptance criterion or a security floor requires. An S3 change at Fast still needs negative tests on its authority boundaries and an independent reviewer.
2. **Treat outbound calls as local.** "Local only" means nothing leaves the machine. Sending data to an outside AI provider or API, even synthetic data, makes the data access, security and privacy facets at least Medium.
3. **Treat masked data as synthetic.** Masked data is real data that was changed. Before it arrives, it needs an owner and retention and deletion rules.
4. **Approve anything.** A tier exit, acceptance, merge and deploy are separate decisions (SDP section 6).

## 2. Tiers and gates

| Tier | Data | Goal | Placeholders |
| --- | --- | --- | --- |
| Fast | Fake data, local only | Prove the idea end to end | Allowed, registered, fail-closed |
| Medium | Test users, masked data | Fill the gaps on paths that matter | Only where unreachable |
| Final | Real users, real data | Production grade | None; register closed |

- **Gate 1, concept proven (Fast → Medium):** a human tries the working build and decides it's worth filling in.
- **Gate 2, ready for real data (Medium → Final):** a human signs off, and the tracker agent confirms the stub register.
- **Every exit record says what it doesn't claim** (section 9).

## 3. Facet checklist

✅ = full, ◐ = minimal, ○ = placeholder allowed.

| Facet | Fast | Medium | Final |
| --- | --- | --- | --- |
| Feature code | ✅ happy path end to end | ✅ main paths and common errors | ✅ all paths in the spec |
| Data access and permissions | ◐ fake data only, read-only by default | ✅ real permission checks, test or masked data | ✅ real data, least privilege, audited |
| Security controls (auth, egress, secrets) | ○ fail-closed placeholders, local only | ◐ real controls on exposed paths | ✅ full controls plus independent review |
| Privacy and data protection | ○ no personal data allowed | ✅ masking; owner, retention and deletion set before masked data arrives | ✅ enforced and tested |
| Error handling | ◐ fails loudly, no silent catch | ✅ expected errors handled | ✅ every error path handled and tested |
| Logging and audit | ◐ basic logs | ✅ structured logs, no secrets or prompts | ✅ audit trail, alerting |
| Process lifecycle and cleanup | ◐ nothing left behind on a normal stop | ✅ normal and error stops clean | ✅ every stop path proven, including external stops |
| Unit tests | ◐ main path of each new function | ✅ main and edge cases | ✅ full coverage of the spec |
| Integration and live tests | ◐ one smoke test | ✅ the main live routes | ✅ every route and failure mode |
| Performance and timing | ○ not measured | ◐ measured, no budget enforced | ✅ budgets enforced |
| Retries and idempotency | ◐ no automatic retry of writes | ✅ each retried write has an idempotency key, or is marked non-retryable | ✅ replay and duplicate delivery tested |
| Code review | ◐ one pass, Highs block | ✅ focused, Highs and Mediums in changed lines block | ✅ full multi-part adversarial review |
| Docs | ◐ a README note | ✅ how to run and test | ✅ runbook, limits, recovery |
| Placeholders | ○ allowed, registered | ◐ only where unreachable | ✅ none left, register closed |

## 4. What blocks a merge

| | Fast | Medium | Final |
| --- | --- | --- | --- |
| Blocks | A High, a crash, a failed smoke test, an unsafe placeholder | A High; a Medium in changed lines; a broken main path | A High; any Medium unless named and accepted |
| Becomes a follow-up | All Mediums and Lows | Mediums in untouched code, Lows | Lows, named and accepted |
| Tests each round | Smoke tests, the changed files' unit tests | Affected test files, key live routes | Full suite, live tests, attended checks |
| Round cap | 2, then ship or rethink | 3, then a human decides | Set per work order |

Every non-blocking finding becomes a follow-up tagged with the tier that must close it.

**Final gates never drop.** "Tests each round" sets the cadence while building. The final checks a work order was issued with still run on the final commit. Changing them takes a revised work order, not a new tier label.

## 5. Placeholders

1. **Marker.** One comment line per stub, in this exact shape:
   `SBP-STUB id=STB-nnnn plan=<plan item> tier=<fast|medium> guards=<yes|no> returns=<deny|empty|error|value> owner=<work order> replace-by=<tier>`
2. **Fail closed.** A stub with `guards=yes` returns `deny`, `empty` or `error`. Never "allowed", never hard-coded success.
3. **Register.** `STUB-REGISTER.md` has one row per marker, updated in the same commit as the code. Closing a row (`replaced` or `removed`) needs the "Replaced by" cell filled.
4. **Scanner.** `scripts/sbp-scan.mjs` runs on every build (see the README).
5. **Tracker agent at every tier change.** A fresh agent that didn't write the code checks each open stub against the plan, each closed one for evidence its replacement exists and is tested, and each removed one for what covers its job.
6. **Final sweep.** Before Final, compare the plan's full item list with the register, so items never built and never stubbed show up too.
7. **Guard tests.** Every `guards=yes` stub has a test that names its ID (for example `STB-0001 denies`) and proves the stub returns its safe answer. The scanner fails a guard stub with no such test.
8. **No deploy with an open guard.** Nothing deploys to a shared environment while a `guards=yes` stub is open. `sbp-scan --deploy` fails if one is; run it in every deploy job.
9. **Reachable placeholders at Medium.** Medium allows placeholders only where users can't reach them. A deliberate reachable one (for example a stand-in model users can call) needs a named exception (SDP section 10), and its register row says so.

### Instruction block for coding agents

> When you write a placeholder (a function, branch or value that stands in for unfinished work), add exactly one `SBP-STUB` marker line directly above it, with every field filled, and add a matching row to `STUB-REGISTER.md` in the same commit. If the placeholder sits on a security, permission or data path, set `guards=yes` and make it return a safe answer: deny, empty or an error. For every `guards=yes` placeholder, add a test whose name includes the stub ID and that proves the safe answer. Never leave a bare TODO, an empty body or hard-coded success without a marker.

## 6. How a work order uses SBP

1. **Plan:** list the plan items; pick a tier per facet (a human picks security and privacy); fill the requirement-to-evidence matrix (section 7); pick model and effort (section 8).
2. **Estimate per tier:** hours for Fast, then what Medium and Final add. If Final costs little more than Fast for an item, build it to Final now.
3. **Build:** follow the tier; markers and register rows go in with the code. Branches, commits and evidence follow [SCP](SCP.md).
4. **Check:** the scanner, then tests and review at the tier's depth.
5. **Merge** when the tier's blockers are clear, using the merge steps in [SCP](SCP.md) section 10.
6. **Promote** proven parts in later work orders; the tracker agent checks the register.
7. **Record actual hours per tier** for better estimates next time.

**Trade-off rule:** defer a feature only if it saves a real share of the work. Saving three days on a 90-day build isn't worth a missing feature.

## 7. Requirement-to-evidence matrix

Each work order maps every acceptance criterion to its proof before building starts (G3). The builder fills the result columns at G5.

| Column | Fast | Medium | Final |
| --- | --- | --- | --- |
| Criterion and its source | ✅ | ✅ | ✅ |
| Allowed case | ✅ | ✅ | ✅ |
| Denied, failure or boundary case | Guard stubs only | ✅ | ✅ |
| Retry, race or replay | Or "N/A, because…" | Or "N/A, because…" | ✅ where writes or concurrency exist |
| Expected effects (data, events, outside calls) | ◐ | ✅ | ✅ |
| Test, command, commit, result, evidence level | ✅ | ✅ | ✅ |

1. Pick cases the criterion needs, not every case you can imagine. Extra hardening is a follow-up unless a criterion requires it.
2. **A planned failing test is not a passing gate.** A test written to fail before the fix proves the bug exists. It counts only when it passes on the final commit.
3. Report a fixture or environment fault separately from a code failure. Never edit a test, fixture or old result to make it pass.

## 8. Model and effort

The planner recommends one model and one starting effort per task, from the hardest part of the task, with a one-sentence reason.

| Task | Effort |
| --- | --- |
| Mechanical and easy to review: link fixes, formatting | Low |
| Clear requirements, few interacting edge cases | Medium |
| Bug fix in existing code, several edge cases, real tests | High |
| Interacting invariants, unclear diagnosis, security, data integrity, concurrency, recovery design | Extra High |
| A bounded, justified investigation that stayed unresolved at Extra High | Max |

1. File count and "synthetic data only" don't measure difficulty. A one-file fix can need Extra High.
2. **Don't raise effort because a test failed.** First check for missing context, conflicting requirements, fixture or environment faults, stale evidence and wrong assertions.
3. Record the recommendation and the actual setting, and how the actual was observed (seen in the tool, or confirmed by the owner). If it can't be observed, say so.
4. More effort grants no extra authority. Max is never a default.

## 9. What a tier exit doesn't claim

Every tier exit record, and every milestone report (SPP), ends with a short "What this doesn't claim" list, so a pass is never read as more than it proves. Typical lines:

- **Fast exit:** no real permission checks, no performance numbers, no real data handled.
- **Medium exit:** tested only with test users and test data; evidence below L2 (SDP section 5) proves nothing about production load.
- **Final exit:** no claim of zero defects, unlimited scale, or legal or regulatory compliance; open follow-ups and accepted risks are listed by name.
