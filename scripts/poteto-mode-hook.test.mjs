import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { handlePreInvocation } from "./poteto-mode-hook.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");

function withSession(fn) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "pstack-hook-"));
  const artifactDir = path.join(tmp, "brain", "conv-1");
  const logsDir = path.join(artifactDir, ".system_generated", "logs");
  mkdirSync(logsDir, { recursive: true });
  const transcriptPath = path.join(logsDir, "transcript.jsonl");
  writeFileSync(transcriptPath, "");
  const appendEvent = (obj) => appendFileSync(transcriptPath, `${JSON.stringify(obj)}\n`);
  const call = (overrides = {}) =>
    handlePreInvocation(
      {
        conversationId: "conv-1",
        artifactDirectoryPath: artifactDir,
        transcriptPath,
        lastUserInput: "continue",
        invocationNum: 0,
        initialNumSteps: 1,
        ...overrides,
      },
      { pluginRoot: repoRoot },
    );
  try {
    return fn({ tmp, artifactDir, transcriptPath, appendEvent, call });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function skillInvocationContent(userText, skillName = "pstack:poteto-mode") {
  return [
    `<USER_REQUEST>\n${userText}\n</USER_REQUEST>`,
    `<ADDITIONAL_METADATA>`,
    `<SKILL>The user has explicitly invoked the (${skillName}) skill. You must strictly follow the instructions.`,
  ].join("\n");
}

test("unrelated conversation does nothing and creates no state file", () => {
  withSession(({ artifactDir, appendEvent, call }) => {
    appendEvent({ step_index: 0, type: "USER_INPUT", content: "<USER_REQUEST>\nfix typo\n</USER_REQUEST>" });
    appendEvent({ step_index: 5, type: "CHECKPOINT", content: "# Resuming from a compaction" });
    const res = call({ lastUserInput: "fix typo" });
    assert.deepEqual(res, {});
    assert.equal(existsSync(path.join(artifactDir, "scratch", ".pstack-mode.json")), false);
  });
});

test("prose mention of /poteto-mode without skill expansion does not activate", () => {
  withSession(({ appendEvent, call }) => {
    appendEvent({
      step_index: 0,
      type: "USER_INPUT",
      content: "<USER_REQUEST>\nwhy does /poteto-mode hide principles?\n</USER_REQUEST>",
    });
    assert.deepEqual(call({ lastUserInput: "why does /poteto-mode hide principles?", invocationNum: 0 }), {});
    assert.deepEqual(call({ lastUserInput: "why does /poteto-mode hide principles?", invocationNum: 1 }), {});
    appendEvent({ step_index: 12, type: "CHECKPOINT", content: "# Resuming from a compaction" });
    assert.deepEqual(call({ lastUserInput: "next question", invocationNum: 0 }), {});
  });
});

test("activates on real /poteto-mode invocation without double-injecting on activation turn", () => {
  withSession(({ appendEvent, call }) => {
    appendEvent({ step_index: 10, type: "CHECKPOINT", content: "# Earlier compaction before poteto-mode" });
    appendEvent({
      step_index: 20,
      type: "USER_INPUT",
      content: skillInvocationContent("/pstack:poteto-mode fix the race"),
    });
    assert.deepEqual(call({ lastUserInput: "/pstack:poteto-mode fix the race", invocationNum: 0 }), {});

    appendEvent({ step_index: 40, type: "CHECKPOINT", content: "# Post-activation compaction" });
    const injected = call({ lastUserInput: "keep going", invocationNum: 0 });
    assert.equal(Array.isArray(injected.injectSteps), true);
    assert.equal(injected.injectSteps.length, 1);
    const msg = injected.injectSteps[0].systemMessage.systemMessage;
    assert.match(msg, /Compaction detected while \/poteto-mode is active/);
    assert.ok(msg.includes(path.join(repoRoot, "skills", "poteto-mode", "SKILL.md")));
    assert.match(msg, /# Poteto mode/);
    assert.doesNotMatch(msg, /^---\nname: poteto-mode/m);

    assert.deepEqual(call({ lastUserInput: "keep going", invocationNum: 1 }), {});
  });
});

test("handles delayed USER_INPUT flush and mid-turn auto-compaction", () => {
  withSession(({ appendEvent, call }) => {
    assert.deepEqual(call({ lastUserInput: "/poteto-mode investigate", invocationNum: 0 }), {});
    appendEvent({
      step_index: 1,
      type: "USER_INPUT",
      content: skillInvocationContent("/poteto-mode investigate", "poteto-mode"),
    });
    assert.deepEqual(call({ lastUserInput: "/poteto-mode investigate", invocationNum: 1 }), {});

    appendEvent({ step_index: 15, type: "CHECKPOINT", content: "# Mid-turn auto-compaction" });
    const midTurn = call({ lastUserInput: "/poteto-mode investigate", invocationNum: 4 });
    assert.equal(midTurn.injectSteps.length, 1);

    appendEvent({ step_index: 30, type: "CHECKPOINT", content: "# Second compaction" });
    const second = call({ lastUserInput: "next", invocationNum: 0 });
    assert.equal(second.injectSteps.length, 1);
    assert.deepEqual(call({ lastUserInput: "next", invocationNum: 1 }), {});
  });
});

test("deactivates cleanly on /poteto-mode off (even if slash expanded) and exit poteto-mode, and allows re-activation", () => {
  withSession(({ appendEvent, call }) => {
    appendEvent({
      step_index: 1,
      type: "USER_INPUT",
      content: skillInvocationContent("/poteto-mode start"),
    });
    assert.deepEqual(call({ lastUserInput: "/poteto-mode start", invocationNum: 0 }), {});

    assert.deepEqual(call({ lastUserInput: "/poteto-mode off", invocationNum: 0 }), {});
    appendEvent({
      step_index: 5,
      type: "USER_INPUT",
      content: skillInvocationContent("/poteto-mode off"),
    });
    assert.deepEqual(call({ lastUserInput: "/poteto-mode off", invocationNum: 1 }), {});

    appendEvent({ step_index: 10, type: "CHECKPOINT", content: "# Compaction while off" });
    assert.deepEqual(call({ lastUserInput: "normal chat", invocationNum: 0 }), {});

    appendEvent({
      step_index: 20,
      type: "USER_INPUT",
      content: skillInvocationContent("/poteto-mode back on"),
    });
    assert.deepEqual(call({ lastUserInput: "/poteto-mode back on", invocationNum: 0 }), {});
    appendEvent({ step_index: 25, type: "CHECKPOINT", content: "# Compaction after re-activation" });
    assert.equal(call({ lastUserInput: "continue", invocationNum: 0 }).injectSteps.length, 1);

    assert.deepEqual(call({ lastUserInput: "exit poteto-mode", invocationNum: 0 }), {});
    appendEvent({ step_index: 35, type: "CHECKPOINT", content: "# Compaction after exit" });
    assert.deepEqual(call({ lastUserInput: "done", invocationNum: 0 }), {});
  });
});

test("swarm worker conversation with separate artifactDirectoryPath stays isolated", () => {
  withSession(({ tmp }) => {
    const workerArtifact = path.join(tmp, "brain", "worker-1");
    const workerLogs = path.join(workerArtifact, ".system_generated", "logs");
    mkdirSync(workerLogs, { recursive: true });
    const workerTranscript = path.join(workerLogs, "transcript.jsonl");
    writeFileSync(
      workerTranscript,
      `${JSON.stringify({
        step_index: 0,
        type: "USER_INPUT",
        content: "Read /plugin/skills/poteto-mode/worker.md before anything else.",
      })}\n${JSON.stringify({ step_index: 10, type: "CHECKPOINT", content: "# Worker compact" })}\n`,
    );
    const res = handlePreInvocation(
      {
        conversationId: "worker-1",
        artifactDirectoryPath: workerArtifact,
        transcriptPath: workerTranscript,
        lastUserInput: "Read /plugin/skills/poteto-mode/worker.md before anything else.",
        invocationNum: 0,
      },
      { pluginRoot: repoRoot },
    );
    assert.deepEqual(res, {});
  });
});

test("CLI stdin/stdout emits valid camelCase PreInvocationHookResult and fails open on malformed input", () => {
  withSession(({ artifactDir, transcriptPath, appendEvent }) => {
    const bad = execFileSync("node", [path.join(repoRoot, "scripts/poteto-mode-hook.mjs")], {
      input: "{not-json",
      encoding: "utf8",
      env: { ...process.env, PLUGIN_ROOT: repoRoot },
    });
    assert.deepEqual(JSON.parse(bad), {});

    appendEvent({
      step_index: 1,
      type: "USER_INPUT",
      content: skillInvocationContent("/pstack:poteto-mode run"),
    });
    execFileSync("node", [path.join(repoRoot, "scripts/poteto-mode-hook.mjs")], {
      input: JSON.stringify({
        conversationId: "conv-1",
        artifactDirectoryPath: artifactDir,
        transcriptPath,
        lastUserInput: "/pstack:poteto-mode run",
        invocationNum: 0,
      }),
      encoding: "utf8",
      env: { ...process.env, PLUGIN_ROOT: repoRoot },
    });

    appendEvent({ step_index: 9, type: "CHECKPOINT", content: "# Compact" });
    const out = execFileSync("node", [path.join(repoRoot, "scripts/poteto-mode-hook.mjs")], {
      input: JSON.stringify({
        conversationId: "conv-1",
        artifactDirectoryPath: artifactDir,
        transcriptPath,
        lastUserInput: "proceed",
        invocationNum: 0,
      }),
      encoding: "utf8",
      env: { ...process.env, PLUGIN_ROOT: repoRoot },
    });
    const parsed = JSON.parse(out);
    assert.deepEqual(Object.keys(parsed), ["injectSteps"]);
    assert.equal(typeof parsed.injectSteps[0].systemMessage.systemMessage, "string");
  });
});
