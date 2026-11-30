// ===== V2.2 · 백오피스 배치 A4 — 캐시백 관리 (FA-048 ~ 055) =====
if(MODE==='admin'){
const CW1=SAMPLE_WALLET,CW2=SAMPLE_WALLET2;
const cFull=w=>`<span class="mono">${esc(w)}</span> <span class="v22-copy">⧉</span>`;
const cShort=w=>`<span class="mono">${esc(v22Short(w))}</span> <span class="v22-copy">⧉</span>`;
const txL=h=>`<a class="mono" href="#" target="_blank" rel="noopener">${esc(v22Short(h))} ↗</a>`;
// ---------- 캐시백 하위 메뉴 판정 (REQ-567)
// ---------- PB-1 전체 내역 (REQ-568 · API-121)
function cbTotal(c){
 const err={invalid:'Invalid address',partial:'Invalid address'}[c];
 const kw={wallet:CW1,invalid:'0X5290…',partial:'0x5290a1'}[c]||'';
 const kt={wallet:'WALLET',invalid:'WALLET',partial:'WALLET'}[c]||'TUID';
 const filt=`<div class="bx g"><div class="fr"><span class="fl">${T('Filter','필터')}</span><span class="sel">${T('Period','기간')} 2026-11-01 ~ 11-25 ▾</span>${adSel('Exchange Type','전체',['전체','CEX','DEX'])}<span class="sel">${T('Exchange (group)','거래소(그룹)')} ▾</span>${adSel(T('Search by','검색 구분'),kt,['TUID','UID','WALLET'])}${adFld(T('Keyword (full value)','검색어(전체 값)'),kw,{err})}${adSel(T('Payout status','지급 상태'),c==='failed'?'FAILED':T('All','전체'),[T('All','전체'),'PROCESSING','SENT','FAILED'])}<span class="sel">${T('Aggregation date','집계 일자')} ▾</span></div></div>`;
 const H=['TetherMax UID','Exchange Type',T('Exchange','거래소'),T('Exchange UID','거래소 UID'),T('Amount (USDT)','금액 (USDT)'),T('Status','상태'),T('Network','네트워크'),'tx hash'];
 const all=[
  ['WD-20261125-000412','T-10233','CEX','Bitget','UID 123456789','10.00','회원 자동 지급','성공','—','—','—','—'],
  ['WD-20261125-000412','T-10233','CEX','OKX','UID 987654321','31.68','회원 자동 지급','실패 · 잔액 복원','—','—','—','—'],
  ['WD-20261125-000412','T-10233','DEX','EdgeX',cFull(CW1),'120.00','회원 자동 지급','SENT',AD_TBD('','G-044'),'0.04 (TetherMax)',txL(V22_TX),'1'],
  ['WD-20261125-000413','T-10871','DEX','Aster',cFull(CW2),'14.00','회원 자동 지급','PROCESSING',AD_TBD('','G-044'),'—','—','1'],
  ['WD-20261125-000414','T-11902','DEX','ApeX',cFull('0xde70a1c4b9e2f03d5a6b7c8d9e0f1a2b3c4dfb77'),'16.00','연동 전 출금','SENT',AD_TBD('','G-044'),'0.04 (TetherMax)',txL(V22_TX),'2'],
  ['WD-20261125-000415','T-10012','DEX','EdgeX',cFull('0x91be44d0a1c2e3f4a5b6c7d8e9f0a1b2c3d4e5f6'),'22.00','회원 자동 지급','FAILED · '+T('balance restored','잔액 복원'),AD_TBD('','G-044'),'—','—','3'],
  ['WD-20261125-000416','T-10500','CEX','HTX','UID 55501234','18.00','회원 자동 지급',T('Awaiting manual withdrawal','수동 출금 대기'),'—','—','—','—'],
  ['WD-20261125-000417','T-10600','CEX','Bybit','UID 66601234','12.00','회원 자동 지급','REQUEST','—','—','—','—'],
  ['WD-20261125-000418','T-10601','CEX','Bitget','UID 66601235','15.00','회원 자동 지급','WAIT','—','—','—','—'],
  ['WD-20261125-000419','T-10602','CEX','OKX','UID 66601236','11.00','회원 자동 지급','PROCESSING','—','—','—','—'],
  ['WD-20261125-000420','T-10603','CEX','Bybit','UID 66601237','20.00','회원 자동 지급','REVIEW','—','—','—','—'],
  ['WD-20261125-000421','T-10604','DEX','ApeX',cFull('0xab12cd34ef56ab78cd90ef12ab34cd56ef78ab90'),'13.00','회원 자동 지급','PROCESSING · '+T('Wallet B low — sent after top-up','Wallet B 잔액 부족 — 충전 후 송금'),AD_TBD('','G-044'),'—','—','1'],
  ['WD-20261125-000422','T-10605','DEX','EdgeX',cFull('0xcd34ef56ab78cd90ef12ab34cd56ef78ab90ab12'),'10.00','회원 자동 지급','PROCESSING · '+T('On hold — pre-payout check mismatch','운영 보류 — 지급 전 대조 불일치'),AD_TBD('','G-044'),'—','—','—']];
 let rows=all;
 if(c==='wallet')rows=all.filter(r=>r[4].includes(esc(CW1)));
 if(c==='failed')rows=all.filter(r=>/FAILED/.test(r[7]));
 if(c==='partial')rows=[];
 const notes={normal:`<p class="sb">${T('Existing total history with CEX and DEX rows. Per-account results (successes stay, only failures fail); for DEX payouts the network and tx hash columns (G-242). Export = exactly the shown columns and rows. Times in UTC (G-227).','기존 전체 내역에 CEX·DEX 행. 계정별 결과(성공 유지·실패만 실패), DEX 지급은 네트워크 · tx hash 열(G-242). 엑셀 = 조회 컬럼·행 그대로. 시각 UTC(G-227)')} · ${AD_TBD('지급 네트워크','G-044')}</p>`,
  failed:`<p class="sb">${T('DEX wallet payouts: processing · Sent · delay · retry · Failed follow the member automatic payout (JOB-D10). Failure restores the balance that request deducted.','DEX 지갑 목적지의 처리 중·Sent·지연·재시도·Failed는 회원 캐시백 자동 지급과 같음(JOB-D10). 실패하면 그 요청이 차감한 잔액으로 복원')}</p>`,
  manual:`<p class="sb">${T('CEX requests follow the existing withdrawal flow. Exchanges needing manual withdrawal (e.g. HTX): the admin processes the auto-created request in the existing withdrawal processing screen.','CEX 신청은 기존 출금 처리 흐름 그대로. HTX처럼 수동 출금이 필요한 거래소는 자동 생성된 신청을 관리자가 기존 출금 처리 화면에서 실제 출금 처리')}</p>`};
 const body=err?`<p class="sb">400 VALIDATION_ERROR — ${T('validation error, not “No results”. Full value only.','검증 오류 — 「결과 없음」이 아님. 전체 값만')}</p>`:adTbl(H,(c==='manual'?all.filter(r=>r[3]==='HTX'):rows).map(r=>{const a=[r[1],r[2],r[3],r[4],r[5],r[7],r[8],r[10]];if(/FAILED|실패/.test(r[7]))a._cls='v22-warnrow';return a}));
 return v22AdmShell('Cashback','Total History','Total History',adBtn(T('Excel download','엑셀 다운로드')),filt+adBx('',body+(notes[c]||notes.normal)));
}
// ---------- 내역 현황 (REQ-569 ~ 571)
function cbStatus(c){
 const rows=[[1,'Bitget','tm_bitget','2026-11-25 01:00'],[2,'OKX','tm_okx','2026-11-25 02:00'],[3,'Lighter','TETHERMAX','2026-11-25 01:00'],[4,'ApeX','TETHERMAX','2026-11-25 01:00'],[5,'EdgeX','TETHERMAX','2026-11-25 01:00'],[6,'Aster','TETHERMAX','2026-11-25 09:00']].map(r=>[...r,`<span class="bdg gy">${T('Before batch','배치 전')}</span>`]);
 return v22AdmShell('Cashback','History Status',T('Payback History Status','페이백 내역 현황'),adBtn(T('Payback Excel upload','페이백 엑셀 업로드')),adBx('',`<p class="sb">※수동 업로드 거래소의 경우 '엑셀 - 히스토리'를 참고해주세요</p>`+adTbl([T('No.','번호'),T('Exchange','거래소'),T('Referral account','레퍼럴 계정'),T('Exchange update time (UTC)','거래소 업데이트 시각(UTC)'),T("Today's status",'오늘 상태')],rows)+`<p class="sb">${T('Existing screen as is — the four DEXs are added as rows of the same table.','기존 화면 그대로 — DEX 4곳은 같은 표에 행으로 추가')}</p>`));
}
// ---------- DEX Cashback Records (REQ-573 ~ 576 · 579)
// ---------- Excel > Upload — Lighter weekly CSV (REQ-577)
// ---------- Event Reward Payment (REQ-580)
function cbErp(c){
 const modal={pay:adDlg(T('Pay event reward','이벤트 리워드 지급'),`${adFld(T('Account','계정'),'EdgeX · '+CW1,{ro:1})}${adFld(T('Amount (USDT)','금액(USDT)'),'5.00',{req:1})}${adFld(T('Reason (required)','사유(필수)'),'BTC Prediction 11월 지급',{req:1})}`,v22Btn('Cancel','sec')+v22Btn(T('Pay','지급'))),
  reclaim:adDlg(T('Reclaim','회수'),`${adFld(T('Account','계정'),'EdgeX · '+CW1,{ro:1})}<p class="sb">${T('Remaining on this account','이 계정 잔여 금액')}: 7.00 USDT</p>${adFld(T('Amount to reclaim (up to all remaining)','회수 금액(잔여 금액 전부까지)'),'7.00',{req:1})}${adFld(T('Reason (required)','사유(필수)'),'중복 지급 회수',{req:1})}`,v22Btn('Cancel','sec')+v22Btn(T('Reclaim','회수'))),
  noReason:adDlg(T('Pay event reward','이벤트 리워드 지급'),`${adFld(T('Amount (USDT)','금액(USDT)'),'5.00',{req:1})}${adFld(T('Reason (required)','사유(필수)'),'',{req:1,err:T('Enter a reason — manual pay and deduction both need one.','사유를 입력하세요 — 수동 지급·차감 모두 사유 필수')})}`,v22Btn('Cancel','sec')+adOff(T('Pay','지급'))),
  over:adDlg(T('Reclaim','회수'),`${adFld(T('Amount to reclaim','회수 금액'),'9.00',{req:1,err:T('Exceeds the remaining amount (7.00 USDT).','잔여 금액(7.00 USDT)을 넘습니다.')})}`,v22Btn('Cancel','sec')+adOff(T('Reclaim','회수')))}[c]||'';
 return v22AdmShell('Event','Event Reward Payment','Event Reward Payment',adBtn(T('Pay','지급'),''),adFilter(['Exchange Type: '+T('All','전체'),T('Exchange','거래소')+': EdgeX'])+modal+adBx('',adTbl(['TetherMax UID','Exchange Type','Exchange','UID / Wallet address',T('Event','이벤트'),T('Amount','금액'),T('Type','구분'),T('Reason','사유'),''],[['T-10233','DEX','EdgeX',cFull(CW1),'BTC Prediction','+5.00',T('Pay','지급'),'11월 지급',adBtn(T('Reclaim','회수'))],['T-10233','CEX','Bitget','UID 123456789','Challenge','+3.00',T('Pay','지급'),'챌린지 달성',adBtn(T('Reclaim','회수'))]])));
}
// ---------- 출금 트리 · 어드민 랭킹 (REQ-582)
function cbRank(c){
 const dex=c==='dex';
 const issue=y=>y?'<b style="color:#d33">Y</b>':'N';
 const rows=dex?[[1,T('1st','1등'),cFull(CW1),'10233',issue(false)],[2,T('2nd','2등'),cFull('0x91be44d0a1c2e3f4a5b6c7d8e9f0a1b2c3d4e5f6'),'10012',issue(false)],[3,T('3rd','3등'),cFull(CW2),'10871',issue(true)],[4,'10%',cFull('0xde70a1c4b9e2f03d5a6b7c8d9e0f1a2b3c4dfb77'),'11902',issue(false)]]:[[1,T('1st','1등'),'123456789','10233',issue(false)],[2,T('2nd','2등'),'987654321','10500',issue(false)],[3,T('3rd','3등'),'55501234','10871',issue(true)],[4,'10%','77700123','11902',issue(false)]];
 const filt=`<div class="bx g"><div class="fr"><span class="fl">${T('Filter','필터')}</span>${adSel(T('Year','연도'),'2026',['2026','2025'])}${adSel(T('Exchange','거래소'),dex?'EdgeX':'Bitget',['Bitget','OKX','Bybit','Lighter','ApeX','EdgeX','Aster'])}${adSel(T('Month','월'),'11',['10','11'])}</div></div>`;
 return v22AdmShell('Event','My Cashback Ranking',T('My payback ranking payout history','나의 페이백 랭킹 지급 내역'),adBtn(T('Payback Excel upload','페이백 엑셀 업로드')),filt+adBx('',adTbl([T('No.','번호'),T('Rank','순위'),'UID',T('Member No.','회원 번호'),T('Issue status','이슈 상태')],rows)+`<p class="sb">${T('Existing screen as is — ranking and payout per exchange. DEXs added to the exchange dropdown; for a DEX the UID column shows the full wallet address.','기존 화면 그대로 — 거래소별 순위·거래소별 지급. 거래소 드롭다운에 DEX 추가, DEX면 UID 열에 지갑 전체 주소')}</p>`));
}
// ---------- DEX 리포팅 · Aster 상한 (REQ-584 · 585)
const R=(k,o)=>v22Register(k,o);
R('pb/PB-1',{label:'전체 내역',states:[['normal','CEX·DEX 행 · 계정별 결과 · 네트워크 · tx hash','REQ-568 · G-242'],['wallet','지갑 주소 검색','REQ-568'],['invalid','검색어 형식 오류','REQ-551'],['failed','FAILED · 잔액 복원','REQ-568 · JOB-D10'],['manual','HTX 수동 출금 대기','REQ-706 · G-412']],render:cbTotal,fu:['FA-048']});
R('pb/STATUS',{label:'내역 현황',states:[['normal','기존 화면 — DEX 4곳 행 추가','REQ-569']],render:cbStatus,fu:['FA-049']});
R('pb/ERP',{label:'Event Reward Payment',states:[['normal','DEX 대상 포함','REQ-580'],['pay','지급 모달','REQ-580'],['noReason','사유 없음 — 저장 불가','REQ-580'],['reclaim','회수 — 잔여 전부까지','REQ-580'],['over','잔여 초과 회수','REQ-580']],render:cbErp,fu:['FA-053','FA-020']});
R('pb/RANK',{label:'Event > My Cashback Ranking (지급 내역)',states:[['normal','CEX 거래소 선택','REQ-582'],['dex','DEX 거래소 선택 — UID 열에 지갑','REQ-582']],render:cbRank,fu:['FA-054']});
v22Order('pb',['PB-1','STATUS','ERP','RANK']);
}
