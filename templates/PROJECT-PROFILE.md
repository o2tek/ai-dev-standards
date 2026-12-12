# Project profile: <project name> (<ID>)

Follows: SDP v1.0 · SBP v1.0 · Owner: <name> · Updated: <YYYY-MM-DD>

Keep this to one page. It may tighten the standards, never loosen them (SDP section 2).

## Purpose

<One or two sentences: what the project is for and who uses it.>

## Boundaries

- Users: <who can use it>
- Tenants or workspaces: <how users and data are separated, or "single tenant">
- Data classes: <kinds of data it stores or touches>
- Most sensitive data it can reach: <this sets the tier>

## Stack and environments

- Stack: <languages, frameworks, databases>
- Environments: <local, test, staging, production>

## Protected paths

Agents must not change these without a work order that names them:

- <path or file>

## Project rules (tighter than the standards)

| Rule ID | Rule | Why |
| --- | --- | --- |
| <PRJ-1> | <rule> | <reason> |

## Exceptions in force

| Rule ID | Exception | Owner | Expires | Compensating control |
| --- | --- | --- | --- | --- |
| <SDP-x.y> | <what is relaxed> | <name> | <YYYY-MM-DD> | <what covers the gap> |

## Tier

- Current tier: <Fast, Medium or Final>
- Next tier exit requires: <placeholders to close, SSP floor checks, owner sign-off>

## Depends on

- <shared component or project ID>
