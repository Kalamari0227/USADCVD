import fs from 'node:fs/promises';
import path from 'node:path';
const base='https://www.bizinfo.go.kr/sii/siia/selectSIIA200';
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
export const terms=['탄소중립','온실가스 감축','저탄소 철강','수소환원','에너지이용합리화','녹색정책금융','배출권거래제'];
export function parseList(h,term){
 const list=[];
 for(const [row] of h.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)){
 const id=row.match(/selectSIIA200Detail\.do\?[^"']*pblancId=(PBLN_\d{15})\b/)?.[1];if(!id)continue;
 const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>clean(m[1]));
 const [title,period,agency,org,date]=cells.slice(-6);
 if(!title||title.length>250||!agency||!/^20\d\d-\d\d-\d\d$/.test(date))throw Error('format');
 if(!title.replace(/\s/g,'').includes(term.replace(/\s/g,'')))continue;
 list.push({id,title,period,agency,date,term,url:base+'Detail.do?pblancId='+id});
 }
 if(!list.length&&!h.includes('등록된 게시물이 없습니다.'))throw Error('empty');return list;
}
export async function feed(dir,manual,request=fetch){
 let old={};try{const html=await fs.readFile(path.join(dir,'index.html'),'utf8');old=JSON.parse(html.match(/var DATA = (.*?);<\/script>/s)[1]).insights.radar?.feed||{}}catch{}
 const map=new Map((old.list||[]).map(x=>[x.id,x])),errors=[],ok=[];
 for(const flag of ['N','Y'])for(const term of terms){
 const key=term+(flag==='N'?' · 진행':' · 지난');
 try{const r=await request(base+'View.do?rowsSel=15&rows=15&cpage=1&schEndAt='+flag+'&condition=searchPblancNm&condition1=AND&keyword='+encodeURIComponent(term),{signal:AbortSignal.timeout(6500),redirect:'error'});if(!r.ok)throw Error();const rows=parseList(await r.text(),term);for(const x of rows)if(x.date>='2026-01-01')map.set(x.id,x);ok.push(key)}catch{errors.push(key)}
 if(request===fetch)await new Promise(r=>setTimeout(r,350));
 if(!ok.length&&errors.length>=3){errors.push('연속 실패로 나머지 검색 보류');break}
 }
 const ids=new Set(manual.map(x=>new URL(x.url).searchParams.get('pblancId')));
 return {terms,errors,ok:ok.length,expected:terms.length*2,lastFull:errors.length?old.lastFull||null:new Date().toISOString(),list:[...map.values()].filter(x=>!ids.has(x.id)).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).slice(0,150)};
}

import {createHash} from 'node:crypto';
const reviewed={
  "PBLN_000000000127264": "5d185a0def8802ac5f3c8f0c0003bac0c6989aba60a528bcb8fcaf3e7d877322",
  "PBLN_000000000122423": "0da97e50a749f4c297a7d4a4cde68ef5255b49fee7a31fa7721ab1c613221eb8",
  "PBLN_000000000119065": "946bf240ae7452b5a6a8a2f948a375abd5a0990eef2dc1269c6ee8de8cd3689b",
  "PBLN_000000000118388": "bf89160d52c8551bcd4fc6541faa56ca584cd03a76a42bf981a802d5c69d8932",
  "PBLN_000000000117840": "ec1f40148fb70ec35d046c181b15959c46132869a61ea086d9c95b6e5922b4c4",
  "PBLN_000000000117382": "0787530b3c6c8b6b3f9c2cd565694e56bf106c22b5ebe86425bb56133e03bda3"
};
export async function verifyPolicy(x,request=fetch){
 try{
 const r=await request(base+'Detail.do?pblancId='+encodeURIComponent(x.id),{signal:AbortSignal.timeout(8000),redirect:'error'});if(!r.ok)return 'offline';
 const text=clean(await r.text()),summary=text.match(/사업개요 (.*?) 사업신청 방법/)?.[1];
 if(!summary)return 'offline';
 return [x.title,x.raw,x.date.replaceAll('-','.'),x.period].every(v=>text.includes(v))&&createHash('sha256').update(summary).digest('hex')===reviewed[x.id]?'match':'changed';
 }catch{return 'offline'}
}
