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

Two jobs keep it current:

- **GitHub Actions** (`.github/workflows/update.yml`), weekdays after the Federal Register publishes: runs `node update.mjs`, which pulls notices, reads POSCO rates, rebuilds `index.html` from `access.json`, `memos/` and `analysis/`, and commits the result. No secrets needed. It can also be started by hand from the Actions tab.
- **A local job** on the owner's computer: signs in to ACCESS (login + CAPTCHA, so it cannot run on a server), mirrors new decision memos, writes their analyses and uploads them here.

The page also checks the Federal Register API each time it is opened and shows newer notices without rates. `data.json` is the build cache.

Preliminary results can change in the final results. This page is a reading aid, not legal advice.
