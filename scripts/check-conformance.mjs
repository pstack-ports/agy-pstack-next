#!/usr/bin/env node
import { accessSync, constants, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

const PLUGIN_JSON_ALLOWED_KEYS = new Set([
  "name",
  "displayName",
  "version",
  "description",
  "author",
  "homepage",
  "repository",
  "logo",
  "suggestedPrompts",
  "disabled",
]);

const UNSUPPORTED_FM_KEYS = /^(paths|alwaysApply|globs):/m;

const SWARM_OVERRIDE_PATTERNS = [
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bacross model families\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bcross-family\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\boverriding its default single-model rule\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bautonomous model\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /action:\s*["']models["']/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bswarm_monitor\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bswarm_narrator\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bplan\.json\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bopen_board\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\banother vendor\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bvendor other than\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bdifferent model family\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bother vendor['’]s model\b/i },
  { code: "SWARM_OVERRIDE_DRIFT", re: /\bcross-vendor\b/i },
];

const CLAUDE_MD_ALLOWED_FILES = new Set(["skills/no-prose/SKILL.md"]);

const LEAK_RULES = [
  { code: "CURSOR_PATH_LEAK", re: /~\/\.cursor\b/g },
  { code: "CURSOR_PATH_LEAK", re: /~\/\.claude\b/g },
  { code: "CURSOR_PATH_LEAK", re: /\.cursor(?:\/|-plugin)/g },
  { code: "CURSOR_PATH_LEAK", re: /\bpstack-models\.mdc\b/g },
  { code: "CURSOR_PATH_LEAK", re: /\bpstack-models\.md\b/g },
  { code: "CURSOR_PATH_LEAK", re: /\bagent-transcripts\//g },
  { code: "CURSOR_BRAND_LEAK", re: /\bcursor\b/gi },
  { code: "CURSOR_PKG_LEAK", re: /@cursor-skill\//g },
  {
    code: "CURSOR_TOOL_LEAK",
    re: /\b(?:Task tool|Agent tool|generalPurpose|AskQuestion|SendMessage|TeamCreate|subagent_type)\b|isolation:\s*["']worktree["']/g,
  },
  {
    code: "MODEL_SLUG_LEAK",
    re: /\b(?:claude-opus-[a-z0-9-]+|claude-fable-[a-z0-9-]+|gemini-4-[a-z0-9-]+|gpt-5[a-z0-9.-]*|inherit-parent)\b/g,
  },
];

function buildUpstreamSkillLeakRe(manifest) {
  const activeSkills = new Set(Object.keys(manifest.skills ?? {}));
  const bannedSlashes = new Set();
  for (const [unit, spec] of Object.entries(manifest.upstreamUnits ?? {})) {
    const m = unit.match(/^skills\/([a-z0-9-]+)\//);
    if (!m) continue;
    const name = m[1];
    if (name === "swarm" || activeSkills.has(name)) continue;
    if (spec?.disposition !== "adapted" && spec?.disposition !== "verbatim") {
      bannedSlashes.add(name);
    }
  }
  const bareLegacy = "poteto-agent|setup-pstack|bugbot-triage|cursor-team-kit";
  const slashBanned = [...bannedSlashes, "crucible", "understand"];
  const slashAlt = [...new Set(slashBanned)].sort((a, b) => b.length - a.length).join("|");
  const pattern = slashAlt ? `\\/(?:${slashAlt})\\b|\\b(?:${bareLegacy})\\b` : `\\b(?:${bareLegacy})\\b`;
  return new RegExp(pattern, "g");
}

function normalizeTarget(raw) {
  if (raw === null || raw === undefined) return null;
  if (Array.isArray(raw)) {
    const clean = [...new Set(raw.map((s) => String(s).trim()).filter(Boolean))].sort();
    return clean.length === 0 ? null : clean.length === 1 ? clean[0] : clean;
  }
  const s = String(raw).trim();
  return s.length === 0 ? null : s;
}

function targetsEqual(a, b) {
  return JSON.stringify(normalizeTarget(a)) === JSON.stringify(normalizeTarget(b));
}

function canonicalJson(val) {
  if (Array.isArray(val)) return val.map(canonicalJson);
  if (val && typeof val === "object") {
    return Object.fromEntries(
      Object.keys(val)
        .sort()
        .map((k) => [k, canonicalJson(val[k])]),
    );
  }
  return val;
}

const NON_SWARM_DELEGATION_RE = /\b(?:invoke_subagent|run_workflow|subagent|sub-agent)\b/gi;

function walkFiles(dir, baseDir = dir, ignoreDirs = new Set([".git", "node_modules"])) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    if (entry.isDirectory()) {
      out.push(...walkFiles(join(dir, entry.name), baseDir, ignoreDirs));
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      if (entry.name === ".DS_Store" || entry.name.endsWith(".log")) continue;
      out.push(relative(baseDir, join(dir, entry.name)).replaceAll("\\", "/"));
    }
  }
  return out.sort();
}

function longestPrefixRule(relPath, unitMap) {
  let bestKey = null;
  for (const key of Object.keys(unitMap)) {
    const matches = key.endsWith("/") ? relPath.startsWith(key) : relPath === key;
    if (matches && (bestKey === null || key.length > bestKey.length)) {
      bestKey = key;
    }
  }
  return bestKey;
}

function parsePortingContract(root) {
  const portingPath = join(root, "PORTING.md");
  if (!existsSync(portingPath)) {
    return { error: { code: "MANIFEST_PARSE", file: "PORTING.md", detail: "PORTING.md is missing" } };
  }
  const text = readFileSync(portingPath, "utf8");
  const block = text.match(
    /<!--\s*porting-manifest:start\s*-->\s*```json\s*([\s\S]*?)\s*```\s*<!--\s*porting-manifest:end\s*-->/,
  );
  if (!block) {
    return {
      error: {
        code: "MANIFEST_PARSE",
        file: "PORTING.md",
        detail: "Missing <!-- porting-manifest:start --> ```json ... ``` <!-- porting-manifest:end --> block",
      },
    };
  }
  let manifest;
  try {
    manifest = JSON.parse(block[1]);
  } catch (err) {
    return {
      error: {
        code: "MANIFEST_PARSE",
        file: "PORTING.md",
        detail: `Invalid JSON in porting manifest: ${err.message}`,
      },
    };
  }
  return { text, manifest };
}

function extractSection21Rows(portingText) {
  const secMatch = portingText.match(/### 2\.1 Upstream Units\s+([\s\S]*?)(?:\n### |\n---)/);
  if (!secMatch) return new Map();
  const rows = new Map();
  for (const line of secMatch[1].split(/\r?\n/)) {
    const m = line.match(/^\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|/);
    if (!m || m[1] === "Upstream Unit") continue;
    const unit = m[1];
    const disposition = m[2];
    const targetCell = m[3].trim();
    let target = null;
    if (targetCell !== "—" && targetCell !== "-") {
      const codeTargets = [...targetCell.matchAll(/`([^`]+)`/g)].map((x) => x[1]);
      target = normalizeTarget(codeTargets.length > 0 ? codeTargets : targetCell);
    }
    rows.set(unit, { disposition, target });
  }
  return rows;
}

function extractTableSectionUnits(portingText, headingRegex, firstHeaderCell) {
  const secMatch = portingText.match(headingRegex);
  if (!secMatch) return new Set();
  const units = new Set();
  for (const line of secMatch[1].split(/\r?\n/)) {
    const m = line.match(/^\|\s*`([^`]+)`\s*\|/);
    if (m && m[1] !== firstHeaderCell) units.add(m[1]);
  }
  return units;
}

function extractReadmeSkills(readmeText) {
  const skills = new Set();
  for (const line of readmeText.split(/\r?\n/)) {
    const m = line.match(/^\|\s*\[`\/([a-z0-9-]+)`\]\(\.\/skills\/\1\/SKILL\.md\)\s*\|/);
    if (m) skills.add(m[1]);
  }
  return skills;
}

function sanitizeForLeakScan(relPath, text, manifest) {
  if (relPath === "README.md") {
    const sha = manifest.upstream?.lastPstackCommit ?? "";
    const pinUrlRe = new RegExp(`https://github\\.com/cursor/plugins/tree/${sha}/pstack`, "g");
    return text.replace(pinUrlRe, "UPSTREAM_PIN_URL");
  }
  if (relPath === "skills/poteto-mode/references/swarm-contract.md") {
    return text.replace(/Never bypass `swarm` with `invoke_subagent` or `run_workflow`[^\n.]*\./g, "Never bypass swarm.");
  }
  return text;
}

export function runConformance({ root, upstream = null, pluginsJson = null }) {
  const violations = [];
  const push = (v) => violations.push(v);

  const parsed = parsePortingContract(root);
  if (parsed.error) {
    push(parsed.error);
    return { ok: false, violations, stats: {} };
  }
  const { text: portingText, manifest } = parsed;

  if (
    !manifest ||
    manifest.schemaVersion !== 1 ||
    typeof manifest.upstream?.lastPstackCommit !== "string" ||
    !/^[0-9a-f]{7,12}$/.test(manifest.upstream.lastPstackCommit) ||
    typeof manifest.upstream?.headChecked !== "string" ||
    !/^[0-9a-f]{7,12}$/.test(manifest.upstream.headChecked) ||
    typeof manifest.upstream?.version !== "string" ||
    !manifest.skills ||
    !manifest.upstreamUnits ||
    !Array.isArray(manifest.localUnits)
  ) {
    push({
      code: "MANIFEST_PARSE",
      file: "PORTING.md",
      detail: "Manifest missing required schemaVersion, 7-12 char upstream SHAs, version, skills, upstreamUnits, or localUnits",
    });
    return { ok: false, violations, stats: {} };
  }

  // 1. PORTING.md table vs JSON parity (keys, dispositions, and targets)
  const tableRows21 = extractSection21Rows(portingText);
  const manifestUnitKeys = new Set(Object.keys(manifest.upstreamUnits));
  for (const k of manifestUnitKeys) {
    const row = tableRows21.get(k);
    if (!row) {
      push({ code: "PORTING_TABLE_DRIFT", file: "PORTING.md", detail: `Manifest unit "${k}" missing from Section 2.1 table` });
      continue;
    }
    const spec = manifest.upstreamUnits[k];
    if (row.disposition !== spec.disposition) {
      push({
        code: "PORTING_TABLE_DRIFT",
        file: "PORTING.md",
        detail: `Section 2.1 disposition for "${k}" is "${row.disposition}", expected "${spec.disposition}"`,
      });
    }
    if (!targetsEqual(row.target, spec.target)) {
      push({
        code: "PORTING_TABLE_DRIFT",
        file: "PORTING.md",
        detail: `Section 2.1 target for "${k}" (${JSON.stringify(row.target)}) !== manifest (${JSON.stringify(normalizeTarget(spec.target))})`,
      });
    }
  }
  for (const k of tableRows21.keys()) {
    if (!manifestUnitKeys.has(k)) {
      push({ code: "PORTING_TABLE_DRIFT", file: "PORTING.md", detail: `Table unit "${k}" missing from JSON manifest` });
    }
  }
  const tableLocalUnits = extractTableSectionUnits(
    portingText,
    /### 2\.2 Downstream-Only \(`agy-native`\) Units\s+([\s\S]*?)(?:\n### |\n---)/,
    "Local Unit",
  );
  const manifestLocalKeys = new Set(manifest.localUnits);
  for (const k of manifestLocalKeys) {
    if (!tableLocalUnits.has(k)) {
      push({ code: "PORTING_TABLE_DRIFT", file: "PORTING.md", detail: `Manifest localUnit "${k}" missing from Section 2.2 table` });
    }
  }
  for (const k of tableLocalUnits) {
    if (!manifestLocalKeys.has(k)) {
      push({ code: "PORTING_TABLE_DRIFT", file: "PORTING.md", detail: `Section 2.2 table unit "${k}" missing from manifest.localUnits` });
    }
  }

  // 1b. PORTING.md header pin + Section 1 table pin vs manifest & plugin.json
  const expectedPinUrl = `https://github.com/cursor/plugins/tree/${manifest.upstream.lastPstackCommit}/pstack`;
  const introLine = portingText.split(/\r?\n/)[2] ?? "";
  if (!introLine.includes(expectedPinUrl) || !introLine.includes(`\`${manifest.upstream.version}\``)) {
    push({
      code: "PORTING_PIN_DRIFT",
      file: "PORTING.md",
      line: 3,
      detail: `PORTING.md intro line must cite ${expectedPinUrl} and \`${manifest.upstream.version}\``,
    });
  }
  const sec1Match = portingText.match(/## 1\. Upstream Sync State[\s\S]*?(?=\n### |\n---)/)?.[0] ?? "";
  if (
    !sec1Match.includes(`\`${manifest.upstream.lastPstackCommit}\``) ||
    !sec1Match.includes(`\`${manifest.upstream.version}\``) ||
    (manifest.upstream.headChecked !== manifest.upstream.lastPstackCommit &&
      !sec1Match.includes(`\`${manifest.upstream.headChecked}\``))
  ) {
    push({
      code: "PORTING_PIN_DRIFT",
      file: "PORTING.md",
      detail: `Section 1 table must cite \`${manifest.upstream.lastPstackCommit}\`, \`${manifest.upstream.headChecked}\`, and \`${manifest.upstream.version}\``,
    });
  }

  // 2. README pin & skills table parity
  const readmePath = join(root, "README.md");
  const readmeText = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  const expectedUrl = `https://github.com/cursor/plugins/tree/${manifest.upstream.lastPstackCommit}/pstack`;
  if (!readmeText.includes(expectedUrl) || !readmeText.includes(`\`${manifest.upstream.version}\``)) {
    push({
      code: "README_PIN_DRIFT",
      file: "README.md",
      detail: `README.md must cite ${expectedUrl} and version \`${manifest.upstream.version}\``,
    });
  }
  const readmeSkills = extractReadmeSkills(readmeText);
  const expectedSkills = Object.keys(manifest.skills).sort();
  if (JSON.stringify([...readmeSkills].sort()) !== JSON.stringify(expectedSkills)) {
    push({
      code: "README_SKILLS_DRIFT",
      file: "README.md",
      detail: `README.md Skills table [${[...readmeSkills].sort().join(", ")}] !== manifest [${expectedSkills.join(", ")}]`,
    });
  }

  // 3. Forbidden legacy paths, scripts dirs, executables
  for (const legacy of manifest.forbiddenLegacyPaths ?? []) {
    if (existsSync(join(root, legacy))) {
      push({ code: "LEGACY_PATH", file: legacy, detail: `Forbidden legacy path exists: ${legacy}` });
    }
  }
  const allowedScriptsDirs = new Set(manifest.allowedSkillScriptsDirs ?? []);
  const checkScriptsWalk = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const abs = join(dir, entry.name);
      const rel = relative(root, abs).replaceAll("\\", "/");
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      if (entry.name === "scripts" && rel.startsWith("skills/") && !allowedScriptsDirs.has(rel)) {
        push({ code: "UNEXPECTED_SCRIPTS_DIR", file: rel, detail: `Unexpected scripts directory: ${rel}` });
        continue;
      }
      checkScriptsWalk(abs);
    }
  };
  checkScriptsWalk(join(root, "skills"));

  for (const exe of manifest.executableFiles ?? []) {
    const abs = join(root, exe);
    try {
      accessSync(abs, constants.X_OK);
    } catch {
      push({ code: "NON_EXECUTABLE_SCRIPT", file: exe, detail: `${exe} must exist and be executable` });
    }
  }

  // 4. plugin.json validation
  const pluginJsonPath = join(root, "plugin.json");
  let pluginJson = null;
  try {
    pluginJson = JSON.parse(readFileSync(pluginJsonPath, "utf8"));
  } catch (err) {
    push({ code: "PLUGIN_JSON_SCHEMA", file: "plugin.json", detail: `Invalid plugin.json: ${err.message}` });
  }
  if (pluginJson) {
    if (!sec1Match.includes(`\`${pluginJson.version}\``)) {
      push({
        code: "PORTING_PIN_DRIFT",
        file: "PORTING.md",
        detail: `Section 1 table Downstream version must cite \`${pluginJson.version}\``,
      });
    }
    for (const k of Object.keys(pluginJson)) {
      if (!PLUGIN_JSON_ALLOWED_KEYS.has(k)) {
        push({ code: "PLUGIN_JSON_FIELD", file: "plugin.json", detail: `Unsupported top-level key "${k}"` });
      }
    }
    if (typeof pluginJson.name !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pluginJson.name)) {
      push({ code: "PLUGIN_JSON_FIELD", file: "plugin.json", detail: `Invalid kebab-case name "${pluginJson.name}"` });
    }
    if (typeof pluginJson.version !== "string" || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(pluginJson.version)) {
      push({ code: "PLUGIN_JSON_FIELD", file: "plugin.json", detail: `Invalid semver version "${pluginJson.version}"` });
    }
    if (pluginJson.logo !== undefined) {
      if (
        typeof pluginJson.logo !== "string" ||
        !/\.(?:png|svg|jpg|jpeg|webp)$/.test(pluginJson.logo) ||
        !existsSync(join(root, pluginJson.logo))
      ) {
        push({ code: "PLUGIN_JSON_FIELD", file: "plugin.json", detail: `Invalid or missing logo "${pluginJson.logo}"` });
      }
    }
    if (pluginJson.suggestedPrompts !== undefined) {
      if (
        !Array.isArray(pluginJson.suggestedPrompts) ||
        pluginJson.suggestedPrompts.length < 1 ||
        pluginJson.suggestedPrompts.length > 3 ||
        pluginJson.suggestedPrompts.some((s) => typeof s !== "string" || s.trim().length === 0)
      ) {
        push({ code: "PLUGIN_JSON_FIELD", file: "plugin.json", detail: "suggestedPrompts must contain 1..3 non-empty strings" });
      }
    }
  }

  // 4b. Root hooks.json validation
  const hooksJsonPath = join(root, "hooks.json");
  if (!existsSync(hooksJsonPath)) {
    push({ code: "HOOKS_JSON_SCHEMA", file: "hooks.json", detail: "Root hooks.json must exist" });
  } else {
    try {
      const hooksJson = JSON.parse(readFileSync(hooksJsonPath, "utf8"));
      const preInv = hooksJson?.["poteto-mode-compaction"]?.PreInvocation;
      if (!Array.isArray(preInv) || preInv.length === 0) {
        push({
          code: "HOOKS_JSON_SCHEMA",
          file: "hooks.json",
          detail: 'hooks.json must define "poteto-mode-compaction".PreInvocation handlers',
        });
      } else {
        for (const h of preInv) {
          if (typeof h?.command !== "string" || !h.command.trim()) {
            push({ code: "HOOKS_JSON_SCHEMA", file: "hooks.json", detail: "PreInvocation handler missing command" });
            continue;
          }
          for (const m of h.command.matchAll(/(?:\.\/)(scripts\/[^\s"']+)/g)) {
            if (!existsSync(join(root, m[1]))) {
              push({ code: "HOOKS_JSON_SCHEMA", file: "hooks.json", detail: `Referenced hook script missing: ${m[1]}` });
            }
          }
        }
      }
    } catch (err) {
      push({ code: "HOOKS_JSON_SCHEMA", file: "hooks.json", detail: `Invalid hooks.json: ${err.message}` });
    }
  }

  // 5. Skill inventory, frontmatter, and tier contract
  const skillsDir = join(root, "skills");
  const actualSkills = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];
  if (JSON.stringify(actualSkills) !== JSON.stringify(expectedSkills)) {
    push({
      code: "SKILL_INVENTORY_MISMATCH",
      file: "skills",
      detail: `Expected [${expectedSkills.join(", ")}], found [${actualSkills.join(", ")}]`,
    });
  }

  const pluginName = pluginJson?.name ?? "pstack";
  for (const dir of actualSkills) {
    const relSkill = `skills/${dir}/SKILL.md`;
    const skillPath = join(root, relSkill);
    if (!existsSync(skillPath)) {
      push({ code: "SKILL_FRONTMATTER", file: relSkill, detail: "Missing SKILL.md" });
      continue;
    }
    const content = readFileSync(skillPath, "utf8");
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    if (!fmMatch) {
      push({ code: "SKILL_FRONTMATTER", file: relSkill, line: 1, detail: "Missing YAML frontmatter" });
      continue;
    }
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name:\s*(.+)$/m)?.[1]?.trim();
    if (nameMatch !== dir) {
      push({ code: "SKILL_FRONTMATTER", file: relSkill, detail: `name "${nameMatch}" !== "${dir}"` });
    }
    const descBlock = fm.match(/^description:\s*(?:>-?\s*\r?\n((?:\s+.*\r?\n?)+)|(.+))$/m);
    const desc = (descBlock?.[1] ?? descBlock?.[2] ?? "").replace(/\s+/g, " ").trim();
    if (!desc) {
      push({ code: "SKILL_FRONTMATTER", file: relSkill, detail: "Missing description" });
    } else if (!desc.includes(`/${pluginName}:${dir}`) || !desc.includes(`/${dir}`)) {
      push({
        code: "SKILL_FRONTMATTER",
        file: relSkill,
        detail: `description must name /${pluginName}:${dir} and /${dir}`,
      });
    }
    const badFm = fm.match(UNSUPPORTED_FM_KEYS);
    if (badFm) {
      push({ code: "UNSUPPORTED_FRONTMATTER", file: relSkill, detail: `Unsupported frontmatter key "${badFm[1]}"` });
    }
    const expectDisableModelInvocation = manifest.skills[dir]?.allowModelInvocation !== true;
    const hasDisableModelInvocation = /^disable-model-invocation:\s*true$/m.test(fm);
    if (expectDisableModelInvocation && !hasDisableModelInvocation) {
      push({
        code: "SKILL_FRONTMATTER",
        file: relSkill,
        detail: 'Missing "disable-model-invocation: true" (required to match upstream explicit-invocation contract)',
      });
    } else if (!expectDisableModelInvocation && hasDisableModelInvocation) {
      push({
        code: "SKILL_FRONTMATTER",
        file: relSkill,
        detail: 'Unexpected "disable-model-invocation: true" when allowModelInvocation is enabled',
      });
    }
    if (upstream) {
      const upSkillPath = join(upstream, relSkill);
      if (existsSync(upSkillPath)) {
        const upContent = readFileSync(upSkillPath, "utf8");
        const upFm = upContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1] ?? "";
        const upHasDmi = /^disable-model-invocation:\s*true$/m.test(upFm);
        if (upHasDmi !== hasDisableModelInvocation) {
          push({
            code: "SKILL_FRONTMATTER",
            file: relSkill,
            detail: `disable-model-invocation (${hasDisableModelInvocation}) !== upstream (${upHasDmi})`,
          });
        }
      }
    }

    const tier = manifest.skills[dir]?.tier;
    const expectedRef = dir === "poteto-mode" ? "references/swarm-contract.md" : "../poteto-mode/references/swarm-contract.md";
    if (tier === "swarm") {
      if (!content.includes(`(${expectedRef})`)) {
        push({ code: "SKILL_TIER_CONTRACT", file: relSkill, detail: `Swarm skill must link (${expectedRef})` });
      }
    } else if (tier === "dual") {
      if (!content.includes(`(${expectedRef})`)) {
        push({ code: "SKILL_TIER_CONTRACT", file: relSkill, detail: `Dual skill must link (${expectedRef})` });
      }
      if (!/inline/i.test(content) || !/without spawning a nested `swarm`|nested `swarm`/i.test(content)) {
        push({
          code: "SKILL_TIER_CONTRACT",
          file: relSkill,
          detail: "Dual skill must document inline execution without spawning a nested swarm",
        });
      }
    } else if (tier === "inline") {
      if (!content.includes("Never spawn swarm workers, write files, or edit the repository.")) {
        push({
          code: "SKILL_TIER_CONTRACT",
          file: relSkill,
          detail: 'Inline skill must include "Never spawn swarm workers, write files, or edit the repository."',
        });
      }
      if (/swarm\{\s*action\s*:/i.test(content)) {
        push({ code: "SKILL_TIER_CONTRACT", file: relSkill, detail: "Inline skill must not call swarm{action:...}" });
      }
    } else if (tier === "principle") {
      if (/swarm\{\s*action\s*:/i.test(content)) {
        push({ code: "SKILL_TIER_CONTRACT", file: relSkill, detail: "Principle skill must not call swarm{action:...}" });
      }
    } else {
      push({ code: "SKILL_INVENTORY_MISMATCH", file: relSkill, detail: `Unknown skill tier "${tier}"` });
    }
  }

  // 7. Swarm contract & interop invariants
  const swarmContractRel = "skills/poteto-mode/references/swarm-contract.md";
  const swarmContractPath = join(root, swarmContractRel);
  if (!existsSync(swarmContractPath)) {
    push({ code: "SWARM_CONTRACT_INVARIANT", file: swarmContractRel, detail: "Missing swarm-contract.md" });
  } else {
    const sc = readFileSync(swarmContractPath, "utf8");
    for (const req of [
      "<appDataDir>/builtin/skills/native_swarm/SKILL.md",
      "Embedded & Non-Swarm Contexts",
      "Cross-Orchestrator Interop",
      "swarm_pane",
    ]) {
      if (!sc.includes(req)) {
        push({ code: "SWARM_CONTRACT_INVARIANT", file: swarmContractRel, detail: `Missing required reference "${req}"` });
      }
    }
  }

  // 8. Broken relative links across markdown files
  const allLocalFiles = walkFiles(root);
  const mdFiles = allLocalFiles.filter((f) => f === "README.md" || f === "PORTING.md" || f.startsWith("skills/")).filter((f) => f.endsWith(".md") && !f.includes("/scripts/test/"));
  for (const rel of mdFiles) {
    const text = readFileSync(join(root, rel), "utf8");
    for (const m of text.matchAll(/\]\((?!https?:|mailto:|file:|customization:)([^)#]+)(?:#[^)]*)?\)/g)) {
      const target = resolve(dirname(join(root, rel)), m[1]);
      if (!existsSync(target)) {
        push({ code: "BROKEN_LINK", file: rel, detail: `Broken relative link "${m[1]}"` });
      }
    }
  }

  // 9. Leak & drift scans across plugin.json, README.md, skills/**/*.md, statechart/scripts/package.json
  const upstreamSkillLeakRe = buildUpstreamSkillLeakRe(manifest);
  const scanTargets = [
    "plugin.json",
    "skills/statechart/scripts/package.json",
    ...mdFiles.filter((f) => f !== "PORTING.md"),
  ];
  for (const rel of scanTargets) {
    const abs = join(root, rel);
    if (!existsSync(abs)) continue;
    const raw = readFileSync(abs, "utf8");
    const sanitized = sanitizeForLeakScan(rel, raw, manifest);
    const lines = sanitized.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const rule of LEAK_RULES) {
        rule.re.lastIndex = 0;
        const m = rule.re.exec(line);
        if (m) {
          push({ code: rule.code, file: rel, line: idx + 1, detail: `Matched "${m[0]}"` });
        }
      }
      upstreamSkillLeakRe.lastIndex = 0;
      const upSkillHit = upstreamSkillLeakRe.exec(line);
      if (upSkillHit) {
        push({ code: "UPSTREAM_SKILL_LEAK", file: rel, line: idx + 1, detail: `Matched "${upSkillHit[0]}"` });
      }
      if (!CLAUDE_MD_ALLOWED_FILES.has(rel) && /\bCLAUDE\.md\b/.test(line)) {
        push({ code: "CURSOR_PATH_LEAK", file: rel, line: idx + 1, detail: 'Matched "CLAUDE.md" outside allowed repo-audit skill' });
      }
      for (const rule of SWARM_OVERRIDE_PATTERNS) {
        const m = line.match(rule.re);
        if (m) {
          push({ code: rule.code, file: rel, line: idx + 1, detail: `Matched "${m[0]}"` });
        }
      }
      if (rel.startsWith("skills/") && rel.endsWith(".md")) {
        NON_SWARM_DELEGATION_RE.lastIndex = 0;
        const m = NON_SWARM_DELEGATION_RE.exec(line);
        if (m) {
          push({ code: "NON_SWARM_DELEGATION_LEAK", file: rel, line: idx + 1, detail: `Matched "${m[0]}"` });
        }
      }
    });
  }

  // 9b. CI workflow <-> statechart/scripts/run.ts toolchain parity
  const runTsPath = join(root, "skills/statechart/scripts/run.ts");
  const ciYmlPath = join(root, ".github/workflows/ci.yml");
  if (existsSync(runTsPath) && existsSync(ciYmlPath)) {
    const runTsText = readFileSync(runTsPath, "utf8");
    const ciYmlText = readFileSync(ciYmlPath, "utf8");
    const tlcRunMatch = runTsText.match(/tla2tools\.jar,checksum=sha256:([0-9a-f]{64})\]@([0-9.]+)/);
    const javaRunMatch = runTsText.match(/JAVA_TOOL\s*=\s*"java@temurin-(\d+)"/);
    const javaCiMatch = ciYmlText.match(/java-version:\s*"(\d+)"/);
    const tlcVerCiMatch = ciYmlText.match(/tla2tools-([0-9.]+)\.jar/);
    const tlcShaCiMatch = ciYmlText.match(/([0-9a-f]{64})\s+\$HOME\/\.cache\/tla2tools\/tla2tools-([0-9.]+)\.jar/);
    if (!tlcRunMatch || !javaRunMatch || !javaCiMatch || !tlcVerCiMatch || !tlcShaCiMatch) {
      push({
        code: "CI_TOOLCHAIN_DRIFT",
        file: ".github/workflows/ci.yml",
        detail: "Could not parse Java/tla2tools pins across run.ts and .github/workflows/ci.yml",
      });
    } else {
      if (javaRunMatch[1] !== javaCiMatch[1]) {
        push({
          code: "CI_TOOLCHAIN_DRIFT",
          file: ".github/workflows/ci.yml",
          detail: `CI java-version "${javaCiMatch[1]}" !== run.ts JAVA_TOOL temurin-${javaRunMatch[1]}`,
        });
      }
      if (tlcRunMatch[2] !== tlcVerCiMatch[1] || tlcRunMatch[2] !== tlcShaCiMatch[2] || tlcRunMatch[1] !== tlcShaCiMatch[1]) {
        push({
          code: "CI_TOOLCHAIN_DRIFT",
          file: ".github/workflows/ci.yml",
          detail: `CI tla2tools (${tlcVerCiMatch[1]}, ${tlcShaCiMatch[1].slice(0, 12)}) !== run.ts (${tlcRunMatch[2]}, ${tlcRunMatch[1].slice(0, 12)})`,
        });
      }
    }
  }

  // 10. Local file coverage (100% of tracked/working files mapped)
  const localSet = new Set(manifest.localUnits);
  const adaptedOrVerbatimTargets = Object.values(manifest.upstreamUnits)
    .filter((v) => v.disposition === "adapted" || v.disposition === "verbatim")
    .flatMap((v) => (Array.isArray(v.target) ? v.target : v.target ? [v.target] : []));

  let unmappedLocal = 0;
  for (const rel of allLocalFiles) {
    if (localSet.has(rel)) continue;
    const covered = adaptedOrVerbatimTargets.some((t) => (t.endsWith("/") ? rel.startsWith(t) : rel === t));
    if (!covered) {
      unmappedLocal++;
      push({ code: "UNMAPPED_LOCAL_FILE", file: rel, detail: `Local file "${rel}" has no mapping in PORTING.md manifest` });
    }
  }

  // 11. Upstream coverage + bidirectional verbatim parity + package.json parity when --upstream is provided
  let upstreamCount = 0;
  let unmappedUpstream = 0;
  let verbatimCount = 0;
  let verbatimDrift = 0;
  if (upstream) {
    const upFiles = walkFiles(upstream);
    upstreamCount = upFiles.length;
    const matchedCounts = new Map(Object.keys(manifest.upstreamUnits).map((k) => [k, 0]));
    const expectedVerbatimDest = new Set();
    for (const rel of upFiles) {
      const key = longestPrefixRule(rel, manifest.upstreamUnits);
      if (!key) {
        unmappedUpstream++;
        push({ code: "UNMAPPED_UPSTREAM_FILE", file: rel, detail: `Upstream file "${rel}" is unmapped in PORTING.md` });
        continue;
      }
      matchedCounts.set(key, (matchedCounts.get(key) ?? 0) + 1);
      const spec = manifest.upstreamUnits[key];
      if (spec.disposition === "verbatim") {
        verbatimCount++;
        const destRel = key.endsWith("/") ? `${spec.target}${rel.slice(key.length)}` : spec.target;
        expectedVerbatimDest.add(destRel);
        const upAbs = join(upstream, rel);
        const loAbs = join(root, destRel);
        if (!existsSync(loAbs)) {
          verbatimDrift++;
          push({ code: "VERBATIM_DRIFT", file: destRel, detail: `Missing verbatim target for upstream "${rel}"` });
        } else {
          const upBuf = readFileSync(upAbs);
          const loBuf = readFileSync(loAbs);
          if (!upBuf.equals(loBuf)) {
            verbatimDrift++;
            push({ code: "VERBATIM_DRIFT", file: destRel, detail: `Byte mismatch vs upstream "${rel}"` });
          }
          const upMode = statSync(upAbs).mode & 0o111;
          const loMode = statSync(loAbs).mode & 0o111;
          if (Boolean(upMode) !== Boolean(loMode)) {
            verbatimDrift++;
            push({ code: "VERBATIM_DRIFT", file: destRel, detail: `Executable bit mismatch vs upstream "${rel}"` });
          }
        }
      }
    }
    // Reverse deletion check: fail if a local file under a verbatim directory no longer exists upstream
    for (const rel of allLocalFiles) {
      if (localSet.has(rel)) continue;
      const key = longestPrefixRule(rel, manifest.upstreamUnits);
      if (!key) continue;
      const spec = manifest.upstreamUnits[key];
      if (spec?.disposition === "verbatim" && !expectedVerbatimDest.has(rel)) {
        verbatimDrift++;
        push({
          code: "VERBATIM_DRIFT",
          file: rel,
          detail: `Stale local file inside verbatim unit "${key}" no longer exists upstream`,
        });
      }
    }
    // package.json parity modulo name
    const pkgRel = "skills/statechart/scripts/package.json";
    const upPkgPath = join(upstream, pkgRel);
    const loPkgPath = join(root, pkgRel);
    if (existsSync(upPkgPath) && existsSync(loPkgPath)) {
      try {
        const upPkg = JSON.parse(readFileSync(upPkgPath, "utf8"));
        const loPkg = JSON.parse(readFileSync(loPkgPath, "utf8"));
        const expectedPkgName = `@${pluginJson?.name ?? "pstack"}/statechart`;
        if (loPkg.name !== expectedPkgName) {
          push({
            code: "PACKAGE_JSON_DRIFT",
            file: pkgRel,
            detail: `Expected name "${expectedPkgName}", got "${loPkg.name}"`,
          });
        } else {
          const expectedPkg = canonicalJson({ ...upPkg, name: expectedPkgName });
          if (JSON.stringify(expectedPkg) !== JSON.stringify(canonicalJson(loPkg))) {
            push({
              code: "PACKAGE_JSON_DRIFT",
              file: pkgRel,
              detail: `${pkgRel} drifted from upstream (only "name" may differ)`,
            });
          }
        }
      } catch (err) {
        push({ code: "PACKAGE_JSON_DRIFT", file: pkgRel, detail: `Invalid JSON: ${err.message}` });
      }
    }
    for (const [k, count] of matchedCounts) {
      if (count === 0) {
        push({ code: "STALE_UPSTREAM_UNIT", file: "PORTING.md", detail: `upstreamUnits key "${k}" matched 0 files in ${upstream}` });
      }
    }
  }

  // 12. Installed agy plugin list parity when --plugins-json is provided
  if (pluginsJson && pluginJson) {
    const installedList = JSON.parse(readFileSync(pluginsJson, "utf8"));
    const installed = installedList.find((p) => p.name === pluginJson.name);
    if (!installed || !installed.enabled) {
      push({ code: "INSTALLED_PLUGIN_PARITY", file: pluginsJson, detail: `Plugin "${pluginJson.name}" missing or disabled` });
    } else if (JSON.stringify([...(installed.skills ?? [])].sort()) !== JSON.stringify(expectedSkills)) {
      push({
        code: "INSTALLED_PLUGIN_PARITY",
        file: pluginsJson,
        detail: `Loaded skills ${JSON.stringify(installed.skills)} !== expected ${JSON.stringify(expectedSkills)}`,
      });
    }
  }

  return {
    ok: violations.length === 0,
    violations,
    stats: {
      skills: actualSkills.length,
      localFiles: allLocalFiles.length,
      unmappedLocal,
      upstreamFiles: upstreamCount,
      unmappedUpstream,
      verbatimFiles: verbatimCount,
      verbatimDrift,
    },
  };
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      root: { type: "string", default: "." },
      upstream: { type: "string" },
      "plugins-json": { type: "string" },
      json: { type: "boolean", default: false },
    },
    strict: true,
  });

  const result = runConformance({
    root: resolve(values.root),
    upstream: values.upstream ? resolve(values.upstream) : null,
    pluginsJson: values["plugins-json"] ? resolve(values["plugins-json"]) : null,
  });

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    const upNote = values.upstream ? `, upstream=${result.stats.upstreamFiles} (unmapped=${result.stats.unmappedUpstream}, verbatimDrift=${result.stats.verbatimDrift})` : "";
    console.log(`Conformance PASS: skills=${result.stats.skills}, local=${result.stats.localFiles} (unmapped=${result.stats.unmappedLocal})${upNote}`);
  } else {
    for (const v of result.violations) {
      const loc = v.line ? `${v.file}:${v.line}` : v.file;
      console.error(`[${v.code}] ${loc}: ${v.detail}`);
    }
    console.error(`Conformance FAIL: ${result.violations.length} violation(s).`);
  }
  process.exit(result.ok ? 0 : 1);
}
