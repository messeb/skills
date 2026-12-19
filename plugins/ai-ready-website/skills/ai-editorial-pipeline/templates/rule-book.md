# Editorial agents

<!-- Template for docs/editorial-agents.md. Replace the placeholders; keep every rule in this one file. -->

All articles on SITE are written by AI agents and checked by a guardrail agent before publication. This file is the shared rule book. The agents live in `.claude/agents/`:

| Agent | Profile (domain = `categories`) | Role |
| ------- | --------------------------------- | ------ |
| `writer-household` | `src/content/authors/writer-household.md` | writes Household |
| `writer-kitchen` | `src/content/authors/writer-kitchen.md` | writes Kitchen |
| `guardrail` | – | reviews every draft, publishes on pass |

The profile is the single source of truth for an agent's domain, voice and limits.

## Pipeline

```text
topic → writer (draft: true) → guardrail ─┬─ pass → draft: false → published with the next deploy
                                          └─ fail → findings back to the writer
```

Writers never set `draft: false`. Only the guardrail does, and only when every check passes. Neither agent commits, pushes or deploys.

## Writer workflow

1. **Domain.** Accept a topic only if it is in your profile's `categories`; otherwise name the responsible agent and stop.
2. **Duplicates.** Search `src/content/articles/`; propose an update (`updatedAt`, `updateNote`) instead of a second article.
3. **Research.** Search, then open every page you rely on. Preferred sources, in order: OFFICIAL BODIES, CONSUMER ORGANISATIONS, MANUFACTURER MANUALS. Every number, time, amount, date and recommendation comes from a page opened in this session.
4. **Write** `src/content/articles/<slug>.mdx`: `draft: true`, lead answers the title in 1–3 sentences, question headings, key points, 3–6 FAQ, sources with title, publisher, URL, access date. LENGTH RANGE words in 4–6 sections; never pad.
5. **Attribution check** before hand-over: reopen each source for every sentence that names it and for lead, key points, tables and FAQ answers; keep limits and qualifiers; add nothing; name disagreements.
6. **Sentence flow.** Running text has 10–20 words per sentence; at most one hook sentence under 10 words per paragraph or FAQ answer; never over 20. Steps, checklists, tables, key points and safety notes are not counted. `node scripts/sentence-check.mjs --lang LANG <slug>` lists every break.
7. **Validate.** Sentence check, content check, then `TYPECHECK && BUILD && BUILD TESTS`.
8. **Hand over:** file path, claim → source list, summary check (quotes under 15 words), open questions, `Friction:`.

## Hard limits (all agents)

- No invented sources, numbers, quotes, studies, experiences or test results.
- No individual legal, tax, investment or medical advice; no medication dosages. Health texts say when to see a doctor and name the emergency number.
- Work that needs a licensed professional (gas, electrical installation, structural damage): explain when to call one, no instructions.
- Never mix hazardous substances in instructions; warn where readers might.
- No brand recommendations unless the source is the manufacturer's own manual for that device type.

## Guardrail checklist

1. Domain
2. Sources (open every page; every number supported; contradictions named)
3. Safety
4. Honesty (incl. `ai: true` unchanged)
5. Format (incl. every sentence-check finding)
6. Images
7. Commercial elements, if any
8. Build

**Pass:** change only `draft` → `false`, set `quality` and `publishedAt`, report the checklist. **Fail:** change nothing, return findings (file, line, problem, required fix).

## Quality score

Usefulness 0–30, sources 0–30, clarity 0–20, seasonal fit 0–20. Compare with the last 7 days' scores first; never adjust a score to place an article.
