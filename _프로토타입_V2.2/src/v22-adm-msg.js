// ===== V2.2 · 백오피스 배치 A5 — 발송 · 초대 · 리그 · 보드 · 퀴즈 · 부스트 (FA-056 ~ 063) =====
if(MODE==='admin'){
const MW=SAMPLE_WALLET;
const chip=(t,on)=>`<span class="chip ${on?'on':''}" style="display:inline-block;border:1px solid #c9cddc;border-radius:14px;padding:3px 10px;margin:2px;font-size:12px;${on?'background:#2b2f45;color:#fff':''}">${t}</span> `;
// ---------- 수동 푸시 대상 (REQ-586 · 596)
function msPush(c){
 const dexOn=c==='dexAll';
 const b5=`<div class="li"><span class="nm">5 · ${T('Linked exchanges','연동한 거래소')} <small>${dexOn?'4':'0'} selected</small> ( )AND (●)OR</span></div><div>${chip('CEX 전체',c==='saved')}${['Bitget','OKX','Bybit','Binance'].map(n=>chip(n,c==='saved')).join('')}</div><div>${chip('DEX 전체',dexOn)}${['Lighter','ApeX','EdgeX','Aster'].map(n=>chip(n,dexOn)).join('')}</div><div>${chip(T('None','없음'),c==='none')} <span class="sb">${T('outside the CEX / DEX groups','CEX·DEX 그룹 밖')} — ${`없음 = CEX·DEX 어느 쪽도 연동 안 한 회원(G-399)`}</span></div><p class="sb">${T('Old “전체 선택” renamed to “CEX 전체” — saved conditions keep their current behaviour (no DEX). DEX is targeted only when explicitly checked.','기존 전체 선택 → CEX 전체로 개명, 기존 저장 조건 동작 그대로 고정(DEX 미포함). 일부러 체크해야만 DEX로 나감')} ${`그룹 간 OR 기본(G-302)`}</p>`;
 const blocks=`<div class="li"><span class="nm">1</span></div><div>${chip('[전체]',1)}${chip('[커미션 캐시백 이력 존재]')}${chip('[커미션 캐시백 이력 없음]')}</div><div class="li"><span class="nm">2 · 금액 구분 ▾ [최소금액]~[최대금액]</span></div><div class="li"><span class="nm">2-1 · ${T('Event reward — same format','이벤트 리워드 같은 형식')}</span></div><div class="li"><span class="nm">3</span></div><div>${chip('[전체]',1)}${chip('[출금 이력 있음]')}${chip('[출금 이력 없음]')}</div><div class="li"><span class="nm">4 · ${T('Last access date (unchanged)','최근 접속일(변경 없음)')}</span></div>${b5}<div class="li"><span class="nm">6 · 날짜 구분 ▾</span></div>`;
 const foot=`<div>${adBtn('[검색]')} ${adBtn('[초기화]')} <b>전송대상: ${c==='saved'?'8,120':dexOn?'2,064':'10,184'}명</b> ${adBtn('[대상 확정]','')}</div>${c==='saved'?v22Note(T('Re-sending a saved push: 0 DEX-only members included.','기존 저장 푸시 재발송 → DEX 회원 0명 포함')):''}`;
 return v22AdmShell('Push','Manual push','푸시 > 수동 푸시 > [대상 선택] > 푸시 선택','',adBx('',blocks+foot+`<p class="sb">${`날짜 구분의 DEX 기준일 = 연동일(G-303)`}</p><p class="sb">${T('Existing manual push screen — deep link dropdown: Cashback Landing page · DEX List page · DEX Detail page added; Exchange Detail page → CEX Detail page · Exchange List page → CEX List page renamed (REQ-590). Send languages unchanged.','기존 수동 푸시 화면 — 딥링크 드롭다운에 Cashback Landing page · DEX List page · DEX Detail page 추가, Exchange Detail page → CEX Detail page · Exchange List page → CEX List page 이름 변경(REQ-590). 발송 언어 입력은 변경 없음')}</p>`));
}
// ---------- 이메일 캠페인 (REQ-591 · 597)
function msMail(c){
 const steps='①본문 작성 ─ ②발송 대상 ─ ③대상 확인 ─ ④테스트 발송·컨펌 ─ ⑤발송';
 const ddl=`<select class="v22-input" style="width:auto"><optgroup label="${T('Range','범위')}"><option>CEX 전체</option><option ${c==='dex'?'selected':''}>DEX 전체</option></optgroup><optgroup label="CEX"><option>Bitget</option><option>OKX</option></optgroup><optgroup label="DEX"><option>Lighter</option><option>ApeX</option><option ${c==='normal'?'selected':''}>EdgeX</option><option>Aster</option></optgroup></select>`;
 return v22AdmShell('Email','Campaign','이메일 > 이메일 캠페인 > 새 이메일 캠페인 > ② 발송 대상 > [필터로 선택]','',adBx(`(DRAFT) ${steps}`,`<div>${chip('[필터로 선택]',1)}${chip('[엑셀 업로드]',c==='excel')}</div><p class="sb">필터는 모두 AND 조건으로 결합돼요.</p><div class="li"><span class="nm">[누적 커미션 ▾] [≥ ▾] [값을 입력하세요]</span></div><div class="li"><span class="nm">[거래소 ▾] [= ▾] ${ddl}</span></div>${adBtn('[+ 필터 추가]')}<div>${adBtn('[이전]')} ${adBtn('[다음]','')}</div>${c==='saved'?v22Note(T('Reusing a saved CEX campaign does not expand it to DEX — DEX members not included.','저장된 CEX 캠페인 재사용 → DEX로 자동 확장되지 않음, DEX 회원 미포함')):''}${c==='excel'?`<p class="sb">${T('Excel upload with wallet addresses','엑셀 업로드 지갑')}: ${`지갑 주소(전체) 허용(G-306)`}</p>`:''}<p class="sb">${T('Separate from push (not a shared component): key–operator–value dynamic rows, single dropdown, all AND.','푸시와 별개(공용 컴포넌트 아님): 키-연산자-값 동적 행, 단일 드롭다운, 전부 AND')} ${`누적 커미션은 CEX·DEX 합산(G-305)`} · ${`거래소 복수 선택 허용(G-306)`}</p>`));
}
function msEvMail(c){
 return v22AdmShell('Email','Event notice email',T('Event notice email — history','이벤트 안내 이메일 — 발송 이력'),'',adBx('',adTbl(['No.','Status','Send Date',"Recipient's Linked Exchanges",'Event List','Admin'],[[2,'Sent','2026-11-24','EdgeX, Aster','EdgeX first trade event','admin_kim'],[1,'Sent','2026-11-20','Bitget, OKX','Bitget volume event','admin_lee']])+`<p class="sb">${T('DEX sends recorded in the same history; DEX names in the recipients’ linked exchanges. No DEX event-reward-promise warning (BEC-MSG-7).','DEX 대상 발송도 같은 이력, 수신자 연동 거래소 칸에 DEX 이름. DEX 이벤트 리워드 약속 금지 경고(BEC-MSG-7)는 두지 않음')} ${`이벤트 메일 언어 = 회원 언어 설정, 없으면 한국어(G-282)`}</p>`));
}
// ---------- 쿠폰 발송 (REQ-593)
function msCoupon(c){
 const ck=(n,on)=>`<label class="v22-chk" style="display:inline-block;margin-right:10px"><input type="checkbox" ${on?'checked':''}> ${n}</label>`;
 const range=`<input class="v22-input" style="width:140px;display:inline-block"> ~ <input class="v22-input" style="width:140px;display:inline-block">`;
 const cond=(no,label,body)=>`<div class="li"><span class="nm">${no} · ${label}</span></div><div style="margin:4px 0 10px">${body}</div>`;
 const ex=['Bitget','OKX','Bybit','Binance','Lighter','ApeX','EdgeX','Aster'];
 const body=cond('1',T('Withdrawal history','출금 이력'),chip(T('Commission payback history exists','커미션 페이백 이력 존재'))+chip(T('No commission payback history','커미션 페이백 이력 없음')))
  +cond('2',T('Sign-up date','가입일'),`<input class="v22-input" style="width:140px;display:inline-block" placeholder="${T('Start','시작')}"> ~ <input class="v22-input" style="width:140px;display:inline-block" placeholder="${T('End','종료')}">`)
  +cond('3',T('Average withdrawal amount per time','1회 평균 출금 금액'),range)
  +cond('4',T('Commission payback amount','커미션 페이백 금액 구분'),range)
  +cond('4-2',T('Event reward amount','이벤트 리워드 금액 구분'),range)
  +cond('5',T('Linked exchanges','연동한 거래소'),ck(T('Select all','전체 선택'))+ex.map(n=>ck(n,c==='dex'&&n==='EdgeX')).join('')+ck(T('Not linked','미연동')))
  +`<div>${adBtn(T('Search','검색'),'')} ${adBtn(T('Reset','초기화'))}</div>`;
 return v22AdmShell('Coupon','Manual coupon send','Manual Coupon Send','',adBx('',`<div class="v22-empty">${T('No registered coupons','등록된 쿠폰이 없습니다')} ${adBtn(T('Register coupon','쿠폰 등록'))}</div>`)+adBx('',body+`<p class="sb">${T('Existing screen as is — DEX 4 exchanges added to condition 5 (members linked to that DEX).','기존 화면 그대로 — 조건 5 연동한 거래소에 DEX 4곳 추가(선택 시 그 DEX 연동 회원)')}</p>`));
}
function msPoint(c){
 const modal=c==='manage'?adDlg(T('Point rates — EdgeX','포인트 적립률 — EdgeX'),`<div class="row2">${adFld(T('Cashback commission','캐시백 커미션'),'')}${adFld(T('Event reward','이벤트 리워드'),'')}</div><div class="row2">${adFld(T('Upline general account TP','상위 일반 계정 TP'),'')}${adFld(T('Upline partner TP','상위 파트너 TP'),'')}</div><p class="sb">${T('Unset = 0. Existing CEX input/validation unchanged; no DEX-specific limits.','미설정 0. 기존 CEX 입력·검증 그대로, DEX 전용 입력 제한 없음')}</p>`,v22Btn('Cancel','sec')+v22Btn(T('Save','저장'))):'';
 const feat=c==='featured'?adBx(T('Highlighted exchange (one)','강조할 거래소(한 곳)'),adSel(T('Exchange','거래소'),'EdgeX',['Bitget','OKX','ApeX','EdgeX','Aster'])):'';
 return v22AdmShell('Point','Point management',T('Point management','포인트 관리'),'',modal+feat+adBx('',adTbl(['Exchange Type',T('Exchange','거래소'),T('Cashback commission','캐시백 커미션'),T('Event reward','이벤트 리워드'),T('Upline general TP','상위 일반 계정 TP'),T('Upline partner TP','상위 파트너 TP'),''],[['CEX','Bitget','10%','5%','2%','3%',adBtn(T('Manage','관리'))],['DEX','EdgeX','0','0','0','0',adBtn(T('Manage','관리'))]])));
}
// ---------- 글로벌 리그 (REQ-601 · 602)
function lgCreate(c){
 const miss=c==='missing';
 const form=`${adSel(T('Operating exchange','운영 거래소'),c==='normal'||c==='confirm'?'EdgeX':'',['','Bitget','OKX','Lighter','ApeX','EdgeX','Aster'],{req:1,err:miss?T('Select an exchange.','거래소를 선택하세요.'):'',hint:T('One league = one exchange. Score = commission cashback.','리그 1개 = 거래소 1개. 점수는 커미션 캐시백')+' '+`리그 URL의 DEX 값 = 슬러그 apex · edgex · aster(G-398)`})}<div class="row2">${adFld(T('Title (KO/EN, 50)','제목(한/영, 50자)'),miss?'':'EdgeX 11월 리그',{req:1,err:miss?T('Required.','필수 입력'):''})}${adFld(T('Subtitle (KO/EN, 50)','부제(한/영, 50자)'),'')}</div><div class="row2">${adFld(T('Banner (5MB WEBP)','배너(5MB WEBP)'),'league.webp')}${adFld(T('Prize per rank','순위별 상금'),'1st 100 · 2nd 50')}</div>${adFld(T('Periods P0~P6 (1~60 days, start 00:00 UTC)','기간 P0~P6(1~60일, 00:00 UTC 시작)'),'P0 2026-12-01 ~ 12-07')}<div class="row2">${adFld(T('OG image (KO/EN, 5MB WEBP)','OG 이미지(한/영, 5MB WEBP)'),'')}${adFld(T('SEO title (KO ≤35 / EN ≤60)','SEO 타이틀(한 ≤ 35자 / 영 ≤ 60자)'),'')}</div>${adFld(T('SEO description (KO ≤70 / EN ≤140)','SEO 설명(한 ≤ 70자 / 영 ≤ 140자)'),'')}<p class="sb">${T('After creation only Title · Subtitle · banner · OG · SEO can be edited. Permission Master/Operator/PM. List 20 per page.','생성 후 Title·Subtitle·배너·OG·SEO만 수정. 권한 Master/Operator/PM. 목록 20개')}</p>`;
 return v22AdmShell('League','Global League',T('Create global league','글로벌 리그 생성'),adBtn(T('Register','등록'),''),(miss?`<div class="dlg"><p>${T('Required fields are missing.','필수 항목이 비어 있습니다.')}</p>${v22Btn('OK')}</div>`:'')+(c==='confirm'?adDlg('',`<p>Do you wish to register the league as is?</p>`,v22Btn('Cancel','sec')+v22Btn('OK')):'')+adBx('',form));
}
function lgPart(c){
 return v22AdmShell('League','Global League',T('League participants (2Depth)','리그 참가자 조회 (2Depth)'),'',adFilter(['Participating Account: '+(c==='search'?MW:'')])+adBx('',adTbl(['#','Participating Account','Exchange',T('Score (commission cashback)','점수(커미션 캐시백)')],[[1,`<span class="mono">${esc(MW)}</span>`,'EdgeX','30.00']])+`<p class="sb">${T('Participating UID → Participating Account (full wallet). The 20-character search limit is lifted so a 42-character address can be searched.','Participating UID → Participating Account(지갑 주소 전체). 텍스트 검색 20자 한도 해제 — 42자 지갑 검색')} ${`(G-385)`}</p>`)+(c==='abuse'?adBx(T('Abuse handling','어뷰징 처리'),adTbl(['Participating Account','Team total cashback'],[[`<span class="mono">${esc(MW)}</span>`,'30.00']])):''));
}
// ---------- 맥스보드 (REQ-603 ~ 605)
function bdList(c){
 const dex=c!=='cex';
 const W8=t=>dex?t.replace(/(^|[^T])UID/g,'$1지갑'):t;const L=[W8('참여 UID'),'연속 칸 활성화 수',W8('반영 UID 수'),W8('참여 UID(전체)'),W8('TUID, UID')];
 return v22AdmShell('League','MaxBoard','리그/보드 > 맥스보드 목록',c==='cs'?'':adBtn(T('Create','생성'),''),adFilter([T('Exchange','거래소')+': '+(dex?'EdgeX':'Bitget')+' '+`(그룹 드롭다운, G-319)`])+adBx('',adTbl([L[0],L[1],T('Status','상태'),T('Total cashback','총 캐시백')],[[dex?`<span class="mono">${esc(MW)}</span>`:'UID 123456789','5',c==='ownReset'?'초기화(소유권 이전)':'참여 중','30.00'],[dex?`<span class="mono">${esc(SAMPLE_WALLET2)}</span>`:'UID 987654321','2','소멸(이슈 UID)','0.00']])+`<p class="sb">${T('Search','검색')}: ${L[4]} · ${L[2]} · ${L[3]} · ${T('DEX boards use wallet labels','DEX 보드 라벨은 지갑')}. ${T('Status labels — same 4 as CEX','상태 라벨 — CEX와 같은 4종')}: 초기화(소유권 이전) · 초기화(이슈 UID) · 소멸(소유권 이전) · 소멸(이슈 UID). ${T('Leaderboard','리더보드')}: 총 캐시백 · ${T('Batch tab','배치 탭')}: 반영 캐시백.</p>${c==='cs'?`<p class="sb">${T('CS: view only.','CS: 조회만')}</p>`:''}`));
}
function bdCreate(c){
 return v22AdmShell('League','MaxBoard',T('Create MaxBoard','맥스보드 빙고판 생성'),adBtn(T('Register','등록'),''),adBx('',`${adSel(T('Exchange','거래소'),'EdgeX',['Bitget','OKX','ApeX','EdgeX','Aster'],{hint:T('One board = one exchange. Options from GET /api/admin/maxboard/exchanges (API-115) — ApeX · EdgeX · Aster; Lighter on hold.','빙고판 1개 = 거래소 1곳. GET /api/admin/maxboard/exchanges(API-115) — ApeX·EdgeX·Aster, Lighter 보류')+' '+`Lighter는 목록에서 뺌(G-317)`+' · '+`code LIGHTER · APEX · EDGEX · ASTER(G-318)`})}${adFld(T('Cells · rewards','칸 · 리워드'),'',{hint:`운영 입력 — 보드 등록 시 운영팀이 정함(G-325)`})}${adFld(T('Streak cells N','연속 칸 N'),c==='streak'?'8':'5',{err:c==='streak'?'STREAK_DAYS_EXCEED_PERIOD':'',hint:T('Server: N ≤ participation days; ops guide: N ≤ days − 1.','서버 검증 N ≤ 참여 기간 일수, 운영 가이드 권고 N ≤ 참여 기간 일수 − 1')+' '+`(G-391)`})}<p class="sb">${T('Exchange, ranking, period, cells and rewards cannot be edited after registration. Overlapping periods for the same exchange are not blocked by the system — avoid by operating rule. Keep the max reward per person within TetherMax’s share.','거래소·랭킹·기간·칸·리워드는 등록 후 수정 불가. 같은 거래소 기간 중복은 시스템이 막지 않으므로 운영 원칙으로 겹치지 않게. 1인 최대 리워드가 테더맥스 몫을 넘지 않게 설정')}</p>`));
}
function bdBatch(c){
 const pop=c==='recover'?adDlg(T('Re-apply batch','배치 재반영'),`<p>batchDate 2026-11-23 — ${T('source','원천')}: 테더맥스 캐시백 원장(파트너 원장 수신분)</p>`):c==='noSource'?v22Note('BATCH_SOURCE_NOT_FOUND — 파트너 원장을 다시 받아 채운 뒤 재시도','error'):'';
 return v22AdmShell('League','MaxBoard',T('MaxBoard — batch tab (EdgeX)','맥스보드 — 배치 탭 (EdgeX)'),'',pop+adBx('',adTbl(['batchDate','반영 지갑 수','반영 캐시백',T('Status','상태'),''],[['2026-11-24','812','2,410.00','OK',adBtn(T('Re-apply','재반영'))],['2026-11-23','—','—',c==='pending'?`원장 미완료 — 넘긴 반영일 표시(G-389)`:'OK',adBtn(T('Re-apply','재반영'))]])+`<p class="sb">${T('DEX re-apply assumes the partner ledger is fetched again to refill the DB; no source → BATCH_SOURCE_NOT_FOUND.','DEX 보드 batchDate 재반영은 파트너 원장을 다시 받아 DB를 채우는 경로 전제, 원천 없으면 BATCH_SOURCE_NOT_FOUND')}</p>`));
}
// ---------- 퀴즈 (REQ-606)
function qzAdmin(c){
 return v22AdmShell('Event','Quiz event',T('Quiz admin','퀴즈 어드민'),c==='cs'?'':adBtn(T('Register','등록'),''),adBx('',`${adSel('Exchange',c==='edit'?'EdgeX':'EdgeX',['Bitget','OKX','ApeX','EdgeX','Aster'],{ro:c==='edit'||c==='cs',hint:T('Not editable after registration; one exchange at a time.','등록 후 수정 불가, 한 번에 한 거래소')})}${adTbl([T('Score','점수'),T('Reward step amount (USDT)','보상 단계 금액(USDT)')],[['0',''],['1','1.00'],['2','3.00']])}<p class="sb">${T('Existing rules unchanged: wrong answers 10 per TUID per UTC day · quiz coupon 30 days · pre-announcement ≥ 1 day · shown 7 days after end · total ≤ 90 days · register/edit Master/Operator/PM, view CS.','기존 규칙 그대로: 오답 TUID당 UTC일 10회 · 퀴즈 쿠폰 30일 · 사전 공개 최소 1일 · 종료 후 7일 노출 · 합계 최대 90일 · 등록·수정 Master/Operator/PM, 조회 CS')}</p>`));
}
// ---------- 부스트 적용 거래소 (REQ-607)
function bsAdmin(c){
 return v22AdmShell('Account','Boost',T('Boost — applied exchanges','부스트 적용 거래소'),adBtn(T('Save','저장'),''),adBx('',`<div>${['Bitget','OKX','Bybit'].map(n=>chip(n,['OKX'].includes(n))).join('')}</div><p class="sb">${T('Unchanged existing screen — CEX only. Boost does not cover DEX in this release (decision N7).','기존 화면 그대로 — CEX만. 부스트는 이번 범위에서 DEX를 다루지 않음(결정 N7)')}</p>`));
}
const R=(k,o)=>v22Register(k,o);
R('sd/SD-1',{group:'발송',label:'수동 푸시 대상',states:[['normal','블록 1~6 · DEX 그룹','REQ-586 · 596'],['dexAll','DEX 전체 체크','REQ-586'],['saved','기존 저장 조건 재발송 — DEX 0','REQ-586'],['none','없음 칩','REQ-586 · G-399']],render:msPush,fu:['FA-056']});
R('sd/SD-2',{label:'이메일 캠페인 대상',states:[['normal','필터로 선택 — DEX 그룹','REQ-591 · 597'],['dex','DEX 전체 범위','REQ-591'],['saved','저장된 CEX 캠페인 재사용','REQ-591'],['excel','엑셀 업로드','G-306']],render:msMail,fu:['FA-057']});
R('sd/SD-3',{label:'이벤트 안내 이메일 이력',states:[['normal','DEX 대상 발송 이력','REQ-592 · G-282']],render:msEvMail,fu:['FA-057']});
R('cp/CP-1',{group:'쿠폰',label:'수동 쿠폰 발송',states:[['normal','기존 화면 — 연동한 거래소에 DEX','REQ-593'],['dex','EdgeX 선택','REQ-593']],render:msCoupon,fu:['FA-058']});
R('pt/PT-1',{group:'포인트',label:'포인트 관리',states:[['normal','CEX·DEX 목록','REQ-600'],['manage','적립률 4필드 모달','REQ-600'],['featured','강조할 거래소','REQ-600']],render:msPoint,fu:['FA-059']});
R('lg/LG-1',{group:'글로벌 리그',label:'글로벌 리그 생성',states:[['normal','운영 거래소에 DEX','REQ-601 · G-398'],['missing','누락 — 알럿 + 빨간 안내','REQ-601'],['confirm','등록 확인 팝업','REQ-601']],render:lgCreate,fu:['FA-060']});
R('lg/PART',{label:'리그 참가자 조회',states:[['normal','Participating Account','REQ-602'],['search','42자 주소 검색','REQ-602 · G-385'],['abuse','어뷰징 — Team total cashback','REQ-602']],render:lgPart,fu:['FA-060']});
R('bd/LIST',{group:'맥스보드',label:'맥스보드 목록',states:[['normal','DEX 보드 — 지갑 라벨','REQ-603 · G-320'],['cex','CEX 보드','REQ-603'],['ownReset','초기화(소유권 이전)','REQ-603'],['cs','CS 조회만','REQ-603']],render:bdList,fu:['FA-061']});
R('bd/LG-2',{label:'맥스보드 빙고판 생성',states:[['normal','DEX 거래소 선택','REQ-604 · G-317 · G-318 · G-325'],['streak','STREAK_DAYS_EXCEED_PERIOD','REQ-605 · G-391']],render:bdCreate,fu:['FA-061']});
R('bd/BATCH',{label:'맥스보드 배치·복구',states:[['normal','배치 탭','REQ-605'],['recover','복구 팝업 — 파트너 원장 수신분','REQ-605'],['noSource','BATCH_SOURCE_NOT_FOUND','REQ-605'],['pending','원장 미완료 날','G-389']],render:bdBatch,fu:['FA-061']});
R('dx/QZ',{label:'퀴즈 어드민',states:[['normal','Exchange에 DEX · 0/1/2 단계','REQ-606'],['edit','등록 후 — Exchange 수정 불가','REQ-606'],['cs','CS 조회','REQ-606']],render:qzAdmin,fu:['FA-062','FA-021']});
R('ac/BSTX',{label:'부스트 적용 거래소 (DEX 범위 밖)',states:[['normal','기존 화면 그대로 — CEX만','N7']],render:bsAdmin,fu:[]});
}
