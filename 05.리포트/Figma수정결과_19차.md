# Figma 수정 결과 — 19차 (H4-DEX 줄 · 회원 푸터 · 약관 모달)

2026-11-30 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 이전 [18차](Figma수정결과_18차.md) · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r19_*.jpg`

DEX(revision)만 고쳤다. 컴포넌트 메인 · 다른 페이지는 고치지 않았고 삭제도 없다.

## ① 모바일 H4-DEX — `Paid to your TetherMax balance` · `Minimum 10 USDT` 줄 (정책 B-5-5 · REQ-300)

모바일 히어로의 Below minimum 변형에는 넛지와 「Minimum 10 USDT」가 한 줄에 있고, 「Paid to your TetherMax balance」가 없다. 변형 안에는 줄을 넣을 수 없어 **이 화면의 히어로 인스턴스만 detach**했다. 화면 29585:135008의 ID는 그대로다.

| 항목 | 노드 |
|---|---|
| 화면 | 29585:135008 DEX / Mobile / Hub H4-DEX DEX balance under 10 USDT (S4) / Light |
| 히어로(detach) | 29585:135035(인스턴스) → **29588:135322**(프레임). 영수증 29588:135330 |
| 넛지 줄 | 새 줄 29588:135399 「line / accruing」(넛지 29588:135379를 옮김, 폭 채움) — PC H4-DEX의 「line / accruing」과 같은 자리 |
| 금액 안내 줄 | 29588:135378 「per day and year」 = 새 텍스트 **29588:135404** 「Paid to your TetherMax balance」 + 29588:135380 「Minimum 10 USDT」. 글자 모양은 「Minimum 10 USDT」와 같음(Wanted Sans 14 · 60% 검정 — PC 354:48539와 같음). 폭 303에 한 줄로 들어가지 않아 줄바꿈 배치(가로 간격 16 · 줄 간격 4) |
| 순서 | 넛지 → Paid to · Minimum 10 USDT → Auto Claim (PC H4-DEX 29327:390594와 같음) |
| 화면 라벨 | 새 라벨 **29588:135405** 「SCREEN-LABEL · H4-DEX DEX balance under 10 USDT」(x 7340 · y 356, 모바일 라벨 형식). 「H4-DEX」 · 「DEX balance under 10 USDT」 · PC 라벨 29327:391310 설명 「DEX tab, matched balance under 10 USDT: the claimable line becomes the shortfall nudge. Auto Claim is disabled. REQ-301 · REQ-130」 |

## ② 회원 푸터 — `Affiliate Partner Inquiry` 숨김

실서비스 회원 푸터 Company는 `About TetherMax` · `Notices`만 있다. 게스트는 여기에 `Claim Cashback`이 더해진다. DEX(revision)의 회원 화면 푸터에서 「Affiliate Partner Inquiry」 줄을 숨겼다(인스턴스 오버라이드 · 일반 노드 숨김, 삭제 없음).

- 숨김: 회원 화면 **175곳**(행 1개씩). 회원/게스트 구분은 아래 기준으로 했다.
  - 게스트로 본 화면: 화면 상단(120px 안)에 「Log In」/「Sign Up」이 보이는 화면이거나, 이름에 Guest · Not Signed In · Landing · Service intro · Signup + Link Wallet / 1 Entry · IF1 Invite landing · IF2 Invitee · Mobile / Quiz · Mobile / detail · OA DEX overview(“signed in” 없음)가 든 화면이다. 단 이름에 「로그인 후」가 있으면 회원으로 봤다.
  - 나머지는 회원 화면으로 보고 숨겼다.
- 그대로 둔 것:

| 구분 | 화면 / 노드 |
|---|---|
| 게스트 화면(89) | DEX 개요 PC 8 · IF1 · IF2 · 허브 H1 계열(PC·모바일·다크) · DEX 상세 PC·모바일 · 서비스 소개 · 랜딩 · 퀴즈 · Mobile·Web / Guest 조회 화면 · Signup + Link Wallet 1 Entry · 이벤트 · 혜택 진행 중 PC · Exchange Listings PC · 혜택 복제 29547:136613 · 29547:139920 등 |
| 원본으로 지정된 푸터 | **28967:127334 「FooterA」**(화면 IF7 28967:127210 안) — 처음 숨겼다가 원본 수정 금지라 되돌림(행 28967:127367 보임). **29062:118042 「Footer/mWeb」** — 이 프레임 안에는 Affiliate 행이 없음 |
| 컴포넌트 메인 안 | 29102:133221 · 29102:133932(소유권 인증 원본 상태 O10 · O9) · 29327:401360(혜택 진행 중 · 회원 / 모바일 29327:401359 안) — 컴포넌트 메인이라 그대로, 「Affiliate Partner Inquiry」가 남아 있음 |

- 게스트 화면 푸터에 실서비스의 「Claim Cashback」 행을 넣는 일은 이번 범위에 없어 하지 않았다.
- 숨긴 행 높이만큼 회원 화면이 짧아졌다(예: 29515:138107 4262 → 4225).

## ③ 약관 모달 (새 섹션)

새 섹션 **29590:135595 「약관 모달」** — 위치 (21200, 23439) · 4230×1140, 혜택 상세 섹션 오른쪽 빈자리, 겹침 없음.

| 프레임 | 노드 | 모달 · 제목 · 본문 · Close |
|---|---|---|
| 약관 모달 · Terms of Use / PC | **29590:135596** | 29590:135871 · 29590:135877 · 29590:135879 · 29590:135883 |
| 약관 모달 · Privacy Policy / PC | **29590:135885** | 29590:136160 · 29590:136166 · 29590:136168 · 29590:136172 |
| 약관 모달 · Terms of Use / 모바일 | **29590:136174** | 29590:136443 · 29590:136449 · 29590:136451 · 29590:136455 |
| 약관 모달 · Privacy Policy / 모바일 | **29590:136457** | 29590:136726 · 29590:136732 · 29590:136734 · 29590:136738 |

- 모양: 프로토타입 `src/00-core.css` `.tm-terms`(실서비스 TermsModal 측정값)를 따랐다.
  - 화면: PC 1440×900 / 모바일 375×812. 뒤 배경은 홈 화면 복제(PC 28960:126108 · 모바일 29381:137457)이고 그 위에 딤 rgba(0,0,0,.5)를 깔았다.
  - 모달 크기·위치: 배경 #f8fafc · 모서리 16 · 그림자 0 12 32 rgba(0,0,0,.24). 폭 PC 560 / 모바일 343(=100% − 좌우 16). 높이 PC 720(min(80vh,720)) / 모바일 690(85vh). 화면 가운데에 놓았다.
  - 헤더: 높이 56, 오른쪽 X(24, rgba(0,0,0,.56), 버튼 여백 8).
  - 내용: 좌우·아래 여백 PC 24 / 모바일 16, 간격 16. 제목 20 Bold · 줄 높이 1.334 · 87% 검정. 본문 14 Regular · 줄 높이 1.43 · 자간 0.17 · 60% 검정, 스크롤 영역으로 잘림. 얇은 스크롤바 막대 4px #d0d2d5.
  - Close 버튼: 위 여백 8, 전폭, 높이 42, 모서리 4, #0031C6, 15 Medium 흰색.
- 제목과 부제: 제목은 「Terms of Use」 / 「Privacy Policy」이고, 부제 「TetherMax Terms of Service」 / 「TetherMax Privacy Policy」는 본문 첫 줄이다. 실서비스·프로토타입처럼 제목 아래 본문 영역 맨 위에 둔다.
- 본문: 프로토타입 `src/10-common.js` `TERMS_DOC` 본문 앞부분을 그대로 옮겼다(줄바꿈 유지).
- 기존 약관 페이지 프레임 12474:202799 · 12474:202970(컴포넌트) · 11572:247028 · 11572:247029(인스턴스)는 `[MAX-426, MAX-498] My Page, Change Password` 페이지(DEX(revision) 밖)에 있어 손대지 않았다. 프로토타입 `terms.use` · `terms.privacy`의 Figma 연결(지금 12474:202799 · 11572:247028 / 12474:202970 · 11572:247029)은 위 새 프레임으로 바꾸면 된다.

## 캡처

| 항목 | 캡처 |
|---|---|
| ① 모바일 H4-DEX 영수증 29585:135008 | ![후](Figma수정결과_img/r19_01_moH4DEX_paidLine.jpg) |
| ② 회원 푸터(모바일 H2 29515:138107) | ![후](Figma수정결과_img/r19_02_memberFooter_after.jpg) |
| ③ Terms of Use / PC 29590:135596 | ![PC](Figma수정결과_img/r19_03_termsUsePC.jpg) |
| ③ Privacy Policy / 모바일 29590:136457 | ![모바일](Figma수정결과_img/r19_03_privacyMobile.jpg) |
