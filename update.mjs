#!/usr/bin/env node
// Rebuilds posco-steel-adcvd.html from Federal Register data. Usage: node update.mjs [--debug]
import {buildIntelligence} from './intelligence.mjs';
import {buildCourts} from './courts.mjs';
import {buildLex} from './lexicon.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileP = promisify(execFile);

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(DIR, 'index.html');
const CACHE = path.join(DIR, 'data.json');
// Optional extra copies of the built page, listed in local.json (not published).
let COPIES = [];
try { COPIES = JSON.parse(await fs.readFile(path.join(DIR, 'local.json'), 'utf8')).copies || []; } catch {}
const VERSION = 4;
const DEBUG = process.argv.includes('--debug');

const sharedSrc = await fs.readFile(path.join(DIR, 'shared.js'), 'utf8');
const S = new Function(sharedSrc + '\nreturn { START, TERMS, PRODUCTS, apiUrl, classify, classifyOmnibus, typeFromCases, segFor };')();

async function getText(url, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'posco-adcvd-tracker/1.0', Accept: '*/*' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } catch (e) { last = e; await new Promise(res => setTimeout(res, 800 * (i + 1))); }
  }
  throw new Error(url + ' -> ' + last.message);
}
async function listAll(url) {
  const out = [];
  while (url) {
    const j = JSON.parse(await getText(url));
    out.push(...(j.results || []));
    url = j.next_page_url || null;
  }
  return out;
}
async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; await fn(it); } }));
}
const ent = s => s.replace(/&amp;/g, '&').replace(/&nbsp;|&#160;|&thinsp;|&ensp;|&emsp;/g, ' ').replace(/&ldquo;|&rdquo;/g, '"').replace(/&lsquo;|&rsquo;/g, "'").replace(/&mdash;|&ndash;/g, '-').replace(/&[a-z#0-9]+;/gi, ' ');
const cell = s => ent(s.replace(/<sup[\s\S]*?<\/sup>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const strip = s => ent(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const POSCO_RE = /POSCO|Pohang Iron/i;
const NS_RE = /Not Selected|Non-Selected|Non-Examined|Not Individually|Non-Individually|Not Examined|Review-Specific/i;

// POSCO rows of the rate tables, and whether POSCO sits in a "companies not selected" appendix.
function extract(html) {
  const text = strip(html);
  const posco = (text.match(/POSCO|Pohang Iron/g) || []).length;
  const rates = [];
  let nsRate = null;
  for (const t of html.matchAll(/<table[\s\S]*?<\/table>/gi)) {
    const rows = [...t[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(r => [...r[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(c => cell(c[1])));
    const head = rows.length ? (rows[0][rows[0].length - 1] || '') : '';
    for (const cells of rows) {
      if (cells.length < 2) continue;
      const name = cells[0].replace(/[\s*\u2020\u2021]+$/, '').replace(/\s\d{1,2}$/, '').trim();
      const val = cells[cells.length - 1].replace(/^[\s*]+|[\s*]+$/g, '');
      if (!/^\(?\d+(\.\d+)?\)?$/.test(val) && !/^de minimis$/i.test(val)) continue;
      if (POSCO_RE.test(name) && name.length < 300) {
        if (!rates.some(x => x.n === name && x.r === val)) rates.push({ n: name, r: val, h: head });
      } else if (NS_RE.test(name) && !nsRate) nsRate = { l: name, r: val };
    }
  }
  let inNs = false;
  const resc = [];
  for (let part of html.split(/<h\d[^>]*>\s*Appendix[^<]*<\/h\d>/i).slice(1)) {
    part = part.split(/<h\d[^>]*>\s*Footnotes|<div[^>]*class="[^"]*footnote/i)[0];
    const hm = part.match(/<h\d[^>]*>([\s\S]*?)<\/h\d>/i);
    const head = hm ? cell(hm[1]) : '';
    const items = [...part.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => cell(m[1])).filter(s => POSCO_RE.test(s) && s.length < 200).map(s => s.replace(/^\d+\.\s*/, ''));
    if (!items.length) continue;
    if (NS_RE.test(head)) inNs = true;
    else if (/No Reviewable|Rescind|Rescission|No Shipment|No Entries/i.test(head)) resc.push(...items);
  }
  return { posco, rates, ns: (!rates.length && inNs && nsRate) ? nsRate : null, resc };
}
function extractOmnibus(html, cases) {
  const found = [], poscoCases = [], names = [], perBy = {};
  let per = '';
  for (const c of cases) {
    const i = html.indexOf(c);
    if (i < 0) continue;
    found.push(c);
    // Company rows listed under this case, up to the next case number.
    const rest = html.slice(i + c.length);
    const nx = rest.search(/[AC]-\d{3}-\d{3}/);
    const seg = rest.slice(0, nx < 0 ? 20000 : Math.min(nx, 60000));
    const tds = [...seg.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => cell(m[1])).filter(s => POSCO_RE.test(s) && s.length < 120);
    if (tds.length) poscoCases.push(c);
    for (const n of tds) if (!names.some(x => x.toLowerCase() === n.toLowerCase())) names.push(n);
    const pm = strip(seg).match(/\d{1,2}\/\d{1,2}\/\d{2,4}\s*[-\u2013]\s*\d{1,2}\/\d{1,2}\/\d{2,4}/);
    if (pm) { perBy[c] = pm[0].replace(/\s+/g, '').replace('\u2013', '-'); if (!per) per = perBy[c]; }
  }
  return { cases: found, poscoCases, poscoNames: names, posco: poscoCases.length, per, perBy };
}
const memoKind = t => /Post-?Prelim/i.test(t) ? '결정 메모 (예비 후 분석)' : /Prelim/i.test(t) ? '결정 메모 (예비)' : /Ministerial/i.test(t) ? '결정 메모 (오류 정정)' : /Final/i.test(t) ? '결정 메모 (최종)' : '결정 메모';
const rateText = r => r.src === 'A' ? (r.an ? 'memo analysed' : 'memo, analysis pending') : r.rates && r.rates.length ? r.rates.map(x => x.n + ' ' + x.r + '%').join('; ')
  : r.ns ? 'non-selected rate ' + r.ns.r + '% (POSCO in list)' : r.omni ? (r.posco ? (r.poscoNames || []).join(', ') + ' under review' : '-') : r.posco ? 'no POSCO row in rate table' : 'POSCO not mentioned';

const errors = [];
const rows = new Map();
for (const term of S.TERMS) {
  for (const d of await listAll(S.apiUrl(term, S.START))) {
    const r = S.classify(d);
    if (r && !rows.has(r.id)) rows.set(r.id, r);
  }
}
if (rows.size < 20) throw new Error('Too few notices found (' + rows.size + '); not overwriting the page.');

const caseMap = {};
for (const r of rows.values()) for (const c of r.cases) caseMap[c] = r.p[0];
await pool(Object.keys(caseMap), 4, async c => {
  for (const d of await listAll(S.apiUrl('"' + c + '"', S.START))) {
    const r = S.classifyOmnibus(d, c, caseMap);
    if (!r) continue;
    const ex = rows.get(r.id);
    if (ex) { if (!ex.cases.includes(c)) { ex.cases.push(c); ex.t = S.typeFromCases(ex.cases); } }
    else rows.set(r.id, r);
  }
});

let prev = {};
try { prev = JSON.parse(await fs.readFile(CACHE, 'utf8')); } catch {}
const cache = prev.v === VERSION ? (prev.docs || {}) : {};
const htmlMemo = new Map();
const getHtml = url => { if (!htmlMemo.has(url)) htmlMemo.set(url, getText(url)); return htmlMemo.get(url); };
await pool([...rows.values()], 6, async r => {
  r.cases.sort();
  const key = r.cases.join(',');
  if (cache[r.id] && cache[r.id].key === key) { Object.assign(r, cache[r.id].x); return; }
  try {
    const html = await getHtml(r.body);
    const x = r.omni ? extractOmnibus(html, r.cases) : extract(html);
    cache[r.id] = { key, x };
    Object.assign(r, x);
  } catch (e) { errors.push(r.id + ': ' + e.message); r.err = true; }
});

const list = [...rows.values()]
  .filter(r => !(r.omni && !r.err && !r.cases.length))
  .map(r => { if (r.omni) r.t = S.typeFromCases(r.cases); const { body, ...rest } = r; return rest; })
  .sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : a.id < b.id ? 1 : -1);

// ---- ACCESS decision memos (listed and mirrored by access-sync.js, analysed into analysis/<barcode>.json) ----
await fs.writeFile(path.join(DIR, 'cases.json'), JSON.stringify(caseMap));
let access = { docs: [] };
try { access = JSON.parse(await fs.readFile(path.join(DIR, 'access.json'), 'utf8')); } catch {}
const have = async f => { try { await fs.access(path.join(DIR, f)); return true; } catch { return false; } };
const segs = {};
const setSeg = (c, key, b, e) => { if (!b || !e) return; segs[c] = segs[c] || {}; if (!segs[c][key]) segs[c][key] = { b, e }; };
const todoAnalysis = [], memoRows = [];
await fs.mkdir(path.join(DIR, 'text'), { recursive: true });
await fs.mkdir(path.join(DIR, 'analysis'), { recursive: true });
for (const d of access.docs || []) {
  if (/REJECTED/i.test(d.info + ' ' + d.title) || !caseMap[d.case]) continue;
  let sgx = ['CCR', 'SUNR', 'CIRC', 'INV'].includes(d.seg) ? d.seg : 'ETC', per = '';
  if (d.seg === 'REV' && d.b && d.e) { const y1 = d.b.slice(0, 4), y2 = d.e.slice(0, 4); per = y1 === y2 ? y1 : y1 + '-' + y2; sgx = 'REV:' + per; setSeg(d.case, sgx, d.b.slice(0, 10), d.e.slice(0, 10)); }
  const file = 'memos/' + d.barcode + '.pdf';
  const hasPdf = await have(file);
  let an = null;
  try { an = JSON.parse(await fs.readFile(path.join(DIR, 'analysis', d.barcode + '.json'), 'utf8')); } catch {}
  if (!process.env.CI && hasPdf && !(await have('text/' + d.barcode + '.txt'))) {  // text copies are only needed locally, for analysis
    try { await execFileP('pdftotext', ['-enc', 'UTF-8', path.join(DIR, file), path.join(DIR, 'text', d.barcode + '.txt')]); } catch (e) { errors.push('pdftotext ' + d.barcode + ': ' + e.message); }
  }
  if (hasPdf && !an) todoAnalysis.push({ barcode: d.barcode, case: d.case, product: caseMap[d.case], filed: d.filed, segment: sgx, title: d.title, text: path.join(DIR, 'text', d.barcode + '.txt') });
  memoRows.push({ id: 'M' + d.barcode, src: 'A', d: d.filed, p: [caseMap[d.case]], t: S.typeFromCases([d.case]), k: memoKind(d.title), per, title: d.title + (d.info ? ' (' + d.info + ')' : ''), url: '', cases: [d.case], file: hasPdf ? file : '', sgx, barcode: d.barcode, an });
}
for (const r of list) if (r.perBy) for (const [c, p] of Object.entries(r.perBy)) {
  const m = p.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})-(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m) { const iso = (mo, da, y) => (y.length === 2 ? '20' + y : y) + '-' + mo.padStart(2, '0') + '-' + da.padStart(2, '0'); setSeg(c, S.segFor(r, c), iso(m[1], m[2], m[3]), iso(m[4], m[5], m[6])); }
}
list.push(...memoRows);
list.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : a.id < b.id ? 1 : -1);

const generated = new Date().toISOString();
const DATA = { generated, start: S.START, caseMap, segs, rows: list };
DATA.lex = await buildLex(DIR,memoRows);
DATA.courts = await buildCourts(DIR,memoRows);
DATA.insights = await buildIntelligence(DIR,DATA,S.segFor,errors);
if (memoRows.some(m=>m.file)&&(!Object.keys(DATA.courts.by).length||!Object.values(DATA.insights.docs).some(x=>x.pages))) throw new Error('PDF extraction unavailable: not replacing working indexes');
if(DATA.insights.selected.length && !DATA.insights.rates.length || DATA.insights.warnings.length >= 10) throw new Error('Evidence extraction unexpectedly empty: keep the last valid build');
const json = JSON.stringify(DATA).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const tpl = await fs.readFile(path.join(DIR, 'template.html'), 'utf8');
if (!tpl.includes('/*__SHARED__*/') || !tpl.includes('/*__DATA__*/')) throw new Error('template.html placeholders missing');
const html = tpl.replace('/*__SHARED__*/', () => sharedSrc).replace('/*__DATA__*/', () => 'var DATA = ' + json + ';');
await fs.writeFile(OUT, html, 'utf8');
const copied = [];
for (const c of COPIES) { try { await fs.writeFile(c, html, 'utf8'); copied.push(c); } catch (e) { errors.push('copy ' + c + ': ' + e.message); } }

const prevIds = new Set(prev.rowIds || []);
const added = prev.rowIds ? list.filter(r => !prevIds.has(r.id)) : [];
await fs.writeFile(CACHE, JSON.stringify({ v: VERSION, generated, docs: cache, rowIds: list.map(r => r.id) }), 'utf8');

if (DEBUG) for (const r of list) console.log([r.d, r.id, r.p.join('+'), r.t, r.k, r.per, r.cases.join(','), 'posco=' + r.posco, rateText(r), r.resc && r.resc.length ? 'resc=' + r.resc.join('|') : ''].join(' | '));
const byProd = {};
for (const r of list) if (!r.omni && !r.src) byProd[r.p[0]] = (byProd[r.p[0]] || 0) + 1;
console.log(JSON.stringify({
  ok: true, generated, firstRun: !prev.rowIds, total: list.length, productNotices: list.filter(r => !r.omni && !r.src).length, memos: memoRows.length, memosWithPdf: memoRows.filter(r => r.file).length, memosAnalysed: memoRows.filter(r => r.an).length, todoAnalysis,
  omnibusRows: list.filter(r => r.omni).length, byProduct: byProd, cases: Object.keys(caseMap).sort(),
  added: added.map(r => ({ date: r.d, product: r.p.join('+'), type: r.t, kind: r.k, period: r.per, posco: rateText(r), title: r.title, url: r.url })),
  out: OUT, copied, errors
}, null, 1));
