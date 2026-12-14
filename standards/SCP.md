# Standard Code Protocol (SCP)

Version 1.0 draft. Parent: [SDP](SDP.md) v1.0. Rule IDs: SCP-\<section>.\<item>, for example SCP-6.3.

## Agent card

Load SCP for any change to code: before you branch, while you commit, and when you merge or roll back (SDP gates G3–G7). SCP says how code is handled. SBP says how much to test and review it.

Six hard rules:

1. Record a checkpoint before you touch anything (section 4).
2. Work only on your own branch or worktree, started from an exact commit (section 5).
3. Never destroy or move work you don't own. No hard reset, clean, stash, force-push or history rewrite outside your branch (section 6).
4. Never commit secrets, credentials, real data, dependencies or build output (section 6).
5. Evidence counts only for the commit it ran on (section 9).
6. Merge, push to a shared remote or delete a branch only with the owner's OK (SDP section 3).

## 1. Scope

SCP owns how code moves from a starting commit to a merged, recoverable change.

| SCP owns | Left to |
| --- | --- |
| Repository setup, checkpoints, branches and worktrees | — |
| Commits, parallel work, evidence, merging | — |
| Code rollback, branch and worktree clean-up | — |
| How much to test and review at each tier | SBP |
| Security controls and floors | SSP |
| Data backups, migrations, releases and deploys | SRP (planned) |

Code rollback is not data rollback. Reverting a commit doesn't undo a migration, a sent message or a call to an outside service. Those need a recovery plan from SRP, named in the work order.

## 2. Rules by tier

The same habits apply at every tier; only the depth changes. The tier comes from SDP section 5.

| Rule | Fast | Medium | Final |
| --- | --- | --- | --- |
| Checkpoint (4) | Branch, commit, status | Plus baseline test result | Plus toolchain versions and worktree owners |
| Isolation (5) | Own branch | Own branch; own worktree per agent | Own worktree; default branch protected on the host |
| Commits (7) | Small; WIP commits allowed on the branch | Each commit builds; trailers required | Each commit builds and passes its targeted tests |
| Parallel work (8) | Overlap check at start | Plus sync and re-test before review and merge | Same as Medium, plus combined tests for compatible overlaps |
| Evidence (9) | Smoke result on the final commit | Targeted tests on the final commit | Full required suite on the final commit |
| Merge (10) | Owner's OK | Plus up to date with target and re-tested | Plus review recorded and a tag |
| Code rollback (11) | Revert listed by commit | Written steps, run once | Tested on a throwaway branch |
| Off-machine copy (3) | At each merge | Daily while work is active | At each merge, with tags |

Section 6, protecting work, applies in full at every tier.

## 3. Repository setup

Set these up once per repository, from the first commit.

1. **One repository** per project or shared component, listed in the portfolio registry (SDP section 4).
2. **A protected default branch.** No direct commits and no force-push; changes arrive only through a merge (section 10). At Fast this can be a rule in the agent instructions. At Medium and Final, turn it on in the Git host.
3. **An off-machine copy.** A private remote the owner controls, so a lost or broken machine never loses code. The owner can delegate pushes to this private remote in writing. Pushes to any shared remote stay human-only (SDP section 3).
4. **Ignore rules from day one.** `.gitignore` covers env files, keys and credentials, local databases, dependency folders, build output, logs and real-data exports.
5. **A secret scan** runs before every commit at Medium and Final, and before every merge at Fast.
6. **Agent instructions** point to SCP and the project profile (SDP section 12).

## 4. Checkpoint before any change

Before changing a tracked file, record where the code starts. A script writes it (`scripts/scp-checkpoint.mjs`), so it takes seconds and is never skipped. Paste its output into the work order.

The checkpoint records:

- the repository path, branch and HEAD commit;
- `git status --short`, including untracked files;
- every worktree, with its branch, HEAD and owner;
- the instruction files that apply (agent instructions, project profile);
- at Medium and Final, the baseline test command and its result;
- at Final, the toolchain versions.

If the working tree holds changes you don't own, leave them alone. Start your own worktree from the approved commit instead (section 5).

## 5. Branches and worktrees

Every work order gets its own branch, and every agent that edits code gets its own worktree.

1. **One branch per work order**, named `wo/<work-order-id>-<short-name>`, for example `wo/tdp-14-report-drafts`.
2. **Start from an exact commit** named in the work order, never from uncommitted changes.
3. **Need someone else's unfinished work?** Ask its owner for a checkpoint commit on their branch, and branch from that. Never copy their files.
4. **One owner per worktree** at a time. Two agents never edit in the same worktree.
5. **Keep** the branch and worktree until closure says what happens to them (section 12).
6. A work order that needs a second branch says so in its plan.

## 6. Protecting work

These rules hold at every tier, with no exceptions. An agent that thinks it needs one of these actions stops and asks the owner.

Never:

1. run `git reset --hard`, `git clean`, or `git checkout -- .` / `git restore .` over files you don't own;
2. stash, move or copy someone else's changes;
3. force-push, rebase or amend anything already pushed, or anything outside your own branch;
4. delete a branch, worktree or tag;
5. commit env files, keys, credentials, local databases, real data, dependency folders or build output;
6. copy whole folders as a backup. For code, commit on your own branch. For data, follow SRP.

Writing these rules in agent instructions isn't enough. Block them in the agent tool's deny rules or with a pre-command hook (section 13).

## 7. Commits

Small commits with one purpose each, traceable to their work order.

- **One purpose per commit.** No unrelated clean-up mixed in.
- **Message:** `<WO-ID>: <what changed> (<why>)`, followed by trailers that tools can read:

```text
TDP-14: add report draft endpoint (first slice of the assistant)

Work-Order: TDP-14
Agent: builder
Tier: fast
```

- **WIP commits** are fine on your own branch at Fast. Start the message with `WIP` and squash them at merge.
- **At Medium,** every commit builds. **At Final,** every commit also passes its targeted tests.
- **Record** each commit's ID and purpose in the work order.

## 8. Parallel work

Check for overlap with other open branches when a work order starts. Check again before review and before merge.

| Overlap | Meaning | Action |
| --- | --- | --- |
| Independent | No shared files or contracts | Go ahead |
| Compatible | Same area, but each can merge on its own | Record the merge order and the combined tests to run |
| Dependent | Needs another branch's unmerged work | Branch from the owner's checkpoint commit, or wait |
| Conflicting | Both change the same behavior or contract | Stop. The owner decides before more code is written |

- Parallel runs need isolated environments: their own ports, databases, containers and test data (SDP section 4).
- When the target branch moves, bring the change into your branch and re-run the tier's checks before review and before merge. At Fast, re-running the smoke test before merge is enough.

## 9. Evidence

Evidence proves the commit it ran on, and nothing newer.

- **Each entry names** the base commit, the result commit, the commands run, their exit codes and the files changed.
- **A new commit turns earlier results into history.** Re-run the tier's required checks on the final commit before review.
- **Quick checks first, full suite last.** Run targeted tests while building, and the full required suite once, on the final commit.
- **Raw output stays raw.** Attach logs or their hashes; never retype or edit test output.

## 10. Merging

A merge needs two things: an accepted decision at gate G6, and an explicit merge instruction from the owner or a written delegation.

Before merging:

1. Bring in the latest target branch and re-run the tier's checks (section 8).
2. Confirm the scanners are clean: SBP's placeholder scanner and the secret scan.
3. Squash WIP commits. Keep commits that each have a purpose.

When merging:

- Use the one merge method set in the project profile: fast-forward or squash.
- At Final, tag the merge (`wo/<work-order-id>` or a version). Tags are your rollback points.
- Run the smoke test on the default branch right after the merge.

## 11. Code rollback

Every work order states how to return the code to its starting point without losing anyone else's work.

| Tier | Rollback standard |
| --- | --- |
| Fast | `git revert` of the work order's commits, listed by commit ID |
| Medium | Written steps, run once on a throwaway branch |
| Final | Tested: reverted on a throwaway branch, the full checks pass, and the time it took is recorded |

- **Revert, don't reset.** A revert keeps history intact and can itself be undone.
- **Name what code rollback can't undo:** data changes, migrations, sent messages, calls to outside services. The work order points to their SRP recovery plan, or says "none".

## 12. Closure and clean-up

Nothing is deleted by default. Closure decides.

- **At gate G7,** record each branch, worktree and tag as merged, kept, superseded, abandoned or safe to delete.
- **Delete** only what closure marks safe to delete, and only with the owner's OK.
- **Every month,** list stale branches and orphaned worktrees in each repository, and close each one out the same way.

## 13. Enforcement

A rule a tool enforces doesn't depend on an agent remembering it. Turn on each control from the tier shown.

| Control | What it catches | From tier |
| --- | --- | --- |
| Checkpoint script (`scripts/scp-checkpoint.mjs`) | Missing or hand-written checkpoints | Fast |
| Agent deny rules or a pre-command hook | The destructive commands in section 6 | Fast |
| `.gitignore` plus a secret scan | Secrets and data in commits | Fast (before merge); Medium (every commit) |
| Branch protection on the Git host | Direct commits and force-pushes to the default branch | Medium |
| Required checks in CI | Merges with failing tests or a dirty scanner | Medium |
| Commit-trailer check | Commits with no work order | Final |

## Appendix. Worked examples

Two work orders, one at Fast and one at Final: [examples/CODE-EXAMPLE.md](../examples/CODE-EXAMPLE.md).
