# Figma 수정 결과 — 14차 (모바일 상단 바 알림 벨, N-3)

2026-11-29 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 사용자 결정 2026-11-29 N-3 · 이전 [13차](Figma수정결과_13차.md) · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r14_*.jpg`

노드 링크: `https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id={앞}-{뒤}`. DEX(revision)만 고쳤다. 컴포넌트 메인 · 다른 페이지는 고치지 않았고 삭제한 것도 없다.

## 방식

- 순서: dev 모바일 웹과 같게 로고 · **벨** · 계정 · 메뉴. 회원 상단 바(계정 아이콘 + 메뉴 아이콘)에만 넣었다. 게스트 상단 바는 로그인 전이라 넣지 않았다.
- 벨 아이콘: PC 상단 바 벨과 같은 아이콘 컴포넌트 「NotificationsNoneRounded」(PC 예: 29352:145077 상단 바 I29352:145078;940:249585)를 썼다. PC 벨에 안 읽음 점이 없어 모바일도 점 없음.
- 버튼: 같은 상단 바의 계정 버튼(「<IconButton>」 Size=Small · Color=Inherit)을 복제해 아이콘만 벨로 바꿨다(복제본 안 하위 인스턴스 아이콘 교체 — 오버라이드). 다크 화면은 계정 버튼 색을 그대로 따른다.
- 간격: 기존 아이콘 묶음 간격 6. 묶음 폭 74 → 114, 오른쪽 끝(359)은 그대로라 로고 쪽으로 넓어진다.
- 대상 수(먼저 셈): 회원 상단 바 32개 — 일반 프레임 18 · 상단 바 인스턴스(「top nav」, 라이브러리 「DEX / Mobile / Top nav」 Post-login) 8 · 화면 전체가 인스턴스 안에 든 것 6. 32개 모두 바꿨다(마지막 6개는 화면 인스턴스 detach — 화면 ID 바뀜).

## 바꾼 화면

### 일반 프레임 상단 바 (18)

| 화면 | 상단 바 아이콘 묶음 | 새 벨 버튼 |
|---|---|---|
| 28982:126103 Ownership / Recording guide 1 / Light | 29102:118239 | 29556:139254 |
| 28982:126127 Ownership / Recording guide 2 / Light | 29102:119176 | 29556:139259 |
| 28982:126151 Ownership / Recording guide 3 / Light | 29102:119577 | 29556:139264 |
| 28982:126175 Ownership / Uploading / Light | 29102:120168 | 29556:139269 |
| 28982:126199 Ownership / Ready to submit / Light | 29102:118763 | 29556:139274 |
| 28982:126223 Ownership / Upload failed / Light(상단 바 29102:120647) | 29102:120666 | 29556:139279 |
| 28982:126238 Ownership / Confirm submission / Light | 29102:121196 | 29556:139284 |
| 28982:126358 Ownership / Recording guide 1 / Dark | 29102:121658 | 29556:139289 |
| 28982:126382 Ownership / Recording guide 2 / Dark | 29102:122059 | 29556:139294 |
| 28982:126406 Ownership / Recording guide 3 / Dark | 29102:122460 | 29556:139299 |
| 28982:126430 Ownership / Uploading / Dark | 29102:123127 | 29556:139304 |
| 28982:126454 Ownership / Ready to submit / Dark | 29102:123634 | 29556:139309 |
| 28982:126478 Ownership / Upload failed / Dark | 29102:124275 | 29556:139314 |
| 28982:126493 Ownership / Confirm submission / Dark | 29102:124881 | 29556:139319 |
| 29102:132023 Ownership / Unexpected error / Light | 29102:132636 | 29556:139324 |
| 29102:132136 Ownership / Unexpected error / Dark | 29102:133206 | 29556:139329 |
| 29474:138344 Ownership / Recording guide 1 / Light(추가본) | 29474:138421 | 29556:139334 |
| 29064:15511 맥스보드 · 종료 · 404 / 모바일 | 29200:130680 | 29556:139339 |

- 29064:15511(404)의 상단 바는 메뉴 아이콘만 보이고 다른 버튼은 불투명도 0이다(기존 디자인). 벨도 계정 버튼을 복제해 불투명도 0이라 이 화면에서는 보이지 않는다. 순서는 (불투명도 0 버튼) · 벨 · 계정 · 메뉴다.

### 상단 바 인스턴스 → 그 인스턴스만 detach (8)

detach하면 상단 바 노드 ID가 바뀐다(화면 ID는 그대로).

| 화면 | 옛 상단 바(인스턴스) | 새 상단 바(프레임) | 새 벨 버튼 |
|---|---|---|---|
| 29515:138107 DEX / Mobile / Hub H2 | 29515:138108 | 29556:139344 | 29556:139392 |
| 29515:138815 DEX / Mobile / Hub H3 | 29515:138816 | 29556:139397 | 29556:139445 |
| 29515:140513 DEX / Mobile / Hub H4 | 29515:140514 | 29556:139450 | 29556:139498 |
| 29352:145635 DEX / Mobile / Hub H5 | 29352:145636 | 29556:139503 | 29556:139551 |
| 29515:142500 DEX / Mobile / Hub H7 | 29515:142501 | 29556:139556 | 29556:139604 |
| 29515:144188 DEX / Mobile / Hub H8 | 29515:144189 | 29556:139609 | 29556:139657 |
| 29352:146129 DEX / Mobile / Hub H5(다크 섹션 28960:130866) | 29352:146130 | 29556:139662 | 29556:139710 |
| 29363:136040 DEX / Mobile / OA DEX overview | 29363:136041 | 29556:139715 | 29556:139763 |

### 화면 전체가 인스턴스 → 화면 인스턴스 detach (6)

화면이 로컬 컴포넌트 27610:306001(「DEX」 페이지 메인)의 인스턴스였다. 사용자 결정(DEX(revision) 인스턴스만 detach, 다른 페이지 컴포넌트 원본 수정 금지)에 따라 화면 인스턴스를 detach하고, 안의 상단 바 인스턴스도 detach해 벨을 넣었다. 위치·크기·섹션 안 순서·이름은 유지했고 이름 끝에 「(원본 옛 ID)」를 붙였다. **화면 노드 ID가 바뀌었다** — 프로토타입 대조는 아래 대응표로 옮긴다.

| 화면 이름 | 섹션 | 옛 화면 ID(인스턴스) | 새 화면 ID(프레임) | 새 상단 바 | 새 벨 버튼 |
|---|---|---|---|---|---|
| DEX / Mobile / Hub H2 Signed in, nothing linked (S3) / Dark | 28960:130866 | 28960:130876 | 29558:139147 | 29558:139312 | 29558:139360 |
| DEX / Mobile / Hub H3 Signed in, exchange UID linked (S4) / Dark | 28960:130866 | 28960:130882 | 29558:139389 | 29558:139554 | 29558:139602 |
| DEX / Mobile / Hub H4 Exchange balance under 10 USDT (S4) / Dark | 28960:130866 | 28960:130888 | 29558:139631 | 29558:139796 | 29558:139844 |
| DEX / Mobile / Hub H7 Balance did not load (S4) / Dark | 28960:130866 | 28960:130906 | 29558:139873 | 29558:140038 | 29558:140086 |
| DEX / Mobile / Hub H8 EdgeX wallet linked (S4) / Dark | 28960:130866 | 28960:130912 | 29558:140115 | 29558:140280 | 29558:140328 |
| DEX / Mobile / OA DEX overview, keys concept / Dark (OB signed in) | 28960:130964 | 28960:130974 | 29558:140368 | 29558:140636 | 29558:140684 |

이로써 회원 상단 바 32개 모두 벨이 들어갔다.

## 캡처 (화면 위 110px)

| 항목 | 전 | 후 |
|---|---|---|
| PC 벨 기준 29352:145077 | ![PC](Figma수정결과_img/r14_00_pcBell_reference.jpg) | — |
| 28982:126223 소유권 업로드 실패(29102:120647) | ![전](Figma수정결과_img/r14_01_ownUploadFailed_before.jpg) | ![후](Figma수정결과_img/r14_01_ownUploadFailed_after.jpg) |
| 29515:138107 Hub H2(상단 바 detach) | ![전](Figma수정결과_img/r14_02_hubH2_before.jpg) | ![후](Figma수정결과_img/r14_02_hubH2_after.jpg) |
| 28982:126478 소유권 업로드 실패 · 다크 | — | ![후](Figma수정결과_img/r14_03_ownDark_after.jpg) |
| 29064:15511 맥스보드 404(벨 불투명도 0) | — | ![후](Figma수정결과_img/r14_04_maxboard404_after.jpg) |
| 29558:139147 Hub H2 · 다크(원본 28960:130876) | — | ![후](Figma수정결과_img/r14_05_hubH2dark_after.jpg) |
| 29558:140368 OA DEX overview · 다크(원본 28960:130974) | — | ![후](Figma수정결과_img/r14_05_oaDark_after.jpg) |
