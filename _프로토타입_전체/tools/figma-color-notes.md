### 2-1. 확인한 공통 원인 (`tools/figma-color-notes.md` — 사람이 적는 메모, 대조를 다시 돌려도 남음)

수정은 하지 않았습니다. 원인 위치와 영향 범위만 적습니다(영향 = 2026-11-30 전체 대조 기준 상태×뷰).

| # | 원인 위치 | Figma | 프로토타입 | 영향 |
|---|---|---|---|---|
| C1 | 공통 배지 `C.badge(label,'dex')` → `src/00-core.css` `.badge.dex`(`background:#111; color:#fff`) | DEX 칩 = 연회색 채움 · 회색 글자(연동 모달 거래소 목록에서 사용자가 찾은 사례) | 검은 배지 · 흰 글자 | 연동 모달 목록에서는 삭제됨(커밋 dcfd45b). 지금 남은 사용처 = 랜딩 수익 피드 `src/20-landing.js` `dexBadge`(1화면 · PC/모바일). 이 피드의 Figma 프레임에는 DEX 칩 문구가 없어 색 대조로는 짝이 안 지어짐 — 피드에 칩을 둘지·색을 Figma 칩 모양으로 바꿀지 결정 필요 |
| C2 | DEX 상세 헤더 칩 `src/80-dex.js` 지역 `chip('DEX')`(`background:var(--action-selected)`) | `#b3e5fc` 하늘색 칩 | `#ebebeb` 회색 칩 | `dex.detail` 15 상태×뷰(모든 DEX·단계·FAQ·리뷰 상태) |
| C3 | 외곽선 기본 버튼 `src/00-core.css` `.btn.outlined.primary`(`border:1px solid rgba(0,49,198,.5)`) | 테두리 `#0031c6`(불투명) | 테두리 겉보기 `#8098e3`(50%) | 28 상태×뷰 · 4화면(`hub.main` Join {거래소} · `home.wallet` · `quiz.article`·`quiz.basics` Learn More) |
| C4 | 입력 칸 오류 `src/00-core.css` `.tf.err .lbl, .tf.err .help`(`color:#f44336`, 토큰 밖) · 테두리 `rgba(244,67,54,.5)` | 오류 빨강 `#d32f2f`(= `--error` 토큰) | `#f44336` | `link.addr` 5 상태×뷰(오류 상태 라벨·도움말). 토큰 `--error`로 바꾸면 맞음 |
| C5 | Figma 쪽 파랑이 두 가지 — 버튼·강조 `#2453f0`(Brokers·DEX 개요·퀴즈 목록) vs 프로토타입 `--blue` `#0031c6` | `#2453f0` | `#0031c6` | 20 상태×뷰 · 6화면. Figma 안에서 파랑이 통일되지 않은 것일 수 있음 — 어느 쪽이 기준인지 결정 필요 |
| C6 | `hub.main` CEX/DEX 탭 선택 | dexBelowMin·dexError 프레임은 CEX 탭 선택 | DEX 탭 선택 | 4 상태×뷰. 색이 아니라 상태 연결(Figma 프레임 또는 프로토타입 상태의 선택 탭) 차이 |
