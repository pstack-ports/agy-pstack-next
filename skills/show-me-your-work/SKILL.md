---
name: show-me-your-work
description: >-
  Keep a reviewable, append-only TSV decision trail for long-running,
  multi-phase, or unattended work (what, why, evidence, result), audited
  against Antigravity transcripts and swarm board logs. Use for
  /pstack:show-me-your-work, /show-me-your-work, autonomous or multi-phase
  runs, or work a human reviews after stepping away.
---

# Show me your work

Keep one canonical, append-only TSV decision log so a reviewer can verify what happened, why, and what proved it at a glance.

## Runtime Modes (`swarm`, `/boost`, `/teamwork`, Inline)

- **Swarm-centric default (`swarm` / `/poteto-mode`):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). The **coordinator** is the sole owner and writer of the canonical TSV log so concurrent `workspace: "share"` worktrees never produce conflicting copies. Instruct workers in their briefs to include `why` and concrete evidence pointers (`<sha>`, `file:line`, command or artifact path) in their `#seq` `[done]` board posts — never to edit the canonical TSV from inside `share` worktrees — and log phase checkpoints, forks, reverts, and `verifier` verdicts as they land. Pass the resolved `<plugin-dir>/skills/show-me-your-work/SKILL.md` path to the independent `trail-auditor` at handoff.
- **Embedded & non-swarm contexts (`/boost`, `/teamwork`, IDE extension, active worker, or single-session run):** Execute inline without spawning a nested `swarm` per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). The lead session owns and appends to the canonical TSV log; in `/teamwork` milestone campaigns, pass the canonical TSV path in the handoff brief per [`../poteto-mode/references/orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md) so each milestone conversation opens with a `start` row and audits the trail inside `/boost`'s challenge/audit pass or `/teamwork`'s `Auditor` / `Success Auditor` pass.

## The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.

Copy [`references/decision-log-template.tsv`](references/decision-log-template.tsv) (or let `<skill-dir>/scripts/log.sh` create the header on first write). Columns:

- **ts.** UTC ISO8601 timestamp.
- **phase.** The phase or workstream.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle drove it, say it plainly, not as a jargon tag.
- **evidence.** A pointer that proves it: `#seq`, commit SHA, PR number, `file:line`, or an artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: `tests green`, `PASS`, `reverted`, `pixel-diff 0`, `INCONCLUSIVE`, `open`.

An example, plain-spoken so a reviewer reads it at a glance:

```tsv
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	#14, commit 7c21e0a, pixel-diff 0	PASS, looks identical
2026-05-24T12:30:00Z	widget	threw out a worker's diff because its screenshots were blank	checked the real artifacts instead of trusting its summary	#19, worktree discarded	reverted, tightened brief for next wave
```

## Logging a row

Write each entry the way you would tell a teammate what you did: plain active-voice words and concrete actions, applying **Zero-slop comment & prose hygiene** in [`../../rules/AGENTS.md`](../../rules/AGENTS.md).

Use `<skill-dir>/scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>` (resolved to `<plugin-dir>/skills/show-me-your-work/scripts/log.sh` on macOS, Linux, or Git Bash). It stamps UTC `ts`, appends the header on first use with `>>`, strips stray tabs/newlines/CR, and prefixes any cell starting with `=`, `+`, `-`, or `@` with a single quote against spreadsheet formula injection. On native Windows without bash, append with `printf` or Node applying the exact same single-line sanitization and leading-character formula escaping.

Log decision points and checkpoints, not every tool call: a fork chosen, a unit landed with its `verifier` verdict, a pivot or revert with its trigger, a blocker surfaced, a gate fixed, or one row per loop iteration. Skip the trivial and self-evident.

**Multi-run `start` contract.** One run is one Antigravity conversation ID (`Conversation ID` in `<user_information>`), including later turns. A new conversation, pickup, replacement lead, or `/teamwork` milestone succession starts a new run. When adding to a log that already has rows — or returning after another run wrote a `start` row — read the tail first and write a `phase = start` row naming the prior `ts` range this run did not write, with this run's conversation ID in `evidence`. Use `phase = start` for nothing else.

## Where it lives

- **Local default (uncommitted):** `<appDataDir>/brain/<conversation-id>/scratch/decisions.tsv` so `TARGET_CWD` stays clean across `share` worktrees and retries, or `$TARGET_CWD/decisions.tsv` / `.audit/<task-slug>.tsv` (untracked/gitignored) when multiple `/teamwork` or pickup conversations share the same worktree trail.
- **Committed:** Commit `$TARGET_CWD/decisions.tsv` or `.audit/<task-slug>.tsv` only when the work is ambitious enough that a reviewer needs the trail alongside the PR.

## Rules

- **Append-only.** A wrong call gets a new row that supersedes it. Never edit or delete history.
- **Single writer.** One owner writes the canonical TSV per run (the coordinator in `swarm`; the lead session in `/boost`, `/teamwork`, or inline runs).
- **Structural evidence.** Prefer evidence produced by committed scripts, tests, or `.agents/skills/verify-*` gates over one-offs per **Encode lessons in structure** in [`../../rules/AGENTS.md`](../../rules/AGENTS.md).

## Audit the log against Antigravity records

At the end of the run, before handing back, verify the log against primary runtime records scoped strictly to this conversation tree (never glob across unrelated `<appDataDir>/brain/*/` conversations):

- **Conversation transcript:** `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (consulting `transcript_full.jsonl` only for lines where `truncated_fields` is present).
- **Swarm board & workers (in `swarm`):** `<appDataDir>/brain/<conversation-id>/.system_generated/swarm/board.jsonl`, plus worker transcripts referenced by `.system_generated/swarm/members.json` when verifying worker claims.
- **Child runs (in `/boost` or `/teamwork`):** Only child conversation IDs recorded inside this run's own `transcript.jsonl`.

Walk every stretch written by this run (from one of this run's `start` rows — or row 1 if this run created the log — to the next run's `start` row):

- Check that every row maps to a real decision or executed action.
- Check that each row's evidence resolves and proves what the row claims.
- Append any fork, pivot, revert, or abandoned approach that shaped the work and was missed.

Correct the log, not the story. Never edit or delete an existing row, even an invented one: append a superseding row stating what actually happened with a resolving pointer. Leave other runs' stretches intact unless this run's own evidence disproves a row, in which case supersede it cleanly.

## Independent review of the trail

Author or coordinator self-review is not a substitute for a fresh pair of eyes:

- **In `swarm`:** Spawn one fresh read-only `trail-auditor` (`workspace: "inherit"`, fresh conversation — do **not** `fork` from the coordinator or any author) inheriting the session model per [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md). Pass the canonical TSV path, `board.jsonl`, `transcript.jsonl`, and `members.json` (plus `<plugin-dir>/skills/show-me-your-work/SKILL.md`), wait for its findings, and retire it before replying.
- **In `/boost` or `/teamwork`:** Hand the canonical TSV path and `transcript.jsonl` to `/boost`'s challenge/audit pass or `/teamwork`'s `Auditor` / `Success Auditor` without spawning a nested `swarm`. In a single-agent run, perform a cold pass over the transcript and TSV and label it honestly as `self-audit`.
- **Optional second model:** Only route the review to a different model when the user explicitly asks.

Review strictly for four things (a focused scan, not a redo of the work):

- Decisions logged with weak or absent evidence.
- Verification steps skipped or claimed without proof in the transcript or board.
- Choices that look risky in hindsight (premature, scope-creeping, masking a symptom).
- Gaps a human reviewer would miss on a casual skim.

End every handoff reply for a run that produced a trail with an **`Attention`** section. Lead with the reviewer line on its own line (`reviewed by <role> (<model>)` — for example, `reviewed by trail-auditor (session model)` or `reviewed by Auditor (session model)`), then list each flag pointing to specific TSV rows/timestamps or `#seq` / transcript moments. `No flags` is a valid result; omitting the reviewer line is not.

## Reviewing and composing

Read top to bottom, follow the evidence pointers, and spot-check. GitHub renders a committed TSV as a table; `column -s$'\t' -t decisions.tsv` renders it in a terminal.

Other skills (such as [`/poteto-mode`](../poteto-mode/SKILL.md) `program` runs and [`orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md) handoffs) route their decision trail here rather than inventing ad-hoc log formats. Reference this skill by name and let it own the format without restating the columns.
