### Feature

**You own the design. Plan, review, verify.** Delegate implementation to `swarm` workers per [`../references/swarm-contract.md`](../references/swarm-contract.md) (omitting `model` so workers inherit the active session model) and stay in the lead. Inside `/boost`, `/teamwork`, IDE, or active worker contexts, run inline without spawning a nested `swarm`.

1. Trace the affected subsystem.
2. Run [`architect`](../../architect/SKILL.md) for the shape.
3. Write the throughput checkpoint into `update_steps` as four items. A dimension that genuinely does not apply (single file, no fan-out) keeps its item with `n/a: <reason>` rather than being dropped:
   - **Blocking first steps.** Gates run before fan-out.
   - **Independent workstreams.** Disjoint files, services, or layers parallelize. Shared writes serialize.
   - **Shared mutable state.** Default to splitting the target ([`principle-separate-before-serializing-shared-state`](../../principle-separate-before-serializing-shared-state/SKILL.md)). Serialize only for real invariants.
   - **Smallest safe decomposition.** If one worker is best, name why.
4. Delegate code-writing to a `swarm` author worker (`workspace: "share"`, first line `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.`) with a specific scope: disjoint owned file paths, named data shape and its organizing structure per [`principle-model-the-domain`](../../principle-model-the-domain/SKILL.md) (a state machine over scattered booleans, a table or registry over branching, a typed model over repeated shape assumptions, chosen before the worker writes logic), 3–4 relevant rules from [`rules/AGENTS.md`](../../../rules/AGENTS.md), and success criteria. When the implementation admits multiple valid shapes (error handling, abstraction layer, test structure), delegate via [`arena`](../../arena/SKILL.md) instead so parallel workers surface orthogonal alternatives and the blind judge guards the pick. Mandatory: no skip-with-reason escape, and Laziness Protocol does not override it (the gain is review separation, not lines saved). An active worker or inline `/boost` / `/teamwork` session forbidden to spawn satisfies this by owning the diff directly with the same independent review separation (no "standing by" reply waiting on a nested worker). Surgical edits, re-ground against the source for upstream-derived files. Port shared-primitive improvements to all consumers and verify each. Commit liberally in the `share` worktree.
5. Verify on the matching surface through an independent `verifier` (running `.agents/skills/verify-*` or driving the real UI, CLI, or API surface). "Inconclusive" or wrong-surface is not a pass. Flag it.
6. Rebase into small, ordered commits and land verified commits onto `TARGET_CWD` before retiring `share` workers. Stack follow-ups.
   Use [`principle-sequence-verifiable-units`](../../principle-sequence-verifiable-units/SKILL.md), building, verifying, and committing each small unit before the next.
7. If the design is contested, run [`interrogate`](../../interrogate/SKILL.md) before shipping.
8. Run [Opening a PR](opening-a-pr.md) when the operator requests a PR.

Code-coupled work (one feature, one migration) goes to a single owner with the checkpoint inline. That owner fans out only across disjoint slices after the blocking phase. Coordinator-level fan-out is for slices that produce independent artifacts (audits, cross-subsystem investigations, competing experiments). Rewrite the checkpoint at phase boundaries. Spawn a fresh owner rather than chaining interrupts.

**Reply:** what you built, what you chose and why, the throughput checkpoint, open decisions. Tables for design alternatives.
