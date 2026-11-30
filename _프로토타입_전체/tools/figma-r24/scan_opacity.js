// use_figma: replace __ROOTS__ with JSON array of root ids.
// Opaque #0031C6 fills inside instances. Counterpart lookup order:
//  1) id minus first segment (outermost main, local)  2) child-index path in outermost main (library)
//  3) child-index path in nearest instance main (when swaps break the path). Counterpart paint opacity <0.5 => candidate.
const ROOTS=__ROOTS__;
const pg=await figma.getNodeByIdAsync('28960:125519'); await figma.setCurrentPageAsync(pg);
const isBlue=c=>Math.abs(c.r)<0.01&&Math.abs(c.g-49/255)<0.01&&Math.abs(c.b-198/255)<0.01;
const hex=c=>'#'+[c.r,c.g,c.b].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('').toUpperCase();
const out=[]; let count=0,blue=0,inInst=0,unres=0; const mc=new Map(); const byId={};
const mainOf=async inst=>{let m=mc.get(inst.id); if(m===undefined){try{m=await inst.getMainComponentAsync();}catch(e){m=null;} mc.set(inst.id,m);} return m;};
const walk=(m,path)=>{let s=m; for(const i of path){ if(!s||!('children' in s)||!s.children[i]) return null; s=s.children[i]; } return s;};
for(const rid of ROOTS){
  const root=await figma.getNodeByIdAsync(rid); if(!root) continue;
  const stack=[root];
  while(stack.length){
    const n=stack.pop(); count++;
    if('children' in n) for(const c of n.children) stack.push(c);
    if(!('fills' in n)||n.fills===figma.mixed||!n.fills.length) continue;
    const fi=n.fills.findIndex(p=>p.type==='SOLID'&&p.visible!==false&&isBlue(p.color)&&(p.opacity??1)>0.99);
    if(fi<0) continue; blue++;
    if(!n.id.startsWith('I')) continue; inInst++;
    let s=null, how='';
    const seg=n.id.slice(1).split(';').slice(1); const cid=seg.length>1?'I'+seg.join(';'):seg[0];
    if(byId[cid]===undefined){try{byId[cid]=await figma.getNodeByIdAsync(cid);}catch(e){byId[cid]=null;}}
    if(byId[cid]){s=byId[cid]; how='id';}
    const chain=[]; let a=n; let top=null, near=null;
    while(a.parent&&a.parent.type!=='PAGE'&&a.parent.type!=='SECTION'){ chain.unshift(a.parent.children.indexOf(a)); a=a.parent; if(a.type==='INSTANCE'){ top={inst:a,len:chain.length}; if(!near) near={inst:a,len:chain.length}; } }
    if(!s&&top){ s=walk(await mainOf(top.inst),chain.slice(chain.length-top.len)); how='top'; }
    if(!s&&near){ s=walk(await mainOf(near.inst),chain.slice(chain.length-near.len)); how='near'; }
    if(!s||!('fills' in s)||s.fills===figma.mixed){unres++;continue;}
    const sp=s.fills[fi]; if(!sp||sp.type!=='SOLID') continue;
    const so=sp.opacity??1;
    if(so<0.5) out.push([n.id,n.name.slice(0,24),Math.round(n.width)+'x'+Math.round(n.height),how,s.id,hex(sp.color),'op'+so.toFixed(2),'fi'+fi].join('|'));
  }
}
return {count,blue,inInst,unres,n:out.length,out:out.slice(0,120)};
