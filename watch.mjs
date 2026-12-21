// Curated, reviewed evidence. An unseen memo is a reading lead, never a new investigation by inference.
import {alerts} from './alerts-data.mjs';
import {peers} from './peers-data.mjs';
import {strategies} from './strategies.mjs';
const known={
  "4975488-02": "a07f5721afa5b5f3834219dcc7ad9f0618cc8b2a35fd74a0227c2b54ce866b8b",
  "4974166-02": "baa425d52123a09f11d595ec7a3af3d0ac7655d1113c175ba4ffff61621bf345",
  "4969498-02": "b4c294777f21b2f060b5cc8ef87c436a451b606d1218206c72db8ec379c2ead2",
  "4965586-02": "e5085ac78f0e93ae76c902035383cb26b0dd224d9cd1ef9819c465bcb12985ea",
  "4959022-02": "b2f5cfbfab6f1958de07e9dae0d0c600ef91c76c81690eec633b34a4379032f2",
  "4958640-02": "9015b3ddb326847c4040fb8ee1f9ac2b6990c579ec744c5dcd05483bb7699273",
  "4947100-02": "453befa8b6bb824c40c1d28c4bb6fe3a2d38ad4cfb6aab1171be50a2d62e3387",
  "4941307-02": "cfe8925ee6540fbc88b73336a2605bfbdcb75be5c9d55f3d4ba651c8b54304ae",
  "4933418-02": "0fc7b53096352563e3f87518fddcbf8e06f37d959526a8921cec547a9f721c3f",
  "4919803-02": "d74702d435490beabc0352bdba602550e7ea03b910f24370b8b3551e8db887f1",
  "4919463-02": "8f02fe77804344a6d10619f8f067f57b9fc5d72ffac9b5a0ebee53c517d664bc",
  "4908306-02": "04844fea89b0e6dcd33320fdf01ddd9cc428e4cf1f981ad66f1544cb6239c607",
  "4886465-02": "a2ebd87c6278f27c95bf2e903eccafa212bd3f8e6b826b90ba419efb01bef9f6",
  "4881612-02": "794d9e04ab3e85f2ef214c12ab30276686326a5b9bbcd8dfadbca3397471ef98",
  "4880462-02": "b9c8c236380d9834d01000cf5063e2408d3df485f20de172dd5258caeae56c2d",
  "4861690-02": "0677b327f0da66dba14a3652b9ae8693a91db13897199d5c77f99cf871feb7de",
  "4822368-02": "a85ce9e496d914323b667b3539555b8d82ab3e81ad1a3890284eb1584f781a8d",
  "4811405-01": "e14c288b036266f9e590840ab523330d77a65f38571a96e16c16bb2e952df1d6",
  "4811390-01": "6f2cf0d1b080a9e90ac88b52d0f6bcd26f9a152b520aeb1d832875affd1048bb",
  "4811190-02": "dee2b966854ebfc089ff5ce9c37f93818ff82b8df7aab8eb77b7a59509891068",
  "4808327-02": "f7938d45c2e6716fc5e6f15ecdc7160fe77f41788191cfe3ba7ce0956b66c850",
  "4771359-02": "77468d62a98987d466808f31a063807e122b30c3cc36cec97e1485ddfcc74f4f",
  "4759412-02": "b989a382908991097da111ecd73196bfff1edb10bdb4ec6f187d3dacfc33e2c6",
  "4759401-02": "f6dfbcbd58a9d21519fbae8fc5a75fa9cffa08ba6b10e3f8ede3a912f4a01930",
  "4746256-02": "eb0559d652d494ebb02f60f421da76f54e75b9baf3511d8a78176f28048f3085",
  "4741294-01": "cdd634df9625f728164947c310ffd3166e6bb9a1bc2778601db2543e53a16e28",
  "4737432-01": "260fc08de7367a3d67578b6fb9eb8c19e34773c938c224c61caf60160e74ecad",
  "4716034-01": "c85b31f70ac638d1173931c07789ca9ad8a6cfe135d464374ac8b9d75c196079",
  "4675134-02": "878882ec7053eb775e3965f456c866c4c048346ebcc29430a5a0287f4d083cb7",
  "4660908-02": "1c8abb8667a0cdea22145e4eb289a835a426b2ac46328083ba55acde40baaa7c",
  "4643974-02": "046569351c9e726a45096abf2db2e211e4f063706dff5d472edba95593c55b59",
  "4627470-02": "2d03213deac94ec55083029cd51a5aff2a0d850b51b9d1ca0b89079932cb801a",
  "4626807-02": "fb7c8c231b59f8400dac2d35bd917c4b2ac2064f1255036c79cd931ec46d9647",
  "4609551-02": "c7f19629c3db3e35f4df701d2d9a5cddb07e34a22ecc285a525033b77968eadc",
  "4565796-02": "a2b20e348621be5ed3a74bc4e8171c172d86397a059609a83998cf7701a53cf6",
  "4561252-01": "63df65f430dd663201ee80d6964e7d78ef5eafa64abb4471ccc5c150b78dfee4",
  "4556393-02": "8989f2f918b3e2bec6142f3003c6b3cc9b1e7ac5e3350da741ac16a8169b9db6",
  "4517008-02": "5321d3ec425bbc36a453910c6b5b1a386107ca95e397482ac3dc5d8b16c87312",
  "4514497-02": "93a76269f4cb3f7f4d1a2791d9a7ef09c9d230ed9a40377092e11b04e69a679b",
  "4499776-02": "6a1383203408d3a17e7148cdfea8d1d18a8b45dc2854e40270a92d9a8629aa8e"
};
const follow=[
  {
    "b": "4974166-02",
    "p": 41,
    "raw": "B. Programs Deferred to a Post-Preliminary Decision Commerce intends to issue a post-preliminary analysis to address the following programs: 1. Provision of Electricity for LTAR 2. Purchase of Land from Government Entities 3. Long-Term Loans from the Korean Resources Corporation and the Korea National Oil Corporation",
    "name": "전력 LTAR · 정부기관 토지 매입 · KORES 및 KNOC 장기대출",
    "company": "포스코·현대제철 심사",
    "desc": "예비 메모에서 세 프로그램을 예비 이후 분석 대상으로 명시했습니다. 이 목록만으로 어느 회사가 각 혜택을 받았는지, 상계되는지는 알 수 없습니다.",
    "check": "요금종별 청구서와 토지 매입계약, 장기대출 차주·사용처를 법인별로 나눠 대조하세요."
  },
  {
    "b": "4969498-02",
    "p": 43,
    "raw": "B. Programs Deferred to a Post-Preliminary Decision Commerce intends to issue a post-preliminary analysis to address the following programs: 1. Provision of Electricity for LTAR 2. Purchase of Land from Government Entities 3. Long-Term Loans from the Korean Resources Corporation (KORES) and the Korea National Oil Corporation (KNOC)",
    "name": "전력 LTAR · 정부기관 토지 매입 · KORES 및 KNOC 장기대출",
    "company": "포스코·현대제철 심사",
    "desc": "예비 메모에서 세 프로그램을 예비 이후 분석 대상으로 명시했습니다. 이 목록만으로 어느 회사가 각 혜택을 받았는지, 상계되는지는 알 수 없습니다.",
    "check": "요금종별 청구서와 토지 매입계약, 장기대출 차주·사용처를 법인별로 나눠 대조하세요."
  },
  {
    "b": "4941307-02",
    "p": 41,
    "raw": "However, in this administrative review, Commerce requires additional information from the GOK to complete a preliminary determination with respect to this program.258 KEPCO’s cost recovery by tariff classification data information for the POR only became available for Commerce to analyze shortly before the deadline for the preliminary results.259 On July 28, 2026, Commerce issued a supplemental questionnaire to the GOK to further evaluate the GOK’s claims about this program.260 Accordingly, because we are examining certain information that only became available to Commerce shortly before the extended preliminary results deadline, we find that we require additional time to examine this program. Therefore, we intend to conduct a post-preliminary analysis of this program.",
    "name": "산업용 전력 LTAR",
    "company": "포스코 심사",
    "desc": "한전의 요금종별 원가 회수 자료가 예비판정 직전에 확보돼 상무부가 한국 정부에 추가 질의했습니다. 혜택 부재 판정이 아닙니다.",
    "check": "한전 요금종별 원가 회수 자료와 실제 청구 단가·사용량, 추가 질문서 답변을 대조하세요."
  },
  {
    "b": "4958640-02",
    "p": 42,
    "raw": "Furthermore, as discussed above, parties have submitted additional new factual information with regard to the electricity for LTAR program. Accordingly, because Commerce requires additional time to analyze the information placed on the record by parties and issue further supplemental questionnaires, we find that we require additional time to examine this program. Therefore, we intend to conduct a post-preliminary analysis of this program.",
    "name": "산업용 전력 LTAR",
    "company": "현대제철·KG스틸 심사",
    "desc": "전력 관련 신규 사실자료와 추가 질문이 필요해 예비 이후 분석을 예고했습니다. 이 메모의 개별 조사 대상은 포스코가 아닙니다.",
    "check": "한전 요금종별 원가 회수 자료와 실제 청구 단가·사용량, 추가 질문서 답변을 대조하세요."
  }
];
const green=[
  {
    "b": "4919463-02",
    "p": 17,
    "raw": "The Carbon-Neutral Facilities Grants program is administered by the Korea Environment Corporation (KECO) under the Ministry of Environment (MOE). 118 Pursuant to Article 35 of the Act on the Allocation and Trading of Greenhouse Gas Emission Permits (AAGEP) and Article 53 of its Enforcement Decree, the program provides funding for companies that are subject to the Korea Emissions Trading System (K-ETS) program to purchase and install carbon-neutral equipment.",
    "title": "지원 자격과 대상 설비",
    "desc": "탄소질 후판 예비 메모는 배출권거래법 제35조와 시행령 제53조를 인용합니다. 해당 POR의 지원 지침과 참여 자격이 특정 기업·업종에 한정됐는지 확인하세요."
  },
  {
    "b": "4965586-02",
    "p": 54,
    "raw": "In this review, DSM reported that it received assistance under this program for the purchase and installation of machinery at its Pohang, Incheon, and Dangjin plants. 279 However, there is no evidence on the record that the provider of the subsidies (i.e., the Korea Environment Corporation (KECO), under the Ministry of Environment)280 knew the intended use of the machinery at the point of bestowal (i.e., the provision of funds to DSM).281 Thus, the record evidence suggests that KECO was unaware at the point of bestowal of whether DSM intended to use the facilities to produce, exclusively or in part, non-subject merchandise.",
    "title": "동국제강 · 설비 소재지보다 교부 당시의 조건",
    "desc": "동국제강의 포항·인천·당진 설비에 대해 한국환경공단이 지원 시점에 용도를 알았다는 증거가 부족했습니다. 신청서·교부결정서에 대상 제품과 사용 제한이 어떻게 기재됐는지 확인하세요."
  },
  {
    "b": "4965586-02",
    "p": 54,
    "raw": "On the basis of the evidence, we continue to find that this program constitutes a financial contribution in the form of a direct transfer of funds under section 771(5)(D)(i) of the Act and confers a benefit equal to the amount of the grant received, as provided under 19 CFR 351.504(a) and section 771(5)(E)(iv) of the Act. Further, we continue to find that the program is limited, by law, to certain enterprises or industries because eligibility is restricted to companies subject to the K-ETS program that install carbon-neutral equipment and certain entities that replace bituminous coal energy with low carbon clean fuel. As such, we continue to find that the grants provided under the Carbon-Neutral Facilities Program are countervailable subsidies.",
    "title": "동국제강 · 직접 이전과 법률상 특정성",
    "desc": "상무부는 지원금을 자금의 직접 이전으로 보고, 지원 자격이 제한돼 있다고 보아 상계 판단을 유지했습니다. 배출권 무상할당과는 별도의 프로그램입니다."
  },
  {
    "b": "4958640-02",
    "p": 36,
    "raw": "We preliminarily find that grants provided under this program are nonrecurring, in accordance with 19 CFR 351.524(c). To calculate the countervailable subsidy rate, we first conducted the “0.5 percent test,” as described in 19 CFR 351.524(b)(2). Under this test, we divided the amount approved under the program by KG Dongbu’s total sales for that same year (i.e., the POR). Because the approved amount was less than 0.5 percent of KG Dongbu Steel’s POR sales, we expensed the amount to the year of receipt (i.e., the POR)",
    "title": "KG스틸 · 0.5% 기준과 귀속 시점",
    "desc": "내식성 강판 예비 메모에서는 승인액이 해당 연도 매출의 0.5% 미만이어서 수령 연도에 반영했습니다. 0.5%는 면세 기준이 아닙니다. 승인액·수령일·매출 분모를 각각 대조하세요."
  }
];
const norm=t=>String(t??'').replace(/\s+/g,' ').trim();
const terms=[
 ['신규 제기 표현',/\b(?:new subsid(?:y|ies) allegations?|newly alleged (?:subsid(?:y|ies)|programs?)|NSAs?\b|new(?:ly discovered)? subsidy programs?|newly reported subsidy|self[- ]initiated? (?:an? )?(?:inquiry|investigation)|previously unexamined programs?|(?:has |have )?not previously examined this program)/ig],
 ['개시 표현',/\b(?:initiated? (?:an? )?investigation (?:of|into|on)|initiated on (?:the |one of )?(?:new subsidy|program|allegation|NSA)|initiating on the program|declin(?:e|ed) to initiate|did not initiate|not to initiate|initiation of (?:an? )?investigation into)/ig],
 ['후속 판단 표현',/\b(?:Programs? Deferred to|we (?:have deferred|are deferring|intend to defer|will defer)|we intend to (?:conduct|issue) a post-preliminary analysis|defer(?:red)? (?:our |the )?(?:analysis|examination|decision|investigation)|we intend to address [^.;]{1,90}in a post-preliminary|defer[^.;]{0,90}(?:subsequent|next) (?:administrative )?review)/ig]
];
export function buildWatch(memos,pages,docs,rates){
 const by=new Map(memos.map(m=>[m.barcode,m])),signals=[],issues=[],pending=[];let scanned=0;
 const warn=(b,t)=>{issues.push(`${b} · ${t}`);if(docs[b])docs[b].issues.push(t)};
 for(const m of memos){if(m.t!=='CVD')continue;const b=m.barcode,pp=pages[b];if(!pp){warn(b,'조기경보 원문 미확인');continue}scanned++;
 const fresh=known[b]!==docs[b]?.hash;if(fresh)pending.push(b);
 for(const [idx,s] of pp.entries())for(const [tag,re] of terms){const matches=[...s.matchAll(re)];if(!matches.length)continue;
 const hit=matches.find(x=>!/(?:Letter, “|See .*Letter, “|Memorandum, “)$/i.test(s.slice(Math.max(x.index-35,0),x.index)))||matches[0];const at=hit.index;
 signals.push({b,p:idx+1,tag,pre:s.slice(Math.max(0,at-125),at),match:hit[0],post:s.slice(at+hit[0].length,at+hit[0].length+245),fresh});
 }}
 const quote=(b,p,t)=>!!norm(t)&&Number.isInteger(p)&&!!pages[b]?.[p-1]?.includes(norm(t));
 const evidence=(x,tag)=>{const valid=quote(x.b,x.p,x.raw)&&(!(x.p2||x.raw2)||quote(x.b,x.p2,x.raw2))&&(!known[x.b]||docs[x.b]?.hash===known[x.b]);if(!valid)warn(x.b,tag+' 인용 재검토');return valid};
 const tracks=alerts.filter(a=>{if(!a.events?.length||!a.events.every(x=>evidence(x,'신규 제기')))return false;
 const cs=new Set(a.events.map(x=>by.get(x.b).cases[0]));if(cs.size!==1){warn(a.id,'사건번호 혼재');return false}return true});
 const ideas=strategies.filter(x=>evidence(x,'경쟁사 주장')&&x.p2&&x.raw2);
 const own=rates.filter(x=>['ltar','mtar','kets'].includes(x.k)).map(x=>({...x,firm:'포스코',status:x.k==='ltar'&&x.status==='기타'?'후속 검토':x.status}));
 const seen=new Set(),bench=[];
 for(const x of [...peers,...own]){const m=by.get(x.b),id=[x.b,x.firm,x.k].join('/');if(!evidence(x,'비교 요율'))continue;
 if(!m||m.t!=='CVD'||!m.sgx.startsWith('REV:')||seen.has(id)||!(x.rate===null||Number.isFinite(x.rate)&&x.rate>=0&&[...`${x.raw} ${x.raw2||''}`.matchAll(/\b(\d+(?:\.\d+)?|zero)\s*(?:percent\b|%)/gi)].some(t=>Number(t[1]==='zero'?0:t[1])===x.rate))){warn(x.b,'비교 수치 재확인 '+x.firm+' '+x.k);continue}seen.add(id);bench.push(x)}
 const followups=follow.filter(x=>evidence(x,'후속 판단')),carbon=green.filter(x=>evidence(x,'탄소중립'));
 if(!scanned||!tracks.length||!ideas.length||!bench.some(x=>x.firm!=='포스코'))throw new Error('Incomplete watch evidence; retaining last published version');
 return {reviewed:'2026-12-21',scanned,tracks,followups,carbon,signals,bench,ideas,pending,issues};
}
