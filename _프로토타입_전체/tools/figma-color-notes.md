### 2-1. 확인한 공통 원인과 처리 (`tools/figma-color-notes.md` — 사람이 적는 메모, 대조를 다시 돌려도 남음)

기준: 실제 웹에 있는 기존 화면은 웹(수집본 `_프로토타입_실사이트/pages`) 색, 웹에 없으면 Figma. 웹과 프로토타입 비교는 같은 측정 JS로 수집본 페이지를 재서 확인했다.

| # | 원인 위치 | 처리 |
|---|---|---|
| C1 | 공통 배지 `.badge.dex`(검은 배지) — 랜딩 수익 피드 `src/20-landing.js` `dexBadge` | Figma 피드에 DEX 칩이 없어 삭제. `.badge.dex` 사용처 0 |
| C2 | DEX 상세 헤더 칩 `src/80-dex.js` `chip('DEX',0)` | Figma 하늘색 `#b3e5fc` · 글자 `#01579b` |
| C3 | 외곽선 기본 버튼 `src/00-core.css` `.btn.outlined.primary` | 테두리 `var(--blue)` 불투명 — 실서비스 `variant-outlined.style-primary`(`1px solid #0031c6`)와 Figma 모두 같음 |
| C4 | 입력 칸 오류 `src/00-core.css` `.tf.err` | 라벨 `--error`(#d32f2f) · 도움말 `#f44336`(Figma PC 연동 주소 5상태 · 실서비스 토큰 text-error-main) · 테두리 `rgba(211,47,47,.5)`. 계정 입력(`150-cex.js`)도 오류 클래스 + 같은 색 |
| C5 | 파랑 두 가지(`#2453f0` · `#0031c6`) | 웹에 있는 화면은 웹 색: **Brokers 강조 글자·단계·값 = `#2453f0`(수집본 측정)이라 프로토타입을 `#2453f0`으로**, Brokers 버튼 채움은 웹 `#0031c6` 유지. 웹에 없는 화면(DEX 개요 · DEX 상세 · 퀴즈 목록 칩)은 결정대로 `#0031c6` — 아래 「Figma 수정 필요」 |
| C6 | 허브 CEX/DEX 탭 선택 | `dexBelowMin` PC → Figma `Hub H4-DEX`(29327:390594)로 재연결(정밀 문구·색 캐시 받음). 모바일 H4-DEX 프레임은 없어 H4(CEX 탭)로 대조 + 탭 칩 예외 EX-COL-H4. `dexError`는 허브 담당의 기존 결정(DEX 탭 잔액 로드 실패, H7 시안은 CEX 탭뿐 — 가장 가까운 프레임)대로 두고 탭 칩 색만 예외 EX-COL-H7 |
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
