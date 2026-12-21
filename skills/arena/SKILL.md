---
name: arena
description: >-
  Spawn N parallel candidates along orthogonal design axes in isolated swarm
  worktrees, judge blind, pick a base, graft the strongest parts of losing
  candidates via warm fork and cherry-pick, and verify independently. Use for
  /pstack:arena, /arena, "arena this", "throw it in the arena", or when one
  attempt at a non-trivial artifact would lock in the wrong shape.
disable-model-invocation: true
---

# Arena

Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). Track one entry per phase (**Frame**, **Fan out**, **Blind judge**, **Pick a base**, **Graft**, **Verify**) with `update_steps` before launching anything.

For cross-orchestrator workflows, you can compare an existing `/boost` or `/teamwork` branch against fresh candidates inside disposable `workspace: "share"` worktrees anchored to `TARGET_CWD`, or hand off the verified winning design and oracle to `/boost` or `/teamwork` via Section 4 of [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).

## Phase A: Frame

Every candidate builds against the same contract, so the prompt is the contract.

1. **State the artifact.** Name the exact deliverable each candidate produces, `TARGET_CWD` (`git rev-parse --show-toplevel`), and the shared grounding paths.
2. **Derive the rubric (held back from candidates).** Write 3–6 concrete, gradeable criteria for what success looks like on *this* task: deterministic behavioral checks first (tests, build, API surface, invariants), then design criteria screened against the Structural Design Red Flags in [`architect`](../architect/SKILL.md). Candidates see the task and their framing, never the rubric.
3. **Assign orthogonal design axes on the inherited session model.** Spawn 2–3 candidates (`cand-1`, `cand-2`, `cand-3`) on the inherited session model (omit `model` on `swarm{action: "add"}` unless the user explicitly asks for specific models). Differentiate candidates along orthogonal structural axes or distinct design framings (for example: narrow state machine vs minimal incremental refactor vs event-driven boundary, or distinct ownership models) so parallel exploration actually covers the design space. Repeat an identical framing only when the work is generation-bound rather than design-sensitive.
4. **Isolate workspaces.** Give every candidate its own `workspace: "share"` worktree (or an isolated per-run directory allocated via `mktemp -d "${TMPDIR:-/tmp}/pstack-XXXXXX"` for non-repo artifacts), per [`../principle-separate-before-serializing-shared-state/SKILL.md`](../principle-separate-before-serializing-shared-state/SKILL.md) and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).

## Phase B: Fan out

Add all N candidates in one turn via `swarm{action: "add", name: "cand-<n>", workspace: "share", brief: ...}`. Give each candidate `TARGET_CWD`, the task, shared grounding paths, its orthogonal design axis, 3–4 relevant principles from [`poteto-mode`](../poteto-mode/SKILL.md), and instructions to commit its artifact locally in its `share` worktree alongside a short rationale naming the alternatives it considered and rejected, posting `@coordinator [done] <sha> <cwd>` (spilling reports `> 4` KB to `<appDataDir>/brain/<conversation-id>/scratch/`).

Do not expose sibling candidate identities or board traffic. If a candidate drops out or produces no output, proceed with N-1 and note the dropout.

## Phase C: Blind judge

After Phase B completes, leave candidates in `waiting` (do **not** `kill` them yet; Phase E may `fork` the winner or `cherry-pick` grafts).

1. **Run deterministic checks first.** Execute automated builds, tests, linters, and behavioral probes across every candidate worktree. If deterministic checks decide the outcome cleanly, skip subjective judging and record why.
2. **Stage anonymized packets.** Export each surviving candidate's diff or artifact stripped of candidate names, branch names, SHAs, and framing cues under neutral labels (`A`, `B`, `C`).
3. **Spawn one fresh blind `judge`.** Add a read-only `judge` (`workspace: "inherit"`, fresh conversation — never `fork` from the coordinator or any candidate — on the inherited session model unless the user explicitly requests another model). Explicitly instruct `judge` **not** to call `read_board{since: 0}` so candidate briefs and rationales stay hidden.
4. **Control for judging bias.** Have `judge` weigh deterministic check outputs first, then score each anonymized label criterion by criterion on the rubric. For pairwise comparisons, run swapped A/B order across two passes and count order flips as ties; explicitly check for verbosity bias (confirming higher scores are not simply longer outputs); and recommend a base label.

## Phase D: Pick a base

Read every candidate end to end yourself before picking. Score each against the rubric criterion by criterion, not on holistic feel, and compare with `judge`'s verdict when Phase C ran. Agreement on the base confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous — read both rationales and inspect the code before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API per [`../principle-laziness-protocol/SKILL.md`](../principle-laziness-protocol/SKILL.md).

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base — usually one or two ideas per candidate, not most of it.

- If the candidates converge on one shape, that is strong agreement: note it and ship the consensus shape without forced grafts.
- If they wildly diverge, Phase A was under-specified: reframe and re-run rather than averaging the divergence.
- To synthesize, branch warmly from the winning candidate with `swarm{action: "add", name: "synthesizer", workspace: "share", fork: "<winning-candidate>", brief: ...}` (or fetch the winner's `<sha>` onto a fresh detached `share` worktree). Fetch and `git cherry-pick` clean self-contained commits from losing candidate worktrees where they apply cleanly, and fold remaining grafts by hand per [`../principle-redesign-from-first-principles/SKILL.md`](../principle-redesign-from-first-principles/SKILL.md) so the result stays coherent under one mental model. Never paste mechanically.

## Phase F: Verify

Gate the synthesized artifact through an independent `verifier` (`workspace: "inherit"`, or cold `workspace: "share"` if checkout or scratch isolation is required) per [`../principle-prove-it-works/SKILL.md`](../principle-prove-it-works/SKILL.md) and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). Run repo `.agents/skills/verify-*/SKILL.md` suites first when present, plus unit/integration checks and direct behavioral runs.

If verification exposes a flaw the arena missed, either Phase A missed a requirement (reframe and re-run) or a losing candidate caught it and Phase E missed the graft (return to Phase E). Never paper over it.

After independent `verifier` `PASS` and coordinator diff audit against the active principles in [`poteto-mode`](../poteto-mode/SKILL.md) and structural red flags in [`architect`](../architect/SKILL.md), land the verified commit onto `TARGET_CWD` (`git -C <TARGET_CWD> fetch <synth_cwd> <sha> && git -C <TARGET_CWD> merge --no-edit FETCH_HEAD` or `cherry-pick`), confirm `git -C <TARGET_CWD> log -1`, and retire (`kill`) all candidates, `judge`, `synthesizer`, and `verifier`.

## Outputs

One verified synthesized artifact, with a concise synthesis note naming: the base and why, the orthogonal axes explored, deterministic checks and blind `judge` verdict (including any swap ties, verbosity checks, or why Phase C was skipped), each graft with its source candidate, what was rejected and why, any convergence or dropouts, and the independent verification result.
