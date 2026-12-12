# Security

## Reporting a problem

Please report security problems privately, through GitHub's private vulnerability reporting: the **Security** tab of this repository, then **Report a vulnerability**. Don't open a public issue or discussion.

Include what you found, how to reproduce it with made-up data, and what an attacker could do with it.

## What's in scope

- `scripts/sbp-scan.mjs` and `scripts/scp-checkpoint.mjs`, for example a crafted file that makes them run code, read outside the chosen root, or report clean when they shouldn't.
- The workflow in `.github/workflows/`.
- A rule in the standards that, if followed as written, would leave a project unsafe. For example, a gap that lets real data reach a Fast-tier build.

Problems in your own project's use of the standards are out of scope here. Ask in Discussions instead.

## What to expect

This is a one-person project, maintained in spare time. I aim to reply within 7 days and to fix confirmed problems in the next release, crediting you unless you'd rather not be named.
