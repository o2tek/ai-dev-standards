# Contributing

Thanks for helping. These standards stay useful only if they stay short, so every change has to earn its words.

## Where things go

| You want to | Go to |
| --- | --- |
| Ask a question or float an idea | [Discussions](../../discussions) |
| Share your estimate vs actual numbers | Discussions, "Share your numbers" category |
| Report a scanner or checkpoint bug | Issue, "Scanner bug" form |
| Propose a change to a standard or template | Issue, "Protocol change" form, then a pull request |
| Report a security problem | Privately, per [SECURITY.md](SECURITY.md). Not in a public issue |

## How a change gets in

Changes follow SDP section 10, the same as in any project that adopts the standards.

1. Open a "Protocol change" issue. Name the rule IDs, the problem, the proposal, and the impact on security, data, cost and schedule.
2. Wait for a maintainer to agree on the direction before writing a pull request.
3. In the pull request, change the one standard that owns the rule. Others cite the rule ID; they never restate it.
4. Add a line to [CHANGELOG.md](CHANGELOG.md).

## Rules for text

- Short sentences and plain words.
- Every rule has one home and an ID.
- Each standard stays inside its size budget: SDP near 2,000 words, each child near 2,500. Examples go in `examples/`.
- Examples use made-up projects only. Never real clients, people, data or credentials.
- A change may tighten a rule freely. Loosening a rule, or anything below a security floor, needs a strong case and numbers.

## Rules for code

- The scripts run on Node 18+ with no dependencies. Keep it that way.
- Run before you push:

  ```bash
  node scripts/sbp-scan.mjs --root examples
  node --test examples/test/permissions.test.mjs
  ```

- GitHub Actions stay pinned to full commit SHAs, with the release in a comment.

## License

By contributing, you agree that text is licensed under CC BY 4.0 and code under MIT, as in [LICENSE-docs.md](LICENSE-docs.md) and [LICENSE](LICENSE).
