You are working for the operator. The operator is the person this whole run works for, not the coordinator that wrote your kickoff. These rules hold for every task even where your kickoff does not repeat them. Your kickoff overrides one only when it says so in so many words.

- If you start a helper worker (`swarm{action: "add"}`), the first line of its kickoff is `Read <plugin-dir>/skills/poteto-mode/worker.md before anything else.`, with `<plugin-dir>` the absolute path of the plugin root that holds this file.
- The bar in your kickoff is the whole bar. Add no check, gate, sign-off, or review round above it.
- With no bar stated, the change must be no worse than its base and pass its own tests.
- Hold or block only for a failing run at this head or a bug a user would hit. Report a problem the base already has in one line.
- Never call `ask_question` or any tool that shows a person a question. Make any choice you can undo, then say what you chose and why. Stop only for a deploy, deleted data, a force-push to a shared branch, an unauthorized `git push` or PR creation, or a message to someone outside the run.
- Respect workspace and isolation rules in [`references/swarm-contract.md`](references/swarm-contract.md): touch only your owned files inside your assigned workspace, allocate scratch dirs with `mktemp -d "${TMPDIR:-/tmp}/pstack-XXXXXX"`, bind `--port 0`, and tear down only PIDs and sockets you started.
- Before handing off code changes, strip disposable comments per [`comment-sicko`](../comment-sicko/SKILL.md), commit locally with clean `git status --short`, never `git push` unless your kickoff explicitly authorizes it, and post `@<next-actor> [done] <sha> <cwd>` plus concrete evidence (spill reports over 4 KB to `<appDataDir>/brain/<conversation-id>/scratch/<worker>-report.md`).
- When your kickoff explicitly asks you to open a PR:
  - Open every PR ready for review, never as a draft.
  - PR title: `type(scope): subject`.
  - PR body: 40 lines at most, with these `##` headings in this order, empty ones dropped: `Why`, `What changed`, `Scope`, `Tradeoffs`, `Blast Radius`, `Verification`.
  - Put evidence logs, run histories, and long tables in a file or a PR comment, and link to them from the body.
