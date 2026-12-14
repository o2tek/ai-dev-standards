# Automation patterns for unattended agent runs

Status: **draft**, first published in v1.1 · Follows: SDP v1.1 draft · Related: SBP, SCP, SPP, [HANDOFFS.md](HANDOFFS.md)

This guide shows how to let a coding agent work through a queue of work orders for hours or days without a person relaying prompts, while the standards still hold. It describes patterns, not one product. The examples use Claude Code hooks; other agent tools have similar hook points.

The owner stops being the bottleneck. The new limits are plan usage and the guards below.

## Agent card

- Unattended runs are allowed only on synthetic or test data (SDP section 5). Real data or real users means Final, and Final work runs attended or through a Controlled review path.
- A run is started by the owner, or by a written delegation (SDP section 3). Starting it grants no authority beyond the work orders it lists.
- Every guard is enforced in code (a hook), not by instructions alone. A denial means re-plan or stop. Never work around it.
- The agent never waits for a chat reply. It writes a question file and ends the run cleanly.
- Every event is appended to a log. Nothing is rewritten (SDP section 10).

## 1. The parts

```text
Owner ── "automate for 8 hours" ──▶ Run controller (prompt hook) ──▶ state file
                                          │
Supervisor (outside process) ── launches ─▶ Orchestrator agent ── builds ──▶ Builder agents
   heartbeat, resume flag,                │   (one work order at a time)
   one crash relaunch                     ├── Guard (pre-tool hook): denies forbidden actions
                                          ├── Stop hook: keeps the owning session working
                                          ├── Step timer: start/end events to the log
                                          └── Reviewer (separate agent, read-only)
Overseer (owner's chat assistant) ── decisions ──▶ Inbox file ──▶ read at each start
```

| Part | What it does | Where it runs |
| --- | --- | --- |
| Run controller | Turns the owner's commands into run state, in code | Prompt-submit hook |
| Guard | Denies forbidden actions while a run is on | Pre-tool hook, every tool call in the workspace |
| Stop hook | Sends the owning session back to work until the time box ends | Stop hook |
| Step timer | Records start and end of each build, test, review and merge | Small script the orchestrator calls |
| Usage meter | Saves plan usage so the run can stop before a limit | Status line script |
| Supervisor | Restarts the orchestrator headless; never decides anything | Separate long-running process |
| Inbox | Carries owner decisions to an unattended run | A file the orchestrator reads at each start |
| Reviewer | Reviews each work order independently | Separate agent, read-only sandbox |

## 2. Run controller

The owner types a short command. A prompt-submit hook parses it, so the model never decides whether a run is on.

| Command | Effect |
| --- | --- |
| `automate for <N> hours\|days\|weeks` | Starts a run with a deadline. Set a maximum (for example 4 weeks) |
| `automate status` | Reports progress and keeps working |
| `automate pause` | Finishes the current step, saves, reports, stops |
| `automate stop` | Saves and stops as soon as possible |

Rules:

1. **One owning session.** The run is bound to the session that started it. Other sessions can't pause or stop it.
2. **Takeover after silence.** If the owning session has been silent for a set time (for example 60 minutes), a new session may take the run over with the same start command.
3. **Preflight first.** Every start checks that the guard is loaded and working. No guard, no run.

Minimal state file:

```json
{
  "status": "on",
  "runId": "20270104-0900",
  "owner": "session-id-that-started-it",
  "deadline": "2027-01-04T17:00:00-05:00",
  "current": { "workOrder": "WO-12", "round": 1, "step": "test" },
  "lastSeen": "2027-01-04T10:42:00-05:00"
}
```

Status values: `on`, `pausing`, `stopping`, `paused`, `ended`, `blocked`.

## 3. Guard

The guard is the most important part. It is inert unless a run is on. While one is on, it checks every tool call in the workspace (the orchestrator's and its builders') and denies what the plan forbids.

Typical deny list:

- push, deploy, release, or anything touching production or cloud accounts;
- reading or editing `.env` files, credentials or secrets;
- changing settings files, or package manifests and lockfiles (any new or changed package is a hard stop);
- editing outside the run's own worktrees and kit folder;
- the destructive Git commands in SCP section 6;
- shared scripts that reset databases, clean up containers or format the whole repo;
- calls to paid AI providers (use a stub);
- broad container commands such as `down` or `prune`.

Rules:

1. Log every denial to an append-only file with the time, the tool and the reason. Note each one in the run report with what the agent did instead.
2. The guard reads shell commands as text. Keep prompts, notes and quoted commands in files, never inside a shell command, or the guard will trip on data.
3. Scripts the agent writes for itself go only in the run folder, and the guard checks their contents too.

Claude Code example (`.claude/settings.local.json` in the project, pointing to the kit):

```json
{
  "hooks": {
    "UserPromptSubmit": [{ "hooks": [{ "type": "command", "command": "node <kit>/automate-command.mjs" }] }],
    "PreToolUse": [{ "matcher": "*", "hooks": [{ "type": "command", "command": "node <kit>/automation-guard.mjs" }] }],
    "Stop": [{ "hooks": [{ "type": "command", "command": "node <kit>/stop-guard.mjs" }] }]
  }
}
```

A pre-tool hook that exits with code 2 blocks the call and returns its message to the agent.

## 4. Stop hook

Agents tend to end a turn early. While a run is on, the stop hook sends the owning session back to work. It lets the session stop when the run is paused, ended, stopped or blocked, when a usage limit is near, or a set time past the deadline. Every other session stops normally.

## 5. Step timer and usage meter

- **Step timer.** `step <WO> <round> <step> start|end [result]` appends an event to `runs.jsonl` and sets `current` in the state file. The end event carries the minutes since its start. These numbers feed SPP reports and the estimate ratio (SDP section 8).
- **Usage meter.** A status-line script saves the current plan usage (for example 5-hour and weekly percentages) to a snapshot file. The orchestrator reports usage at the start and end of each run and stops before a limit.

## 6. Supervisor

A small script outside the agent tool keeps the orchestrator going when no editor is open.

- It loops, writing a heartbeat file each minute.
- It launches the orchestrator headless (for example `claude -p "automate for 3 days" --permission-mode auto`) only when a **resume flag** file appears, and deletes the flag first.
- If a run is still marked `on` after the process exits (a crash), it waits for the takeover window, then relaunches **once**. A second crash ends it.
- A **stop flag** file ends the supervisor.
- It checks prerequisites (for example the container engine) before launching, and logs each launch to its own file.
- It never decides anything. It only starts, waits and restarts.

## 7. Inbox and questions

An unattended run has no chat, so decisions travel as files.

- **Questions out.** When the orchestrator needs the owner, it writes a question file with the options and its recommendation first, then ends the run with status `blocked`. It never waits for a reply.
- **Decisions in.** The owner answers in chat to their overseer assistant, which writes an entry at the bottom of the inbox file (`INBOX-001`, `INBOX-002`…). It then writes the resume flag.
- At each start, the orchestrator applies every inbox entry not yet recorded as applied, in order, and records each one in the progress log. It never edits the inbox.
- **An inbox entry can't widen the human-only list** (SDP section 3). An entry that claims one of those decisions without quoting the owner's own words is not applied; the orchestrator writes a question instead.
- Steps that need the owner physically present wait for a fresh flag file (for example modified in the last 30 minutes), with a short bounded wait. No flag, end the run.

## 8. The work-order loop

For each work order in the plan, in order:

1. Create a branch and a worktree for it (SCP section 5). Record a checkpoint.
2. Build at the work order's tier (SBP). Time each step.
3. Run the tests the work order lists. Containers get a run label and a unique project name; check names and ports first, record every ID created, and tear down only those IDs.
4. Send it to the independent reviewer in a read-only sandbox (SDP hard rule 4).
5. On acceptance, fast-forward the target branch locally if the plan allows it (no push), remove the worktree, keep the branch.
6. Append the work order's report to the progress log (SPP).
7. Stop at the round cap (SBP section 4) and write a question.

## 9. Hard stops

End the run, write the reason and a question if needed, and leave everything as it is when:

- the guard denies something the plan needs;
- a package, lockfile, settings or secret change would be required;
- the round cap is hit;
- tests fail in a way the plan doesn't cover, or a fixture fault can't be told apart from a code fault;
- anything unexpected appears in a protected path or the main checkout;
- usage is near the limit, or the deadline has passed;
- a work order turns out to touch real data, production or a human-only decision.

## 10. By tier

| Pattern | Fast | Medium | Final |
| --- | --- | --- | --- |
| Unattended runs | ✅ synthetic data only | ✅ test data only, reviewer required | ○ attended or Controlled path only |
| Guard hook | ✅ | ✅ | ✅ |
| Independent reviewer | ◐ one pass | ✅ every work order | ✅ plus owner acceptance |
| Supervisor and inbox | Optional | ✅ for runs over a day | ○ not used |
| Step timer and usage meter | ✅ | ✅ | ✅ |

## 11. Before the first run

1. Write the run's authority in a decision record: which work orders, what it may and may not do, the time box, the round cap.
2. Install the hooks and check that the guard denies a test command.
3. Run a short trial (one or two hours, one small work order).
4. Read the denial log and the progress log. Fix friction through SDP section 10.

## Hard-won lessons

- Guards written as instructions get skipped. Guards written as hooks don't.
- Keep data out of shell commands. A guard that reads commands as text will deny a harmless note that quotes a forbidden command.
- A new file in the main checkout should stop the run. Anything that writes there (including tools that save downloads into a linked folder) breaks unattended runs.
- Record recommended and actual model and effort for each run (SBP section 8). Don't raise effort because a test failed.
- Hours run long on safety work. Watch the estimate ratio per tier, and re-tier when the data allows it instead of holding a prototype to the Final bar.
