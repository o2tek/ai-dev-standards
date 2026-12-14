# Standard Development Plan (SDP)

Version 1.1 draft · 2026-12-13 · Children: [SBP](SBP.md) (build), [SCP](SCP.md) (code), [SPP](SPP.md) (progress), SSP and SRP (planned)

## Agent card

Read this card first. Load the rest only when the table below says so.

SDP is the parent standard for building software with AI agents, for one project or many. Every work order names its project, a risk class (S0–S4), a build tier (Fast, Medium or Final), a budget and who decides.

| When you are | Load |
| --- | --- |
| Doing any work | This card and the project's profile |
| Classifying or planning (G1–G3) | SDP sections 5–8 |
| Changing code: branches, commits, merges, rollback (G3–G7) | SCP |
| Building, testing or reviewing (G4–G6) | SBP |
| Touching security, or any S2+ change | SSP |
| Reporting progress, at a milestone or on request | SPP |
| Changing a standard | SDP section 10 |

Five hard rules:

1. No silent divergence. Follow the standard or propose a change to it.
2. Agents never make a human-only decision (section 3).
3. Real data, real users or production means Final tier. No exceptions.
4. A builder never approves its own work.
5. Every rule lives in one standard. Others point to it; they don't repeat it.

## 1. Purpose and scope

SDP sets how software is planned, built, checked and shipped when AI agents do much of the work. It says *what* must happen and *who decides*. Its child standards say *how*.

It names no real project; examples use made-up ones. The goal is the right rigor at the right time: a prototype on synthetic data moves fast, and anything that touches real people or data gets the full bar.

## 2. The standards family

SDP is a thin parent. Each child owns one area and loads only when that area is in play.

```text
SDP  always loaded: gates, authority, risk and tier, portfolio
├── SBP  Build      loaded at G4–G6
├── SCP  Code       loaded for any code change
├── SPP  Progress   loaded for any progress report
├── SSP  Security   S2+ or security work (planned)
└── SRP  Release    data, release or deploy work (planned)
        │ all apply to
        ▼
Project profiles, one page per project: tighten only, never loosen
```

| Standard | Owns |
| --- | --- |
| SDP, Standard Development Plan | Gates, authority, risk classes, tier definitions, evidence levels, portfolio, changes to standards |
| SBP, Standard Build Protocol | Tier detail, facets, placeholders, merge blockers, evidence per requirement, model and effort, tier exits |
| SCP, Standard Code Protocol | Checkpoints, branches, commits, parallel work, evidence records, merging, code rollback |
| SPP, Standard Progress Protocol | When and how to report, the numbers, status words |
| SSP, Standard Security Protocol (planned) | Security controls per risk class, security floors per tier, secrets, egress |
| SRP, Standard Release and Recovery Protocol (planned) | Backups, migrations, releases, deploys, recovery |

Rules that keep the family from conflicting:

1. **One home per rule.** Every rule has an ID (SDP-5.2, SBP-4.1). Others cite it, never restate it.
2. **Precedence.** Owner decisions, then SDP, then the child in its own area, then the project profile, then the work order.
3. **Profiles tighten, never loosen.** Loosening a rule needs a recorded exception (section 10).
4. **Security floor.** No tier or profile goes below an SSP floor.
5. **Version links.** Each child names the SDP version it follows; a new major version flags every child for review.
6. **Conflicts stop work.** Record both rules and escalate to the owner. Never pick one silently.
7. **Size budget.** SDP stays near 2,000 words, each child near 2,500. Each opens with an agent card. Examples live in separate files.

## 3. Roles and authority

One person can hold several human roles. An agent can hold several agent roles, but never builder and reviewer on the same work.

| Role | Who | Decides or does |
| --- | --- | --- |
| Owner | Human | Intent, priorities, budgets, human-only decisions |
| Planner | Agent | Work orders, classification, plans, estimates |
| Builder | Agent | Builds inside a work order; never widens its scope |
| Reviewer | Agent | Independent, read-only review |
| Specialist | Agent | Read-only advice on one area |

Human-only decisions. An agent never makes these:

- production changes, deploys and pushes to shared remotes;
- real or customer data, credentials and secrets;
- paid services, and spend beyond a work order's budget;
- new dependencies, infrastructure or network rules at S3 and above;
- tier exits and acceptance at Final;
- any change or exception to a standard.

**Starting agents.** The planner may start review and specialist tasks. Only the owner, or a written delegation, starts a builder. Starting an agent grants it no authority beyond its work order.

**Standing delegation.** The owner may delegate routine choices in writing, listing exclusions. Agents log each delegated decision with the delegation it relied on.

## 4. Portfolio and projects

SDP runs one project or many the same way.

- **Portfolio registry.** One row per project or shared component (`templates/PORTFOLIO-REGISTRY.md`).
- **Project profile.** One page beside the code: boundaries, environments, protected paths, tighter rules, exceptions, current tier (`templates/PROJECT-PROFILE.md`).
- **Shared components.** Anything two or more projects use gets its own row and profile. A change to it takes the highest risk class and tier of any project that uses it.
- **Work in progress.** Set a limit per owner; a solo owner runs one or two build work orders at a time. Parallel work needs isolated ports, databases and containers.
- **Dependencies.** Record a cross-project dependency in both profiles and the registry.

## 5. Risk class, build tier and evidence level

Every work order gets a risk class and a build tier. The risk class says *what* must be proven. The tier says *when*. The evidence level says *how far* a proof reaches.

**Risk class** (set by what the change touches):

| Class | Typical change | Minimum |
| --- | --- | --- |
| S0 | Read-only investigation | Record the source and the state seen |
| S1 | Docs or tests only | Tracked change and one review |
| S2 | Reversible application code | Isolated branch, baseline tests, rollback path |
| S3 | Schema, permissions, data lifecycle, AI authority (context, memory, tools, autonomy), external integrations | S2 plus negative tests, a recovery plan and independent review |
| S4 | Production, destructive or infrastructure change | S3 plus separate owner approval, staged rollout, monitoring and an abort plan |

**Build tier** (set by the most exposed data or user the work can reach; details in SBP):

| Tier | Purpose | Data and users |
| --- | --- | --- |
| Fast | Prove the idea works | Synthetic data, local only |
| Medium | Fill the gaps | Test users, masked or test data |
| Final | Production grade | Real users, real data |

How they combine:

1. The tier follows data exposure, not preference or deadline.
2. Real data, real users or any S4 step means Final.
3. S3 work runs at Fast or Medium only on synthetic or test data, with its security controls as fail-closed placeholders registered against the tier that must finish them.
4. Moving up a tier passes an owner-approved gate (SBP tier exits). Moving down needs owner approval, proof that exposure really dropped, and a record (section 10).
5. Every control deferred to a later tier becomes a tracked item tagged with that tier.

**Evidence level** (set by where a proof ran):

| Level | Where | What it can prove |
| --- | --- | --- |
| L0 Static | Code, schema and config review | Visible design faults |
| L1 Local | Disposable synthetic stack | Before-and-after behavior, query counts, cleanup |
| L2 Production-like | Production-like setup, test data | Capacity, failure recovery, cost |
| L3 Controlled production | Owner-approved staged rollout | Real traffic, alarms, rollback |

Every evidence entry names its level. **No lower level proves a higher one.** A claim about production behavior needs L2 at least, and L3 where the owner has approved a rollout.

## 6. Lifecycle gates and states

Every work order passes seven gates in order. Outputs go into the work order record.

| Gate | Purpose | Output | Load |
| --- | --- | --- | --- |
| G1 Intake | Outcome, in and out of scope | Work order with acceptance criteria | Project profile |
| G2 Classify | Risk class, tier, review path, budget, model and effort | Classification record | SDP 5 and 8; SSP if S2+ |
| G3 Plan | Baseline, steps, evidence matrix, recovery, estimate | Plan, checkpoint, estimate | SBP, SCP |
| G4 Build | Small commits inside the scope | Commits traced to the criteria | SBP, SCP |
| G5 Verify | Evidence that fits the tier | Evidence index | SBP, SCP; SSP if S2+ |
| G6 Review and decide | Independent review, then a decision | A decision | SBP |
| G7 Integrate and close | Merge, clean up, record | Closure record | SCP; SPP; SRP for data or deploys |

- A missing input or an open question stops the gate. Ask; don't guess.
- A tier exit, acceptance, merge and deploy are separate decisions. None authorizes another unless the work order says so.

**States.** A work order is always in exactly one of these. Use only these words.

| State | Means |
| --- | --- |
| Draft | Being written |
| Ready | Authorized to start |
| In progress | A builder has started |
| Ready for review | Evidence returned |
| Needs decision | Paused for the owner |
| Revise | Blockers found; new round |
| Blocked | Outside dependency |
| Accepted | Criteria pass |
| Accepted with follow-up | Criteria pass; follow-ups tracked |
| Withdrawn | Stopped by the owner |
| Superseded | Replaced by a named later record |
| Closed | G7 complete |

G6 ends in Accepted, Accepted with follow-up, Revise, Needs decision, Blocked or Withdrawn. SPP's status words say how work is going; states say where the record is.

## 7. Review paths

The risk class picks the review path. The tier sets how deep the review goes and what blocks (SBP).

| Path | Use for | Requires |
| --- | --- | --- |
| Light | S0–S2 with no S3 trigger | Targeted tests, static checks, one independent review |
| Full | S3 | Specialist routing, negative tests, recovery evidence, independent review |
| Controlled | S4 | Full, then a separate owner-approved operation plan: environment, timing, backup, rollout, monitoring, abort |

At Final, nothing stays open unless the owner accepts it in writing as a named risk. The path names differ from the tier names on purpose, so "Fast" never means two things.

## 8. Work orders, budgets and estimates

**The record.** Use `templates/WORK-ORDER.md`: outcome, classification, acceptance criteria, evidence matrix, recovery path, budget, evidence, follow-ups and closure.

**Budget.** An hours range and a round cap, set at G2; SBP gives the default cap per tier. Hitting the cap stops the work order. It goes to the owner with options: accept with follow-ups, re-scope, re-tier, or raise the cap by one round.

**Estimates.** Never overwrite one; each revision adds a row with date, low, high and reason. At closure, record actual hours ÷ the first estimate's midpoint. Use past ratios to estimate similar work.

## 9. Definition of Done

Done means every line holds. Code existing is not done.

- The outcome, boundaries, risk class, tier and review path are recorded.
- Acceptance criteria pass on the final commit, including negative cases at S3 and above.
- Nothing outside the scope changed; no test data, processes or containers left behind.
- Every placeholder is registered and tagged with its closing tier. None is open at Final.
- Every follow-up has an owner and a closing tier or date.
- Who may merge, release and clean up is stated.
- The closure record is complete, with actual hours against the first estimate.

## 10. Changing the standards, and records

Standards change on purpose, through a decision record, never by drift.

1. Stop the conflicting work.
2. Write a decision record: problem, rule IDs, proposal, impact on security, data, cost and schedule.
3. The owner approves or declines.
4. Update the standard that owns the rule, bump its version, add a changelog line.
5. Children and profiles citing the rule check the new version.

**Exceptions and tier reductions.** Record each one: rule ID, data and provider boundary, owner, residual risk, expiry or promotion trigger, compensating control, and the evidence needed before wider use. **A tier label alone is not approval.** Expired exceptions block new work. Time pressure or an agent's recommendation is never by itself a reason.

**Records are never rewritten.** An issued work order, evidence entry, review, decision or report stays as written. A correction is a new, dated entry that names what it corrects. Living indexes may be updated if their change date shows.

## 11. Measuring and improving

Track five numbers per work order and roll them up per project.

| Measure | Warning sign |
| --- | --- |
| Actual hours ÷ first estimate | Above 2.0 |
| Build–review rounds per work order | At the cap |
| Findings per review round | Not falling from round to round |
| Placeholders opened vs closed | Open count growing near a tier exit |
| Escapes: defects found after closure | Any at Final |

Review them monthly, and at once when a warning shows. Fix the cause through section 10. An overrun triggers a review of the tier, never an automatic downgrade.

## 12. Adoption in a project

1. Add the project to the portfolio registry and write its profile.
2. Point the agents' instruction file to the standards at a pinned version, and to the profile. Never copy the standards in; copies drift.
3. Add the templates and automated checks: placeholder scanner, checkpoint script, secret scan, required reviews on protected paths.
4. Run one small work order end to end as a trial, and feed any friction back through section 10.

## Appendix A. Worked examples

Three made-up projects and five work orders, classified: [examples/PORTFOLIO-EXAMPLE.md](../examples/PORTFOLIO-EXAMPLE.md). They live in a separate file so agents don't load them by default.
