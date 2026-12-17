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
| `access-sync.js` | Lists and mirrors decision memos from ACCESS. Needs a signed-in ACCESS browser session. |
| `digest.mjs`, `ANALYSIS_GUIDE.md` | Condensed reading copies of memos and the rules used for the analyses. |

## Sources

- Federal Register API (federalregister.gov): notices from the International Trade Administration and the ITC since 2024-01-01. POSCO rates are read from each notice's rate table.
- ACCESS (access.trade.gov): decision memoranda per case and segment.

## Updating

`node update.mjs` rebuilds `index.html` (Node 20+, `pdftotext` on PATH for new memos). The page also checks the Federal Register API each time it is opened and shows newer notices without rates.

Preliminary results can change in the final results. This page is a reading aid, not legal advice.
