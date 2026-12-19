---
description: "Progressive enhancement with the browser's built-in, on-device language model (Chrome Prompt API, LanguageModel): availability check that never triggers a model download, tiny feature-detect loader so other browsers pay almost nothing, one base session with system instructions and clones per request, responseConstraint JSON schemas, validating and filtering model output against real site data, abort signals, privacy (nothing leaves the device), and fallbacks. Use when adding AI search suggestions, query rewriting, summaries or similar on-device features to a website, or reviewing such a feature for cost, privacy and robustness."
---

# On-device AI in the page

Some browsers ship a small language model and expose it to pages. A website can use it for helpful extras, such as alternative search terms when a search finds nothing, without a server, an API key or sending what the person typed anywhere. It must stay an enhancement: most visitors do not have the model, and the page must work the same without it.

## When to use

- Search suggestions, typo-tolerant query rewriting, short summaries or classification that may run on the visitor's device
- Reviewing an on-device AI feature for download behaviour, weight and output handling

Not for: features that must work for everyone (use a server model or none), or anything whose output is shown as fact without checking.

## Facts that change

At the time of writing (late 2026) Chrome exposes the Prompt API as the global `LanguageModel` with `availability(options)` returning `unavailable`, `downloadable`, `downloading` or `available`, `create({ initialPrompts, expectedInputs, expectedOutputs })`, `session.prompt(input, { responseConstraint, signal })`, `session.clone()` and `session.destroy()`. Language support for inputs and outputs is limited and declared with `expectedInputs`/`expectedOutputs`. Check the current Chrome built-in AI docs and the Prompt API explainer (github.com/webmachinelearning/prompt-api) before shipping.

## Method

1. **Feature-detect in a tiny inline loader.** `if ('LanguageModel' in globalThis)`, then `LanguageModel.availability({ expectedInputs, expectedOutputs })` with the site's language. Only on `'available'` import the feature module. Other browsers pay a few hundred bytes. Call the global by its own name, so validators and readers can find the usage.
2. **Never start a download.** Treat `downloadable` and `downloading` as unavailable. A model download is hundreds of megabytes the visitor did not ask for; `create()` on a downloadable model starts it.
3. **One base session, clones per request.** Create the session once with the system instructions (from content files, in the site's language) and `clone()` it per query, so earlier queries do not steer later ones. Destroy clones in `finally`.
4. **Constrain the output.** Pass a JSON schema as `responseConstraint` (for example an array of at most three strings of at most 40 characters). Parse defensively anyway.
5. **Check output against real data.** Model suggestions are guesses. Run each suggested search term against the search index and show only those that find something. Never show model text as a fact about the site.
6. **Abort and debounce.** Pass an `AbortSignal`, abort when the person types on, debounce keystroke-driven features, and set a minimum query length.
7. **Fail quietly.** Any exception returns an empty result; the UI looks exactly as without the feature.
8. **Say what happens.** A short note near the feature ("suggestions are generated on your device") and a line on the privacy page. Nothing leaves the browser, so no consent banner is needed for the feature itself, but people should know.

Reference code: [`references/prompt-api.ts`](references/prompt-api.ts) (availability, suggester with clones, output parsing) and the loader pattern in its header comment.

## Testing

- Unit: `parseTerms` with valid JSON, invalid JSON, duplicates, the query itself, too long and too short terms; `promptAvailable` with a stubbed `LanguageModel` for each availability state; no `create()` call unless `available`.
- End-to-end: stub `globalThis.LanguageModel` in the page before scripts run (Playwright `addInitScript`) and check that suggestions appear and only ones with hits are shown; without the stub the module is never requested.
- Bundle check: the loader stays under its byte budget.

## Anti-patterns

| Anti-pattern | Why it fails | Instead |
| -------------- | -------------- | --------- |
| `create()` when `downloadable` | starts a huge download unasked | only on `available` |
| Feature module in the main bundle | every visitor downloads it | import after the availability check |
| One session for all queries | earlier prompts bias later answers | clone the base session per query |
| Free-text output parsed with regex | breaks on any variation | `responseConstraint` schema plus defensive parse |
| Showing suggestions unchecked | dead-end links, invented topics | keep only suggestions with hits |
| Hard-coded English instructions on a German site | worse output, language mismatch | instructions from content, site language declared |

## Checklist

- [ ] Inline feature-detect loader; module imported only on `available`
- [ ] No download ever triggered
- [ ] Base session with instructions from content; clone per request; destroy in `finally`
- [ ] `responseConstraint` schema; defensive parsing
- [ ] Output checked against site data before showing
- [ ] Abort signal, debounce, minimum length; quiet failure
- [ ] Privacy note; unit and end-to-end tests with a stub
