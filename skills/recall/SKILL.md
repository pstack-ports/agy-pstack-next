---
name: recall
description: >-
  Reconstruct recent working context from Antigravity conversation history,
  live git/PR state, and the shared record (user reports, prior fixes,
  incidents), then hand back a tight current-state brief. Use for
  /pstack:recall, /recall, "recall my work on X", "catch me up", "what have I
  been working on", or "where did I leave off" before starting or resuming
  work.
disable-model-invocation: true
---

# Recall

**Before you start or resume work, you rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop.

Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from your transcripts alone.

In Antigravity, your own chat history lives in two native stores:

- **Conversation index & metadata:** Antigravity's built-in `conversations` skill calls `ListConversations` and `GetConversation` over `http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/<Method>` with `x-antigravity-csrf-token: $ANTIGRAVITY_CSRF_TOKEN` (filtering by `projectId: "$ANTIGRAVITY_PROJECT_ID"` when scoped to the active project, returning top-level conversations ordered by real `state.updateTime`).
- **Transcripts & swarm logs:** Each conversation's compact transcript lives at `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (consult specific lines in `transcript_full.jsonl` only where `truncated_fields` is present). Swarm runs also record coordinator and worker posts in `<appDataDir>/brain/<conversation-id>/.system_generated/swarm/board.jsonl`.

## Procedure

1. **Classify, then route.** Resuming one specific prior chat or branch is the [Session pickup playbook](../poteto-mode/playbooks/session-pickup.md), not this. Catching up on only the current chat since the user's last message is [`/ketchup`](../ketchup/SKILL.md). Turning finished-session lessons into rule or skill edits is [`/reflect`](../reflect/SKILL.md) (or built-in `/learn`). Recall loads working context across recent chats before you act. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining.
2. **Lock the scope before searching.** Pin the window ("recent" is a real range, default the last 7 days), the topic if named, and the workspace (default the active one — filter by `$ANTIGRAVITY_PROJECT_ID` or active workspace path, and never read another project's transcripts without being asked). State the scope back. Never quietly turn "all" into "recent N".
3. **Mine recent chat history.** Query `ListConversations` (or fall back to ordering `<appDataDir>/brain/*/.system_generated/logs/transcript.jsonl` by real `ls -t` modification time if `ANTIGRAVITY_LS_ADDRESS` is unavailable) — order by real `state.updateTime`, never by UUID name. Always skip the current `Conversation ID` (`$ANTIGRAVITY_CONVERSATION_ID`), untitled eval or test runs, and unrelated workspaces unless asked.
   - **Broad App/CLI sweeps (3+ matching chats or multi-source lookup):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) and fan out parallel read-only `swarm` scouts (`workspace: "inherit"`, inheriting the session model), each taking a slice of candidate conversations. Tell each scout to filter by topic/title/summary first, grep the topic in `transcript.jsonl`, read only matching conversations and relevant regions (plus `board.jsonl` for swarm runs), and return one structured block per chat: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the conversation ID (as a `conversation://<conversation-id>` link or raw ID). Keep raw transcripts inside scouts (spilling `> 4` KB findings to scratch per `swarm-contract.md`) so the main thread gets only findings.
   - **Small or embedded runs:** For 1 or 2 chats, or whenever running inside `/boost`, `/teamwork`, an IDE extension, or an active worker, execute Steps 3 to 5 inline without spawning a nested `swarm` per the Embedded Context rule in [`swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
4. **Sweep the shared record** whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. In App/CLI `swarm`, spawn one read-only investigator scout (`workspace: "inherit"`) per available source (git history, GitHub issues/PRs, team chat/issue MCPs, docs, error tracking) in parallel with chat-history mining; run inline without spawning a nested `swarm` in embedded or small runs. Ask each source: "what's the current state, what's been tried and didn't hold, and what are users still reporting". Null results are findings. Skip an unavailable MCP and say so. Fold what comes back into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where your own history and live state are the entire answer.
5. **Verify against live state.** Take the PRs, branches, and tickets that the mining and the sweep surfaced and check them with `git` and `gh`. When the answer hinges on what an agent actually did (exact tool calls, files read, errors hit), inspect the specific lines in `transcript_full.jsonl` (where `transcript.jsonl` flagged `truncated_fields`) or `.system_generated/swarm/board.jsonl`, not just a summary.
6. **Write the brief to the contract below.** Group by thread. Stay on the named topic. Retire any `swarm` scouts before replying.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, or `[planned, not started]`. A thread with no tag is not done yet, so tag it.
- **Problems.** At most 5, the recurring ones. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Write the brief through the [`/unslop`](../unslop/SKILL.md) skill, cite chat findings by conversation ID and shared-record findings by their source (PR #, ticket ID, chat permalink, error-tracker issue), and sanitize private context before any public output.

**Reply:** the brief, to the contract above.
