# Figma 수정 결과 — 15차 (문구표 확정 문구 반영)

2026-11-30 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 사용자 승인 2026-11-30 · 이전 [14차](Figma수정결과_14차.md) · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r15_*.jpg`

최종 문구는 [문구표_DEX.md](문구표_DEX.md)의 해당 행 EN 칸에서 그대로 가져왔다(DEX 때문에 바뀌는 단어·문장만 바꾼 확정본, 원문은 그 행의 「비고(웹 확인)」).

- 바꾼 범위: 텍스트의 해당 부분만 바꿔 글꼴·스타일을 유지했다. KEY TAKEAWAYS는 아래 메모처럼 예외다.
- 인스턴스: detach하지 않고 오버라이드만 했다.
- 고치지 않은 것: 컴포넌트 메인 · 다른 페이지. 삭제도 없다.
- 노드 링크: `https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id={앞}-{뒤}`.

## 바뀐 노드

| 문구표 | 화면 | 텍스트 노드 | 바꾸기 전 → 바꾼 뒤 |
|---|---|---|---|
| #4 | 홈 연동 행 DEX 배너 — 29447:141189 · 29447:143890 · 29447:144198 · 29447:144506 · 29447:144810 | I29447:141678;9991:109334 · I29447:143952;9991:109334 · I29447:144260;9991:109334 · I29447:144568;9991:109334 · I29447:144872;9991:109334 | `Wallet linking was unsuccessful. View reason.` → `Wallet Linking was unsuccessful. View reason.` |
| #4 | 홈 연동 실패 모달 DEX 버튼 — 29447:144198 | I29447:144505;6643:52217;9974:113663 | `Link Wallet` → `Wallet Link` |
| #16 | 웹 /uidlinking 진입 질문 — 29422:138484 | I29422:138484;25963:710368 | `You must link your account to receive USDT from TetherMax.` → `You must link your account to claim USDT from TetherMax.` |
| #44 | 랜딩 3단계 셋째 줄 제목 — 28960:128155(다크) · 28960:128610(라이트) 인스턴스 | I28960:128155;376:83591 · I28960:128610;376:83591 | `Get cashback in USDT automatically` → `Get paid in USDT` |
| #44 | 랜딩 3단계 셋째 줄 설명 — 28960:128155 · 28960:128610 | I28960:128155;376:83592 · I28960:128610;376:83592 | `Each linked account is paid automatically once its claimable balance reaches 10 USDT.` → `Trade, and cashback accrues automatically` |
| #117 | 서비스 소개 실시간 피드 제목 — PC 라이트 28960:129521 · PC 다크 28960:128830 · 모바일 29386:139409 | 28960:129609 · 28960:128918 · 29386:139488 | `Someone is cashing out right now` → `Someone just got paid. Watch it happen.`(두 줄: 「Someone just got paid.」 줄바꿈 「Watch it happen.」 — 프로토타입 `20-landing.js`와 같음). 부제 「Claim every cent you've earned」는 이미 같음 |
| #67 | Cashback Basics 최소 출금 — PC 29328:132677 · 모바일 29381:137153 | 29328:132716 · 29381:137258 | `Once an account’s remaining cashback plus matched event rewards reaches 10 USDT or more, it is claimed automatically.` → `Once the combined balance of remaining cashback plus event rewards for an account reaches 10 USDT or more, it is claimed automatically.` |
| #68 | Cashback Basics 이벤트 리워드 규칙 — 29328:132677 · 29381:137153 | 29328:132716 · 29381:137258 | 「Event rewards can only be withdrawn alongside」 → `Event rewards can only be claimed alongside` |
| #69 | Cashback Basics 입금 시점 — 29328:132677 · 29381:137153 | 29328:132716 · 29381:137258 | `Once requirements are met, TetherMax sends the amount to that account automatically. You don’t need to request it.` → `Once requirements are met, funds land in your account automatically.` |
| #70 | Cashback Basics 방법 — 29328:132677 · 29381:137153 | 29328:132716 · 29381:137258 | `How: Link your account. Each account is claimed automatically once it reaches 10 USDT, with nothing to press.` → `How: Members log in and link their account. Cashback is then claimed automatically.` |
| #72 · #73 · #74 | Cashback Basics KEY TAKEAWAYS — 29328:132677 · 29381:137153 | 29328:132722 · 29381:137264 | 세 문단(「Cashback is tracked per account. …」 · 「Claims are automatic. …」 · 「Anyone can check, members get paid. …」) → 웹 KEY TAKEAWAYS 세 줄 `TetherMax is a cashback service that returns up to 90% of your futures trading fees in USDT.` · `It is funded by official partner agreements with exchanges, with TP, event, and task rewards added on top.` · `Link your account once, and rewards accumulate automatically every time you trade.` |
| #58 | 쿠폰함 약관 How to use coupon — 쿠폰 사용/만료 이력 PC 29365:135006 | 29365:135158 | `To use a coupon, you must link at least one account (UID or wallet).` → `In order to use a coupon, ‘UID or wallet binding’ must be completed with at least one exchange.` |
| #58 | 쿠폰함 약관 How to use coupon — 쿠폰 없음 PC 29335:140206 | 29335:140242 | `In order to use a coupon, ‘UID biinding’ must be completed with at least one exchange.` → `In order to use a coupon, ‘UID or wallet binding’ must be completed with at least one exchange.` |
| #59 | 쿠폰함 약관 Coupon for UID binding — 29365:135006 | 29365:135158 | `'Coupon for UID binding' is given the first time you link a UID from a centralised exchange. Linking a DEX wallet does not qualify.` → `'Coupon for UID binding' is given after finishing binding exchanges' UID for the first time. Linking a DEX wallet does not qualify.` |
| #59 | 쿠폰함 약관 Coupon for UID binding — 29335:140206 | 29335:140242 | `'Coupon for UID binding' is given after finishing binding exxhanges' UID for the first time.` → `'Coupon for UID binding' is given after finishing binding exchanges' UID for the first time. Linking a DEX wallet does not qualify.` |
| #118 | 랜딩 3단계 둘째 줄 설명 — 28960:128155(다크) · 28960:128610(라이트) 인스턴스 | I28960:128155;376:83585 · I28960:128610;376:83585 | `Link your exchange UID or wallet address to TetherMax` → `Link your exchange account to TetherMax`. 제목 「Link your exchange account」는 이미 같음 |
| #118(같은 단락 첫째 줄 · 웹 원문) | 랜딩 3단계 첫째 줄 제목 — 28960:128155 · 28960:128610 | I28960:128155;376:83577 · I28960:128610;376:83577 | `Sign up with our code` → `Sign up exchange with our code` |
| 웹 원문(cashback-basics) | Cashback Basics PC 오른쪽 목차 — 29328:132677 | I29328:132735;19604:32283 | `Partner Exchanges Cashback Rates` → `Partner Exchange Cashback Rates`(웹 원문 단수). 모바일 29381:137153에는 목차가 없음 |
| 웹 원문(cashback-basics) | Cashback Basics 글 끝 버튼 줄 — PC 29328:132677 · 모바일 29381:137153 | 버튼 줄(「Back」 · 「Take the Quiz」 버튼 2개) 29328:132723 숨김 · 29381:137265 숨김 | 삭제하지 않고 숨김 — 웹 글에 없는 버튼 |

- KEY TAKEAWAYS: 기존 세 문단은 앞 구절만 굵게(Bold)였다. 새 세 줄은 웹처럼 구절 강조가 없어 전체를 본문 굵기(SemiBold)로 맞췄다.
- 쿠폰 약관의 다른 오타(expriation · beeon · casback 등)는 웹 원문이고 DEX 때문에 바뀌는 문장이 아니라 그대로 두었다.

## 이미 문구표와 같아 그대로 둔 것

- #119 Cashback Basics 미션 「Link your UID: 3 USDT」(29328:132713 · 29381:137255) — 웹·언어팩 원문 그대로(CEX UID 첫 연동만 보상 대상)라 바꾸지 않음.

- #4 CEX 쪽: 배너 「UID Linking was unsuccessful. View reason.」 · 29447:143890 모달 「UID Linking Unsuccessful」 · 「Remove UID」 · 「UID Link」. DEX 모달 제목 「Wallet Linking Unsuccessful」 · 「Remove Wallet」(29447:144198).
- #41 랜딩 피드 제목 「Someone is cashing out right now」 — 랜딩 28960:128068 · 28960:128523 · 29386:140211은 바꾸지 않는 행이라 그대로(서비스 소개만 #117).
- #75 · #76 · #77 서비스 소개(28960:129666 · 28960:128975 · 29386:139586 / 28960:129859 · 28960:129168 · I29386:139815;19224:6382 / 28960:129872 · 28960:129181)는 이미 문구표와 같다.
- #71 Cashback Basics 캐시백 내역(29328:132719 · 29381:137261)은 이미 「by exchange, account, and reward type」이다.

## 바꾸지 않은 것 (컴포넌트 메인 · 없는 노드)

- 랜딩 3단계 원본 컴포넌트 세트 28960:130341 「earn 애니메이션」(DEX(revision) 안의 컴포넌트 메인)의 텍스트 28960:130412 · 28960:130494 · 28960:130551(셋째 줄 설명)과 첫째·둘째 줄은 컴포넌트 메인 금지라 고치지 않았다. 화면에 쓰인 인스턴스 2개는 오버라이드로 바꿨다.
- 29062:115768(쿠폰 약관으로 지정된 노드)은 파일에 없다. 쿠폰 약관이 있는 화면 29365:135006 · 29335:140206을 찾아 반영했다.

## 캡처 (바꾼 뒤)

이번 차수는 바꾸기 전 캡처를 남기지 못했다. 바꾸기 전 문구는 위 표에 있다.

| 항목 | 후 |
|---|---|
| #4 홈 연동 실패 모달 · 배너 29447:144198 | ![후](Figma수정결과_img/r15_01_homeWalletFail_after.jpg) |
| #16 /uidlinking 29422:138484 | ![후](Figma수정결과_img/r15_02_uidlinking_after.jpg) |
| #44 랜딩 3단계 28960:128610 | ![후](Figma수정결과_img/r15_03_landingStep3_after.jpg) |
| #117 서비스 소개 피드 28960:129521 | ![후](Figma수정결과_img/r15_04_serviceIntroFeed_after.jpg) |
| #67~#74 Cashback Basics PC 29328:132677 | ![후](Figma수정결과_img/r15_05_cashbackBasicsPC_after.jpg) |
| #58 · #59 쿠폰함 약관 29335:140206 | ![후](Figma수정결과_img/r15_06_couponTerms_after.jpg) |
| #118 랜딩 3단계 첫째·둘째 줄 28960:128610 | ![후](Figma수정결과_img/r15_07_landingSteps12_after.jpg) |
| Cashback Basics PC 목차 소제목 29328:132677 | ![전](Figma수정결과_img/r15_08_pcSidebarHeading_before.jpg) → ![후](Figma수정결과_img/r15_08_pcSidebarHeading_after.jpg) |
| Cashback Basics 글 끝 버튼 숨김 PC 29328:132677 · 모바일 29381:137153 | ![전](Figma수정결과_img/r15_08_pcEndButtons_before.jpg) → ![후](Figma수정결과_img/r15_08_pcEndButtons_after.jpg) · 모바일 ![전](Figma수정결과_img/r15_08_moEndButtons_before.jpg) → ![후](Figma수정결과_img/r15_08_moEndButtons_after.jpg) |
