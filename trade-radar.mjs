import {policies} from './korea-data.mjs';
import {petitions} from './petition-data.mjs';
import {feed,verifyPolicy} from './policy-feed.mjs';
const types=[['rebuttal',/rebuttal (?:case )?brief/i],['brief',/case brief/i],['nsa',/new subsidy allegation|\bNSAs?\b/i],['init',/initiation (?:of|memorandum)|decision (?:on|to initiate)/i],['supp',/supplemental questionnaire/i],['verify',/verification (?:of|report)/i]];
const links={
 '127264':['loan','ESCO·차입자 확인','계약 상대방이 빌린 자금을 포스코 차입으로 보지 않습니다. 실제 차입자와 금리 조건부터 대조합니다.'],
 '119065':['loan','대기업 포함','해당 융자에 대한 판정이 아닙니다. 상업 차입과의 비교 방법만 참고하고, 정부 참여·특정성·혜택을 각각 확인합니다.'],
 '117382':['bond','발행사 확인','녹색채권 이자 지원이라는 명칭이 유사합니다. 포스코의 2024년 냉연 예비심사에서 0.005% 미만 목록에 포함됐습니다. 0% 또는 비상계 판정이 아니며 2026년 동일 사업 수혜를 뜻하지 않습니다.'],
 '122423':['grant','할당 유형 확인','할당 요건과 설비 용도를 대조합니다. 동국제강의 과거 판정이며, 배출권 무상할당 자체와 설비지원금은 별개입니다.'],
 '118388':['scope','중소기업 한정','과거 K-ETS 대상 설비지원 사례와 달리 이 공고는 할당기업을 제외합니다. 협력사 지원을 포스코 혜택으로 간주하지 않습니다.'],
 '117840':['use','컨소시엄','설비 교부 당시 지급기관이 어떤 제품에 대한 사용을 알고 있었는지 확인합니다. 컨설팅과 검증 비용까지 설비 보조금으로 묶지 않습니다.']};
const bench={b:'4969498-02',p:11,raw:'19 CFR 351.505(a)(3)(i) stipulates that, when selecting a comparable commercial loan that the recipient “could actually obtain on the market,” Commerce will normally rely on actual loans obtained by the firm. However, when there are no comparable commercial loans during the period, Commerce “may use a national average interest rate for comparable commercial loans,” pursuant to 19 CFR 351.505(a)(3)(ii).',title:'대출 기준금리 · 기업이 실제 조달한 비교 가능한 상업 대출'};
const bond={b:'4969498-02',p:45,raw:'POSCO reported receiving assistance under the following programs during the POR, where we found that the calculated benefits were less than 0.005 percent of the appropriate sales denominator:',p2:46,raw2:'15. Green Bond Interest Support',title:'포스코 · 목록 제목 45쪽과 항목 15번 46쪽'};
export function references(memos,pages){
 const refs=[];
 for(const m of memos){const b=m.barcode,seen=new Set();for(const [i,t] of (pages[b]||[]).entries()){
 for(const match of t.matchAll(/(?:[\p{L}][\p{L}.’'&-]*(?: [\p{L}][\p{L}.’'&-]*){0,4} (?:Letter|Letters)|Memorandum), “([^”]{3,240})”[,]? dated ([A-Z][a-z]+ \d{1,2},? 20\d{2})/gu)){
 const title=match[1].replace(/,$/,'');let kind=types.find(([,r])=>r.test(title))?.[0];if(!kind)continue;
 if(kind==='nsa'&&match[0].startsWith('Memorandum,'))kind='nsaMemo';
 if(kind==='nsa'&&/questionnaire|response|comments/i.test(title))kind='nsaReply';
 const date=Date.parse(match[2]+' UTC');if(!Number.isFinite(date))continue;
 const when=new Date(date).toISOString().slice(0,10);const raw=match[0].replace(/^.*?\b(?:See|also|and) /,'');
 const key=raw.toLowerCase();if(seen.has(key))continue;seen.add(key);
 refs.push({b,p:i+1,kind,when,title,raw});
 }}}
 return refs;
}
export function review(memos,pages,watch){
 const issues=[],by=new Map(memos.map(x=>[x.barcode,x]));
 const verify=x=>x&&x.raw&&pages[x.b]?.[x.p-1]?.includes(x.raw)&&(!x.p2||x.raw2&&pages[x.b]?.[x.p2-1]?.includes(x.raw2));
 const claims=petitions.map(x=>({...x,byPage:x.b==='4514497-02'&&x.p===51?50:x.b==='4919803-02'&&x.p===17?16:x.p})).filter(x=>{const m=by.get(x.b);if(m?.cases.length===1&&m.cases[0]===x.c&&m.per===x.per&&m.sgx==='REV:'+x.per&&m.k==='결정 메모 (최종)'&&verify(x)&&/Nucor.{0,10}Rebuttal Brief|argument submitted by Nucor/i.test(pages[x.b]?.[(x.byPage||x.p)-1]?.split(x.raw)[0]||''))return true;issues.push(x.b+' · '+x.title);return false});
 const source={loan:bench,bond,scope:watch.carbon.find(x=>x.b==='4919463-02'&&x.p===17),use:watch.carbon.find(x=>x.raw.startsWith('In this review, DSM')),grant:watch.carbon.find(x=>x.raw.startsWith('On the basis of the evidence'))};
 const korea=policies.map(x=>{const [key,target,note]=links[x.id.slice(-6)],evidence=source[key];const ok=verify(evidence)&&by.get(evidence.b)?.cases[0]===({loan:'C-580-882',bond:'C-580-882',grant:'C-580-837',scope:'C-580-837',use:'C-580-837'})[key]&&by.get(evidence.b)?.per==='2024';if(!ok)issues.push(x.id+' · 비교 원문 재확인');return {...x,key,target,note:ok?note:'비교 원문 재확인 중',evidence:ok?evidence:null}});
 return {claims,korea,refs:references(memos,pages),issues};
}
export async function buildRadar(dir,memos,pages,watch){const r=review(memos,pages,watch);const checks=async()=>{for(const x of r.korea){x.status=await verifyPolicy(x);if(x.status==='changed')r.issues.push(x.id+' · 공고 변경, 기존 해석 제외');await new Promise(done=>setTimeout(done,400))}r.korea=r.korea.filter(x=>x.status!=='changed')};[r.feed]=await Promise.all([feed(dir,policies),checks()]);return r}
