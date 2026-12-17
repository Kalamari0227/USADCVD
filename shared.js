// Shared by update.mjs (Node) and the page (browser). Plain script: globals only.
var START = '2024-01-01';
var API = 'https://www.federalregister.gov/api/v1/documents.json';
var TERMS = ['Korea steel', 'Korea "tin mill"', 'Korea "wire rod"', 'Korea "electrical steel"'];
var FIELDS = ['title', 'document_number', 'publication_date', 'html_url', 'body_html_url', 'type', 'agencies', 'docket_ids', 'abstract', 'pdf_url'];
var PRODUCTS = [
  { code: 'CRC', ko: '냉연강판', en: 'Cold-Rolled Steel Flat Products', re: /Cold-Rolled Steel Flat/i, alias: '냉연 CR cold rolled' },
  { code: 'CORE', ko: '내식성 코팅강판', en: 'Corrosion-Resistant Steel Products (CORE)', re: /Corrosion-Resistant Steel/i, alias: '도금 아연도금 도금강판 컬러강판 GI GA corrosion resistant' },
  { code: 'HRC', ko: '열연강판', en: 'Hot-Rolled Steel Flat Products', re: /Hot-Rolled Steel Flat/i, alias: '열연 HR hot rolled' },
  { code: 'PLATE', ko: '후판 (탄소·합금강 CTL)', en: 'Carbon and Alloy Steel Cut-to-Length Plate', re: /Carbon and Alloy Steel Cut-to-Length Plate/i, alias: '후판 CTL plate' },
  { code: 'CQPLATE', ko: '후판 (탄소강 CTL)', en: 'Cut-to-Length Carbon-Quality Steel Plate', re: /Cut-to-Length Carbon-Quality Steel Plate/i, alias: '후판 CTL plate carbon quality' },
  { code: 'WIRE', ko: '선재', en: 'Carbon and Alloy Steel Wire Rod', re: /Steel Wire Rod/i, alias: '선재 wire rod' },
  { code: 'SS', ko: '스테인리스 강판', en: 'Stainless Steel Sheet and Strip in Coils', re: /Stainless Steel Sheet and Strip/i, alias: 'STS 스테인리스 stainless' },
  { code: 'NOES', ko: '무방향성 전기강판', en: 'Non-Oriented Electrical Steel', re: /Non-Oriented Electrical Steel/i, alias: '전기강판 NO NOES electrical' },
  { code: 'TIN', ko: '주석도금강판', en: 'Tin Mill Products', re: /Tin Mill/i, alias: '석도강판 주석 tin mill' }
];

function apiUrl(term, since) {
  var u = API + '?conditions[term]=' + encodeURIComponent(term) + '&conditions[publication_date][gte]=' + since + '&per_page=1000&order=newest';
  for (var i = 0; i < FIELDS.length; i++) u += '&fields[]=' + FIELDS[i];
  return u;
}
function cleanText(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
function casesOf(doc) {
  var m = (doc.docket_ids || []).join(' ').match(/[AC]-\d{3}-\d{3}/g) || [];
  var out = [];
  for (var i = 0; i < m.length; i++) if (out.indexOf(m[i]) < 0) out.push(m[i]);
  return out;
}
function isITC(doc) {
  return (doc.agencies || []).some(function (a) { return a && a.slug === 'international-trade-commission'; });
}
function kindOf(title) {
  if (/Court Decision/i.test(title)) return '법원 판결 반영';
  if (/Correction/i.test(title)) return '정정';
  if (/Circumvention/i.test(title)) return '우회 조사';
  if (/Changed Circumstances/i.test(title)) return '상황변경 재심';
  if (/Sunset|Five-Year/i.test(title)) return '일몰 재심';
  if (/Continuation/i.test(title)) return '명령 지속';
  if (/Revocation/i.test(title)) return '명령 철회';
  if (/Reopening|Reconsider/i.test(title)) return '재검토';
  if (/Amended Final/i.test(title)) return '수정 최종 결과';
  if (/Preliminary (Affirmative |Negative )?(Countervailing Duty )?Determination/i.test(title)) return '조사 예비 판정';
  if (/Final (Affirmative |Negative )?(Countervailing Duty )?Determination/i.test(title)) return '조사 최종 판정';
  if (/Preliminary/i.test(title)) return '예비 결과';
  if (/Final Results/i.test(title)) return '최종 결과';
  if (/Initiation|Institution|Scheduling/i.test(title)) return '개시';
  if (/Rescission/i.test(title)) return '심사 철회';
  if (/Determinations?\s*$/i.test(title)) return '판정';
  return '기타 공고';
}
function typeFromCases(cases) {
  var kr = cases.filter(function (c) { return /-580-/.test(c); });
  var use = kr.length ? kr : cases;
  var a = use.some(function (c) { return c.charAt(0) === 'A'; });
  var c2 = use.some(function (c) { return c.charAt(0) === 'C'; });
  return a && c2 ? 'AD/CVD' : a ? 'AD' : c2 ? 'CVD' : '';
}
function typeOf(doc, title, cases) {
  if (isITC(doc)) return 'ITC';
  var t = typeFromCases(cases);
  if (t) return t;
  var a = /Antidumping|Less[- ]Than[- ]Fair[- ]Value/i.test(title), c = /Countervailing/i.test(title);
  return a && c ? 'AD/CVD' : a ? 'AD' : c ? 'CVD' : '';
}
function periodOf(title) {
  var m = title.match(/(\d{4}(?:[-\u2013]\d{4})?)(?:;\s*Correction)?\s*$/);
  return m ? m[1].replace('\u2013', '-') : '';
}
function baseRow(doc, title, codes) {
  var cases = casesOf(doc);
  return {
    id: doc.document_number, d: doc.publication_date, p: codes, t: typeOf(doc, title, cases), k: kindOf(title),
    per: periodOf(title), title: title, url: doc.html_url, body: doc.body_html_url, pdf: doc.pdf_url || '',
    rv: /Review\)/i.test((doc.docket_ids || []).join(' ')),
    cases: cases.filter(function (c) { return /-580-/.test(c); }), abs: cleanText(doc.abstract)
  };
}
function classify(doc) {
  var title = cleanText(doc.title);
  if (!/Korea/i.test(title)) return null;
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].re.test(title)) return baseRow(doc, title, [PRODUCTS[i].code]);
  }
  return null;
}
function omnibusKind(title) {
  if (/Initiation of Antidumping and Countervailing Duty Administrative Reviews/i.test(title)) return '연례재심 개시 (일괄)';
  if (/Opportunity To Request Administrative Review/i.test(title)) return '연례재심 신청 안내 (일괄)';
  if (/Advance Notification of Sunset/i.test(title)) return '일몰 재심 예고 (일괄)';
  if (/Initiation of Five-Year|Sunset/i.test(title)) return '일몰 재심 개시 (일괄)';
  return '';
}
// Multi-case notices (monthly initiation lists etc.), found by searching a case number. One row per notice and product.
function classifyOmnibus(doc, caseNo, caseMap) {
  var title = cleanText(doc.title);
  if (classify(doc)) return null;
  var k = omnibusKind(title);
  var code = caseMap[caseNo];
  if (!k || !code) return null;
  var row = baseRow(doc, title, [code]);
  row.id = doc.document_number + ':' + code;
  row.k = k; row.omni = true; row.per = ''; row.cases = [caseNo]; row.t = typeFromCases([caseNo]);
  return row;
}

// ---- case / segment (POR) grouping ----
function yr4(s) { return s.length === 2 ? '20' + s : s; }
// '2024-2025' | '2024' | '9/1/24-8/31/25' -> '2024-2025' | '2024'
function porKey(per) {
  if (!per) return '';
  var m = String(per).match(/^(\d{4})(?:-(\d{4}))?$/);
  if (m) return m[2] && m[2] !== m[1] ? m[1] + '-' + m[2] : m[1];
  m = String(per).match(/^\d{1,2}\/\d{1,2}\/(\d{2,4})-\d{1,2}\/\d{1,2}\/(\d{2,4})$/);
  if (m) { var a = yr4(m[1]), b = yr4(m[2]); return a === b ? a : a + '-' + b; }
  return '';
}
function porFromText(s) {
  var m = String(s || '').match(/[A-Z][a-z]+ \d{1,2}, (\d{4}),? through [A-Z][a-z]+ \d{1,2}, (\d{4})/);
  if (!m) return '';
  return m[1] === m[2] ? m[1] : m[1] + '-' + m[2];
}
// Segment of a row within one case: 'REV:2024-2025', 'CIRC', 'CCR', 'SUNR', 'INV' or 'ETC'.
function segFor(row, caseNo) {
  if (row.sgx) return row.sgx;
  var k = row.k || '';
  if (/우회/.test(k)) return 'CIRC';
  if (/상황변경/.test(k)) return 'CCR';
  if (/일몰|명령 지속|명령 철회/.test(k)) return 'SUNR';
  if (/조사 (예비|최종) 판정/.test(k)) return 'INV';
  if (row.t === 'ITC') return row.rv ? 'SUNR' : 'INV';
  var per = (row.perBy && row.perBy[caseNo]) || row.per;
  var key = porKey(per) || porFromText(row.abs);
  return key ? 'REV:' + key : 'ETC';
}
var SEG_KO = { CIRC: '우회 조사', CCR: '상황변경 재심', SUNR: '일몰 재심 · 명령 지속', INV: '원 조사', ETC: '기타 공고' };

var SITE = 'https://kalamari0227.github.io/USADCVD/';
var REPO = 'https://github.com/Kalamari0227/USADCVD';
