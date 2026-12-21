### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, do not read source instead of measuring. Follow [`../references/swarm-contract.md`](../references/swarm-contract.md) (omitting `model` so workers inherit the active session model); inside `/boost`, `/teamwork`, or single-session embedded contexts, run inline without spawning a nested `swarm`.

1. Capture a baseline trace on the real surface via the repo's `.agents/skills/verify-*` skill or dedicated profiling harness. Vet the baseline, and each later number, with [`benchmark-checklist`](../../benchmark-checklist/SKILL.md).
2. Trace the code to ground hypotheses. Do not claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. If it crosses a function boundary, run [`architect`](../../architect/SKILL.md) first. Delegate implementation to an isolated `swarm` worker (`workspace: "share"`, first line `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.`) with a tight scope. Review the diff and capture a post-fix trace (5+ interleaved runs `A, B, A, B, ...` reporting median and full range with zero silent errors).
   Apply [`principle-sequence-verifiable-units`](../../principle-sequence-verifiable-units/SKILL.md), verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff). "Inconclusive" or wrong-surface is not a pass. Flag it.
5. Cite the measurement in the PR (or final report when landing locally).
6. Land verified commits onto `TARGET_CWD` before retiring `share` workers, and run [Opening a PR](opening-a-pr.md) when the operator requests a PR.

For sustained improvement against a metric rather than a one-off fix, use [`hillclimb.md`](hillclimb.md).

**Reply:** baseline number, post-fix number, delta, artifact path.
