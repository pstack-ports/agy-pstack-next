---
name: interrogate
description: >-
  Run adversarial exploit writers across orthogonal fault surfaces in isolated
  swarm worktrees to break a change or design, keeping only findings proven by
  an executed run and verified independently. Use for /pstack:interrogate,
  /interrogate, "adversarial review", "break this", "challenge this", "stress
  test this code", "find blind spots", or "tear this apart".
disable-model-invocation: true
---

# Interrogate

Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). Adversaries try to break a change or design inside isolated `workspace: "share"` worktrees without modifying `TARGET_CWD`. A finding survives only when an executed run proves it and an independent `verifier` reproduces it. Report verified findings only; do **not** apply fixes.

## 1. Frame Scope & Plain-English Intent

1. **Resolve scope.** Anchor `TARGET_CWD` via `git rev-parse --show-toplevel`. Use the scope the user names; otherwise use the branch diff from its merge base with the base branch (`origin/HEAD` or `main`) through the working tree.
2. **Restate intent in plain English.** From the user's message, commits, and PR description, state what the change is supposed to do in plain, jargon-free English. Ask the user before fanning out if the behavioral intent is genuinely unclear.
3. **Sync uncommitted or external changes cleanly.** If `TARGET_CWD` has uncommitted edits, instruct every `workspace: "share"` adversary to apply `git -C <TARGET_CWD> diff HEAD | git apply` (plus copy any untracked target files) inside its disposable worktree. External diffs, branches, or patch sets produced in `/boost` or `/teamwork` can likewise be checked out or applied inside disposable `share` worktrees against `TARGET_CWD` before landing, handing verified failure reports back via Section 4 of [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).

## 2. Fan Out Orthogonal Fault Surfaces

Spawn adversaries in one turn via `swarm{action: "add", name: "<role>", workspace: "share", brief: ...}` on the inherited session model (omit `model` unless the user explicitly asks for other models), split across orthogonal fault surfaces:

- **`adv-logic`:** State invariants, off-by-one bounds, partial-failure rollback, idempotency, error handling, and domain-rule violations.
- **`adv-boundary`:** Untrusted inputs, auth/permission gates, wire/RPC/DB schema edges, timeouts, resource leaks, and live CLI/UI/API journeys in per-run temp dirs (`mktemp -d "${TMPDIR:-/tmp}/pstack-XXXXXX"`) and ephemeral ports (`--port 0`).
- **`adv-race` *(optional — include for concurrent, async, retry, or multi-actor changes)*:** Ordering interleavings, cancellation, teardown races, and protocol state violations (pass resolved `<plugin-dir>/skills/statechart/SKILL.md` when a TLA+ counterexample trace fits).

Give every adversary the scope, `TARGET_CWD` sync steps, the plain-English intent restatement, and this mandate:

> Break this change without touching `TARGET_CWD`. Prove every finding with a real run against the real code: a failing test, a repro script, or command output that shows the wrong behavior. For a design or plan, run a prototype or probe against the current tree. Keep all repros inside your own `share` worktree. Report each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run — style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

**`#seq` deduplication:** Instruct adversaries to post an unaddressed `[CLAIM] <file:line> <bug>` line on discovery and check `read_board{since}` before starting a new target so peers avoid duplicating reproductions without waking each other via `@mention`.

When a change also carries wide transitive caller or mixed-version rollout risk beyond executed fault probing, pair with [`/blast-radius`](../blast-radius/SKILL.md).

## 3. Independent `verifier` Survival Gate

Keep `adv-*` in `waiting` (do **not** `kill` their `share` worktrees yet) while spawning one independent `verifier` (`workspace: "inherit"`, fresh conversation on the inherited session model) citing the adversaries' `#seq` reports.

1. `verifier` reruns every reported command inside the originating `<adv_cwd>` and audits that the repro exercises real code without test tampering or fabricated setup.
2. **Survival rule:** Keep a finding **only** when the rerun reproduces the failure and the failure breaks the stated intent. Drop everything else. Merge findings that share a root cause.
3. Never merge exploit commits into `TARGET_CWD`. Retire (`kill`) all `adv-*` workers and `verifier` once verification finishes.

## 4. Output

- **Intent:** the plain-English restatement.
- **Verified Findings:** severity-ordered; for each finding, the exact command, observed output, how it breaks the intent, and which adversary or adversaries found it. Write `no verified findings` when none survive.
- **Dropped:** per adversary, the count of dropped findings and why.
