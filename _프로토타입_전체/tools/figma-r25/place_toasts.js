// 25차: 화면 줄(섹션 안 PC/모바일 화면 프레임 묶음)마다 오류 공통 토스트 유닛(29649:138260 복제)을 겹침 없이 붙인다.
// __APPLY__ false = 위치만 계산. 이메일 섹션(29060:101537)·문서 프레임 제외.
const APPLY=__APPLY__;
const pg=await figma.getNodeByIdAsync('28960:125519'); await figma.setCurrentPageAsync(pg);
const MASTER=await figma.getNodeByIdAsync('29649:138260');
const W=343,H=96,PAD=40,GAP=60;
const EXCL=new Set(['29060:101537']);
const isScreen=c=>(c.type==='FRAME'||c.type==='INSTANCE'||c.type==='COMPONENT')&&c.visible&&c.height>=560&&((c.width>=1200&&c.width<=1960)||(c.width>=360&&c.width<=440))&&!/^오류 공통 토스트/.test(c.name);
const ov=(a,b)=>a.x<b.r&&b.x<a.r&&a.y<b.b&&b.y<a.b;
const rect=(x,y,w,h)=>({x,y,r:x+w,b:y+h});
const res=[], fails=[];
const placeIn=(s,rows,isPage)=>{
  const obs=s.children.filter(c=>c.visible).map(c=>rect(c.x-PAD,c.y-PAD,c.width+2*PAD,c.height+2*PAD));
  for(const row of rows){
    const L=row.x,R=row.r,T=row.y,B=row.b;
    const cands=[[R+GAP,T],[L-GAP-W,T],[L,T-H-PAD-10],[L,B+PAD+10]];
    for(let k=1;k*250<B-T;k++){cands.push([R+GAP,T+k*250]);cands.push([L-GAP-W,T+k*250]);}
    let pick=null, ext=false;
    const free=(x,y)=>!obs.some(o=>ov(rect(x,y,W,H),o));
    for(const [x,y] of cands){ if(!free(x,y)) continue; if(isPage||(x>=20&&y>=20&&x+W<=s.width-20&&y+H<=s.height-20)){pick=[x,y];break;} }
    if(!pick&&!isPage){ // try extending section to the right or bottom
      const par=s.parent; const sib=par.children.filter(c=>c!==s&&c.visible&&c.type!=='VECTOR'&&!/^(화살표|라벨)/.test(c.name));
      for(const [x,y,dir] of [[R+GAP,T,'r'],[L,B+PAD+10,'b']]){
        if(!free(x,y)||x<20||y<20) continue;
        const nw=Math.max(s.width,x+W+GAP), nh=Math.max(s.height,y+H+GAP);
        const sr=rect(s.x,s.y,nw,nh);
        if(sib.some(c=>ov(sr,rect(c.x,c.y,c.width,c.height)))) continue;
        if(par.type==='SECTION'&&(sr.r>par.width||sr.b>par.height)) continue;
        pick=[x,y]; ext=[nw,nh]; break; }
    }
    if(!pick){fails.push([s.id,row.cls,row.n,row.first].join('|'));continue;}
    let id='';
    if(APPLY){ if(ext) s.resizeWithoutConstraints(ext[0],ext[1]); const u=MASTER.clone(); s.appendChild(u); u.x=pick[0]; u.y=pick[1]; u.name='오류 공통 토스트 · Something went wrong.'; id=u.id+'|'+u.children[1].id; }
    obs.push(rect(pick[0]-PAD,pick[1]-PAD,W+2*PAD,H+2*PAD));
    res.push([s.id,row.cls,row.n,Math.round(pick[0])+','+Math.round(pick[1]),ext?'ext'+ext.map(Math.round).join('x'):'',id,row.first].join('|'));
  }
};
const rowsOf=scr=>{const items=scr.map(c=>({x:c.x,y:c.y,r:c.x+c.width,b:c.y+c.height,cls:c.width>=1200?'PC':'MO',n:c.name})).sort((a,b)=>a.y-b.y||a.x-b.x);
  const rows=[]; for(const it of items){let row=rows.find(r=>r.cls===it.cls&&Math.abs(r.y0-it.y)<150); if(!row){row={cls:it.cls,y0:it.y,items:[]};rows.push(row);} row.items.push(it);}
  return rows.map(r=>({cls:r.cls+(r.items.every(i=>/dark/i.test(i.n))?'-dark':''),n:r.items.length,x:Math.min(...r.items.map(i=>i.x)),y:Math.min(...r.items.map(i=>i.y)),r:Math.max(...r.items.map(i=>i.r)),b:Math.max(...r.items.map(i=>i.b)),first:r.items[0].n.slice(0,40)}));};
const visit=s=>{ if(EXCL.has(s.id)) return; const scr=s.children.filter(isScreen); if(scr.length) placeIn(s,rowsOf(scr),false); for(const c of s.children.filter(c=>c.type==='SECTION')) visit(c); };
for(const s of pg.children.filter(c=>c.type==='SECTION')) visit(s);
const pageScr=pg.children.filter(c=>isScreen(c)&&c.id!=='28988:126328');
if(pageScr.length) placeIn(pg,rowsOf(pageScr),true);
// 마스터(29649:138260)는 수동 배치 후 따로 지운다
return {placed:res.length,fails,res};
