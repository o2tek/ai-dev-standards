# File-based handoffs between agents

Status: **draft**, first published in v1.1 · Follows: SDP v1.1 draft · Related: [AUTOMATION.md](AUTOMATION.md), SBP section 8, SPP

A handoff moves a piece of work from one agent to another: a planner to a builder, a builder to a reviewer, one vendor's tool to another's. The receiving agent starts fresh. It knows only what it reads. So the whole task travels as a file, and the answer comes back as a file. The owner pastes one short prompt and never relays answers by hand.

## Agent card

- Write the full task in a handoff file. Give the owner a short paste-in prompt that points to it.
- Put the handoff in its own folder, outside any repo or checkout the work touches.
- Say whether to start a new session or reuse one, and recommend a model and effort with a reason.
- Stop at every human-only decision (SDP section 3). A handoff never grants authority the owner didn't give.
- The receiver writes its answer to a named response file, in a fixed shape.
- Never rewrite a handoff or a response once used. Corrections are new files (SDP section 10).

## 1. The three pieces

| Piece | Who writes it | What it holds |
| --- | --- | --- |
| `HANDOFF.md` | The sending agent (often the planner) | The whole task: scope, rules, steps, stop points, checks, response format |
| Paste-in prompt | The sending agent, shown to the owner | Two to five lines: what this is not, the handoff path, where to work, where to stop, where to answer |
| `RESPONSE.md` | The receiving agent | Status, evidence, files changed, what's left for the owner, problems |

The sending agent reads `RESPONSE.md` when the owner says so, checks it against the evidence, and reports back.

## 2. Where handoffs live

```text
handoffs/
  2027-01-04-publish-quillstack/      one folder per handoff
    HANDOFF.md
    RESPONSE.md                       written by the receiver
    <inputs: zips, fixtures, notes>
```

- **Outside the work's repo.** A handoff names private paths and decisions. Inside a public repo it can be published by mistake.
- **Outside any checkout an automated run watches.** A new file there can stop the run (see AUTOMATION.md).
- **Separate from other workstreams.** One folder per handoff, never a shared "next task" file another project already uses.
- Inputs the receiver needs (an archive, a fixture) go in the same folder.

## 3. What goes in HANDOFF.md

1. **Header.** Who prepared it, when, for which agent, new or same session, recommended model and effort with one line of reason.
2. **Which project this is.** The receiver may open in a workspace for a different project. Say so plainly, and tell it which local instruction files to ignore for this task. Then give a table of every path it may meet:

   | Path | What you may do |
   | --- | --- |
   | Task folder | Read, change the named files, run the named commands |
   | Handoff folder | Read; write `RESPONSE.md` only |
   | Everything else named | Nothing |

3. **Goal and out of scope.** One paragraph each.
4. **Current state.** What exists, what's missing on purpose, what was decided.
5. **Hard rules.** Privacy, identities to use, approvals needed, commands that are never allowed (SCP section 6), no secrets typed or stored.
6. **Steps.** Numbered, with exact commands and expected output. Check the working folder before every write.
7. **Stop points.** Where the receiver must stop and ask the owner in chat, with the exact summary to show and the exact words that mean "go".
8. **Verification.** Commands that prove the result, and what to do if one fails (usually: report and stop, don't fix).
9. **Response format.** The full shape of `RESPONSE.md` (section 5), and the path to save it.

Keep it self-contained. If the receiver must read another file, give its full path and say why.

## 4. The paste-in prompt

```text
This task is NOT about <the project open in this workspace>. Ignore <its instruction files> for this task.

Read and follow exactly:
<full path>/HANDOFF.md

Work only in <task folder> and the handoff folder. Stop at section <n> and wait for my "<go words>". Write your result to RESPONSE.md in the handoff folder.
```

Tell the owner, beside the prompt:

- **Session:** new or reuse, and which one. A new session avoids mixing context with other work.
- **Model and effort:** the recommendation and why (SBP section 8).
- **Approvals to expect:** folder access prompts, logins they must do themselves, the stop point.

If the owner gives the receiver a new instruction mid-run, it takes effect from the owner's words. Don't edit the handoff file while it's being read; record the change afterward.

## 5. The response file

```markdown
# RESPONSE: <task>

Finished: <date time zone> · Session: <tool> · Model and effort: <as observed, or "not observed">

## Status
<work-order state, SDP section 6> — <one line>

## Result
<URLs, commit SHAs, tags, IDs>

## Checks (command → result)
| Check | Result |
| --- | --- |

## Files changed
<list>

## Left for the owner
- [ ] <item>

## Problems or anything that looked wrong
<or "none">
```

Rules for the receiver:

- Report every failure. Never edit output to look cleaner.
- Name exact commits and commands, so the evidence ties to what was checked (SCP section 9).
- If it stops early, still write the response, with status and the reason.

## 6. Review handoffs

A review is a handoff to an agent that didn't do the work (SDP hard rule 4).

- Fresh session. Ideally another model or vendor, so it doesn't share the builder's blind spots.
- Read-only. Run it in a read-only sandbox or with write tools denied, except its own review file.
- Give it the work order, the acceptance criteria, the evidence and the diff. Don't give it the builder's reasoning to agree with.
- It returns a decision (SDP section 6) and findings with severities (SBP section 4), each tied to a criterion or a risk.
- Its answer goes in its own file, beside the builder's response. Neither edits the other.

## 7. "Next task" routing

For a builder that works in one repo over many sessions, a pointer chain lets the owner type two words.

```text
agent instructions (AGENTS.md, CLAUDE.md…)
   └─▶ status file: current state, link to the next task
          └─▶ next-task file: one complete, ready task
```

- Keep exactly one ready task at a time. Archive the finished one before writing the next.
- Mark it in progress when picked up. A task already in progress is never started twice. If launches are automatic, claim the task with a lock file first (AUTOMATION.md).
- Use this only for that repo's own work. Work for another project goes in its own handoff folder (section 2), not into this chain.

## 8. Before sending, check

- [ ] The handoff folder is outside the work's repo and any watched checkout.
- [ ] Section "which project this is" names what to ignore.
- [ ] Every path has an allowed-actions line.
- [ ] Every human-only decision has a stop point with exact go words.
- [ ] Session, model and effort are stated, with a reason.
- [ ] No secrets, tokens or real data in the handoff or its inputs.
- [ ] The response path and shape are given.
- [ ] If anything public will come out of it, a privacy scan is a step.

## Hard-won lessons

- An agent opened in another project's workspace will follow that project's instructions unless told not to.
- Tools that save files for you can drop them into a linked project folder. Check where deliverables land.
- A "stop and ask" written as an instruction works when the go words are exact and the summary to show is spelled out.
- Owner overrides happen mid-run. The response should record which rule was overridden and by whose words.
