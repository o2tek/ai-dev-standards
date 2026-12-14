# Standard Progress Protocol (SPP)

Version 1.0 draft. Parent: [SDP](SDP.md) v1.0. Rule IDs: SPP-\<section>.\<item>, for example SPP-2.3.

## Agent card

Load SPP whenever you report progress: at a milestone, on a schedule, when something goes wrong, or whenever the owner asks. A report tells the owner where things stand and exactly what, if anything, they need to do.

Six hard rules:

1. Lead with the status, then what's required from the owner. If nothing is needed, say "Nothing."
2. Every ask gives the exact words to reply with, full file paths, and a deadline if there is one.
3. When there are options, show them in a table and put your recommendation first.
4. Every number comes from the tracker: hours so far, hours left (low–high), first estimate and the ratio between them.
5. Never claim more than the evidence shows. Say what isn't done or proven.
6. No recap of the steps taken. Short sentences, plain words.

## 1. Purpose and scope

SPP sets when progress is reported, in what shape and with which numbers, for one project or a portfolio. It applies to people and agents alike.

Reports summarize the work order records and the tracker. They never replace them. The reader is the owner named in SDP section 3, plus anyone the owner adds.

## 2. When to report

Reports go out on request, at milestones, on a fixed schedule, and right away when something needs the owner.

| Trigger | Report | When |
| --- | --- | --- |
| The owner asks, at any time | Quick status | Next reply |
| A decision only the owner can make (SDP section 3) | Decision request | Right away |
| Work is blocked, or a stop condition is hit | Exception report | Right away |
| Projected hours pass 2.0× the first estimate, or the round cap is hit | Exception report | Right away |
| A work order is accepted or merged (gates G6–G7) | Milestone report | Same day |
| A tier exit, or a named gate such as a launch gate | Milestone report with a tier-exit summary | Before sign-off |
| An estimate changes | A new row in the estimate history | Same day |
| Every week while work is active | Weekly summary | Same day each week |
| Every month, across a portfolio | Portfolio report | First working day of the month |

Each project's profile lists its milestones. Add any milestone the owner asks for.

## 3. Report types

Six report types, each with a length limit so the owner can read it in a minute or two.

| Type | Purpose | Length | Must include |
| --- | --- | --- | --- |
| Quick status | Answer "where are we?" | Under 150 words | Status, Required by you, Next steps |
| Decision request | Get one owner decision | Under 300 words | Status, Options with the recommendation first, Required by you, the question last |
| Exception report | Flag a block, a stop or a budget overrun | Under 300 words | What happened, the effect on hours and dates, Options, Required by you |
| Milestone report | Record a finished milestone | Under 500 words | Status, what was delivered, Numbers, what it doesn't claim, follow-ups, next milestone |
| Weekly summary | Keep the owner current | Under 400 words | Per work order: status word and numbers; decisions pending; plan for next week |
| Portfolio report | One view across projects | One table plus under 200 words | One row per project: tier, status word, hours, ratio, next milestone |

## 4. The shape of every report

Every report uses the same sections in the same order, so the owner always knows where to look. Leave out empty sections, except "Required by you".

1. **Status.** One to three lines: where things stand, with a status word (section 6).
2. **Required by you.** Numbered actions, each with the exact words to reply with, full file paths and any deadline. If nothing is needed: "Nothing."
3. **Options** (decisions only). A table with the recommendation first and labelled, and the trade-off of each option.
4. **Numbers.** See section 5.
5. **Next steps.** What happens next, who does it, and when the next report comes.
6. **Links.** The tracker, the work order, and any doc or file named.

Writing rules:

- One question per decision. End the report with it, in its own paragraph.
- Short sentences and plain words. Explain any ID the first time it appears ("HBL-31, the bookings column").
- No recap of the steps taken; the work order holds them.
- Dates and times in the owner's time zone.
- If the owner may be away, also send a short notice that a report is waiting.

## 5. Numbers every report carries

The same numbers, from the same sources, every time, so reports can be compared week to week.

| Number | Source |
| --- | --- |
| Work orders done out of the total for the milestone | Portfolio registry |
| Hours logged so far | Tracker |
| Hours left, low–high | Latest estimate row |
| First estimate, and the ratio now vs first | Estimate history |
| Rounds used out of the round cap | Work order |
| Open follow-ups and placeholders, by the tier that must close them | Follow-up list and placeholder register |
| Next milestone and its expected date | Project profile and latest estimate |

The ratio now vs first is (hours logged + midpoint of hours left) ÷ midpoint of the first estimate. Above 1.0 means slower than first estimated.

When an estimate changes, show the previous and new figures side by side, with one line on why. Never overwrite an estimate; add a row (SDP section 8).

## 6. Status words

One word sums up each work order, milestone or project. Use only these.

| Word | Means |
| --- | --- |
| On track | Ratio at or under 1.2, and the next milestone date holds |
| At risk | Ratio above 1.2, or the next milestone date may slip |
| Off track | Ratio above 2.0, or the milestone date has slipped. An exception report goes out |
| Blocked | Can't continue without something outside the work order |
| Waiting on owner | Paused for a decision or action listed in "Required by you" |
| Done | Accepted and closed under the SDP Definition of Done |

Status words say how work is going. They are not work-order states, which come from SDP section 6. A work order in state Needs decision reports Waiting on owner; Blocked means the same in both lists; Done needs state Closed.

## 7. Where reports live

The tracker holds the numbers; reports point to it and never disagree with it.

- **Update the tracker first,** then write the report from it.
- **Quick status, decision requests and exception reports** go to the owner where they work: the chat or their messages.
- **Milestone, weekly and portfolio reports** are saved as dated entries in the project's report log and never edited afterwards. A correction is a new entry (SDP section 10).
- **The report log** lists every report: date, type, milestone and link.

## 8. Check before sending

A report goes out only when every line below holds.

- The numbers match the tracker.
- Every ask has the exact words to reply with, and full file paths.
- The recommendation is marked and comes first.
- No claim goes beyond what the evidence shows, and anything not done or not proven is said.
- Every ID is explained in plain words the first time.
- It fits the length limit for its type.

## Appendix. Example reports

A milestone report and a decision request, for made-up projects: [examples/REPORT-EXAMPLES.md](../examples/REPORT-EXAMPLES.md). Blank template: [templates/PROGRESS-REPORT.md](../templates/PROGRESS-REPORT.md).
