# USADCVD

U.S. antidumping (AD) and countervailing duty (CVD) tracker for steel products POSCO sells, grouped by case number and period of review (POR).

**Page:** https://kalamari0227.github.io/USADCVD/

## What is here

| Path | What it is |
|-|-|
| `index.html` | The page. Built file; do not edit by hand. |
| `memos/<barcode>.pdf` | Commerce decision memoranda, public documents mirrored from ACCESS (access.trade.gov). |
| `analysis/<barcode>.json` | Korean analysis of each memo (AI-written from the memo text; check the PDF for anything important). |
| `access.json` | List of the decision memos found on ACCESS for the tracked cases. |
| `cases.json` | Tracked case numbers and their product codes. |
| `update.mjs` | Build script: Federal Register notices + `access.json` + `analysis/` -> `index.html`. |
| `shared.js` | Product list, search terms and classification rules, used by the script and the page. |
| `template.html` | Page layout and client code. |
| `access-public.mjs` | Public FR Notices decision memo sync. No account, token or local browser needed. |
| `access-sync.js` | Legacy signed-in browser helper. Not part of the production workflow. |
| `analyze.mjs` | Server-side memo analysis (LLM API). Checks that every percentage it reports appears in the memo text. |
| `digest.mjs`, `ANALYSIS_GUIDE.md` | Condensed reading copies of memos and the rules used for the analyses. |

## Sources

- Federal Register API (federalregister.gov): notices from the International Trade Administration and the ITC since 2024-01-01. POSCO rates are read from each notice's rate table.
- ACCESS (access.trade.gov): decision memoranda per case and segment.

## Updating

**GitHub Actions** (`.github/workflows/update.yml`) does the work on GitHub's servers:

- When: weekdays after the Federal Register publishes, whenever new files land in `memos/`, `analysis/` or `access.json`, and by hand from the Actions tab.
- `analyze.mjs` writes a Korean analysis for each memo that has a PDF but no `analysis/<barcode>.json` (at most 5 per run). It calls an LLM API and needs a repository secret: `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`. Optional repository variable `LLM_MODEL` picks the model. Without a key this step is skipped and the memos wait.
- `update.mjs` pulls notices, reads POSCO rates and rebuilds `index.html`. The result is committed and the site redeploys.
- To try the analysis without saving anything: Actions > Update AD/CVD data > Run workflow, and give a memo barcode in `test_barcode`.

**Public decision memos:** the workflow queries [FR Notices](https://access.trade.gov/frnotices) for each tracked case, skips rejected filings and mirrors new PDFs before analysis. A manual run with an empty barcode also verifies a sample PDF byte for byte. Incomplete coverage or download failure is flagged in Actions rather than dropping saved documents. No Mac required. Check the Actions summary for case and download counts. This covers decision memos listed on FR Notices, not every filing in ACCESS.

The page also checks the Federal Register API each time it is opened and shows newer notices without rates. `data.json` is the build cache.

Preliminary results can change in the final results. This page is a reading aid, not legal advice.
