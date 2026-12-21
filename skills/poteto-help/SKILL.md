---
name: poteto-help
description: >-
  Guides users through pstack setup on Antigravity, /poteto-mode, /swarm plus
  /boost and /teamwork interop, and picking the right skill, playbook, or
  principle for a task. Use for /pstack:poteto-help or /poteto-help with a
  question.
---

# Poteto help

Answer the user's question about `pstack`, hand them a prompt they can send, and link the file the answer came from. Never spawn swarm workers, write files, or edit the repository.

For a help question, don't start the work. The user asked how, and a `pstack` run spends real tokens, so let them send the prompt.

A message that asks for work, such as "use pstack to fix this bug", is not a help question. Point the user to [`/poteto-mode`](../poteto-mode/SKILL.md) (or let `/poteto-mode` take over the task) instead of answering with help text.

This file maps questions to the skills, playbooks, and rules that hold the answers. Those files own the details. Read the file you route to before you quote it, and trust it when it disagrees with this map. The links here point into the installed plugin, which the user may not be able to open, so give the user the file's public copy: `https://github.com/pstack-ports/agy-pstack-next/blob/main/` followed by its path.

## Find out what they need

Infer the need from the message and the conversation. A named situation, such as "which skill reviews a PR?", goes straight to its section. If the need is still unclear, call `ask_question` with one multiple-choice question using these options, then answer only the section they pick:

- Get set up
- Start a task with `/poteto-mode`
- Pick a skill for a situation
- Fix a run that went wrong
- Make `pstack` my own

Check read-only project state that changes the answer, and mention it only when it does:

- No `.agents/skills/verify-*/SKILL.md` or other app harness in the project means agents have no scripted way to drive the app. Mention [`/create-verification-skill`](../create-verification-skill/SKILL.md) when the question is about proving a change works.
- No `.agents/skills/verify-*-formal/SKILL.md` in the project means no property is checked past what tests reach. Mention [`/create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md) when the question is about a race, an invariant, or another case tests rarely hit. When one exists and the covered code changed after its recorded sync commit, mention [`/maintain-formal-verification-skill`](../maintain-formal-verification-skill/SKILL.md) if the question touches that code.

## Get set up

1. Install with `agy plugin install https://github.com/pstack-ports/agy-pstack-next`.
2. Zero setup is needed: no setup command, hook registration, or model config file is required. Enabling `pstack` automatically loads [`rules/AGENTS.md`](../../rules/AGENTS.md) across regular sessions, `/swarm`, `/boost`, and `/teamwork`. Every `swarm` worker inherits your active session model unless you explicitly ask for another model.
3. Optionally generate project harnesses once per repo: [`/create-verification-skill`](../create-verification-skill/SKILL.md) for behavioral app checks and [`/create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md) for concurrency or invariant proofs.
4. Start a real task with `/pstack:poteto-mode` (or `/poteto-mode`), a concrete goal, and a check that can pass or fail.

See [`README.md`](../../README.md), [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md), and [`../poteto-mode/references/orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md) for architecture details. Offer to word their first prompt with them per [`references/prompting.md`](references/prompting.md).

If cost is the worry, say where tokens go and how to spend fewer. Multi-worker skills (`/poteto-mode`, `/arena`, `/interrogate`, `/how`, `/why`) spawn built-in `swarm` workers on your current session model. To spend fewer tokens, pick a lighter session model, run single-unit skills (`/tdd`, `/benchmark-checklist`, `/technical-writing`, `/unslop`, `/typescript-best-practices`) inline, or save `/poteto-mode` for work that needs rigor.

`pstack` runs natively on Antigravity:

- Built-in `/swarm` (App and CLI) executes `pstack`'s multi-worker protocols with zero overrides per [`swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
- `/boost`, `/teamwork`, and IDE extensions load [`rules/AGENTS.md`](../../rules/AGENTS.md) automatically and run `dual` and `inline` skills plus repo `.agents/skills/verify-*` gates inline without spawning nested swarms. See [`orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md) for grounded handoff briefs.

## Start a task with `/poteto-mode`

`/poteto-mode` matches the task to a playbook, tracks the playbook's steps, and runs the needed skills and built-in `swarm` workers as the steps require them. A good prompt states the goal and how to tell it's done. It doesn't list skills, because a hand-written sequence tends to drop or reorder steps the playbook would keep. Read [`references/prompting.md`](references/prompting.md) before you help word one.

Start each new task with `/poteto-mode` (or `/pstack:poteto-mode`). Mid-chat, say "new task" so `/poteto-mode` matches a fresh playbook. For unattended loops, pair `/poteto-mode` with Antigravity's built-in `/goal` or `schedule` on an executable pass/fail check, and enable [`/show-me-your-work`](../show-me-your-work/SKILL.md) to keep an auditable decision trail.

## Pick a skill

The default answer is `/poteto-mode`, which runs most of the others when its steps need them. Name a skill directly when the user wants more or less of something than the playbook gives. Read the skill before you recommend it, and give one example prompt.

| The user wants to | Skill |
|---|---|
| Do any non-trivial task with rigor | [`/poteto-mode`](../poteto-mode/SKILL.md) |
| Get a prompt rewritten deeper, not bigger, before sending it: what a top practitioner would add, their rawest material, specific methods, and an outside check. Returns the prompt and doesn't do the task | [`/sharpen`](../sharpen/SKILL.md) |
| Learn the expert words for what they're building, including terms borrowed from neighboring fields with checked sources, and get their description rewritten with them | [`/reframe`](../reframe/SKILL.md) |
| Trace how code works now, or where new code should live | [`/how`](../how/SKILL.md) |
| Trace why code is shaped this way, or where a number came from, under explicit evidence tiers | [`/why`](../why/SKILL.md) |
| Have a change, choice, or subsystem walked through plainly | [`/teach`](../teach/SKILL.md) |
| Rebuild recent working context across Antigravity chats, live git/PR state, and the shared record | [`/recall`](../recall/SKILL.md) |
| Catch up on what changed in this chat since their last message, in plain words and small visuals, with every item waiting on them decidable from the reply alone | [`/ketchup`](../ketchup/SKILL.md) |
| Catch up like `/ketchup`, in a short subtitled video of slides, with the waiting calls as text under it | [`/ketchup-video`](../ketchup-video/SKILL.md) |
| Know what a diff could break outside itself and prove the fact that makes the change safe | [`/blast-radius`](../blast-radius/SKILL.md) |
| Settle types, invariants, and module shape before code that crosses a function boundary | [`/architect`](../architect/SKILL.md) |
| Get several independent attempts at one brief across orthogonal axes, merged via blind judging | [`/arena`](../arena/SKILL.md) |
| Adversarially review a diff with failing reproductions and blast-radius proof to try to break it | [`/interrogate`](../interrogate/SKILL.md) |
| Fix a bug test-first when a cheap local test target exists | [`/tdd`](../tdd/SKILL.md) |
| Apply TypeScript type-system and boundary rules to `.ts` or `.tsx` work | [`/typescript-best-practices`](../typescript-best-practices/SKILL.md) |
| Run `/comment-sicko` over a diff, fix accepted workaround findings, and offer structural encodings for claimed constraints | [`/no-comments`](../no-comments/SKILL.md) |
| Strip disposable comments from a diff and mark internal traps `MUST KILL` without editing application code | [`/comment-sicko`](../comment-sicko/SKILL.md) |
| Clean AI tells, filler, hedging, and formatting slop out of prose | [`/unslop`](../unslop/SKILL.md) |
| Write docs, an RFC, a README, a PR description, or a commit message to a layered standard | [`/technical-writing`](../technical-writing/SKILL.md) |
| Hear the last reply again in plain everyday words with zero jargon | [`/bro`](../bro/SKILL.md) |
| Give agents a scripted `.agents/skills/verify-<app>/` harness to drive the app and prove behavior | [`/create-verification-skill`](../create-verification-skill/SKILL.md) |
| Bring a `.agents/skills/verify-*/` skill and its feature map back in line with the live app | [`/maintain-verification-skill`](../maintain-verification-skill/SKILL.md) |
| Formally verify a race, invariant, or other property tests rarely reach and generate `.agents/skills/verify-<area>-formal/` | [`/create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md) |
| Bring a formal verification back in line after covered code changed, and separate verification drift from real bugs | [`/maintain-formal-verification-skill`](../maintain-formal-verification-skill/SKILL.md) |
| Check a TLA+ model or Lean 4 proof and draw Mermaid charts with shortest bug paths or unproven gaps | [`/statechart`](../statechart/SKILL.md) |
| Vet a performance number before reporting or acting on it | [`/benchmark-checklist`](../benchmark-checklist/SKILL.md) |
| Structure and run a large, ambiguous, cross-cutting, or unattended change end to end | [`/figure-it-out`](../figure-it-out/SKILL.md) |
| Keep an append-only TSV decision trail during a long run, and audit it against Antigravity transcripts afterward | [`/show-me-your-work`](../show-me-your-work/SKILL.md) |
| Mine a finished session for durable learnings and route approved rule or skill edits through `/learn` | [`/reflect`](../reflect/SKILL.md) |
| Stop agents from repeating the same mistakes in this repo via architecture, types, lints, or tests | [`/correct`](../correct/SKILL.md) |
| Audit agent-facing prose, replace enforceable rules with code and checks, and prune the rest by blinded ablation | [`/no-prose`](../no-prose/SKILL.md) |
| Find their way around `pstack` | `/poteto-help` |

If a skill directory next to this one is missing from the table, read its frontmatter and route by its description. The 24 `principle-*` skills are covered under Playbooks and principles below.

Close calls:

- `/how` explains what the code does. `/why` explains the reasons with evidence tiers. `/teach` runs one or both and explains the result plainly.
- `/arena` gives parallel workers the same brief across orthogonal axes and merges the best parts. Antigravity's built-in `/swarm` splits work into disjoint slices or races workers on one shared board.
- `/interrogate` adversarially tests the diff with failing repros. `/blast-radius` looks for breakage outside the diff and proves the one fact that makes the change safe.
- `/no-comments` runs `/comment-sicko`, repairs accepted workaround flags, and offers encodings for constraints. `/comment-sicko` only strips disposable comments and marks `MUST KILL` targets.
- `/recall` rebuilds context across recent Antigravity chats and the shared record. `/ketchup` covers only this chat since the user's last message. Resuming one specific chat or branch is the [Session pickup playbook](../poteto-mode/playbooks/session-pickup.md).
- `/figure-it-out` designs one rigorous large run. The [Autonomous run playbook](../poteto-mode/playbooks/autonomous-run.md) drives one task to a finish condition.
- `/correct` starts from recurring agent mistakes and encodes fixes. `/no-prose` audits existing docs, rules, and skills top-down and deletes prose that fails blinded ablation.
- `/reflect` fronts Antigravity's built-in `/learn` with `pstack`'s six-month durability filter and encode-in-structure backlog triage.

Antigravity built-ins that work alongside `pstack`:

- `/swarm` runs parallel workers on a shared board (the runtime behind `pstack`'s multi-agent skills).
- `/boost` tackles tightly coupled single-area bugs, races, or refactors (`pstack` rules and `dual`/`inline` skills apply inline).
- `/teamwork` drives multi-day milestone campaigns (`pstack` grounds handoffs and gates landing via [`orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md)).
- `/goal` and `schedule` run autonomous or recurring checks against an executable done predicate.
- `/plan` structures interactive plans alongside `pstack`.
- `/learn` captures durable rules and skills from a finished session (also aliased by [`/reflect`](../reflect/SKILL.md)).

## Playbooks and principles

Playbooks are step lists inside `/poteto-mode`, not separate skills, so they have no slash command. Inside `/poteto-mode`, describing the task picks one, and these phrases name one directly:

- "babysit this pr" or "check on pr 123" runs [Babysit](../poteto-mode/playbooks/babysit.md). It drives the PR to merge-ready and stops there. It doesn't merge unless the user asks to merge, land, or ship.
- "land the stack" runs [Shipping](../poteto-mode/playbooks/shipping.md).
- "take over this branch" runs [Session pickup](../poteto-mode/playbooks/session-pickup.md).
- "pause safely" runs [Pause safely](../poteto-mode/playbooks/pause-safely.md).
- "full autopilot on this queue" runs [Autopilot-full](../poteto-mode/playbooks/autopilot-full.md). "autopilot, don't merge" runs [Autopilot-stack](../poteto-mode/playbooks/autopilot-stack.md).
- "run the eval playbook" runs [Eval](../poteto-mode/playbooks/eval.md).

The Playbooks section of [`/poteto-mode`](../poteto-mode/SKILL.md) lists every playbook.

`pstack` has no planning-only skill; Antigravity's `/plan` works alongside it. For work that spans phases or stacked PRs, asking `/poteto-mode` for a plan runs the [Multi-phase plan playbook](../poteto-mode/playbooks/multi-phase-plan.md), which writes the plan and doesn't implement it. For a design question, the [Prototype playbook](../poteto-mode/playbooks/prototype.md) or [`/architect`](../architect/SKILL.md) settles it in code first.

The 24 `principle-*` skills pair with the always-loaded summary in [`rules/AGENTS.md`](../../rules/AGENTS.md) and are cited by `/poteto-mode` in its replies. Users rarely invoke one by slash name; steer with the name instead, as in "apply prove it works. show me the real output." Typing `/principle-<name>` (or `/pstack:principle-<name>`) still loads the full standalone rule on demand.

## Fix a run that went wrong

| Symptom | Fix |
|---|---|
| `/poteto-mode` stopped applying after a few turns | Start the next task with `/poteto-mode` (or `/pstack:poteto-mode`) so the playbook stays active. |
| A question got treated as the next step of the last task | Say "new task", or state the turn doesn't need the playbook. |
| Runs cost more than expected | See the cost paragraph under Get set up (switch to a lighter session model or run single-unit skills inline). |
| A skill didn't load on its own | Invoke it explicitly with `/<skill>` or `/pstack:<skill>`, or start with `/poteto-mode` so its playbook invokes it. |
| Parallel workers overwrote each other | Give each editing worker `workspace: "share"` with disjoint owned files and anchor git commands to `TARGET_CWD` per [`swarm-contract.md`](../poteto-mode/references/swarm-contract.md). |
| A skill tried to nest swarms inside `/boost` or `/teamwork` | Run `dual` and `inline` skills inline without nested swarms, or hand off cleanly via [`orchestrator-interop.md`](../poteto-mode/references/orchestrator-interop.md). |
| An unattended run moved but finished nothing | Give `/goal` or `schedule` an executable check that can pass or fail, not a duration. |
| The reply claims success from a green build | Ask for the real command, flow, stored value, or profile ([`principle-prove-it-works`](../principle-prove-it-works/SKILL.md)). |

For a run that drifts, [`references/prompting.md`](references/prompting.md) has one-line steers, and [`references/recipes.md`](references/recipes.md) has copy-ready prompts.

## Make `pstack` my own

- [`/reflect`](../reflect/SKILL.md) (or Antigravity's built-in `/learn`) after a session turns durable lessons into rule or skill edits under `.agents/` or `~/.gemini/config/` that the user approves.
- [`/correct`](../correct/SKILL.md) eliminates recurring agent mistakes through architecture, types, lints, or tests before prose.
- `/poteto-mode write a skill for <workflow>` runs the [Authoring a skill playbook](../poteto-mode/playbooks/authoring-a-skill.md). The [Eval playbook](../poteto-mode/playbooks/eval.md) tests a skill change blind.
- Fix a misbehaving skill in its own PR, not inside the feature work where it went wrong.

## Reply

Lead with the answer. Give at most one example prompt in a code block, adapted from [`references/recipes.md`](references/recipes.md) when one fits, then link the source file (and its public copy under `https://github.com/pstack-ports/agy-pstack-next/blob/main/`). Keep it short unless the user asked for the whole map.
