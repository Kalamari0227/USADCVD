// Node 22+: node access-public.mjs [--verify-pdf]. No cookies or credentials.
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const root = import.meta.dirname;
const memos = join(root, 'memos');
const api = 'https://accessmanagement-apim.azure-api.net/api/public/';
const blob = 'https://accessmodernizationprod.blob.core.windows.net';
const start = '2024-01-01', pageSize = 100, maxPDF = 64 * 1024 * 1024;
const verify = process.argv.includes('--verify-pdf');
const out = { ok: false, cases: 0, listed: [], known: 0, matched: 0, found: 0,
  newDocs: [], downloaded: [], pending: 0, verifiedPdf: null, retries: 0,
  rateLimitedSeconds: 0, errors: [] };
let step = 'initialization', nextRequest = 0;
// Only our own diagnostics may reach stdout. Fetch and parser errors can contain SAS URLs.
class SyncError extends Error {}
function check(condition, message) { if (!condition) throw new SyncError(message); }
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const count = x => Number.isSafeInteger(x) && x >= 0;
const caseNo = x => typeof x === 'string' && /^[AC]-\d{3}-\d{3}$/.test(x);
const barcode = x => typeof x === 'string' && /^\d{7}-\d{2}$/.test(x);
const rejected = d => /REJECTED/i.test(d.info + ' ' + d.title);
function date(s) {
  return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
}
function parse(text) {
  try { return JSON.parse(text); } catch { throw new SyncError('invalid JSON'); }
}
async function read(name) {
  const path = join(root, name);
  check((await fs.lstat(path)).isFile(), 'expected regular JSON file');
  return parse(await fs.readFile(path, 'utf8'));
}
async function bytes(r, limit) {
  check(Number(r.headers.get('content-length')) <= limit, 'response too large');
  const parts = [];
  let size = 0;
  for await (const part of r.body) {
    size += part.length;
    check(size <= limit, 'response too large');
    parts.push(part);
  }
  return Buffer.concat(parts, size);
}
async function request(url, body) {
  for (let attempt = 0; ; attempt++) {
    await sleep(Math.max(0, nextRequest - Date.now()));
    let delay = 15000 * 2 ** attempt, reason = 'network failure or timeout';
    try {
      const r = await fetch(url, { redirect: 'error', credentials: 'omit',
        signal: AbortSignal.timeout(body ? 30000 : 60000),
        ...(body && { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body) }) });
      if (r.status === 200) {
        const data = await bytes(r, body ? 4 * 1024 * 1024 : maxPDF);
        return body ? parse(data.toString('utf8')) : data;
      }
      reason = 'HTTP ' + r.status;
      check(r.status === 429 || r.status === 408 || r.status >= 500, reason);
      const retry = r.headers.get('retry-after');
      if (retry) delay = Math.max(delay, /^\d+$/.test(retry) ? Number(retry) * 1000 : (Date.parse(retry) - Date.now()) || 0);
      if (r.status === 429) {
        const seconds = (await bytes(r, 65536)).toString().match(/(\d+)\s+seconds/i)?.[1];
        delay = Math.max(delay, 60000 * 2 ** attempt, Number(seconds || 0) * 1000 + 1000);
        out.rateLimitedSeconds = Math.ceil(delay / 1000);
      } else await r.body?.cancel();
    } catch (e) {
      if (e instanceof SyncError) throw e;
    } finally { nextRequest = Date.now() + 4000; }
    check(attempt < 2 && delay <= 300000, reason);
    out.retries++;
    await sleep(delay);
  }
}
function validate(d) {
  check(record(d) && caseNo(d.case) && barcode(d.barcode) && count(d.id) && d.id > 0,
    'invalid document identity');
  check(date(d.filed) && (d.b === '' || date(d.b)) && (d.e === '' || date(d.e)) &&
    (!d.b || !d.e || d.b <= d.e), 'invalid document dates');
  check([d.title, d.info, d.seg].every(x => typeof x === 'string' && x.length <= 4096 &&
    !/[\x00-\x1f]/.test(x)) && d.title.trim() && /^[A-Z0-9_-]+$/.test(d.seg), 'invalid document metadata');
}
async function list(c, found, existing) {
  let total;
  const seen = new Set();
  for (let index = 0; ; index++) {
    const j = await request(api + 'frnotices', { result: [], filters: { caseNumber: c, documentType: 'Decision Memo' },
      pager: { currentPageIndex: index, totalPageCount: 0, itemsPerPage: pageSize },
      sort: { name: 'FiledDate', direction: 'desc' }, totalItemCount: 0, filteredItemCount: 0,
      statusCode: 0, errorMessage: '' });
    check(j?.statusCode === 0 && !j.errorMessage && Array.isArray(j.result) &&
      j.filters?.caseNumber === c && j.filters.documentType === 'Decision Memo', 'invalid FR search response');
    total ??= j.filteredItemCount;
    check(count(total) && total <= 10000 && total === j.filteredItemCount && count(j.totalItemCount) &&
      total <= j.totalItemCount && j.pager?.currentPageIndex === index && j.pager.itemsPerPage === pageSize &&
      j.pager.totalPageCount === Math.ceil(total / pageSize) &&
      j.result.length === Math.min(pageSize, total - index * pageSize), 'inconsistent FR result counts');
    for (const x of j.result) {
      check(typeof x?.caseNumber === 'string' && typeof x.documentType === 'string', 'missing FR selectors');
      // Some FR results have trailing spaces in the case number. Never normalize or import them.
      if (x.caseNumber !== c || x.documentType !== 'Decision Memo') continue;
      check(typeof x.filedDate === 'string' &&
        date(x.filedDate.slice(0, 10)) && Number.isFinite(Date.parse(x.filedDate)), 'unexpected FR row');
      check(barcode(x.barcode) && !seen.has(x.barcode), 'invalid or repeated FR barcode');
      seen.add(x.barcode);
      // Public FR Notices does not normally include classification/organization fields.
      if (x.filedDate < start || ('securityClassification' in x && x.securityClassification !== 'Public Document') ||
          ('organization' in x && x.organization !== 'USDOC') || x.isRejected) continue;
      const d = { id: x.id, barcode: x.barcode, case: c, filed: x.filedDate.slice(0, 10),
        seg: typeof x.segment === 'string' ? x.segment.split(' ')[0] : '', info: x.segmentSpecificInfo ?? '',
        b: x.segmentBeginDate ?? '', e: x.segmentEndDate ?? '', title: x.documentTitle };
      validate(d);
      const old = existing.get(d.barcode);
      if (rejected(d) || (old && rejected(old))) continue;
      check(!found.has(d.barcode) && (!old || (old.id === d.id && old.case === c && old.filed === d.filed)),
        'conflicting document identity');
      found.set(d.barcode, d);
      out.found++;
      if (old) out.matched++;
    }
    if ((index + 1) * pageSize >= total) return;
  }
}
function pdf(data) {
  check(data.subarray(0, 5).toString() === '%PDF-' && data.subarray(-2048).includes('%%EOF'), 'invalid or truncated PDF');
  return data;
}
async function download(d) {
  const response = await request(api + 'download', { eFileId: d.id, fileRequestType: 1 });
  check(response?.sasOperationStatus === 0 && typeof response.sasurl === 'string' && URL.canParse(response.sasurl),
    'invalid public download response');
  const url = new URL(response.sasurl);
  check(url.origin === blob && url.protocol === 'https:' && !url.username && !url.password && !url.hash &&
    url.pathname.endsWith('/' + d.barcode + '.pdf') && url.searchParams.get('sig'), 'unexpected download URL');
  return pdf(await request(url));
}
async function run() {
  check(process.argv.slice(2).every(x => x === '--verify-pdf'), 'usage: node access-public.mjs [--verify-pdf]');
  const cases = await read('cases.json'), state = await read('access.json');
  check(record(cases) && Object.keys(cases).length && Object.keys(cases).every(caseNo), 'invalid cases.json');
  check(record(state) && Array.isArray(state.docs) && record(state.listedAt), 'invalid access.json');
  const tracked = Object.keys(cases), existing = new Map(), found = new Map();
  out.cases = tracked.length;
  for (const d of state.docs) {
    validate(d);
    check(!existing.has(d.barcode), 'duplicate local barcode');
    existing.set(d.barcode, d);
    if (Object.hasOwn(cases, d.case) && d.filed >= start && !rejected(d)) out.known++;
  }
  await fs.mkdir(memos, { recursive: true });
  check((await fs.lstat(memos)).isDirectory(), 'unsafe memos directory');
  for (const c of tracked) {
    step = 'list ' + c;
    await list(c, found, existing);
    out.listed.push(c);
  }
  step = 'coverage';
  check(out.matched === out.known, 'not all known active memos matched');
  const missing = [], additions = [];
  let sample;
  for (const d of found.values()) {
    step = 'local PDF ' + d.barcode;
    if (!existing.has(d.barcode)) additions.push(d);
    const file = join(memos, d.barcode + '.pdf');
    let stat;
    try { stat = await fs.lstat(file); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if (!stat) { missing.push({ d, file }); continue; }
    check(stat.isFile() && stat.size <= maxPDF, 'unsafe local PDF');
    const data = pdf(await fs.readFile(file));
    if (verify && !sample && existing.has(d.barcode)) sample = { d, data };
  }
  out.pending = missing.length;
  if (verify) {
    step = 'verify PDF';
    check(sample, 'no existing public PDF to verify');
    step += ' ' + sample.d.barcode;
    check(sample.data.equals(await download(sample.d)), 'PDF byte comparison failed');
    out.verifiedPdf = sample.d.barcode;
  }
  // Stage complete downloads before publishing. Hard links never replace existing PDFs.
  if (!missing.length && !additions.length) return;
  step = 'staging';
  const tmp = await fs.mkdtemp(join(root, '.access-public-'));
  try {
    for (const { d } of missing) {
      step = 'download ' + d.barcode;
      await fs.writeFile(join(tmp, d.barcode), await download(d), { flag: 'wx' });
    }
    for (const { d, file } of missing) {
      step = 'install ' + d.barcode;
      await fs.link(join(tmp, d.barcode), file);
      out.downloaded.push(d.barcode);
      out.pending--;
    }
    if (additions.length) {
      step = 'append metadata';
      state.docs.push(...additions);
      state.synced = new Date().toISOString();
      for (const c of tracked) state.listedAt[c] = state.synced;
      await fs.writeFile(join(tmp, 'access.json'), JSON.stringify(state), { flag: 'wx' });
      await fs.rename(join(tmp, 'access.json'), join(root, 'access.json'));
      out.newDocs = additions.map(d => d.barcode);
    }
  } finally { await fs.rm(tmp, { recursive: true, force: true }); }
}
try {
  await run();
  out.ok = true;
} catch (e) {
  out.errors.push(step + ': ' + (e instanceof SyncError ? e.message : 'file or data error'));
  process.exitCode = 1;
}
console.log(JSON.stringify(out));
