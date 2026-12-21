# pstack

Upstream-aligned Pstack workflows for Google Antigravity (`agy`), adapted from [pstack](https://github.com/cursor/plugins/tree/aa9d1dfec8/pstack) (`0.15.51`) by [Lauren Tan (poteto)](https://x.com/poteto).

If you want to go fast, go deep first. Throughput without verification only ships broken code faster. `pstack` preserves upstream's full skill, playbook, and principle vocabulary while staying strictly Antigravity-native, swarm-centric, and compatible with `/swarm`, `/boost`, and `/teamwork`.

## Install

```bash
agy plugin install https://github.com/pstack-ports/agy-pstack-next
```

No setup command, manual hook wiring, or model config file is required. Start immediately with `/pstack:poteto-mode` (or `/poteto-mode` in the UI), or ask `/pstack:poteto-help` for routing:

```text
/pstack:poteto-mode reproduce the idle scroll drift first, fix the root cause, and prove the fix in the browser.
```

## Architecture: Upstream-Aligned Layer 1 Kit + Built-in `swarm` Layer 2, Multi-Worktree Safe, Compaction-Persistent

- **Two composable layers (`swarm` + `/boost` + `/teamwork` interop) with zero ambient bloat.** Multi-agent Layer 2 protocols (`/poteto-mode` + 22 `playbooks/`, `/figure-it-out`, `/arena`, `/interrogate`) load Antigravity's built-in `swarm` (`<appDataDir>/builtin/skills/native_swarm/SKILL.md` when `/swarm` wasn't invoked explicitly, plus `swarm_pane` when listed in `<skills>`) via [`swarm-contract.md`](./skills/poteto-mode/references/swarm-contract.md) and [`worker.md`](./skills/poteto-mode/worker.md) with zero overrides. Portable Layer 1 discipline lives in the 24 `principle-*` leaf skills, `dual`-tier engineering/audit skills, and generated `.agents/skills/verify-*` gates — with zero always-on plugin rules (`rules/` removed) and `disable-model-invocation: true` preserved from upstream so unused skills add zero ambient context overhead. A single bundled root [`hooks.json`](./hooks.json) (`scripts/poteto-mode-hook.mjs`) persists an active `/poteto-mode` session across `/compact` and auto-compaction (`0 B` in non-`/poteto-mode` chats; disable with `/poteto-mode off` or `exit poteto-mode`). See Section 4 of [`swarm-contract.md`](./skills/poteto-mode/references/swarm-contract.md) for `/boost` and `/teamwork` handoffs.
- **Orthogonal axes without model overrides.** `/arena` and `/interrogate` achieve independent thinking through orthogonal structural axes (`design-a..c`, blind diff-only `judge` with swapped A/B passes) and fault-surface splits (`adv-logic`, `adv-boundary`, `adv-race`) on your active session model unless you explicitly opt into other models.
- **Multi-worktree & process isolation.** Git operations anchor to `TARGET_CWD` (`rev-parse --show-toplevel`), peer checkouts use detached `HEAD`, and runs isolate scratch directories (`mktemp -d`), ephemeral ports (`--port 0`), profiles/`tmux -L` sockets, and PID-scoped teardown.
- **AGY-native history & learning.** `/recall` reads Antigravity's `conversations` API and `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`; `/show-me-your-work` audits coordinator-owned TSV trails against `transcript.jsonl`, `board.jsonl`, and `members.json`; `/reflect` routes directly to Antigravity's built-in `/learn`.

## Skills

### Core Orchestration, Design & Review

| Skill | Purpose |
|---|---|
| [`/poteto-mode`](./skills/poteto-mode/SKILL.md) | Unified swarm-native coordinator routing across all 22 playbooks (`playbooks/*.md`), `worker.md`, and `/boost` + `/teamwork` handoffs. |
| [`/figure-it-out`](./skills/figure-it-out/SKILL.md) | Design an auditable multi-phase workflow, hypothesis loop, and decision trail when no narrower playbook fits. |
| [`/architect`](./skills/architect/SKILL.md) | Trace touched systems and sketch two competing type/module boundary shapes before writing code; escalate contested designs to `/arena`. |
| [`/arena`](./skills/arena/SKILL.md) | Fan out parallel candidates across orthogonal design axes in isolated `share` worktrees, judge blind, graft the strongest parts, and verify. |
| [`/interrogate`](./skills/interrogate/SKILL.md) | Adversarial review in disposable `share` worktrees where only findings proven by an executed reproduction survive. |
| [`/blast-radius`](./skills/blast-radius/SKILL.md) | Trace breakage outside the diff (transitives, wire/DB formats, teardown, flags) and prove the core safety fact on the 5-rung proof ladder. |
| [`/how`](./skills/how/SKILL.md) | Explain subsystem mechanics, architecture, runtime flow, and ownership/placement boundaries. |
| [`/why`](./skills/why/SKILL.md) | Trace historical design rationale from git commits, PR discussions, and primary records, separating citations from inferences. |
| [`/teach`](./skills/teach/SKILL.md) | Combine `/how` and `/why` into a plain-spoken explanation with progressive diagrams at the reader's pace. |
| [`/poteto-help`](./skills/poteto-help/SKILL.md) | Route questions across `pstack` skills, playbooks, principles, and Antigravity modes with copy-ready prompt recipes. |

### Verification, Formal Methods & Language Discipline

| Skill | Purpose |
|---|---|
| [`/create-verification-skill`](./skills/create-verification-skill/SKILL.md) | Interview a repo, generate a `.agents/skills/verify-<app>/` behavioral harness + `features/` map, and prove it cold end to end. |
| [`/maintain-verification-skill`](./skills/maintain-verification-skill/SKILL.md) | Parallel source-drift audit + single-owner live pass across every mapped feature (`clean`, `changed`, or `blocked`) under strict edit scope. |
| [`/create-formal-verification-skill`](./skills/create-formal-verification-skill/SKILL.md) | Formally verify a high-consequence concurrency, state-machine, parser, or input invariant (TLA+, SMT, prover, or PBT) and generate `.agents/skills/verify-<area>-formal/`. |
| [`/maintain-formal-verification-skill`](./skills/maintain-formal-verification-skill/SKILL.md) | Sync formal checks with `sync_commit..HEAD` code changes, re-prove failure sensitivity, and separate verification drift from real product bugs. |
| [`/statechart`](./skills/statechart/SKILL.md) | Full TLA+ (TLC) model checker and Lean 4 proof auditor (`scripts/statechart` + Pele SVG rendering) with user-language views, shortest bug paths, and unproven-gap charts. |
| [`/typescript-best-practices`](./skills/typescript-best-practices/SKILL.md) | TypeScript type-system and boundary discipline grounded in concrete syntax and [`patterns.md`](./skills/typescript-best-practices/references/patterns.md). |
| [`/tdd`](./skills/tdd/SKILL.md) | Write a focused failing regression test first when a bug has a clear, cheap local test path, then fix and rerun. |
| [`/benchmark-checklist`](./skills/benchmark-checklist/SKILL.md) | 7-question performance vetting checklist (limiter, tuning, arithmetic limits, errors, repeatability, end-to-end relevance, work counters). |

### Code Hygiene, Writing, History & Catch-Up

| Skill | Purpose |
|---|---|
| [`/comment-sicko`](./skills/comment-sicko/SKILL.md) | Ruthless comment auditor stripping narration, banners, and workaround excuses under five strict keep-exceptions and flagging `MUST KILL` reshape targets. |
| [`/no-comments`](./skills/no-comments/SKILL.md) | Run `/comment-sicko`, audit its report and diff, land smallest root-cause fixes, and offer structural encodings for constraint comments. |
| [`/correct`](./skills/correct/SKILL.md) | Eliminate recurring agent mistake classes at the highest level that works (architecture → types/lints → behavioral tests → docs last). |
| [`/no-prose`](./skills/no-prose/SKILL.md) | Audit agent-facing markdown, replace enforceable rules with code/lints/tests, and prune remaining prose via blinded ablation. |
| [`/unslop`](./skills/unslop/SKILL.md) | Cut AI vocabulary, filler, hedging, and formatting tells from any writing using stable rule IDs. |
| [`/technical-writing`](./skills/technical-writing/SKILL.md) | Layered writing standard combining Diátaxis modes, Google developer style, STE instruction rules, and Global English syntax. |
| [`/show-me-your-work`](./skills/show-me-your-work/SKILL.md) | Keep a single-owner, append-only TSV decision trail (`decisions.tsv`) audited against Antigravity transcripts and `board.jsonl`. |
| [`/recall`](./skills/recall/SKILL.md) | Rebuild recent working context from Antigravity `conversations`, `transcript.jsonl`, and the shared git/PR/MCP record. |
| [`/ketchup`](./skills/ketchup/SKILL.md) | Plain-English catch-up on what changed since your last message plus every waiting decision with visuals and recommendations. |
| [`/ketchup-video`](./skills/ketchup-video/SKILL.md) | Catch up like `/ketchup` using a short subtitled landscape slide video for what happened and waiting decisions below. |
| [`/reflect`](./skills/reflect/SKILL.md) | Alias to Antigravity's built-in `/learn` workflow applying `pstack`'s 6-month durability filter and structural backlog triage. |
| [`/reframe`](./skills/reframe/SKILL.md) | Disambiguate vague problem descriptions, teach 8–12 ranked expert terms with verified citations and neighboring-field analogies, and rewrite the ask. |
| [`/sharpen`](./skills/sharpen/SKILL.md) | Make a task deeper, not bigger — identify what a top practitioner would do, start from, use, and prove, then rewrite the prompt. |
| [`/bro`](./skills/bro/SKILL.md) | Restate the last reply or a named passage in plain everyday language with zero jargon. |

### Principles (24 Leaf Skills)

| Skill | Purpose |
|---|---|
| [`/principle-attack-the-premise`](./skills/principle-attack-the-premise/SKILL.md) | Stop editing after two failed fixes sharing one assumption; write the premise down and test it directly. |
| [`/principle-boundary-discipline`](./skills/principle-boundary-discipline/SKILL.md) | Parse and validate untrusted inputs once at system boundaries; keep internal domain logic pure. |
| [`/principle-build-the-lever`](./skills/principle-build-the-lever/SKILL.md) | Confirm a non-trivial step once, then write a deterministic script or codemod anyone can rerun. |
| [`/principle-encode-lessons-in-structure`](./skills/principle-encode-lessons-in-structure/SKILL.md) | Turn repeated instructions into types, lints, runtime checks, or scripts instead of adding more prose. |
| [`/principle-exhaust-the-design-space`](./skills/principle-exhaust-the-design-space/SKILL.md) | Build and compare 2–3 competing prototypes before committing on novel design forks. |
| [`/principle-experience-first`](./skills/principle-experience-first/SKILL.md) | Choose end-user clarity and craft over implementation convenience. |
| [`/principle-explain-the-number`](./skills/principle-explain-the-number/SKILL.md) | Name the physical or code-path limiter and rule out measurement artifacts before trusting any benchmark. |
| [`/principle-fix-root-causes`](./skills/principle-fix-root-causes/SKILL.md) | Trace each symptom back to the earliest invalid state transition instead of bolting on guards. |
| [`/principle-foundational-thinking`](./skills/principle-foundational-thinking/SKILL.md) | Define core types, state transitions, and shared scaffolds before writing feature logic. |
| [`/principle-guard-the-context-window`](./skills/principle-guard-the-context-window/SKILL.md) | Keep bulk file sweeps, logs, and raw test dumps inside swarm workers; keep concise summaries in the lead thread. |
| [`/principle-laziness-protocol`](./skills/principle-laziness-protocol/SKILL.md) | Consolidate repeated decisions behind one source of truth and ship the smallest diff that solves the root problem. |
| [`/principle-make-operations-idempotent`](./skills/principle-make-operations-idempotent/SKILL.md) | Converge cleanly across retries and crashes by diffing current state against target state and writing atomically. |
| [`/principle-migrate-callers-then-delete-legacy-apis`](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | Migrate every caller and delete the legacy API, shims, and obsolete tests in the same wave. |
| [`/principle-minimize-reader-load`](./skills/principle-minimize-reader-load/SKILL.md) | Collapse indirection and shrink mutable state scope so a new reader traces values within 30 seconds. |
| [`/principle-model-the-domain`](./skills/principle-model-the-domain/SKILL.md) | Encode domain invariants in state machines, tables, registries, and typed models instead of scattered conditionals. |
| [`/principle-never-block-on-the-human`](./skills/principle-never-block-on-the-human/SKILL.md) | Proceed on reversible work and empirical probes; pause only for irreversible actions or true product choices. |
| [`/principle-outcome-oriented-execution`](./skills/principle-outcome-oriented-execution/SKILL.md) | Converge directly on the target architecture across verifiable phase boundaries without throwaway shims. |
| [`/principle-prove-it-works`](./skills/principle-prove-it-works/SKILL.md) | Verify directly against the real artifact rather than proxies, self-reports, or "it compiles". |
| [`/principle-redesign-from-first-principles`](./skills/principle-redesign-from-first-principles/SKILL.md) | Integrate new requirements as if they had been foundational from day one instead of patching old assumptions. |
| [`/principle-separate-before-serializing-shared-state`](./skills/principle-separate-before-serializing-shared-state/SKILL.md) | Eliminate shared mutable files, ports, and branches before introducing locks or serialization. |
| [`/principle-sequence-verifiable-units`](./skills/principle-sequence-verifiable-units/SKILL.md) | Sequence work into small independently verified units so commit history proves correctness step by step. |
| [`/principle-subtract-before-you-add`](./skills/principle-subtract-before-you-add/SKILL.md) | Delete dead code, unused flags, and redundant wrappers before adding new behavior. |
| [`/principle-test-behavior-not-implementation`](./skills/principle-test-behavior-not-implementation/SKILL.md) | Assert observable public behavior so tests fail on real breaks and stay green through internal refactors. |
| [`/principle-type-system-discipline`](./skills/principle-type-system-discipline/SKILL.md) | Make illegal states unrepresentable with discriminated unions, branded primitives, and boundary parsing. |

## Validate

```bash
agy plugin validate --strict --json .
node scripts/check-conformance.mjs
node --test scripts/check-conformance.test.mjs
node --test scripts/poteto-mode-hook.test.mjs
```

See [PORTING.md](./PORTING.md) for the live refinement mapping, translation invariants, and cold-sync runbook against the upstream `pstack` repository.

## License

MIT
