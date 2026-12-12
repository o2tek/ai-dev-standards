# Work order <WO-ID>: <short title>

Project: <ID> · Owner: <name> · Opened: <YYYY-MM-DD> · Standards: SDP v1.0, SBP v1.0

State: <Draft / Ready / In progress / Ready for review / Needs decision / Revise / Blocked / Accepted / Accepted with follow-up / Withdrawn / Superseded / Closed> (SDP section 6). Add a dated line for each change below; never edit an old one (SDP section 10).

| Date | State | By | Note |
| --- | --- | --- | --- |
| <YYYY-MM-DD> | Draft | <who> | |

## G1 Intake

- Outcome: <what changes for the user or the business>
- In scope: <list>
- Out of scope: <list>
- Acceptance criteria:
  1. <testable criterion>

## G2 Classify

| Field | Value |
| --- | --- |
| Risk class | <S0–S4, and the trigger that set it> |
| Build tier | <Fast, Medium or Final> |
| Data exposure | <most sensitive data or users this work can reach> |
| Review path | <Light, Full or Controlled> |
| Reviewers | <independent reviewer, specialists> |
| Budget | <low–high hours>, round cap <n> |
| Human-only decisions expected | <none, or which ones> |
| Model and effort | Recommended: <model>, <Low / Medium / High / Extra High / Max>, because <one sentence>. Actual: <model, effort, how observed, or "not observable"> (SBP section 8) |
| Who starts the builder | <owner, or the written delegation relied on> (SDP section 3) |

## G3 Plan

- Baseline: <branch and commit>
- Steps: <short list>
- Verification: <tests and checks to run>
- Recovery path: <how to undo>
- Facet tiers: see WORK-ORDER-TIERS.md

### Requirement-to-evidence matrix (SBP section 7)

The planner fills the first five columns at G3. The builder fills the last at G5. A planned failing test is not a passing gate.

| Criterion and source | Allowed case | Denied, failure or boundary case | Retry, race or replay | Expected effects | Test, command, commit, result, level (L0–L3) |
| --- | --- | --- | --- | --- | --- |
| C1 <criterion>, <source> | <case> | <case> | <case, or N/A because…> | <data, events, outside calls> | <filled by builder> |

## Estimate history

Never overwrite a row; add one for each revision (SDP section 8).

| Date | Low (h) | High (h) | Reason |
| --- | --- | --- | --- |
| <YYYY-MM-DD> | <n> | <n> | First estimate |

## G4–G6 Build, verify, review

| Round | Commits | Evidence | Findings that blocked | Follow-ups added |
| --- | --- | --- | --- | --- |
| 1 | <ids> | <link> | <list> | <list, each tagged with its closing tier> |

Decision (G6): <accepted / accepted with follow-ups / revise / needs owner decision / blocked / withdrawn>, by <who>, <YYYY-MM-DD>

## G7 Closure

- Merged as: <commit and method>, authorized by <who>
- Cleanup: <branches, test data, processes, containers>
- Placeholders still open: <IDs and closing tier, or none>
- Follow-ups: <IDs, owner, closing tier or date>
- Actual hours: <n> · Actual ÷ first estimate midpoint: <ratio>
- What this doesn't claim (SBP section 9): <list>
