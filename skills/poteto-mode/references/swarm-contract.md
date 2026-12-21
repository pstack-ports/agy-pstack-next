# Pstack Built-in `swarm` Contract

Multi-agent technical workflows in `pstack` run through Antigravity's built-in `swarm`, while portable Layer 1 skills and generated `.agents/skills/verify-*` gates run inline in embedded or non-swarm contexts.

## 1. Built-in `swarm` First (Zero Overrides)

Before your first `swarm` call in a session, ensure Antigravity's built-in `swarm` instructions are loaded (plus `swarm_pane` if listed in `<skills>`) and follow them as written without overrides: if `/swarm` was not already expanded in this session and `swarm` is omitted from `<skills>` (built-in `swarm` sets `disable-model-invocation: true`), `read_file` `<appDataDir>/builtin/skills/native_swarm/SKILL.md` (using `App Data Directory` from `<user_information>`). If that read is unavailable or denied, ask the user to invoke `/swarm` (or approve reading that file) rather than guessing built-in swarm conventions. Never bypass `swarm` with `invoke_subagent` or `run_workflow` (except `image-generator` for visual assets).

- **Embedded & Non-Swarm Contexts (Layer 1 Portability).** When any `dual`-tier or `principle`-tier skill (such as [`/typescript-best-practices`](../../typescript-best-practices/SKILL.md), [`/statechart`](../../statechart/SKILL.md), [`/show-me-your-work`](../../show-me-your-work/SKILL.md), [`/how`](../../how/SKILL.md), [`/why`](../../why/SKILL.md), [`/blast-radius`](../../blast-radius/SKILL.md), [`/no-comments`](../../no-comments/SKILL.md), [`/comment-sicko`](../../comment-sicko/SKILL.md), [`/recall`](../../recall/SKILL.md), [`/reflect`](../../reflect/SKILL.md), or a `principle-*` leaf skill) or a repo-local `.agents/skills/verify-*` skill is invoked inside `/boost`, `/teamwork`, an IDE extension, an existing swarm worker turn, or a single-file task, execute its rules and checks inline without spawning a nested `swarm`. When a task fits `/boost` or `/teamwork` better than `/swarm`, emit a grounded handoff brief per Section 4 below rather than wrapping those commands programmatically.

## 2. Multi-Worktree & Process Isolation

- **Anchor `TARGET_CWD`.** Resolve the active target worktree via `git -C <TARGET_CWD> rev-parse --show-toplevel` (never `[ -d .git ]`, which is a file in linked worktrees, and never assume a single workspace root).
- **Workspaces.** Keep read-only scouts, mappers, blind `judge`, and diff/repro `verifier`s on `workspace: "inherit"`. Put authors, exploit writers, live drivers, and cold `verifier`s that check out unmerged commits or inject scratch breaks on `workspace: "share"` so `TARGET_CWD` stays untouched until `PASS`.
- **Detached checkouts & isolated runs.** In `share` worktrees, fetch peer commits onto detached `HEAD` (`git fetch <peer_cwd> <sha> && git checkout --detach FETCH_HEAD`—never shared branch names across linked worktrees). Allocate per-run state with `mktemp -d "${TMPDIR:-/tmp}/pstack-XXXXXX"` (never shell `$$` across `run_command` calls or static `/tmp` paths), bind `--port 0`, isolate browser profiles and `tmux -L` sockets, and tear down only recorded PIDs/sockets (never `pkill` or `killall`). Write worker reports `> 4` KB to `<appDataDir>/brain/<conversation-id>/scratch/<worker>-report.md`.

## 3. Worker Briefs, Plugin Paths & Verified Landing

- **Resolved plugin paths.** Swarm workers do not mount global plugin skills in `<skills>`. Never tell a worker to invoke `/statechart`, `/typescript-best-practices`, or `../` skill links by slash name; inline the 3–4 relevant principles from [`poteto-mode/SKILL.md`](../SKILL.md) (or pass resolved absolute `<plugin-dir>/skills/principle-*/SKILL.md` paths) and pass resolved absolute `<plugin-dir>/skills/...` paths for `read_file` or `<plugin-dir>/skills/statechart/scripts/statechart` (repo-local `$PWD/.agents/skills/verify-*` is read directly).
- **Brief contract.** Open every swarm worker kickoff with `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.` Then state: (1) goal and `TARGET_CWD`, (2) owned files and forbidden paths (disjoint across concurrent authors), (3) inlined rules/paths above, and (4) handoff: *"Strip disposable comments, commit locally with clean `git status --short`, never `git push` or open PRs unless explicitly assigned `ship`, and post `@<next-actor> [done] <sha> <cwd>` plus proof."*
- **Audit & land before `kill`.** Author self-tests never count as final proof. Before `swarm{action: "kill"}` deletes a `share` worktree: require an independent `verifier` `PASS`, audit `git -C <worker_cwd> show --stat <sha>` and `git -C <worker_cwd> diff <base>..<sha>` against the active principles in [`poteto-mode/SKILL.md`](../SKILL.md) and structural red flags in [`architect`](../../architect/SKILL.md), land via `git -C <TARGET_CWD> fetch <worker_cwd> <sha> && git -C <TARGET_CWD> merge --no-edit FETCH_HEAD` (or `cherry-pick`), and confirm `git -C <TARGET_CWD> log -1`.

## 4. Cross-Orchestrator Interop (`/swarm`, `/boost`, `/teamwork`)

| Orchestrator | Best Problem Shape | Surface & Plan | Pstack Role |
|---|---|---|---|
| `/swarm` | Parallel slices, competing designs (`/arena`), adversarial repros (`/interrogate`), benchmarks, multi-phase programs (`/figure-it-out`) | App & CLI · All plans | Native Layer 2 execution engine |
| `/boost` | Hard coupled bugs, races, intricate single-area refactors | App, CLI, IDE · Paid plans | Layer 1 skills run inline; hand off via brief |
| `/teamwork` | Multi-day migrations, simulators, milestone campaigns | App, CLI, IDE · Paid plans | Ground Phase 1 via brief; audit outputs via Stage 3 |

When `/poteto-mode` recommends `/boost` or `/teamwork` (or hands off after `/how`, `/why`, `/architect`, or `/arena`), emit a copy-ready **Grounded Handoff Brief** containing:

1. **Target & Scope:** `TARGET_CWD` (`git rev-parse --show-toplevel`), target files or branch, and the falsifiable done predicate.
2. **Verification Oracle:** Exact path to `.agents/skills/verify-*` (or formal `verify-*-formal`) plus baseline command.
3. **3–4 Tailored Principles:** Cite the relevant `principle-*` skills (indexed in [`poteto-mode/SKILL.md`](../SKILL.md)) and Structural Design Red Flags from [`architect`](../../architect/SKILL.md) (for example, *Subtract before you add*, *Boundary discipline*, and [`comment-sicko`](../../comment-sicko/SKILL.md) comment hygiene).
4. **Landing Target & Decision Trail:** Instruct `/boost` or `/teamwork` to produce changes against a dedicated branch or patch anchored to `TARGET_CWD` so [`/interrogate`](../../interrogate/SKILL.md) and a cold `verify-*` pass can gate landing. When a [`/show-me-your-work`](../../show-me-your-work/SKILL.md) `decisions.tsv` trail is active, pass its canonical path so each run opens with a `start` row, appends decision checkpoints inline, and audits the trail inside its challenge/`Auditor` pass.
