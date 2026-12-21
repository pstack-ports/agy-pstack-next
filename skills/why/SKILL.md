---
name: why
description: >-
  Trace why code or a decision is shaped the way it is from commits, PRs,
  issues, docs, and historical records under strict epistemic discipline. Use
  for /pstack:why, /why, "why does X work this way", "why we picked Y", design
  rationale, regressions, postmortems, or data-backed thresholds. Use /how for
  runtime behavior.
disable-model-invocation: true
---

# Why

Answer from the record, not by rationalizing from the current code: read the commits and PR discussions that introduced the target and each later change, plus issues, ADRs, RFCs, postmortems, or connected MCP/tracker records when the git trail is thin.

Pair with [`/how`](../how/SKILL.md) when the question is about current runtime behavior rather than historical motivation.

## Runtime Modes

- **Inline default (`/boost`, `/teamwork`, IDE extension, active worker, or narrow single-file/commit lookup):** Inspect `git log`, `git blame`, PR metadata, and in-tree docs inline without spawning a nested `swarm`, per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
- **Broad multi-PR, cross-repo, or multi-source archaeology (App/CLI):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) to fan out parallel read-only `workspace: "inherit"` scouts on the inherited session model — for example `git-scout` (commits, blame, reverts, history), `record-scout` (PR discussions, issues, postmortems, or MCP/tracker docs), and `code-scout` (current call sites, tests, and ADRs) — then synthesize their cited findings and retire (`kill`) the scouts before replying.

## Epistemic Discipline

Label every claim with its evidence tier so speculation never masquerades as recorded fact:

1. **Direct record (cited):** Quote or summarize what authors actually wrote, naming the exact commit SHA, PR/issue number, doc path, or benchmark/postmortem reference.
2. **Inference (marked explicitly):** When inferring intent from code structure, tests, or adjacent commits without an explicit author note, label the claim as an **inference** and point to the artifacts it rests on.
3. **Unknowns (stated plainly):** State what the record does not answer — missing PR context, squashed history, unrecorded thresholds, or silent refactors — instead of inventing a plausible backstory.

Keep `/why`'s confidence language intact when another skill (such as [`/teach`](../teach/SKILL.md)) incorporates its findings; those hedges are findings, not style.
