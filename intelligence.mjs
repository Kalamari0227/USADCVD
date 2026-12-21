import {buildRadar} from './trade-radar.mjs';
import {buildWatch} from './watch.mjs';
// Evidence is built from the actual mirrored PDFs. Never impute a program from a residual.
import fs from 'node:fs/promises';
import path from 'node:path';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import {programRates} from './program-rates.mjs';
import {shifts} from './reasoning.mjs';
const run=promisify(execFile), norm=s=>String(s??'').replace(/\s+/g,' ').trim();
const pattern=[
 ['재검토·변경',/\b(?:we (?:have )?(?:reconsidered|revised|changed|modified|reversed|adopted)|we (?:now|no longer) (?:find|consider|determine|use|rely)|unlike (?:in )?(?:the )?(?:previous|prior) (?:review|administrative review)|commerce (?:has )?(?:reconsidered|revised|changed|modified)|we (?:have )?made (?:the following |certain )?changes)\b/gi],
 ['정정·재계산',/\b(?:we (?:have )?(?:corrected|recalculated|adjusted)|commerce (?:has )?(?:corrected|recalculated|adjusted)|we agree (?:with [^.;]{1,40} )?that we (?:made|inadvertently))\b/gi],
 ['판결 관련',/\b(?:consistent with (?:the )?(?:court|cit|federal circuit)|(?:in accordance with|pursuant to) (?:the )?(?:cit|court|federal circuit)|not (?:yet )?final and conclusive)\b/gi],
 ['유보',/\b(?:we (?:have deferred|are deferring|intend to defer|will defer)|defer(?:red)? (?:our |the )?(?:analysis|examination|decision)|in a subsequent administrative review)\b/gi],
 ['유지',/\b(?:we (?:continue to (?:find|determine|conclude|rely|use)|maintain our (?:finding|determination|position)|(?:have )?(?:made|make) no changes)|commerce continues to (?:find|determine|conclude))\b/gi]
];
const topics=[['kets',/K-?ETS|emission[s -]+(?:trading|allowance)|KAUs?|carbon permit/i],['mtar',/MTAR|more than adequate remuneration/i],['ltar',/LTAR|less than adequate remuneration/i],['loan',/benchmark interest|loan|financ(?:ing|ial institution)/i],['tax',/tax credit|tax exemption|RSTA/i],['cost',/cost of production|costs? of manufactur|\bCOP\b/i],['cep',/\bCEP\b|constructed export price/i],['sales',/sales|gross unit price|discount/i]];
function scan(pages){const hits=[];pages.forEach((page,i)=>{for(const [type,re] of pattern){for(const m of page.matchAll(re)){
 const pre=page.slice(Math.max(0,m.index-95),m.index),post=page.slice(m.index+m[0].length,m.index+m[0].length+195),topic=topics.find(([,r])=>r.test(pre+m[0]+post))?.[0]||'';
 hits.push({type,p:i+1,pre,match:m[0],post,topic});
 }}});return hits.sort((a,b)=>a.p-b.p)}
const products=['C-580-882','C-580-884','C-580-888'];
// Federal Register PDF table rows manually located on 2026-12-20; do not extend these checks to other periods or respondents.
const frRows=
{
  "2026-25275": {
    "p": 2,
    "raw": "POSCO ** ............................. 1.10",
    "rate": "1.10",
    "c": "C-580-884",
    "per": "2024",
    "k": "예비 결과"
  },
  "2026-23802": {
    "p": 3,
    "raw": "POSCO 15 ............................. 1.10",
    "rate": "1.10",
    "c": "C-580-882",
    "per": "2024",
    "k": "예비 결과"
  },
  "2026-20778": {
    "p": 1,
    "raw": "POSCO 8 ............................... 3.68",
    "rate": "3.68",
    "c": "C-580-884",
    "per": "2023",
    "k": "최종 결과"
  },
  "2026-17768": {
    "p": 2,
    "raw": "POSCO 7 ..................... 3.64",
    "rate": "3.64",
    "c": "C-580-882",
    "per": "2023",
    "k": "최종 결과"
  },
  "2026-16017": {
    "p": 2,
    "raw": "POSCO Co., Ltd. 15 .............. 1.14",
    "rate": "1.14",
    "c": "C-580-888",
    "per": "2024",
    "k": "예비 결과"
  },
  "2026-09692": {
    "p": 2,
    "raw": "POSCO Co., Ltd.10 ............... 3.70",
    "rate": "3.70",
    "c": "C-580-888",
    "per": "2023",
    "k": "최종 결과"
  },
  "2026-07001": {
    "p": 2,
    "raw": "POSCO 12 ............................. 3.71",
    "rate": "3.71",
    "c": "C-580-884",
    "per": "2023",
    "k": "예비 결과"
  },
  "2026-04328": {
    "p": 2,
    "raw": "POSCO 12 ............................. 3.67",
    "rate": "3.67",
    "c": "C-580-882",
    "per": "2023",
    "k": "예비 결과"
  },
  "2025-17459": {
    "p": 1,
    "raw": "POSCO Co., Ltd.14 ............... 4.31",
    "rate": "4.31",
    "c": "C-580-888",
    "per": "2023",
    "k": "예비 결과"
  },
  "2025-15472": {
    "p": 2,
    "raw": "POSCO 9 ............................... 1.47",
    "rate": "1.47",
    "c": "C-580-884",
    "per": "2022",
    "k": "최종 결과"
  },
  "2025-08812": {
    "p": 1,
    "raw": "POSCO/POSCO Inter￾national Corporation 8 ....... 1.47",
    "rate": "1.47",
    "c": "C-580-882",
    "per": "2022",
    "k": "최종 결과"
  },
  "2024-28990": {
    "p": 2,
    "raw": "POSCO Co., Ltd.7 .... 1.47",
    "rate": "1.47",
    "c": "C-580-888",
    "per": "2022",
    "k": "최종 결과"
  },
  "2024-26251": {
    "p": 2,
    "raw": "POSCO 10 ............................. 1.47",
    "rate": "1.47",
    "c": "C-580-884",
    "per": "2022",
    "k": "예비 결과"
  },
  "2024-23565": {
    "p": 3,
    "raw": "POSCO/POSCO Inter￾national Corporation 15 ...... 1.48",
    "rate": "1.48",
    "c": "C-580-882",
    "per": "2022",
    "k": "예비 결과"
  },
  "2024-11991": {
    "p": 2,
    "raw": "POSCO 8 ......................... 1.47",
    "rate": "1.47",
    "c": "C-580-888",
    "per": "2022",
    "k": "예비 결과"
  },
  "2024-10315": {
    "p": 2,
    "raw": "POSCO 7 ............................... 0.86",
    "rate": "0.86",
    "c": "C-580-884",
    "per": "2021",
    "k": "최종 결과"
  },
  "2024-04294": {
    "p": 2,
    "raw": "POSCO/POSCO Inter￾national Corporation 10 ...... 0.86",
    "rate": "0.86",
    "c": "C-580-882",
    "per": "2021",
    "k": "최종 결과"
  }
};
export async function buildIntelligence(dir,data,segFor,errors=[]){
 const memos=data.rows.filter(r=>r.barcode), docs={},pages={},hits=[],pairs=[],rates=[],notices={},pending=[],warnings=[];
 const by=new Map(memos.map(m=>[m.barcode,m]));
 for(const m of memos){const b=m.barcode,d=docs[b]={issues:[],n:0,ok:0};
 if(!m.an)d.issues.push('AI 분석 대기');
 if(!m.file||!/^\d{7}-\d{2}$/.test(b)||m.file!=='memos/'+b+'.pdf'){d.issues.push('PDF 미수집 또는 경로 확인 필요');continue}
 try{const f=path.join(dir,m.file),buf=await fs.readFile(f);if(buf.toString('ascii',0,5)!=='%PDF-')throw Error();
 d.hash=createHash('sha256').update(buf).digest('hex');d.bytes=buf.length;
 const t=(await run('pdftotext',['-enc','UTF-8',f,'-'],{maxBuffer:15000000})).stdout;
 if(t.trim().length<100)throw Error();const pp=pages[b]=t.replace(/\f$/,'').split('\f').map(norm);d.pages=pp.length;
 const found=scan(pp);d.hits=found.length;for(const hit of found)hits.push({...hit,b});
 const cleanLex=t.split('\f').map(v=>norm(v.replace(/^Barcode:.*$/gm,'').replace(/^Filed By:.*$/gm,'')));
 const check=(p,s,arr=pp)=>{d.n++;if(norm(s)&&arr[p-1]?.includes(norm(s)))d.ok++};
 for(const [,p,l,w,r] of Object.values(data.lex?.by?.[b]||{}))check(p,l+w+r,cleanLex);
 for(const group of Object.values(data.courts?.by?.[b]||{}))for(const [p,l,w,r] of group)check(p,l+w+r);
 if(d.n>d.ok)d.issues.push(`법령·판례 발췌 ${d.n-d.ok}건 불일치`);
 if(!data.lex?.by?.[b]||!data.courts?.by?.[b])d.issues.push('색인 누락');
 const nums=[...new Set([...(m.an?.rates||[]),...(m.an?.programs||[])].flatMap(x=>[...String(x.rate||'').matchAll(/\d+(?:\.\d+)?(?=\s*%)/g)].map(z=>z[0])))];
 const actual=new Set([...t.matchAll(/\b(\d+(?:\.\d+)?)\s*(?:percent\b|%)/gi)].map(z=>+z[1]));for(const [i,p] of pp.entries()){const t=p.match(/Margin \(percent\)([^;]{0,290}?)\s+(?:-{4,}|RECOMMENDATION)\s/i);if(t){for(const n of t[1].match(/\b\d+\.\d+\b/g)||[])actual.add(Number(n));d.tablePage=i+1}}
 if(/\bzero percent\b/i.test(t))actual.add(0);d.nums=nums.length;d.unmatched=nums.filter(n=>!actual.has(+n));if(d.unmatched.length)d.issues.push('AI 요율의 단위 포함 표기 재확인: '+d.unmatched.join('%, ')+'%');
 }catch{d.issues.push('PDF 읽기 또는 텍스트 추출 실패')}
 }
 for(const x of shifts){const a=by.get(x.b),b=by.get(x.b2);if(!a||!b||a.cases[0]!==b.cases[0]||a.d>b.d||!norm(x.raw)||!norm(x.raw2)||!pages[x.b]?.[x.p-1]?.includes(norm(x.raw))||!pages[x.b2]?.[x.p2-1]?.includes(norm(x.raw2))){warnings.push(`판단 비교 원문 재확인 · ${x.b} / ${x.b2} · ${x.title}`);continue}pairs.push(x)}
 const selected=memos.filter(m=>products.includes(m.cases[0])&&/^REV:\d{4}$/.test(m.sgx)&&/^결정 메모 \((예비|최종)\)$/.test(m.k));
 const annotations=await programRates(dir,memos);const used=new Set();
 for(const m of selected){const b=m.barcode,c=m.cases[0],k=m.k.includes('예비')?'예비 결과':'최종 결과';
 const same=data.rows.filter(r=>!r.omni&&!r.barcode&&r.cases?.includes(c)&&r.k===k&&segFor(r,c)===m.sgx);
 const fr=same.length===1?same[0]:null,v=frRows[fr?.id];
 if(fr&&!fr.ns&&fr.rates?.length===1&&/^POSCO\b/i.test(fr.rates[0].n)&&/^\d+(\.\d+)?$/.test(fr.rates[0].r)){
 const entry=notices[b]={id:fr.id,total:+fr.rates[0].r};
 if(v&&v.c===c&&v.per===m.per&&v.k===k&&v.rate===fr.rates[0].r){entry.p=v.p;entry.raw=v.raw.replace(/\ufffe/g,'')}
 else docs[b].issues.push(v?'관보 총세율 불일치':'관보 PDF 대조 대기');
 }else docs[b].issues.push('같은 POR·단계의 포스코 직접 요율 미확인');
 for(const x of annotations.filter(x=>x.b===b)){
 const id=b+':'+x.k;if(!x.k||!x.name||used.has(id)||!norm(x.raw)||!pages[b]?.[x.p-1]?.includes(norm(x.raw))||!(x.rate===null||Number.isFinite(x.rate)&&x.rate>=0)){
 docs[b].issues.push('프로그램 원문·중복 확인 필요: '+x.name);continue}
 used.add(id);rates.push(x);
 }
 if(!rates.some(r=>r.b===b&&r.rate!=null)){pending.push(b);docs[b].issues.push('프로그램 귀속 대조 대기')}
 }
 const watch=buildWatch(memos,pages,docs,rates);
 const radar=await buildRadar(dir,memos,pages,watch);
 return {watch,radar,reviewed:'2026-12-20',products,docs,hits,pairs,rates,notices,selected:selected.map(x=>x.barcode),pending,warnings,errors:errors.length};
}
