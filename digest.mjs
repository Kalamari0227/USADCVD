#!/usr/bin/env node
// Makes a condensed reading copy of each memo text (text/<barcode>.txt -> digest/<barcode>.txt) for analysis.
// Keeps the summary, every heading, and the paragraphs that carry decisions; drops footnotes, scope text and party arguments.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const CAP = 46000;
const CUE = /Commerce[’']s Position|percent ad valorem|we (continue to |preliminarily |also |therefore )?(determine|find|conclude|are applying|applied|relied|have (made|revised|changed))|adverse (facts|inference)|facts (otherwise )?available|de minimis|POSCO|not selected|non-selected|changes (since|from) the prelim|ministerial|verification|particular market situation|cost-based PMS|differential pricing|duty drawback|cross-own|specific(ity)? |benchmark|countervailable|not countervailable|rescind|no shipment/i;

export function digest(raw) {
  const lines = raw.replace(/\r/g, '').split('\n').filter(l => !/^\s*(Barcode:|Filed By:)/.test(l));
  let paras = lines.join('\n').split(/\n\s*\n|\f/).map(p => p.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  paras = paras.filter(p => !/^\d{1,3}$/.test(p));                                    // page numbers
  paras = paras.filter(p => !/^\d{1,3} (See|Id\.|Ibid|\d+ (CFR|FR|U\.S\.C)|Section \d|[A-Z][a-z]+ (Brief|Rebuttal|Letter|IQR|SQR)|We note|For (a|further)|As (noted|discussed)|In (the|its)|The (Act|petitioners|term))/.test(p)); // footnotes
  // drop the scope section
  const out = [];
  let skip = false;
  const isRoman = p => /^[IVX]{1,5}\.\s+[A-Z]/.test(p) && p.length < 140;
  for (const p of paras) {
    if (isRoman(p)) skip = /SCOPE OF THE (ORDER|INVESTIGATION|INQUIR)/i.test(p);
    if (!skip) out.push(p);
  }
  const isHeading = p => (/^Comment \d+[A-Za-z]?[:.]/.test(p) && p.length < 420) || (p.length < 170 && (isRoman(p) || /^([A-Z]\.\s+[A-Z]|\d{1,2}\.\s+[A-Z]|[a-z]\.\s+[A-Z]|Commerce[’']s Position)/.test(p)));
  const build = trim => {
    const res = [];
    let used = 0, inArgs = false, argKept = 0;
    for (const p of out) {
      if (used < 5000) { res.push(p); used += p.length; continue; }                   // header + summary
      if (isHeading(p)) {
        res.push('\n## ' + p);
        if (/^Comment \d/.test(p)) { inArgs = true; argKept = 0; }
        if (/^Commerce[’']s Position/.test(p)) inArgs = false;
        continue;
      }
      if (/^Commerce[’']s Position/.test(p)) inArgs = false;
      if (inArgs) { if (argKept < 2) { res.push('(주장) ' + p.slice(0, 260)); argKept++; } continue; }  // party arguments: first lines only
      if (CUE.test(p)) res.push(p.length > trim ? p.slice(0, trim) + ' […]' : p);
    }
    return res.join('\n');
  };
  let d = build(1100);
  for (const t of [800, 600, 450, 320, 240]) { if (d.length <= CAP) break; d = build(t); }
  if (d.length > CAP) d = d.slice(0, CAP) + '\n[… digest cut at ' + CAP + ' characters; see the full text]';
  return d;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await fs.mkdir(path.join(DIR, 'digest'), { recursive: true });
  const names = (await fs.readdir(path.join(DIR, 'text'))).filter(n => n.endsWith('.txt'));
  const stats = [];
  for (const n of names) {
    const raw = await fs.readFile(path.join(DIR, 'text', n), 'utf8');
    const d = digest(raw);
    await fs.writeFile(path.join(DIR, 'digest', n), d);
    stats.push([n.replace('.txt', ''), raw.length, d.length]);
  }
  console.log(JSON.stringify({ files: stats.length, rawChars: stats.reduce((a, s) => a + s[1], 0), digestChars: stats.reduce((a, s) => a + s[2], 0), stats }));
}
