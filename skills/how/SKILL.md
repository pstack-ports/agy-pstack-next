---
name: how
description: >-
  Explain how a subsystem works today: runtime flow, architecture, placement,
  ownership, and layering mental models grounded in real code. Use for
  /pstack:how, /how, "how does X work", code walkthroughs before changing
  something, or placement questions ("where should this live", "which package
  owns this", "is this the right layer"). Use /why for motivation.
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" and ownership or layering questions with a clear mental model grounded in concrete `file:line` references.

If the scope is ambiguous, state your interpretation and explore so the user can redirect. Pair with [`/why`](../why/SKILL.md) when the question is about historical motivation or tradeoffs rather than current runtime behavior.

## Runtime Modes

- **Inline default (`/boost`, `/teamwork`, IDE extension, active worker, or single-file/narrow lookup):** Explore read-only and write the architectural explanation inline without spawning a nested `swarm`, per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
- **Broad multi-component or repo-wide walkthrough (App/CLI):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) to fan out parallel read-only `workspace: "inherit"` scouts (`code-*`, one per subsystem or layer) on the inherited session model, weave their verified traces into one cohesive account, and retire (`kill`) the scouts before replying.

## 1. Explore and explain

Whether exploring inline or briefing read-only `workspace: "inherit"` scouts, apply this mandate:

> You are writing an architectural explanation for a senior engineer. Explore the codebase read-only and write an explanation that a senior engineer unfamiliar with this area can read and walk away with a solid mental model. They should know the architecture, state ownership, module boundaries, and runtime flow well enough to start working in it confidently. Cite exact `file:line` paths for every non-trivial claim and never guess symbols.

For placement, ownership, or layering questions ("where should this live", "which package owns this", "is this the right layer"), trace the existing boundary conventions and state owners in the codebase and name the single home that fits them.

## 2. Present

Present the explanation cleanly with light edits for conversation context and no filler. When the reader is about to modify the subsystem after a `swarm` walkthrough, you can branch an implementation worker warmly via `fork` or hand off to `/boost` or `/teamwork` per Section 4 of [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
