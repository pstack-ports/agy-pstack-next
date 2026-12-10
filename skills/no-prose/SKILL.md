---
name: no-prose
description: >-
  Audit unstructured agent-facing prose, replace enforceable rules with code,
  types, lints, and tests, and prune remaining text by blinded ablation. Use
  for /pstack:no-prose or /no-prose.
---

# No prose

Audit unstructured agent-facing text in scope, replace enforceable rules with executable code, types, lints, or tests, and keep only prose that proves its value under blinded ablation.

Scope defaults to `TARGET_CWD` (the repository root resolved via `git rev-parse --show-toplevel`), or to the directories and files the caller names.

When running inside `/boost`, `/teamwork`, an IDE extension, an active worker, or a single-file audit, run Steps 1–2 inline without spawning a nested `swarm` per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). When running Step 3's multi-arm blinded ablation directly in App/CLI, follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) using isolated `workspace: "share"` worktrees.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including `AGENTS.md`, `CLAUDE.md`, `rules/AGENTS.md`, `.agents/rules/**`, `.agents/skills/**`, and architecture or spec docs. For multi-file audits, record each file's byte size and total bytes before and after edits. Classify each individual claim, not just whole files, into restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Apply **Encode lessons in structure** in [`../../rules/AGENTS.md`](../../rules/AGENTS.md) before ablating any prose.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. Keep operational, risk, and policy guardrails until real enforcing code exists and passes verification.
4. Shrink always-on root files such as `AGENTS.md`, `CLAUDE.md`, and `rules/AGENTS.md` to concise survivors that checks cannot catch. Keep task-specific judgment calls in on-demand skills or path-scoped rules instead of moving them into always-on root files.

If zero prose survives Step 2, or if you are reviewing a single short file whose only survivors are concise unencodable operational or policy guardrails, stop here and reply concisely without adding an ablation section or byte-count ceremony. When the caller only asked for an audit and pruned files across multiple docs, close with a brief next-step pointer to Step 3 for the surviving prose instead of padding the reply with an unrun plan.

## 3. Run a blinded ablation eval on surviving prose

Scale the experiment to the remaining prose: use only the controls that can change the prune decision.

1. **Frame and preregister.** Pick 1 or 2 representative real tasks from `TARGET_CWD` (adding a negative-control task when instructions could over-trigger or bloat unrelated work). Define deterministic behavioral and probe checks first; write a 3–6 criterion rubric only for subjective dimensions a `judge` must score, and hold both back from workers. Freeze variants, tasks, exclusion rules, and the prune bar before running any arm (for example, drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions). Pilot the baseline once to rule out ceiling or floor effects before scaling up.
2. **Isolate and blind `swarm` replicates.** Spawn 3 fresh isolated replicates (`workspace: "share"`) per condition on clean detached commits differing only in the text under test, inheriting the session model per [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md):
   - Condition A has the full current instructions and skills.
   - Condition B has domain-only instructions.
   - Condition C has minimal root instructions only, with zero skills and zero extra docs.
   Keep prompts organic with zero meta-leakage or chain-eliciting cues, hide peer existence, and never put `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in directory names, slugs, files, or prompts workers see.
3. **Audit transcripts for adherence and contamination.** Inspect each replicate's `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (never reading other workspaces' private chats). Distinguish files the worker actually opened from files merely listed in the system prompt, confirm treatment opened the variant and controls never read git history, sibling branches/worktrees, or other runs, and grade chain-following from opened files and output shape rather than self-report. When dropouts or non-adherence occur, report intention-to-treat totals over all assigned runs before any per-protocol slice.
4. **Grade deterministically first, then blind `judge`.** Strip branch names, commit SHAs, and worker notes from diffs and built artifacts before grading. Run automated probe and behavioral checks first and skip the `judge` when deterministic checks decide the outcome. Otherwise spawn one blind `judge` (`workspace: "inherit"`, instructed not to call `read_board{since: 0}`) scoring anonymized labels only on one scale. For pairwise judging, swap A/B order across two passes (counting order flips as ties) to cancel position bias, check for verbosity bias (whether winners are simply longer), and call gaps inside replicate noise inconclusive. Read every replicate output yourself end to end, and include blinded baseline-vs-variant pairs when human-read prose or judgment matters.

## 4. Report, prune by the rule, and encode failures

1. Report the scorecard across Conditions A, B, and C with medians, replicate spreads, probe pass rates, and byte sizes before and after (plus blinded pairs when prose or judgment matters).
2. List every doc and skill that was never opened, every leak or blinding defect found in transcripts or artifacts, and every case where extra text helped or hurt.
3. Delete every doc, rule, or skill that fails the pre-registered prune rule. Never rationalize keeping prose that missed the bar.
4. Convert every recurring failure mode seen across replicates into a test, type, or lint instead of adding new prose, then retire all task workers per [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
