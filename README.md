# INAGUN — Live2D 커미션 사이트 (한국어 / 日本語 / ENGLISH)

이나군님의 자체 커미션 사이트입니다. v2에서 아트머그 v2 시안(`work/artmug-v2-draft.html`)의
서브컬처 디자인을 그대로 적용했습니다 — Pretendard 웹폰트, 섹션 제목의 손그림 아치 밑줄,
`<details>` 아코디언, 14~16px 둥근 모서리 카드, 여유 있는 여백. 아이보리 `#FFFDF7` ·
포인트 블루 `#2B75B8` · 크림 레몬 `#FFF5BD` 색은 그대로입니다.

자체 사이트이므로 **할인·오픈 이벤트 배너 없이 정가 기준**입니다.

v3(2026-11-28): 협업 리거 섹션(`05. 협업 리거`)을 삭제하고 섹션을 `01~06`으로 재정렬했습니다.

v4(2026-11-28): 진입 구조를 **2개 카테고리(Live2D / 일반 일러스트)** 선택 방식으로 바꿨습니다.
홈(`#home`)에서 인사말 + 카테고리 카드 2장 + SNS·채널 바로가기를 보여 주고,
카드를 누르면 `#live2d`(기존 01~06 전체) 또는 `#illustration`(준비 중 안내) 뷰로 들어갑니다.
상단 바에는 언어 전환 · 카테고리 메뉴(Live2D / 일러스트) · 인스타그램 · X 버튼이 있고,
Live2D 뷰에서는 `포트폴리오 · 가격 · 신청서` 메뉴와 플로팅 목차가 함께 나옵니다. (1000px 이하에서는 섹션 메뉴 숨김)

## 파일 구성

```
inagun-site/
├─ index.html        페이지 뼈대 (문구는 data-i18n 키로 연결)
├─ styles.css        디자인 (v2 토큰 · 반응형 · 인쇄/모션 최소화)
├─ site-config.js    ★ 가격 · 연락처 · 슬롯 (여기만 고치면 사이트 전체 반영)
├─ i18n.js           ★ 한국어 / 日本語 / ENGLISH 문구 전체
├─ app.js            언어 전환 · 견적 계산 · 포스터 슬라이더 · 플로팅 목차 토글 · 신청서 복사
└─ assets/           이미지 10장 (아트머그 원본 10장)
```

## 화면 구성

- **``#home`` 홈(첫 화면)** — 인사말 · 카테고리 카드 `Live2D` / `일러스트 · 굿즈 · 방송용` · `SNS · CHANNEL`(Instagram · X · BOOTH).
- **``#live2d``** — 카테고리 헤더(← 메인) + 기존 `01. 포트폴리오` ~ `06. 신청서` 전체.
- **``#illustration``** — `COMING SOON` 안내 + 이메일 · Instagram · X 연락처 + `← 메인` · `Live2D 보러가기` 버튼.
- 상단 바 **좌측** 언어 선택(`한국어 | 日本語 | ENGLISH`), **우측** 브랜드 · 카테고리 메뉴 · (Live2D 뷰일 때) 섹션 메뉴 · 인스타그램/X 버튼. 900px 이하는 메뉴만 숨김.
- 우측 하단 **플로팅 `목차` 버튼**(Live2D 뷰에서만) → `01. 포트폴리오` ~ `06. 신청서` + `▲ TOP` + `← 메인으로` 패널.
  항목을 누르면 이동하며 자동으로 접히고, 바깥 클릭·ESC로도 접힙니다.
- `01. 포트폴리오` — 포스터 슬라이더(3장, 화살표·점·스와이프) **바로 아래에 유튜브 임베드**.
- `03. 작업 안내` — 아코디언 4개(기본 안내 / 작업 과정 / 수정 규정 / 환불·저작권 규정), 첫 번째만 열린 상태로 시작.
- `05. 가격 안내` — 정가 표 · 표정/파츠 수량 스텝퍼 · 옵션 체크 · 예상 견적(통화 자동 전환) · 결제 안내.

### 주소(해시)로 바로 들어가기
`#home`(홈) · `#live2d` · `#illustration` · `#pf` `#about` `#guide` `#slot` `#price` `#apply`(Live2D 안 섹션).
없는 해시나 루트 주소는 홈으로 열리고, 브라우저 뒤로가기로도 뷰가 오갑니다.

## 자주 고치는 곳

### 1) 가격
`site-config.js`의 `prices`에서 숫자만 바꾸면 됩니다.

```js
m_half:  { KRW: 600000,  JPY: 65000,  USD: 450 },   // 반신
m_full:  { KRW: 1000000, JPY: 110000, USD: 750 },   // 전신 기본
m_fullq: { KRW: 1400000, JPY: 155000, USD: 1050 },  // 전신 풀퀄리티
```

`KRW`는 원화 정가(계좌이체), `JPY`·`USD`는 PayPal용 해외 고정가입니다.
금액을 고치면 목록 · 예상 견적 · 신청서 복사 내용에 모두 함께 반영됩니다.

### 2) 슬롯 현황
```js
slots: { openMonth: 12, total: 1, booked: { 12: 0, 1: 0, 2: 0 } }
```
`booked`에 예약 인원을 넣으면 표의 `0 / 1`이 바뀌고, `total`에 도달하면 자동으로 `마감 / 満枠 / Full`로 표시됩니다.
맨 위 인사말의 "12월 1자리 모집중" 문구와 배지도 이 값에서 자동으로 만들어집니다.

### 3) 리깅 쇼케이스 영상 (유튜브 임베드)
`index.html`의 `01. 포트폴리오` 안 `.yt-frame`에서 **영상 ID만** 바꾸면 됩니다.

```html
<iframe src="https://www.youtube.com/embed/iT_byTuiJP0" ...>
```

- `iT_byTuiJP0` 자리에 새 영상 ID(`https://youtu.be/XXXX` 의 `XXXX`)를 넣습니다.
- 16:9 비율은 CSS(`.yt-frame{aspect-ratio:16/9}`)가 잡아 주므로 크기는 건드리지 않아도 됩니다.
- 영상 제목·설명·크레딧 문구는 `i18n.js`의 `yt_title` / `yt_sub` / `yt_credit` / `yt_title_attr`.
- 영상이 없는 동안에는 `.ytbox` 블록 전체를 지우면 됩니다.

### 4) 로고 교체
지금은 이나군이 직접 다듬은 새 날개 로고(`assets/inagun-wing-logo.jpg`, 1500×1500)가 들어가 있습니다.
새 로고를 `assets/logo.png`(또는 jpg)로 저장한 뒤 `index.html`에서 두 곳만 바꾸면 됩니다.

```html
<!-- 헤더 -->
<img src="./assets/inagun-wing-logo.jpg" ...>
<!-- 인사말 오른쪽 -->
<img src="./assets/inagun-wing-logo.jpg" ...>
```

### 5) 문구 · 번역
`i18n.js`의 `ko` / `ja` / `en`에서 같은 키의 값을 바꾸면 됩니다.
`{m}`(모집 월), `{n}`(남은 자리), `{mname}`(영어 월 이름), `{email}`, `{x}`는 자동으로 채워집니다.
아코디언 제목은 `acc1`~`acc4`, 작업 과정 아래 한 줄은 `step_note`입니다.

### 6) 연락처 · SNS · BOOTH
`site-config.js`의 `contact`에서 이메일·X·인스타그램 주소를 바꿀 수 있습니다.

```js
contact: {
  email: 'inagunng@gmail.com',
  x: '@iinagunn', xUrl: 'https://x.com/iinagunn',
  instagram: '@iinagunn', instagramUrl: 'https://www.instagram.com/iinagunn',
  boothUrl: 'https://inagun.booth.pm/items/9338512'   // 비어 있으면 BOOTH 버튼이 "준비 중" 안내를 띄웁니다
}
```

`boothUrl`에 주소를 넣으면(예: `https://inagun.booth.pm/`) BOOTH 버튼이 바로 그 링크를 새 탭으로 열고,
비어 있으면 클릭 시 `BOOTH 스토어는 현재 준비 중입니다.` 토스트가 뜹니다(언어별 자동 번역).
토스트 문구는 `i18n.js`의 `booth_soon` 키입니다.
이 주소 하나로 사이트의 BOOTH 링크 네 곳이 함께 바뀝니다 — 최상단 외부 링크 바 · 홈 `SNS · CHANNEL` ·
포트폴리오 `Silver_fox` 포스터 아래 `BOOTH에서 보기` · 일러스트 준비 화면.

## 로컬에서 보기

```bash
cd inagun-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

## 무료로 공개하기

GitHub Pages를 쓰면 `https://<아이디>.github.io/<저장소>` 주소로 바로 열립니다.
저장소에 이 폴더의 파일을 그대로 올리고 Settings → Pages에서 브랜치를 지정하면 끝입니다.

## 확인한 것 (v3, 2026-11-28)

협업 리거 섹션 삭제 후 재검증한 결과입니다.
검증 환경: 로컬 `python3 -m http.server` + Playwright Chromium (1200×900 / 390×844, DSF 2).
재현 스크립트: `work/v3-test.py` (LD_LIBRARY_PATH=`/workspace/.libs/root/usr/lib/x86_64-linux-gnu`).

- **섹션 01~06 재정렬** — `01 포트폴리오 · 02 작가 소개 · 03 작업 안내 · 04 슬롯 현황 · 05 가격 안내 · 06 신청서`,
  고정 목차 6개 항목·번호가 모두 해당 섹션으로 이동(가격 섹션 top 75px, 신청서 76px).
- **타작가·협업 언급 0건** — `#rig` 섹션·`uid=53364` 링크·보현님 카드·`연계 리거 상호 5만 원 할인` 문구가
  ko/ja/en 본문 어디에도 없고, `assets/bohyun_53364.jpg`도 삭제(에셋 10장).
- **가로 오버플로 0px** — 1200px · 390px, 한국어/日本語/ENGLISH 3개 언어 모두 (`scrollWidth - clientWidth = 0`)
- **이미지 11개(img 태그) 전부 정상 표시** — 깨진 이미지 0개
- **유튜브 임베드** — 562×316 (1200px) / 330×186 (390px), 비율 1.778(16:9), 크레딧 `Silver_fox · Illustration by 이나군`
- **언어 전환** — 모든 `data-i18n` 키가 ko/ja/en에 존재(누락 0), 키 이름이 화면에 노출되는 곳 없음.
  통화도 `600,000원` / `¥65,000` / `$450`으로 함께 바뀌고 결제 안내가 `계좌이체 (KRW)` / `PayPal (JPY / USD)`로 바뀜
- **아코디언 리깅 항목** — `본 상품에 미포함 (일러스트·파츠 분리 PSD 단품)` / `本商品には含まれません（イラスト・パーツ分離PSD単品）` / `Not included (illustration · parts-separated PSD only)`
- **포스터 슬라이더** — `1 / 3` → `2 / 3` → `3 / 3`(끝에서 다음 버튼 비활성) → 이전 `2 / 3`, 점 표시 `aria-current` 연동
- **아코디언** — 첫 번째만 열린 상태로 시작, 다른 항목을 누르면 열림(`open` 상태 확인)
- **견적 계산기** — 전신 풀퀄리티 + 캐릭터 디자인 + 헤어(범위) + 추가 표정 2종 → `1,750,000 ~ 1,830,000원`, 같은 조합을 ENGLISH로 바꾸면 `$1,314 ~ $1,374`
- **신청서 복사** — 클립보드에 `■ 이나군 Live2D 일러스트 신청서 … - 합계: 1,750,000 ~ 1,830,000원` 형식으로 복사됨
- **플로팅 목차** — 열기/접기, 항목 클릭 시 섹션 상단(헤더 아래 75px) 이동 후 자동 접힘, 현재 섹션 표시
- 캡처: `downloads/inagun-site-v2-desktop.png` (2400×16260, 2배) · `downloads/inagun-site-v2-mobile.png` (780×16090, 2배)
  (전체 페이지 캡처는 화면 밖 iframe을 합성하지 않아, 유튜브 영역만 실제 플레이어 화면을 잘라 붙였습니다.)
