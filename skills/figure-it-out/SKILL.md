---
name: figure-it-out
description: >-
  Design an auditable playbook when no narrower one fits: a large migration, an
  ambitious multi-part change, or work a human reviews after stepping away.
  Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use for
  /pstack:figure-it-out, /figure-it-out, or "figure it out".
---

# Figure it out

When the task matches no playbook, design one. The deliverable before any code is the workflow itself: a sequence of phases that scales rigor to the task, runs the scientific method, and leaves a decision trail a human can audit after stepping away.

## Runtime modes (`swarm`, `/boost`, `/teamwork`, inline)

- **Swarm-native default:** Coordinate parallel phases, probes, and independent verification through Antigravity's built-in `swarm` per [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). Every worker kickoff opens with `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.`, and the coordinator stays the sole writer of the decision trail.
- **Embedded & non-swarm contexts (`/boost`, `/teamwork`, IDE extension, active worker turn, or single-session run):** Execute the phases below inline without spawning a nested `swarm`. When a multi-day milestone campaign is better driven as `/teamwork` milestone succession, hand off the locked `.agents/skills/verify-*` oracle, active `decisions.tsv` path, and scope via [`../poteto-mode/references/orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md).

## Start

Open `update_steps` whose first item is to read the Principles section of [`poteto-mode`](../poteto-mode/SKILL.md) (summarized in [`rules/AGENTS.md`](../../rules/AGENTS.md)). Then add the phases below as steps.

## Phase A: Frame

Ground first, then commit. Do not start the run until you can state:

- The definition of done as a falsifiable predicate ([`principle-prove-it-works`](../principle-prove-it-works/SKILL.md)).
- Scope, quantified: rough units and effort, plus the blockers grounding surfaced.
- The rigor level, biased high. One-way doors and high blast radius get more. Reversible low-stakes steps get less. Rigor is gates and artifacts, not "try harder".

Write the framing and phase plan to `<appDataDir>/brain/<conversation-id>/task.md` when running a long program, and present the framing and tradeoffs before committing to a multi-hour run. Reversible work proceeds ([`principle-never-block-on-the-human`](../principle-never-block-on-the-human/SKILL.md)), while a multi-hour run with one-way doors earns one checkpoint unless autonomous execution was already granted.

## Phase B: Design the workflow

Decompose into atomic, independently-landable units. Sequence riskiest-unknown-first. Scaffold and verification come before features ([`principle-foundational-thinking`](../principle-foundational-thinking/SKILL.md)).

- Build the verification harness before the work (or create/refresh `.agents/skills/verify-*` via [`create-verification-skill`](../create-verification-skill/SKILL.md) or [`create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md)), with the baseline captured from the pre-change state, so the check reads as "old value vs new value".
- For one-way-door design decisions, run [`architect`](../architect/SKILL.md) (which routes competing shapes through [`arena`](../arena/SKILL.md)). Skip it for mechanical work whose shape is already concrete. A second arena over a settled design is over-engineering ([`principle-laziness-protocol`](../principle-laziness-protocol/SKILL.md)).
- Decide what fans out. Parallelize only across seams, and give each authoring `swarm` worker its own `workspace: "share"` worktree with disjoint owned files ([`principle-separate-before-serializing-shared-state`](../principle-separate-before-serializing-shared-state/SKILL.md) and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md)). Do not over-fan. Omit `model` so workers inherit the active session model unless the user explicitly requests another model.
- Write the designed phase list down. That list is what the human reviews.

Then execute the design. Add its steps to `update_steps` as concrete items between the Phase C and Phase D entries. Run each under the Phase C loop discipline, and weave the Phase D log through them, a row as each step lands, rather than saving the whole trail for the end.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advanced, revert it if it did not. Apply [`principle-sequence-verifiable-units`](../principle-sequence-verifiable-units/SKILL.md), verifying each unit before starting the next instead of batching checks at the end.

- Verify by inspecting the artifact, never an author self-report. When something passes too easily, suspect the observation method before the system.
- Pair delegated work with an independent `verifier` or blind judge. If a worker games the gate, reset and harden the contract. If the gate itself is wrong, fix the gate in its own change rather than routing around it.
- A verdict is `VERIFIED`, `NOT VERIFIED`, or `INCONCLUSIVE`. Inconclusive is not a pass. Do not hide a negative.

## Phase D: Keep the audit trail

Log the run via [`show-me-your-work`](../show-me-your-work/SKILL.md). Keep one writer (the coordinator in `swarm`, or the lead session inline). `figure-it-out` work is usually ambitious enough to commit the trail so the reviewer can read it alongside the PR. The trail plus the diff is what lets the human come back and trust the work.

## Phase E: Verify and hand back

Check the whole against the Phase A predicate on the real product, not just the harness. Encode any recurring correction as a gate, a lint rule, a check, or a script ([`principle-encode-lessons-in-structure`](../principle-encode-lessons-in-structure/SKILL.md)). Land verified commits cleanly onto `TARGET_CWD` before retiring `share` workers.

**Reply:** the playbook you designed, the rigor level and why, the decision-trail path, what is verified against the predicate, and what is still open.
