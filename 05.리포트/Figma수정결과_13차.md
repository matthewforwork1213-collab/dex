# Figma 수정 결과 — 13차 (혜택 B-2 · B-3 · B-4 · B-5, Brokers 계산기)

2026-11-29 · 대상 Figma `DEX(revision)` [28960:125519](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-125519) · 사용자 결정 2026-11-29 · 이전 [12차](Figma수정결과_12차.md) · 캡처 [Figma수정결과_img/](Figma수정결과_img/) `r13_*.jpg`

노드 링크: `https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id={앞}-{뒤}`. DEX(revision)만 고쳤다. 인스턴스는 detach하지 않고 오버라이드만 했다. 컴포넌트 메인 · 다른 페이지는 고치지 않았고 삭제한 것도 없다.

## 바뀐 노드 (DEX(revision))

| # | 항목 | 노드 | 변경 |
|---|---|---|---|
| 1 | PC H1-Broker Brokers 계산기 — 모바일 H1-Broker 29515:146538과 같은 표기 | [28960:126950](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=28960-126950) 인스턴스 안 텍스트 I28960:126950;27610:202721;354:48234 · I28960:126950;27610:202721;354:48235 · I28960:126950;27610:202721;354:48246 · I28960:126950;27610:202721;354:48247 | `Monthly trading volume` → `Monthly lots traded` · 값 `$100,000` → `2 lots` · 범위 `$10K` → `1 lot` · `$20M` → `100 lots`. 글상자 폭 129 · 62 · 24 · 46 = 모바일과 같음. 범위 줄은 양 끝 정렬이라 「100 lots」 오른쪽 끝이 슬라이더 끝(544)에 맞음 |
| 2 | 모바일 H1-Broker 히어로 「Never connect a wallet」 줄 — Brokers에 지갑 없음 | [29515:146538](https://www.figma.com/design/hsa3bSV9QmFTe2jsf6tzTm/UI-UX-Design?node-id=29515-146538) 인스턴스 안 줄 I29515:146540;840:214240(텍스트 I29515:146540;840:214242 포함) | 줄째 숨김(삭제 안 함). 다른 허브 프레임에는 이 줄 없음 |

- 1의 슬라이더 손잡이 위치 · 아래 계산 금액($60.00 · −$42.00 · $18.00 · $42.00)은 2 lots 기준 값이라 그대로 둠(모바일과 같음).
- 2를 숨긴 뒤 플러그인 API에서 그 줄 노드를 다시 읽으면 오류가 난다(인스턴스 내부 참조 29544:95925 없음 — 파일의 기존 상태). 숨김은 렌더 캡처로 확인했다.

## DEX(revision) 밖이라 고치지 않은 것 (B-2 · B-3 · B-4 · B-5)

대상이 모두 `[MAX-468] Benefits Page 🛠️`(7884:30642) 페이지에 있다. 대부분 컴포넌트 메인(COMPONENT)이다. DEX(revision)에는 같은 문구가 없다(「Link your UID to view your ranking」 · 「each UID」 · 「every time they withdraw」 · 「Reward payout time」 0건).

| 결정 | 대상 프레임(종류) | 바꿀 텍스트 노드 | 바꿀 문구 |
|---|---|---|---|
| B-2 버튼 | 10976:50393(컴포넌트) · 11731:355965(컴포넌트) | I10954:231491;9974:113663 · I11731:355893;9974:113663 | 「Link UID」 → 「Link Account」 |
| B-2 안내 | 9814:197465 · 9622:114576 · 10976:50393 · 11731:355965(모두 컴포넌트) + 지정 텍스트 18111:77016 · 18111:77209 · 18111:80309 | 10790:324070 · 9622:114524 · 10954:231521 · 11731:355793 · 18111:77016 · 18111:77209 · 18111:80309 | 「Link your UID to view your ranking」 → 「Link your account to view your ranking」 |
| B-2 약관 | 9814:197465 · 10976:50393 · 10976:50392(컴포넌트) | 9814:197463 · 10954:231537 · 10954:232315 | 「each UID」 → 「each account」 |
| B-2 약관(해당 문구 없음) | 9622:114576 · 11731:355965 · 10730:183393(컴포넌트) · 26651:60616(컴포넌트) · 25849:1340946(프레임) | — | 「each UID」 없음. 10730:183393 · 26651:60616 · 25849:1340946에는 랭킹 행의 「UID 1222787462」 같은 라벨만 있음(10730:183149 · 26651:60568~60611 · 25849:1340966~1340998) |
| B-4 3단계 PC | 10976:47799 · 9961:167635 · 10976:50390(컴포넌트) + 지정 텍스트 18110:75726 | 12503:259739 · 9814:194874 · 12503:259821 · 18110:75726 | 「Earn a rewards every time they withdraw」 → 「Earn rewards when your friends claim their cashback」(언어팩 키 하나 — PC·모바일 통일, 앞의 a 없음) |
| B-4 3단계 모바일 | 10739:232634 · 9622:104684(컴포넌트) · 12340:51395 · 12340:51396(인스턴스) | 10730:216174 · 9622:104568 · I12340:51395;10730:216174 · I12340:51396;10730:216438 | 「Earn rewards every time they withdraw」(9622:104568은 「Earn a rewards …」) → 「Earn rewards when your friends claim their cashback」 |
| B-4 모바일 지급 시점 | 10739:232634(컴포넌트) | 10730:216189 | 「When friend withdraws」 → 「When your friends claim their cashback」 |
| B-4 「Reward payout time: When friend withdraws」 위치 | 있음 — 7곳(컴포넌트 1 + 인스턴스 4 + 일반 프레임 2) | 「Reward payout time」/「When friend withdraws」 쌍: 10730:216188/216189(컴포넌트 10739:232634) · I12340:51395;10730:216188/216189 · I17938:159220;10730:216188/216189 · I13992:356442;10730:216188/216189 · I13992:356443;10730:216188/216189 · 18114:82638/82639 · 18114:83102/83103 | 컴포넌트 메인 10730:216189를 바꾸면 인스턴스 4곳은 따라 바뀜(오버라이드가 없을 때). 18114:82639 · 18114:83103은 일반 프레임이라 따로 바꿔야 함 |
| B-5 | 11446:138576(인스턴스) | I11446:138576;11366:322898;9974:113663 | 「Link UID」 → 「Link Account」 |
| B-3 | 원본 CEX 입상 모달 28972:60379(「Frame 1984078632」 2024×754, 부모 28972:60380) | — | DEX 지갑 입상 프레임(EdgeX · 「Wallet」 행 · 표본 지갑 주소 전체) 추가 안 함 — 원본이 같은 페이지에 있어 복제본도 그 페이지에 생김 |

Benefits 페이지에 반영하려면 그 페이지와 컴포넌트 메인 수정을 허용하는 결정이 필요하다. 아니면 DEX(revision)에 복제해서 반영할 위치를 정해야 한다.

## 캡처

| 항목 | 전 | 후 |
|---|---|---|
| 1 PC H1-Broker 계산기 | ![전](Figma수정결과_img/r13_01_pcBrokerCalc_before.jpg) | ![후](Figma수정결과_img/r13_01_pcBrokerCalc_after.jpg) · 모바일 기준 ![모바일](Figma수정결과_img/r13_01b_moBrokerCalc_reference.jpg) |
| 2 모바일 H1-Broker 히어로 | ![전](Figma수정결과_img/r13_02_moBrokerHero_before.jpg) | ![후](Figma수정결과_img/r13_02_moBrokerHero_after.jpg) |
