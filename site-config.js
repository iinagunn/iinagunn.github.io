/* ============================================================
   INAGUN — 사이트 설정 파일
   가격·연락처·슬롯은 여기 값만 고치면 사이트 전체(견적 계산기,
   예상 견적, 신청서 복사 내용)에 그대로 반영됩니다.
   ============================================================ */

window.INAGUN_CONFIG = {

  /* ---------- 연락처 ---------- */
  contact: {
    email: 'inagunng@gmail.com',
    x: '@iinagunn',
    xUrl: 'https://x.com/iinagunn',
    instagram: '@iinagunn',
    instagramUrl: 'https://www.instagram.com/iinagunn',
    boothUrl: 'https://inagun.booth.pm/items/9338512',   // BOOTH 판매 페이지(Silver_fox). 채워 넣으면 버튼이 바로 그 링크로 열리고,
                                                        // 비어 있으면 "BOOTH 스토어는 현재 준비 중입니다" 안내가 뜹니다.
    artmugUrl: 'https://artmug.kr/index.php?channel=view&uid=51215',   // 아트머그 커미션 페이지
    artmug: '@iinagunn'
  },

  /* ---------- 현재 모집 중인 슬롯 (메인 문구에도 쓰입니다) ---------- */
  slots: {
    openMonth: 12,      // 지금 모집 중인 달 (숫자)
    total: 1,           // 한 달에 받는 인원
    booked: { 12: 0, 1: 0, 2: 0 }   // 달별 예약 인원
  },

  /* ---------- 가격 ----------
     KRW: 한국 원화(정가) · JPY: 엔화(PayPal) · USD: 달러(PayPal)
     해외 가격은 환율·수수료를 감안한 임시 기준값입니다.
     숫자만 바꾸면 됩니다. (콤마 없이)
  ------------------------------------ */
  prices: {
    m_half:  { KRW: 600000,   JPY: 65000,   USD: 450 },
    m_full:  { KRW: 1000000,  JPY: 110000,  USD: 750 },
    m_fullq: { KRW: 1400000,  JPY: 155000,  USD: 1050 },

    d_design:  { KRW: 200000, JPY: 22000, USD: 150 },
    d_sheet:   { KRW: 250000, JPY: 28000, USD: 190 },
    d_base:    { KRW: 150000, JPY: 17000, USD: 115 },

    q_expr:  { KRW: 15000, JPY: 1700, USD: 12 },
    q_mouth: { KRW: 25000, JPY: 2800, USD: 20 },
    q_prop:  { KRW: 30000, JPY: 3300, USD: 25 },
    q_hand:  { KRW: 40000, JPY: 4500, USD: 30 },

    o_animal: { KRW: 60000,  JPY: 6700, USD: 45 },
    o_coat:   { KRW: 70000,  JPY: 7800, USD: 55 },
    o_hair:   { KRW: 120000, JPY: 13500, USD: 90 },
    o_hair_max: { KRW: 200000, JPY: 22000, USD: 150 }
  },

  /* ---------- 통화 표기 ---------- */
  currency: {
    KRW: { code: 'KRW', suffix: '원', prefix: '',  locale: 'ko-KR' },
    JPY: { code: 'JPY', suffix: '',   prefix: '¥', locale: 'en-US' },
    USD: { code: 'USD', suffix: '',   prefix: '$', locale: 'en-US' }
  },

  /* ---------- 다국어 기본값 ---------- */
  languages: ['ko', 'ja', 'en'],
  defaultLang: 'ko'
};
