#!/usr/bin/env node
// Server-side memo analysis: writes analysis/<barcode>.json for memos that have a PDF but no analysis yet.
// Needs ANTHROPIC_API_KEY or OPENAI_API_KEY in the environment (GitHub Actions secret). Optional LLM_MODEL.
// Usage: node analyze.mjs [--max N] [--count] [--dry] [--mock file]   TEST_BARCODE=<barcode> prints one analysis without saving.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { digest } from './digest.mjs';

const execFileP = promisify(execFile);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : (process.argv[i + 1] || ''); };
const has = n => process.argv.includes(n);
const MAX = Number(arg('--max') || 5);
const FULL_TEXT_CAP = 300000;   // characters; longer memos are sent as the condensed copy
const TEST = (process.env.TEST_BARCODE || '').trim();
if (TEST && !/^\d{6,8}-\d{2}$/.test(TEST)) { console.error('TEST_BARCODE must look like 4973677-02'); process.exit(1); }

const exists = async f => { try { await fs.access(path.join(DIR, f)); return true; } catch { return false; } };
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(path.join(DIR, f), 'utf8')); } catch { return d; } };

const access = await readJson('access.json', { docs: [] });
const caseMap = await readJson('cases.json', {});
const live = (access.docs || []).filter(d => !/REJECTED/i.test(d.info + ' ' + d.title));
let todo = [];
for (const d of live) if (await exists('memos/' + d.barcode + '.pdf') && !(await exists('analysis/' + d.barcode + '.json'))) todo.push(d);
todo.sort((a, b) => a.filed < b.filed ? 1 : -1);
if (has('--count')) { console.log(TEST ? 1 : todo.length); process.exit(0); }
if (TEST) { const d = live.find(x => x.barcode === TEST); if (!d) { console.error('Unknown barcode ' + TEST); process.exit(1); } todo = [d]; }
else todo = todo.slice(0, MAX);

const provider = process.env.ANTHROPIC_API_KEY ? 'anthropic' : process.env.OPENAI_API_KEY ? 'openai' : '';
const model = (process.env.LLM_MODEL || '').trim() || (provider === 'anthropic' ? 'claude-sonnet-5-5' : provider === 'openai' ? 'gpt-5.5' : '');
const summary = { ok: true, provider, model, analysed: [], test: null, skipped: '', errors: [] };
const finish = () => { console.log(JSON.stringify(summary, null, 1)); };

if (!todo.length) { summary.skipped = 'nothing to analyse'; finish(); process.exit(0); }
if (!provider && !has('--dry') && !arg('--mock')) { summary.skipped = 'no API key (set the ANTHROPIC_API_KEY or OPENAI_API_KEY repository secret); ' + todo.length + ' memo(s) waiting'; finish(); process.exit(0); }

const guide = await fs.readFile(path.join(DIR, 'ANALYSIS_GUIDE.md'), 'utf8');
const SYSTEM = guide + '\n\n## This run\n\nThe memo text is given to you inline, so ignore the steps about reading files, checking the file with node, and the "Final answer" section. Reply with the single JSON object for this memo and nothing else: no code fence, no commentary.';

async function memoText(d) {
  const t = path.join(DIR, 'text', d.barcode + '.txt');
  if (!(await exists('text/' + d.barcode + '.txt'))) {
    await fs.mkdir(path.join(DIR, 'text'), { recursive: true });
    await execFileP('pdftotext', ['-enc', 'UTF-8', path.join(DIR, 'memos', d.barcode + '.pdf'), t]);
  }
  return (await fs.readFile(t, 'utf8')).replace(/\r/g, '');
}
async function callModel(system, user) {
  if (provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model, max_tokens: 8000, system, messages: [{ role: 'user', content: user }] }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error('Anthropic API HTTP ' + r.status + ': ' + String((j.error && j.error.message) || '').slice(0, 300));
    return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  }
  const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('OpenAI API HTTP ' + r.status + ': ' + String((j.error && j.error.message) || '').slice(0, 300));
  return ((j.choices || [])[0] || {}).message?.content || '';
}
const str = v => typeof v === 'string' ? v.trim() : '';
function parse(raw, d, text) {
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('model reply has no JSON object');
  const j = JSON.parse(raw.slice(a, b + 1));
  const out = {
    barcode: d.barcode,
    summary: str(j.summary), posco: str(j.posco),
    rates: (Array.isArray(j.rates) ? j.rates : []).filter(x => x && str(x.company) && str(x.rate)).map(x => ({ company: str(x.company), rate: str(x.rate), kind: str(x.kind) })),
    issues: (Array.isArray(j.issues) ? j.issues : []).filter(x => x && str(x.title)).map(x => ({ title: str(x.title), position: str(x.position), posco: x.posco === true })),
    programs: (Array.isArray(j.programs) ? j.programs : []).filter(x => x && str(x.name)).slice(0, 15).map(x => ({ name: str(x.name), rate: str(x.rate) || '-', note: str(x.note) })),
    changes: str(j.changes),
    notes: (Array.isArray(j.notes) ? j.notes : []).map(str).filter(Boolean).slice(0, 3)
  };
  if (out.summary.length < 20 || !out.posco || !out.issues.length) throw new Error('analysis is missing summary, posco or issues');
  // Every percentage the analysis reports must appear in the memo text.
  const flat = text.replace(/\s+/g, ' ');
  const nums = [...new Set([...out.rates, ...out.programs].map(x => (x.rate.match(/\d+(?:\.\d+)?/) || [])[0]).filter(Boolean))];
  const missing = nums.filter(n => !flat.includes(n));
  if (missing.length) out.notes.push('자동 점검: 다음 수치는 메모 본문에서 그대로 찾지 못했다(' + missing.map(n => n + '%').join(', ') + '). PDF 원문으로 확인이 필요하다.');
  out.source = { by: 'github-actions', model: provider ? provider + '/' + model : 'mock', at: new Date().toISOString() };
  return out;
}

await fs.mkdir(path.join(DIR, 'analysis'), { recursive: true });
for (const d of todo) {
  try {
    const text = await memoText(d);
    const body = text.length <= FULL_TEXT_CAP ? text : digest(text) + '\n\n[The memo is very long; this is the condensed copy.]';
    const meta = { barcode: d.barcode, case: d.case, product: caseMap[d.case] || '', filed: d.filed, segment: d.seg === 'REV' && d.b ? 'REV:' + d.b.slice(0, 10) + '~' + d.e.slice(0, 10) : d.seg + (d.info ? ' ' + d.info : ''), title: d.title };
    const user = 'Memo metadata:\n' + JSON.stringify(meta, null, 1) + '\n\nMemo text:\n' + body;
    if (has('--dry')) { summary.analysed.push({ barcode: d.barcode, dry: true, promptChars: SYSTEM.length + user.length, fullText: text.length <= FULL_TEXT_CAP }); continue; }
    let raw;
    if (arg('--mock')) raw = await fs.readFile(arg('--mock'), 'utf8');
    else { try { raw = await callModel(SYSTEM, user); } catch (e) { if (/HTTP (401|403|404)/.test(e.message)) throw e; await new Promise(r => setTimeout(r, 4000)); raw = await callModel(SYSTEM, user); } }
    const out = parse(raw, d, text);
    if (TEST) { summary.test = out; continue; }
    if (arg('--mock')) { summary.analysed.push({ barcode: d.barcode, mock: true, issues: out.issues.length, programs: out.programs.length, notes: out.notes }); continue; }
    await fs.writeFile(path.join(DIR, 'analysis', d.barcode + '.json'), JSON.stringify(out, null, 1));
    summary.analysed.push({ barcode: d.barcode, case: d.case, filed: d.filed, issues: out.issues.length, programs: out.programs.length });
  } catch (e) { summary.errors.push(d.barcode + ': ' + e.message); }
}
finish();
