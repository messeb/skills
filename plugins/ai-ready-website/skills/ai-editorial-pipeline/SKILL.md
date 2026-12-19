---
description: "An AI editorial pipeline for a content website: writer agents with domain profiles, research before writing with every fact sourced from a page opened in the session, drafts that never publish themselves, a guardrail agent that checks sources, safety, honesty, format and images and alone sets draft false, a shared rule book, a 10–20-word sentence rule with hook sentences checked by script, schema and content checks before hand-over, quality scores, transparency about AI authorship, and a retrospective that improves the instructions. Use when setting up or reviewing AI-written content production, writing a rule book or agent profiles, or when AI drafts contain unsourced claims, choppy sentences or skipped checks."
---

# AI editorial pipeline

AI agents can write useful, sourced articles at a pace no small team can, but only inside a pipeline where nothing they write is trusted until a second agent has checked it against the sources. Answer engines and readers quote what a site says; one invented number damages the whole site.

## When to use

- Setting up AI-written content for a site, or auditing an existing setup
- Drafts show unsourced numbers, summaries that drop limits, choppy or run-on sentences, or skipped checks
- Writing the rule book, writer profiles or the guardrail checklist

Not for: one-off copy editing (see `content-author`), SEO strategy (`seo:geo-content`), or topic research and growth planning (`growth-hacking:content-and-seo-growth`).

## Pipeline

```text
topic → writer agent (draft: true) → guardrail agent ─┬─ pass → draft: false → published with the next deploy
                                                      └─ fail → findings back to the writer agent
```

Roles and limits, with the reason:

- **Writers** never set `draft: false`. **Only the guardrail** does, and only when every check passes; it is also the only one that sets a quality score. Separation means a writer's mistakes always meet a second reader.
- **Neither agent commits, pushes or deploys.** Publishing stays with the people who run the repository, who can review the batch.
- **One shared rule book** (`docs/editorial-agents.md` or similar) holds every rule. Agent files are thin: they name the profile and the steps and point to the rule book. Template: [`templates/rule-book.md`](templates/rule-book.md).
- **One profile per writer** (domain, categories, voice, limits) in the content folder; the profile is the single source of truth for what that agent may write. Template: [`templates/writer-profile.md`](templates/writer-profile.md).
- **AI authorship is visible**: an author page per agent, a note in the imprint or about page, `ai: true` (or equivalent) in the frontmatter that no agent may change.

## Writer workflow

1. **Domain.** Accept a topic only if it is in the profile's categories; otherwise name the responsible agent and stop.
2. **Check for duplicates.** Search existing content; propose an update instead of a second article.
3. **Research before writing.** Search, then open every page relied on. Prefer official bodies, consumer organisations, standards bodies and manufacturer manuals. Every number, time, temperature, amount, date and recommendation comes from a page opened in this session, never from memory. A claim without a source is removed, not softened.
4. **Write the draft** in the site's format: lead that answers the title, question headings, key points, FAQ, sources with publisher, URL and access date. Length is a range that the sources must support; never pad.
5. **Attribution check.** For every sentence that names a source, and for lead, key points, tables and FAQ answers (summaries drop limits most often), reopen the source: limits and qualifiers kept ("at least" stays "at least"), nothing added, a claim credited to two sources is in both, disagreements between sources named.
6. **Sentence flow.** Running text (paragraphs, lead, FAQ answers) uses sentences of 10 to 20 words. A hook sentence under 10 words (emphasis, a short opener, the "Yes." that opens an answer) is allowed at most once per paragraph or answer. Never over 20: split instead, and join choppy short sentences with "because", "so that", "once", "although" or a relative clause. Steps, checklists, tables, key points and safety notes stay short and are not counted. Run [`scripts/sentence-check.mjs`](scripts/sentence-check.mjs) and rewrite every sentence it lists while keeping every claim and qualifier.
7. **Validate.** Schema and content checks (frontmatter lengths, links to drafts, duplicate descriptions, missing images), then the site's type check, build and build tests.
8. **Hand over** with: file path, claim → source list, a summary check (each sentence of lead, key points and FAQ next to the source words it rests on, quoted under 15 words), open questions, and friction (unclear instructions, sources that did not load, or "none"). A problem the writer noticed is fixed before hand-over; naming it for the guardrail is not a fix.

## Guardrail checklist

In order, recording each result:

1. **Domain**: author exists; category is in the author's profile.
2. **Sources**: every URL loads; every number and recommendation in lead, body, FAQ, facts and captions is supported by a listed source (open the pages); contradictions are named in the text.
3. **Safety**: warnings at the step they concern; hard limits respected (no individual medical, legal, tax or investment advice; no dosages; professional-only work explained, not instructed; dangerous mixtures warned about).
4. **Honesty**: no invented quotes, experiences, tests or studies; no copied passages; AI authorship unchanged.
5. **Format**: lead answers the title; question headings; key points, FAQ and sources present; length range; every sentence the sentence check lists is a finding; schema limits pass.
6. **Images**: each matches its alt text and caption; no readable text, logos or faces in generated images.
7. **Commercial elements** (ads, affiliate links), if any: fit the article, never contradict it, none next to emergencies.
8. **Build**: the site's full verification passes.

**Pass**: change only `draft` to `false`, set the quality score and the publish date, report the checklist. **Fail**: change nothing; return findings as file, line, problem, required fix.

## Quality score

A 0–100 score lets the site pick headlines and recommendations from the frontmatter instead of by hand: usefulness 0–30, sources 0–30, clarity 0–20, seasonal fit 0–20. Use the whole range; compare with the last seven days' scores before scoring so parallel reviews stay on one scale; never adjust a score to move an article onto the home page.

## Improving the pipeline

After each round, a retrospective changes at most three things in the skill, agents or rule book, based on what went wrong (findings that repeated, friction notes), and logs each change with the reason and a measure to check later. It may never loosen the hard limits or the guardrail checklist. Changes on trial get a target and a baseline (for example: share of sentences in range, from 60 % across existing articles to 80 % in new ones).

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| Writer publishes its own draft | no second reader for invented facts | only the guardrail sets `draft: false` |
| Facts "from general knowledge" | unverifiable, often outdated or wrong | every fact from a page opened this session |
| Softening an unsourced claim ("may", "often") | still unsourced, now vague too | remove it |
| Guardrail fixes the article itself | the writer never learns; checks blur | findings back to the writer |
| Rules copied into every agent file | copies drift | one rule book, thin agent files |
| Sentence rule checked by eye | inconsistent, skipped under load | script, findings are blocking |
| Hidden AI authorship | breaks reader trust and platform policies | author pages and a visible note |
| Retrospective rewrites everything | no way to tell what helped | at most three logged changes per round |

## Checklist

- [ ] Rule book, writer profiles and thin agent files in the repository
- [ ] Writers draft only; guardrail alone publishes and scores; no agent deploys
- [ ] Every fact sourced from a page opened in the session; sources listed with access date
- [ ] Attribution check and summary check in the hand-over
- [ ] Sentence check (10–20 words, one hook per paragraph) run by writer and guardrail
- [ ] Schema, content, build checks before hand-over
- [ ] Guardrail checklist recorded per review
- [ ] AI authorship visible on the site
- [ ] Retrospective with at most three logged changes per round; hard limits never loosened
