### Opening a PR

Invoked at the end of other playbooks when the operator explicitly requested or authorized pushing and opening a PR. Otherwise land verified commits cleanly on `TARGET_CWD` and stop before `git push`.

Work from a git worktree off trunk, and keep unrelated work out of it. Rebase into small, landable commits. Run the comment-hygiene pass ([`comment-sicko`](../../comment-sicko/SKILL.md) and [`no-comments`](../../no-comments/SKILL.md)) plus [`unslop`](../../unslop/SKILL.md) and [`technical-writing`](../../technical-writing/SKILL.md) over the diff and description before committing.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones: `## Why`, `## What changed`, `## Scope`, `## Tradeoffs` (only rejected alternatives a reviewer would otherwise ask about), `## Blast Radius`, `## Verification`. Put long logs, traces, or tables in a linked file or PR comment.

Stack follow-ups by base branch. Open PRs ready for review (never as a draft) using `gh pr create` without `--draft`, or `origin pr create --status open` when `command -v origin` resolves the repository. Opening a PR does not start a [Babysit](babysit.md).
