# Upstream Sync Contract (`cursor/plugins/pstack` -> `pstack` in `pstack-ports/agy-pstack-next`)

This file is the live refinement contract, translation specification, and cold-sync operational runbook between upstream [`cursor/plugins/pstack`](https://github.com/cursor/plugins/tree/aa9d1dfec8/pstack) (`0.15.51`) and the `pstack` plugin (repo `pstack-ports/agy-pstack-next`). Every upstream file and every downstream file must be accounted for in both the Markdown tables below and the machine-readable manifest at the bottom of this file, enforced by [`scripts/check-conformance.mjs`](scripts/check-conformance.mjs).

---

## 1. Upstream Sync State & Sync Audit Log

| Field | Value |
|---|---|
| Upstream repository | `cursor/plugins` (`pstack/`) |
| Base audited commit | `2f87c854fe` (`0.15.43`) |
| Current synced commit | `aa9d1dfec8` (`0.15.51`, `HEAD` at `ecaecf2a4b` has no later `pstack/` commits) |
| Downstream version | `5.0.0` (`plugin.json`, plugin `pstack`, repo `pstack-ports/agy-pstack-next`) |

### Baseline Audit (`2f87c854fe..HEAD`, Before Remediation)

- **Unmapped surface area:** `PORTING.md` did not exist (`100%` unmapped formally): `551` files / `68` logical units at `2f87c854fe`; `643` files / `70` top-level logical units (mapped across `82` unit rules in Section 2.1) at `ecaecf2a4b`; `431` local tracked files (`13` direct unit paths, `57` unmapped upstream units).
- **Untracked upstream delta (`2f87c854fe..aa9d1dfec8`, 8 commits):**
  - `e58dd04360` (`0.15.44`) & `dd24b67072` (`0.15.45`): Gemini 4 Neon panel routing -> **dropped by design**.
  - `0b46ec399d` (`0.15.46`): `/statechart` native Windows execution & `\r\n` TLC parsing -> synced (`3.5.0`).
  - `2dd5c0ccc5` (`0.15.47`) & `9e278fe4d4` (`0.15.48`): `/reframe` skill + candidate-problem disambiguation -> ported (`3.5.0`).
  - `4d5593ed7f` (`0.15.49`) & `eb55343ae3` (`0.15.50`): `/statechart` Lean 4 proof compilation & prose tightening -> synced (`3.5.0`).
  - `aa9d1dfec8` (`0.15.51`): `/no-prose` skill, `eval.md` experimental controls, `/reframe` recipe -> replayed clean-room cold (`ebb6243`, `3.6.0`).
- **Baseline leaks & CI gaps found & fixed:**
  1. `.cursor/skills/verify-*/` in `skills/maintain-verification-skill/SKILL.md:31` and `.cursor/skills/` in `skills/maintain-formal-verification-skill/SKILL.md:36`.
  2. Stale TLA+-only wording in `skills/pstack/SKILL.md`, `skills/create-formal-verification-skill/SKILL.md`, and `README.md`.
  3. `.github/workflows/ci.yml` replaced inline regexes with [`scripts/check-conformance.mjs`](scripts/check-conformance.mjs) + fault-injection suite [`scripts/check-conformance.test.mjs`](scripts/check-conformance.test.mjs).

### Sync Audit Log

- **`2f87c854fe..eb55343ae3` (`0.15.43 -> 0.15.50`, downstream `3.5.0`):** Synced `0b46ec399d`, `2dd5c0ccc5`, `9e278fe4d4`, `4d5593ed7f`, `eb55343ae3`; dropped `e58dd04360`, `dd24b67072` (autonomous Gemini 4 Neon panel model overrides).
- **`eb55343ae3..aa9d1dfec8` (`0.15.50 -> 0.15.51`, downstream `3.6.0`, clean-room cold replay `ebb6243`):** Ported `skills/no-prose/SKILL.md` (`dual` tier), folded `eval.md` deterministic-first / swapped-order / verbosity controls into `skills/crucible/SKILL.md` + `skills/no-prose/SKILL.md`, and recorded `dropped`/`superseded` delta on `.cursor-plugin/plugin.json`, `docs/guide/09-make-it-yours.md`, `skills/poteto-help/SKILL.md`, and `skills/poteto-help/references/recipes.md`. Six cold-replay friction points surfaced in `PORTING.md` were resolved in the integration commit.
- **`3.6.0 -> 4.0.0` (plugin & coordinator skill rename):** Shortened plugin `name`/`displayName` in `plugin.json` from `agy-pstack-next` to `pstack` (keeping repo `pstack-ports/agy-pstack-next`), renamed `skills/pstack/` -> `skills/poteto-mode/` (`/pstack:poteto-mode`, `/poteto-mode`) promoting `skills/poteto-mode/SKILL.md` from `folded` to `adapted`, updated skill slash names (`/pstack:<skill>`) and `@pstack/statechart`.
- **`4.0.0 -> 5.0.0` (full upstream skill & playbook alignment, AGY-native + swarm-centric + `/boost`/`/teamwork` compatible):** Restored upstream `poteto-mode` with `worker.md` and all 22 `playbooks/*.md`, restored `/figure-it-out`, `/sharpen`, `/show-me-your-work` (with verbatim `decision-log-template.tsv` & `scripts/log.sh`), converted `agents/comment-sicko.md` into `skills/comment-sicko/SKILL.md` (keeping `agents/poteto-agent.md` removed/`superseded`), replaced consolidated `skills/crucible/` and `skills/understand/` with upstream `/architect`, `/arena`, `/how`, `/why`, `/teach`, split `/blast-radius` back out from `/interrogate`, restored all 24 `principle-*` leaf skills (`principle` tier), dropped always-loaded `rules/AGENTS.md` (zero always-on plugin rules), preserved upstream `disable-model-invocation: true` across all 56 skills (zero ambient `<skills>` bloat), added a root `hooks.json` + `scripts/poteto-mode-hook.mjs` `PreInvocation` compaction-persistence hook (`0 B` overhead when `/poteto-mode` is inactive, re-attaches `poteto-mode/SKILL.md` once per `CHECKPOINT` compaction), folded `orchestrator-interop.md` into `swarm-contract.md`, restored the 6 method/hygiene skills (`/benchmark-checklist`, `/correct`, `/no-comments`, `/tdd`, `/technical-writing`, `/unslop`), and restored `/poteto-help` (+ `references/`), `/ketchup`, `/ketchup-video`, AGY-native `/recall` (`conversations` + `transcript.jsonl`), and `/reflect` (explicit alias to Antigravity's built-in `/learn`).

---

## 2. Refinement Mapping (`R: cursor/plugins/pstack <-> pstack`)

Dispositions:
- `verbatim`: Byte-for-byte identical to upstream (`scripts/check-conformance.mjs --upstream` enforces exact parity).
- `adapted`: Synced functionally with explicit Antigravity / native-`swarm` / `/boost` + `/teamwork` translation invariants applied.
- `folded`: Distilled into an existing downstream skill.
- `superseded`: Replaced by an Antigravity built-in capability (`native_swarm`, root `plugin.json`).
- `dropped`: Intentionally omitted because it relies on Cursor-only infrastructure, model-config overrides, or sits outside `pstack`'s Antigravity kit.

### 2.1 Upstream Units

| Upstream Unit | Disposition | Downstream Target | Preserved Invariants / Rationale |
|---|---|---|---|
| `.cursor-plugin/plugin.json` | `superseded` | `plugin.json` | Cursor marketplace manifest replaced by root Antigravity `plugin.json` (`agy` ignores `.cursor-plugin/`). |
| `.gitignore` | `verbatim` | `.gitignore` | Identical ignore rules (`node_modules/`, `.DS_Store`, `*.log`). |
| `LICENSE` | `verbatim` | `LICENSE` | Identical MIT license text. |
| `README.md` | `adapted` | `README.md` | Documents AGY Layer 1 + native `swarm` Layer 2 architecture, full 56-skill inventory, strict validation, and upstream SHA pin. |
| `assets/` | `verbatim` | `assets/` | Shared plugin `logo.png`. |
| `plugin.json` | `adapted` | `plugin.json` | Removes `$schema`, uses `pstack` plugin metadata (repo `pstack-ports/agy-pstack-next`), valid `logo`, and max 3 `suggestedPrompts`. |
| `agents/comment-sicko.md` | `adapted` | `skills/comment-sicko/SKILL.md` | `dual` tier: converted from Cursor agent into standalone AGY skill preserving the exact 5 keep-exceptions, `MUST KILL` reshape flags, and comment-only scope (swarm worker or inline without nested `swarm`). |
| `agents/poteto-agent.md` | `superseded` | `skills/poteto-mode/SKILL.md` | Removed as custom agent; replaced by Antigravity built-in `swarm` workers + `skills/poteto-mode/worker.md` + `skills/poteto-mode/references/swarm-contract.md`. |
| `automations/` | `dropped` | — | Cursor cloud automation templates (`benny`) have no 1:1 Antigravity plugin primitive. |
| `docs/guide/` | `dropped` | — | Multi-page guide omitted to keep plugin footprint lean; user docs live in `README.md`, `skills/poteto-help/`, and `SKILL.md` files. |
| `docs/harness/` | `dropped` | — | Claude Code harness adapter omitted; `pstack` targets Antigravity natively. |
| `skills/architect/SKILL.md` | `adapted` | `skills/architect/SKILL.md` | `dual` tier: types, signatures, and two-shape sketching before code, escalating contested designs to `/arena`; runs via `swarm` or inline in `/boost`/`/teamwork`. |
| `skills/arena/SKILL.md` | `adapted` | `skills/arena/SKILL.md` | `swarm` tier: N parallel candidates in `share` worktrees across orthogonal axes on session model, blind diff-only `judge` (swapped A/B + verbosity check), warm-fork graft, and independent `verifier`. |
| `skills/automate-me/SKILL.md` | `dropped` | — | Personal mode-skill generator outside the AGY engineering kit. |
| `skills/benchmark-checklist/SKILL.md` | `adapted` | `skills/benchmark-checklist/SKILL.md` | `dual` tier: full 7-question perf vetting checklist, compatible with `swarm` workers and inline `/boost`/`/teamwork` runs. |
| `skills/blast-radius/SKILL.md` | `adapted` | `skills/blast-radius/SKILL.md` | `dual` tier: 5-rung safety proof ladder beyond grep, escalating wide diffs to `/arena` in `swarm` or running inline in `/boost`/`/teamwork`. |
| `skills/bro/SKILL.md` | `adapted` | `skills/bro/SKILL.md` | `inline` tier: zero-side-effect jargon-free restatement, preserves `disable-model-invocation: true`. |
| `skills/correct/SKILL.md` | `adapted` | `skills/correct/SKILL.md` | `dual` tier: recurring mistake-class elimination (`architecture -> types/lints -> tests -> docs`), running via `swarm` or inline in `/boost`/`/teamwork`. |
| `skills/create-formal-verification-skill/SKILL.md` | `adapted` | `skills/create-formal-verification-skill/SKILL.md` | `swarm` tier: generates runtime-agnostic `.agents/skills/verify-<area>-formal/` via 3 `swarm` roles + `mktemp -d` + `/statechart` TLA+/Lean 4 reference. |
| `skills/create-verification-skill/SKILL.md` | `adapted` | `skills/create-verification-skill/SKILL.md` | `swarm` tier: generates `.agents/skills/verify-<app>/` via 3 `swarm` roles, `mktemp -d`, `--port 0`, PID-scoped teardown. |
| `skills/create-verification-skill/references/feature-map-example/` | `adapted` | `skills/create-verification-skill/references/feature-map-example/` | Example feature map updated for `mktemp -d`, `$RUN_DIR`, `--port 0`, and PID-scoped doctor checks. |
| `skills/figure-it-out/SKILL.md` | `adapted` | `skills/figure-it-out/SKILL.md` | `swarm` tier: custom multi-phase workflow design, falsifiable predicate, scientific hypothesis loop, and `/show-me-your-work` trail over built-in `swarm` (with `/boost` & `/teamwork` handoffs). |
| `skills/how/SKILL.md` | `adapted` | `skills/how/SKILL.md` | `dual` tier: read-only architectural and runtime walkthrough via `inherit` scout in `swarm` or inline in `/boost`/`/teamwork`. |
| `skills/in-your-own-words/SKILL.md` | `dropped` | — | Minimal 1-line playback prompt omitted from slash-skill surface. |
| `skills/interrogate/SKILL.md` | `adapted` | `skills/interrogate/SKILL.md` | `swarm` tier: orthogonal adversarial exploit hunting in disposable `share` worktrees on session model where only executed reproductions survive. |
| `skills/ketchup/SKILL.md` | `adapted` | `skills/ketchup/SKILL.md` | `dual` tier: read-only plain-English catch-up since last user message + waiting calls and visuals (Mermaid/HTML/`image-generator`), checking live `swarm` board & PR state. |
| `skills/ketchup-video/SKILL.md` | `adapted` | `skills/ketchup-video/SKILL.md` | `dual` tier: subtitled slide-video catch-up rendered in isolated `mktemp -d` outside the repo, with waiting calls under the video. |
| `skills/maintain-formal-verification-skill/SKILL.md` | `adapted` | `skills/maintain-formal-verification-skill/SKILL.md` | `swarm` tier: checks `.agents/skills/` only, isolates solver output to `mktemp -d`, gates edits via cold `verifier`. |
| `skills/maintain-verification-skill/SKILL.md` | `adapted` | `skills/maintain-verification-skill/SKILL.md` | `swarm` tier: checks `.agents/skills/verify-*/`, parallel `inherit` source scouts + single `share` `live-driver` + `verifier` gate. |
| `skills/make-bot-ui/SKILL.md` | `dropped` | — | Grok Bot webhook UI builder outside `agy` core workflows. |
| `skills/no-comments/SKILL.md` | `adapted` | `skills/no-comments/SKILL.md` | `dual` tier: runs `/comment-sicko` via `share` swarm worker (or inline in `/boost`/`/teamwork`), audits findings, fixes root causes, and offers constraint encodings. |
| `skills/no-prose/SKILL.md` | `adapted` | `skills/no-prose/SKILL.md` | `dual` tier: audits agent-facing markdown inline or via `swarm` `share` replicates, preserves `disable-model-invocation: true`, and aligns with `playbooks/eval.md` controls. |
| `skills/poteto-help/SKILL.md` | `adapted` | `skills/poteto-help/SKILL.md` | `inline` tier: zero-side-effect AGY routing guide covering all 56 active skills, 22 playbooks, 24 principles, and `/swarm`/`/boost`/`/teamwork`/`/learn`. |
| `skills/poteto-help/references/` | `adapted` | `skills/poteto-help/references/` | `prompting.md` and `recipes.md` adapted for AGY built-ins (`/goal`, `schedule`, `/swarm`, `/boost`, `/teamwork`, `/learn`, `.agents/skills/verify-*`). |
| `skills/poteto-mode/SKILL.md` | `adapted` | `skills/poteto-mode/SKILL.md` | `swarm` tier: full upstream coordinator, triggers, principles index, autonomy, and 22-playbook router adapted onto built-in `swarm` + `worker.md` + `swarm-contract.md`. |
| `skills/poteto-mode/worker.md` | `adapted` | `skills/poteto-mode/worker.md` | Operator-first worker kickoff rules adapted for built-in `swarm` workers and `TARGET_CWD` PR discipline. |
| `skills/poteto-mode/playbooks/eval.md` | `adapted` | `skills/poteto-mode/playbooks/eval.md` | Full blinded experiment playbook adapted to `swarm` `share` worktrees, `transcript.jsonl`, and single-model blind `judge` (swapped A/B + verbosity checks). |
| `skills/poteto-mode/playbooks/` | `adapted` | `skills/poteto-mode/playbooks/` | All remaining 21 playbooks adapted for built-in `swarm`, `/goal` & `schedule`, `gh`/`origin pr`, `.agents/skills/verify-*`, `transcript.jsonl`, and `/boost` + `/teamwork` inline compatibility. |
| `skills/poteto-mode/references/` | `dropped` | — | Cursor Bugbot triage (`bugbot-triage.md`) is Cursor-specific; general review-comment skepticism lives in `playbooks/babysit.md`. |
| `skills/poteto-mode/scripts/` | `dropped` | — | `bootstrap.ts`, `watch-pr`, and `worktree-audit.sh` omitted under zero-script coordinator architecture (`gh` + `git` directly). |
| `skills/principle-attack-the-premise/` | `adapted` | `skills/principle-attack-the-premise/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-boundary-discipline/` | `adapted` | `skills/principle-boundary-discipline/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-build-the-lever/` | `adapted` | `skills/principle-build-the-lever/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-encode-lessons-in-structure/` | `adapted` | `skills/principle-encode-lessons-in-structure/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-exhaust-the-design-space/` | `adapted` | `skills/principle-exhaust-the-design-space/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-experience-first/` | `adapted` | `skills/principle-experience-first/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-explain-the-number/` | `adapted` | `skills/principle-explain-the-number/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-fix-root-causes/` | `adapted` | `skills/principle-fix-root-causes/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-foundational-thinking/` | `adapted` | `skills/principle-foundational-thinking/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-guard-the-context-window/` | `adapted` | `skills/principle-guard-the-context-window/` | `principle` tier: standalone leaf skill adapted for swarm workers and indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-laziness-protocol/` | `adapted` | `skills/principle-laziness-protocol/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-make-operations-idempotent/` | `adapted` | `skills/principle-make-operations-idempotent/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-migrate-callers-then-delete-legacy-apis/` | `adapted` | `skills/principle-migrate-callers-then-delete-legacy-apis/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-minimize-reader-load/` | `adapted` | `skills/principle-minimize-reader-load/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-model-the-domain/` | `adapted` | `skills/principle-model-the-domain/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-never-block-on-the-human/` | `adapted` | `skills/principle-never-block-on-the-human/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-outcome-oriented-execution/` | `adapted` | `skills/principle-outcome-oriented-execution/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-prove-it-works/` | `adapted` | `skills/principle-prove-it-works/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-redesign-from-first-principles/` | `adapted` | `skills/principle-redesign-from-first-principles/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-separate-before-serializing-shared-state/` | `adapted` | `skills/principle-separate-before-serializing-shared-state/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-sequence-verifiable-units/` | `adapted` | `skills/principle-sequence-verifiable-units/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-subtract-before-you-add/` | `adapted` | `skills/principle-subtract-before-you-add/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-test-behavior-not-implementation/` | `adapted` | `skills/principle-test-behavior-not-implementation/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/principle-type-system-discipline/` | `adapted` | `skills/principle-type-system-discipline/` | `principle` tier: standalone leaf skill indexed by `skills/poteto-mode/SKILL.md`. |
| `skills/recall/SKILL.md` | `adapted` | `skills/recall/SKILL.md` | `dual` tier: AGY-native context reconstruction using built-in `conversations` API, `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`, `board.jsonl`, and git/gh/MCP shared record. |
| `skills/reflect/SKILL.md` | `adapted` | `skills/reflect/SKILL.md` | `dual` tier: explicit alias to Antigravity's built-in `/learn` workflow applying `pstack`'s 6-month durability filter, read-target-first check, and structural backlog triage. |
| `skills/reframe/SKILL.md` | `adapted` | `skills/reframe/SKILL.md` | `inline` tier: zero-side-effect expert-terminology & problem-disambiguation skill, preserves `disable-model-invocation: true`. |
| `skills/setup-pstack/SKILL.md` | `dropped` | — | Eliminated by native `swarm` single-model inheritance and zero-setup installation. |
| `skills/sharpen/SKILL.md` | `adapted` | `skills/sharpen/SKILL.md` | `inline` tier: zero-side-effect prompt-deepening rewrite skill, preserves `disable-model-invocation: true`. |
| `skills/show-me-your-work/SKILL.md` | `adapted` | `skills/show-me-your-work/SKILL.md` | `dual` tier: coordinator-owned append-only TSV trail audited against `transcript.jsonl` + `board.jsonl` + `members.json` via fresh `trail-auditor` (`swarm`) or inline + challenge/`Auditor` pass (`/boost`, `/teamwork`), preserves `disable-model-invocation: true`, drops `~/.cursor`, `agent-transcripts/`, and cross-vendor mandates. |
| `skills/show-me-your-work/references/decision-log-template.tsv` | `verbatim` | `skills/show-me-your-work/references/decision-log-template.tsv` | Exact 6-column TSV header template (`ts`, `phase`, `decision`, `why`, `evidence`, `result`). |
| `skills/show-me-your-work/scripts/log.sh` | `verbatim` | `skills/show-me-your-work/scripts/log.sh` | Exact executable bash appender stamping UTC `ts`, stripping tabs/newlines, and escaping spreadsheet formula prefixes (`=`, `+`, `-`, `@`). |
| `skills/statechart/SKILL.md` | `adapted` | `skills/statechart/SKILL.md` | `dual` tier: preserves full TLA+ & Lean 4 workflow and `disable-model-invocation: true`, adds `swarm` vs embedded `mktemp -d` routing. |
| `skills/statechart/references/render.md` | `verbatim` | `skills/statechart/references/render.md` | Exact Pele `1.9.0` light/dark CSS for TLA+ `stateDiagram-v2` and Lean 4 `flowchart TD` (tested by `render.test.ts` & `lean-render.test.ts`). |
| `skills/statechart/scripts/package.json` | `adapted` | `skills/statechart/scripts/package.json` | Only change vs upstream: `"name": "@pstack/statechart"` (instead of `@cursor-skill/statechart`). |
| `skills/statechart/scripts/` | `verbatim` | `skills/statechart/scripts/` | Exact TLA+ & Lean 4 compiler, `Extract.lean`, `janitor.ts`, `kill.ts`, corpus fixtures, and tests. |
| `skills/swarm/SKILL.md` | `superseded` | `skills/poteto-mode/references/swarm-contract.md` | Replaced by Antigravity built-in `<appDataDir>/builtin/skills/native_swarm/SKILL.md`. |
| `skills/tdd/SKILL.md` | `adapted` | `skills/tdd/SKILL.md` | `dual` tier: failing-regression-test-first workflow when a cheap local test path exists, compatible with `swarm`, `/boost`, and `/teamwork`. |
| `skills/teach/SKILL.md` | `adapted` | `skills/teach/SKILL.md` | `dual` tier: plain-spoken explanation composing `/how` and `/why` with progressive diagrams and `image-generator` visuals. |
| `skills/technical-writing/SKILL.md` | `adapted` | `skills/technical-writing/SKILL.md` | `dual` tier: layered Diátaxis, Google developer style, STE, and Global English writing standard referencing `/unslop`. |
| `skills/typescript-best-practices/SKILL.md` | `adapted` | `skills/typescript-best-practices/SKILL.md` | `dual` tier: drops Cursor `paths:`, preserves `disable-model-invocation: true`, links `principle-*` skills, adds `swarm` vs inline routing. |
| `skills/typescript-best-practices/references/patterns.md` | `adapted` | `skills/typescript-best-practices/references/patterns.md` | TypeScript pattern examples aligned with `principle-*` skills. |
| `skills/unslop/SKILL.md` | `adapted` | `skills/unslop/SKILL.md` | `dual` tier: stable-ID anti-slop prose catalog usable inline or across swarm/doc passes. |
| `skills/why/SKILL.md` | `adapted` | `skills/why/SKILL.md` | `dual` tier: record-first historical provenance citing commits, PRs, and primary sources while marking inferences and unknowns. |

### 2.2 Downstream-Only (`agy-native`) Units

| Local Unit | Purpose |
|---|---|
| `PORTING.md` | Live upstream-sync contract, refinement manifest, translation rules, and cold-sync runbook. |
| `hooks.json` | Root Antigravity `PreInvocation` hook re-attaching `poteto-mode/SKILL.md` strictly once after `/compact` or auto-compaction (`CHECKPOINT`) in active `/poteto-mode` sessions (`0 B` otherwise). |
| `skills/poteto-mode/references/swarm-contract.md` | Built-in `native_swarm` + `swarm_pane` integration, Layer 1 embedded mode, `TARGET_CWD` anchoring, `share` isolation, `worker.md` kickoff, landing gate, and `/swarm` + `/boost` + `/teamwork` interop. |
| `scripts/check-conformance.mjs` | Zero-dependency conformance checker validating manifest parity, upstream/local coverage, verbatim sync, and leak/drift bans. |
| `scripts/check-conformance.test.mjs` | Fault-injection test suite proving `100%` detection across injected Cursor, non-swarm, schema, link, and drift faults. |
| `scripts/poteto-mode-hook.mjs` | Zero-dependency, fail-open `PreInvocation` hook tracking active `/poteto-mode` sessions via incremental `transcript.jsonl` reads and re-injecting `poteto-mode/SKILL.md` on new `CHECKPOINT` steps. |
| `scripts/poteto-mode-hook.test.mjs` | Behavioral test suite verifying `/poteto-mode` activation, prose non-activation, compaction idempotency, mid-turn auto-compaction, `/poteto-mode off`, worker isolation, and fail-open CLI output. |
| `.github/workflows/ci.yml` | Strict `agy plugin validate`/`install`, conformance check, fault-injection & hook unit tests, and `statechart` compiler CI workflow. |

---

## 3. Translation Validation Contract (Invariants & Rewrite Rules)

Every adapted or new downstream file must satisfy all invariants checked by [`scripts/check-conformance.mjs`](scripts/check-conformance.mjs):

1. **Manifest (`plugin.json`):** Allowed top-level keys only (`name`, `displayName`, `version`, `description`, `author`, `homepage`, `repository`, `logo`, `suggestedPrompts`, `disabled`). No `$schema` or unknown keys; `name` is kebab-case; `version` is semver; `logo` resolves to a local image; `suggestedPrompts` has 1–3 strings.
2. **Skill Frontmatter (`skills/*/SKILL.md`):** Must contain YAML `name` matching directory name, non-empty `description` naming `/pstack:<skill>` and `/<skill>`, and `disable-model-invocation: true` matching upstream (unless explicitly opted out via `allowModelInvocation: true` in Section 6 to match an upstream skill without it). Must NOT use Cursor/unsupported keys (`paths`, `alwaysApply`, `globs`).
3. **Native-Swarm & Non-Swarm Purity:**
   - Multi-agent skills (`swarm` and `dual` tiers) MUST route through built-in `swarm` and link `swarm-contract.md`.
   - `swarm-contract.md` MUST preserve `<appDataDir>/builtin/skills/native_swarm/SKILL.md`, `Embedded & Non-Swarm Contexts`, `Cross-Orchestrator Interop`, and `swarm_pane` gating.
   - `skills/**/*.md` MUST NOT emit `invoke_subagent`, `run_workflow`, `subagent`, or `sub-agent` (except the explicit prohibition and factual clause inside `swarm-contract.md`).
   - Single-model policy MUST hold: no autonomous model slugs (`claude-opus-*`, `claude-fable-*`, `gemini-4-*`, `gpt-5*`, `inherit-parent`), no `action: "models"`, no `across model families`, `cross-family`, `another vendor`, `vendor other than`, `different model family`, or `cross-vendor`, and no redundant built-in mechanics instructions (`swarm_monitor`, `swarm_narrator`, `plan.json`, `open_board`).
4. **Skill Tier Contracts** (canonical tier assignment per skill lives in `manifest.skills` in Section 6):
   - `swarm` tier: links `swarm-contract.md` and executes via `swarm` workers.
   - `dual` tier: links `swarm-contract.md` for broad App/CLI multi-agent work AND specifies inline execution without spawning a nested `swarm` when invoked in `/boost`, `/teamwork`, an IDE extension, an active worker, or a single-file/single-model task.
   - `inline` tier: contains the exact sentence `Never spawn swarm workers, write files, or edit the repository.` and never calls `swarm{action:`.
   - `principle` tier: standalone engineering principle leaf skill never calling `swarm{action:`, portable across regular sessions, `/swarm` worker briefs, `/boost`, and `/teamwork`.
5. **Layout, Hooks & Links:** No legacy paths (`.antigravity-plugin`, `.cursor-plugin`, `.cursor`, `hooks`, `rules`, `roles`, `agents`, `automations`, `docs`, `skills/verify-gen`, `skills/pstack`, `skills/crucible`, `skills/understand`, `skills/poteto-mode/references/principles.md`, `skills/poteto-mode/references/orchestrator-interop.md`); root `hooks.json` must parse cleanly and reference existing local scripts (`HOOKS_JSON_SCHEMA`); `scripts/` inside `skills/` is permitted ONLY at `skills/statechart/scripts` and `skills/show-me-your-work/scripts`; executable bits preserved on `skills/statechart/scripts/statechart`, `skills/show-me-your-work/scripts/log.sh`, `scripts/check-conformance.mjs`, and `scripts/poteto-mode-hook.mjs`; zero broken relative Markdown links.

### Cursor -> AGY Substitution Table

| Upstream Cursor Construct | AGY / Native-Swarm Translation | Conformance Rule |
|---|---|---|
| `.cursor/skills/<x>/`, `.cursor/rules/**`, `~/.cursor/...`, `pstack-models.mdc` | `.agents/skills/<x>/`, `.agents/rules/**`, or omitted | `CURSOR_PATH_LEAK` |
| `CLAUDE.md`, `~/.claude/...` | Drop `~/.claude/` personal paths; keep `CLAUDE.md` only in user-repo audit lists alongside `AGENTS.md` | `CURSOR_PATH_LEAK` |
| `agent-transcripts/`, `~/.cursor/projects/*/` | `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` + built-in `conversations` skill | `CURSOR_PATH_LEAK` |
| `Task tool`, `Agent tool`, `generalPurpose`, `subagent_type`, `isolation: "worktree"`, `poteto-agent` | `swarm{action: "add", workspace: "share" \| "inherit"}` + `skills/poteto-mode/worker.md` | `CURSOR_TOOL_LEAK` / `UPSTREAM_SKILL_LEAK` |
| `AskQuestion` | `ask_question` | `CURSOR_TOOL_LEAK` |
| `SendMessage`, `TeamCreate` | `post_message{text: "@<name> ..."}`, `swarm{action: "add"}` | `CURSOR_TOOL_LEAK` |
| `disable-model-invocation: true` | Preserve matching upstream (supported natively by `agy`, keeps unused skills out of ambient `<skills>`) | `SKILL_FRONTMATTER` |
| `paths: [...]`, `alwaysApply`, `globs` | Remove from frontmatter | `UNSUPPORTED_FRONTMATTER` |
| `@cursor-skill/<name>` | `@pstack/<name>` | `CURSOR_PKG_LEAK` |
| `claude-opus-*`, `claude-fable-*`, `gemini-4-*`, `gpt-5*`, `inherit-parent` | Omit `model` (inherit session model unless user asks) | `MODEL_SLUG_LEAK` |
| `another vendor`, `vendor other than`, `cross-vendor`, `cross-family` | Blind single-model judge on anonymized labels / orthogonal axes | `SWARM_OVERRIDE_DRIFT` |
| `poteto-agent`, `/setup-pstack`, `/automate-me`, `/make-bot-ui`, `/in-your-own-words`, `bugbot-triage`, `cursor-team-kit` | Built-in `swarm`, `.agents/skills/verify-*`, `/no-comments`, `/comment-sicko`, `/unslop`, `gh` CLI | `UPSTREAM_SKILL_LEAK` |
| `invoke_subagent`, `run_workflow`, `subagent` in `skills/` | Built-in `swarm` workers (or inline for `inline`/`dual`/`principle` single-unit tasks) | `NON_SWARM_DELEGATION_LEAK` |
| `$$`, `/tmp/<static>`, `pkill`, `killall` | `mktemp -d "${TMPDIR:-/tmp}/<prefix>-XXXXXX"`, `--port 0`, recorded PIDs / `tmux -L` | `swarm-contract.md` |

---

## 4. Cold-Sync Operational Runbook (Zero-Ambiguity Procedure)

Follow Steps 0–4 sequentially whenever syncing `pstack` (`pstack-ports/agy-pstack-next`) to a newer upstream `cursor/plugins/pstack` commit `TARGET_SHA`.

### Step 0: Fetch Upstream Delta
1. Read `upstream.lastPstackCommit` (`BASE_SHA`) from the JSON manifest in Section 6.
2. Materialize or update a read-only sparse mirror of `cursor/plugins` (`pstack/`), and resolve `TARGET_SHA` (10-char short SHA of the latest commit touching `pstack/`) plus `HEAD_SHA` (10-char short SHA of `origin/main` for `upstream.headChecked`):
   ```bash
   SCRATCH_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pstack-sync-XXXXXX")"
   MIRROR="$SCRATCH_DIR/cursor-plugins"
   SNAPSHOT_DIR="$SCRATCH_DIR/upstream"
   BASE_SHA="$(node --input-type=module -e 'import { readFileSync } from "node:fs"; const m = readFileSync("PORTING.md", "utf8").match(/<!--\s*porting-manifest:start\s*-->\s*```json\s*([\s\S]*?)\s*```\s*<!--\s*porting-manifest:end\s*-->/); console.log(JSON.parse(m[1]).upstream.lastPstackCommit);')"
   if [ -d "$MIRROR/.git" ]; then
     git -C "$MIRROR" fetch origin main && git -C "$MIRROR" checkout --detach FETCH_HEAD
   else
     git clone --filter=blob:none --sparse https://github.com/cursor/plugins.git "$MIRROR"
     git -C "$MIRROR" sparse-checkout set pstack
   fi
   TARGET_SHA="$(git -C "$MIRROR" log -1 --abbrev=10 --format=%h -- pstack)"
   HEAD_SHA="$(git -C "$MIRROR" rev-parse --short=10 HEAD)"
   git -C "$MIRROR" log --oneline "${BASE_SHA}..${TARGET_SHA}" -- pstack/
   git -C "$MIRROR" diff --name-status "${BASE_SHA}..${TARGET_SHA}" -- pstack/
   ```
3. Materialize a clean snapshot of `TARGET_SHA`:
   ```bash
   mkdir -p "$SNAPSHOT_DIR"
   git -C "$MIRROR" archive "$TARGET_SHA" pstack | tar -x -C "$SNAPSHOT_DIR"
   ```

### Step 1: Artifact Triage Decision Tree

Classify every changed or added upstream file under `pstack/` in order:

1. **Matches an existing `upstreamUnits` prefix?**
   - `dropped` or `superseded` -> Record commit SHA and affected units in Section 1 **Sync Audit Log** only; do NOT copy or create downstream files unless a dropped unit is explicitly promoted by the user.
   - `verbatim` -> Queue exact file replacement (including upstream deletions) in Step 2A.
   - `adapted` -> Queue translated update in Step 2B (applying Section 3 Substitution Table + skill tier contract).
   - `folded` -> Route into the exact `target` file(s) listed in `upstreamUnits` in Step 2C.
2. **New upstream path not yet in `upstreamUnits`:**
   - **Escalation Trigger (STOP & escalate):** Only stop if the upstream artifact introduces a genuinely new Antigravity plugin component type (`hooks.json`, `mcp_config.json`, `agents/*.md`, sidecar), adds runtime scripts outside `skills/statechart/scripts/` or `skills/show-me-your-work/scripts/`, or conflicts with built-in `native_swarm` invariants.
   - **If under `docs/`, `automations/`, `agents/poteto-agent*`, or Cursor-only config (`setup-pstack`, `make-bot-ui`, `automate-me`, `in-your-own-words`):** classify `dropped` (or `superseded`).
   - **If a new `skills/principle-*`:** classify `adapted` (`principle` tier) and index it in `skills/poteto-mode/SKILL.md`.
   - **If a new `references/<file>.md` (or directory) inside an existing non-`statechart` adapted skill (`skills/<adapted-skill>/references/...`):** classify `adapted` if it contains Cursor, tool, or model references (apply Section 3 Substitution Table), or `verbatim` if it is a pure domain reference, and register the new unit in Section 2.1 + Section 6.
   - **If a new standalone user-invocable engineering skill (`skills/<name>/SKILL.md`):** classify `adapted` and assign its tier:
     - `inline`: pure conversational / analysis / prompt-rewrite skill with no repo edits and no multi-worker execution (must contain `Never spawn swarm workers, write files, or edit the repository.`).
     - `dual`: rule/audit/compiler/utility skill usable both inline on one file or embedded in `/boost`/`/teamwork`, and via `swarm` for repo-wide or multi-arm execution (links `swarm-contract.md`, explicitly supports inline single-unit execution without nested `swarm`, and maps any multi-replicate ablation/eval loop to built-in `swarm` `share` worktrees).
     - `swarm`: multi-worker orchestration skill always coordinating scouts/authors/verifiers via built-in `swarm` (links `swarm-contract.md`).
     - `principle`: standalone engineering principle leaf skill never calling `swarm{action:`.
   - **If new support data under `skills/statechart/scripts/` or `skills/statechart/references/`:** classify `verbatim` (already covered by `skills/statechart/scripts/`).
3. **Deleted upstream path:** If removed upstream inside a `verbatim` directory, delete the stale local file (enforced by `VERBATIM_DRIFT`); if an entire `upstreamUnits` key is now empty, delete obsolete downstream files and remove the stale `upstreamUnits` entry so `STALE_UPSTREAM_UNIT` stays clean.

### Step 2: Apply Per-Class Transforms
- **2A (`verbatim` & `package.json`):** Sync directories with deletion parity from `$SNAPSHOT_DIR/pstack/...` (e.g. `rsync -a --delete --exclude node_modules --exclude package.json` for `skills/statechart/scripts/`). Sync `skills/statechart/scripts/package.json` from upstream keeping all fields (`scripts`, `devDependencies`, `type`, `private`) identical and overriding only `"name": "@pstack/statechart"` (enforced by `PACKAGE_JSON_DRIFT`). Keep `chmod +x skills/statechart/scripts/statechart` and `chmod +x skills/show-me-your-work/scripts/log.sh`. If `skills/statechart/scripts/run.ts` changes `TLC_TOOL` (`tla2tools` version/sha256) or `JAVA_TOOL` (`java@temurin-<major>`), update `.github/workflows/ci.yml` to match (enforced by `CI_TOOLCHAIN_DRIFT`).
- **2B (`adapted`):** Rewrite markdown/JSON applying every rule in Section 3 and the Substitution Table. Verify zero Cursor paths, Cursor tool names, model slugs, cross-vendor judging overrides, `paths`/`alwaysApply`/`globs` frontmatter, or `invoke_subagent`/`run_workflow`/`subagent` leaks, and preserve upstream `disable-model-invocation` settings.
- **2C (`folded`):** Update the canonical downstream target(s) cleanly without duplicating existing prose.
- **2D (`dropped` / `superseded`):** Update only `PORTING.md` tables and Section 6 manifest if a new upstream path appeared.

### Step 3: Update Metadata & Documentation
1. Update `PORTING.md`:
   - Intro link SHA and upstream version on line 3 (`https://github.com/cursor/plugins/tree/<TARGET_SHA>/pstack` (`<upstream-version>`)).
   - Section 1 table (`Current synced commit` -> `<TARGET_SHA>` (`<upstream-version>`, noting `HEAD at <HEAD_SHA>` when `HEAD_SHA != TARGET_SHA`) and `Downstream version` -> `<new-plugin-version>`).
   - Section 1 **Sync Audit Log** (one bullet summarizing `<BASE_SHA>..<TARGET_SHA>` synced/folded/dropped decisions).
   - Section 2.1 table (every new/changed upstream unit, keeping disposition and targets identical to Section 6).
   - Section 6 JSON manifest (`upstream.lastPstackCommit` = `<TARGET_SHA>`, `upstream.headChecked` = `<HEAD_SHA>`, `upstream.version`, `skills`, `upstreamUnits`).
2. Update `README.md`:
   - Upstream link (`https://github.com/cursor/plugins/tree/<TARGET_SHA>/pstack` + upstream version).
   - Skills tables (every skill in `manifest.skills`, keeping descriptions accurate).
3. Update `plugin.json` (and `.github/workflows/ci.yml` if `run.ts` changed `TLC_TOOL`/`JAVA_TOOL`):
   - Bump `version`: `patch` (`x.y.Z`) for prose tightening/bug fixes/`folded`/`verbatim`-only updates; `minor` (`x.Y.0`) for adding a new skill or major capability; `major` (`X.0.0`) for removing a skill or breaking contract behavior.
   - Update `description` or `suggestedPrompts` (1–3 prompts) when a major capability shifts top-level plugin positioning.

### Step 4: Verification Gates (All Mandatory Before Commit)
1. **Conformance & upstream-parity check (0 violations, 0 unmapped files, 0 verbatim drift):**
   ```bash
   AGY_HOME="$(mktemp -d)"
   trap 'rm -rf "$AGY_HOME"' EXIT
   HOME="$AGY_HOME" agy plugin validate --strict --json .
   HOME="$AGY_HOME" agy plugin install .
   HOME="$AGY_HOME" agy plugin validate --strict --json "$AGY_HOME/.gemini/config/plugins/pstack"
   HOME="$AGY_HOME" agy plugin list --json > "$AGY_HOME/plugins.json"
   node scripts/check-conformance.mjs --upstream "$SNAPSHOT_DIR/pstack" --plugins-json "$AGY_HOME/plugins.json" --json
   ```
2. **Fault-injection & hook test suites (100% detection, 0 failures):**
   ```bash
   UPSTREAM_PSTACK_DIR="$SNAPSHOT_DIR/pstack" node --test scripts/check-conformance.test.mjs
   node --test scripts/poteto-mode-hook.test.mjs
   ```
3. **Statechart compiler & render suite (when `skills/statechart/` is touched or before release):**
   ```bash
   (cd skills/statechart/scripts && npm install --no-package-lock --no-audit --no-fund && TMPDIR="$(node --input-type=module -e 'import fs from "node:fs"; import os from "node:os"; console.log(fs.realpathSync(os.tmpdir()));')" JAVA_BIN="$(mise which java --tool java@temurin-25 2>/dev/null || command -v java)" TLA2TOOLS="${TLA2TOOLS:-$(mise where http:tla2tools 2>/dev/null | head -n1)/tla2tools.jar}" PATH="$(dirname "$JAVA_BIN"):$PATH" npm test -- --test-concurrency=2; RC=$?; rm -rf node_modules; exit $RC)
   ```
   *(If `test/cli.test.ts` `SIGINT` timing flakes under parallel CPU load, rerun `node --disable-warning=ExperimentalWarning --test test/cli.test.ts` with the same canonical `TMPDIR`.)*
4. **Clean tree check:** `git status --short` shows only intended tracked changes (no leftover `node_modules` or scratch files).

---

## 5. Hard Limits & Non-Goals

1. **No autonomous cross-vendor judging:** Antigravity's built-in `swarm` mandates single-model inheritance unless the user explicitly asks for another model. Cross-vendor judging from upstream `arena` / `eval.md` / `show-me-your-work` cannot be replicated autonomously; we mitigate position/sycophancy bias with orthogonal axes, fresh blind diff-only `judge`/`trail-auditor` (no `read_board{since: 0}`), stripped SHAs/branch names, swapped-order A/B passes, and verbosity checks, and reserve multi-model runs for explicit user opt-in.
2. **Prose semantics exceed regex/AST conformance:** `scripts/check-conformance.mjs` catches structural invariants, frontmatter keys, Cursor/non-swarm/model-slug leaks, broken links, table/manifest sync, and verbatim drift with 100% precision on patterned faults, but cannot mechanically prove semantic equivalence of adapted natural-language instructions. Human/agent diff review and clean-room cold replay close that gap.
3. **Live Lean `v4.34.1` elaboration requires `LEAN_SYSROOT`:** `skills/statechart/scripts/test/lean-live.test.ts` skips its live `lean`/`lake` tests when `LEAN_SYSROOT` is unset (~300 MB toolchain not bundled in the plugin). Six offline Lean suites (`lean-attribute`, `lean-cli`, `lean-deps`, `lean-render`, `lean-steps`, `lean-view`) plus all TLA+ TLC/render tests run deterministically in CI.
4. **Cursor-only infrastructure is outside scope:** `automations/benny/**`, Cursor Bugbot triage (`bugbot-triage.md`), `pstack-models.mdc` (`setup-pstack`), `automate-me`, `make-bot-ui`, and `in-your-own-words` have no 1:1 Antigravity plugin target and remain `dropped`.
5. **Cold-sync automation stops at new component classes:** Adding hooks, MCP servers, sidecars, or conflicting `native_swarm` rules triggers the Step 1 Escalation Gate rather than silent heuristic translation.
6. **Upstream macOS symlink test quirk (`statechart/scripts/test/cli.test.ts:146`):** Upstream calls `fs.mkdtempSync(path.join(os.tmpdir(), "statechart-links-"))` without `fs.realpathSync`. On macOS, default `TMPDIR` (`/var/folders/...`) traverses the `/var -> /private/var` symlink, breaking `path.relative(second, launcher)` during POSIX symlink resolution (Linux CI `/tmp` is unaffected). To preserve 100% `verbatim` parity with upstream `skills/statechart/scripts/`, Step 4 canonicalizes `TMPDIR` via `fs.realpathSync(os.tmpdir())` instead of forking `cli.test.ts`.

---

## 6. Machine-Readable Refinement Manifest

<!-- porting-manifest:start -->
```json
{
  "schemaVersion": 1,
  "upstream": {
    "repo": "cursor/plugins",
    "path": "pstack",
    "lastPstackCommit": "aa9d1dfec8",
    "headChecked": "ecaecf2a4b",
    "version": "0.15.51"
  },
  "forbiddenLegacyPaths": [
    ".antigravity-plugin",
    ".cursor-plugin",
    ".cursor",
    "hooks",
    "rules",
    "roles",
    "agents",
    "automations",
    "docs",
    "skills/verify-gen",
    "skills/pstack",
    "skills/crucible",
    "skills/understand",
    "skills/poteto-mode/references/principles.md",
    "skills/poteto-mode/references/orchestrator-interop.md"
  ],
  "allowedSkillScriptsDirs": [
    "skills/show-me-your-work/scripts",
    "skills/statechart/scripts"
  ],
  "executableFiles": [
    "skills/show-me-your-work/scripts/log.sh",
    "skills/statechart/scripts/statechart",
    "scripts/check-conformance.mjs",
    "scripts/poteto-mode-hook.mjs"
  ],
  "skills": {
    "architect": { "tier": "dual" },
    "arena": { "tier": "swarm" },
    "benchmark-checklist": { "tier": "dual" },
    "blast-radius": { "tier": "dual" },
    "bro": { "tier": "inline" },
    "comment-sicko": { "tier": "dual" },
    "correct": { "tier": "dual" },
    "create-formal-verification-skill": { "tier": "swarm" },
    "create-verification-skill": { "tier": "swarm" },
    "figure-it-out": { "tier": "swarm" },
    "how": { "tier": "dual" },
    "interrogate": { "tier": "swarm" },
    "ketchup": { "tier": "dual" },
    "ketchup-video": { "tier": "dual" },
    "maintain-formal-verification-skill": { "tier": "swarm" },
    "maintain-verification-skill": { "tier": "swarm" },
    "no-comments": { "tier": "dual" },
    "no-prose": { "tier": "dual" },
    "poteto-help": { "tier": "inline" },
    "poteto-mode": { "tier": "swarm" },
    "principle-attack-the-premise": { "tier": "principle" },
    "principle-boundary-discipline": { "tier": "principle" },
    "principle-build-the-lever": { "tier": "principle" },
    "principle-encode-lessons-in-structure": { "tier": "principle" },
    "principle-exhaust-the-design-space": { "tier": "principle" },
    "principle-experience-first": { "tier": "principle" },
    "principle-explain-the-number": { "tier": "principle" },
    "principle-fix-root-causes": { "tier": "principle" },
    "principle-foundational-thinking": { "tier": "principle" },
    "principle-guard-the-context-window": { "tier": "principle" },
    "principle-laziness-protocol": { "tier": "principle" },
    "principle-make-operations-idempotent": { "tier": "principle" },
    "principle-migrate-callers-then-delete-legacy-apis": { "tier": "principle" },
    "principle-minimize-reader-load": { "tier": "principle" },
    "principle-model-the-domain": { "tier": "principle" },
    "principle-never-block-on-the-human": { "tier": "principle" },
    "principle-outcome-oriented-execution": { "tier": "principle" },
    "principle-prove-it-works": { "tier": "principle" },
    "principle-redesign-from-first-principles": { "tier": "principle" },
    "principle-separate-before-serializing-shared-state": { "tier": "principle" },
    "principle-sequence-verifiable-units": { "tier": "principle" },
    "principle-subtract-before-you-add": { "tier": "principle" },
    "principle-test-behavior-not-implementation": { "tier": "principle" },
    "principle-type-system-discipline": { "tier": "principle" },
    "recall": { "tier": "dual" },
    "reflect": { "tier": "dual" },
    "reframe": { "tier": "inline" },
    "sharpen": { "tier": "inline" },
    "show-me-your-work": { "tier": "dual" },
    "statechart": { "tier": "dual" },
    "tdd": { "tier": "dual" },
    "teach": { "tier": "dual" },
    "technical-writing": { "tier": "dual" },
    "typescript-best-practices": { "tier": "dual" },
    "unslop": { "tier": "dual" },
    "why": { "tier": "dual" }
  },
  "upstreamUnits": {
    ".cursor-plugin/plugin.json": { "disposition": "superseded", "target": "plugin.json" },
    ".gitignore": { "disposition": "verbatim", "target": ".gitignore" },
    "LICENSE": { "disposition": "verbatim", "target": "LICENSE" },
    "README.md": { "disposition": "adapted", "target": "README.md" },
    "assets/": { "disposition": "verbatim", "target": "assets/" },
    "plugin.json": { "disposition": "adapted", "target": "plugin.json" },
    "agents/comment-sicko.md": { "disposition": "adapted", "target": "skills/comment-sicko/SKILL.md" },
    "agents/poteto-agent.md": { "disposition": "superseded", "target": "skills/poteto-mode/SKILL.md" },
    "automations/": { "disposition": "dropped", "target": null },
    "docs/guide/": { "disposition": "dropped", "target": null },
    "docs/harness/": { "disposition": "dropped", "target": null },
    "skills/architect/SKILL.md": { "disposition": "adapted", "target": "skills/architect/SKILL.md" },
    "skills/arena/SKILL.md": { "disposition": "adapted", "target": "skills/arena/SKILL.md" },
    "skills/automate-me/SKILL.md": { "disposition": "dropped", "target": null },
    "skills/benchmark-checklist/SKILL.md": { "disposition": "adapted", "target": "skills/benchmark-checklist/SKILL.md" },
    "skills/blast-radius/SKILL.md": { "disposition": "adapted", "target": "skills/blast-radius/SKILL.md" },
    "skills/bro/SKILL.md": { "disposition": "adapted", "target": "skills/bro/SKILL.md" },
    "skills/correct/SKILL.md": { "disposition": "adapted", "target": "skills/correct/SKILL.md" },
    "skills/create-formal-verification-skill/SKILL.md": { "disposition": "adapted", "target": "skills/create-formal-verification-skill/SKILL.md" },
    "skills/create-verification-skill/SKILL.md": { "disposition": "adapted", "target": "skills/create-verification-skill/SKILL.md" },
    "skills/create-verification-skill/references/feature-map-example/": { "disposition": "adapted", "target": "skills/create-verification-skill/references/feature-map-example/" },
    "skills/figure-it-out/SKILL.md": { "disposition": "adapted", "target": "skills/figure-it-out/SKILL.md" },
    "skills/how/SKILL.md": { "disposition": "adapted", "target": "skills/how/SKILL.md" },
    "skills/in-your-own-words/SKILL.md": { "disposition": "dropped", "target": null },
    "skills/interrogate/SKILL.md": { "disposition": "adapted", "target": "skills/interrogate/SKILL.md" },
    "skills/ketchup/SKILL.md": { "disposition": "adapted", "target": "skills/ketchup/SKILL.md" },
    "skills/ketchup-video/SKILL.md": { "disposition": "adapted", "target": "skills/ketchup-video/SKILL.md" },
    "skills/maintain-formal-verification-skill/SKILL.md": { "disposition": "adapted", "target": "skills/maintain-formal-verification-skill/SKILL.md" },
    "skills/maintain-verification-skill/SKILL.md": { "disposition": "adapted", "target": "skills/maintain-verification-skill/SKILL.md" },
    "skills/make-bot-ui/SKILL.md": { "disposition": "dropped", "target": null },
    "skills/no-comments/SKILL.md": { "disposition": "adapted", "target": "skills/no-comments/SKILL.md" },
    "skills/no-prose/SKILL.md": { "disposition": "adapted", "target": "skills/no-prose/SKILL.md" },
    "skills/poteto-help/SKILL.md": { "disposition": "adapted", "target": "skills/poteto-help/SKILL.md" },
    "skills/poteto-help/references/": { "disposition": "adapted", "target": "skills/poteto-help/references/" },
    "skills/poteto-mode/SKILL.md": { "disposition": "adapted", "target": "skills/poteto-mode/SKILL.md" },
    "skills/poteto-mode/worker.md": { "disposition": "adapted", "target": "skills/poteto-mode/worker.md" },
    "skills/poteto-mode/playbooks/eval.md": { "disposition": "adapted", "target": "skills/poteto-mode/playbooks/eval.md" },
    "skills/poteto-mode/playbooks/": { "disposition": "adapted", "target": "skills/poteto-mode/playbooks/" },
    "skills/poteto-mode/references/": { "disposition": "dropped", "target": null },
    "skills/poteto-mode/scripts/": { "disposition": "dropped", "target": null },
    "skills/principle-attack-the-premise/": { "disposition": "adapted", "target": "skills/principle-attack-the-premise/" },
    "skills/principle-boundary-discipline/": { "disposition": "adapted", "target": "skills/principle-boundary-discipline/" },
    "skills/principle-build-the-lever/": { "disposition": "adapted", "target": "skills/principle-build-the-lever/" },
    "skills/principle-encode-lessons-in-structure/": { "disposition": "adapted", "target": "skills/principle-encode-lessons-in-structure/" },
    "skills/principle-exhaust-the-design-space/": { "disposition": "adapted", "target": "skills/principle-exhaust-the-design-space/" },
    "skills/principle-experience-first/": { "disposition": "adapted", "target": "skills/principle-experience-first/" },
    "skills/principle-explain-the-number/": { "disposition": "adapted", "target": "skills/principle-explain-the-number/" },
    "skills/principle-fix-root-causes/": { "disposition": "adapted", "target": "skills/principle-fix-root-causes/" },
    "skills/principle-foundational-thinking/": { "disposition": "adapted", "target": "skills/principle-foundational-thinking/" },
    "skills/principle-guard-the-context-window/": { "disposition": "adapted", "target": "skills/principle-guard-the-context-window/" },
    "skills/principle-laziness-protocol/": { "disposition": "adapted", "target": "skills/principle-laziness-protocol/" },
    "skills/principle-make-operations-idempotent/": { "disposition": "adapted", "target": "skills/principle-make-operations-idempotent/" },
    "skills/principle-migrate-callers-then-delete-legacy-apis/": { "disposition": "adapted", "target": "skills/principle-migrate-callers-then-delete-legacy-apis/" },
    "skills/principle-minimize-reader-load/": { "disposition": "adapted", "target": "skills/principle-minimize-reader-load/" },
    "skills/principle-model-the-domain/": { "disposition": "adapted", "target": "skills/principle-model-the-domain/" },
    "skills/principle-never-block-on-the-human/": { "disposition": "adapted", "target": "skills/principle-never-block-on-the-human/" },
    "skills/principle-outcome-oriented-execution/": { "disposition": "adapted", "target": "skills/principle-outcome-oriented-execution/" },
    "skills/principle-prove-it-works/": { "disposition": "adapted", "target": "skills/principle-prove-it-works/" },
    "skills/principle-redesign-from-first-principles/": { "disposition": "adapted", "target": "skills/principle-redesign-from-first-principles/" },
    "skills/principle-separate-before-serializing-shared-state/": { "disposition": "adapted", "target": "skills/principle-separate-before-serializing-shared-state/" },
    "skills/principle-sequence-verifiable-units/": { "disposition": "adapted", "target": "skills/principle-sequence-verifiable-units/" },
    "skills/principle-subtract-before-you-add/": { "disposition": "adapted", "target": "skills/principle-subtract-before-you-add/" },
    "skills/principle-test-behavior-not-implementation/": { "disposition": "adapted", "target": "skills/principle-test-behavior-not-implementation/" },
    "skills/principle-type-system-discipline/": { "disposition": "adapted", "target": "skills/principle-type-system-discipline/" },
    "skills/recall/SKILL.md": { "disposition": "adapted", "target": "skills/recall/SKILL.md" },
    "skills/reflect/SKILL.md": { "disposition": "adapted", "target": "skills/reflect/SKILL.md" },
    "skills/reframe/SKILL.md": { "disposition": "adapted", "target": "skills/reframe/SKILL.md" },
    "skills/setup-pstack/SKILL.md": { "disposition": "dropped", "target": null },
    "skills/sharpen/SKILL.md": { "disposition": "adapted", "target": "skills/sharpen/SKILL.md" },
    "skills/show-me-your-work/SKILL.md": { "disposition": "adapted", "target": "skills/show-me-your-work/SKILL.md" },
    "skills/show-me-your-work/references/decision-log-template.tsv": { "disposition": "verbatim", "target": "skills/show-me-your-work/references/decision-log-template.tsv" },
    "skills/show-me-your-work/scripts/log.sh": { "disposition": "verbatim", "target": "skills/show-me-your-work/scripts/log.sh" },
    "skills/statechart/SKILL.md": { "disposition": "adapted", "target": "skills/statechart/SKILL.md" },
    "skills/statechart/references/render.md": { "disposition": "verbatim", "target": "skills/statechart/references/render.md" },
    "skills/statechart/scripts/package.json": { "disposition": "adapted", "target": "skills/statechart/scripts/package.json" },
    "skills/statechart/scripts/": { "disposition": "verbatim", "target": "skills/statechart/scripts/" },
    "skills/swarm/SKILL.md": { "disposition": "superseded", "target": "skills/poteto-mode/references/swarm-contract.md" },
    "skills/tdd/SKILL.md": { "disposition": "adapted", "target": "skills/tdd/SKILL.md" },
    "skills/teach/SKILL.md": { "disposition": "adapted", "target": "skills/teach/SKILL.md" },
    "skills/technical-writing/SKILL.md": { "disposition": "adapted", "target": "skills/technical-writing/SKILL.md" },
    "skills/typescript-best-practices/SKILL.md": { "disposition": "adapted", "target": "skills/typescript-best-practices/SKILL.md" },
    "skills/typescript-best-practices/references/patterns.md": { "disposition": "adapted", "target": "skills/typescript-best-practices/references/patterns.md" },
    "skills/unslop/SKILL.md": { "disposition": "adapted", "target": "skills/unslop/SKILL.md" },
    "skills/why/SKILL.md": { "disposition": "adapted", "target": "skills/why/SKILL.md" }
  },
  "localUnits": [
    "PORTING.md",
    "hooks.json",
    "skills/poteto-mode/references/swarm-contract.md",
    "scripts/check-conformance.mjs",
    "scripts/check-conformance.test.mjs",
    "scripts/poteto-mode-hook.mjs",
    "scripts/poteto-mode-hook.test.mjs",
    ".github/workflows/ci.yml"
  ]
}
```
<!-- porting-manifest:end -->
