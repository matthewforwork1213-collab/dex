// 16. 블로그형 가입 가이드 — 거래소 상세 `Already have an account?` → 모달 `Do you already have a {거래소} account?` → `Learn more` → 가이드 페이지
// 사용자 결정 2026-11-30: DEX 상세에도 STG(CEX 거래소 상세)와 같은 흐름. 어드민 = 거래소 상세 `기존 계정 유의사항 입력`(모달 본문, 거래소별) · `가입 가이드(블로그)`(가이드 글) 드롭다운에 DEX 포함
// 노출(STG 수집본 _프로토타입_실사이트/pages/*exchangeDetail* 게스트·회원 비교): 게스트 · 그 거래소를 연동하지 않은 회원에게 보임, 연동한 회원(Trade 버튼)에게는 없음
// 모양: 웹 = 오퍼 박스 버튼 아래 글자 링크(STG CtaAlreadyText 15/26 500 #1c1c1e · 가운데) · 모바일 게스트 = 하단 고정 바 외곽선 버튼(Figma D4 sticky) · 모달 = 실서비스 CenterPopup(행 모달과 같은 값)
// 정책 B-7 · REQ-736 · REQ-737 · 문구표 #133~#135 · 정보구조도_사용자 「가입 가이드(블로그)」
const GUIDE_DEX={lighter:'Lighter',apex:'ApeX',edgex:'EdgeX',aster:'Aster'};
const GUIDE_URL={Lighter:'https://lighter.xyz',ApeX:'https://omni.apex.exchange',EdgeX:'https://www.edgex.exchange',Aster:'https://www.asterdex.com'};
const gName=st=>GUIDE_DEX[st]||(window.SITEG&&SITEG.ex)||st||'EdgeX';
const gSlug=n=>String(n).toLowerCase().replace(/\s+/g,'-');
const gDex=n=>Object.values(GUIDE_DEX).includes(n);
// 모달 — 본문은 어드민 거래소 상세 `기존 계정 유의사항 입력` 값(거래소별 · 표본 = STG 원문). 버튼: `Learn more`(파랑) = 가이드 페이지 · `Contact Customer Support`(글자) = 고객지원 · X = 닫기
function alreadyDialog(ex,close){
 const mo=S.vp==='mo';
 const b=(t,act,go,i)=>`<button type="button" data-pop-act="${act}" data-go="${go}" data-guide-ex="${esc(ex)}" style="display:flex;justify-content:center;align-items:center;width:100%;border:0;cursor:pointer;font:inherit;font-weight:500;${i?'padding:12px 0;margin:0;background:none;font-size:14px;line-height:14px;color:rgba(0,0,0,.6)':'padding:8px 24px;margin:0 0 8px;border-radius:4px;background:var(--blue);color:#fff;font-size:15px;line-height:26px;letter-spacing:-.15px'}">${t}</button>`;
 return `<div role="dialog" aria-modal="true" data-already-dlg style="position:relative;background:#fff;border-radius:4px;box-shadow:0 6px 30px 5px rgba(0,0,0,.12),0 16px 24px 2px rgba(0,0,0,.14),0 8px 10px -5px rgba(0,0,0,.2);width:${mo?'100%':'480px'};max-width:480px;box-sizing:border-box;padding:24px;text-align:left"><div style="margin-bottom:24px"><p style="margin:0 0 16px;padding-right:28px;font-size:20px;line-height:32px;font-weight:500;letter-spacing:.15px;color:rgba(0,0,0,.87)">Do you already have a ${esc(ex)} account?</p><p style="margin:4px 0 24px;font-size:14px;line-height:21px;letter-spacing:.17px;color:rgba(0,0,0,.6)">If you have an existing ${esc(ex)} account, please contact customer support.</p>${b('Learn more','guide',(gDex(ex)?'dex.guide:':'cex.guide:')+gSlug(ex),0)}${b('Contact Customer Support','support','support.main',1)}</div><button type="button" aria-label="close" data-pop-act="close" data-go="${close||'dex.detail:close'}" style="position:absolute;right:24px;top:24px;width:18px;height:18px;padding:0;border:0;background:none;cursor:pointer;display:block"><svg viewBox="0 0 24 24" width="18" height="18" style="display:block"><path d="M20.094 5.72a1.282 1.282 0 1 0-1.813-1.814L12 10.187l-6.28-6.28a1.282 1.282 0 1 0-1.814 1.812L10.187 12l-6.28 6.28a1.282 1.282 0 0 0 1.812 1.814L12 13.813l6.28 6.28a1.282 1.282 0 0 0 1.814-1.812L13.813 12l6.28-6.28Z" fill="rgba(0,0,0,.56)"/></svg></button></div>`}
// 오퍼 박스 글자 링크(세 번째 영역) — STG CtaAlreadyText
const alreadyLink=ex=>`<button type="button" data-already="${esc(ex)}" data-go="dex.detail:already" style="width:100%;margin-top:4px;padding:8px 11px;border:0;background:none;cursor:pointer;font:inherit;font-size:15px;line-height:26px;font-weight:500;letter-spacing:-.15px;color:#1c1c1e;text-align:center">Already have an account?</button>`;
window.GUIDEX={alreadyDialog,alreadyLink};

// ---------- 가이드 페이지(블로그형) — 어드민 `가입 가이드(블로그)` 글. 머리: GUIDES · 제목 · 작성자 · 날짜, 본문 = 운영 입력(표본: 인사 · 공식 사이트 링크 · 혜택 1·2 · Don't miss out) ----------
function guidePage(ex,o={}){
 const mo=S.vp==='mo',dex=gDex(ex),url=GUIDE_URL[ex]||('https://www.'+gSlug(ex)+'.com');
 const back=o.back||(dex?'back:dex.detail:'+gSlug(ex):'back:cexd:'+gSlug(ex));
 const p=t=>`<p style="margin:0 0 20px;font-size:16px;line-height:1.75;letter-spacing:.15px;color:rgba(0,0,0,.87)">${t}</p>`;
 const h=t=>`<h3 style="margin:36px 0 12px;font-size:20px;line-height:1.6;font-weight:600;color:rgba(0,0,0,.87)">${t}</h3>`;
 const a=(t,href)=>`<a href="${href}" target="_blank" rel="noopener" data-guide-out style="color:var(--blue);text-decoration:underline;word-break:break-all">${t}</a>`;
 const body=`${p(`Hello, this is TetherMax. In this guide, we will show you how to create a ${ex} account through TetherMax so that you receive cashback on your trading fees from your very first trade.`)}
  ${p(`Start by visiting the official ${ex} website: ${a(url,url)}`)}
  ${h(`Benefit 1. Cashback on every trade`)}${p(dex?`Accounts created through TetherMax receive a share of the trading fees you pay on ${ex} as cashback. Link your wallet address on TetherMax and your cashback is recorded automatically.`:`Accounts created through TetherMax receive a share of the trading fees you pay on ${ex} as cashback. Link your UID on TetherMax and your cashback is recorded automatically.`)}
  ${h(`Benefit 2. ${dex?'Paid to your wallet automatically':'Track your cashback in one place'}`)}${p(dex?`Once your cashback reaches 10 USDT, TetherMax sends it to your linked wallet automatically. Gas fees are covered by TetherMax.`:`See your cashback by exchange, account and date in Cashback Summary.`)}
  ${h(`Don’t miss out`)}${p(`Already have a ${ex} account? Contact our customer support team and we will help you check whether it can be linked.`)}`;
 const w=mo?'100%':'800px';
 return `<div style="background:#fff;min-height:${mo?812:900}px;padding:${mo?'16px 16px 48px':'40px 0 80px'}"><div style="width:${w};max-width:100%;margin:0 auto">
  <button class="icon-btn" type="button" aria-label="Back" data-go="${back}" style="margin:0 0 ${mo?16:24}px -8px"><img class="ic" src="${A('cmn-ic-back.svg')}" alt=""></button>
  <div style="font-size:12px;line-height:1.66;font-weight:600;letter-spacing:1px;color:var(--blue)">GUIDES</div>
  <h1 style="margin:8px 0 12px;font-size:${mo?24:32}px;line-height:1.3;font-weight:700;color:rgba(0,0,0,.87)">How to create ${esc(ex)} Cashback Account (feat. TetherMax)</h1>
  <div style="font-size:14px;line-height:1.43;color:rgba(0,0,0,.6)">TetherMax · 2026.11.12</div>
  <hr class="divider" style="margin:${mo?20:28}px 0">
  <article data-guide-body>${body}</article></div></div>`}
const GUIDE_NOTE='블로그형 가입 가이드 — 글은 어드민 `가입 가이드(블로그)`에서 거래소별로 작성(제목 · 작성자 · 날짜 · 본문). 본문은 운영 입력 표본(STG 글 구성: 인사 · 공식 사이트 링크 · 혜택 1·2 · Don’t miss out). 진입: 거래소 상세 `Already have an account?` → 모달 `Learn more`(사용자 결정 2026-11-30 · REQ-737). 경로 웹 `/{lang}/dex/{slug}/guide` · CEX `/{lang}/exchangeDetail/{slug}/guide`(정보구조도_사용자). ← = 그 거래소 상세';
R.screen({id:'dex.guide',group:'dex',title:'가입 가이드 (블로그형)',route:'/dex/{slug}/guide',fu:['FU-054'],
 shell:{nav:'cashback',accent:false,moNav:'home'},
 states:Object.keys(GUIDE_DEX).filter(k=>k!=='lighter').concat(['lighter']).map(k=>({id:k,label:`${GUIDE_DEX[k]} 가이드`,figma:null,note:GUIDE_NOTE+(k==='lighter'?' · Lighter 온보딩 후(보류 G-428)':'')})),
 render(st){return guidePage(gName(st))}});
R.screen({id:'cex.guide',group:'cex',title:'가입 가이드 (블로그형 · CEX)',route:'/exchangeDetail/{slug}/guide',fu:[],
 shell:{nav:'cashback',accent:false,moNav:'home'},
 states:[{id:'bitget',label:'Bitget 가이드',figma:null,note:GUIDE_NOTE},{id:'binance',label:'Binance 가이드',figma:null,note:GUIDE_NOTE}],
 render(st){const n=(window.SITEG&&SITEG.ex)||{bitget:'Bitget',binance:'Binance'}[st]||'Bitget';return guidePage(n)}});

// ---------- 목록판 동작: 링크 → 모달(연 화면 위 · 기록 없음) → Learn more = 가이드 페이지 · Contact Customer Support · X · 배경 · Esc = 닫기 ----------
// DEX 상세 기본 상태는 실제 동작판 코드로 그려지므로(embed) 그 안의 클릭은 사이트 런타임(site2.go)이 같은 모달을 연다. 여기는 목록판이 직접 그린 상태(dex.detail:already 등)용
if(!window.__guideBound&&typeof document!=='undefined'&&document.addEventListener){window.__guideBound=1;
 const fx=(el,kf)=>{if(!el||!el.animate||(window.MOTION&&MOTION.reduced&&MOTION.reduced()))return null;try{return el.animate(kf,{duration:225,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'})}catch(e){return null}};
 let POP=null;
 const close=now=>{if(!POP)return;const el=POP;POP=null;if(now)return el.remove();el.style.pointerEvents='none';const a=fx(el,[{opacity:1},{opacity:0}]);fx(el.firstElementChild,[{transform:'none'},{transform:'translateY(-30px)'}]);if(a)a.onfinish=()=>el.remove();else el.remove()};
 const open=ex=>{close(true);const f=document.getElementById('pt-frame');if(!f)return;const el=document.createElement('div');el.className='scrim pt-fixed center';el.setAttribute('data-guide-pop','');el.style.cssText='background:rgba(0,0,0,.7);align-items:center;z-index:40';el.innerHTML=alreadyDialog(ex);f.appendChild(el);POP=el;fx(el,[{opacity:0},{opacity:1}]);fx(el.firstElementChild,[{transform:'translateY(30px)'},{transform:'none'}])};
 window.addEventListener('click',e=>{
  const t=e.target;if(!t||!t.closest)return;const fr=document.getElementById('pt-frame');if(!fr||!fr.contains(t)||(window.PT_EMBED&&PT_EMBED.on()&&PT_EMBED.owns(t)))return;
  const stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(POP&&POP.contains(t)){
   if(t===POP){stop();return close()}
   const b=t.closest('[data-pop-act]');if(!b)return;stop();const k=b.dataset.popAct;
   if(k==='close')return close();
   close(true);return go(b.dataset.go);
  }
  const l=t.closest('[data-already]');if(l&&!/^dex\.detail:already$/.test(S.screen+':'+S.state)){stop();return open(l.dataset.already)}
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&POP)close()});
 window.addEventListener('hashchange',()=>close(true));
}
