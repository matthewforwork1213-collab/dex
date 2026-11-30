// V2.2 점검: 모든 화면 × 상태를 오프라인(JSDOM)으로 열어 2026-11-24 확정 문서 기준 항목을 확인합니다.
const fs=require('fs'),path=require('path'),assert=require('assert'),{JSDOM,VirtualConsole}=require('./_점검도구/node_modules/jsdom');
const latest=prefix=>fs.readdirSync(__dirname).filter(f=>f.startsWith(prefix)&&f.endsWith('.html')).sort().at(-1);
const FILES={user:latest('사용자화면_DEX_V2.2_'),admin:latest('백오피스_DEX_V2.2_')};
const results=[],errors=[],dump=[];
const check=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message})}};
function open(mode){const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Could not parse CSS/.test(e.message))errors.push(mode+': '+e.message)});const dom=new JSDOM(fs.readFileSync(path.join(__dirname,FILES[mode]),'utf8'),{url:'https://offline.invalid/',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){w.setInterval=()=>0;w.setTimeout=()=>0;w.matchMedia=()=>({matches:false});w.HTMLElement.prototype.scrollIntoView=()=>{}}});return {w:dom.window,doc:dom.window.document,api:dom.window.V21_READY,mode}}
const root=x=>x.doc.getElementById(x.mode==='user'?'appin':'ad');
const txt=x=>root(x).textContent.replace(/\s+/g,' ');
function visit(x,k,fn){x.api.nav(k);fn(k,'normal');const sel=x.doc.querySelector('#design-state');if(!sel)return;for(const v of Array.from(sel.options,o=>o.value)){if(v==='normal')continue;const s=x.doc.querySelector('#design-state');if(!s)break;s.value=v;s.dispatchEvent(new x.w.Event('change',{bubbles:true}));fn(k,v)}}

const u=open('user'),a=open('admin');
const ukeys=u.w.eval('P.flatMap(p=>p.states.map(s=>p.id+"/"+s.id))'),akeys=a.w.eval('P.flatMap(p=>p.states.map(s=>p.id+"/"+s.id))');
check('사용자: 지운 화면이 목록에 없음',()=>{for(const k of ['home/EXP','link/E4','wd/DW2','wd/DW3','wd/NM','link/L0','link/L3','link/L7','link/L8','link/PENDING','wd/DW1','wd/DW0'])assert(!ukeys.includes(k),k)});
check('사용자: 새 화면이 목록에 있음',()=>{for(const k of ['own/O2','own/O3','own/O10','own/O11','own/O14','link/SEL','link/SHEET','link/GRID','link/ADDR','link/CAPTCHA','link/PROC','link/RESULT','link/DONE','link/HOME','pbk/P1','pbk/P5'])assert(ukeys.includes(k),k)});
check('백오피스: 새 화면이 목록에 있음',()=>{for(const k of ['ac/BOOST','dx/CHS'])assert(akeys.includes(k),k)});
// 지운 탭: 등록 목록(P)과 빌드 결과 HTML의 실제 탭 줄(#g1 상단 메뉴 → #g2 하위 탭) 두 곳에서 모두 0이어야 합니다.
const REMOVED_ADMIN=['adm/MENU','adm/PERM','adm/EDIT','adm/LIST','adm/EXPORT','adm/TERM','adm/WONT','pb/MENU','pb/REC','pb/RPT','pb/CSV','nw/SRC','nw/LDEF','nw/HARD','nw/NW-4','bd/API','mb/DETAIL','ac/BSTX','dx/REC','dx/AUD','dx/RPT','dx/BST','dx/QZ','ex/BADGE','ex/EX-3','ex/EX-7','sd/PLANG','sd/DEEP','iv/SET','pb/HOOK','mb/INVITE','ac/AC-3','ac/AUDIT','ac/UNLINK','ac/CAP','ex/ADDR','ex/API','ex/DEXSET','ex/RESTRICT','ex/COUNTRY'];
const REMOVED_LABEL=/DEX Cashback Records|DEX 리포팅|연동 감사 로그|Aster 상한|퀴즈 어드민|퀴즈 설정|퀴즈 이벤트|백오피스 공통 규칙|하드코딩 이관|회원 상세|연동 신청 수동관리|통합 연동 한도|소유권 확인 가이드|거래소 표시 순서|웹훅 로그|친구 초대 설정|푸시 언어|딥링크|제한 지역|국가 노출|주소 검증|DEX별 설정|파트너 API/;
check('백오피스: 지운 화면이 목록에 없음',()=>{for(const k of REMOVED_ADMIN)assert(!akeys.includes(k),k)});
check('백오피스: 빌드 HTML 탭 줄에 지운 탭 없음',()=>{const groups=a.w.eval('P.map(p=>p.id)'),bad=[];let n=0;
 a.doc.querySelectorAll('#g1 > button').forEach((_,i)=>{a.doc.querySelectorAll('#g1 > button')[i].click();const gid=groups[Number(a.doc.querySelectorAll('#g1 > button')[i].dataset.i)];
  a.doc.querySelectorAll('#g2 > button').forEach(b=>{n++;const code=(b.querySelector('code')||{}).textContent||'',label=b.textContent.replace(code,'').trim();if(REMOVED_ADMIN.includes(gid+'/'+code)||REMOVED_LABEL.test(label))bad.push(gid+'/'+code+' '+label)})});
 assert(n>0,'탭 줄을 읽지 못함');assert(!bad.length,bad.join(', '))});
check('백오피스: 빌드 HTML 원문에 지운 V2.2 화면 이름 없음',()=>{const src=fs.readFileSync(path.join(__dirname,FILES.admin),'utf8'),hit=src.match(/DEX Cashback Records|DEX 리포팅|연동 감사 로그|퀴즈 어드민|'dx\/(REC|AUD|RPT|BST|QZ)'/g);assert(!hit,hit&&[...new Set(hit)].join(', '))});

const banUser=[/페이백/,/\*\*\*\*(9EE7|fb77|51E9)/i,/회원가입 없이/,/CEX 전용 챌린지/,/귀속 기간/,/귀속 만료/,/참여 거래소/,/준비되지 않았습니다/,/신청이 완료되었어요/,/공유하기/,/전체 주소 보기/,/다른 회원에게 연동된 지갑입니다/];
for(const k of ukeys)visit(u,k,(k,s)=>{
 const t=txt(u);dump.push(`## user ${k} [${s}]\n${t}\n`);
 check(`user ${k} [${s}] 렌더`,()=>assert(t.trim().length>20));
 check(`user ${k} [${s}] 금지 문구 없음`,()=>{for(const re of banUser)assert(!re.test(t),re+' :: '+(t.match(re)||[''])[0])});
 check(`user ${k} [${s}] 출금 버튼은 비활성 Auto Claim`,()=>{for(const b of root(u).querySelectorAll('button,.btn,[data-go],[data-action]')){const bt=b.textContent.trim();assert(!['출금하기','Withdraw','리워드 출금'].includes(bt),k+' '+bt);if(bt==='Auto Claim')assert(b.disabled,'Auto Claim enabled')}});
});
const banAdmin=[/DEX에는 소유권 심사 대상이 없습니다/,/페이백율/,/페이백 챌린지 · CEX 전용/,/\*\*\*\*51E9/];
for(const k of akeys)visit(a,k,(k,s)=>{
 const t=txt(a);dump.push(`## admin ${k} [${s}]\n${t}\n`);
 check(`admin ${k} [${s}] 렌더`,()=>assert(t.trim().length>20));
 check(`admin ${k} [${s}] 금지 문구 없음`,()=>{for(const re of banAdmin)assert(!re.test(t),re+'')});
});
// 화면별 확인
const at=(x,k,s='normal')=>{x.api.nav(k);if(s!=='normal'){const e=x.doc.querySelector('#design-state');e.value=s;e.dispatchEvent(new x.w.Event('change',{bubbles:true}))}return txt(x)};
check('O1 = Wallet Already in Use + Verify Ownership',()=>{const t=at(u,'own/O1');assert(/Wallet Already in Use/.test(t)&&/Verify Ownership/.test(t)&&/Try a different wallet/.test(t))});
check('연동 결과 「타인 사용 중」 = 소유권 진입',()=>assert(/Verify Ownership/.test(at(u,'link/RESULT','inuse'))));
check('주소 검증 ⑤ 체크섬 문구',()=>assert(/invalid checksum. Copy it again directly from EdgeX/.test(at(u,'link/ADDR','e5'))));
check('옛 연동 키는 새 화면으로 이동',()=>{u.api.nav('link/L3');assert.equal(u.w.eval('key()'),'link/ADDR')});
check('결과 다이얼로그 Need help 링크',()=>{for(const s of ['normal','mine','other','pending'])assert(/Need help\? Contact Support/.test(at(u,'link/RESULT',s)),s)});
check('O2 쿨다운 원문',()=>assert(/available after 30 days/.test(at(u,'own/O2'))));
check('O3 업로드 완료 전 Submit Claim 비활성',()=>{at(u,'own/O3');const b=Array.from(root(u).querySelectorAll('button')).find(x=>x.textContent.trim()==='Submit Claim');assert(b&&b.disabled)});
check('챌린지 수령 계정에 DEX',()=>assert(/DEX/.test(at(u,'ch/CH2'))&&/EdgeX/.test(txt(u))));
check('쿠폰 계정 선택 제목',()=>assert(/Select an account to apply this coupon|이 쿠폰을 적용할 계정을 선택하세요/.test(at(u,'cp/COUPON','picker'))));
check('퍼널 Bybit Summary 각주',()=>assert(/Calculated based on paid trading fees/.test(at(u,'pbk/P5','cex'))));
check('챌린지 CEX 전용 문구 없음',()=>assert(!/CEX 전용/.test(at(u,'ch/CH1'))));
check('부스트에 DEX 행 없음(N7)',()=>{const t=at(u,'etc/BST');assert(!root(u).querySelector('.v22-dexrow')&&!/G-430|G-431|DEX 부스트/.test(t))});
check('맥스보드 DEX 보드',()=>assert(/EdgeX (맥스보드|MaxBoard)/.test(at(u,'mb/BOARD'))));
check('초대 리워드: 계정 선택 없음',()=>{const t=at(u,'inv/IF8','rewards');assert(/관리자가 지정한|admin designated/.test(t)&&!root(u).querySelector('[data-action=selectRewardAccount]'))});
check('지갑 상세 · 홈 지갑 표기는 0x 형식',()=>assert(/0x5290…9EE7/.test(at(u,'home/S4'))));
check('출금 피드는 지갑 전체 주소',()=>assert(/0x52908400098527886E0F7030069857D2E4169EE7/.test(at(u,'etc/FEED'))));
check('백오피스 메뉴 Account',()=>{at(a,'ac/AC-1');assert(/Account/.test(txt(a))&&/계정 리스트/.test(txt(a)))});
check('소유 확인 심사에 DEX 행',()=>assert(/EdgeX/.test(at(a,'ac/AC-2'))&&/10 ?(분|minutes)/.test(at(a,'ac/AC-2'))));
check('거래소 가이드: 기존 화면 · DEX는 단계·지갑 연동·소유 확인 세 섹션, KYC 없음',()=>{const d=at(a,'ex/EX-6','dex');for(const w of ['단계 가이드','지갑 연동 가이드','지갑 주소 찾기','소유 확인 가이드'])assert(d.includes(w),w);assert(/1번 부가\(PC\/영문\/선택\)/.test(at(a,'ex/EX-6','cexModal')),'기존 팝업 14필드');assert(/페이백 엑셀 업로드/.test(at(a,'ex/EX-6','list')),'목록 기존 버튼');assert(!/KYC 내용|거래소 어떻게 가입해요/.test(d),'DEX에 KYC 섹션');assert(/KYC 내용/.test(at(a,'ex/EX-6','cex')),'CEX 기존 섹션');assert(/\.mp4/.test(at(a,'ex/EX-6','dexStep')),'단계 영상')});
check('Edit Detailed Content: 단계 가이드 필드 없음(거래소 가이드로 이동)',()=>{for(const s of ['basic','rightBox','keyFeat','structure','banner','faq','terms'])assert(!/No\. of Guide Steps|Guide Title/.test(at(a,'nw/NW-3',s)),s)});
check('백오피스: 사이드바에 퀴즈 이벤트 메뉴 없음',()=>{const src=fs.readFileSync(path.join(__dirname,FILES.admin),'utf8');assert(!/'Quiz event'/.test(src))});
check('소유 확인: 기존 승인·거절 모달',()=>{assert(/UID 소유권을 승인하시겠습니까/.test(at(a,'ac/AC-2','approve')));assert(/소유 확인 거절|Reject ownership verification/.test(at(a,'ac/AC-2','reject')))});

check('전체 내역: 네트워크 · tx hash 열',()=>{const t=at(a,'pb/PB-1');assert(/tx hash/.test(t)&&!/통합 신청 ID|Request No/.test(t))});
// 변경점 표시
const staleNote=/뒤 4자리|CEX 전용 챌린지|진행률에 포함하지 않으며|소유권 확인 심사는 CEX 전용|소유권 확인 가이드는 CEX 전용|고객센터로 안내합니다|공통 출금 버튼|신청 성공 상태|페이백|DEX 계정도 선택할 수 있습니다/;
for(const [x,keys] of [[u,ukeys],[a,akeys]]){x.w.eval('S.notes=true');for(const k of keys){x.api.nav(k);const notes=x.api.getReviewNotes();check(`${x.mode} ${k} 변경점 표시`,()=>{for(const n of notes)assert(!staleNote.test(n.title+' '+n.body),n.body)});}x.w.eval('S.notes=false')}
u.w.eval('S.notes=true');for(const k of ['own/O1','own/O3','link/PROC','link/ADDR','mb/BOARD','etc/BST']){u.api.nav(k);check(`user ${k} V2.2 변경점 있음`,()=>assert(u.api.getReviewNotes().length>0))}u.w.eval('S.notes=false');
a.w.eval('S.notes=true');for(const k of ['ac/AC-2','pb/PB-1']){a.api.nav(k);check(`admin ${k} V2.2 변경점 있음`,()=>assert(a.api.getReviewNotes().length>0))}a.w.eval('S.notes=false');
check('스크립트 오류 없음',()=>assert.equal(errors.length,0,errors.slice(0,5).join(' | ')));
const fail=results.filter(r=>!r.pass);
fs.writeFileSync(path.join(__dirname,'점검결과_V2.2.json'),JSON.stringify({files:FILES,total:results.length,pass:results.length-fail.length,fail},null,1));
fs.writeFileSync(path.join(__dirname,'_화면텍스트_V2.2.txt'),dump.join('\n'));
console.log(`${results.length-fail.length}/${results.length} 통과`);for(const f of fail.slice(0,40))console.log('FAIL',f.name,'::',f.error);
