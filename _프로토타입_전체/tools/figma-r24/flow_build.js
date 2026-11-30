// 24차: Already have 링크 → 모달 → 가이드 흐름 표시 (PC: 23차 섹션을 D 섹션 위로 이동, 모바일: 모바일 D1 옆 새 섹션)
const pg=await figma.getNodeByIdAsync('28960:125519'); await figma.setCurrentPageAsync(pg);
await figma.loadFontAsync({family:'Noto Sans KR',style:'Bold'}); await figma.loadFontAsync({family:'Noto Sans KR',style:'Regular'});
const RED={r:0.898,g:0.282,b:0.302};
const out={};
const arrow=(parent,pts,ox,oy,name)=>{ // pts absolute; ox,oy = parent's absolute origin
  const minx=Math.min(...pts.map(p=>p[0])), miny=Math.min(...pts.map(p=>p[1]));
  const v=figma.createVector(); parent.appendChild(v);
  const verts=pts.map((p,i)=>({x:p[0]-minx,y:p[1]-miny,strokeCap:i===pts.length-1?'ARROW_LINES':'NONE',strokeJoin:'MITER',cornerRadius:0}));
  const segs=pts.slice(1).map((p,i)=>({start:i,end:i+1,tangentStart:{x:0,y:0},tangentEnd:{x:0,y:0}}));
  v.vectorNetwork={vertices:verts,segments:segs,regions:[]};
  v.strokes=[{type:'SOLID',color:RED}]; v.strokeWeight=4; v.fills=[];
  v.x=minx-ox; v.y=miny-oy; v.name=name; return v;};
const label=(parent,txt,x,y,w,size)=>{const t=figma.createText(); parent.appendChild(t); t.fontName={family:'Noto Sans KR',style:'Bold'}; t.fontSize=size||16; t.characters=txt; t.fills=[{type:'SOLID',color:RED}]; if(w){t.textAutoResize='HEIGHT'; t.resize(w,t.height);} t.x=x; t.y=y; t.name='라벨 · '+txt.replace(/\n/g,' '); return t;};
const memoOf=(parent,x,y,w)=>{const m=figma.createFrame(); parent.appendChild(m); m.name='정책 메모 · Already have 모달 본문'; m.fills=[{type:'SOLID',color:{r:1,g:0.9607843,b:0.8}}]; m.cornerRadius=16;
  m.layoutMode='VERTICAL'; m.paddingLeft=m.paddingRight=24; m.paddingTop=m.paddingBottom=16; m.itemSpacing=12; m.counterAxisSizingMode='FIXED'; m.primaryAxisSizingMode='AUTO'; m.resize(w,100);
  const C={r:0.2823529,g:0.2274510,b:0.0901961};
  const mk=(s,st,sz)=>{const t=figma.createText(); m.appendChild(t); t.fontName={family:'Noto Sans KR',style:st}; t.fontSize=sz; t.characters=s; t.fills=[{type:'SOLID',color:C}]; t.layoutSizingHorizontal='FILL'; t.textAutoResize='HEIGHT'; return t;};
  mk('정책 메모  ·  Already have 모달 본문','Bold',w>500?23:18);
  mk('모달 본문 문단은 어드민 거래소 상세(거래소별)에서 내려주는 값입니다. 거래소마다 다르게 입력하며, Figma의 본문은 표본 문장입니다.','Regular',w>500?20:15);
  mk('STG 예시 「Up to two items allowed.1」은 테스트 입력값입니다(실제 문구 아님).','Regular',w>500?17:13);
  m.x=x; m.y=y; return m;};
// ---- PC
const S=await figma.getNodeByIdAsync('29630:251517');
const pcModal=await figma.getNodeByIdAsync('29630:251518'), pcGuide=await figma.getNodeByIdAsync('29630:252084');
const moModal=await figma.getNodeByIdAsync('29630:251533'), moGuide=await figma.getNodeByIdAsync('29630:252620');
// mobile section
const MS=await figma.getNodeByIdAsync('28960:130789'); const MSx=-53648, MSy=29966;
const NS=figma.createSection(); MS.appendChild(NS); NS.name='DEX 상세 모바일 · Already have 링크 → 모달 → 가이드 (24차)';
NS.x=-38610-MSx; NS.y=39280-MSy; NS.resizeWithoutConstraints(1070,1511);
NS.appendChild(moGuide); moGuide.x=60; moGuide.y=120;
NS.appendChild(moModal); moModal.x=635; moModal.y=120;
const mm=memoOf(NS,635,972,375);
NS.resizeWithoutConstraints(1070,Math.max(120+moGuide.height, mm.y+mm.height)+80);
out.mobileSection=NS.id; out.mobileMemo=mm.id;
// PC section reposition
S.x=-57173; S.y=-10668; S.resizeWithoutConstraints(3240,1693);
S.name='DEX 상세 PC · Already have 링크 → 모달 → 가이드 (23·24차)';
pcModal.x=60; pcModal.y=120; pcGuide.x=1740; pcGuide.y=120;
const pm=memoOf(S,60,1180,710); out.pcMemo=pm.id;
// arrows PC
const a1=arrow(pg,[[-55990,-7596],[-55600,-7596],[-55600,-9588],[-56393,-9588],[-56393,-9648]],0,0,'화살표 · D1 Already have → 모달 (PC)');
const l1=label(S,'클릭 시 모달',1588,1368,140,16);
const a2=arrow(S,[[-56177,-10051],[-55433,-10051]],-57173,-10668,'화살표 · 모달 Learn more → 가이드 (PC)');
const l2=label(S,'Learn more\n클릭 시 가이드',1512,560,220,16);
out.pc={a1:a1.id,l1:l1.id,a2:a2.id,l2:l2.id};
// arrows mobile
const b1=arrow(MS,[[-37290,39790],[-37600,39790]],MSx,MSy,'화살표 · 모바일 D1 Already have → 모달');
const k1=label(MS,'클릭 시\n모달',-37532-MSx,39805-MSy,80,14);
const NSx=-38610, NSy=39280;
const b2=arrow(NS,[[-37935,39879],[-38175,39879]],NSx,NSy,'화살표 · 모바일 모달 Learn more → 가이드');
const k2=label(NS,'Learn more\n클릭 시 가이드',445,620,180,14);
out.mo={b1:b1.id,k1:k1.id,b2:b2.id,k2:k2.id};
out.S={x:S.x,y:S.y,w:S.width,h:S.height}; out.NS={x:NS.x,y:NS.y,w:NS.width,h:NS.height};
return out;
