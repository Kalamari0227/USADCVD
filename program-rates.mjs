// POSCO annual-review program findings, not the FR company-wide rates.
// Only manually reviewed public PDFs. Never carry preliminary rates to finals,
// infer residuals, or treat omitted, deferred or sub-threshold benefits as zero.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const names = {
  ltar: '전력 저가 공급 (LTAR)', mtar: '전력 고가 매입 (MTAR)',
  kets: '온실가스 배출권 무상할당 (K-ETS)', loan: '수출입은행 해외투자금융 (OICP)',
  exportGrowth: '수출입은행 수출성장자금', drr: '전력 수요반응자원 (DRR)',
  port: '항만시설 사용료 면제', quota: '할당관세 (관세법 제71조)',
  fta30: 'FTA 관세특례법 제30조 수입관세 면제', vat: '수입재화 부가가치세 면제',
  itipa: '산업기술혁신촉진법 연구개발 보조금', nursery: '직장어린이집 설치·운영 지원',
  modal: '전환교통 지원', land: '정부기관 토지 매입', smart: '스마트시티 챌린지',
  rsta24: '통합투자세액공제 (조특법 제24조)', rslta78: '산업단지 지방세 감면 (지특법 제78조)',
  merger: '합병·분할 세금 감면 (제57조의2)', // RSTA or RSLTA in source headings
  rsta1011: '신성장·원천기술 연구개발 세액공제 (조특법 제10조 제1항 제1호)',
  rsta1012: '국가전략기술 연구개발 세액공제 (조특법 제10조 제1항 제2호)',
  rsta1013: '일반 연구·인력개발비 세액공제 (조특법 제10조 제1항 제3호)',
  rsta83: '상생협력기금 출연 세액공제 (조특법 제8조의3)',
  rsta255: '신성장기술 사업화시설 투자 세액공제 (조특법 제25조의5)',
  rsta2513: '환경·안전시설 투자 세액공제 (조특법 제25조 제1항 제3호)',
  rsta2516: '생산성 향상시설 투자 세액공제 (조특법 제25조 제1항 제6호)',
  rsta297: '고용증대 세액공제 (조특법 제29조의7)',
};

// Barcode: [case, PDF SHA-256 prefix, final?, rate locators, additional findings].
// Rate locator: [key, PDF page, 1-based occurrence of a percent-ad-valorem
// expression on that page (including other companies), expected POSCO percent].
// null is reserved for the literal 'less than 0.005'; 0 for the literal 'zero'.
// 888 finals report one respondent, so their rate sentences often omit POSCO.
// 4514497-02: p6 introduces unmeasurable benefits (POSCO list pp7-9);
// p9 introduces unused programs (POSCO list p10). Mixed lists in 4556393-02
// are not split into inferred statuses. Differences vs FR are left intact.
const reviews = {
  '4969498-02': ['C-580-882', 'b4c294777f21b2f060b5cc8e', false, [ // POR 2024
    ['rsta1011', 14, 1, 0.01], ['rsta1012', 15, 1, 0.01], ['rsta24', 17, 2, 0.16],
    ['rsta1013', 18, 2, null], ['rslta78', 23, 2, 0.03], ['quota', 25, 2, 0.06],
    ['fta30', 26, 1, 0.01], ['port', 27, 1, 0.04], ['itipa', 29, 2, 0.04],
    ['modal', 30, 2, null], ['nursery', 32, 1, 0.01], ['drr', 33, 2, 0.02],
    ['mtar', 35, 2, 0.49], ['loan', 37, 1, 0.01], ['exportGrowth', 39, 2, null],
    ['kets', 43, 2, 0.21],
  ], [
    ["ltar",43,"기타","B. Programs Deferred to a Post-Preliminary Decision Commerce intends to issue a post-preliminary analysis to address the following programs: 1. Provision of Electricity for LTAR"],
    ["vat",43,"비상계","C. Programs Preliminary Determined Not to be Countervailable Hyundai Steel and POSCO reported using the Value-Added Tax (VAT) Exemptions on Imported Goods program"],
  ]],
  '4947100-02': ['C-580-882', '453befa8b6bb824c40c1d28c', true, [ // POR 2023
    ['drr', 6, 2, 0.02], ['rsta1011', 6, 3, 0.03], ['itipa', 6, 5, 0.01],
    ['quota', 7, 2, 0.06], ['port', 7, 3, 0.04], ['rslta78', 7, 4, 0.01],
    ['rsta24', 7, 6, 0.06], ['rsta255', 7, 7, 0.01], ['kets', 7, 9, 0.18],
    ['ltar', 8, 2, 0.30], ['mtar', 8, 3, 2.87], ['loan', 8, 4, 0.01],
    ['merger', 8, 5, 0.02], ['rsta83', 9, 2, 0.01], ['nursery', 9, 3, 0.01],
  ], [
    ["smart",9,"비상계","B. Program Determined Not to Be Countervailable 1. RSTA Article 29-7: Tax Credit for Enterprises Increasing Jobs 2. Smart City Challenge Project 3. Value Added Tax Exemptions on Imported Goods No party submitted comments regarding these programs. Commerce made no changes to the Preliminary Results regarding these programs.19"],
    ["vat",9,"비상계","B. Program Determined Not to Be Countervailable 1. RSTA Article 29-7: Tax Credit for Enterprises Increasing Jobs 2. Smart City Challenge Project 3. Value Added Tax Exemptions on Imported Goods No party submitted comments regarding these programs. Commerce made no changes to the Preliminary Results regarding these programs.19"],
    ["rsta297",9,"비상계","B. Program Determined Not to Be Countervailable 1. RSTA Article 29-7: Tax Credit for Enterprises Increasing Jobs 2. Smart City Challenge Project 3. Value Added Tax Exemptions on Imported Goods No party submitted comments regarding these programs. Commerce made no changes to the Preliminary Results regarding these programs.19"],
  ]],
  '4886465-02': ['C-580-882', 'a2ebd87c6278f27c95bf2e90', false, [ // POR 2023
    ['drr', 16, 2, 0.02], ['rsta1011', 17, 1, 0.03], ['itipa', 18, 2, 0.01],
    ['quota', 20, 2, 0.06], ['port', 21, 1, 0.04], ['rslta78', 23, 1, 0.01],
    ['rsta24', 23, 3, 0.06], ['rsta255', 25, 1, 0.01], ['kets', 28, 2, 0.18],
    ['ltar', 36, 2, 0.30], ['mtar', 39, 1, 2.87], ['loan', 41, 1, 0.04],
    ['merger', 41, 2, 0.02], ['rsta83', 45, 1, 0.01], ['nursery', 46, 2, 0.01],
  ], [
    ["vat",49,"비상계","Therefore, we preliminarily find that the VAT exemptions received by Hyundai Steel, POSCO, POSCO Future M, POSCO MS, POSCO International, and POSCO Holdings under Article 27 of the Value-Added Tax Act do not provide a countervailable subsidy because the VAT law in question is structured in such a manner that it provides no benefit to the companies receiving the VAT exemptions."],
    ["smart",46,"비상계","B. Programs Preliminarily Found Not to Provide a Countervailable Benefit 1. Smart City Challenge Project POSCO Holdings reported receiving grants from the smart city challenge project during the POR."],
    ["rsta297",48,"비상계","The law and enforcement decree for Article 29-7 indicates that there are no incentives provided for certain sectors or enterprises to hire employees with specific job skills.354 Therefore, we preliminarily find that this program is not specific, pursuant to section 771(5A)(D) of the Act."],
  ]],
  '4759412-02': ['C-580-882', 'b989a382908991097da111ec', true, [ // POR 2022
    ['drr', 6, 1, 0.02], ['rsta1011', 6, 3, 0.02], ['itipa', 6, 4, 0],
    ['quota', 6, 6, 0.05], ['port', 6, 8, 0.04], ['rslta78', 7, 1, 0.01],
    ['rsta24', 7, 3, 0.03], ['kets', 7, 5, 0.26], ['ltar', 7, 7, 0.55],
    ['mtar', 7, 9, 0.06], ['rsta83', 8, 1, 0.01], ['loan', 8, 3, 0.01],
    ['merger', 8, 4, 0.40],
  ], [
    ["smart",9,"비상계","B. Programs Found to Not Provide a Countervailable Benefit 1. Smart City Challenge Project No issues were raised by interested parties regarding this program. For the description and analysis of this program, see the Preliminary Results PDM at 49-50."],
  ]],
  '4643974-02': ['C-580-882', '046569351c9e726a45096abf', false, [ // POR 2022
    ['drr', 16, 2, 0.02], ['rsta1011', 17, 1, 0.02], ['itipa', 19, 1, 0.01],
    ['quota', 21, 1, 0.05], ['port', 21, 2, 0.04], ['rslta78', 23, 2, 0.02],
    ['rsta24', 24, 2, 0.03], ['kets', 28, 2, 0.26], ['ltar', 37, 1, 0.55],
    ['mtar', 40, 1, 0.06], ['rsta83', 41, 2, 0.01], ['loan', 42, 1, 0.01],
    ['merger', 43, 1, 0.40], ['land', 52, 1, null],
  ], [
    ["smart",49,"비상계","B. Programs Preliminarily Found to Not Provide a Countervailable Benefit 1. Smart City Challenge Project POSCO Holdings reported receiving grants from the smart city challenge project during the POR."],
  ]],
  '4514497-02': ['C-580-882', '93a76269f4cb3f7f4d1a2791', true, [ // POR 2021
    ['port', 3, 1, 0.06], ['ltar', 3, 2, 0.06], ['mtar', 4, 1, 0.02],
    ['kets', 4, 3, 0.61], ['quota', 4, 5, 0.05], ['rsta1011', 4, 7, 0.01],
    ['rsta1013', 4, 8, 0.01], ['rsta2513', 4, 9, 0.02], ['rsta2516', 5, 1, 0.01],
    ['rslta78', 5, 2, 0.01], ['itipa', 5, 4, null],
  ], [
    ["loan",10,"미사용","POSCO 1. KEXIM Export Loan Programs a. Export Loan Guarantees b. Trading Bill Rediscounting Program 2. KEXIM Overseas Investment Credit Program"],
    ["rsta24",8,"측정 불가","63. RSTA Article 24: Tax Credits for Integrated Investment"],
  ]],
  '4974166-02': ['C-580-884', 'baa425d52123a09f11d595ec', false, [ // POR 2024
    ['rsta1011', 13, 1, 0.01], ['rsta1012', 14, 1, 0.01], ['rsta1013', 15, 2, null],
    ['rsta24', 16, 2, 0.16], ['rslta78', 22, 2, 0.03], ['drr', 23, 2, 0.02],
    ['itipa', 25, 2, 0.04], ['quota', 27, 2, 0.06], ['fta30', 28, 1, 0.01],
    ['port', 29, 1, 0.04], ['kets', 32, 2, 0.21], ['mtar', 35, 1, 0.49],
    ['loan', 36, 1, 0.04], ['exportGrowth', 38, 2, null], ['modal', 39, 1, null],
    ['nursery', 41, 1, 0.01],
  ], [
    ["ltar",41,"기타","B. Programs Deferred to a Post-Preliminary Decision Commerce intends to issue a post-preliminary analysis to address the following programs: 1. Provision of Electricity for LTAR"],
    ["vat",42,"비상계","Therefore, we preliminarily find that the VAT exemptions received by Hyundai Steel, POSCO, POSCO Future M, POSCO MS, POSCO International, and POSCO Holdings under Article 27 of the Value Added Tax Act do not provide a countervailable subsidy because the VAT law in question is structured in such a manner that it provides no benefit to the companies receiving the VAT exemptions."],
  ]],
  '4959022-02': ['C-580-884', 'b2f5cfbfab6f1958de07e9da', true, [ // POR 2023
    ['rsta83', 6, 1, 0.01], ['rsta1011', 6, 2, 0.03], ['rsta24', 6, 4, 0.06],
    ['rsta255', 7, 1, 0.01], ['merger', 7, 2, 0.02], ['rslta78', 7, 3, 0.01],
    ['drr', 7, 5, 0.02], ['itipa', 7, 7, 0.01], ['quota', 7, 8, 0.06],
    ['port', 7, 10, 0.04], ['kets', 8, 1, 0.18], ['ltar', 8, 3, 0.30],
    ['mtar', 8, 5, 2.91], ['loan', 8, 6, 0.01], ['nursery', 9, 1, 0.01],
  ], [
    ["smart",9,"비상계","We also made no changes to our preliminary findings that the “Smart City Challenge Project” and “Value Added Tax (VAT) Exemptions on Imported Goods” programs did not provide a countervailable benefit to the respondents."],
    ["vat",9,"비상계","We also made no changes to our preliminary findings that the “Smart City Challenge Project” and “Value Added Tax (VAT) Exemptions on Imported Goods” programs did not provide a countervailable benefit to the respondents."],
  ]],
  '4908306-02': ['C-580-884', '04844fea89b0e6dcd33320fd', false, [ // POR 2023
    ['rsta83', 16, 2, 0.01], ['rsta1011', 17, 1, 0.03], ['rsta24', 19, 2, 0.06],
    ['rsta255', 20, 1, 0.01], ['merger', 21, 1, 0.02], ['rslta78', 22, 2, 0.01],
    ['drr', 24, 2, 0.02], ['itipa', 25, 2, 0.01], ['quota', 26, 2, 0.06],
    ['port', 27, 1, 0.04], ['kets', 31, 2, 0.18], ['ltar', 40, 1, 0.30],
    ['mtar', 43, 1, 2.91], ['loan', 44, 1, 0.04], ['nursery', 47, 2, 0.01],
  ], [
    ["vat",50,"비상계","Therefore, we preliminarily find that the VAT exemptions received by Hyundai Steel, POSCO, POSCO Future M, POSCO MS, POSCO International, and POSCO Holdings under Article 27 of the Value Added Tax Act do not provide a countervailable subsidy because the VAT law in question is structured in such a manner that it provides no benefit to the companies receiving the VAT exemptions."],
    ["smart",47,"비상계","B. Programs Preliminarily Found Not to Provide a Countervailable Benefit 1. Smart City Challenge Project POSCO Holdings reported receiving grants from the smart city challenge project during the POR."],
  ]],
  '4808327-02': ['C-580-884', 'f7938d45c2e6716fc5e6f15e', true, [ // POR 2022
    ['rsta83', 6, 1, 0.01], ['rsta1011', 6, 2, 0.02], ['rsta24', 6, 4, 0.03],
    ['merger', 7, 3, 0.40], ['rslta78', 7, 4, 0.02], ['port', 7, 5, 0.04],
    ['ltar', 7, 6, 0.55], ['mtar', 8, 1, 0.06], ['kets', 8, 2, 0.26],
    ['quota', 8, 4, 0.05], ['loan', 8, 7, 0.01], ['drr', 9, 2, 0.02],
  ], [
    ["rsta1013",6,"측정 불가","3. RSTA Article 10(1)(3): Tax Reduction for Research and Human Resources Development We made no changes to our methodology for calculating the subsidy rates under this program. The final subsidy rate for this program remains 0.03 percent ad valorem for Hyundai Steel; the benefit is not measurable for POSCO."],
    ["itipa",8,"측정 불가","17. Research and Development (R&D) Grants Provided Under the Industrial Technology Innovation Promotion Act (ITIPA) We made no changes to our methodology for calculating the subsidy rates under this program. The final subsidy rate for this program is 0.01 percent ad valorem for Hyundai Steel; the benefit is not measurable for POSCO."],
  ]],
  '4660908-02': ['C-580-884', '1c8abb8667a0cdea22145e4e', false, [ // POR 2022
    ['rsta83', 17, 2, 0.01], ['rsta1011', 18, 2, 0.02], ['rsta1013', 19, 2, null],
    ['rsta24', 20, 2, 0.03], ['merger', 25, 2, 0.40], ['rslta78', 27, 1, 0.02],
    ['drr', 28, 2, 0.02], ['itipa', 30, 2, null], ['quota', 31, 2, 0.05],
    ['port', 32, 1, 0.04], ['kets', 36, 2, 0.26], ['ltar', 45, 2, 0.55],
    ['mtar', 48, 2, 0.06], ['loan', 49, 1, 0.01],
  ], [
    ["smart",50,"비상계","B. Programs Preliminarily Found to Not Provide a Countervailable Benefit 21. Smart City Challenge Project POSCO Holdings reported receiving grants from the smart city challenge project during the POR."],
  ]],
  '4556393-02': ['C-580-884', '8989f2f918b3e2bec6142f30', true, [ // POR 2021
    ['port', 3, 1, 0.06], ['ltar', 3, 2, 0.06], ['mtar', 4, 1, 0.02],
    ['kets', 4, 3, 0.61], ['quota', 4, 5, 0.05], ['rsta1011', 4, 7, 0.01],
    ['rsta1013', 4, 8, 0.01], ['rsta2513', 4, 9, 0.02], ['rsta2516', 4, 10, 0.01],
    ['rslta78', 5, 1, 0.01], ['itipa', 5, 3, null],
  ]],
  '4941307-02': ['C-580-888', 'cfe8925ee6540fbc88b73336', false, [ // POR 2024
    ['drr', 16, 1, 0.02], ['rsta1011', 17, 1, 0.01], ['rsta1012', 18, 1, 0.01],
    ['itipa', 19, 1, 0.06], ['quota', 21, 1, 0.06], ['port', 22, 1, 0.04],
    ['rslta78', 24, 1, 0.03], ['rsta24', 24, 2, 0.16], ['kets', 28, 1, 0.21],
    ['mtar', 31, 1, 0.49], ['loan', 35, 1, 0.04], ['fta30', 36, 1, 0.01],
  ], [
    ["ltar",41,"기타","electricity for LTAR for certain industrial tariff classifications.257 However, in this administrative review, Commerce requires additional information from the GOK to complete a preliminary determination with respect to this program.258 KEPCO’s cost recovery by tariff classification data information for the POR only became available for Commerce to analyze shortly before the deadline for the preliminary results.259 On July 28, 2026, Commerce issued a supplemental questionnaire to the GOK to further evaluate the GOK’s claims about this program.260 Accordingly, because we are examining certain information that only became available to Commerce shortly before the extended preliminary results deadline, we find that we require additional time to examine this program. Therefore, we intend to conduct a post-preliminary analysis of this program."],
  ]],
  '4919803-02': ['C-580-888', 'd74702d435490beabc0352bd', true, [ // POR 2023
    ['drr', 8, 1, 0.02], ['rsta1011', 8, 2, 0.03], ['itipa', 8, 3, 0.01],
    ['quota', 9, 1, 0.06], ['port', 9, 2, 0.04], ['rslta78', 9, 3, 0.01],
    ['rsta24', 9, 4, 0.06], ['kets', 9, 5, 0.18], ['ltar', 10, 1, 0.30],
    ['mtar', 10, 2, 2.91], ['rsta83', 10, 3, 0.01], ['merger', 10, 4, 0.02],
    ['rsta255', 10, 5, 0.01], ['loan', 10, 6, 0.04],
  ], [
    ["vat",11,"비상계","C. Programs Found to Be Not Countervailable 1. Value Added Tax (VAT) Exemptions on Imported Goods under Article 27 of the ValueAdded Tax Act No issues were raised by interested parties regarding this program. For the description and analysis of this program, see the Preliminary Results PDM at 45-47. For the final results, we continue to find that this program is not countervailable."],
    ["smart",11,"기타","B. Programs Found to Be Tied to Non-Subject Merchandise 1. Smart City Challenge Project No issues were raised by interested parties regarding this program. For the description and analysis of this program, see the Preliminary Results PDM at 44-45. For the final results, we continue to find that this program is tied to non-subject merchandise."],
  ]],
  '4822368-02': ['C-580-888', 'a85ce9e496d914323b667b35', false, [ // POR 2023
    ['drr', 16, 1, 0.02], ['rsta1011', 17, 1, 0.03], ['itipa', 18, 1, 0.01],
    ['quota', 20, 1, 0.06], ['port', 21, 1, 0.04], ['rslta78', 23, 1, 0.01],
    ['rsta24', 23, 2, 0.06], ['kets', 27, 1, 0.18], ['ltar', 35, 1, 0.30],
    ['mtar', 38, 1, 3.52], ['rsta83', 39, 1, 0.01], ['merger', 40, 1, 0.02],
    ['rsta255', 41, 1, 0.01], ['loan', 44, 1, 0.04],
  ], [
    ["vat",47,"비상계","Therefore, we preliminarily find that the VAT exemptions received by POSCO, POSCO Future M, POSCO MS, POSCO International, and POSCO Holdings under Article 27 of the Value-Added Tax Act do not provide a countervailable subsidy because the VAT law in question is structured in such a manner that it provides no benefit to the companies receiving the VAT exemptions."],
    ["smart",44,"기타","B. Program Preliminarily Determined to Be Tied to Non-Subject Merchandise 15. Smart City Challenge Project POSCO Holdings reported receiving grants from the Smart City Challenge project during the POR."],
  ]],
  '4675134-02': ['C-580-888', '878882ec7053eb775e3965f4', true, [ // POR 2022
    ['drr', 8, 1, 0.02], ['rsta1011', 8, 2, 0.02], ['itipa', 8, 3, 0.01],
    ['quota', 8, 4, 0.05], ['port', 8, 5, 0.04], ['rslta78', 9, 1, 0.01],
    ['rsta24', 9, 2, 0.03], ['kets', 9, 3, 0.26], ['ltar', 9, 4, 0.54],
    ['mtar', 10, 1, 0.06], ['rsta83', 10, 2, 0.01], ['loan', 10, 3, 0.01],
    ['merger', 10, 4, 0.40],
  ], [
    ["smart",10,"비상계","B. Programs Found to Be Not Countervailable 1. Smart City Challenge Project No issues were raised by interested parties regarding this program. For the description and analysis of this program, see the Preliminary Results PDM at 44-45. For the final results, we continue to find that this program is not countervailable."],
  ]],
  '4565796-02': ['C-580-888', 'a2b20e348621be5ed3a74bc4', false, [ // POR 2022
    ['drr', 18, 1, 0.02], ['rsta1011', 19, 1, 0.02], ['itipa', 20, 1, 0.01],
    ['quota', 22, 1, 0.05], ['port', 22, 2, 0.04], ['rslta78', 24, 1, 0.02],
    ['rsta24', 25, 1, 0.03], ['kets', 28, 1, 0.26], ['ltar', 38, 1, 0.54],
    ['mtar', 40, 1, 0.06], ['rsta83', 41, 1, 0.01], ['loan', 43, 1, 0.01],
    ['merger', 43, 2, 0.40],
  ], [
    ["smart",44,"비상계","B. Programs Preliminarily Found to Not Provide a Countervailable Benefit 14. Smart City Challenge Project POSCO and POSCO Holdings reported receiving grants from the smart city challenge project during the POR."],
  ]],
};

// Keep a contiguous slice of one page. Finals often fit the whole numbered
// finding; preliminary calculations often span several pages.
function excerpt(page, match, final) {
  const left = page.slice(0, match.index).replace(/^Barcode: .*?Admin Review \S+ - \S+ /, '');
  const end = match.index + match[0].length;
  const tail = page.slice(end).match(/^.{0,145}?\.(?=\d* |$)(?!\d+ percent)/)?.[0] || '';
  const heading = final && [...left.matchAll(/(?:^| )\d{1,2}\. (?:Provision|Demand Response|Electricity|Tax Credit|Port Usage|RSTA |RSLTA |Korea Export|KEXIM |Subsidies for|Restriction of|Research and|R&D |Quota Tariff)/g)].at(-1);
  let start = 0;
  if (heading && left.length - heading.index < 1040) start = heading.index;
  else if (left.length > 390) {
    const boundaries = [...left.matchAll(/\.\d* (?=[A-Z])/g)].map(m => m.index + m[0].length);
    start = boundaries.find(n => left.length - n < 390 && !left.slice(n).includes('percent ad valorem'))
      ?? (left.length > 560 ? left.indexOf(' ', left.length - 430) + 1 : 0);
  }
  return page.slice(match.index - left.length + start, end + tail.length).trim();
}

export async function programRates(dir, rows) {
  const out = [], seen = new Set();
  for (const row of rows) {
    const b = String(row.barcode || '');
    if (!Object.hasOwn(reviews, b) || seen.has(b)) continue;
    const [caseId, fingerprint, final, locators, additional = []] = reviews[b];
    if (row.cases && !row.cases.includes(caseId)) continue;
    seen.add(b);
    const pdf = join(dir, 'memos', b + '.pdf');
    try {
      const hash = createHash('sha256').update(await readFile(pdf)).digest('hex');
      if (!hash.startsWith(fingerprint)) throw Error('unreviewed PDF revision');
      const { stdout } = await run('pdftotext', ['-enc', 'UTF-8', pdf, '-'], { maxBuffer: 16 * 1024 * 1024 });
      const pages = stdout.split('\f').map(s => s.replace(/\s+/g, ' ').trim());
      const findings = [];
      for (const [k, p, ordinal, rate] of locators) {
        const page = pages[p - 1];
        const m = [...page.matchAll(/(?:less than )?(?:\d+\.\d+|zero) percent ad valorem/gi)][ordinal - 1];
        const expected = rate === null ? 'less than 0.005' : rate === 0 ? 'zero' : rate.toFixed(2);
        if (m?.[0] !== expected + ' percent ad valorem') throw Error(`${k} p${p}: unexpected rate`);
        const raw = excerpt(page, m, final);
        if (!(final && caseId === 'C-580-888') && !raw.includes('POSCO')) throw Error(`${k} p${p}: respondent`);
        findings.push({ b, k, name: names[k], rate, p, raw, status: rate === null ? '측정 불가' : '수치' });
      }
      for (const [k, p, status, raw] of additional) {
        if (!pages[p - 1].includes(raw)) throw Error(`${k} p${p}: unexpected wording`);
        findings.push({ b, k, name: names[k], rate: null, p, raw, status });
      }
      // Never return a partial memo that could yield a misleading sum.
      out.push(...findings);
    } catch (err) {
      console.warn(`programRates skipped ${b}: ${err.message}`);
    }
  }
  return out;
}
