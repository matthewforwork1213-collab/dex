// ===== V2.2 · 백오피스 배치 A3 — 회원 · 제휴사 · Account (FA-042 ~ 047) =====
if(MODE==='admin'){
const W1=SAMPLE_WALLET,W2=SAMPLE_WALLET2;
const STAT7=['소유 확인중','연동 시도중','이슈','연동 완료','연동 실패','소유 확인 실패','연동 해제'];
const fullW=w=>`<span class="mono">${esc(w)}</span> <span class="v22-copy" title="${T('Copy full address','전체 주소 복사')}">⧉</span>`;
const shortW=w=>`<span class="mono">${esc(v22Short(w))}</span> <span class="v22-copy" title="${T('Copy full address','전체 주소 복사')}">⧉</span>`;
// ---------- MB-1 회원 리스트 (REQ-537 · 538)
function mbList(c){
 const h=[T('Member No.','회원번호'),T('Grade','등급'),T('Email','이메일'),T('Linked accounts','연동계정수'),T('Current cashback balance','현재 캐시백 잔여액'),T('Accumulated cashback balance','누적 캐시백 잔여액'),T('Remaining cashback (period)','남은 캐시백(기간 적용)'),T('Accumulated cashback (period)','누적 캐시백(기간 적용)')];
 const rows=[['10233','U','k***@gmail.com','4','151.20','512.40','140.00','498.10'],['10871','U','p***@naver.com','1','12.40','12.40','12.40','12.40'],['10012','A','a***@tethermax.io','3','40.00','880.00','20.00','300.00']];
 return v22AdmShell('Member Management','Member list',T('Member list','회원 리스트'),adBtn(T('Excel download','엑셀 다운로드')),adBx('',adTbl(h,rows.map(r=>[`<a href="#" class="lnk">${r[0]}</a>`,...r.slice(1)]))+`<p class="sb">${T('Existing screen as is. Linked accounts = one count of CEX UIDs and DEX wallets together (G-237). The four amounts sum CEX + DEX under the same definition (USDT).','기존 화면 그대로. 연동계정수 = CEX UID·DEX 지갑을 구분하지 않은 계정 수 하나(G-237). 4개 금액은 CEX·DEX 동일 정의 합산(USDT)')}</p>`));
}
// ---------- 회원번호 모달 · 연동 계정 모달 (REQ-539 · 540)
function mbModal(c){
 const rows=[['Bitget','123456789','52.00','14.00','38.00','3.00'],['EdgeX',fullW(W1),'300.00','140.00','160.00','5.00'],['Aster',fullW(W2),'3.20','3.20','0.00','0.00']];
 const sum=['<b>'+T('Total','합계')+'</b>','','355.20','157.20','198.00','8.00'];
 return v22AdmShell('Member Management','Member list',T('Member list','회원 리스트'),'',adDlg(T('Member 10233','회원 10233'),adTbl([T('Exchange','거래소'),'UID',T('Accumulated cashback','누적 캐시백'),T('Remaining cashback','잔여 캐시백'),T('Withdrawn cashback','출금 캐시백'),T('Accumulated event reward','누적 이벤트 리워드')],[...rows,sum])+`<p class="sb">${T('Existing member-number modal — DEX rows added; the UID column shows the full wallet address. Received = withdrawn from TetherMax, Remaining = TetherMax balance (same for DEX).','기존 회원번호 모달 — DEX 행 추가, UID 열에 지갑 전체 주소. Received = 테더맥스에서 출금한 금액, Remaining = 테더맥스 잔액(DEX도 같음)')}</p>`,v22Btn('Close','sec')));
}
// ---------- 회원 상세 Linked Accounts (REQ-541 · 542)
// ---------- 제휴사 (REQ-543 ~ 546) — 리워드 지급 계정 = 제휴사 본인의 활성 연동 거래 계정(CEX UID 또는 DEX 지갑, G-056)
function paList(c){
 const rows=[['10012','alpha','30%','ALPHA','Bitget','55501180'],['10087','beta','25%','BETA','EdgeX',fullW(W1)]];
 const v=c==='dex'?rows.filter(r=>r[4]==='EdgeX'):rows;
 return v22AdmShell('Member Management','Partners',T('Partners','제휴사'),adBtn(T('Register partner','제휴사 등록'),''),adFilter([`${T('Exchange (UID search)','거래소(UID 검색)')}: ${c==='dex'?'EdgeX':T('All','전체')} — ${T('CEX · DEX groups','CEX · DEX 그룹')}`])+adBx('',adTbl([T('Member No.','회원번호'),T('Nickname','별명'),'commissionRate','referralCode',T('Reward withdrawal exchange','리워드 출금 거래소'),T('Reward withdrawal UID','리워드 출금 UID'),''],v.map(r=>[...r,adBtn(T('Downline','하부 내역'))]))+`<p class="sb">${T('Reward withdrawal exchange / UID include DEX: a DEX row shows the full wallet address (copy = full address). The “Exchange (UID search)” filter includes DEX (group rule). Payout account = the partner’s own active linked trading account — a CEX UID or a DEX wallet (G-056).','리워드 출금 거래소·UID에 DEX 포함 — DEX 행은 지갑 전체 주소(복사 = 전체 주소). 거래소(UID 검색) 필터도 DEX 포함(그룹 규칙). 지급 계정 = 제휴사 본인의 활성 연동 거래 계정 — CEX UID 또는 DEX 지갑(G-056)')}</p>`));
}
function paReg(c){
 const dex=c==='dex'||c==='otherWallet';
 const err=c==='otherWallet'?v22Note(T('400 VALIDATION_ERROR — the payout account must be this partner’s own active linked account (another member’s, unlinked or broker accounts are rejected).','400 VALIDATION_ERROR — 지급 계정은 이 제휴사 본인의 활성 연동 계정이어야 합니다(다른 회원 계정·해제된 계정·브로커 계정 거부).'),'error'):'';
 const acct=dex?adFld(T('Wallet address','지갑 주소'),c==='otherWallet'?SAMPLE_WALLET2:W1,{hint:T('Full address of the partner’s own linked DEX wallet.','제휴사 본인이 연동한 DEX 지갑의 전체 주소'),err:c==='otherWallet'?T('Not this partner’s linked wallet.','이 제휴사가 연동한 지갑이 아닙니다.'):''}):adFld(T('Exchange UID','거래소 UID'),'55501180');
 return v22AdmShell('Member Management','Partners',T('Partners','제휴사'),'',adDlg(T('Register partner','제휴사 등록'),`${err}<div class="row2">${adFld(T('Member No.','회원번호'),'10012',{req:1})}${adFld(T('Parent partner type / email','상위 파트너 타입/이메일'),'A / a***@tethermax.io')}</div><div class="row2">${adFld('commissionRate','30',{req:1})}${adFld('referralCode','ALPHA',{req:1})}</div><div class="row2">${adSel(T('Exchange name','거래소명'),dex?'EdgeX':'Bitget',['Bitget','OKX','Bybit','Binance','ApeX','EdgeX','Aster'],{hint:T('All active CEX and DEX exchanges.','CEX·DEX 활성 거래소 전부')})}${acct}</div><div class="row2">${adFld(T('Nickname','별명'),'alpha')}${adFld(T('Note','비고'),'')}</div><p class="sb">${T('Picking a DEX asks for the wallet address (full) instead of the exchange UID. The server accepts only the partner’s own active linked account.','DEX를 고르면 거래소 UID 대신 지갑 주소(전체)를 입력받음. 서버는 제휴사 본인의 활성 연동 계정만 받음')}</p>`,v22Btn('Cancel','sec')+v22Btn(T('Register','등록'))));
}
function paDown(c){
 const all=[['T-55102','CEX','Bitget','UID 55501180','12.00','0.00','10.00'],['T-55340','DEX','EdgeX',fullW(W1),'8.40','2.00','0.00']];
 const v=c==='dex'?all.filter(r=>r[1]==='DEX'):all;
 return v22AdmShell('Member Management','Partners',T('Partner downline — alpha','제휴사 하부 내역 — alpha'),'',adFilter([T('Type','유형')+': '+(c==='dex'?'DEX':T('All','전체'))+' (전체 / CEX / DEX)'])+adBx('',adTbl(['TetherMax UID','Exchange Type','Exchange','UID / Wallet address',T('Cashback','캐시백'),T('Event reward','이벤트 리워드'),T('Accumulated withdrawals','누적 출금')],v)+(c==='zero'?`<p class="sb">${T('Margin 0 explanation','마진 0 설명 문구')}: ${`두지 않음 — 0을 그대로 표시(G-057)`}</p>`:'')+`<p class="sb">${T('DEX included in cashback, event rewards and accumulated withdrawals; full wallet address. The “초대 리워드 대상 아님” label is not used.','캐시백·이벤트 리워드·누적 출금에 DEX 포함, 지갑 전체 주소. 「초대 리워드 대상 아님」 표기를 쓰지 않음')}</p>`));
}
function paPerf(c){
 return v22AdmShell('Friend Invite','Partner performance','Affiliate Performance Management','',adBx('',adTbl(['TUID','Parent Account','Partner Nickname','Account Type','Invite Code','Reward Rate','Direct Subordinate Count','Actual Received Amount','Potential Received Amount','Received Efficiency'],[['T-10012','—','alpha','A','ALPHA','30%','12','120.00','160.00','75.0%']])+`<p class="sb">${T('Existing screen as is — DEX downline results are included in the same formula (G-239).','기존 화면 그대로 — DEX 하위 실적도 같은 산식에 포함(G-239)')}</p>`));
}
// ---------- AC-1 Account List (REQ-549 ~ 553)
function acList(c){
 const isW=['wallet','invalid','partial','empty'].includes(c);
 const q={wallet:W1,invalid:'0X5290…',partial:'0x5290a1',empty:'   '}[c]||'';
 const err={invalid:'Invalid address',partial:'Invalid address',empty:'Empty address'}[c]||'';
 const filt=`<div class="bx g"><div class="fr"><span class="fl">${T('Filter','필터')}</span>${adSel('Category',isW?'Wallet Address':'TUID',['TUID',T('Email','이메일'),'UID','Wallet Address'])}${adSel('Exchange (UID Search)',isW?'EdgeX':'Bitget',isW?['Lighter','ApeX','EdgeX','Aster']:['Bitget','OKX','Bybit'])}${adFld(T('Search','검색어'),q,{err})}${adSel('Exchange Type',c==='dex'?'DEX':'전체',['전체','CEX','DEX'])}<span class="sel">Integration Status Y/N ▾</span><span class="sel">Ownership Y/N ▾</span><span class="sel">Issue ▾</span><span class="sel">Cashback Period ▾</span><span class="sel">Created Date ▾</span><span class="sel">Sort ▾</span></div></div>`;
 const H=['No.','Integration/Verification','Exchange Type','Exchange','UID / Wallet address','TetherMax UID','Accumulated Cashback (USDT)','Remaining Cashback (USDT)','Received Cashback (USDT)','Accumulated Cashback (Period Applied)','Remaining Cashback (Period Applied)','Received Cashback (Period Applied)','Issue','Created Date','Modification Date'];
 const R=[[1,'Y / Y','CEX','Bitget','123456789','T-10233','52.00','14.00','38.00','20.00','14.00','6.00','—','2026-05-02','2026-11-20'],[2,'Y / N','DEX','EdgeX',fullW(W1),'T-10233','300.00','140.00','160.00','40.00','40.00','0.00','—','2026-10-30','2026-11-25'],[3,'Y / N','DEX','Lighter',fullW(W2),'T-10871','0.00','0.00','0.00','0.00','0.00','0.00','—','2026-11-10','2026-11-10'],[4,'Y / N','DEX','ApeX',fullW('0xde70a1c4b9e2f03d5a6b7c8d9e0f1a2b3c4dfb77'),'T-10233','14.00','14.00','0.00','14.00','14.00','0.00','—','2026-11-20','2026-11-24'],[5,'Y / N','DEX','Aster',fullW('0x7a3fd4c1b2a3f4e5d6c7b8a9f0e1d2c3b4a551e9'),'T-10233','3.20','3.20','0.00','3.20','3.20','0.00','—','2026-11-21','2026-11-24']];
 let rows=R;if(c==='dex')rows=R.filter(r=>r[2]==='DEX');if(c==='wallet')rows=[R[1]];
 const head=err?`<p class="sb">${T('Validation error — not “No results”. Wallet search: full value only, trimmed, format-checked; empty/whitespace is not searched.','검증 오류 — 「결과 없음」이 아님. 지갑 검색은 전체 값만, 앞뒤 공백 제거, 형식 검증, 빈 값·공백이면 검색하지 않음')}</p>`:`<p><b>${rows.length}</b> ${T('results','건')} · Accumulated Cashback (Period Applied) ${T('total','합계')}: <b>${c==='dex'?'57.20':'77.20'} USDT</b></p>`;
 return v22AdmShell('Account','Account List','Account List',adBtn(T('Excel download','엑셀 다운로드')),filt+adBx('',head+(err?'':adTbl(H,rows))+`<p class="sb">${T('Existing list as is — DEX rows with the full wallet address in the UID / Wallet address column (G-238); Category gets Wallet Address. Received = withdrawn from TetherMax; Remaining = TetherMax balance.','기존 목록 그대로 — DEX 행은 UID / Wallet address 열에 지갑 전체 주소(G-238), Category에 Wallet Address 추가. Received = 테더맥스에서 출금한 금액, Remaining = 테더맥스 잔액')}</p>`));
}
// ---------- UID 예외 (REQ-564)
function acExc(c){
 const dex=c!=='cex';
 return v22AdmShell('Account','UID Exception','UID Exception',adBtn(T('Register','등록'),''),adDlg(T('Register exception','예외 등록'),`${adSel(T('Type','유형'),T('Cashback restriction','캐시백 제한'),[T('Cashback restriction','캐시백 제한'),T('DB registration restriction','DB 등록 제한')])}${adSel('Exchange List',dex?'EdgeX':'Bitget',['Bitget','OKX','ApeX','EdgeX','Aster'])}${dex?adFld(T('Wallet address','지갑 주소'),W1,{req:1}):adFld('UID','12345678',{req:1})}${adFld(T('Note (max 500)','메모(최대 500자)'),'',{hint:T('After registration only the note can be edited. One per exchange (unique).','등록 후 note만 수정, 거래소별 unique 1건')})}<p class="sb">${T('Manual wallet registration vs automatic ledger exclusion (EdgeX level)','지갑 단위 수동 등록 vs 원장 자동 제외(EdgeX level)')}: ${`지갑 단위 수동 등록(CEX와 같은 방식, G-077)`} · ${T('ApeX missing account ID / restricted-IP trades as a status separate from Issue','ApeX 계정 ID 미반환·제한 IP 거래를 이슈와 별도 상태로')}: ${`이슈 지갑을 별도 상태로(G-078)`}</p>`,v22Btn('Cancel','sec')+v22Btn(T('Register','등록'))));
}
// ---------- AC-2 소유 확인 (REQ-565) — 기존 어드민 「소유 확인」 화면 그대로. DEX 행은 UID 열에 지갑 전체 주소만 다름
const AC_OWN_ROWS=()=>[{no:2,uid:W1,dex:true,ex:'EdgeX',tuid:'T-12210',created:'2026-11-25 09:01 UTC',modified:'2026-11-25 09:01 UTC',file:'edgex_ownership.mp4',done:false,reason:''},{no:1,uid:'12345678',dex:false,ex:'Bitget',tuid:'T-10233',created:'2026-11-24 13:00 UTC',modified:'2026-11-24 13:06 UTC',file:'bitget_ownership.mp4',done:true,reason:''}];
function acOwnState(){if(!state.acOwn)state.acOwn={rows:AC_OWN_ROWS(),target:2,reason:''};return state.acOwn}
const acRed='style="background:#d33;border-color:#d33;color:#fff"';
const acChip=(t,on,attrs)=>`<span class="chip ${on?'on':''}" role="button" tabindex="0" ${attrs} style="display:inline-block;border:1px solid #c9cddc;border-radius:14px;padding:3px 10px;margin:2px;font-size:12px;cursor:pointer;${on?'background:#2b2f45;color:#fff':''}">${t}</span>`;
function acOwn(c){
 const o=acOwnState();
 const tab=c==='done'?'done':'progress';
 const ing=o.rows.filter(r=>!r.done),fin=o.rows.filter(r=>r.done);
 const view=tab==='done'?fin:ing;
 const proc=r=>r.done?`<span class="bdg gy">${T('Done','완료')}</span>`:`${v22Btn(T('Approve','승인'),'o sm',`data-action="acOwnApprove" data-value="${r.no}"`)} ${v22Btn(T('Reject','거절'),'sm',`data-action="acOwnReject" data-value="${r.no}" ${acRed}`)}`;
 const rows=view.map(r=>[r.no,proc(r),r.dex?fullW(r.uid):esc(r.uid),r.ex,r.tuid,r.created,r.modified,`<a href="#" class="lnk">${esc(r.file)}</a>`,esc(r.reason||'')]);
 const dlg={approve:adDlg(T('Edit status','상태 수정'),`<p>UID 소유권을 승인하시겠습니까?</p>`,v22Btn(T('Cancel','취소'),'','data-action="productModalClose" '+acRed)+v22Btn(T('Confirm','확인'),'','data-action="acOwnApproveOk"')),
  reject:adDlg(T('Reject ownership verification','소유 확인 거절'),`<label class="v22-lbl">${T('Rejection reason','거절 사유')}<input class="v22-input" name="acOwnReason" data-acown-reason value="${esc(o.reason||'')}"></label>`,v22Btn(T('Confirm','확인'),'','data-action="acOwnRejectOk"')+v22Btn(T('Cancel','취소'),'o','data-action="productModalClose"'))}[c]||'';
 const chips=`<div class="bx g"><div class="fr"><span class="fl">${T('Status','상태 변경')}</span>${acChip(`${T('In progress','진행 중')}(${ing.length})`,tab==='progress','data-action="acOwnTab" data-value="normal"')}${acChip(`${T('Done','완료')}(${fin.length})`,tab==='done','data-action="acOwnTab" data-value="done"')}</div></div>`;
 return v22AdmShell('Account','Ownership Verification','Ownership Verification',`<span></span>`,dlg+chips+adBx('',adTbl([T('No.','번호'),T('Process','처리 여부'),'UID',T('Exchange','거래소'),T('TetherMax UID','테더맥스 UID'),T('Created','생성일'),T('Modified','수정일'),T('Attachment','첨부파일'),T('Rejection reason','거절시 사유')],rows)+(rows.length?'':`<div class="v22-empty">${T('No requests','신청 없음')}</div>`)+`<p class="sb">${T('Existing ownership verification screen as is. DEX requests come into the same queue; for a DEX row the UID column shows the full wallet address (copy = full address). Auto-fails if no admin response within 10 minutes (existing rule).','기존 소유 확인 화면 그대로. DEX 신청도 같은 큐에 들어오며 DEX 행은 UID 열에 지갑 전체 주소(복사 = 전체 주소). 관리자 응답이 10분 안에 없으면 자동 실패(기존 규칙)')}</p>`));
}
const acOwnBaseAction=v21Action;
v21Action=function(action,value){
 if(String(action).startsWith('acOwn')&&key()==='ac/AC-2'){
  const o=acOwnState();
  if(action==='acOwnTab'){state.previewCase=value==='done'?'done':'normal';return render()}
  if(action==='acOwnApprove'){o.target=Number(value);state.previewCase='approve';return render()}
  if(action==='acOwnReject'){o.target=Number(value);o.reason='';state.previewCase='reject';return render()}
  const r=o.rows.find(x=>x.no===o.target&&!x.done)||o.rows.find(x=>!x.done);
  if(action==='acOwnApproveOk'&&r){r.done=true;r.modified='2026-11-25 09:05 UTC';state.previewCase='normal';toast(T('Approved.','승인했습니다.'));return render()}
  if(action==='acOwnRejectOk'&&r){const why=String(o.reason||'').trim();if(!why){$(legacyHost).querySelector('[data-acown-reason]')?.focus({preventScroll:true});return}r.done=true;r.reason=why;r.modified='2026-11-25 09:05 UTC';o.reason='';state.previewCase='normal';toast(T('Rejected.','거절했습니다.'));return render()}
  if(action==='acOwnApproveOk'||action==='acOwnRejectOk'){state.previewCase='normal';return render()}
  return;
 }
 return acOwnBaseAction(action,value);
};
document.addEventListener('input',e=>{if(e.target.dataset&&'acownReason' in e.target.dataset&&state.acOwn)state.acOwn.reason=e.target.value});
// ---------- Account > Boost — DEX 범위 밖(결정 N7): 기존 CEX 화면 그대로
function acBoost(c){
 return v22AdmShell('Account','Boost','Account > Boost',adBtn(T('Add','추가'),''),adBx('',adTbl(['Exchange',T('Boost','부스트'),T('Period','기간')],[['OKX','+10%','2026-11-01 ~ 11-30']])+`<p class="sb">${T('Unchanged existing screen. Boost does not cover DEX in this release (decision N7) — no DEX rows or options. Bitget Boost stays Bitget-only.','기존 화면 그대로. 부스트는 이번 범위에서 DEX를 다루지 않음(결정 N7) — DEX 행·선택지 없음. Bitget Boost는 Bitget 전용 그대로')}</p>`));
}
const R=(k,o)=>v22Register(k,o);
R('mb/MB-1',{group:'회원관리',label:'회원 리스트',states:[['normal','연동계정수 하나 · CEX+DEX 합산 금액','REQ-537 · 538 · G-237']],render:mbList,fu:['FA-042']});
R('mb/MB-4',{label:'회원번호 모달',states:[['normal','기존 표 + DEX 행','REQ-539 · 540']],render:mbModal,fu:['FA-042']});
R('pa/MB-3',{group:'제휴사',label:'제휴사 목록',states:[['normal','리워드 출금 거래소·UID — CEX·DEX','REQ-543 · G-056'],['dex','DEX 지갑 지급 계정 필터','REQ-543']],render:paList,fu:['FA-043']});
R('pa/MB-2',{label:'제휴사 등록 모달',states:[['normal','CEX 선택 — 거래소 UID','REQ-544'],['dex','DEX 선택 — 지갑 주소(전체)','REQ-544 · G-056'],['otherWallet','본인 연동 계정 아님 → 거부','REQ-544']],render:paReg,fu:['FA-043','FA-022']});
R('pa/MB-5',{label:'제휴사 하부 내역',states:[['normal','전체','REQ-545'],['dex','DEX 필터','REQ-545'],['zero','마진 0 설명','G-057']],render:paDown,fu:['FA-043']});
R('pa/PERF',{label:'Affiliate Performance Management',states:[['normal','기존 화면 — DEX 같은 산식','REQ-546 · G-239']],render:paPerf,fu:['FA-043']});
R('ac/AC-1',{group:'Account',label:'Account List',states:[['normal','기존 열 + Exchange Type · 지갑','REQ-549 · 552'],['dex','Exchange Type = DEX 합계','REQ-552'],['wallet','Wallet Address 전체 값 검색','REQ-550 · 551'],['partial','부분 주소 → 검증 오류','REQ-551'],['invalid','형식 오류 → 검증 오류','REQ-551'],['empty','공백 검색 거부','REQ-551']],render:acList,fu:['FA-044']});
R('ac/EXC',{label:'UID Exception',states:[['normal','DEX 선택 → 지갑 주소','REQ-564 · G-077 · G-078'],['cex','CEX — UID','REQ-564']],render:acExc,fu:['FA-047']});
R('ac/AC-2',{label:'소유 확인 (기존 화면)',states:[['normal','진행 중 — DEX 행은 UID 열에 지갑 주소','REQ-565'],['done','완료','REQ-565'],['approve','승인 → 상태 수정 모달','REQ-565'],['reject','거절 → 소유 확인 거절 모달','REQ-565']],render:acOwn,modal:{local:'case'},fu:['FA-047']});
R('ac/BOOST',{label:'Account > Boost (DEX 범위 밖)',states:[['normal','기존 화면 그대로 — DEX 없음','N7']],render:acBoost,fu:['FA-047']});
v22Retire('dx/AUD');v22Retire('dx/REC');v22Retire('dx/RPT');v22Retire('dx/BST','ac/BOOST');
v22Retire('ac/AC-3');
v22Order('ac',['AC-1','AC-2','EXC','BOOST']);
}
