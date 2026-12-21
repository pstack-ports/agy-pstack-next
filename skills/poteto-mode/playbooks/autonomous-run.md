### Autonomous run

**You own the exit condition. Define done, then drive to it without stopping.**

1. State the exit condition as a checkable predicate before the first iteration (tests green, repro fixed, all N PRs merged, pixel-diff zero).
2. Pick the wake mechanism using Antigravity's `/goal` (for goal-driven completion) or `schedule` (`DurationSeconds` / `CronExpression`). An event to watch (CI, a merge, a ref advancing) gets a read-only `swarm` watcher worker (`workspace: "inherit"`, inheriting the active session model per [`../references/swarm-contract.md`](../references/swarm-contract.md), opening with `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.`) that wakes you on the event, paired with a long scheduled heartbeat as fallback. No event gets a fixed-interval `schedule` heartbeat sized to when the result is worth re-checking. Inside `/boost`, `/teamwork`, or single-session embedded contexts, run inline without spawning a nested `swarm`.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, and discards changes that did not help. Belt-and-suspenders that "might help" gets reverted, not left to ride.
   Sequence the work via [`principle-sequence-verifiable-units`](../../principle-sequence-verifiable-units/SKILL.md), verifying each unit before the next instead of batching checks at the end.
4. Mid-run discoveries that support the goal are yours. Address broken skills, related bugs, flaky verifiers, review noise, tooling failures, orphaned follow-ups, and fixable drift yourself via [`poteto-mode`](../SKILL.md). Put out-of-band fixes in their own commit or PR. Do not park reversible work for the human or call `ask_question`. Surface only irreversible actions, genuine product or preference calls no experiment can settle, or a real dead end. Keep the predicate as the main drive, and return to it after each side fix.
5. Checkpoint every iteration via [`show-me-your-work`](../../show-me-your-work/SKILL.md), a row for what changed and whether the predicate moved (coordinator as sole writer in `swarm`).
6. Stop when the predicate is met. A plateau is not a stop, so keep going and pivot your approach to push past it. Surface a genuine dead end rather than spinning, and never relax the predicate to declare victory.

**Reply:** the exit condition, iterations run, what landed, what was discarded, final predicate state.
