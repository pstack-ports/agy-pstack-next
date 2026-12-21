---
name: blast-radius
description: >-
  Find what a change could break somewhere else before it ships, beyond the
  diff, and prove the one fact it is safe because of by running real code
  instead of writing it up. Use for /pstack:blast-radius, /blast-radius,
  "blast radius of X", "what could this break", or reviewing a diff you do not
  trust yet.
disable-model-invocation: true
---

# Blast radius

Find what a change breaks somewhere else, before it ships. Use for "blast radius of X", "what could this break", or reviewing a diff you do not trust yet.

Companion to [`/how`](../how/SKILL.md) and [`/why`](../why/SKILL.md). `/how` tells you what the code does. `/why` tells you why it is shaped that way. Blast radius tells you what it breaks somewhere else.

Listing the callers is not the job. Grepping takes a second. The job is the breakage grep will not show you.

## Runtime Modes

- **Inline default (`/boost`, `/teamwork`, IDE extension, active worker, or focused/small diff):** Run Steps 1–5 inline without spawning a nested `swarm`, per the Embedded Context rule in [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md).
- **Wide or cross-subsystem change (App/CLI):** Follow built-in `swarm` and [`../poteto-mode/references/swarm-contract.md`](../poteto-mode/references/swarm-contract.md) to fan out read-only `workspace: "inherit"` scouts across independent downstream surfaces (callers, pinned libraries, wire/DB schemas, rollout skew) plus a `workspace: "share"` probe runner if the proof script needs scratch files, or escalate Step 6 to [`/arena`](../arena/SKILL.md) with orthogonal scopes. Retire (`kill`) all workers before replying.

## Don't trust your own writeup

A blast-radius writeup that sounds right is worthless. It reads as convincing whether or not it is true. So do not hand back the writeup alone. Find the one or two facts the whole thing depends on and prove them by running code.

### How sure are you

For each fact the change's safety depends on, push it as far down this ladder as is cheap, and state where it stopped.

1. **You said so.** Worthless on its own.
2. **You pointed at the line.** A real `file:line`, or the library's own source.
3. **You showed the bad case can't happen.** You walked the failure step by step and it does not reach.
4. **You ran it.** A script or test that calls the real code and fails loud if you are wrong.
5. **You reproduced it in the running app.**

Rung 4 is usually one small script that imports the same library the app ships and calls the exact function you are worried about.

## Steps

1. **Read the change.** Read the diff, the symbols it adds, changes, and deletes, and what it now does differently, including the part the diff does not spell out. Pull the PR and its commits.
2. **Find the one fact it's safe because of.** Most changes that look risky are safe because of a single fact, like *"this call only drops already-dead cache entries and does nothing else."* Find that fact. If it holds, most risky cases clear at once. Spend your time here, not on a long list of maybes.
3. **Look where grep stops.** Read the source of the library you call, and check its pinned version and any local patch. Work out when things run: microtasks, unmount and teardown, framework lifecycles. Follow what a symbol search misses: the JSON an API returns, a DB column, a wire format, mixed-version rollout skew (`old reader + new writer`, `new reader + old writer`), another language reading the same bytes, a feature flag, and code three hops downstream.
4. **Be honest about each risk.** Give each risk a real chance of happening and a real cost if it does. Keep the risks you confirmed. List the ones you checked and cleared separately. Cite a real `file:line`; a search that finds nothing is still an answer; never invent a caller or an API.
5. **Prove the one fact.** Write a script or test that runs the real code (keeping scratch scripts inside an isolated temp dir or `workspace: "share"` worktree so `TARGET_CWD` stays clean), run it, and paste what happened.
6. **Fan out wide changes.** For a big or wide change, run it through [`/arena`](../arena/SKILL.md) with orthogonal scopes on the inherited session model (for example: runtime/lifecycle edges, wire/schema & mixed-version skew, and downstream callers/dependencies) and merge the verified findings — or pair with [`/interrogate`](../interrogate/SKILL.md) when you need adversarial break reproductions. Orthogonal investigation angles catch different real bugs.

## What to hand back

- **What it does.** What changed, including the part that is not obvious.
- **The one fact it's safe because of.** State it, say which rung (1–5) you reached, and show the proof. If you could not prove it, write `unproven`.
- **Risks.** Each names how it breaks, the `file:line`, how likely and how bad, and how to check. Paste the proof for the ones that matter.
- **Cleared.** What you checked and why it is fine.
- **Before you merge.** The cheapest test or repro that catches the real bug, including the script you wrote.

Write it through [`/unslop`](../unslop/SKILL.md), cite real code, and strip anything private before it goes anywhere public.

**Reply:** the writeup above, with the one safety fact either proven or marked `unproven`.
