### Visual parity

**You own pixel-exact equivalence. The baseline is the spec. You do not touch it.** Equivalence is verified by image diff, not by eye. Follow [`../references/swarm-contract.md`](../references/swarm-contract.md) (omitting `model` so workers inherit the active session model); inside `/boost`, `/teamwork`, or single-session embedded contexts, run inline without spawning a nested `swarm`.

1. Establish the baseline first, before any migration: a visual regression harness that screenshots the current component across its states, plus the target when matching two implementations. No baseline, no parity claim. A blocking prerequisite, not a follow-up.
2. Anti-shortcut clauses, stated and held: no harness modifications, no baseline tampering, no component restructuring to make a diff pass. If the baseline looks wrong, stop and ask, do not edit it.
3. Migrate one component at a time. Parallelize across isolated `swarm` `workspace: "share"` worktrees, one owner per component with disjoint owned files ([`principle-separate-before-serializing-shared-state`](../../principle-separate-before-serializing-shared-state/SKILL.md)). Shared primitives migrate first as a blocking phase.
4. Verify each component against its baseline via image diff on the matching surface through `.agents/skills/verify-*` or the visual harness (through an independent `verifier` in `swarm`). A nonzero diff is a fail. Investigate the pixel delta and iterate per component (using `/goal` or `schedule` for unattended runs) until the diff is zero.
5. Land verified commits onto `TARGET_CWD` before retiring `share` workers, and run [Opening a PR](opening-a-pr.md) per component or per safe batch when the operator requests a PR.

**Reply:** components migrated, the diff result for each, the baseline harness location, what is left.
