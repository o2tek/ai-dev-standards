# Changelog

## 1.1.1 (2026-12-14)

- Layout only, no rule changes: the four standards moved from the repo root into `standards/` (history kept with `git mv`). README, examples and cross-links updated. The `v1.0` and `v1.1` tags keep the old root paths.

## 1.1 draft (2026-12-13)

Lessons from an independent review of SBP against a project's existing process.

- SBP section 1: what a tier can't do. It never removes a risk-class minimum, an issued criterion or a security floor (an S3 change at Fast still needs negative tests and an independent reviewer); outbound calls to an AI provider or API are not "local only", even with synthetic data; masked data is not synthetic data; a tier exit approves nothing else.
- SBP section 3: Medium privacy now requires owner, retention and deletion rules before masked data arrives.
- SBP section 4: final gates never drop; changing them takes a revised work order.
- SBP-5.9: a reachable placeholder at Medium needs a named exception.
- SDP section 6: tier exit, acceptance, merge and deploy are four separate decisions.
- SDP section 10: every exception or tier reduction records its data and provider boundary, residual risk, trigger and evidence. "A tier label alone is not approval."
- SDP section 11: an overrun triggers a tier review, never an automatic downgrade.
- New `tools/` folder: HANDOFFS.md (file-based handoffs between agents) and AUTOMATION.md (unattended runs with hooks as guards), both drafts.

## 1.0 draft, update 2 (2026-12-12)

- SDP: evidence levels L0–L3 in section 5 (no lower level proves a higher one); work-order states and their words in section 6; who may start agents in section 3; records are never rewritten, in section 10. Trimmed to about 2,000 words: the registry columns now live only in the template, and repeated text is cut.
- SBP: requirement-to-evidence matrix (section 7), with "a planned failing test is not a passing gate"; model and effort per task (section 8); "what this doesn't claim" at every tier exit (section 9); a "Retries and idempotency" facet row; guard tests (SBP-5.7) and no deploy while a guard placeholder is open (SBP-5.8).
- SPP: status words reconciled with SDP work-order states.
- Scanner: fails a `guards=yes` placeholder with no test naming its ID; new `--deploy` flag fails while any guard placeholder is open. New config keys `requireGuardTests` and `testPatterns`.
- Templates: work order gains a state log, model and effort, who starts the builder, the evidence matrix and "what this doesn't claim"; the tiers sheet gains the retries row.
- Examples: guard test `examples/test/permissions.test.mjs`.
- Community: CONTRIBUTING.md, SECURITY.md (private vulnerability reporting), issue forms (scanner bug, protocol change), a "Share your numbers" discussion form, and the workflow with actions pinned to commit SHAs.
- Licenses: MIT copyright holder named; CC BY 4.0 now covers all standards text.

## 1.0 draft (2026-12-12)

- SDP 1.0 draft: generic parent standard for one project or many. Gates G1–G7, roles and human-only decisions, portfolio registry and project profiles, risk class S0–S4 and build tier, review paths Light/Full/Controlled, budgets and estimate history, Definition of Done, changing the standards, measures, adoption.
- SBP 1.0: build tiers, facet checklist, what blocks a merge, placeholder markers, register and scanner. Now a child of SDP: agent card, numbered sections for rule IDs, and the core rule aligned with SDP (a facet that can reach real users or real data is Final).
- SCP 1.0 draft: how code is handled. Repository setup with an off-machine copy, a scripted checkpoint before any change, a branch per work order and a worktree per agent, a never list for destructive Git commands, commit trailers, overlap checks for parallel work, evidence tied to a commit, merge steps with tags, code rollback by tier, and closure of branches. Includes `scripts/scp-checkpoint.mjs`.
- SPP 1.0 draft: progress reporting. When to report (on request, decisions, exceptions, milestones, weekly, monthly portfolio), six report types with length limits, one fixed shape (Status, Required by you, Options, Numbers, Next steps, Links), the numbers every report carries including the ratio now vs first estimate, status words, the report log, and a check before sending. Templates: `PROGRESS-REPORT.md`, `REPORT-LOG.md`.
- SDP: SPP added to the family, the load map and gate G7.
- SDP: SCP added to the family, the load map and the gate table; SSP and SRP listed as planned.
- SBP: build and merge steps now point to SCP.
- Templates: portfolio registry, project profile, work order, decision record, work-order tiers, placeholder register.
- Examples: a made-up three-project portfolio, and the scanner example.
