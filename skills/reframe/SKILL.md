---
name: reframe
description: >-
  Teach the expert words for what the user is building, list candidate problems
  when a description is ambiguous, borrow terms from neighboring fields that
  solved the same problem, and rewrite the description with them. Use for
  /pstack:reframe or /reframe.
disable-model-invocation: true
---

# Reframe

Teach the user the expert words for what they are building. Start from their own files, code, and description, not a summary.

## Rules

- **Run inline with zero side effects.** Reply directly in the current turn. Never spawn swarm workers, write files, or edit the repository.
- **Disambiguate first when needed.** If the user's description could name more than one problem, list the two or three problems it could be, each with the one term that names it and the sign that would tell it apart from the others. Then teach the words for the most likely one and say why you picked it.
- **Verify every citation.** Open or inspect every cited link (using `search_web` or direct source inspection) and confirm it uses the term that way. Cut any citation you cannot confirm. No padding.

## Procedure

1. Give 8 to 12 expert terms, ranked by how much each would change what gets built. For each term, give:
   - the word and its meaning in one plain sentence,
   - the part of the user's description it names,
   - one real project, paper, or system that uses it that way (with a verified link), and
   - what it lets the user ask an agent for.
2. Pick 2 or 3 neighboring fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks, and which terms come back.
3. Name what the user did not mention but should care about.
4. Rewrite their description with the new words.
