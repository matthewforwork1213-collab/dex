# 프로토타입 ↔ Figma 색상 대조

| 항목 | 내용 |
|---|---|
| 생성 | 2026-11-30 12:07 · `python -I _프로토타입_전체/tools/figma-diff.py` 전체 실행 (스크립트가 이 문서를 통째로 다시 씁니다) |
| 프로토타입 | `_프로토타입_전체/_latest.html` — 상태마다 디자인 보기로 렌더(문구 대조와 같은 화면 · 같은 범위) |
| Figma 기준 | 색 캐시 `ref/figma_style.json` 440노드(2026-11-30T11:53 수신, `tools/figma-text-dump.js` STYLE 모드). 그중 254노드는 문구 캐시가 옛 덤프라 문구별 해시로 순서를 맞춤(캐시에 없는 새 문구는 색 대조에서 빠짐) |
| 비교 | 같은 문구끼리 짝(문구 대조와 같은 대조 키)지어 **글자색 · 바로 뒤 배경색 · 칩·버튼·입력 크기(높이 80 이하) 상자의 테두리색**을 비교. 색은 흰 바탕 위에 덮인 상자를 그리기 순서대로 합성한 **겉보기 색**(채움·요소 불투명도 반영) · 차이 = ΔE2000, **5 넘으면 「색 다름」** |
| 예외 | `tools/figma-diff-exceptions.json`의 `type: "color"` 규칙(결정·REQ 근거가 있는 요소만) — 적용 25건 |

## 1. 요약

| 항목 | 값 |
|---|---|
| 색 대조한 상태×뷰 | 468 (Figma 다크 프레임 2건은 프로토타입에 다크 모드가 없어 건너뜀) |
| 짝지은 문구 | 9744 |
| **색 다름** (같은 Figma 프레임·뷰·색 쌍은 한 줄) | **253** — 글자색 160 · 배경색 52 · 테두리 있음/없음 35 · 테두리색 6 |
| 요소별 | 배지 1 · 칩 1 · 칩·배지 7 · 버튼 69 · 입력 18 · 컨트롤 51 · 문구 106 |
| 뚜렷(ΔE 15 넘음) | 163 |

### 읽는 법

| 구분 | 뜻 |
|---|---|
| 배경색 | 그 문구 바로 뒤의 겉보기 색(칩·배지·버튼이면 그 채움) |
| 글자색 | 문구의 겉보기 색(글자 불투명도 · 요소 불투명도를 배경 위에 합성) |
| 테두리색 · 테두리 있음/없음 | 칩·버튼·입력 크기 상자의 네 변 테두리. 한쪽만 있으면 「있음/없음」(ΔE는 테두리 색 ↔ 배경 색) |
| 요소 | 프로토타입 요소 역할(배지 · 칩 · 버튼 · 탭 · 입력). 역할이 없으면 상자 크기로 칩·배지(높이 32·폭 240 이하) · 컨트롤(높이 64 이하) · 문구 |
| 프로토타입 토큰 | 프로토타입 색과 같은 `src/00-core.css` 토큰. 비어 있으면 토큰 밖 하드코딩 색(공통 원인 찾기 힌트) |

## 2. 공통 원인 후보 — 같은 색 쌍이 2개 화면 이상에 반복 (9)

같은 Figma 색 → 같은 프로토타입 색이 여러 화면에서 나오면 공통 컴포넌트·토큰 한 곳이 원인일 가능성이 큽니다.

| # | 구분 | Figma | 프로토타입 | 프로토타입 토큰 | 화면 수 | 행 수 | 요소 | 대표 문구 |
|---|---|---|---|---|---|---|---|---|
| 1 | 글자색 | `#212121` | `#666666` | `--text-secondary` | 7 | 17 | 문구 9 · 컨트롤 5 · 입력 3 | `Search` · `Search for an exchange` · `Trading conditions tailored to` · `Create a Web3 wallet` |
| 2 | 테두리 있음/없음 | `없음` | `#e0e0e0` | `--divider` · `--action-disabled-bg` | 4 | 12 | 컨트롤 7 · 버튼 5 | `Browse by tag` · `Confirm` · `Close` · `Exchange Cashback` |
| 3 | 글자색 | `#0031c6` | `#666666` | `--text-secondary` | 3 | 8 | 버튼 7 · 문구 1 | `Using multiple platforms? Link` · `English` |
| 4 | 글자색 | `#000000` | `#1f1f20` | (토큰 밖) | 2 | 9 | 버튼 9 | `Cancel` · `Remove Wallet` |
| 5 | 글자색 | `#9e9e9e` | `#666666` | `--text-secondary` | 2 | 8 | 입력 8 | `Search for an exchange` · `Search exchanges` |
| 6 | 글자색 | `#000000` | `#212121` | `--text-primary` | 2 | 4 | 버튼 2 · 문구 2 | `50% Total Savings` · `60% Total Savings` · `70% Total Savings` · `65% Total Savings` |
| 7 | 테두리 있음/없음 | `없음` | `#c4c4c4` | `--input-border` | 2 | 2 | 버튼 1 · 컨트롤 1 | `All Exchanges` · `All Types` |
| 8 | 글자색 | `#666666` | `#212121` | `--text-primary` | 2 | 2 | 입력 1 · 컨트롤 1 | `bit` · `Beginner’s Guide` |
| 9 | 글자색 | `#636465` | `#212121` | `--text-primary` | 2 | 2 | 입력 1 · 컨트롤 1 | `7V9QmYpN Xszw7qpX2YkA6H3` · `HOW IT WORKS` · `WHY FX` |

### 2-1. 확인한 공통 원인과 처리 (`tools/figma-color-notes.md` — 사람이 적는 메모, 대조를 다시 돌려도 남음)

기준: 실제 웹에 있는 기존 화면은 웹(수집본 `_프로토타입_실사이트/pages`) 색, 웹에 없으면 Figma. 웹과 프로토타입 비교는 같은 측정 JS로 수집본 페이지를 재서 확인했다.

| # | 원인 위치 | 처리 |
|---|---|---|
| C1 | 공통 배지 `.badge.dex`(검은 배지) — 랜딩 수익 피드 `src/20-landing.js` `dexBadge` | Figma 피드에 DEX 칩이 없어 삭제. `.badge.dex` 사용처 0 |
| C2 | DEX 상세 헤더 칩 `src/80-dex.js` `chip('DEX',0)` | Figma 하늘색 `#b3e5fc` · 글자 `#01579b` |
| C3 | 외곽선 기본 버튼 `src/00-core.css` `.btn.outlined.primary` | 테두리 `var(--blue)` 불투명 — 실서비스 `variant-outlined.style-primary`(`1px solid #0031c6`)와 Figma 모두 같음 |
| C4 | 입력 칸 오류 `src/00-core.css` `.tf.err` | 라벨 `--error`(#d32f2f) · 도움말 `#f44336`(Figma PC 연동 주소 5상태 · 실서비스 토큰 text-error-main) · 테두리 `rgba(211,47,47,.5)`. 계정 입력(`150-cex.js`)도 오류 클래스 + 같은 색 |
| C5 | 파랑 두 가지(`#2453f0` · `#0031c6`) | 웹에 있는 화면은 웹 색: **Brokers 강조 글자·단계·값 = `#2453f0`(수집본 측정)이라 프로토타입을 `#2453f0`으로**, Brokers 버튼 채움은 웹 `#0031c6` 유지. 웹에 없는 화면(DEX 개요 · DEX 상세 · 퀴즈 목록 칩)은 결정대로 `#0031c6` — 아래 「Figma 수정 필요」 |
| C6 | 허브 CEX/DEX 탭 선택 | `dexBelowMin` → Figma `Hub H4-DEX`(PC 29327:390594 · 모바일 29585:135008, DEX 탭)로 연결(정밀 문구·색 캐시 받음) — 탭 칩 예외 없음. `dexError`는 허브 담당의 기존 결정(DEX 탭 잔액 로드 실패, H7 시안은 CEX 탭뿐 — 가장 가까운 프레임)대로 두고 탭 칩 색만 예외 EX-COL-H7 |
| C7 | 공통 배지 `.badge.green` · `.badge.orange` 글자 | Figma·실서비스 MUI 알림 토큰 `#1e4620` · `#663c00`(맥스보드 Confirmed · Pending) |
| C8 | 계정 입력 안내 문구(placeholder) | 브라우저 기본 회색(#757575) → 웹 본문색(`--text-primary`, 웹 #212122) |

#### Figma 수정 필요 (Figma 담당에게 넘김)

| 노드 | 화면 | 요소 | Figma → 맞는 색 |
|---|---|---|---|
| 29361:137628 · 29361:138251 · 29361:136089 · 28960:125542 · 29363:135072 · 29363:136978 | DEX 개요(PC normal·list·lighter·overflow / 모바일 normal·lighter·list) | `Sign Up Now` 버튼 채움 | `#2453f0` → `#0031C6` |
| 28960:127454 · 29360:144056 · 28960:127422 · 29357:147710 · 29360:145006 · 29357:148976 · 29360:145980 · 29357:143619 · 29386:137364 · 29357:144968 · 29360:142096 · 29367:138679 · 29367:137704 · 29369:136809 | DEX 상세(D1~D6 · 단계 · FAQ · 리뷰 · 가입 복귀) | `Join Now` | `#2453f0` → `#0031C6` |
| 28960:130554 · 29058:108346 | 퀴즈 목록(PC · 모바일) | `Get up to 2 USDT` 칩 글자 | `#2453f0` → `#0031C6` |
| 8135:170663 | 계산기 모바일 랜딩 | `Start Cashback Preview` | `#2453f0` → `#0031C6`(실서비스 payback 측정 #0031c6) |
| (없음 — 새로 그림) | 허브 모바일 | `Hub H4-DEX` 모바일 프레임 | PC 29327:390594와 같은 DEX 탭 구성으로 모바일 추가 |
| 29515:142500 · 28960:126920 | 허브 H7 | 탭 선택 | `dexError`(DEX 탭) 시안이 없음 — DEX 탭 H7 필요 여부 Figma 담당 판단 |

Brokers 노드(28537:*)의 `#2453f0`은 실서비스와 같아 Figma 수정 대상이 아니다.

#### 남은 색 다름의 원인 분류(2026-11-30 수정 후)

| 분류 | 예 | 다음 조치 |
|---|---|---|
| 상태·시안 차이(색이 아니라 상태 연결) | 리그 normal의 Summary/Team League 탭 반대 · 리그 지갑 선택 대화상자 `Confirm` 활성/비활성 · 리그 locked 선택 지갑 테두리 · DEX 단계 진행 중 단계 회색 | 상태 연결 확인(Figma 프레임 또는 프로토타입 상태) |
| 구성 차이(다른 컴포넌트) | 맥스보드 complete 포디움 어두운 띠 `Updated once a day` · 리그 모바일 요약 `GLOBAL LEAGUE` 검은 띠 · 홈 s3 `Browse partners`(Figma 칩 / 프로토타입 목록 행) · DEX 상세 AI 리뷰 요약 상자 | 화면 담당 판단 |
| Figma 안에서 색이 다름 | 연동 주소 오류 도움말(PC `#f44336` / 모바일 `#d32f2f`) · Brokers·이벤트 등 PC/모바일 다른 회색 · 맥스보드 Next Bingo(PC `#052995` / 모바일 `#354a64`) | Figma 담당 통일 |
| Figma가 입력 안내 문구를 본문색으로 그림 | `Search` · `Search for an exchange` 안내 문구(Figma `#212121`/`#9e9e9e` 섞임, 프로토타입 `#666`) | 웹 검색 칸 기준 확인 후 일괄 |
| 웹 기준이라 Figma와 다름(유지) | 계산기(EX-01) · Brokers `#2453f0` · 쿠폰 안내문 `#666`(웹) | 필요하면 Figma 수정 |
| 외부 위젯 흉내 | 캡차 `Powered by GEETEST` · `Slide to complete the puzzle` | 대상 밖 |
| 같은 문구가 여러 곳·짝 모호 | `Start Earning Cashback with …`(배너·하단 두 곳) | 도구 한계 — 색 대조 키에 위치를 더하려면 좌표 캐시 필요 |
| 다른 담당 진행 중 | 약관 모달 `Close` 채움 `#2453f0`(`00-core.css .tm-terms .tok`, 약관 모달 작업) | 약관 담당 |

## 3. 색 다름 목록 (253) — 칩·배지 → 버튼 → 탭·입력 → 컨트롤 → 문구 순, 같은 순위는 ΔE 큰 순


### 배지

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `maxboard.main:complete` | 모바일 | [29064:10687](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10687) | `Pending` | 배경색 | `#ffe0b2` | `#fff4e5` | 10.8 | `--warning-bg` |

### 칩

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `hub.main:dexError` | PC | [28960:126920](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-126920) | `Centralised exchanges` | 배경색 | `#ffffff` | `#e4e6e8` | 5.4 |  |

### 칩·배지

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `home.main:s3` | PC | [28960:127759](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127759) | `Browse partners` | 배경색 | `#5d6067` | `#ffffff` | 45.9 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `brokers.detail:rsFinance` | PC | [28537:493558](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493558) | `REGULATED` | 배경색 | `#1b5e20` | `#2e7d32` | 10.5 | `--success` |
| `brokers.detail:rsFinance` | 모바일 | [28537:494735](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494735) | `REGULATED` | 배경색 | `#1b5e20` | `#2e7d32` | 10.5 | `--success` |
| `brokers.detail:infinox` | PC | [28537:493813](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493813) | `REGULATED` | 배경색 | `#1b5e20` | `#2e7d32` | 10.5 | `--success` |
| `brokers.detail:infinox` | 모바일 | [28537:495010](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495010) | `REGULATED` | 배경색 | `#1b5e20` | `#2e7d32` | 10.5 | `--success` |
| `home.main:s3` | PC | [28960:127759](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127759) | `Browse partners` | 글자색 | `#ffffff` | `#666666` | 43.1 뚜렷 | `--text-secondary` |
| `benefits.list:normal` | PC | [10954:228708](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=10954-228708) | `Ongoing` | 글자색 | `#0031c6` | `#5c5c5d` | 30.0 뚜렷 |  |

### 버튼

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `DEX` | 배경색 | `#ffffff` | `#001963` | 83.8 뚜렷 |  |
| `home.main:linkFail` | PC | [29447:143890](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-143890) | `UID Link` | 배경색 | `#0031c6` | `#ffffff` | 64.8 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `home.main:linkFailWallet` | PC | [29447:144198](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-144198) | `Wallet Link` | 배경색 | `#0031c6` | `#ffffff` | 64.8 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `guest.modal:none` | 모바일 | [29035:98933](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98933) | `Log in` | 테두리 있음/없음 | `없음` | `#fefeff` | 64.3 뚜렷 |  |
| `guest.modal:error` | 모바일 | [29035:99147](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-99147) | `Try again` | 테두리 있음/없음 | `없음` | `#fefeff` | 64.3 뚜렷 |  |
| `guest.modal:none` | PC | [29035:98877](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98877) | `Log in` | 테두리 있음/없음 | `없음` | `#fcfdfe` | 62.8 뚜렷 |  |
| `guest.modal:error` | PC | [29035:99091](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-99091) | `Try again` | 테두리 있음/없음 | `없음` | `#fcfdfe` | 62.8 뚜렷 |  |
| `guest.modal:limit` | PC | [29035:99200](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-99200) | `Back to search` | 테두리 있음/없음 | `없음` | `#fcfdfe` | 62.8 뚜렷 |  |
| `home.main:linkFail` | PC | [29447:143890](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-143890) | `Remove UID` | 배경색 | `#f2f2f5` | `#0031c6` | 62.2 뚜렷 | `--blue` |
| `home.main:linkFailWallet` | PC | [29447:144198](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-144198) | `Remove Wallet` | 배경색 | `#f2f2f5` | `#0031c6` | 62.2 뚜렷 | `--blue` |
| `benefits.detail:monthly-prizewallet` | PC | [29547:143058](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29547-143058) | `Close` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `league.main:createPick` | PC | [29183:118054](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118054) | `Confirm` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `league.main:createPick` | 모바일 | [29183:118079](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118079) | `Confirm` | 배경색 | `#e0e0e0` | `#0031c6` | 60.2 뚜렷 | `--blue` |
| `league.main:joinPick` | PC | [29183:118116](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118116) | `Confirm` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `league.main:joinPick` | 모바일 | [29183:118141](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118141) | `Confirm` | 배경색 | `#e0e0e0` | `#0031c6` | 60.2 뚜렷 | `--blue` |
| `league.main:indPick` | PC | [29183:118178](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118178) | `Confirm` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `league.main:indPick` | 모바일 | [29183:118203](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118203) | `Confirm` | 배경색 | `#e0e0e0` | `#0031c6` | 60.2 뚜렷 | `--blue` |
| `league.main:locked` | PC | [29185:119073](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29185-119073) | `Close` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `guest.modal:picker` | 모바일 | [29035:98094](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98094) | `All` | 테두리 있음/없음 | `없음` | `#fefeff` | 59.0 뚜렷 |  |
| `guest.modal:pickerCex` | 모바일 | [29179:116351](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116351) | `CEX` | 테두리 있음/없음 | `없음` | `#fefeff` | 59.0 뚜렷 |  |
| `guest.modal:pickerDex` | 모바일 | [29179:116630](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116630) | `DEX` | 테두리 있음/없음 | `없음` | `#fefeff` | 59.0 뚜렷 |  |
| `benefits.detail:monthly-prize` | PC | [29547:142934](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29547-142934) | `Close` | 테두리 있음/없음 | `없음` | `#dadcde` | 56.9 뚜렷 |  |
| `guest.search:search` | 모바일 | [29035:97732](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-97732) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:emptydex` | 모바일 | [29037:102272](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29037-102272) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:emptycex` | 모바일 | [29037:102403](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29037-102403) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:dex` | 모바일 | [29035:98218](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98218) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:cex` | 모바일 | [29035:98341](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98341) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:bad` | 모바일 | [29035:98465](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98465) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.search:loading` | 모바일 | [29035:98580](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98580) | `Get the App` | 테두리 있음/없음 | `#79797b` | `없음` | 35.7 뚜렷 |  |
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `DEX` | 배경색 | `#ffffff` | `#808080` | 33.2 뚜렷 |  |
| `own.inuse:cooldown` | PC | [28960:127650](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127650) | `Close` | 테두리 있음/없음 | `없음` | `#8e8e8f` | 28.5 뚜렷 |  |
| `own.inuse:cooldown` | 모바일 | [28982:126298](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28982-126298) | `Close` | 테두리 있음/없음 | `없음` | `#8e8e8f` | 28.5 뚜렷 |  |
| `events.list:filterMo` | 모바일 | [29069:6544](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29069-6544) | `All Exchanges` | 테두리 있음/없음 | `없음` | `#c4c4c4` | 13.1 | `--input-border` |
| `guest.modal:picker` | 모바일 | [29035:98094](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98094) | `DEX` | 배경색 | `#ffffff` | `#cfe0fb` | 13.1 |  |
| `brokers.detail:infinox` | PC | [28537:493813](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493813) | `Get Started` | 테두리색 | `#0031c6` | `#2453f0` | 11.0 |  |
| `brokers.detail:infinox` | 모바일 | [28537:495010](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495010) | `Get Started` | 테두리색 | `#0031c6` | `#2453f0` | 11.0 |  |
| `brokers.learn:normal` | 모바일 | [28537:495560](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495560) | `Compare Brokers` | 배경색 | `#2453f0` | `#0031c6` | 11.0 | `--blue` |
| `calc.p2:dexChip` | PC | [29064:934](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-934) | `30% Cashback` | 배경색 | `#e9f0ff` | `#f8fafc` | 6.1 | `--bg-accent` |
| `calc.p2:dexChip` | 모바일 | [29064:1384](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-1384) | `30% Cashback` | 배경색 | `#e9f0ff` | `#f8fafc` | 6.1 | `--bg-accent` |
| `home.main:linkFail` | PC | [29447:143890](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-143890) | `Remove UID` | 글자색 | `#1f1f20` | `#ffffff` | 82.4 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `home.main:linkFailWallet` | PC | [29447:144198](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-144198) | `Remove Wallet` | 글자색 | `#1f1f20` | `#ffffff` | 82.4 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `home.main:linkFail` | PC | [29447:143890](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-143890) | `UID Link` | 글자색 | `#ffffff` | `#666666` | 43.1 뚜렷 | `--text-secondary` |
| `home.main:linkFailWallet` | PC | [29447:144198](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-144198) | `Wallet Link` | 글자색 | `#ffffff` | `#666666` | 43.1 뚜렷 | `--text-secondary` |
| `home.main:auto` 외 1 | PC | [28960:127837](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127837) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `home.main:hw1` | PC | [28960:126108](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-126108) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `home.main:statuses` | PC | [29447:141189](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29447-141189) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `home.main:first` | PC | [28960:127795](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127795) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `home.main:newRow` | PC | [28960:127867](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127867) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `own.home:review` | PC | [29453:143874](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29453-143874) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `own.home:unlinked` | PC | [28960:127727](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127727) | `Using multiple platforms? Link more acco` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `DEX` | 글자색 | `#616161` | `#000a28` | 30.5 뚜렷 |  |
| `league.main:createPick` | 모바일 | [29183:118079](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118079) | `Confirm` | 글자색 | `#8b8b8b` | `#ffffff` | 29.5 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `league.main:joinPick` | 모바일 | [29183:118141](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118141) | `Confirm` | 글자색 | `#8b8b8b` | `#ffffff` | 29.5 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `league.main:indPick` | 모바일 | [29183:118203](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118203) | `Confirm` | 글자색 | `#8b8b8b` | `#ffffff` | 29.5 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `DEX` | 글자색 | `#616161` | `#333333` | 15.6 뚜렷 |  |
| `brokers.detail:infinox` | PC | [28537:493813](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493813) | `Get Started` | 글자색 | `#0031c6` | `#2453f0` | 11.0 |  |
| `brokers.detail:infinox` | 모바일 | [28537:495010](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495010) | `Get Started` | 글자색 | `#0031c6` | `#2453f0` | 11.0 |  |
| `link.select:dexlist` 외 3 | 모바일 | [28969:126953](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-126953) | `50% Total Savings` · `60% Total Savings` · `70% Total Savings` 외 3 | 글자색 | `#000000` | `#212121` | 7.7 | `--text-primary` |
| `link.select:cex` | 모바일 | [28986:126528](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28986-126528) | `50% Total Savings` · `60% Total Savings` · `70% Total Savings` 외 3 | 글자색 | `#000000` | `#212121` | 7.7 | `--text-primary` |
| `league.main:createPick` | PC | [29183:118054](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118054) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:createPick` | 모바일 | [29183:118079](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118079) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:joinPick` | PC | [29183:118116](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118116) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:joinPick` | 모바일 | [29183:118141](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118141) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:indPick` | PC | [29183:118178](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118178) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:indPick` | 모바일 | [29183:118203](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118203) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `league.main:notLinked` | 모바일 | [29183:118258](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118258) | `Cancel` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `own.home:reclaim` | 모바일 | [28982:126318](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28982-126318) | `Remove Wallet` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `own.home:reclaimRejected` | 모바일 | [28982:126338](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28982-126338) | `Remove Wallet` | 글자색 | `#000000` | `#1f1f20` | 7.2 |  |
| `guest.modal:picker` | 모바일 | [29035:98094](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98094) | `DEX` | 글자색 | `#616161` | `#535a64` | 6.4 |  |

### 입력

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `link.select:dexlist` 외 3 | PC | [28960:127381](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127381) | `Search for an exchange` | 테두리색 | `#c4c4c4` | `#0031c6` | 55.5 뚜렷 | `--blue` |
| `link.select:cex` | PC | [29192:119719](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29192-119719) | `Search for an exchange` | 테두리색 | `#c4c4c4` | `#0031c6` | 55.5 뚜렷 | `--blue` |
| `link.select:dex` | PC | [29192:119723](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29192-119723) | `Search for an exchange` | 테두리색 | `#c4c4c4` | `#0031c6` | 55.5 뚜렷 | `--blue` |
| `link.select:dexlist` 외 3 | PC | [28960:127381](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127381) | `Search for an exchange` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `link.select:cex` | PC | [29192:119719](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29192-119719) | `Search for an exchange` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `link.select:dex` | PC | [29192:119723](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29192-119723) | `Search for an exchange` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `link.select:dexbit` | 모바일 | [29051:104597](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29051-104597) | `bit` | 글자색 | `#666666` | `#212121` | 23.0 뚜렷 | `--text-primary` |
| `auth.signup:normal` | PC | [10548:103656](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=10548-103656) | `Email` | 글자색 | `#636465` | `#202121` | 22.3 뚜렷 |  |
| `auth.signup:guest` | PC | [29037:110754](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29037-110754) | `Email` | 글자색 | `#636465` | `#202121` | 22.3 뚜렷 |  |
| `link.addr:ws` | 모바일 | [28969:127006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-127006) | `7V9QmYpN Xszw7qpX2YkA6H3` | 글자색 | `#636465` | `#212121` | 22.2 뚜렷 | `--text-primary` |
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `Search for an exchange` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `guest.modal:picker` | 모바일 | [29035:98094](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98094) | `Search for an exchange` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `guest.modal:pickerCex` | 모바일 | [29179:116351](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116351) | `Search for an exchange` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `guest.modal:pickerDex` | PC | [29179:116130](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116130) | `Search for an exchange` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `guest.modal:pickerDex` | 모바일 | [29179:116630](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116630) | `Search for an exchange` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `link.select:dexlist` 외 3 | 모바일 | [28969:126953](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-126953) | `Search exchanges` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `link.select:cex` | 모바일 | [28986:126528](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28986-126528) | `Search exchanges` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `link.select:dex` | 모바일 | [28986:126557](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28986-126557) | `Search exchanges` | 글자색 | `#9e9e9e` | `#666666` | 21.0 뚜렷 | `--text-secondary` |

### 컨트롤

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `league.main:summary` | 모바일 | [29184:118995](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118995) | `GLOBAL LEAGUE` | 배경색 | `#000000` | `#f8fafc` | 97.9 뚜렷 | `--bg-accent` |
| `partner.hub:normal` | PC | [28960:127182](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127182) | `Registered` | 배경색 | `#ffffff` | `#0031c6` | 64.8 뚜렷 | `--blue` |
| `partner.hub:normal` | 모바일 | [29065:3660](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29065-3660) | `Registered` | 배경색 | `#ffffff` | `#0031c6` | 64.8 뚜렷 | `--blue` |
| `league.main:locked` | PC | [29185:119073](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29185-119073) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` | 테두리색 | `#0031c6` | `#e0e0e0` | 60.2 뚜렷 | `--divider` · `--action-disabled-bg` |
| `partner.hub:normal` | PC | [28960:127182](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127182) | `Account-Linked` | 배경색 | `#ffffff` | `#2456e8` | 52.7 뚜렷 |  |
| `partner.hub:normal` | 모바일 | [29065:3660](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29065-3660) | `Account-Linked` | 배경색 | `#ffffff` | `#2456e8` | 52.7 뚜렷 |  |
| `partner.hub:normal` | PC | [28960:127182](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127182) | `Cashback Recipients` | 배경색 | `#ffffff` | `#1565c0` | 49.8 뚜렷 |  |
| `partner.hub:normal` | 모바일 | [29065:3660](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29065-3660) | `Cashback Recipients` | 배경색 | `#ffffff` | `#1565c0` | 49.8 뚜렷 |  |
| `ranking.main:wallet` | 모바일 | [29415:138026](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29415-138026) | `Cashback under 0.01 USDT isn’t included ` | 배경색 | `#f8fafc` | `#707071` | 38.2 뚜렷 |  |
| `link.addr:ws` | 모바일 | [28969:127006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-127006) | `Remove spaces within the wallet address.` | 테두리 있음/없음 | `#e69596` | `없음` | 29.7 뚜렷 |  |
| `link.addr:valid` | 모바일 | [28969:126996](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-126996) | `Paste the wallet address you use on this` | 테두리 있음/없음 | `#aed4fd` | `없음` | 17.3 뚜렷 |  |
| `maxboard.main:complete` | 모바일 | [29064:10687](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10687) | `Next Bingo` · `Full Board` · `0 cell` | 배경색 | `#354a64` | `#1f45d6` | 13.4 |  |
| `summary.main:types` | 모바일 | [29065:6366](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29065-6366) | `All Types` | 테두리 있음/없음 | `없음` | `#c4c4c4` | 13.1 | `--input-border` |
| `maxboard.main:complete` | PC | [29064:10322](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10322) | `Next Bingo` · `Full Board` · `0 cell` | 배경색 | `#052995` | `#1f45d6` | 11.4 |  |
| `brokers.main:normal` | 모바일 | [28537:494216](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494216) | `Learn Basics` | 테두리 있음/없음 | `#dadcde` | `없음` | 7.6 |  |
| `maxboard.main:tally` | PC | [29064:12448](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-12448) | `Calculating` · `The participation period has ended. Resu` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `dex.detail:normal` 외 1 | 모바일 | [29360:144056](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-144056) | `Browse by tag` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `dex.detail:aster` | 모바일 | [29360:145006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145006) | `Browse by tag` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `dex.detail:apex` | 모바일 | [29360:145980](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145980) | `Browse by tag` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `Browse by tag` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `summary.main:account` | PC | [29265:120180](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29265-120180) | `Bitget UID 528633991` · `Lighter Wallet 0x7a3f…51e9` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `summary.main:types` | PC | [29265:120387](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29265-120387) | `Exchange Cashback` · `Claim Amount` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `summary.main:types` | 모바일 | [29065:6366](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29065-6366) | `Exchange Cashback` · `Claim Amount` | 테두리 있음/없음 | `없음` | `#e0e0e0` | 6.5 | `--divider` · `--action-disabled-bg` |
| `league.main:summary` | 모바일 | [29184:118995](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118995) | `GLOBAL LEAGUE` | 글자색 | `#ffffff` | `#202121` | 81.1 뚜렷 |  |
| `benefits.detail:invite-guest` | PC | [29547:139920](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29547-139920) | `TetherMax Referral Code` | 글자색 | `#202021` | `#666666` | 23.3 뚜렷 | `--text-secondary` |
| `benefits.detail:invite-guest` | 모바일 | [29547:141073](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29547-141073) | `TetherMax Referral Code` | 글자색 | `#202021` | `#666666` | 23.3 뚜렷 | `--text-secondary` |
| `benefits.detail:invite-nocode` | 모바일 | [29547:141496](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29547-141496) | `TetherMax Referral Code` | 글자색 | `#202021` | `#666666` | 23.3 뚜렷 | `--text-secondary` |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `Create a Web3 wallet` | 글자색 | `#202020` | `#666666` | 23.3 뚜렷 | `--text-secondary` |
| `league.main:normal` 외 1 | PC | [29183:117206](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117206) | `Search` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `league.main:normal` 외 1 | 모바일 | [29183:117421](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117421) | `Search` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `league.main:individual` | PC | [29183:117629](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117629) | `Search` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `league.main:individual` | 모바일 | [29183:117845](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117845) | `Search` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `quiz.basics:normal` | 모바일 | [29381:137153](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29381-137153) | `Beginner’s Guide` | 글자색 | `#666666` | `#212121` | 23.0 뚜렷 | `--text-primary` |
| `summary.main:account` | PC | [29265:120180](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29265-120180) | `Bitget UID 528633991` · `Lighter Wallet 0x7a3f…51e9` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `brokers.main:normal` | 모바일 | [28537:494216](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494216) | `HOW IT WORKS` · `WHY FX` | 글자색 | `#636465` | `#212121` | 22.2 뚜렷 | `--text-primary` |
| `hub.main:cards` | PC | [22807:98684](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=22807-98684) | `Centralised Exchanges` | 글자색 | `#202021` | `#626262` | 21.9 뚜렷 |  |
| `maxboard.main:tally` | PC | [29064:12448](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-12448) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `maxboard.main:tally` | 모바일 | [29064:12826](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-12826) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `maxboard.main:result` | PC | [29064:13201](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-13201) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `maxboard.main:result` | 모바일 | [29064:13579](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-13579) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `maxboard.main:payout` | PC | [29064:13958](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-13958) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `maxboard.main:payout` | 모바일 | [29064:14356](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-14356) | `You did not complete the Full Board, so ` | 글자색 | `#545b66` | `#1b1d21` | 20.4 뚜렷 |  |
| `link.captcha:normal` | 모바일 | [28969:127016](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-127016) | `Slide to complete the puzzle` | 글자색 | `#88949d` | `#616264` | 19.7 뚜렷 |  |
| `ranking.main:wallet` | 모바일 | [29415:138026](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29415-138026) | `Cashback under 0.01 USDT isn’t included ` | 글자색 | `#636465` | `#2d2d2d` | 18.5 뚜렷 |  |
| `brokers.main:normal` | PC | [28537:492801](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-492801) | `PARTNERSHIP` | 글자색 | `#ffffff` | `#ccced8` | 11.7 |  |
| `brokers.main:normal` | 모바일 | [28537:494216](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494216) | `PARTNERSHIP` | 글자색 | `#ffffff` | `#ccced8` | 11.7 |  |
| `link.addr:ws` | 모바일 | [28969:127006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-127006) | `Remove spaces within the wallet address.` | 글자색 | `#d32f2f` | `#f44336` | 8.8 |  |
| `league.main:createPick` | PC | [29183:118054](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118054) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:joinPick` | PC | [29183:118116](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118116) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:indPick` | PC | [29183:118178](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118178) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:locked` | PC | [29185:119073](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29185-119073) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |

### 문구

| 화면:상태 | 뷰 | Figma 노드 | 요소 문구 | 구분 | Figma | 프로토타입 | ΔE | 프로토타입 토큰 |
|---|---|---|---|---|---|---|---|---|
| `maxboard.main:complete` | PC | [29064:10322](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10322) | `Updated once a day` | 배경색 | `#121721` | `#e9f0ff` | 86.6 뚜렷 |  |
| `maxboard.main:complete` | 모바일 | [29064:10687](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10687) | `Updated once a day` | 배경색 | `#121721` | `#e9f0ff` | 86.6 뚜렷 |  |
| `dex.detail:normal` 외 1 | PC | [28960:127454](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127454) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:normal` 외 1 | 모바일 | [29360:144056](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-144056) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:signupReturn` | PC | [28960:127422](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127422) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:aster` | PC | [29357:147710](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-147710) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:aster` | 모바일 | [29360:145006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145006) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:apex` | PC | [29357:148976](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-148976) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:apex` | 모바일 | [29360:145980](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145980) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:lighter` | PC | [29357:143619](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-143619) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:step2` | PC | [29386:137364](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29386-137364) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:step3` | PC | [29357:144968](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-144968) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `dex.detail:faq2` | PC | [29367:138679](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29367-138679) | `AI review summary` · `Cashback reaches my TetherMax balance ev` · `(11 reviews)` 외 5 | 배경색 | `#0031c6` | `#f5f7fd` | 61.5 뚜렷 |  |
| `quiz.basics:normal` | 모바일 | [29381:137153](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29381-137153) | `KEY TAKEAWAYS` | 배경색 | `#e5f2ff` | `#ffffff` | 7.5 | `--blue-contrast` · `--bg` · `--paper` |
| `own.home:review` | PC | [29453:143874](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29453-143874) | `Ownership verification in progress · 06:` | 배경색 | `#e5f6fd` | `#ffffff` | 7.4 | `--blue-contrast` · `--bg` · `--paper` |
| `maxboard.main:tally` | 모바일 | [29064:12826](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-12826) | `Calculating` · `The participation period has ended. Resu` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `maxboard.main:noEligible` | PC | [29064:8176](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-8176) | `You have no eligible EdgeX account` · `Only EdgeX accounts registered with Teth` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `maxboard.main:noEligible` | 모바일 | [29064:8531](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-8531) | `You have no eligible EdgeX account` · `Only EdgeX accounts registered with Teth` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `maxboard.main:preopenNo` | PC | [29064:7679](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-7679) | `You have no eligible EdgeX account` · `Only EdgeX accounts registered with Teth` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `maxboard.main:preopenNo` | 모바일 | [29064:7925](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-7925) | `You have no eligible EdgeX account` · `Only EdgeX accounts registered with Teth` | 배경색 | `#593e17` | `#5f3516` | 7.0 |  |
| `dex.detail:normal` 외 1 | PC | [28960:127454](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127454) | `Start Earning Cashback with EdgeX` | 글자색 | `#000000` | `#ffffff` | 100.0 뚜렷 | `--blue-contrast` · `--bg` · `--paper` |
| `dex.detail:aster` | 모바일 | [29360:145006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145006) | `Start Earning Cashback with Aster` | 글자색 | `#ffffff` | `#000000` | 100.0 뚜렷 |  |
| `dex.detail:apex` | 모바일 | [29360:145980](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145980) | `Start Earning Cashback with ApeX` | 글자색 | `#ffffff` | `#000000` | 100.0 뚜렷 |  |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `Start Earning Cashback with Lighter` | 글자색 | `#ffffff` | `#000000` | 100.0 뚜렷 |  |
| `dex.detail:reviewsEmpty` | 모바일 | [29369:136809](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29369-136809) | `Start Earning Cashback with Lighter` | 글자색 | `#ffffff` | `#000000` | 100.0 뚜렷 |  |
| `maxboard.main:complete` | PC | [29064:10322](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10322) | `Updated once a day` | 글자색 | `#ffffff` | `#5d6066` | 45.9 뚜렷 |  |
| `maxboard.main:complete` | 모바일 | [29064:10687](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-10687) | `Updated once a day` | 글자색 | `#ffffff` | `#5d6066` | 45.9 뚜렷 |  |
| `quiz.basics:normal` | 모바일 | [29381:137153](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29381-137153) | `KEY TAKEAWAYS` | 글자색 | `#0031c6` | `#9e9e9e` | 45.6 뚜렷 | `--text-disabled` · `--action-disabled` |
| `quiz.basics:normal` | 모바일 | [29381:137153](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29381-137153) | `Where does the money come from? ` · `What that looks like in real numbers  ` · `TetherMax Points (TP)  ` 외 4 | 글자색 | `#212121` | `#9e9e9e` | 45.4 뚜렷 | `--text-disabled` · `--action-disabled` |
| `brokers.learn:normal` | PC | [28537:493293](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493293) | `What are FX and CFDs?` | 글자색 | `#2453f0` | `#202121` | 36.3 뚜렷 |  |
| `hub.main:dexBelowMin` | PC | [29327:390594](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29327-390594) | `You can claim cashback if you receive an` | 글자색 | `#212121` | `#0031c6` | 32.3 뚜렷 | `--blue` |
| `cmn.lang:sheet` | 모바일 | [12085:400397](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=12085-400397) | `English` | 글자색 | `#0031c6` | `#666666` | 31.9 뚜렷 | `--text-secondary` |
| `dex.detail:normal` 외 1 | PC | [28960:127454](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127454) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:normal` 외 1 | 모바일 | [29360:144056](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-144056) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:signupReturn` | PC | [28960:127422](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127422) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:aster` | PC | [29357:147710](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-147710) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:aster` | 모바일 | [29360:145006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145006) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:apex` | PC | [29357:148976](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-148976) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:apex` | 모바일 | [29360:145980](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145980) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:lighter` | PC | [29357:143619](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-143619) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:step2` | PC | [29386:137364](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29386-137364) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:step3` | PC | [29357:144968](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-144968) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `dex.detail:faq2` | PC | [29367:138679](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29367-138679) | `(11 reviews)` · `(7 reviews)` · `(4 reviews)` 외 1 | 글자색 | `#00144f` | `#626365` | 31.2 뚜렷 |  |
| `email.pay:done` | PC | [29061:1451](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29061-1451) | `Please note that this email is for outgo` | 글자색 | `#000000` | `#666666` | 30.4 뚜렷 | `--text-secondary` |
| `brokers.detail:rsFinance` | PC | [28537:493558](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493558) | `21 USD* / standard lot` | 글자색 | `#2453f0` | `#666666` | 30.1 뚜렷 | `--text-secondary` |
| `brokers.detail:rsFinance` | 모바일 | [28537:494735](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494735) | `21 USD* / standard lot` | 글자색 | `#2453f0` | `#666666` | 30.1 뚜렷 | `--text-secondary` |
| `brokers.detail:infinox` | PC | [28537:493813](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493813) | `84%OFF* / standard lot` | 글자색 | `#2453f0` | `#666666` | 30.1 뚜렷 | `--text-secondary` |
| `league.main:normal` 외 1 | PC | [29183:117206](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117206) | `Summary` | 글자색 | `#0031c6` | `#636465` | 27.7 뚜렷 |  |
| `league.main:normal` 외 1 | PC | [29183:117206](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117206) | `Team League` | 글자색 | `#636465` | `#0031c6` | 27.7 뚜렷 | `--blue` |
| `brokers.compare:normal` | 모바일 | [28537:495361](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495361) | `Once you’ve chosen a broker route, here ` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `brokers.detail:rsFinance` | 모바일 | [28537:494735](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494735) | `Trading conditions tailored to your stra` · `Simple 4-step process to start receiving` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `brokers.detail:infinox` | 모바일 | [28537:495010](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495010) | `Trading conditions tailored to your stra` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `dex.detail:step2` | PC | [29386:137364](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29386-137364) | `Create a Web3 wallet` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `dex.detail:step3` | PC | [29357:144968](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-144968) | `Create a Web3 wallet` · `Deposit USDC into your wallet` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `Final Taker` · `Final Maker` · `Deposit USDC into your wallet` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `dex.detail:reviewsEmpty` | 모바일 | [29369:136809](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29369-136809) | `Final Taker` · `Final Maker` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `quiz.basics:normal` | PC | [29328:132677](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29328-132677) | `Cashback Basics: How Rewards work in Tet` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `quiz.basics:normal` | 모바일 | [29381:137153](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29381-137153) | `Cashback Basics: How Rewards work in Tet` | 글자색 | `#212121` | `#666666` | 23.0 뚜렷 | `--text-secondary` |
| `league.main:summary` | PC | [29184:118620](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118620) | `South Korea` | 글자색 | `#646465` | `#212121` | 22.3 뚜렷 | `--text-primary` |
| `coupon.box:normal` | PC | [11982:372438](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=11982-372438) | `Expires 26/06/13, 23:59:59` | 글자색 | `#636465` | `#9e9e9e` | 22.0 뚜렷 | `--text-disabled` · `--action-disabled` |
| `coupon.box:normal` | 모바일 | [11922:364127](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=11922-364127) | `Expires 26/06/13, 23:59:59` | 글자색 | `#636465` | `#9e9e9e` | 22.0 뚜렷 | `--text-disabled` · `--action-disabled` |
| `brokers.main:normal` | 모바일 | [28537:494216](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494216) | `Review the basics of FX and CFDs before ` · `Look at the available broker paths and d` · `If you move forward, complete the broker` | 글자색 | `#636465` | `#222222` | 21.9 뚜렷 |  |
| `guest.modal:picker` | PC | [29035:98030](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98030) | `Select Exchange` | 글자색 | `#212121` | `#616265` | 21.6 뚜렷 |  |
| `guest.modal:pickerDex` | PC | [29179:116130](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29179-116130) | `Select Exchange` | 글자색 | `#212121` | `#616265` | 21.6 뚜렷 |  |
| `about.intro:normal` | PC | [28960:129521](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-129521) | `rating` · `downloads` | 글자색 | `#9a9b9c` | `#636465` | 21.0 뚜렷 |  |
| `own.home:review` | PC | [29453:143874](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29453-143874) | `Ownership verification in progress · 06:` | 글자색 | `#014361` | `#666666` | 21.0 뚜렷 | `--text-secondary` |
| `about.intro:normal` | PC | [28960:129521](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-129521) | `Returned to the customer` | 글자색 | `#2962ff` | `#0031c6` | 16.0 뚜렷 | `--blue` |
| `link.captcha:normal` | PC | [28960:127287](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127287) | `Powered by GEETEST` | 글자색 | `#cacaca` | `#9e9e9e` | 12.1 | `--text-disabled` · `--action-disabled` |
| `link.captcha:normal` | 모바일 | [28969:127016](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28969-127016) | `Powered by GEETEST` | 글자색 | `#cacaca` | `#9e9e9e` | 12.1 | `--text-disabled` · `--action-disabled` |
| `brokers.detail:rsFinance` | PC | [28537:493558](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493558) | `Spreads` · `Leverage` · `Regulatory Status` 외 1 | 글자색 | `#64748b` | `#666666` | 12.0 | `--text-secondary` |
| `brokers.detail:rsFinance` | 모바일 | [28537:494735](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494735) | `Spreads` · `Leverage` · `Regulatory Status` 외 1 | 글자색 | `#64748b` | `#666666` | 12.0 | `--text-secondary` |
| `brokers.detail:infinox` | 모바일 | [28537:495010](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495010) | `Spreads` · `Leverage` · `Regulatory Status` 외 1 | 글자색 | `#64748b` | `#666666` | 12.0 | `--text-secondary` |
| `league.main:summary` | PC | [29184:118620](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118620) | `Banner Image` | 글자색 | `#ffffff` | `#cccccc` | 11.1 |  |
| `league.main:summary` | 모바일 | [29184:118995](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118995) | `Banner Image` | 글자색 | `#ffffff` | `#cccccc` | 11.1 |  |
| `brokers.detail:infinox` | PC | [28537:493813](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-493813) | `STP 10 / ECN 0` · `STP 11 / ECN 2` · `STP 8 / ECN 3` 외 5 | 글자색 | `#0031c6` | `#2453f0` | 11.0 |  |
| `dex.detail:normal` 외 1 | PC | [28960:127454](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127454) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:normal` 외 1 | 모바일 | [29360:144056](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-144056) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:signupReturn` | PC | [28960:127422](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-127422) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:aster` | PC | [29357:147710](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-147710) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:aster` | 모바일 | [29360:145006](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145006) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:apex` | PC | [29357:148976](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-148976) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:apex` | 모바일 | [29360:145980](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-145980) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:lighter` | PC | [29357:143619](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-143619) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:step2` | PC | [29386:137364](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29386-137364) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:step3` | PC | [29357:144968](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29357-144968) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:step3` | 모바일 | [29360:142096](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-142096) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `dex.detail:faq2` | PC | [29367:138679](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29367-138679) | `Cashback reaches my TetherMax balance ev` · `Frequent traders notice the cashback on ` · `Support replies quickly, even at weekend` | 글자색 | `#00061a` | `#202021` | 10.7 |  |
| `league.main:summary` | PC | [29184:118620](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29184-118620) | `Ranking` · `Team` · `Total Score` | 글자색 | `#5f687b` | `#666666` | 9.4 | `--text-secondary` |
| `league.main:normal` 외 1 | PC | [29183:117206](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117206) | `Ranking` · `Team` · `Total Score` | 글자색 | `#5f687b` | `#666666` | 9.4 | `--text-secondary` |
| `league.main:individual` | PC | [29183:117629](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-117629) | `Ranking` · `Traders` · `Total Score` | 글자색 | `#5f687b` | `#666666` | 9.4 | `--text-secondary` |
| `brokers.compare:normal` | 모바일 | [28537:495361](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-495361) | `Active traders seeking fast execution an` · `STP account` · `Fast, automated routing` 외 11 | 글자색 | `#202021` | `#3c3c3d` | 8.9 |  |
| `email.pay:done` | PC | [29061:1451](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29061-1451) | `Your Auto Cashback withdrawal has been s` · `Each eligible account is paid automatica` | 글자색 | `#000000` | `#212121` | 7.7 | `--text-primary` |
| `email.pay:done` | 모바일 | [29064:2718](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-2718) | `Your Auto Cashback withdrawal has been s` · `Each eligible account is paid automatica` | 글자색 | `#000000` | `#212121` | 7.7 | `--text-primary` |
| `about.intro:normal` | PC | [28960:129521](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-129521) | `Referral revenue earned` | 글자색 | `#0039ff` | `#0031c6` | 7.6 | `--blue` |
| `email.pay:done` | PC | [29061:1451](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29061-1451) | `Important Notice` | 글자색 | `#000000` | `#202020` | 7.4 |  |
| `email.pay:done` | 모바일 | [29064:2718](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29064-2718) | `Important Notice` | 글자색 | `#000000` | `#202020` | 7.4 |  |
| `league.main:createPick` | 모바일 | [29183:118079](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118079) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` 외 2 | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:joinPick` | 모바일 | [29183:118141](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118141) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` 외 2 | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:indPick` | 모바일 | [29183:118203](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29183-118203) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` · `Wallet 0x7a3f9C2B41dE8806f5a1b3C9E4d2f07` · `Wallet 0xa410556c2A1C829d890122682B21F62` 외 2 | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `league.main:locked` | 모바일 | [29185:119099](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29185-119099) | `Wallet 0x884BdE72f2E9919E4Cbeef6a83E6Ca9` | 글자색 | `#121721` | `#212121` | 7.4 | `--text-primary` |
| `brokers.main:normal` | PC | [28537:492801](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-492801) | `Compare partner routes, learn the basics` | 글자색 | `#bcbfc3` | `#d9dae1` | 7.0 |  |
| `brokers.main:normal` | 모바일 | [28537:494216](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28537-494216) | `Compare partner routes, learn the basics` | 글자색 | `#bcbfc3` | `#d9dae1` | 7.0 |  |
| `guest.search:bad` | PC | [29035:98401](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98401) | `Enter your wallet address.` | 글자색 | `#b81c1f` | `#d32f2f` | 6.8 | `--error` |
| `guest.search:bad` | 모바일 | [29035:98465](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29035-98465) | `Enter your wallet address.` | 글자색 | `#b81c1f` | `#d32f2f` | 6.8 | `--error` |

## 4. 화면 묶음별 건수

| 묶음 | 색 다름 | 구분 |
|---|---|---|
| 1. 공통 · 셸 (헤더·푸터·공지·약관) | 1 | 글자색 1 |
| 2. 랜딩 · 서비스 소개 | 3 | 글자색 3 |
| 3. 비회원 캐시백 조회 | 30 | 테두리 있음/없음 15 · 글자색 12 · 배경색 3 |
| 4. 홈 · 잔액 · 지갑 상세 | 15 | 글자색 10 · 배경색 5 |
| 5. 거래 계정 연동 | 19 | 글자색 14 · 테두리색 3 · 테두리 있음/없음 2 |
| 6. 소유권 인증 | 8 | 글자색 5 · 테두리 있음/없음 2 · 배경색 1 |
| 7. 캐시백 허브 | 3 | 글자색 2 · 배경색 1 |
| 8. DEX 개요 · 상세 | 50 | 글자색 34 · 배경색 12 · 테두리 있음/없음 4 |
| 9. 계산기 (/payback) | 2 | 배경색 2 |
| 10. 캐시백 요약 · 랭킹 | 7 | 테두리 있음/없음 4 · 글자색 2 · 배경색 1 |
| 11. 친구 초대 · 파트너 허브 | 6 | 배경색 6 |
| 12. 리워드 (맥스보드·리그·쿠폰·혜택·이벤트·TP) | 68 | 글자색 45 · 배경색 15 · 테두리 있음/없음 7 · 테두리색 1 |
| 13. 퀴즈 · Beginner’s Guide | 6 | 글자색 5 · 배경색 1 |
| 14. 사용자 이메일 | 5 | 글자색 5 |
| 15. 기존 테더맥스 (CEX·계정·마이) | 30 | 글자색 22 · 배경색 5 · 테두리색 2 · 테두리 있음/없음 1 |

## 5. Figma 다크 프레임이라 건너뜀 (2)

| 화면:상태 | 뷰 | Figma 노드 |
|---|---|---|
| `dex.detail:lighter` | 모바일 | [29360:146954](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29360-146954) |
| `calc.p1:normal` | 모바일 | [8135:170663](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=8135-170663) |

## 6. 예외로 뺀 것

| 화면:상태 | 뷰 | 규칙 | 구분 | 문구 | Figma | 프로토타입 |
|---|---|---|---|---|---|---|
| `quiz.list:guest` | PC | EX-COL-B2 | 글자색 | `Get up to 2 USDT` | `#2453f0` | `#0031c6` |
| `quiz.list:guest` | 모바일 | EX-COL-B2 | 글자색 | `Get up to 2 USDT` | `#2453f0` | `#0031c6` |
| `quiz.list:normal` | PC | EX-COL-B2 | 글자색 | `Get up to 2 USDT` | `#2453f0` | `#0031c6` |
| `hub.main:dexBelowMin` | 모바일 | EX-COL-H4 | 배경색 | `CEX` | `#0031c6` | `#e4e6e8` |
| `hub.main:dexBelowMin` | 모바일 | EX-COL-H4 | 글자색 | `CEX` | `#ffffff` | `#1e1e1e` |
| `hub.main:dexBelowMin` | 모바일 | EX-COL-H4 | 배경색 | `DEX` | `#e4e6e8` | `#0031c6` |
| `hub.main:dexBelowMin` | 모바일 | EX-COL-H4 | 글자색 | `DEX` | `#1e1e1e` | `#ffffff` |
| `hub.main:dexError` | PC | EX-COL-H7 | 배경색 | `Centralised Exchanges` | `#0031c6` | `#f5f5f5` |
| `hub.main:dexError` | PC | EX-COL-H7 | 글자색 | `Centralised Exchanges` | `#ffffff` | `#626262` |
| `hub.main:dexError` | PC | EX-COL-H7 | 배경색 | `Decentralised Exchanges` | `#e4e6e8` | `#ffffff` |
| `hub.main:dexError` | PC | EX-COL-H7 | 배경색 | `Decentralised Exchanges` | `#f5f5f5` | `#0031c6` |
| `hub.main:dexError` | PC | EX-COL-H7 | 글자색 | `Decentralised Exchanges` | `#626262` | `#ffffff` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 글자색 | `CEXs` | `#212121` | `#626262` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 글자색 | `DEXs` | `#626262` | `#212121` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 배경색 | `CEX` | `#0031c6` | `#e4e6e8` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 글자색 | `CEX` | `#ffffff` | `#1e1e1e` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 배경색 | `DEX` | `#e4e6e8` | `#0031c6` |
| `hub.main:dexError` | 모바일 | EX-COL-H7 | 글자색 | `DEX` | `#1e1e1e` | `#ffffff` |
| `dex.overview:normal` | PC | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:normal` | 모바일 | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:list` | PC | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:list` | 모바일 | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:lighter` | PC | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:lighter` | 모바일 | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |
| `dex.overview:overflow` | PC | EX-COL-B1 | 배경색 | `Sign Up Now` | `#2453f0` | `#0031c6` |

## 7. 측정 방법과 한계

| 항목 | 내용 |
|---|---|
| Figma 쪽 | 보이는 문구마다(문구 대조와 같은 규칙 — 숨김 · 불투명도 0 · 잘림 · 가림 · 설계 메모 제외) 그 문구 중심을 덮는 FRAME·INSTANCE·COMPONENT·RECTANGLE의 단색 채움을 그리기 순서대로 흰 바탕 위에 합성. 채움 불투명도 × 누적 레이어 불투명도. 이미지·그라데이션 위 = 알 수 없음(비교 안 함) |
| 프로토타입 쪽 | 같은 상태를 문구 대조와 같은 범위(모달 프레임이면 모달)로 렌더한 뒤, 문구를 가진 요소마다 그 중심을 덮는 칠한 요소(배경색 · 배경 이미지 · 네 변 테두리)를 문서 순서대로 합성. 입력 칸은 placeholder(::placeholder 색)·값. 테두리 선 위에 걸친 글자(입력 칸 윗변의 라벨)는 그 테두리 상자 안으로 봄 |
| 짝 | 대조 키가 같은 문구끼리. 양쪽 개수가 같으면 순서대로(Figma = 레이어 순서, 프로토타입 = 위→아래), 다르면 한쪽 색이 모두 같을 때만 그 색과 비교 |
| 다크 모드 | 프로토타입에 다크 모드가 없어 Figma 프레임 배경이 어두우면(L* 40 미만) 건너뜀 |
| 한계 | 숫자·금액·거래소 이름 같은 표본 값과 3글자 미만 문구는 짝이 모호해 뺌. 그림자·블러·혼합 모드는 보지 않음. 아이콘 색은 문구가 아니라 대상 밖 |

## 8. 실행 방법

| 할 일 | 명령 (`_프로토타입_전체/`에서) |
|---|---|
| Figma 색 캐시 다시 받기 | `python -I tools/figma-fetch.py --style-ids` → `tools/out/figma-style-dump.js`를 `use_figma`로 실행(끝나지 않으면 `START = next`로 이어서) → 반환 JSON을 한 줄씩 파일에 모아 `python -I tools/figma-fetch.py --merge-style 파일` |
| 전체 대조 + 이 문서 갱신 | `python -I tools/figma-diff.py` (색만 끄기 `--no-color` · 이 문서만 안 쓰기 `--no-color-report` · 허용 오차 `--color-tol 5`) |
| 예외 추가 | `figma-diff-exceptions.json` `rules`에 `{"id","scope","vp","type":"color","label","colorType","figmaColor","reason","ref"}`(`figmaColor` = Figma 쪽 색이 이 값일 때만) — `label` = 문구(또는 `/정규식/i`), `colorType` = 배경색·글자색·테두리색·테두리 있음/없음. **결정 기록·REQ 근거가 있는 요소만** |
