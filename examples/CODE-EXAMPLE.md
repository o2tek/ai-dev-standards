# Worked example: SCP at Fast and Final

The projects are made up, the same ones as in the SDP examples.

| Step | Tidepool TDP-14, Fast | Harborline HBL-31, Final |
| --- | --- | --- |
| Work | An AI assistant that drafts reports, on synthetic data | Add a column to the bookings table |
| Checkpoint | Branch, commit and status from the script | Plus baseline tests, toolchain versions and worktree owners |
| Isolation | Branch `wo/tdp-14-report-drafts` from commit `a1b2c3d` | Worktree per agent; branch `wo/hbl-31-booking-column` |
| Overlap check | Independent | Compatible with HBL-29, so HBL-29 merges first and the combined tests are listed |
| Commits | Three, two marked WIP, all with trailers | Each builds and passes its targeted tests |
| Evidence | Smoke result on the final commit | Full required suite on the final commit, after syncing with main |
| Merge | Owner's OK, squash | Owner's OK, review recorded, tagged `wo/hbl-31` |
| Code rollback | `git revert` of the squashed commit | Revert tested on a throwaway branch. The migration's undo is in the SRP plan, not here |
| Closure | Branch marked safe to delete; owner OKs it | Branch kept until the release is verified, then closed |


Rules applied: [SCP](../standards/SCP.md). Project details: [PORTFOLIO-EXAMPLE.md](PORTFOLIO-EXAMPLE.md).
