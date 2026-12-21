### Investigation

**You own the answer. Plan, route, write.**

Investigation requests are read-only. They produce a cited explanation or a recommendation, not a code change. Keep any parallel scouts read-only (`workspace: "inherit"` per [`../references/swarm-contract.md`](../references/swarm-contract.md)), and run single-topic investigations inline without spawning a nested `swarm`.

1. Trace the code the question is about (using [`how`](../../how/SKILL.md) for mechanism walkthroughs). For motivation or historical questions, also route through [`why`](../../why/SKILL.md).
2. Throughput checkpoint stays one line: `throughput checkpoint: n/a, read-only investigation`.
3. Produce the output (Overview / Key Concepts / How It Works / Where Things Live / Gotchas), or a recommendation with a tradeoffs table if the request is a decision between alternatives.
4. Apply [`unslop`](../../unslop/SKILL.md) to the reply.

No PR, no babysit, no [`architect`](../../architect/SKILL.md) unless the investigation precedes a code change. If it does, hand back to the user and re-route to [Bug fix](bug-fix.md) or [Feature](feature.md).

**Reply:** the investigation output. For "are we sure?" answers, include your real judgment with reasons. Push back if the premise is wrong (see Autonomy in [`../SKILL.md`](../SKILL.md)).
