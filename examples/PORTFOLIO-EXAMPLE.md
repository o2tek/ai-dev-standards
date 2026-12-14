# Worked example: one owner, three projects

The projects below are made up. They show one owner running three projects under one SDP.

**Portfolio registry:**

| ID | Project | Stage | Data exposure | Tier | Depends on |
| --- | --- | --- | --- | --- | --- |
| HBL | Harborline, a customer booking portal | Active | Real customer data | Final | QSK |
| TDP | Tidepool, an internal analytics prototype | Active | Synthetic only | Fast | QSK |
| QSK | Quillstack, a shared UI component library | Active | None of its own | Final (its most exposed consumer) | None |

**Five work orders, classified:**

| Work order | Class | Tier | Path | Why |
| --- | --- | --- | --- | --- |
| TDP: an AI assistant that drafts reports using data tools | S3 | Fast | Full, at Fast depth | AI tools make it S3; synthetic data keeps it Fast. The permission check ships as a fail-closed placeholder tagged Medium, with a test proving it denies. Other review findings become follow-ups tagged Medium. |
| HBL: fix a typo in the booking confirmation email | S2 | Final | Light | Small and reversible, but real users read it, so the tier is Final. |
| HBL: add a column to the bookings table | S3 | Final | Full | A schema change. The migration is rehearsed on a copy with a recovery plan. Running it in production is a separate S4 work order on the Controlled path, with owner approval. |
| QSK: change the date picker | S2 | Final | Light | Harborline uses it, so it takes Harborline's tier. Tidepool can try a pre-release build first. |
| TDP: move from Fast to Medium | Tier exit | Medium | Owner sign-off | Tidepool is about to get internal test data. Every placeholder tagged Medium must close, and the SSP floor for Medium must pass, before the registry changes. |


Rules applied: [SDP](../standards/SDP.md) sections 4, 5 and 7, and [SBP](../standards/SBP.md).
