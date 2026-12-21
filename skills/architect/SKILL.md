---
name: architect
description: >-
  Sketch types, signatures, and module boundaries before writing code, then
  stay in the loop while implementation fills in. Use for /pstack:architect,
  /architect, "architect this", "design this", or non-trivial work where
  jumping to code would lock in the wrong shape.
disable-model-invocation: true
---

# Architect

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Screen each shape against the Structural Design Red Flags: shallow modules, information leakage, temporal decomposition, pass-through methods, split ownership, two ways to do one task (parallel legacy paths), importable internals, and hand-synced lists. Redesign from first principles instead of patching if workarounds repeat.

## Runtime Modes

- **Inline default (`/boost`, `/teamwork`, IDE extension, active worker, or single-component/narrow scope):** Trace affected systems and sketch the competing shapes inline without spawning a nested `swarm`, per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
- **Broad multi-component or repo-wide scope (App/CLI):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) to fan out read-only `workspace: "inherit"` scouts across independent subsystems on the inherited session model before locking the boundary sketch, then retire (`kill`) the scouts and stay in the loop as slices implement the chosen shape (or hand off to `/boost` or `/teamwork` per Section 4 of [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md)).

For a large or contested design with genuine architectural forks, run [`/arena`](../arena/SKILL.md) instead of sketching alone.
