---
name: sharpen
description: >-
  Make a task deeper, not bigger, by naming what a top practitioner would do,
  start from, use, and prove, then rewrite the prompt. Use for /pstack:sharpen
  or /sharpen.
disable-model-invocation: true
---

# Sharpen

Make the user's task deeper, not bigger, then rewrite their prompt. Start from their actual ask and workspace context rather than adding unrelated scope.

## Rules

- **Run inline with zero side effects.** Reply directly in the current turn. Never spawn swarm workers, write files, or edit the repository.
- **Deepen, do not bloat.** Keep the task's boundary intact while raising the rigor of inputs, methods, and proof.

## Procedure

Before rewriting the prompt, do four things:

1. Say what a top professional in this field would do here that the user is not asking for.
2. Name the rawest material they would start from instead of what has already been digested for them.
3. Name the specific methods and tools they would use.
4. Say what — other than the agent or the user — would show the result is right.

Then rewrite the user's prompt to ask for exactly that:

- Ask the executing agent to prototype or probe any choice an experiment can settle and recommend an option based on what it observed.
- Leave genuine product or preference choices that no experiment can settle for the user to make.
