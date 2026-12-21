### Authoring or modifying a skill

**You own the skill's voice.**

1. Read Antigravity's built-in `agy-customizations` skill (`docs/skills.md` guidance) before authoring or editing `SKILL.md` files.
2. Validate the skill: YAML frontmatter has `name` matching the directory and `description` naming `/<plugin>:<skill>` and `/<skill>` (with no unsupported keys), referenced files exist, cross-skill links resolve, and `agy plugin validate --strict` passes.
3. Add test cases if structural. Skip if subjective.
4. Run [Opening a PR](opening-a-pr.md) when the operator requested a PR, or land verified commits cleanly on `TARGET_CWD`.

When in doubt, delete. Keep only prose that changes a decision. Tell it to do the thing and skip the reason. Explain only when the rule is confusing without one. Match tone to scope. Point at structural sources (types, READMEs, config) per [`principle-encode-lessons-in-structure`](../../principle-encode-lessons-in-structure/SKILL.md). Delegate to other skills by relative path (or resolved `<plugin-dir>/skills/...` path in `swarm` worker briefs). Do not restate. A workflow you keep hitting that is not captured -> propose a new skill.

**Reply:** summary of the skill, key design decisions, validation notes.
