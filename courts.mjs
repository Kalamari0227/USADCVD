// Reviewed docket histories. A citation is a pointer to a page, not endorsement by Commerce.
import fs from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import path from 'node:path';
const run=promisify(execFile);
const cases=[
  {
    "id": "24-00006",
    "n": "POSCO",
    "code": "C-580-888",
    "period": "POR 2021",
    "title": "탄소·합금강 후판 · 전력 LTAR와 K-ETS",
    "result": "포스코 0.87% → 0.80% · 수정 최종",
    "tip": "냉연·열연에서 전력 소비 업종을 묶은 근거와 배출권 수혜 기업의 비교 범위를 따로 검토하세요. 수출매출과 전체 매출을 분모로 쓸 때의 차이도 대조해야 합니다.",
    "laws": [
      "act771(5A)(D)(iii)(III)",
      "act771(5)(D)(i)",
      "act771(5A)(D)(iii)(I)",
      "term61"
    ],
    "issues": [
      "ltar",
      "kets"
    ],
    "cites": [
      "794:1402",
      "829:1298",
      "25-100",
      "26-36",
      "26-131"
    ],
    "events": [
      [
        "2023-12-13",
        "FR 2023-27354",
        "상무부는 한국산 탄소·합금강 후판(CTL Plate, C-580-888) 2021년 상계관세 연례재심에서 POSCO의 보조금률을 0.87%로 최종 판정했다. POSCO인터내셔널이 수출한 POSCO 생산분에도 같은 세율을 적용했다.",
        "https://www.govinfo.gov/content/pkg/FR-2023-12-13/pdf/2023-27354.pdf"
      ],
      [
        "2025-08-08",
        "CIT 25-100",
        "CIT는 철강업과 관련 없는 두 업종을 함께 묶어 전력 혜택의 편중을 판단한 근거가 부족하다고 봤다. K-ETS 추가 무상할당은 혜택이지만 기존 납부의무를 없애지 않고 자격 기준만으로 법률상 특정성도 입증되지 않아, 전력의 특정성과 배출권의 재정적 기여·특정성을 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-100.pdf"
      ],
      [
        "2025-12-09",
        "DOC 1차 환송 재판정",
        "상무부는 사실상 특정성 증거가 부족한 저가 전력 공급을 상계 대상에서 제외했다. 추가 배출권은 자금의 직접 이전이자 수출실적 조건부 보조금으로 보고 수출매출액을 분모로 삼아 K-ETS 1.53%, POSCO 합계 1.72%로 재산정했다.",
        "https://storage.courtlistener.com/recap/gov.uscourts.cit.16749/gov.uscourts.cit.16749.60.1.pdf"
      ],
      [
        "2026-04-17",
        "CIT 26-36",
        "CIT는 전력 제외와 거래 가능한 배출권의 자금 직접 이전 판단을 인정했다. 수출이 없어도 수입·매출·비용 조합으로 추가 할당 요건을 충족할 수 있어 수출 조건부라는 판단은 배척하고, 사실상 특정성 분석을 명령했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-36.pdf"
      ],
      [
        "2026-07-22",
        "DOC 2차 환송 재판정",
        "상무부는 추가 무상할당 수혜 기업 수가 제한적이므로 사실상 특정성이 있다고 판단했다. 수출매출액 대신 전체 FOB 매출액을 기준으로 K-ETS 보조금률을 0.61%, POSCO 합계를 0.80%로 재산정했다. 관보 본문은 7월 11일로 적었으나 서명본과 각주 7의 7월 22일을 따랐다.",
        "https://storage.courtlistener.com/recap/gov.uscourts.cit.16749/gov.uscourts.cit.16749.79.1.pdf"
      ],
      [
        "2026-10-27",
        "CIT 26-131",
        "CIT는 혜택이 경제 전반에 퍼졌는지 판단할 때 비교 대상을 K-ETS 참여 기업으로 한정할 필요가 없다고 봤다. 한국 기업 906,325개 중 추가 할당을 받은 494개에 근거한 사실상 특정성 판단과 2차 환송 결과(POSCO 0.80%)를 유지했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-131.pdf"
      ],
      [
        "2026-11-06",
        "FR 2026-22706",
        "상무부는 CIT 24-00006 판결이 원심사 결과와 다르다고 공고하고 2021년 POSCO 보조금률을 0.87%에서 0.80%로 수정했다. 후속 재심에 따른 현금예치율은 불변이다. 공고 당시 POSCO 생산·POSCO인터내셔널 수출분의 청산금지 명령은 유효하며 항소 시 절차 중에도 유지된다.",
        "https://www.govinfo.gov/content/pkg/FR-2026-11-06/html/2026-22706.htm"
      ]
    ],
    "fr": "2026-22706",
    "note": "1차 환송의 1.72%는 중간 재판정입니다. 수정 공고는 이 POR만 변경하며 현금예치율은 바꾸지 않습니다.",
    "sample": [
      "4947100-02",
      41,
      "냉연 2023 최종에서 상무부는 26-36을 인용해 K-ETS 추가 할당을 자금의 직접 이전으로 봤습니다. 반면 전력 특정성은 별도 기록에 따라 유지했습니다(33쪽)."
    ]
  },
  {
    "id": "23-00211",
    "n": "Hyundai Steel",
    "code": "C-580-837",
    "period": "POR 2021",
    "title": "탄소질 후판 · 전력 LTAR의 사실상 특정성",
    "result": "3차 재판정 유지 · 변경 세율 미확인",
    "tip": "포스코 후판과 결론이 다릅니다. 산업용과 전체 전력의 범위, 산업분류, GDP 비교 기준을 일치시켰는지 증빙을 구분하세요.",
    "laws": [
      "act771(5A)(D)(iii)(III)",
      "term58"
    ],
    "issues": [
      "ltar"
    ],
    "cites": [
      "745:1345",
      "798:1283",
      "838:1339",
      "24-135",
      "25-102",
      "26-52",
      "26-150"
    ],
    "events": [
      [
        "2024-12-12",
        "CIT 24-135",
        "추가 질문을 하지 않고 가용정보를 쓴 것은 인정했다. 다만 산업을 한데 묶은 이유와 전력 보조금이 불균형하게 집중됐다는 근거를 다시 설명하도록 했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/24-135.pdf"
      ],
      [
        "2025-04-11",
        "상무부 1차 재판정 제출",
        "사실상 특정성을 다시 판단해 제출했다. 제출일과 후속 판단은 26-150 판결 4쪽 참조.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-150.pdf#page=4"
      ],
      [
        "2025-08-12",
        "CIT 25-102",
        "불균형 수혜 판단이 법에 부합하지 않아 특정성 분석을 다시 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-102.pdf"
      ],
      [
        "2025-12-23",
        "상무부 2차 재판정 제출",
        "현대제철의 산업용 전력 소비 점유율과 국내총생산(GDP) 기여 비중을 비교했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-150.pdf#page=4"
      ],
      [
        "2026-05-18",
        "CIT 26-52",
        "산업용 전력과 경제 전체 GDP를 비교한 범위가 맞지 않고 GDP를 기준으로 택한 이유가 부족해 다시 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-52.pdf"
      ],
      [
        "2026-08-31",
        "상무부 3차 재판정 제출",
        "한국은행과 한전 자료를 추가하고, 기초금속 업종이 전체 전력 소비에서 차지하는 비중과 GDP 기여 비중을 비교했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-150.pdf#page=5"
      ],
      [
        "2026-12-16",
        "CIT 26-150",
        "이번 기록에서는 GDP를 비교 기준으로 쓴 근거와 기초금속 업종의 불균형한 수혜가 실질적 증거로 뒷받침된다고 보아 3차 재판정을 유지했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-150.pdf#page=18"
      ]
    ],
    "fr": "",
    "sample": [
      "4947100-02",
      33,
      "냉연 2023 최종 메모는 당시 CIT 판단에 항소 여지가 있고 해당 심사 기록으로 특정성이 입증된다고 보았습니다. 이후 12월 판결과 구분해 읽어야 합니다."
    ]
  },
  {
    "id": "22-00047",
    "n": "KG Dongbu Steel",
    "code": "C-580-879",
    "period": "POR 2019",
    "title": "내식성 강판 · 출자전환과 혜택 승계",
    "result": "동부 계열 5.89% 수정 후 항소심 파기",
    "tip": "과거 심사와 다른 판단을 다툴 때는 변경 이유뿐 아니라 민간 채권자의 독립성, 실제 출자 비중과 인수 가격의 공정성을 입증할 자료를 점검하세요.",
    "laws": [
      "act771(5)",
      "reg351.505"
    ],
    "issues": [],
    "cites": [
      "756:1326",
      "181F4:1335",
      "23-98",
      "24-38",
      "25-07",
      "26-130",
      "25-1411",
      "648:1353",
      "695:1338"
    ],
    "events": [
      [
        "2022-01-19",
        "상무부 최종결과 · 87 FR 2759",
        "한국산 내식성 강판(CORE) 상계관세 연례재심(C-580-879, 2019-01-01~2019-12-31)에서 KG동부제철(구 동부제철)·동부인천스틸의 보조금률을 10.51%로 공고했다. CIT 22-00047의 심사 대상이다.",
        "https://www.federalregister.gov/documents/2022/01/19/2022-00939/certain-corrosion-resistant-steel-products-from-the-republic-of-korea-final-results-and-partial"
      ],
      [
        "2023-07-07",
        "CIT 23-98",
        "상무부가 1~3차 출자전환에 혜택이 없다는 종전 판단을 바꾼 이유를 충분히 설명하지 못해 환송했다. 혜택의 존재와 인수 후 승계 여부, 대출 기준금리와 지분 할인율의 산정 근거도 재검토하도록 했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/23-98.pdf"
      ],
      [
        "2023-10-05",
        "상무부 1차 환송 재결정",
        "상무부는 종전 심사의 오류를 바로잡을 수 있다고 보고 1~3차 출자전환의 혜택을 다시 인정했다. KG동부제철이 혜택 승계 추정을 뒤집지 못했다고 판단하고 기준금리·할인율 산정도 유지해 원결과를 변경하지 않았다.",
        "https://www.cit.uscourts.gov/sites/cit/files/24-38.pdf"
      ],
      [
        "2024-04-03",
        "CIT 24-38",
        "종전 판단이 오류였다는 설명만으로는 번복 근거가 부족하고, 인수가 독립 당사자 간 공정시장가격 거래였는지 검토하지 않았다며 재환송했다. 기준금리와 할인율도 규정에 맞게 산정하거나 다른 방식의 근거를 제시하도록 했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/24-38.pdf"
      ],
      [
        "2024-07-03",
        "상무부 2차 환송 재결정",
        "상무부는 이의를 유보한 채 1~3차 출자전환의 혜택을 인정할 다른 근거가 없어 승계 판단도 불필요하다고 봤다. 기준금리와 할인율을 다시 계산해 KG동부제철의 총보조금률을 5.89%로 산정했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-07.pdf#page=10"
      ],
      [
        "2025-01-17",
        "CIT 25-07",
        "정부가 이 출자전환에서 민간 금융기관에 실제로 압력을 행사했다는 증거가 부족하다고 봤다. 혜택 부존재, 승계 판단 불필요 및 기준금리·할인율 재산정을 포함한 2차 재결정을 전부 지지했다. 이후 항소심에서 파기됐다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-07.pdf"
      ],
      [
        "2025-02-14",
        "상무부 수정 최종결과 · 90 FR 9614",
        "CIT 판결과 원결과가 달라 동부제철 계열 3사에 한해 2019년 보조금률을 5.89%로 수정 공고했다(2025-02624, 1월 27일 적용). 후속 재심의 현금예치율은 변경하지 않았고 항소 중 해당 수입분의 정산은 보류했다.",
        "https://www.federalregister.gov/documents/2025/02/14/2025-02624/certain-corrosion-resistant-steel-products-from-the-republic-of-korea-notice-of-court-decision-not"
      ],
      [
        "2026-07-16",
        "CAFC 25-1411 파기환송 · KG Dongbu Steel v. Nucor",
        "Nucor의 항소를 받아들여 상무부의 원판정을 복원하도록 판결했다. 새 증거 없이도 합리적 설명으로 종전 판단을 바꿀 수 있고, 산업은행의 채권단 지배와 미미한 민간 참여가 혜택 인정을 뒷받침했다. 동부가 승계 추정을 반박하지 않았고 인수가격의 공정성에도 의문이 있다고 봤다.",
        "https://www.cafc.uscourts.gov/opinions-orders/25-1411.OPINION.7-16-2026_2723480.pdf"
      ],
      [
        "2026-08-24",
        "CAFC 25-1411 판결 집행명령",
        "연방순회항소법원이 7월 16일 파기환송 판결에 따라 CIT에 정식 명령서(mandate)를 발부했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-130.pdf#page=3"
      ],
      [
        "2026-10-20",
        "CIT 26-130",
        "항소심 판결과 명령에 따라 CIT는 1~3차 출자전환 재검토, 상계 가능한 혜택 인정, KG컨소시엄 인수 후 혜택 승계에 관한 상무부 판단이 적법하고 실질적 증거로 뒷받침된다고 판시했다. 이에 반하는 앞선 세 판결의 결론을 뒤집었다. 별도 세율은 기재하지 않았다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-130.pdf"
      ]
    ],
    "fr": "2025-02624",
    "note": "원공고 10.51% → 수정 공고 5.89% → 항소심 원판정 복원 지시. 후속 세율 공고는 미확인입니다. 포스코 세율이 아닙니다."
  },
  {
    "id": "24-00190",
    "n": "Hyundai Steel · Dongkuk Steel Mill",
    "code": "C-580-837",
    "period": "POR 2022",
    "title": "탄소질 후판 · 전력 통계와 연료비 조정",
    "result": "환송 · 재판정 결과 미확인",
    "tip": "최초 제출한 업종별 소비량과 수정한 통계의 분류 단위를 연결하고, 연료비 조정액이 단가와 혜택 계산에 어떻게 반영됐는지 재현하세요.",
    "laws": [
      "act771(5A)(D)(iii)(III)",
      "reg351.511"
    ],
    "issues": [
      "ltar"
    ],
    "cites": [
      "26-90"
    ],
    "events": [
      [
        "2024-09-11",
        "상무부 최종결과 · 2024-20581",
        "철강 등 세 업종의 불균형 수혜를 인정하고 전력 혜택 계산에 연료비 조정액을 포함했다.",
        "https://www.govinfo.gov/content/pkg/FR-2024-09-11/pdf/2024-20581.pdf"
      ],
      [
        "2026-08-11",
        "CIT 26-90",
        "세 업종의 불균형 수혜, 한국 정부 수정 자료의 배제, 적정대가 미만 공급 및 연료비 조정액의 포함 여부를 다시 설명하거나 재검토하도록 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/26-90.pdf#page=33"
      ]
    ],
    "fr": "2024-20581",
    "base": "4626807-02"
  },
  {
    "id": "22-00170",
    "n": "Hyundai Steel",
    "code": "C-580-884",
    "period": "POR 2019",
    "title": "열연강판 · 배출권과 수혜자 수",
    "result": "현대제철 0.56% 유지",
    "tip": "배출권의 거래 가능성과 실제 구매비 절감, 수혜자 수를 구별하세요. K-ETS 참여 기업만 비교할 이유가 있다면 전체 기업과의 차이를 정량화하세요.",
    "laws": [
      "act771(5)(D)(i)",
      "act771(5A)(D)(i)",
      "act771(5A)(D)(iii)(I)",
      "term61"
    ],
    "issues": [
      "kets"
    ],
    "cites": [
      "659:1327",
      "701:1398",
      "803:1252",
      "23-144",
      "24-55",
      "25-124"
    ],
    "events": [
      [
        "2022-05-09",
        "상무부 최종결과 · 87 FR 27570",
        "한국산 열연강판(C-580-884)의 2019년 1월 1일~12월 31일 상계관세 재심에서 현대제철과 포스코의 순보조금률을 각각 0.56%로 공시했다.",
        "https://www.govinfo.gov/content/pkg/FR-2022-05-09/pdf/2022-09913.pdf"
      ],
      [
        "2023-09-29",
        "CIT 23-144",
        "현대제철 사건(22-00170)에서 K-ETS 무상할당률 97%와 100%의 차이인 3%p가 쟁점이었다. 추가 할당이 없어도 정부에 대금을 낼 의무가 없고, 일부 업종만 요건을 충족한다는 사실만으로는 법률상 특정성이 설명되지 않아 두 쟁점을 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/Public%20Slip%20Op%2023-144-A.pdf"
      ],
      [
        "2024-01-05",
        "상무부 1차 재판정 · ECF 54-1",
        "거래 가능한 배출권에 금전적 가치가 있어 추가 할당은 정부 수입의 포기가 아니라 자금의 직접 이전이라고 보았다. 배출권 구매비 절감과 법률상 특정성을 인정해 현대제철의 전체 순보조금률 0.56%를 유지했다.",
        "https://storage.courtlistener.com/recap/gov.uscourts.cit.16277/gov.uscourts.cit.16277.54.1.pdf"
      ],
      [
        "2024-05-02",
        "CIT 24-55",
        "배출권의 거래 가치와 현대제철의 구매비 절감을 근거로 재정적 기여와 혜택을 인정했다. 무역집약도·생산비용 기준이 명시됐다고 해서 특정 기업이나 업종으로 수혜를 명시적으로 제한한 것은 아니므로 특정성만 다시 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/24-55.pdf"
      ],
      [
        "2024-07-31",
        "상무부 2차 재판정 · ECF 63-1",
        "한국 정부의 추가 자료를 검토한 결과, 2019년 국내 기업 787,438곳 중 504곳만 전량 무상할당을 받았다. 실제 수혜 기업 수가 제한적이므로 사실상 특정성이 있다고 판단하고 현대제철의 전체 순보조금률 0.56%를 유지했다.",
        "https://storage.courtlistener.com/recap/gov.uscourts.cit.16277/gov.uscourts.cit.16277.63.1.pdf"
      ],
      [
        "2025-09-22",
        "CIT 25-124",
        "경제 전반에 혜택이 널리 제공되는지를 판단할 때 비교 대상을 K-ETS 참여 기업에 한정할 필요는 없다고 봤다. 한국 전체 기업과 비교해 사실상 특정성을 인정한 2차 재판정을 지지해 현대제철의 전체 순보조금률 0.56%가 유지됐다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-124.pdf"
      ]
    ],
    "fr": ""
  },
  {
    "id": "22-00029",
    "n": "Hyundai Steel · Dongkuk Steel Mill",
    "code": "C-580-837",
    "period": "POR 2019",
    "title": "탄소질 후판 · 배출권 자격 기준의 중립성",
    "result": "현대제철 0.56% 유지 · 동국제강 비선정 0.56%",
    "tip": "열연 22-00170의 사실상 특정성 판단과 다릅니다. 업종별 요건이 중립적인지, 실제로 누가 충족했는지 각각 준비하세요.",
    "laws": [
      "act771(5A)(D)(i)",
      "term61"
    ],
    "issues": [
      "kets"
    ],
    "cites": [
      "753:1355",
      "23-182",
      "25-6",
      "22-00032"
    ],
    "events": [
      [
        "2023-12-18",
        "CIT 23-182",
        "추가 무상할당의 재정적 기여와 혜택을 인정했지만 특정성 판단에 설명이 부족해 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/23-182.pdf"
      ],
      [
        "2024-04-16",
        "상무부 환송 재판정 제출 · 동국제강 ECF 75-1",
        "4월 12일 서명한 재판정에서 무역집약도·생산비용 기준이 철강 등 특정 업종에 유리하다고 설명했다. 현대제철의 전체 보조금률과 비선정업체 동국제강의 요율은 각각 0.56%로 유지했다(24쪽).",
        "https://storage.courtlistener.com/recap/gov.uscourts.cit.16137/gov.uscourts.cit.16137.75.1.pdf#page=24"
      ],
      [
        "2025-01-16",
        "CIT 25-6",
        "상무부가 무역집약도와 생산비용 등 기업의 영업 특성이 중립적인 자격 기준이 아닌 이유를 보완했다. 법원은 법률상 특정성을 인정한 재판정을 유지했다. 두 소송에는 각각 판결을 내리도록 했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/25-06.pdf#page=12"
      ]
    ],
    "fr": "",
    "other": "22-00032",
    "note": "현대제철 22-00029와 동국제강 22-00032는 공통 의견서를 사용한 별도 소송입니다. 동국제강에는 비선정업체 요율이 적용됐습니다."
  },
  {
    "id": "21-00304",
    "n": "Hyundai Steel",
    "code": "C-580-879",
    "period": "POR 2018",
    "title": "내식성 강판 · 인천항 사용권과 하수도 요금",
    "result": "현대제철 0.51% → 0.49% · 미소마진",
    "tip": "항만 사용권의 총가치만 보지 말고 기업이 부담한 건설비와 대응시키세요. 다른 회사의 미소마진은 포스코에 적용되지 않습니다.",
    "laws": [
      "act771(5)(E)"
    ],
    "issues": [],
    "cites": [
      "658:1331",
      "23-142"
    ],
    "events": [
      [
        "2022-04-11",
        "상무부 1차 재판정",
        "하수도 요금 감면을 상계 대상에서 제외했다. 당초 0.51%에서 0.50%로 낮아졌다.",
        "https://www.cit.uscourts.gov/sites/cit/files/23-142.pdf"
      ],
      [
        "2023-09-26",
        "CIT 23-142",
        "하수도 요금 재판정은 유지했다. 인천 북항 사용권의 가치가 건설비용을 초과하지 않으면 혜택이 없으므로 이 비교를 다시 하도록 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/23-142.pdf#page=11"
      ],
      [
        "2024-01-24",
        "상무부 2차 재판정 · 공고 본문 기준",
        "항만 사용권의 측정 가능한 혜택이 없다고 재판정했다. 공고 각주 7의 문서일은 1월 23일이다.",
        "https://www.govinfo.gov/content/pkg/FR-2024-03-12/pdf/2024-05170.pdf"
      ],
      [
        "2024-02-20",
        "CIT 판결 · ECF 60",
        "이의 제기가 없었던 2차 재판정을 유지했다.",
        "https://www.govinfo.gov/content/pkg/FR-2024-03-12/pdf/2024-05170.pdf"
      ],
      [
        "2024-03-12",
        "상무부 수정 최종결과 · 2024-05170",
        "현대제철에 한해 0.49%로 수정했다. 미소마진(de minimis)이며 3월 1일 적용이다.",
        "https://www.govinfo.gov/content/pkg/FR-2024-03-12/pdf/2024-05170.pdf"
      ]
    ],
    "fr": "2024-05170"
  },
  {
    "id": "16-00225",
    "n": "POSCO",
    "code": "C-580-882",
    "period": "원조사 POI 2014",
    "title": "냉연강판 · 전력 적정대가와 KPX 원가",
    "result": "재판정 유지 · 후속 항소 취하",
    "tip": "산업용 요금표뿐 아니라 전력거래소의 발전비용과 한전의 구매원가가 판매요금까지 이어지는 과정을 대조하세요.",
    "laws": [
      "reg351.511",
      "term58",
      "term22"
    ],
    "issues": [
      "ltar"
    ],
    "cites": [
      "977F3:1369",
      "19-1213",
      "22-1576",
      "16-00226",
      "18-18",
      "18-115",
      "22-4"
    ],
    "events": [
      [
        "2018-03-08",
        "CIT 16-00225 · 18-18",
        "한국산 냉연강판 상계관세 원조사에서 전력 저가공급 혜택이 없다는 상무부 판단을 유지하고 뉴코어의 청구를 기각했다. 다만 포스코에 불리한 가용정보(AFA)를 적용하면서 최고율을 택한 이유와 일부 요율의 근거는 재검토하도록 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/18-18.pdf"
      ],
      [
        "2018-09-10",
        "CIT 16-00225 · 18-115",
        "상무부가 포스코의 AFA 요율 중 1.64%를 근거가 확인된 1.05%로 교체한 1차 재판정을 유지했다. 포스코가 환송 명령 미이행 주장의 근거를 구체적으로 제시하지 않아 해당 주장을 포기한 것으로 봤다.",
        "https://www.cit.uscourts.gov/sites/cit/files/18-115.pdf"
      ],
      [
        "2020-10-15",
        "CAFC 19-1213",
        "뉴코어의 항소를 받아들여 전력 공급 관련 판단을 파기·환송했다. 우대요금 여부만으로 적정대가를 판단한 것은 위법하고, 한전의 원가만 보고 전력거래소(KPX)의 발전비용과 가격 결정 과정을 충분히 조사하지 않아 실질적 증거도 부족하다고 판시했다. 보조금 존재를 확정한 것은 아니다.",
        "https://www.cafc.uscourts.gov/opinions-orders/19-1213.opinion.10-15-2020_1669685.pdf"
      ],
      [
        "2022-01-21",
        "CIT 16-00225 · 22-4",
        "한국산 냉연강판(C-580-882, 2014년 원조사)에서 상무부가 한전의 요금·원가 회수와 전력거래소의 가격 형성을 재검토해 전력 저가공급 혜택이 없다고 본 2차 재판정을 유지했다. 전력 쟁점으로 인한 상계관세율 변동은 없었다.",
        "https://www.cit.uscourts.gov/sites/cit/files/22-4.pdf"
      ],
      [
        "2024-01-05",
        "CAFC 22-1576",
        "뉴코어와 미국 정부의 합의에 따라 소송절차 정지를 해제하고 후속 항소를 자진취하로 종결했다. 각자 비용을 부담하며 항소심이 본안을 다시 판단하지는 않았다.",
        "https://www.cafc.uscourts.gov/opinions-orders/22-1576.ORDER.1-5-2024_2248943.pdf"
      ]
    ],
    "fr": "",
    "other": "16-00226"
  },
  {
    "id": "17-00137",
    "n": "POSCO",
    "code": "C-580-888",
    "period": "원조사 POI 2015",
    "title": "탄소·합금강 후판 · 전력 원가 회수",
    "result": "항소심 원심 유지 · 비선례 판결",
    "tip": "원가 회수 여부와 자료의 대상 연도를 따로 설명하세요. 2015년 기록의 결론이 최근 전력 손실이 있는 기간에도 적용된다고 가정하면 안 됩니다.",
    "laws": [
      "reg351.511",
      "term58",
      "term22"
    ],
    "issues": [
      "ltar"
    ],
    "cites": [
      "556:1364",
      "22-1525",
      "20-1357",
      "17-00156",
      "18-169",
      "19-61",
      "19-138",
      "22-3"
    ],
    "events": [
      [
        "2018-12-06",
        "CIT 17-00137 · 18-169",
        "한국산 탄소·합금강 절단 후판(CTL plate, C-580-888, 2015년) 상계관세 원조사에서 전력 저가공급 혜택이 없다는 판단을 유지했다. 포스코엠텍 연구개발 지원금의 혜택·특정성과 불리한 가용정보(AFA) 최고율 적용에 대한 설명이 부족해 해당 부분은 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/18-169.pdf"
      ],
      [
        "2019-05-20",
        "CIT 17-00137 · 19-61",
        "포스코의 재고 신청을 일부 받아들였다. 상무부가 AFA 요율을 선정할 때 동일한 보조금 프로그램이 존재하는지 먼저 확인하고 그 판단 근거를 설명하도록 추가 환송했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/19-61.pdf"
      ],
      [
        "2019-11-08",
        "CIT 17-00137 · 19-138",
        "상무부가 지원금의 혜택·특정성, 동일 프로그램 부재 및 AFA 요율 선정 근거를 충분히 밝혔다고 보고 재판정을 유지했다. 항만 사용 지원금 요율 변경도 환송 범위 안이라고 판단했다.",
        "https://www.cit.uscourts.gov/sites/cit/files/19-138.pdf"
      ],
      [
        "2021-02-18",
        "CAFC 20-1357",
        "별건인 냉연강판 판결(977 F.3d 1369)에 따라 후판 사건 원심을 파기·환송했다. 우대요금 여부만으로는 적정대가를 판단할 수 없으므로 전력거래소의 역할까지 재검토해야 했다. 환송 명령은 후속 원심 판결문 6쪽에 인용됐다.",
        "https://www.cit.uscourts.gov/sites/cit/files/22-03.pdf#page=6"
      ],
      [
        "2022-01-13",
        "CIT 17-00137 · 22-3",
        "상무부가 한전의 표준요금과 원가 회수, 전력거래소의 가격 결정 방식을 함께 검토해 전력 저가공급 혜택이 없다고 본 2차 재판정을 유지했다. 조사기간 밖의 자료를 사용한 데에도 합리적 이유가 있다고 봤다.",
        "https://www.cit.uscourts.gov/sites/cit/files/22-03.pdf"
      ],
      [
        "2023-10-23",
        "CAFC 22-1525",
        "뉴코어의 항소를 기각하고 전력 저가공급 혜택이 없다는 원심을 유지했다. 2020년 선례는 우대요금 여부만으로 판단하는 것을 금지할 뿐 다른 요소와 함께 고려하는 것은 허용한다. 상무부가 전력거래소의 가격·발전원가와 투자수익까지 조사해 실질적 증거를 갖췄다. 이유를 제시한 비선례 판결로 Rule 36은 아니다.",
        "https://www.cafc.uscourts.gov/opinions-orders/22-1525.OPINION.10-23-2023_2209756.pdf"
      ]
    ],
    "fr": "",
    "other": "17-00156"
  }
];
const alias=s=>{
 if(s==='181F4:1335')return '181\\s*F\\.?\\s*4th\\s+1335';
 if(s.includes(':')){const [v,p]=s.split(':');return v.replace(/F(\d)/,'\\s*F\\.?\\s*$1d')+(v.includes('F')?'':'\\s*F\\.?\\s*Supp\\.?\\s*3d')+'\\s+'+p}
 if(/^\d\d-\d{1,3}$/.test(s))return 'Slip\\s+Op\\.?\\s*'+s.replace(/-0?/,'-0?');
 return '(?:20)?'+s;
};
const patterns=cases.map(c=>[c.id,new RegExp('\\b(?:'+[c.id,...c.cites].map(alias).join('|')+')\\b','ig')]);
export async function buildCourts(dir,rows){
 const by={},missing=[];
 for(const m of rows){const b=m.barcode;if(!m.file||!/^\d{7}-\d{2}$/.test(b))continue;
 let t;try{t=await fs.readFile(path.join(dir,'text',b+'.txt'),'utf8')}catch{try{t=(await run('pdftotext',['-enc','UTF-8',path.join(dir,m.file),'-'],{maxBuffer:12000000})).stdout}catch{}}
 if(!t||t.trim().length<100){missing.push(b);continue}
 by[b]={};t.split('\f').forEach((p,i)=>{p=p.replace(/\s+/g,' ').trim();for(const [id,regex] of patterns){for(const m of p.matchAll(regex)){
 const at=m.index,pre=p.slice(Math.max(0,at-115),at),post=p.slice(at+m[0].length,at+m[0].length+90);
 if(/^\d{2,4}-\d+$/.test(m[0])&&!/case|court|cir\.|ct\.|no\.|appeal|posco|hyundai|dongbu/i.test(pre+post))continue;
 const ref=by[b][id]??=[];if(!ref.some(x=>x[0]===i+1))ref.push([i+1,pre,m[0],post]);
 }}});
 }
 return {cases,by,missing,reviewed:'2026-12-18'};
}
