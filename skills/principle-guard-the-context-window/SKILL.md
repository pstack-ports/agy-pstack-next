---
name: principle-guard-the-context-window
description: >-
  Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to swarm workers; keep summaries in the main thread, not raw payloads. Use for /pstack:principle-guard-the-context-window or /principle-guard-the-context-window.
---

# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Size phases and cap scope.** Limit files per phase, set turn budgets, account for mechanism costs.

Applies inline across regular sessions, `/swarm` worker briefs, `/boost`, and `/teamwork` without spawning a nested `swarm`. Summary rule index: [`rules/AGENTS.md`](../../rules/AGENTS.md).
