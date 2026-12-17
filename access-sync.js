// ACCESS sync. Runs inside the Aside REPL, because ACCESS needs the browser's signed-in session.
// This file is the body of: async function (fetch, fs, path, sleep, DIR, budgetMs) { ... }
// It lists Decision Memos for the tracked cases and mirrors the PDFs into DIR/memos. Safe to re-run; it resumes.
const t0 = Date.now();
const START = '2024-01-01';
const API = 'https://accessmanagement-apim.azure-api.net/api/public/';
const DEFAULT_CASES = ['A-580-881', 'C-580-882', 'A-580-878', 'C-580-879', 'A-580-883', 'C-580-884', 'A-580-887', 'C-580-888', 'A-580-836', 'C-580-837', 'A-580-891', 'A-580-834', 'C-580-835', 'A-580-872', 'A-580-915'];
const out = { ok: false, listed: [], newDocs: [], downloaded: [], pending: 0, rateLimitedSeconds: 0, errors: [] };
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(path.join(DIR, f), 'utf8')); } catch (e) { return d; } };
const state = await readJson('access.json', { listedAt: {}, docs: [] });
let cases = DEFAULT_CASES;
const cj = await readJson('cases.json', null);
if (cj && Object.keys(cj).length) cases = Object.keys(cj);
await fs.mkdir(path.join(DIR, 'memos'), { recursive: true });

let tok = null;
async function token() {
  if (tok) return tok;
  const r = await fetch('https://access.trade.gov/api/external/token');
  if (!r.ok) throw new Error('ACCESS_LOGIN_NEEDED (token HTTP ' + r.status + ')');
  const t = (await r.text()).trim();
  try { const j = JSON.parse(t); tok = typeof j === 'string' ? j : (j.token || j.accessToken || j.access_token); } catch (e) { tok = t.replace(/^"|"$/g, ''); }
  if (!tok) throw new Error('ACCESS_LOGIN_NEEDED (empty token)');
  return tok;
}
async function post(name, body) {
  const r = await fetch(API + name, { method: 'POST', headers: { authorization: 'Bearer ' + (await token()), 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
  const text = await r.text();
  if (r.status === 429) { const m = text.match(/(\d+) seconds/); const e = new Error('rate limit'); e.wait = m ? Number(m[1]) : 60; throw e; }
  if (r.status === 401 || r.status === 403) throw new Error('ACCESS_LOGIN_NEEDED (' + name + ' HTTP ' + r.status + ')');
  if (!r.ok) throw new Error(name + ' HTTP ' + r.status + ' ' + text.slice(0, 120));
  return text;
}
const left = () => budgetMs - (Date.now() - t0);
const save = async () => { state.synced = new Date().toISOString(); await fs.writeFile(path.join(DIR, 'access.json'), JSON.stringify(state)); };
const exists = async f => { try { await fs.access(f); return true; } catch (e) { return false; } };

try {
  // 1) list Decision Memos per case (at most once every 20 hours per case)
  const known = new Set(state.docs.map(d => d.barcode));
  for (const c of cases) {
    if (left() < 15000) break;
    const last = state.listedAt[c] ? Date.parse(state.listedAt[c]) : 0;
    if (Date.now() - last < 20 * 3600e3) continue;
    const body = { result: [], filters: { caseTitle: '', country: '', segmentSpecificInfo: '', segmentBeginDate: null, segmentEndDate: null, securityClassification: '', filedOnBehalfOf: '', organization: '', caseNumber: c, segment: '', documentType: 'Decision Memo', documentTitle: '', barcode: '', filedDateFrom: null, filedDateTo: null }, pager: { currentPageIndex: 0, totalPageCount: 0, itemsPerPage: 100 }, sort: { name: 'FiledDate', direction: 'desc' }, totalItemCount: 0, filteredItemCount: 0, statusCode: 0, errorMessage: '' };
    const j = JSON.parse(await post('search', body));
    for (const x of (j.result || [])) {
      if (x.caseNumber !== c || x.filedDate < START || x.securityClassification !== 'Public Document' || x.organization !== 'USDOC') continue;
      if (known.has(x.barcode)) continue;
      known.add(x.barcode);
      const d = { id: x.id, barcode: x.barcode, case: c, filed: x.filedDate.slice(0, 10), seg: String(x.segment || '').split(' ')[0], info: x.segmentSpecificInfo || '', b: x.segmentBeginDate || '', e: x.segmentEndDate || '', title: x.documentTitle || '' };
      state.docs.push(d); out.newDocs.push(d.barcode + ' ' + c + ' ' + d.filed + ' ' + d.title);
    }
    state.listedAt[c] = new Date().toISOString(); out.listed.push(c);
    await save();
    await sleep(4500);
  }
  // 2) mirror PDFs that are not on disk yet
  const want = state.docs.filter(d => !/REJECTED/i.test(d.info + ' ' + d.title));
  for (const d of want) {
    const f = path.join(DIR, 'memos', d.barcode + '.pdf');
    if (await exists(f)) continue;
    if (left() < 12000) { out.pending++; continue; }
    const txt = await post('download', { eFileId: d.id, fileRequestType: 1 });
    const m = txt.match(/https:\/\/[^"\s\\]+/);
    if (!m) { out.errors.push(d.barcode + ': no download url in response (' + txt.slice(0, 80).replace(/sig=[^&"]+/, 'sig=x') + ')'); continue; }
    const r = await fetch(m[0]);
    const buf = Buffer.from(await r.arrayBuffer());
    if (!r.ok || buf.slice(0, 4).toString() !== '%PDF') { out.errors.push(d.barcode + ': not a PDF (HTTP ' + r.status + ')'); continue; }
    await fs.writeFile(f, buf);
    out.downloaded.push(d.barcode);
    await sleep(700);
  }
  out.ok = true;
} catch (e) {
  if (e.wait) out.rateLimitedSeconds = e.wait; else out.errors.push(String(e.message || e));
}
for (const d of state.docs) if (!/REJECTED/i.test(d.info + ' ' + d.title) && !(await exists(path.join(DIR, 'memos', d.barcode + '.pdf')))) out.pending++;
out.pending = state.docs.filter(d => !/REJECTED/i.test(d.info + ' ' + d.title)).length - (await fs.readdir(path.join(DIR, 'memos'))).filter(n => n.endsWith('.pdf')).length;
await save();
out.totalDocs = state.docs.length;
return out;
