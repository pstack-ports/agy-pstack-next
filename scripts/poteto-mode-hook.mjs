#!/usr/bin/env node
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const INVOKED_POTETO_RE = /The user has explicitly invoked the \((?:pstack:)?poteto-mode\) skill\./;
const SLASH_POTETO_RE = /(?:^|[\s\n])\/(?:pstack:)?poteto-mode(?=\s|$)/i;
const DEACTIVATE_RE = /^\s*(?:\/(?:pstack:)?poteto-mode\s+off|exit\s+poteto-mode|stop\s+poteto-mode)\b/i;

function defaultPluginRoot() {
  return process.env.PLUGIN_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), "..");
}

function readJsonSafe(filePath) {
  try {
    if (!existsSync(filePath)) return null;
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath, data) {
  const dir = dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data)}\n`, "utf8");
  renameSync(tmp, filePath);
}

function readAppendedCompleteLines(filePath, startOffset) {
  if (!filePath || !existsSync(filePath)) {
    return { lines: [], nextOffset: startOffset };
  }
  const size = statSync(filePath).size;
  const offset = size < startOffset ? 0 : startOffset;
  if (size <= offset) {
    return { lines: [], nextOffset: offset };
  }
  const toRead = size - offset;
  const buf = Buffer.allocUnsafe(toRead);
  const fd = openSync(filePath, "r");
  try {
    readSync(fd, buf, 0, toRead, offset);
  } finally {
    closeSync(fd);
  }
  const lastNewline = buf.lastIndexOf(0x0a);
  if (lastNewline === -1) {
    return { lines: [], nextOffset: offset };
  }
  const completeText = buf.subarray(0, lastNewline).toString("utf8");
  return {
    lines: completeText.split(/\r?\n/).filter(Boolean),
    nextOffset: offset + lastNewline + 1,
  };
}

function extractUserRequestText(content) {
  const m = content.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/);
  return m ? m[1] : content;
}

function stripFrontmatter(md) {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
}

function buildReinjectionMessage(pluginRoot) {
  const skillPath = join(pluginRoot, "skills", "poteto-mode", "SKILL.md");
  const contractPath = join(pluginRoot, "skills", "poteto-mode", "references", "swarm-contract.md");
  const body = stripFrontmatter(readFileSync(skillPath, "utf8"));
  return [
    `[pstack] Compaction detected while /poteto-mode is active. Plugin root: ${pluginRoot}`,
    `Re-attaching ${skillPath} below. Before continuing, re-read your active playbook under ${join(pluginRoot, "skills", "poteto-mode", "playbooks")} and ${contractPath} if needed (and call read_board in an active swarm). Say "/poteto-mode off" or "exit poteto-mode" to disable persistence for this conversation.`,
    "",
    body,
  ].join("\n");
}

export function handlePreInvocation(input, opts = {}) {
  try {
    if (!input || typeof input !== "object") return {};
    const artifactDir = typeof input.artifactDirectoryPath === "string" ? input.artifactDirectoryPath : "";
    const transcriptPath = typeof input.transcriptPath === "string" ? input.transcriptPath : "";
    const lastUserInput = typeof input.lastUserInput === "string" ? input.lastUserInput : "";
    const invocationNum = typeof input.invocationNum === "number" ? input.invocationNum : 0;
    if (!artifactDir) return {};

    const pluginRoot = opts.pluginRoot || defaultPluginRoot();
    const statePath = join(artifactDir, "scratch", ".pstack-mode.json");
    const existing = readJsonSafe(statePath);
    const isDeactivateTurn = DEACTIVATE_RE.test(lastUserInput);
    const mentionsSlash = !isDeactivateTurn && SLASH_POTETO_RE.test(lastUserInput);

    if (!existing && !mentionsSlash) {
      return {};
    }
    if (existing && !existing.active && !existing.pendingVerify && !mentionsSlash) {
      return {};
    }

    const state = {
      active: Boolean(existing?.active),
      pendingVerify: Boolean(existing?.pendingVerify),
      lastFileSize: typeof existing?.lastFileSize === "number" ? existing.lastFileSize : 0,
      lastCheckpointStep: typeof existing?.lastCheckpointStep === "number" ? existing.lastCheckpointStep : -1,
      lastActivatedStep: typeof existing?.lastActivatedStep === "number" ? existing.lastActivatedStep : -1,
    };

    const prevCheckpointStep = state.lastCheckpointStep;
    const { lines, nextOffset } = readAppendedCompleteLines(transcriptPath, state.lastFileSize);
    state.lastFileSize = nextOffset;

    let sawNewActivation = false;
    let sawNewUserInput = false;
    let maxCheckpointStep = state.lastCheckpointStep;

    for (const line of lines) {
      let obj;
      try {
        obj = JSON.parse(line);
      } catch {
        continue;
      }
      const stepIdx = typeof obj.step_index === "number" ? obj.step_index : -1;
      if (obj.type === "USER_INPUT") {
        sawNewUserInput = true;
        const rawContent = String(obj.content ?? "");
        const reqText = extractUserRequestText(rawContent);
        if (DEACTIVATE_RE.test(reqText)) {
          state.active = false;
          state.pendingVerify = false;
          sawNewActivation = false;
        } else if (INVOKED_POTETO_RE.test(rawContent)) {
          state.active = true;
          state.pendingVerify = false;
          sawNewActivation = true;
          if (stepIdx > state.lastActivatedStep) {
            state.lastActivatedStep = stepIdx;
          }
        }
      } else if (obj.type === "CHECKPOINT") {
        const cpStep = stepIdx >= 0 ? stepIdx : maxCheckpointStep + 1;
        if (cpStep > maxCheckpointStep) {
          maxCheckpointStep = cpStep;
        }
      }
    }

    if (mentionsSlash && !sawNewActivation && !state.active) {
      state.pendingVerify = invocationNum === 0;
    } else if (state.pendingVerify && (sawNewUserInput || invocationNum > 0)) {
      state.pendingVerify = false;
    }

    if (state.active && invocationNum === 0 && isDeactivateTurn) {
      state.active = false;
      state.pendingVerify = false;
      state.lastCheckpointStep = maxCheckpointStep;
      writeJsonAtomic(statePath, state);
      return {};
    }

    const shouldInject =
      state.active &&
      maxCheckpointStep > prevCheckpointStep &&
      maxCheckpointStep > state.lastActivatedStep;

    state.lastCheckpointStep = maxCheckpointStep;

    if (existing || state.active || state.pendingVerify) {
      writeJsonAtomic(statePath, state);
    }

    if (!shouldInject) {
      return {};
    }

    return {
      injectSteps: [
        {
          systemMessage: {
            systemMessage: buildReinjectionMessage(pluginRoot),
          },
        },
      ],
    };
  } catch {
    return {};
  }
}

if (import.meta.main) {
  let raw = "";
  try {
    raw = readFileSync(0, "utf8");
  } catch {
    raw = "";
  }
  let input = null;
  try {
    input = raw.trim() ? JSON.parse(raw) : null;
  } catch {
    input = null;
  }
  const result = handlePreInvocation(input);
  process.stdout.write(`${JSON.stringify(result)}\n`);
}
