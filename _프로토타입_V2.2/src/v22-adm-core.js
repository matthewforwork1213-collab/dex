// ===== V2.2 · 백오피스 공통 셸 + 배치 A1 (FA-001 ~ 004 · 025 ~ 033) =====
const AD_TBD=(t,g)=>`<span class="v22-tbd">[${t} — 미정 ${g}]</span>`;
// REQ-478 최상위 순서 · REQ-479 Account 하위
// [키, 영문, 국문, 하위] — 기존 메뉴(LLM_wiki 2026-07-23 71메뉴) + REQ-478 · 479 · 567 · 573 · 603. 명세에 위치가 없는 신규 화면은 메뉴에 넣지 않습니다.
const AD_MENU=[
 ['Prelogin Landing Page','Prelogin Landing Page','프리로그인 랜딩 페이지',[]],
 ['Member Management','Member Management','회원관리',[['Member list','회원 리스트','회원 리스트'],['Restrictions','제한내역','제한내역'],['Partners','제휴사','제휴사'],['Withdrawn members','탈퇴회원 리스트','탈퇴회원 리스트'],['OTP history','구글 OTP 히스토리','구글 OTP 히스토리'],['KOL','제휴사 광고','제휴사 광고'],['Country code','사용자 접속 국가 코드 정보','사용자 접속 국가 코드 정보']]],
 ['Account','Account','Account',[['Account List','Account List','계정 리스트'],['Linking Management','Linking Management','연동 관리'],['Manual Linking Application','Manual Linking Application','연동 신청 수동관리'],['Ownership Verification','Ownership Verification','소유 확인'],['Ownership Verification Restrictions','Ownership Verification Restrictions','소유 확인 제한 내역'],['Boost','Boost','부스트'],['Bitget Boost','Bitget Boost','비트겟 부스트'],['UID Exception','UID Exception','UID 예외 처리']]],
 ['Cashback','Cashback','캐시백',[['History Status','Cashback History Status','내역 현황'],['Challenge Status','Challenge Status','챌린지 현황'],['Guest Manual Cashback','Guest Manual Cashback','비회원 수동 캐시백'],['Member Manual Cashback','Member Manual Cashback','회원 수동 캐시백'],['Total History','Total History','전체 내역'],['Invitation reward payout','초대 리워드 출금','초대 리워드 출금'],['New member challenge','신규 회원 캐시백 챌린지','신규 회원 캐시백 챌린지'],['Existing member challenge','기존 회원 캐시백 챌린지','기존 회원 캐시백 챌린지'],['Cashback Pre-Settlement','Cashback Pre-Settlement','캐시백 미리 정산'],['STG','STG 캐시백','STG 캐시백']]],
 ['Cashback Products','Cashback Products','Cashback Products',[['Spending Estimate','Spending Estimate','Spending Estimate'],['DEX Landing Page','DEX Landing Page','DEX Landing Page']]],
 ['Exchange','Exchange','거래소',[['Exchange list','Exchange List','거래소 리스트'],['Referral','Exchange Referral Management','거래소 래퍼럴 관리'],['Exchange events','Exchange Event Management','거래소 이벤트 관리'],['TetherMax events','TetherMax Event Management','테더맥스 이벤트 관리'],['Exchange guide','Exchange Guide','거래소 가이드'],['Join restriction','Exchange Join Restriction Management','거래소 가입 제한 관리'],['Campaign personnel','Exchange Campaign Personnel','거래소 캠페인 인원'],['Promotion Visibility','Promotion Visibility','Promotion Visibility']]],
 ['Event','Event','이벤트',[['Event Reward Payment','Event Reward Payment','이벤트 리워드 지급'],['My Cashback Ranking','My Cashback Ranking','나의 캐시백 랭킹'],['Event reward reclaim','이벤트 리워드 회수','이벤트 리워드 회수'],['BTC price','비트코인 가격 맞추기','비트코인 가격 맞추기'],['Home benefit banner','홈 혜택 배너 관리','홈 혜택 배너 관리'],['Coin draw','코인 뽑기','코인 뽑기'],['Quiz event','퀴즈 이벤트','퀴즈 이벤트'],['Bitget dashboard','비트겟 캠페인 - 대시보드','비트겟 캠페인 - 대시보드'],['Bitget new','비트겟 캠페인 - 신규','비트겟 캠페인 - 신규'],['Bitget volume','비트겟 캠페인 - 거래량','비트겟 캠페인 - 거래량']]],
 ['Content','Content','콘텐츠',[]],
 ['Notice','Notice','공지',[['Urgent','긴급 공지','긴급 공지'],['General','일반 공지','일반 공지']]],
 ['SEO','SEO','SEO',[['SEO management','SEO 관리','SEO 관리']]],
 ['Push','Push','푸시',[['Manual push','수동 푸시','수동 푸시'],['Push history','수동 푸시 히스토리','수동 푸시 히스토리']]],
 ['Excel','Excel','엑셀',[['Upload','Upload','업로드'],['History','History','히스토리']]],
 ['Coupon','Coupon','쿠폰',[['Manual coupon send','Manual Coupon Send','수동 쿠폰 발송'],['Send history','수동 쿠폰 발송 히스토리','수동 쿠폰 발송 히스토리']]],
 ['App','App','앱',[['Voice','의견 남기기','의견 남기기']]],
 ['Email','Email','이메일',[['Campaign','이메일 캠페인','이메일 캠페인'],['Event notice email','이벤트 안내 이메일 전송','이벤트 안내 이메일 전송'],['Event notice history','이벤트 안내 이메일 전송 히스토리','이벤트 안내 이메일 전송 히스토리']]],
 ['Friend Invite','Friend Invite','친구 초대',[['Invite reward history','초대 리워드 내역','초대 리워드 내역'],['Partner performance','Affiliate Performance Management','제휴사 성과 관리'],['Withdrawal tree','출금 트리 - 초대 보상','출금 트리 - 초대 보상']]],
 ['VIP','VIP','VIP',[['VIP approve','VIP 승인/수동 지정','VIP 승인/수동 지정'],['VIP history','VIP 히스토리','VIP 히스토리']]],
 ['Design','Design','디자인',[['Home exchanges','홈 표시 거래소','홈 표시 거래소'],['Home ad banner','홈 광고 배너','홈 광고 배너'],['FAQ','FAQ','FAQ'],['App splash','앱 스플래시','앱 스플래시']]],
 ['Customized Service','Customized Service','맞춤형 서비스',[['Announce unlinked','회원 홈 어나운스 (연동 미완료)','회원 홈 어나운스 (연동 미완료)'],['Announce linked','회원 홈 어나운스 (연동 완료)','회원 홈 어나운스 (연동 완료)'],['Guest hero','비회원 홈 히어로 캠페인','비회원 홈 히어로 캠페인']]],
 ['Point','Point','포인트',[['Point management','포인트 관리','포인트 관리'],['Point lookup','포인트 조회','포인트 조회']]],
 ['League','League','리그/보드',[['Global League','글로벌 리그 목록','글로벌 리그 목록'],['League teams','글로벌 리그 팀 목록','글로벌 리그 팀 목록'],['MaxBoard','맥스보드 목록','맥스보드 목록']]],
 ['Admin','Admin','관리자',[['Accounts','계정 관리','계정 관리']]]];
function v22AdmShell(active,sub,title,actions,body){
 if(MODE!=='admin')return '';
 const lnb=`<div class="lnb"><div class="lg">∞ TetherMax <span class="sm" style="color:var(--lnbm)">Admin</span></div>${AD_MENU.map(([key,en,ko,subs])=>{const on=key===active;return `<div class="mi ${on?'on':''}">${T(en,ko)}${subs.length?`<span style="float:right;opacity:.4">${on?'⌄':'›'}</span>`:''}${key==='Cashback Products'?' <span class="bdg gy">NEW</span>':''}</div>${on?subs.map(([sk,se,sko])=>`<div class="sub ${sk===sub?'on':''}">${T(se,sko)}</div>`).join(''):''}`}).join('')}<div class="dv"></div></div>`;
 return `${lnb}<div class="ct"><div class="ct-h"><h2>${title}</h2><div class="ac">${actions||''}</div></div>${body}</div>`;
}
const adBtn=(t,cls='o',attrs='')=>`<span class="btn ${cls}" role="button" tabindex="0" ${attrs}>${t}</span>`;
const adBx=(title,body)=>`<div class="bx">${title?`<h3>${title}</h3>`:''}${body}</div>`;
const adTbl=(h,rows)=>`<div class="v21-table"><table class="t"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="${r._cls||''}">${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const adFilter=items=>`<div class="bx g"><div class="fr"><span class="fl">${T('Filter','필터')}</span>${items.map(x=>`<span class="sel">${x} ▾</span>`).join('')}</div></div>`;
const adWallet=(w,full=true)=>`<span class="mono">${esc(full?w:v22Short(w))}</span> <span class="v22-copy">⧉</span>`;
if(MODE==='admin'){
// ---------- 메뉴 구조 FA-025
// ---------- 권한 FA-026
// ---------- 편집 공통 FA-027
// ---------- 목록 공통 FA-028
// ---------- 내보내기 FA-029
// ---------- 거래소 목록 · 전역 순위 FA-033
function adRank(c){
 const order=['WOO X Pro','Bitget','Lighter','Binance','Bybit','Aster','OKX','MEXC','ApeX','Flipster','Gate','EdgeX'];
 const editing=['edit','keyboard'].includes(c);
 const rows=order.map((n,i)=>`<div class="li ${n==='Lighter'&&c==='inactive'?'v22-off':''}">${editing?'⠿ ':''}<span class="ava">${i+1}</span><span class="nm">${n}${n==='Lighter'&&c==='inactive'?' <span class="bdg gy">Inactive</span>':''}</span>${c==='keyboard'&&i===2?`<span class="am">${v22Btn('↑','sec sm')}${v22Btn('↓','sec sm')}<small>3 / 12</small></span>`:''}</div>`).join('');
 const foot={readonly:adBtn('Edit',''),edit:`${adBtn('Cancel')}${adBtn('Save','')}`,keyboard:`${adBtn('Cancel')}${adBtn('Save','')}`,saved:v22Note(T('Saved — renumbered 1..N with no gaps or duplicates.','저장 — 1..N 빈칸·중복 없이 재부여')),stale:v22Note(T('Rejected: the order changed since you opened it. The list was reloaded.','거부: 연 뒤 순서가 바뀜 — 목록 재로딩'),'warn'),inactive:'',leave:`<div class="dlg"><p>${T('Unsaved order — leave?','저장하지 않은 순서 — 나갈까요?')}</p><div class="row2">${v22Btn('Stay','sec')}${v22Btn('Leave')}</div></div>`}[c]||'';
 return v22AdmShell('Exchange','Exchange list',T('Exchange order','거래소 순위 수정'),'',adBx('',`<p class="sb">${T('One global 1..N order (test excluded). Read by: exchange list · service intro carousel · member link flow list · DEX Landing Page list · venue cards · /payback grid.','전역 1..N 하나(test 제외). 읽는 곳: 거래소 목록 · 서비스 소개 캐러셀 · 회원 연동 플로우 목록 · DEX Landing Page 리스트 · Venue 카드 · /payback 그리드')} ${`그룹 화면은 그룹 안 상대 순서(G-254)`}</p>${rows}${foot}`));
}
function adFeatured(c){
 return v22AdmShell('Exchange','Exchange list',T('Featured Exchange','주목할 거래소'),'',adBx('Exchange Selection',`${['Bitget','EdgeX','OKX'].map(n=>`<div class="li">⠿ <span class="nm">${n}<span class="sb">${T('Title/Content KO·EN required','한/영 제목·내용 필수')}</span></span></div>`).join('')}<p class="sb">${T('“Exchange list top banner” modal: unchanged (regression test) — the top banner of the CEX exchange list page only. The DEX overview promo banner has its own admin (Cashback Products › DEX Landing Page › DEX Overview Banner, REQ-735). “Popular events” modal: unchanged (regression test), DEX included (G-255).','「거래소 목록 상단 배너」 모달: 변경 없음(회귀 테스트) — CEX 거래소 목록 페이지 상단 배너 전용. DEX 개요 프로모션 배너는 전용 어드민(Cashback Products › DEX Landing Page › DEX 개요 배너, REQ-735). 「인기 이벤트」 모달: 변경 없음(회귀 테스트), DEX 포함(G-255)')}</p>`));
}
v22Register('ex/RANK',{group:'거래소',label:'거래소 순위 (전역 1..N)',states:[['readonly','열람 — 읽기 전용','REQ-527'],['edit','편집','REQ-526 · 527'],['keyboard','키보드 대체','REQ-527 · 489'],['saved','저장','REQ-527'],['stale','오래된 순서 저장 거부','REQ-485 · 527'],['inactive','비활성 파트너 회색','REQ-527'],['leave','미저장 이탈 경고','REQ-527']],render:adRank,fu:['FA-033']});
v22Register('ex/FEAT',{label:'주목할 거래소 모달',states:[['normal','Exchange Selection에 DEX','REQ-502 · G-255']],render:adFeatured,fu:['FA-033']});
v22Retire('ex/EX-7','ex/RANK');
}
