# AI Dev Standards

Short, separate standards for building software with AI agents, for one project or many. Each one opens with an agent card, and agents load a standard only when their work needs it.

| Standard | File | Version | Load when |
| --- | --- | --- | --- |
| SDP, Standard Development Plan | [standards/SDP.md](standards/SDP.md) | 1.1 draft | Always: its agent card, plus the project's profile |
| SBP, Standard Build Protocol | [standards/SBP.md](standards/SBP.md) | 1.1 | Build, test and review (gates G4–G6) |
| SCP, Standard Code Protocol | [standards/SCP.md](standards/SCP.md) | 1.0 draft | Any code change: branches, commits, merges, rollback (gates G3–G7) |
| SPP, Standard Progress Protocol | [standards/SPP.md](standards/SPP.md) | 1.0 draft | Any progress report: at milestones, on a schedule, on exceptions or on request |
| SSP, Standard Security Protocol | Planned | — | Security work or any S2+ change |
| SRP, Standard Release and Recovery Protocol | Planned | — | Data backups, migrations, releases and deploys |

SDP is the parent. It sets the gates, who decides, the two axes (risk class S0–S4 and build tier Fast/Medium/Final) and how a portfolio of projects is run. Each child owns one area. Every rule lives in exactly one standard; the others point to it.

## Why

With AI agents writing the code and AI reviewers checking it, one fixed bar for everything stalls a project. In the project these standards came from, a first version planned at 45–72 hours of agent time passed 250 hours. About 7 of those hours went to planned features; about 244 went to safety and test work held to production standard in a sandbox that only ever saw fake data. The fix: **the tier follows the data**, and every shortcut is tracked so nothing from the plan gets lost.

## Layout

```text
standards/
  SDP.md                   parent standard
  SBP.md                   build protocol (child)
  SCP.md                   code protocol (child)
  SPP.md                   progress reporting (child)
CHANGELOG.md
CONTRIBUTING.md            how to propose a change
SECURITY.md                how to report a security problem
templates/
  PORTFOLIO-REGISTRY.md    one row per project
  PROJECT-PROFILE.md       one page per project
  WORK-ORDER.md            record, gates, budget, estimate history
  WORK-ORDER-TIERS.md      tier per facet (SBP)
  DECISION-RECORD.md       changes and exceptions to a standard
  PROGRESS-REPORT.md       any progress report (SPP)
  REPORT-LOG.md            dated list of saved reports (SPP)
  STUB-REGISTER.md         placeholder register (SBP)
examples/
  PORTFOLIO-EXAMPLE.md     three made-up projects, five work orders
  CODE-EXAMPLE.md          SCP at Fast and at Final
  REPORT-EXAMPLES.md       a milestone report and a decision request
  STUB-REGISTER.md, src/   scanner example
  test/                    guard test for the example placeholder
tools/
  AUTOMATION.md            patterns for unattended agent runs (draft)
  HANDOFFS.md              file-based handoffs between agents (draft)
scripts/
  sbp-scan.mjs             placeholder scanner (Node 18+, no dependencies)
  scp-checkpoint.mjs       pre-change checkpoint for SCP (Node 18+, no dependencies)
.github/
  workflows/sbp-scan.yml   scanner and guard tests in CI, actions pinned to commit SHAs
  ISSUE_TEMPLATE/          scanner bug and protocol change forms
  DISCUSSION_TEMPLATE/     "Share your numbers" form
```

## Tools

Guides for running the standards day to day. They follow the standards and add no rules of their own.

| Guide | Use it for |
| --- | --- |
| [tools/HANDOFFS.md](tools/HANDOFFS.md) | Handing work between agents, sessions or vendors with a task file and a response file |
| [tools/AUTOMATION.md](tools/AUTOMATION.md) | Letting an agent work through a queue of work orders unattended, with hooks as guards |

## Adopting it in a project

1. Add the project to your copy of `templates/PORTFOLIO-REGISTRY.md`.
2. Write its `PROJECT-PROFILE.md` (one page) in the project's root.
3. Add this to the project's agent instructions (`AGENTS.md`, `CLAUDE.md` or similar). Point to the standards; never copy them in.

   ```markdown
   ## Development standards
   Follow AI Dev Standards v1.1 at <path or URL to this repo>.
   - Always read the SDP agent card and this project's PROJECT-PROFILE.md.
   - Load SCP for any code change, SBP for build, test and review work, SPP for progress reports, and SSP for security work.
   - Human-only decisions are listed in SDP section 3. Never make them.
   ```

4. Copy the templates you need: work order, decision record, placeholder register.
5. Before each work order, record the checkpoint: `node scripts/scp-checkpoint.mjs --tier fast` (add `--tests "<command>"` at Medium and Final).
6. Run the placeholder scanner on every build: `node scripts/sbp-scan.mjs --root .`. In every deploy job, add `--deploy`.
7. Block the destructive Git commands in SCP section 6 in your agent tool's deny rules or a pre-command hook.
8. Run one small work order end to end as a trial, and record any friction.

## The scanner

`scripts/sbp-scan.mjs` fails the build when code and the placeholder register disagree:

- a marker has no open register row, or an open row has no marker;
- a guard placeholder returns something other than a safe answer;
- a placeholder sits in a path promoted to Final;
- code has an unmarked placeholder (bare TODO/FIXME, "not implemented");
- a guard placeholder (`guards=yes`) has no test that names its ID;
- with `--deploy`, any guard placeholder is still open.

```bash
node scripts/sbp-scan.mjs --root examples
# sbp-scan: clean. 2 marker(s), 2 open register row(s), 1 guard(s) with tests.
node --test examples/test/permissions.test.mjs
```

Settings go in an optional `sbp.config.json` (see [sbp.config.example.json](sbp.config.example.json)). A GitHub Actions example is in [.github/workflows/sbp-scan.yml](.github/workflows/sbp-scan.yml).

## Questions, numbers and changes

Ask questions and share your estimate vs actual numbers in Discussions. Report scanner bugs and propose changes with the issue forms; see [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems privately; see [SECURITY.md](SECURITY.md).

## Versions

Projects pin a version (a Git tag such as `v1.0`). A change to a standard goes through a decision record (SDP section 10) and a line in [CHANGELOG.md](CHANGELOG.md).

## Built on

Walking skeleton (Alistair Cockburn), tracer bullets (The Pragmatic Programmer), "make it work, make it right, make it fast" (Kent Beck), feature toggles as tracked debt (Martin Fowler), and lint rules for TODO comments.

## License

Code (the scripts, the example code and tests, and the workflow) is under the [MIT License](LICENSE). The standards text is under [CC BY 4.0](LICENSE-docs.md).
