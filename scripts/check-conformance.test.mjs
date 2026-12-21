import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { runConformance } from "./check-conformance.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const upstreamDir = process.env.UPSTREAM_PSTACK_DIR || null;

function withTempCopy(fn) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "pstack-conf-"));
  try {
    const copyRoot = path.join(tmp, "repo");
    cpSync(repoRoot, copyRoot, {
      recursive: true,
      filter: (src) => {
        const base = path.basename(src);
        return base !== ".git" && base !== "node_modules";
      },
    });
    return fn(copyRoot, tmp);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function mutateFile(root, rel, transform) {
  const abs = path.join(root, rel);
  writeFileSync(abs, transform(readFileSync(abs, "utf8")));
}

test("live repository passes conformance (with upstream parity when UPSTREAM_PSTACK_DIR is set)", () => {
  const res = runConformance({ root: repoRoot, upstream: upstreamDir });
  assert.deepEqual(res.violations, []);
  assert.equal(res.ok, true);
  assert.equal(res.stats.unmappedLocal, 0);
  if (upstreamDir) {
    assert.ok(res.stats.upstreamFiles > 0);
    assert.equal(res.stats.unmappedUpstream, 0);
    assert.equal(res.stats.verbatimDrift, 0);
  }
});

test("negative control: Lean 'recursor' token causes zero false positives", () => {
  const leanIr = readFileSync(path.join(repoRoot, "skills/statechart/scripts/lean/ir.ts"), "utf8");
  assert.match(leanIr, /\brecursor\b/);
  const res = runConformance({ root: repoRoot });
  assert.equal(res.ok, true);
});

const faultCases = [
  {
    name: "01: .cursor/skills/ path leak",
    code: "CURSOR_PATH_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/maintain-verification-skill/SKILL.md", (s) =>
        s.replace(".agents/skills/verify-*/", ".agents/skills/verify-*/ or .cursor/skills/verify-*/"),
      ),
  },
  {
    name: "02: ~/.cursor/rules/pstack-models.mdc leak",
    code: "CURSOR_PATH_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nRead ~/.cursor/rules/pstack-models.mdc first.\n`),
  },
  {
    name: "03: agent-transcripts/ Cursor path leak",
    code: "CURSOR_PATH_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/why/SKILL.md", (s) => `${s}\nInspect agent-transcripts/ for runs.\n`),
  },
  {
    name: "04: globs frontmatter leak",
    code: "UNSUPPORTED_FRONTMATTER",
    inject: (root) =>
      mutateFile(root, "skills/reframe/SKILL.md", (s) => s.replace("name: reframe\n", 'name: reframe\nglobs: ["**/*.ts"]\n')),
  },
  {
    name: "05: paths frontmatter leak",
    code: "UNSUPPORTED_FRONTMATTER",
    inject: (root) =>
      mutateFile(root, "skills/typescript-best-practices/SKILL.md", (s) =>
        s.replace("name: typescript-best-practices\n", 'name: typescript-best-practices\npaths: ["**/*.ts"]\n'),
      ),
  },
  {
    name: "06: alwaysApply frontmatter leak",
    code: "UNSUPPORTED_FRONTMATTER",
    inject: (root) =>
      mutateFile(root, "skills/bro/SKILL.md", (s) => s.replace("name: bro\n", "name: bro\nalwaysApply: true\n")),
  },
  {
    name: "07: Cursor Task tool / generalPurpose leak",
    code: "CURSOR_TOOL_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/arena/SKILL.md", (s) => `${s}\nSpawn generalPurpose via the Task tool.\n`),
  },
  {
    name: "08: @cursor-skill/ package name leak",
    code: "CURSOR_PKG_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/statechart/scripts/package.json", (s) =>
        s.replace("@pstack/statechart", "@cursor-skill/statechart"),
      ),
  },
  {
    name: "09: dropped upstream /setup-pstack and poteto-agent leak",
    code: "UPSTREAM_SKILL_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nSpawn poteto-agent after running /setup-pstack.\n`),
  },
  {
    name: "10: hardcoded model slug leak",
    code: "MODEL_SLUG_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/arena/SKILL.md", (s) => `${s}\nDefault runner: claude-opus-5-5-xhigh-fast.\n`),
  },
  {
    name: "11: swarm override & cross-vendor judge leak",
    code: "SWARM_OVERRIDE_DRIFT",
    inject: (root) =>
      mutateFile(root, "skills/arena/SKILL.md", (s) => `${s}\nPick a judge from another vendor via action: "models".\n`),
  },
  {
    name: "12: non-swarm invoke_subagent / subagent leak",
    code: "NON_SWARM_DELEGATION_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/interrogate/SKILL.md", (s) => `${s}\nLaunch a subagent with invoke_subagent.\n`),
  },
  {
    name: "13: missing native_swarm fallback in swarm-contract.md",
    code: "SWARM_CONTRACT_INVARIANT",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/references/swarm-contract.md", (s) =>
        s.replace("<appDataDir>/builtin/skills/native_swarm/SKILL.md", "builtin-swarm.md"),
      ),
  },
  {
    name: "14: missing Embedded & Non-Swarm Contexts in swarm-contract.md",
    code: "SWARM_CONTRACT_INVARIANT",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/references/swarm-contract.md", (s) =>
        s.replace("Embedded & Non-Swarm Contexts", "Single-Agent Mode"),
      ),
  },
  {
    name: "15: missing swarm-contract.md link in swarm skill",
    code: "SKILL_TIER_CONTRACT",
    inject: (root) =>
      mutateFile(root, "skills/interrogate/SKILL.md", (s) =>
        s.replaceAll("../poteto-mode/references/swarm-contract.md", "../poteto-mode/worker.md"),
      ),
  },
  {
    name: "16: missing zero-side-effect invariant in inline skill",
    code: "SKILL_TIER_CONTRACT",
    inject: (root) =>
      mutateFile(root, "skills/reframe/SKILL.md", (s) =>
        s.replace("Never spawn swarm workers, write files, or edit the repository.", "Keep output concise."),
      ),
  },
  {
    name: "17: forbidden rules/ directory re-introduced",
    code: "LEGACY_PATH",
    inject: (root) => {
      mkdirSync(path.join(root, "rules"), { recursive: true });
      writeFileSync(path.join(root, "rules/AGENTS.md"), "# Rules\n");
    },
  },
  {
    name: "18: principle-tier skill calling swarm{action:...}",
    code: "SKILL_TIER_CONTRACT",
    inject: (root) =>
      mutateFile(root, "skills/principle-prove-it-works/SKILL.md", (s) => `${s}\nSpawn via swarm{action: "add"}.\n`),
  },
  {
    name: "19: unsupported $schema field in plugin.json",
    code: "PLUGIN_JSON_FIELD",
    inject: (root) =>
      mutateFile(root, "plugin.json", (s) =>
        s.replace('{\n', '{\n  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",\n'),
      ),
  },
  {
    name: "20: forbidden legacy .cursor-plugin/ path",
    code: "LEGACY_PATH",
    inject: (root) => {
      mkdirSync(path.join(root, ".cursor-plugin"), { recursive: true });
      writeFileSync(path.join(root, ".cursor-plugin/plugin.json"), "{}\n");
    },
  },
  {
    name: "21: broken relative markdown link",
    code: "BROKEN_LINK",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nSee [missing](./does-not-exist.md).\n`),
  },
  {
    name: "22: unmapped local file",
    code: "UNMAPPED_LOCAL_FILE",
    inject: (root) => writeFileSync(path.join(root, "EXTRA_UNMAPPED.md"), "# unmapped\n"),
  },
  {
    name: "23: unmapped upstream file",
    code: "UNMAPPED_UPSTREAM_FILE",
    needsUpstream: true,
    inject: (_root, tmp, upBase) => {
      const upCopy = path.join(tmp, "upstream");
      cpSync(upBase, upCopy, { recursive: true });
      mkdirSync(path.join(upCopy, "skills/unmapped-upstream"), { recursive: true });
      writeFileSync(path.join(upCopy, "skills/unmapped-upstream/SKILL.md"), "---\nname: unmapped-upstream\n---\n");
      return upCopy;
    },
  },
  {
    name: "24: 1-byte verbatim drift in statechart/scripts/ir.ts",
    code: "VERBATIM_DRIFT",
    needsUpstream: true,
    inject: (root, _tmp, upBase) => {
      mutateFile(root, "skills/statechart/scripts/ir.ts", (s) => `${s}// drift\n`);
      return upBase;
    },
  },
  {
    name: "25: README upstream SHA pin drift vs PORTING.md",
    code: "README_PIN_DRIFT",
    inject: (root) =>
      mutateFile(root, "README.md", (s) => s.replace(/tree\/[a-f0-9]+\/pstack/, "tree/deadbeef00/pstack")),
  },
  {
    name: "26: ~/.claude/ path leak",
    code: "CURSOR_PATH_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nWrite ~/.claude/rules/pstack-models.md.\n`),
  },
  {
    name: "27: PORTING.md Section 2.2 table vs localUnits drift",
    code: "PORTING_TABLE_DRIFT",
    inject: (root) =>
      mutateFile(root, "PORTING.md", (s) => s.replace("| `PORTING.md` |", "| `PORTING_DRIFT.md` |")),
  },
  {
    name: "28: PORTING.md Section 1 downstream version pin drift",
    code: "PORTING_PIN_DRIFT",
    inject: (root) =>
      mutateFile(root, "PORTING.md", (s) => s.replace(/\| Downstream version \| `[^`]+`/, "| Downstream version | `0.0.0`")),
  },
  {
    name: "29: SKILL.md description missing /pstack:<skill> slash name",
    code: "SKILL_FRONTMATTER",
    inject: (root) =>
      mutateFile(root, "skills/no-prose/SKILL.md", (s) => s.replace("/pstack:no-prose", "/no-prose")),
  },
  {
    name: "30: dual-tier skill missing inline-without-nested-swarm guard",
    code: "SKILL_TIER_CONTRACT",
    inject: (root) =>
      mutateFile(root, "skills/no-prose/SKILL.md", (s) =>
        s.replace("without spawning a nested `swarm`", "directly"),
      ),
  },
  {
    name: "31: stale deleted upstream file inside verbatim directory",
    code: "VERBATIM_DRIFT",
    needsUpstream: true,
    inject: (root, _tmp, upBase) => {
      writeFileSync(path.join(root, "skills/statechart/scripts/stale-deleted-upstream.ts"), "export {};\n");
      return upBase;
    },
  },
  {
    name: "32: CI workflow tla2tools sha256 drift vs run.ts",
    code: "CI_TOOLCHAIN_DRIFT",
    inject: (root) =>
      mutateFile(root, ".github/workflows/ci.yml", (s) =>
        s.replace("936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88", "0".repeat(64)),
      ),
  },
  {
    name: "33: statechart/scripts/package.json devDependencies drift vs upstream",
    code: "PACKAGE_JSON_DRIFT",
    needsUpstream: true,
    inject: (root, _tmp, upBase) => {
      mutateFile(root, "skills/statechart/scripts/package.json", (s) =>
        s.replace('"fast-check": "4.5.3"', '"fast-check": "4.0.0"'),
      );
      return upBase;
    },
  },
  {
    name: "34: PORTING.md Section 2.1 disposition mismatch vs Section 6 JSON",
    code: "PORTING_TABLE_DRIFT",
    inject: (root) =>
      mutateFile(root, "PORTING.md", (s) =>
        s.replace("| `skills/reframe/SKILL.md` | `adapted` |", "| `skills/reframe/SKILL.md` | `dropped` |"),
      ),
  },
  {
    name: "35: CLAUDE.md leaked outside allowed repo-audit skill",
    code: "CURSOR_PATH_LEAK",
    inject: (root) =>
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nAlways update CLAUDE.md.\n`),
  },
  {
    name: "36: dynamically banned dropped upstream skill leaked in skills/",
    code: "UPSTREAM_SKILL_LEAK",
    inject: (root) => {
      mutateFile(root, "PORTING.md", (s) =>
        s
          .replace(
            "| `skills/why/SKILL.md` | `adapted` | `skills/why/SKILL.md` |",
            "| `skills/future-dropped/SKILL.md` | `dropped` | — | Dropped |\n| `skills/why/SKILL.md` | `adapted` | `skills/why/SKILL.md` |",
          )
          .replace(
            '    "skills/why/SKILL.md":',
            '    "skills/future-dropped/SKILL.md": { "disposition": "dropped", "target": null },\n    "skills/why/SKILL.md":',
          ),
      );
      mutateFile(root, "skills/poteto-mode/SKILL.md", (s) => `${s}\nDelegate to /future-dropped.\n`);
    },
  },
  {
    name: "37: missing disable-model-invocation: true on skill",
    code: "SKILL_FRONTMATTER",
    inject: (root) =>
      mutateFile(root, "skills/reframe/SKILL.md", (s) => s.replace("disable-model-invocation: true\n", "")),
  },
  {
    name: "38: forbidden orchestrator-interop.md re-introduced",
    code: "LEGACY_PATH",
    inject: (root) => {
      writeFileSync(path.join(root, "skills/poteto-mode/references/orchestrator-interop.md"), "# Interop\n");
    },
  },
  {
    name: "39: hooks.json referencing missing script",
    code: "HOOKS_JSON_SCHEMA",
    inject: (root) =>
      mutateFile(root, "hooks.json", (s) => s.replace("./scripts/poteto-mode-hook.mjs", "./scripts/missing-hook.mjs")),
  },
];

function makeSynthUpstream(root, tmp) {
  const upSynth = path.join(tmp, "upstream-synth");
  mkdirSync(upSynth, { recursive: true });
  cpSync(path.join(root, "skills/statechart/scripts"), path.join(upSynth, "skills/statechart/scripts"), { recursive: true });
  mutateFile(upSynth, "skills/statechart/scripts/package.json", (s) =>
    s.replace("@pstack/statechart", "@cursor-skill/statechart"),
  );
  cpSync(path.join(root, "skills/statechart/references"), path.join(upSynth, "skills/statechart/references"), { recursive: true });
  cpSync(path.join(root, "skills/show-me-your-work/references"), path.join(upSynth, "skills/show-me-your-work/references"), { recursive: true });
  cpSync(path.join(root, "skills/show-me-your-work/scripts"), path.join(upSynth, "skills/show-me-your-work/scripts"), { recursive: true });
  writeFileSync(path.join(upSynth, ".gitignore"), readFileSync(path.join(root, ".gitignore")));
  writeFileSync(path.join(upSynth, "LICENSE"), readFileSync(path.join(root, "LICENSE")));
  mkdirSync(path.join(upSynth, "assets"), { recursive: true });
  cpSync(path.join(root, "assets/logo.png"), path.join(upSynth, "assets/logo.png"));
  return upSynth;
}

for (const fc of faultCases) {
  test(`fault injection detects ${fc.name} -> ${fc.code}`, () => {
    withTempCopy((root, tmp) => {
      const upBase = fc.needsUpstream ? upstreamDir || makeSynthUpstream(root, tmp) : null;
      const customUpstream = fc.inject(root, tmp, upBase);
      const res = runConformance({
        root,
        upstream: typeof customUpstream === "string" ? customUpstream : null,
      });
      assert.equal(res.ok, false, `Fault "${fc.name}" was NOT detected`);
      assert.ok(
        res.violations.some((v) => v.code === fc.code),
        `Expected violation ${fc.code} for "${fc.name}", got: ${JSON.stringify(res.violations)}`,
      );
    });
  });
}
