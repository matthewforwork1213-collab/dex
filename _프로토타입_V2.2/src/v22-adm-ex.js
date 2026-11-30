// ===== V2.2 · 백오피스 배치 A2 — 거래소 관리 (FA-034 ~ 041) =====
const adFld=(label,val,o={})=>`<label class="v22-lbl">${label}${o.req?' <b style="color:var(--rd,#c33)">*</b>':''}${o.ro?` <span class="bdg gy">${T('read-only','읽기 전용')}</span>`:''}<input class="v22-input ${o.err?'v22-err':''}" value="${esc(val||'')}" ${o.ro?'readonly':''} placeholder="${esc(o.ph||'')}">${o.err?`<span class="v22-errtx">${o.err}</span>`:''}${o.hint?`<span class="sb">${o.hint}</span>`:''}</label>`;
const adSel=(label,val,opts,o={})=>`<label class="v22-lbl">${label}${o.req?' <b style="color:var(--rd,#c33)">*</b>':''}<select class="v22-input" ${o.ro?'disabled':''}>${opts.map(x=>`<option ${x===val?'selected':''}>${x}</option>`).join('')}</select>${o.err?`<span class="v22-errtx">${o.err}</span>`:''}${o.hint?`<span class="sb">${o.hint}</span>`:''}</label>`;
const adDlg=(title,body,btns)=>`<div class="dlg v22-admdlg" role="dialog">${title?`<h3>${title}</h3>`:''}${body}<div class="v22-dlgact">${btns||v22Btn('Cancel','sec')+v22Btn('Confirm')}</div></div>`;
const adOff=(t)=>`<span class="btn" aria-disabled="true" style="opacity:.45">${t}</span>`;
// DEX 레코드 현재값 (REQ-511 · REQ-518)
const AD_DEX=[{n:'Lighter',cur:'USDC',slug:'lighter',cyc:'주 · 월',agg:'−7일'},{n:'ApeX',cur:'USDT',slug:'apex-protocol',cyc:'일',agg:'−1일'},{n:'EdgeX',cur:'USDC',slug:'edgex',cyc:'일',agg:'−1일'},{n:'Aster',cur:'USDT',flag:true,slug:'aster',cyc:'일',agg:'−1일'}];
if(MODE==='admin'){
// ---------- EX-1 거래소 리스트 (REQ-480 · 515 · 520 · 527)
function exList(c){
 const rows=[['WOO X Pro','CEX','Y',1,'O'],['Bitget','CEX','Y',2,'O'],['Lighter','DEX','Y',3,'X'],['Binance','CEX','Y',4,'X'],['Aster','DEX','Y',6,'X'],['ApeX','DEX','Y',9,'X'],['EdgeX','DEX',c==='inactive'?'N':'Y',12,'X']];
 const view=c==='dex'?rows.filter(r=>r[1]==='DEX'):rows;
 const ico=n=>`<span class="ava">${esc(n.slice(0,1))}</span>`;
 const body=adTbl([T('No.','번호'),T('English name','영문명'),T('Icon','아이콘'),T('Logo','로고'),T('Visible','노출 여부'),T('Display order','노출순위'),T('Recommended','추천여부'),'Exchange Type',T('Edit · Delete','수정·삭제')],view.map((r,i)=>{const a=[i+1,r[0],ico(r[0]),ico(r[0]),r[2]==='Y'?T('Visible','노출'):T('Hidden','비노출'),r[3],r[4],r[1],`${adBtn(T('Edit','수정'))} ${adBtn(T('Delete','삭제'))}`];if(c==='inactive'&&r[0]==='EdgeX')a._cls='v22-off';return a}));
 return v22AdmShell('Exchange','Exchange list','Exchange List',adBtn(T('Exchange order','거래소 순위 수정'))+adBtn(T('Top banner','거래소 목록 상단 배너'))+adBtn(T('Popular events','인기 이벤트'))+adBtn(T('Featured Exchange','주목할 거래소'))+adBtn(T('Create','생성'),''),adFilter(['Exchange Type: '+(c==='dex'?'DEX':T('All','전체'))])+adBx('',body+`<p class="sb">${T('Existing list as is plus the Exchange Type column. An inactive DEX stays in the list greyed out.','기존 목록 그대로 + Exchange Type 열. 비활성 DEX는 목록에 회색으로 남음')}</p>`));
}
// ---------- EX-2 거래소 생성·수정 폼 (REQ-503 ~ 520 · 513)
function exForm(c){
 const isNew=['typeNone','noneSave','typeChange'].includes(c);
 const typeVal=c==='typeNone'||c==='noneSave'?'None':'DEX';
 const typeSel=adSel('Exchange Type',typeVal,['None','CEX','DEX'],{req:1,err:c==='noneSave'?T('Select CEX or DEX to save.','CEX 또는 DEX를 선택해야 저장됩니다.'):'',hint:isNew?T('New record: only this field is shown until a type is chosen.','신규 등록: 유형을 고르기 전에는 이 필드만 보임'):T('Existing logic.','기존 로직 그대로')});
 if(c==='typeNone'||c==='noneSave')return v22AdmShell('Exchange','Exchange list',T('Add exchange','거래소 추가'),c==='noneSave'?adBtn(T('Save','저장'),''):adOff(T('Save','저장')),adBx('',typeSel));
 const d=AD_DEX.find(x=>x.n===(c==='lighter'?'Lighter':c==='aster'?'Aster':'EdgeX'));
 const curErr=c==='currencyEmpty'?T('Settlement currency is required for DEX.','DEX는 정산 통화가 필수입니다.'):'';
 const linkVal=c==='linkEmpty'?'':`https://pro.edgex.exchange/referral/TETHERMAX`;
 const fees=adBx(T('Fees','할인율'),`<div class="row2">${adFld(T('Discount maker/taker','할인율 메이커/테이커'),c==='lighter'?'0 / 0':'0.012 / 0.038')}${adFld(T('Limit/market - exchange (%)','지정가/시장가 - 거래소(%)'),c==='lighter'?'0 / 0':'0.015 / 0.038')}</div><div class="row2">${adFld(T('TetherMax applied (%)','테더맥스 적용(%)'),c==='lighter'?'0':'0.0072',{ro:1})}${adFld(T('Total saving (%)','토탈 세이빙(%)'),c==='lighter'?'0':'0.0228',{ro:1})}</div><p class="sb">${T('Lighter Standard = all 0. Maker/taker fees and margin live only here — never re-entered in Cashback Products.','Lighter Standard는 전부 0. 메이커·테이커 수수료·마진은 거래소 레코드에만 — Cashback Products에서 재입력하지 않음')}</p>`);
 const flags=adBx(T('Visibility','노출'),`<div class="row2">${adSel(T('Visible','노출'),'Y',['Y','N'])}${adSel(T('Sign-up available','가입 가능여부'),'가입가능',['가입불가','가입가능'],{hint:T('Existing field, unchanged. There is no separate link on/off: a hidden exchange drops out of the hub and link picker, so it cannot be linked (G-162).','기존 필드 그대로. 연동을 따로 끄는 설정은 없음 — 비노출하면 허브·연동 선택기에서 빠져 연동 불가(G-162)')})}</div>`);
 const ref=adBx(T('Referral','레퍼럴'),`${adFld(T('TetherMax referral link','테더맥스 레퍼럴 링크'),linkVal,{req:1,hint:T('Single source for every outbound path: Get Started · Join Now · Register · Join {partner}.','모든 외부 경로(Get Started · Join Now · Register · Join {partner})의 단일 원본')})}${adFld(T('Referral code','레퍼럴 코드'),'TETHERMAX',{hint:T('Delivered by partnerships (결정 D-3). Attribution cannot be fixed later — must be exact.','제휴 담당 전달(결정 D-3). 귀속은 나중에 못 고치므로 정확해야 함')})}${c==='linkEmpty'?v22Note(T('Referral link is empty: this DEX cannot be added to the DEX Landing Page and no outbound button is rendered on the front.','레퍼럴 링크가 비어 있음: DEX Landing Page에 추가 불가, 프론트 외부 이동 컨트롤 미렌더'),'warn')+adOff('Add DEX'):''}`);
 const guide=adBx(T('Guides · notes','가이드 · 유의사항'),`${adFld(T('Sign-up guide (KO/EN)','가입 가이드(한/영)'),T('Wallet link guide','지갑 연동 가이드'),{hint:T('DEX: wallet link guide. EN·KO required, other languages fall back to English.','DEX: 지갑 연동 가이드. 필수 EN·KO, 그 외 영어 폴백')})}${adFld(T('Notes (KO/EN)','유의사항(한/영)'),T('Gas paid by TetherMax · onchain payout · Lighter Standard has no cashback','가스비 테더맥스 부담 · 온체인 지급 · Lighter Standard는 캐시백 없음'),{req:1,hint:T('Rendered wherever notes are drawn.','유의사항이 그려지는 모든 곳에 노출')})}<p class="sb">${v22Btn(T('Existing account notice','기존 계정 유의사항 입력'),'sec sm')} ${T('Existing screen — popup “기존 계정 안내 방법 입력 (15 languages)”, each language required, 1000 chars. DEX too: body of the DEX detail “Already have an account?” modal (REQ-736).','기존 화면 — 팝업 「기존 계정 안내 방법 입력 (15개 언어)」 · 언어별 필수 · 1000자. DEX도 같음: DEX 상세 `Already have an account?` 모달 본문(REQ-736)')}</p>${adFld(T('UID ownership YouTube (KO)','UID 소유 확인 유튜브(한글)'),'https://youtu.be/…',{hint:T('Active for DEX too — DEX ownership recording guide (REQ-725).','DEX 타입에서도 활성 — DEX 소유권 녹화 가이드(REQ-725)')+' '+T('Step titles and bodies are entered by the operator; REQ-725 copy is the default (G-443).','단계 제목·본문은 운영자 입력, REQ-725 문구가 기본값(G-443)')})}<p class="sb">${T('No “KYC 안내” field for DEX.','DEX에는 「KYC 안내」 필드 없음')}</p>`);
 const sched=adBx(T('Aggregation · schedule','집계 · 주기'),`<div class="row2">${adSel(T('Aggregation start (UTC)','집계 시작(UTC)'),d.agg,['−7일','−6일','−5일','−4일','−3일','−2일','−1일','0일'])}${adSel(T('Aggregation end (UTC)','집계 종료(UTC)'),'−1일',['−7일','−1일','0일'])}</div>${adFld(T('Update (UTC)','업데이트(UTC)'),'01:00',{hint:T('Source of the settlement time shown to members.','사용자 화면 정산 시각의 원천')})}<p class="sb">${T('All exchanges aggregate daily (−1 day), Lighter included (G-428). No cycle/weekday field.','모든 거래소 일 1회 집계(−1일), Lighter 포함(G-428). 주기·요일 필드 없음')}</p>`);
 const cur=adBx(T('Settlement currency','정산 통화'),`${adSel(T('Settlement currency','정산 통화'),c==='currencyEmpty'?'':d.cur,['','USDT','USDC'],{req:1,err:curErr})}<label class="v22-chk"><input type="checkbox" ${d.flag?'checked':''}> Fee asset paid, recorded as USDT equivalent</label><p class="sb">${T('Current: Lighter USDC · ApeX USDT · EdgeX USDC · Aster USDT + flag. A change applies only to new records; old/new values audited.','현재값 Lighter USDC · ApeX USDT · EdgeX USDC · Aster USDT + 플래그. 변경은 새 레코드에만, 이전/새 값 감사')}</p>`);
 const extra={typeChange:adDlg(T('Change exchange type?','거래소 유형을 바꿀까요?'),`<p class="sb">${T('Type-specific fields will be cleared.','유형별 필드가 지워집니다.')} ${`(G-245)`}</p>`)}[c]||'';
 const badge=adBx(T('Exchange badge','거래소 배지'),`<div class="row2">${adFld(T('Badge (EN)','배지 (EN)'),c==='enEmpty'?'':'Max cashback 40%',{req:1,err:c==='enEmpty'?T('Enter the English badge — a Korean badge is never shown on English screens.','영문 배지를 입력하세요 — 영문 화면에 한국어 배지는 나오지 않습니다.'):''})}${adFld(T('Badge (KO)','배지 (KO)'),'최대 캐시백 40%',{req:1})}</div><p class="sb">${T('Badge per language inside the form; 페이백 wording replaced with 캐시백 (REQ-713).','폼 안 언어별 배지, 페이백 표기는 캐시백으로(REQ-713)')}</p>`);
 const saveBtn=c==='currencyEmpty'?adOff(T('Save','저장')):adBtn(T('Save','저장'),'');
 return v22AdmShell('Exchange','Exchange list',`${d.n} · ${T('Edit exchange','거래소 수정')}`,adBtn(T('Deactivate','비활성화'))+saveBtn,extra+adBx('',typeSel)+flags+fees+ref+guide+sched+cur+badge);
}
// ---------- EX-4 래퍼럴·마진 FA-039 (REQ-528 · 531)
function exRef(c){
 const rows=[[1,'Bitget','CEX','tm_main','30%','admin_kim'],[2,'EdgeX','DEX','TETHERMAX',c==='zero'?'0%':'40%','admin_lee'],[3,'Aster','DEX','TETHERMAX','0%','—'],[4,'ApeX','DEX','TETHERMAX','0%','—']].map(r=>[...r.slice(0,5),r[2]==='DEX'?T('None (0%)','없음 (0%)'):'0',r[5],adBtn(T('Edit','수정'))]);
 const modal=c==='modal'?adDlg('Edit Referral Account Margin',`${adFld('Account Number','TETHERMAX',{ro:1})}${adFld('Margin Rate','40',{req:1,hint:T('Partner commission contract value — separate from Spending Estimate and maker/taker rates; saving it does not change calculator values.','파트너 커미션 계약값 — Spending Estimate·메이커/테이커 요율과 별개, 저장해도 계산기 값 불변')})}`,v22Btn('Cancel','sec')+v22Btn('Edit')):'';
 return v22AdmShell('Exchange','Referral','Exchange Referral Management','',modal+adFilter(['Exchange Type: '+T('All','전체')])+adBx('',adTbl(['No.',T('Exchange','거래소명'),'Exchange Type',T('Account','계정명'),T('Margin rate','마진율'),T('Exchange own payback (kickback, read-only)','거래소 자체 페이백(킥백, 읽기 전용)'),T('Last edited by','최종 수정자'),T('Edit','수정')],rows)+(c==='zero'?v22Note(T('Margin rate 0 → no invite rewards are generated for members or partners.','마진율 0 → 사용자·파트너 모두 초대 리워드가 생성되지 않음'),'warn'):'')+`<p class="sb">${T('Unset margin = 0. Margin denominator = commission; commission rate is not stored (derived). Member reward share = 10% of margin (partners adjustable).','미설정 마진율 = 0. 마진율 분모 = 커미션, 커미션율은 저장하지 않고 역산. 일반 회원 리워드 비율 = 마진의 10% 고정(제휴사 조정 가능)')}</p>`));
}
// ---------- EX-5 이벤트 관리 FA-040 (REQ-529 · 532 · 536)
function exEvent(c){
 if(c==='emptyDetail')return v22AdmShell('Exchange','Exchange events','Exchange Event Detail — Aster','',['TetherMax-only events','Past events','Ongoing exchange highlight events'].map(s=>adBx(s,`<div class="v22-empty">${T('No events','이벤트 없음')}</div>${adBtn('Change Order')}`)).join('')+`<p class="sb">${T('Opening a DEX with no events shows 3 empty sections — no error.','이벤트 없는 DEX → 빈 섹션 3개, 오류 없음')}</p>`);
 if(c==='modal')return v22AdmShell('Exchange','Exchange events','Exchange Event Management',`${adBtn(T('Event Chip Management','이벤트 칩 관리'))}${adBtn(T('Event Main Banner Management','이벤트 메인 배너 관리'))}${adBtn(T('Home Display Event Order Management','홈 노출 이벤트 순서 관리'))}`,adDlg(T('Add event — EdgeX','이벤트 추가 — EdgeX'),`<div class="row2">${adFld(T('Title (KO)','제목(한)'),'EdgeX 첫 거래 이벤트',{req:1})}${adFld(T('Title (EN)','제목(영)'),'EdgeX first trade event',{req:1})}</div><div class="row2">${adFld(T('Link (KO/EN)','링크(한/영)'),'https://…',{req:1})}${adFld(T('Button label (KO/EN)','버튼명(한/영)'),'참여하기 / Join')}</div>${adFld(T('Reward copy (optional)','리워드 문구(선택)'),'')}${adSel(T('Send push','푸시 발송 여부'),'Y',['Y','N'])}${adSel(T('Type','유형'),'WITH',['WITH','EXCHANGE'],{hint:T('Both types use the same defaults for DEX.','두 유형 모두 DEX에 같은 기본값')})}<p class="sb">${T('Banners: 2 images.','배너 2장')}</p><p class="sb">${T('CEX-only rewards such as “UID 연동 3 USDT” keep their own target restriction.','UID 연동 3 USDT 같은 CEX 전용 보상은 별도 대상 제한 유지')}</p>`,v22Btn('Cancel','sec')+v22Btn(T('Save','저장'))));
 const rows=[['Bitget','CEX',2,14,1],['EdgeX','DEX',1,0,0],['Aster','DEX',0,0,0]].map(r=>[...r,adBtn(T('Manage','관리'))]);
 const sub=c==='sub'?adBx('Event Chip Management · Event Main Banner Management · Home Display Event Order Management',adTbl([T('Exchange','거래소'),'Exchange Type',T('Item','항목'),T('Order','순서')],[['EdgeX','DEX',T('Chip: first trade','칩: 첫 거래'),1],['Bitget','CEX',T('Main banner','메인 배너'),2]])+`<p class="sb">${T('DEX included in all three sub-modules with an Exchange Type column. TetherMax Event Management is unchanged.','하위 3개 모두 DEX 포함 + Exchange Type 컬럼. TetherMax Event Management는 변경 없음')}</p>`):'';
 return v22AdmShell('Exchange','Exchange events','Exchange Event Management',`${adBtn(T('Event Chip Management','이벤트 칩 관리'))}${adBtn(T('Event Main Banner Management','이벤트 메인 배너 관리'))}${adBtn(T('Home Display Event Order Management','홈 노출 이벤트 순서 관리'))}`,sub+adBx('',adTbl([T('Exchange','거래소명'),'Exchange Type',T('Ongoing TetherMax-only','진행 중 단독 이벤트 수'),T('Past','지난 이벤트 수'),T('Ongoing highlight','진행 중 거래소 중요 이벤트 수'),T('Manage','관리')],rows)));
}
// ---------- EX-6 거래소 가이드 FA-040 (REQ-530 · 533 · 622) — 기존 화면 그대로(목록 → 상세 섹션 3개 → `상세` 단계 편집 팝업), DEX를 고르면 섹션만 다름
const EXG_ROWS=[['Bitget','CEX'],['WOO X Pro','CEX'],['EdgeX','DEX'],['Aster','DEX'],['ApeX','DEX'],['Lighter','DEX']];
function exgState(){if(!state.exg)state.exg={ex:'',item:'',steps:3};return state.exg}
const exgType=x=>(EXG_ROWS.find(r=>r[0]===x)||[])[1];
// [key, 항목명, 부제, 단계 수(Bitget 실측)]
function exgSections(ex,dex){
 return dex?[
  [`${ex} 단계 가이드`,[['step','단계 가이드','상세 화면 단계 가이드 — 단계 1~5 · 영상(모바일 1:1 / PC 2:1 .mp4)',3]]],
  [`${ex} 지갑 연동 가이드`,[['wallet','지갑 주소 찾기','',2]]],
  [`${ex} 소유 확인 가이드`,[['own','소유 확인 가이드','',3]]]
 ]:[
  [`${ex} KYC 내용`,[['kyc1','거래소 어떻게 가입해요?','거래소 회원 가입 방법 안내',4],['kyc2','가입 후 어떻게 해요?','KYC 인증 버튼 찾기',3],['kyc3','KYC 인증','신분증 인증',4],['kyc4','KYC 인증','카메라 촬영',3],['kyc5','KYC 인증','완료 확인',2]]],
  [`${ex} UID 연동 가이드`,[['uid','UID 찾기','',1]]],
  [`${ex} 소유 확인 가이드`,[['own','소유 확인 가이드','',2]]]
 ];
}
const exgFile=(label,file,o={})=>`<label class="v22-lbl">${label}${o.req?' <b style="color:var(--rd,#c33)">*</b>':''}<span class="fr" style="display:flex;gap:8px;align-items:center">${v22Btn('파일 선택','o sm')}<span class="sb">${esc(file||'선택된 파일 없음')}</span></span></label>`;
function exgStep(n,o){
 const media=o.video?'영상':'이미지';
 const dev=d=>`${o.video?exgFile(`${n}번 영상(${d})`,`${o.file}-${n}-${d==='모바일'?'m':'pc'}.mp4`,{req:1})+`<p class="sb">${d==='모바일'?'1:1':'2:1'} .mp4</p>`:exgFile(`${n}번 이미지(${d})`,`${o.file}-${n}-${d==='모바일'?'m':'pc'}.png`)}`+
  adFld(`${n}번 제목(${d}/한글)`,'…',{req:o.video})+adFld(`${n}번 제목(${d}/영문)`,o.titles?o.titles[n-1]:'…',{req:o.video})+
  adFld(`${n}번 설명(${d}/한글)`,o.gapKo&&n===1?'':'…',{err:o.gapKo&&n===1?'한글 없음':''})+adFld(`${n}번 설명(${d}/영문)`,o.en&&n===1?o.en:'…')+
  adFld(`${n}번 부가(${d}/한글/선택)`,'')+adFld(`${n}번 부가(${d}/영문/선택)`,'');
 return `${n>1?'<hr style="border:0;border-top:1px solid var(--line,#ddd);margin:16px 0">':''}<div class="row2"><div>${dev('모바일')}</div><div>${dev('PC')}</div></div>`;
}
function exGuide(c){
 const g=exgState();
 if(c==='list'){g.ex='';g.item=''}
 if(['cex','cexModal'].includes(c))g.ex=exgType(g.ex)==='CEX'?g.ex:'Bitget';
 if(['dex','dexStep','dexReduce','dexWallet','dexOwn','publishGap'].includes(c))g.ex=exgType(g.ex)==='DEX'?g.ex:'EdgeX';
 if(c==='normal'&&!g.ex)c='list';
 if(c==='list'){
  const rows=EXG_ROWS.map((r,i)=>[i+1,r[0],v22Btn('이동','o sm',`data-action="exgOpenEx" data-value="${r[0]}"`)]);
  return v22AdmShell('Exchange','Exchange guide','거래소 가이드',adBtn('페이백 엑셀 업로드',''),adBx('',adTbl(['번호','거래소 명','관리'],rows)+`<p class="sb">기존 목록 그대로 — DEX 행만 추가</p>`));
 }
 const ex=g.ex,dex=exgType(ex)==='DEX',gap=c==='publishGap';
 const secs=exgSections(ex,dex);
 const all=secs.flatMap(s=>s[1]);
 const defItem={cexModal:'kyc1',dexStep:'step',dexReduce:'step',dexWallet:'wallet',dexOwn:'own'}[c];
 const item=all.find(x=>x[0]===(defItem&&!(c==='cexModal'&&g.item&&!dex)?defItem:g.item))||all[0];
 const body=secs.map(([title,items])=>adBx(title,adTbl(['항목','',''],items.map(([k,name,sub])=>[esc(name),(gap&&k==='wallet')?'<b style="color:var(--rd,#c33)">한글 단계 없음</b>':esc(sub),v22Btn('상세','o sm',`data-action="exgOpen" data-value="${k}"`)])))).join('');
 const btns=v22Btn('-','o sm',dex&&item[0]==='step'?'data-action="exgMinus"':'')+' '+(dex&&item[0]==='step'&&g.steps>=5?`<button type="button" class="btn o sm" disabled>+</button>`:v22Btn('+','o sm',dex&&item[0]==='step'?'data-action="exgPlus"':''))+' '+v22Btn('등록','','data-action="productModalClose"')+v22Btn('취소','o','data-action="productModalClose"');
 const N=item[0]==='step'?(c==='dexReduce'?3:g.steps):item[3];
 const isModal=['cexModal','dexStep','dexReduce','dexWallet','dexOwn'].includes(c);
 const opt=item[0]==='step'?{video:true,file:`${ex.toLowerCase()}-step`,titles:['Create a Web3 wallet','Deposit USDT into your wallet',`Join ${ex} and link your wallet`,`Deposit USDT into ${ex}`,'Trade and get rewarded'],en:'Install a self-custody wallet such as MetaMask and save your recovery phrase.'}:{file:`${ex.toLowerCase()}-${item[0]}`,en:item[0]==='wallet'?`Open ${ex}, tap your account, copy the address starting with 0x.`:''};
 const stepNote=item[0]==='step'?`<p class="sb">단계 1~5(5개면 + 비활성). 제목 80자 · 설명 500자, 영상 2개 · 제목 · 설명 필수 — 비거나 넘치면 등록 차단 + 단계·필드 지목. 경고·안전 메시지는 설명 안(G-437). ${AD_TBD('Guide Title 칸 · 영상 언어별 · 부가 표시','G-486')}</p>`:'';
 let modal='';
 if(isModal&&c!=='dexReduce')modal=adDlg(esc(item[1]),Array.from({length:N},(_,i)=>exgStep(i+1,opt)).join('')+stepNote,btns);
 if(c==='dexReduce')modal=adDlg(`${g.steps}번 단계를 지울까요?`,`<p class="sb">등록하면 ${g.steps}번 단계(영상 · 제목 · 설명 · 부가)가 삭제됩니다.</p>`,v22Btn('취소','o','data-action="productModalClose"')+v22Btn('삭제','','data-action="exgReduceOk"'));
 const gapNote=gap?v22Note(`${ex} 노출 불가: 지갑 주소 찾기에 완성된 한글 단계가 없습니다.`,'error'):'';
 const note=dex?`<p class="sb">DEX: KYC 섹션 대신 「단계 가이드」, 「UID 연동 가이드 > UID 찾기」 대신 「지갑 연동 가이드 > 지갑 주소 찾기」(G-443), 「소유 확인 가이드」 그대로 · 노출 필수 = 이 세 섹션(기존 필수 규칙을 같은 방식으로) ${AD_TBD('기존 필수 판정 기준','G-485')}</p>`:`<p class="sb">기존 화면 그대로</p>`;
 return v22AdmShell('Exchange','Exchange guide','거래소 가이드','',modal+gapNote+body+note);
}
const exgBaseAction=v21Action;
v21Action=function(action,value){
 if(String(action).startsWith('exg')&&key()==='ex/EX-6'){
  const g=exgState();
  if(action==='exgOpenEx'){g.ex=value;g.item='';state.previewCase='normal';return render()}
  if(action==='exgOpen'){g.item=value;const dex=exgType(g.ex)==='DEX';state.previewCase=dex?{step:'dexStep',wallet:'dexWallet',own:'dexOwn'}[value]:'cexModal';return render()}
  if(action==='exgPlus'){if(g.steps<5)g.steps++;return render()}
  if(action==='exgMinus'){if(g.steps>1){state.previewCase='dexReduce';return render()}return}
  if(action==='exgReduceOk'){g.steps=Math.max(1,g.steps-1);state.previewCase='dexStep';return render()}
  return;
 }
 return exgBaseAction(action,value);
};
// ---------- 그 외 하위 모듈 FA-040 (REQ-534 · 536)
function exSub(c){if(c==='normal')c='signup';
 const mods={signup:['Exchange > Sign-up Guide (Blog)',adSel('Exchange','EdgeX',['Bitget','OKX','Lighter','ApeX','EdgeX','Aster'])],personnel:['Exchange Campaign Personnel',adTbl(['Exchange','Exchange Type',T('Owner','담당자')],[['EdgeX','DEX','pm_park'],['Aster','DEX','pm_park']])],review:['Exchange Reviews > Review Moderation',adFilter(['Exchange (All)','Exchange Type: DEX'])+adTbl(['Exchange',T('Review','리뷰'),T('Status','상태')],[['EdgeX','Fast fills, low fees',T('Published','게시')],['Aster','…',T('Pending','대기')]])+`<p class="sb">Review Tag Pool · AI Review Summary — ${T('DEX included; stored and managed the same way as CEX.','DEX 포함 — CEX와 같은 방식으로 저장·관리')}</p>`],promo:['Promotion Visibility',`<p class="sb">${T('Unchanged.','변경 없음')} ${`Promotion Visibility·아웃링크 모달은 기존 방식 그대로 DEX 포함(G-258)`}</p>`]};
 const [t,b]=mods[c];
 return v22AdmShell('Exchange',{personnel:'Campaign personnel',promo:'Promotion Visibility'}[c]||'Exchange list',t,'',adBx('',b+`<p class="sb">${T('Active DEXs are added to Sign-up Guide (Blog) dropdown, Exchange Join Restriction Management, Exchange Campaign Personnel and Review Moderation. English labels: Exchange List · Exchange Referral Management · Exchange Event Management · TetherMax Event Management · Exchange Guide · Exchange Join Restriction Management · Exchange Campaign Personnel · Promotion Visibility.','활성 DEX를 Sign-up Guide(Blog) 드롭다운 · Exchange Join Restriction Management · Exchange Campaign Personnel · Review Moderation에 추가. 영문 라벨 고정')}</p>`));
}
// ---------- 거래소 배지 FA-041 (REQ-713)
const ST=(a)=>a.map(([v,l,r])=>[v,l,r]);
v22Register('ex/EX-1',{group:'거래소',label:'거래소 리스트',states:ST([['normal','기존 열 + Exchange Type','REQ-501'],['dex','Exchange Type = DEX','REQ-490'],['inactive','비활성 DEX 회색','REQ-520']]),render:exList,fu:['FA-033','FA-034']});
v22Register('ex/EX-2',{label:'거래소 생성·수정 폼',states:ST([['typeNone','신규 — Exchange Type만 표시','REQ-503'],['noneSave','None 저장 거부','REQ-503'],['typeChange','유형 변경 확인','REQ-503 · G-245'],['normal','DEX 수정 폼 (EdgeX)','REQ-503 · 507 · 511'],['aster','Aster — USDT + Fee asset 플래그','REQ-511'],['linkEmpty','레퍼럴 링크 없음','REQ-507'],['currencyEmpty','정산 통화 비움 — 저장 차단','REQ-511'],['enEmpty','영문 배지 비움','REQ-713']]),render:exForm,fu:['FA-034','FA-041']});
v22Register('ex/EX-4',{label:'래퍼럴 · 마진율',states:ST([['normal','DEX 행 포함 목록','REQ-528 · 531'],['modal','Edit Referral Account Margin','REQ-531'],['zero','마진율 0 — 초대 리워드 없음','REQ-531']]),render:exRef,fu:['FA-039']});
v22Register('ex/EX-5',{label:'거래소 이벤트 관리',states:ST([['normal','목록 — DEX 행','REQ-532'],['sub','칩·배너·홈 순서 하위','REQ-532 · 536'],['modal','이벤트 추가 모달','REQ-529 · 532'],['emptyDetail','이벤트 없는 DEX 상세','REQ-532']]),render:exEvent,fu:['FA-040']});
v22Register('ex/EX-6',{label:'거래소 가이드',states:ST([['list','목록 — 번호 · 거래소 명 · 관리(이동) + DEX 행','REQ-530'],['cex','CEX 상세 — KYC 내용 · UID 연동 가이드 · 소유 확인 가이드(기존)','REQ-530'],['cexModal','상세 → 단계 편집 팝업(기존 14필드)','REQ-530'],['dex','DEX 상세 — 단계 가이드 · 지갑 연동 가이드 · 소유 확인 가이드','REQ-530 · G-484'],['dexStep','단계 가이드 팝업 — 영상 · 1~5단계','REQ-622 · G-270'],['dexReduce','단계 줄임 — 삭제 확인','REQ-622 · G-271'],['dexWallet','지갑 주소 찾기 팝업','REQ-533 · G-443'],['dexOwn','소유 확인 가이드 팝업','REQ-530 · G-432'],['publishGap','필수 섹션 빈 곳 — 노출 불가','REQ-070 · G-485']]),render:exGuide,modal:{local:'case'},fu:['FA-040','FA-007']});
v22Register('ex/SUB',{label:'그 외 거래소 하위 모듈',states:ST([['signup','Sign-up Guide (Blog)','REQ-534'],['personnel','Exchange Campaign Personnel','REQ-534'],['review','Review Moderation','REQ-534'],['promo','Promotion Visibility','REQ-536 · G-258']]),render:exSub,fu:['FA-040','FA-016']});
v22Retire('ex/EX-3','ex/EX-6');
v22Order('ex',['EX-1','RANK','FEAT','EX-2','EX-4','EX-5','EX-6','SUB']);
}
