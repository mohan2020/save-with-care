# Save with Care (v2)

A citizen-focused rebuild of [savewithcare.org](https://www.savewithcare.org/): plain-language, jobs-to-be-done guides for dealing with the cost of health care, free tools, and a private "Ask a question" assistant that runs entirely in the browser.

Built with [Astro](https://astro.build) as a static site — no server, no database, no API keys.

## Quick start

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs static site to dist/
npm run preview   # serve dist/ locally
```

Deploying under a sub-path (e.g. a GitHub Pages project site):

```bash
BASE_PATH=/save-with-care/ SITE_URL=https://<org>.github.io npm run build
```

`dist/` can be hosted on any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, university web hosting).

## What's inside

| Path | What it is |
|---|---|
| `src/content/guides/*.md` | The 11 guides. Each is a "job to be done" with a quick answer, steps, "Say this" scripts (Markdown blockquotes), checklists and sources. **Edit content here.** |
| `src/data/faqs.ts` | Short direct answers the Ask assistant shows first. |
| `src/data/glossary.ts` | Plain-language glossary. |
| `src/data/scripts.ts` | "What to say" scripts (`[placeholder]` becomes a fill-in blank). |
| `src/data/tools.ts` | Trusted external tools & websites. |
| `src/pages/numbers.astro` | Yearly dollar limits (HSA/FSA/HDHP/Part D) — **update every year**. |
| `src/pages/search-index.json.ts` | Builds the search index from all of the above at compile time. |
| `src/scripts/ask.ts` | The in-browser Ask assistant. |
| `src/styles/global.css` | Design tokens and styles. |

### Guide front-matter

```yaml
title: Check a medical bill for mistakes          # what the guide is
job: "I got a bill and I'm not sure it's right"   # the job, in the user's words
summary: One-sentence description
stage: after          # plan | before | during | after
icon: receipt         # see src/components/Icon.astro
minutes: 7
order: 8
quickAnswer: [...]    # 3–5 bullets; supports **bold**, *italic*, [links](/path/)
keywords: [...]       # extra search terms people actually use
related: [get-help-paying, surprise-bills]
sources: [{ title, url }]
updated: 2026-11-30
```

## How "Ask a question" works (free, private AI)

1. **On-device retrieval (everyone).** At build time every guide section, FAQ, glossary term, tool and script becomes a passage in `search-index.json` (~150 passages). In the browser, [MiniSearch](https://github.com/lucaong/minisearch) ranks passages with fuzzy/prefix matching and a small synonym map that translates everyday words ("can't pay", "meds", "out of network") into the terms the guides use. The best FAQ is shown as a quick answer, followed by linked passages.
2. **Optional on-device generation.** If the visitor's browser exposes the built-in [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) (`LanguageModel`, e.g. Gemini Nano in recent desktop Chrome), they can opt in to a short AI summary that is grounded only in the retrieved passages and cites them `[1]`, `[2]`. The model runs locally; nothing is sent to a server. Browsers without it simply get the retrieval answers.

No API keys, no hosting costs, and no PHI/PII leaves the device. If you later want server-side LLM answers, add a small serverless endpoint and call it from `summarize()` in `src/scripts/ask.ts` — keep the same "answer only from sources" prompt.

## Yearly maintenance checklist

- [ ] Update dollar limits in `numbers.astro`, `save-for-care.md`, `understand-your-plan.md`, `glossary.ts`, `faqs.ts`, `tools/savings-planner.astro` (`LIMITS`), and the home page stats.
- [ ] Update open-enrollment dates (`choose-a-plan.md`, `faqs.ts`, `numbers.astro`).
- [ ] Check policy changes (No Surprises Act, ACA subsidies, Medicare Part D cap, medical debt credit reporting).
- [ ] Re-check external links in `tools.ts` and guide `sources`.
- [ ] Bump each guide's `updated:` date.

Search the codebase for `2026`/`2027` to find every year-specific value.

## Credits

Original Save with Care content: research study "Helping Patients with Chronic Conditions Overcome the Challenges of High Deductibles" (PI: Jeffrey T. Kullgren, MD, University of Michigan; funded by the HealthWell Foundation). This version rewrites that content in plain language and extends it to anyone facing health care costs.

General education only — not medical, legal, tax, or financial advice.
