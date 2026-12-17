# How to analyse a decision memo

You analyse U.S. Department of Commerce AD/CVD decision memoranda (public documents from ACCESS) for a Korean user who tracks POSCO's steel products. The result is shown on a web page next to the memo PDF.

## Input

A batch file (JSON array). Each entry has `barcode`, `case` (A- = antidumping, C- = countervailing), `product`, `filed`, `segment` (e.g. `REV:2023-2024` = administrative review of that period, `CIRC` circumvention inquiry, `CCR` changed circumstances review, `SUNR` sunset review, `INV` investigation), `title`, and `text` (full memo text path).

For each entry:

1. Read the condensed copy at `digest/<barcode>.txt` (same folder as this guide) in full. It keeps the summary, headings and the paragraphs that carry decisions. Lines starting with `(주장)` are the first lines of a party's argument.
2. Open the full text (`text` path) only to check a number or passage you are unsure about. Use `grep -n` or `sed -n 'A,Bp'` on it; do not read the whole file.
3. Write `analysis/<barcode>.json` (same folder as this guide).

Work only from the memo. No web search. Do not invent or infer numbers. If the memo does not state something, leave the field empty. Preliminary memos often give no overall margin; that is normal.

## Output: one JSON object per memo

```json
{
  "barcode": "4973677-02",
  "summary": "2~4문장. 어떤 단계의 메모인지, 심사 기간, 조사 대상 기업, 전체 결론.",
  "posco": "1~3문장. POSCO의 지위(개별 조사 대상/비선정/해당 없음)와 POSCO에 대한 결론, POSCO에 영향을 준 핵심 판단.",
  "rates": [{ "company": "POSCO", "rate": "0.00%", "kind": "덤핑마진" }],
  "issues": [{ "title": "쟁점 제목", "position": "상무부 판단과 핵심 이유 1~2문장.", "posco": true }],
  "programs": [{ "name": "Program name as written in the memo", "rate": "0.05%", "note": "한 줄 설명" }],
  "changes": "최종 메모일 때만: 예비 결과에서 달라진 점 1~2문장. 아니면 빈 문자열.",
  "notes": ["메모에 근거한 실무상 눈여겨볼 점, 최대 3개"]
}
```

Rules for the fields:

- Write every text field in Korean, plain declarative style ("…했다", "…이다"). Keep company names, program names, statute and case names in English as written. Keep it short and concrete.
- `posco`: if POSCO is not part of the memo, write "이 메모는 POSCO를 다루지 않는다." and say in a few words who it covers.
- `rates`: only rates the memo itself states for a company (a total margin or total subsidy rate). `kind` is "덤핑마진" or "보조금율". Use `[]` when the memo states none.
- `issues`: for a final memo, one entry per Comment, in order (translate the title; if there are more than 12, keep the 12 most substantive and say so in `notes`). For a preliminary or other memo, 3 to 7 key determinations (for example respondent selection, affiliation or single-entity treatment, particular market situation, differential pricing, cost adjustments, facts available, benchmark choice, attribution). `posco` is true when the issue concerns POSCO or was raised by POSCO.
- `programs`: countervailing memos only. Programs found countervailable, with POSCO's rate for each when the memo gives it (otherwise the rate the memo gives and say whose in `note`, or "-"). At most 15, highest rate first. Use `[]` for antidumping memos.
- `notes`: things a trade practitioner would want to know, each grounded in the memo (verification plans, facts available, a method change, a court remand, an issue deferred to the final). No speculation and no advice.
- Quote numbers exactly as written, with the percent sign.

After writing each file, check it parses: `node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" analysis/<barcode>.json`

## Final answer

One line per memo: `<barcode> | <한 문장 한국어 요지>`. Then list any memo you could not analyse and why. Nothing else.
