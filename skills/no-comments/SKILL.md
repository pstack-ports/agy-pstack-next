---
name: no-comments
description: >-
  Run Comment Sicko on scoped files or a diff, audit its report and deletions,
  fix accepted MUST KILL workarounds at the root cause, and offer structural
  encodings for real constraints. Use for /pstack:no-comments or /no-comments.
disable-model-invocation: true
---

# No comments

Run [`/comment-sicko`](../comment-sicko/SKILL.md). Act on accepted findings.

Defer to Comment Sicko's fresh perspective.

## Scope

Anchor `TARGET_CWD` via `git rev-parse --show-toplevel`. Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Runtime Modes

- **Swarm runs (App/CLI or multi-file diff):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) for Step 1 by spawning a dedicated `comment-sicko` worker (`workspace: "share"`, on the inherited session model), passing `TARGET_CWD`, the scope (applying `git -C <TARGET_CWD> diff HEAD | git apply` and copying any untracked target files if `TARGET_CWD` is dirty), and the resolved `<plugin-dir>/skills/comment-sicko/SKILL.md` and `<plugin-dir>/skills/why/SKILL.md` paths. Audit its `share` diff before landing onto `TARGET_CWD` and retiring (`kill`) the worker.
- **Embedded & narrow runs (`/boost`, `/teamwork`, IDE extension, active worker, or single-file scope):** Run Step 1 inline via [`/comment-sicko`](../comment-sicko/SKILL.md) without spawning a nested `swarm`, per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md), then execute Steps 2–6 directly.

## Steps

1. **Run Comment Sicko.** In App/CLI `swarm`, spawn `swarm{action: "add", name: "comment-sicko", workspace: "share", brief: ...}` with the scope and resolved `<plugin-dir>/skills/comment-sicko/SKILL.md` path; in embedded or single-file runs, execute [`/comment-sicko`](../comment-sicko/SKILL.md) inline without spawning a nested `swarm`. Do not restate its rules.
2. **Audit its report and diff.** Reject application-code edits, scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable — do not restore those comments. A keep survives only with proof it is about something we cannot change (matching the five keep-exceptions in [`comment-sicko`](../comment-sicko/SKILL.md)). Audit missed scoped lint and TypeScript suppressions; correctness or safety suppressions stay actionable `MUST KILL`s. Restore deletions only with exact exceptions and scoped proof. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, trace their symbol or run [`/why`](../why/SKILL.md) on it. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Revert (or discard the `share` worktree commit) and rerun one rejected report with the failure named. Reject a second, report it open, and fail `/no-comments`. Land accepted comment-only edits onto `TARGET_CWD` and retire (`kill`) any `comment-sicko` worker before Step 3.
3. **Shape non-trivial fixes.** Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, run [`/architect`](../architect/SKILL.md) once for the accepted set and surrounding code. Stop at the sketch. Architect shapes. Step 4 implements.
4. **Fix accepted workarounds at the root cause.** Implement the smallest root-cause fix in scope and remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. [`/principle-fix-root-causes`](../principle-fix-root-causes/SKILL.md) and [`/principle-redesign-from-first-principles`](../principle-redesign-from-first-principles/SKILL.md) guide intent only; neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. **Offer encodings for constraint comments.** Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. Offer the cheapest in-scope type, runtime check, test, or CI lint per [`/principle-encode-lessons-in-structure`](../principle-encode-lessons-in-structure/SKILL.md). Wait for interactive approval (unattended runs require caller pre-approval). If approved, encode then delete. Otherwise delete, report the constraint open, and sketch out-of-scope work.
6. **Report.** Summarize the deletion count, restored comments, reruns, architect sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.
