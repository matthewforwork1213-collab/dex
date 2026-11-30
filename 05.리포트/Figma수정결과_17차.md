# Figma 수정 결과 — 17차 (허브 H7 → 오류 토스트)

2026-11-30 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 사용자 결정 2026-11-30 · 이전 [16차](Figma수정결과_16차.md) · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r17_*.jpg`

허브 H7 「Balance did not load」 상태(영수증 카드 안 오류 문구 + Try again)를 없애고, 영수증 카드는 같은 탭의 기본 계산기(CASHBACK ESTIMATE)로 보이게 한 뒤 화면 상단 중앙에 오류 토스트를 놓았다.

- 고친 방식: 컴포넌트 원본은 고치지 않았다. 인스턴스의 변형 속성만 바꾸고, 토스트 인스턴스를 배치했다. detach는 없다(화면 ID 그대로).
- DEX(revision) 안 H7 화면은 아래 3개뿐이다(+ 화면 라벨 3개).

## 바뀐 노드

| 화면 | 영수증 카드(히어로 인스턴스) | 오류 토스트 | 새 화면 이름 |
|---|---|---|---|
| PC 28960:126920(화면 인스턴스) | I28960:126920;27610:202721 — 변형 `Route=CEX, State=Error` → `Route=CEX, State=Estimate` | 29574:143494 — 섹션 28960:126880에 화면 위로 겹쳐 놓음(화면 기준 x 549 · y 80 = GNB 64 아래 16, 가로 가운데) | DEX / Web / Hub H7 Balance load failed → error toast (S4) / Light |
| 모바일 29515:142500 | 29515:142502 — 같은 변형 전환 | 29574:143468 — 화면 안 x 16 · y 122(상단 바 106 아래 16, 가로 가운데) | DEX / Mobile / Hub H7 Balance load failed → error toast (S4) / Light |
| 모바일 다크 29558:139873 | 29558:139875 — 같은 변형 전환 | 29574:143481 — 화면 안 x 16 · y 122 | DEX / Mobile / Hub H7 Balance load failed → error toast (S4) / Dark (원본 28960:130906) |

- 오류 블록 「Cashback could not load」 · 「Try again」 · 「We could not load your cashback. Please try again.」은 `State=Error` 변형에만 있다. `State=Estimate`(H1·H2와 같은 기본 계산기, 같은 CEX 탭)로 바꾸면서 화면에서 사라졌다. 히어로 변형 세트(`DEX / Web / HA5 hero` · `DEX / Mobile / HA5 hero`)의 Error 변형 자체는 그대로 있다.
- 토스트는 [MAX-425] Partner Hub 페이지의 오류 토스트 인스턴스 「Error」 6042:46857(참고 프레임 29571:250601, 문구 「Something went wrong」)을 복제한 인스턴스다. 같은 메인 컴포넌트를 써서 원본은 그대로다. 성공 토스트 9733:175996(29571:250600)은 참고만 했다.
- PC 화면은 화면 전체가 인스턴스라 그 안에 토스트를 넣을 수 없다. 그래서 detach하지 않고 같은 섹션에서 화면 위에 겹쳐 놓았다. 노드 스크린샷에는 토스트가 함께 나오지 않아 캡처는 토스트 렌더를 같은 자리에 합성했다. 화면 안에 넣으려면 화면 인스턴스를 detach해야 하고, 그러면 화면 ID가 바뀐다.
- 모바일 화면 높이가 기본 계산기 카드 높이만큼 늘었다: 29515:142500 6317 → 6731 · 29558:139873 5549 → 5963. 둘 다 섹션 안에 들어가고 섹션 안 겹침은 0이다(PC 토스트의 의도된 겹침만 있음).

## 화면 라벨

| 라벨 | 제목 텍스트 | 바꾼 뒤 |
|---|---|---|
| 28960:126921(PC) | 28960:126924 | 「Balance did not load」 → 「Balance load failed → error toast」, 라벨 이름 「SCREEN-LABEL · H7 Balance load failed → error toast」 |
| 28960:130831(모바일 라이트) | 28960:130834 | 같음 |
| 28960:130907(모바일 다크) | 28960:130910 | 같음 |

- 라벨 설명 28960:126925 · 28960:130835 · 28960:130911: 「Error with Try again, never zeros (CH-10). Brokers always show the estimator, even signed in (CH-11a).」 → 「Balance load failed → estimate card + error toast "Something went wrong" (no Try again) · decided 2026-11-30. Brokers always show the estimator, even signed in (CH-11a).」(CH-11a 규칙 유지, 라벨 글꼴에 맞춰 영문).

## 캡처

| 화면 | 전 | 후 |
|---|---|---|
| PC 28960:126920 | ![전](Figma수정결과_img/r17_01_pcH7_before.jpg) | ![후](Figma수정결과_img/r17_01_pcH7_after.jpg) |
| 모바일 29515:142500 | ![전](Figma수정결과_img/r17_02_moH7_before.jpg) | ![후](Figma수정결과_img/r17_02_moH7_after.jpg) |
| 모바일 다크 29558:139873 | ![전](Figma수정결과_img/r17_03_moH7dark_before.jpg) | ![후](Figma수정결과_img/r17_03_moH7dark_after.jpg) |
