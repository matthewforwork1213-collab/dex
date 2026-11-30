# Figma 수정 결과 — 20차 (회원 홈 = 현재 STG 구성 · 허브 보완 · 소유권 홈)

2026-11-30 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 사용자 결정 2026-11-30 「회원 홈 = 현재 STG 구성」 · 이전 [19차](Figma수정결과_19차.md) · 기준 `05.리포트/실동작프로토타입_img/home_rebuild_compare_pc.png` · `_mo.png`, 프로토타입 `src/40-home.js` · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r20_*.jpg`

- 범위: DEX(revision)만 고쳤다. 컴포넌트 메인·다른 페이지는 고치지 않았다. 삭제는 없다(기존 노드는 숨김).
- 화면 ID가 바뀐 곳: 화면 인스턴스를 detach한 곳은 화면 ID가 바뀌었다. 아래 대응표에 적었다.

## 1. 새 섹션 「회원 홈 · STG 구성 (20차)」 — 29602:135800 (21200, 24900 · 4800×5460)

### 홈 화면 (대조 연결용)

| 화면 | 새 노드 | 만든 방법 · 내용 |
|---|---|---|
| PC 회원 홈 · Linked Accounts 기본 | **29602:135801** (1440×1199) | 28960:126108 복제 |
| 모바일 회원 홈 · Linked Accounts 기본 | **29603:140285** (375×1945) | 29381:137457 복제 |

**PC 29602:135801 구성**
- Linked Accounts: 행 Lighter 120.00 · Bitget 14.00 · ApeX 14.00(프로토타입 기본 상태). 행 아래에 점과 「Wallet 0x7a3F…51e9」/「UID 685432171」/「Wallet 0x91c4…a07b」 줄을 따로 두었다(account / Lighter 29602:136153 · account / Bitget 29602:136159 · account / ApeX 29602:136164).
- 하단: 구분선 29602:136168 + ⊕ 회색 「Using multiple platforms? Link more accounts」 29602:136169. 기존 파란 글자 버튼과 Aster 행은 숨김.
- Auto Claim: 잔액 카드(29602:136307, 이 복제본 안에서만 detach) 버튼 29602:136319을 102×37로.
- 오른쪽 열 Exchange Events 29602:136325:
  - 카드 2장 = 29602:136443(Bitget · Vol & ROI Trading Competition · Total Prize Pool 150,000 USDT · 22 D 09 H 23 M 19 S), 29602:136372(Bybit · WSOT Vol & PnL Trading Competition · Up to 3,200,000 USDT · 6 D 04 H 24 M 19 S).
  - 다음 버튼 29602:136496. 카드 그림은 프로토타입 `home-stg-ev1/2` 업로드.
- 오른쪽 열 Top Popular Exchanges 29602:136408: Bitget 77% · WOO X Pro 93% · Bybit 52% · Toobit 65% Total Savings. WOO X Pro · Bybit · Toobit 타일은 프로토타입 `home-stg-lg-*` 로고 업로드.
- 기존 오른쪽 열(Exclusive For Members 등)은 숨김.

**모바일 29603:140285 구성**
- 잔액 148.00 USDT · Auto Claim 102×37 · BASIC 태그 숨김.
- 행: Lighter / Bitget / ApeX(점+UID/Wallet 줄은 행 아래). 하단 「Using multiple platforms? Link more accounts」.
- Exchange Events 29603:140646: 카드 1장 29603:140650 + 점 29603:140686(24×6 파랑 + 회색 2).
- Top Popular Exchanges 29603:140690: 타일 29603:140696 가로 넘침. 토스트는 숨김.

### 행 모달 · See All (프로토타입 rowDialog / seeAllBox 모양)

| 상태 | 새 프레임 | 팝업 |
|---|---|---|
| 수동 연동 실패 CEX — UID Linking Unsuccessful · Remove UID / UID Link | **29606:136055** | 29606:136058 |
| 수동 연동 실패 DEX — Wallet Linking Unsuccessful · {Reason provided by backend} · Remove Wallet / Wallet Link | **29606:136070** | 29606:136073 |
| 연동 해제 되찾기 — Verify Ownership to Reclaim This Wallet · Submit Wallet Ownership / Remove Wallet | **29606:136085** | 29606:136088 |
| 소유 확인 실패(Please try again) — Ownership Verification Unsuccessful · OK | **29606:136100** | 29606:136103 |
| 소유 확인 실패(View reason) — 사유 · Apply for Ownership / Remove Wallet | **29606:136112** | 29606:136115 |
| See All — Linked Accounts(5) · 6 Total · All·CEX·DEX 칩 · 거래소 묶음(Bybit 2 accounts) · Close | **29606:136127** | 29606:136130 (532 폭) |

- 팝업 모양: 480 폭, 안쪽 24, 모서리 4. 제목 20/32 Medium, 본문 14/21 회색. 파란 버튼(42, #0031C6) 아래에 회색 글자 버튼, 오른쪽 위 X 18. 딤 rgba(0,0,0,.7).
- 배경: 위 PC 홈 29602:135801 렌더 이미지.
- 기존 모달 화면 **29447:143890 · 29447:144198은 숨김.** 프로토타입 `home.main:linkFail` → 29606:136055, `linkFailWallet` → 29606:136070으로 연결하면 된다.

## 2. 기존 화면 — 소유권 홈 (배경을 STG 홈으로, 소유 확인 중은 행 아래 한 줄)

| 화면 | 노드 | 내용 |
|---|---|---|
| O11 Review in progress / PC | 29453:143874(ID 그대로) | 기존 홈 인스턴스 29453:143875 숨김 → STG 홈 복제 29606:142999. Lighter 행 「-」, 행 아래 「Ownership verification in progress · 06:46」 29606:143516(12 · 회색) |
| O14 Wallet unlinked / PC | **28960:127727 → 29606:143518**(화면 인스턴스 detach — 이름 끝 「(원본 28960:127727)」) | STG 홈 복제 29606:144012, Lighter 「-」, 행 아래 연동 해제 배너(기존 알림 복제 29606:144002) |
| Ownership / Review in progress / 모바일 | 28982:126253(ID 그대로) | 기존 내용 29207:124871 숨김 → STG 모바일 내용 복제 29606:144771, Lighter 「-」 + 「Ownership verification in progress · 06:46」 29606:145116 |
| 12783:404139 | — | [MAX-561] 페이지(DEX(revision) 밖)라 고치지 않음 |

## 3. 허브 보완

| 항목 | 노드 | 내용 |
|---|---|---|
| PC H4-DEX 넛지 색 | I29327:390594;27610:202721;417:46785(아래 detach 뒤 새 화면 안) | 검정 → #0031C6(모바일과 같음) |
| PC H4-DEX `Total claimed` | **29327:390594 → 29606:139634**(화면 인스턴스 detach, 이름 끝 「(원본 29327:390594)」) · 히어로 29606:139886 | 히어로 변형에 줄이 없어 detach. PC H5 29352:145077의 「line / total claimed」 복제 29606:139960을 넛지 아래에 넣음(Total claimed 0.00 USDT) |
| 모바일 H4-DEX `Total claimed` | 29606:139980(화면 29585:135008) | 모바일 H5의 같은 줄 복제, 넛지 아래 |
| 모바일 H4-DEX 비교표 | 새 29606:139988(모바일 H5 29352:145638 「routes (index list) + compare table」 복제, DEX 칩·DEX 행) · 기존 CEX 목록 29585:135036 숨김 | PC H4-DEX와 같은 DEX 목록 |
| PC H8 `Total claimed` | 29606:139984(화면 29354:139273) | PC H5 줄 복제를 「per day and year」 위에 넣음. 영수증 줄 간격 24 → 20(모바일 H8 29515:144188과 같게) |

## 4. 남은 것 (확인 필요)

- 이번 차수에서 손대지 않은 기존 홈 프레임: 28960:127837 · 28960:127759 · 28960:127795 · 28960:127867(PC 스토리, 화면 전체가 인스턴스) · 29330:208569 · 29420:138295 · 29530:134341 · 28960:126108 · 29447:141189(PC·모바일 상태판). 프로토타입 대조는 위 새 홈 29602:135801(PC) · 29603:140285(모바일)과 행 모달·See All 새 프레임으로 연결하는 것을 권한다. 기존 프레임도 하나씩 STG로 바꿀지는 정해 주셔야 한다.
- 7633:92140 · 8582:156599는 [MAX-7] Landing Page 페이지(DEX(revision) 밖)라 고치지 않았다.
- 여러 계정 묶음 · 모바일 모달 · 트로피 아이콘은 아래 「5. 보완」에서 했다.

## 5. 보완 (같은 날)

| 항목 | 새 노드 | 내용 |
|---|---|---|
| 여러 계정 묶음 · PC 접힘 | **29610:138214** (묶음 29610:138250) | Lighter / **BloFin 2 UIDs 31.76 USDT ▾** / ApeX — 묶음 행은 이름 아래 「2 UIDs」, 계정 줄 없음 |
| 여러 계정 묶음 · PC 펼침 | **29610:138745** (묶음 29610:138781) | ▴ + 계정 줄 「UID 30418572260 · 31.76 USDT」 · 「UID 30418572291 · 0.00 USDT」(12 회색, 프로토타입 `home.main:expanded` 값) |
| 여러 계정 묶음 · 모바일 접힘 | **29610:139286** (행 29610:139322) | 같은 구성 |
| 여러 계정 묶음 · 모바일 펼침 | **29610:139712** (행 29610:139748) | 같은 구성 |
| 모바일 행 모달 · UID Linking Unsuccessful | **29611:134694** (팝업 29611:134697) | 폭 343(화면 − 32), 나머지는 PC 팝업과 같음 |
| 모바일 행 모달 · Wallet Linking Unsuccessful | **29611:134709** (29611:134712) | 〃 |
| 모바일 행 모달 · Verify Ownership to Reclaim This Wallet | **29611:134724** (29611:134727) | 〃 |
| 모바일 행 모달 · Ownership Verification Unsuccessful (Please try again) | **29611:134739** (29611:134742) | 〃 |
| 모바일 행 모달 · Ownership Verification Unsuccessful (View reason) | **29611:134751** (29611:134754) | 〃 |
| 모바일 See All | **29611:134766** (상자 29611:134769) | 가운데 카드 폭 335(화면 − 40), 높이 650(80%) · 목록 스크롤 영역 |
| 이벤트 카드 상금 아이콘 | 29609:134192 · 29609:134196(PC 카드 2장) · 29609:134200(모바일 카드) | 기존 쿠폰 아이콘 숨김 → 프로토타입 `home-stg-trophy.svg` 트로피(16, 검정 56%) |

- 모바일 모달 배경은 모바일 새 홈 29603:140285 렌더 이미지다.
- 모달 딤: 값은 rgba(0,0,0,.7)이 맞다. 캡처 픽셀이 (75,75,76)이고, 이는 배경 #F8FAFC(248)×0.3이다. 옅게 보인 것은 작은 미리보기에서 보정돼 보였기 때문이고 실제 렌더는 맞다. 고칠 것 없음.
- 사용자 결정 전까지 손대지 않는 기존 홈 프레임: 28960:127837 · 28960:127759 · 28960:127795 · 28960:127867 · 29330:208569 · 29420:138295 · 29530:134341 · 28960:126108 · 29447:141189.
- 섹션 29602:135800 크기: 4800×5460. 다른 섹션과 겹치지 않는다.

## 6. 보정 — 미적용 (Figma 연결 끊김)

프로토타입(`http://127.0.0.1:8790/prototype/full.html#home.main`)을 Playwright로 재서 아래 값을 얻었다. 이 값으로 맞추려던 중 Figma MCP 연결이 끊겨 **Figma에는 아직 반영하지 않았다**(노드 변경 없음).

| 항목 | 프로토타입 실측(PC 1440 / 모바일 390) |
|---|---|
| PC 본문 | 왼쪽 열 x 160 · 폭 347, 오른쪽 열 x 531 · 폭 749(끝 1280), 열 간격 24 |
| 잔액 카드 | 347×72 · 안쪽 0 16 0 58 · 그림자 0 4 10 .04, Auto Claim 102×37(카드 오른쪽 안쪽 16, 세로 가운데). 모바일 카드 화면 − 32 · 위치 같은 규칙 |
| Linked Accounts | 카드 안쪽 16 · 사이 16 · 그림자 없음. 거래소 행 46(로고 30, 위아래 8) · 묶음 행 52(이름 아래 `n UIDs` 12) · 계정 줄 40(왼쪽 8 · 점 8 · 글자 시작 +24) · 행 사이 0. 표본 10곳: Lighter 120.00 · BloFin 2 UIDs 31.76 · ApeX 14.00 · OKX 2.51(UID 512093847201936475) · MEXC 2.15(UID 41827365) · Zoomex 2.05(UID 702381946) · HTX 3 UIDs 1.76 · WOO X Pro 0.05(UID 64093127) · Bitget 4 UIDs 0.00 · Bybit 3 UIDs 0.00, 잔액 174.28 |
| Exchange Events(PC) | 섹션 안쪽 24 · 제목 24/32 700 · See All 70×42. 카드 335×300(모서리 8 · 안쪽 16 · 그림자 0 4 10 .1, 사이 24) · 배너 303×140 · 거래소 칩 배너 +8,+4 · 제목 배너 +16,+24(폭 180, 16/24 600 흰색) · Total Prize Pool 줄 y +172 · 남은 시간 y +210 · Join Now 303×36 y +248 |
| Top Popular(PC) | 타일 155 폭 · 사이 16 · 로고 48 가운데 · 이름/절감률 12/17 500 |
| 모바일 | 섹션 제목 16/24 600 · See All 63×39. 이벤트 카드 화면 − 32 × 300 · 배너 화면 − 64 × 140 · 점 24×6 + 6×6(사이 4, 카드 아래 18). 타일 108×72 · 사이 12 · 로고 48 |

- 준비한 스크립트(재연결 후 실행): `pc_build.js` · `pc_build_tpl.js`(PC 홈 재구성). 위치는 이 세션 임시 폴더 `C:/Users/oem/AppData/Local/Temp/claude/d054a11367bb04d5/c94207ea-f899-4e34-a897-c7b6e10da023/scratchpad/r20m/`. 시계 아이콘 SVG 경로 한 곳에 오타가 있어 실행 전에 고쳐야 한다.
- 적용 대상(재연결 후):
  - PC 홈 29602:135801 · 29610:138214 · 29610:138745
  - 모바일 홈 29603:140285 · 29610:139286 · 29610:139712
  - 소유권 배경 29606:142999 · 29606:144012 · 29606:144771
  - 행 모달·See All 배경 이미지 다시 올리기

## 캡처

| 항목 | 캡처 |
|---|---|
| PC 회원 홈 STG 29602:135801 | ![PC](Figma수정결과_img/r20_01_pcHomeSTG.jpg) |
| 모바일 회원 홈 STG 29603:140285 | ![모바일](Figma수정결과_img/r20_02_moHomeSTG.jpg) |
| 행 모달 DEX 수동 연동 실패 29606:136070 | ![모달](Figma수정결과_img/r20_03_rowModal_walletFail.jpg) |
| See All 29606:136127 | ![See All](Figma수정결과_img/r20_04_seeAll.jpg) ![상자](Figma수정결과_img/r20_04_seeAll_box.jpg) |
| O11 PC 29453:143874 · 모바일 28982:126253 | ![O11](Figma수정결과_img/r20_05_ownO11_pc.jpg) ![모바일](Figma수정결과_img/r20_06_ownReview_mo.jpg) |
| PC H4-DEX 29606:139634 · 모바일 H4-DEX 29585:135008 · PC H8 29354:139273 영수증 | ![PC H4](Figma수정결과_img/r20_07_pcH4DEX_receipt.jpg) ![모바일 H4](Figma수정결과_img/r20_08_moH4DEX_receipt.jpg) ![비교표](Figma수정결과_img/r20_08_moH4DEX_compare.jpg) ![PC H8](Figma수정결과_img/r20_09_pcH8_receipt.jpg) |
| 여러 계정 묶음(PC 접힘 · PC 펼침 · 모바일 펼침) | ![묶음](Figma수정결과_img/r20_10_multiAccountGroup.jpg) |
| 모바일 행 모달 29611:134709 · 모바일 See All 29611:134766 | ![모달](Figma수정결과_img/r20_11_moRowModal_walletFail.jpg) ![See All](Figma수정결과_img/r20_12_moSeeAll.jpg) |
