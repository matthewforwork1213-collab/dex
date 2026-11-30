// use_figma: __ROOTS__ = JSON array. __APPLY__ = true/false. Light frames only (skips ancestors named /dark/i).
// Tag chip <Chip> #EBEBEB no border · guest gate panel #F5F7F8 + 1px dashed #D8DADB · histogram track #E1E1E1 (fill stays #0031C6) · stars #FFB400.
const ROOTS=__ROOTS__, APPLY=__APPLY__;
const pg=await figma.getNodeByIdAsync('28960:125519'); await figma.setCurrentPageAsync(pg);
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const solid=h=>[{type:'SOLID',color:rgb(h),opacity:1}];
const isDark=n=>{for(let a=n;a&&a.type!=='SECTION'&&a.type!=='PAGE';a=a.parent){ if(/dark/i.test(a.name)) return true;} return false;};
const res={chip:[],gate:[],track:[],fill:[],star:[],skippedDark:0};
for(const rid of ROOTS){
  const root=await figma.getNodeByIdAsync(rid); if(!root) continue;
  const insts=root.findAllWithCriteria({types:['INSTANCE']});
  for(const i of insts){
    if(!/^Reviews/.test(i.name)) continue;
    if(isDark(i)){res.skippedDark++; continue;}
    let m; try{m=await i.getMainComponentAsync();}catch(e){m=null;}
    const mn=m?(m.parent&&m.parent.type==='COMPONENT_SET'?m.parent.name+' '+m.name:m.name):'';
    if(/Tag chip/.test(mn)||/Tag chip/.test(i.name)){
      const c=i.children.find(x=>x.name==='<Chip>'); if(c){ res.chip.push(c.id); if(APPLY){c.fills=solid('#EBEBEB'); c.strokes=[];} }
    } else if(/Histogram row/.test(mn)||/Histogram row/.test(i.name)){
      const t=i.children.find(x=>x.name==='track'); if(t){ res.track.push(t.id); if(APPLY) t.fills=solid('#E1E1E1');
        const f=('children' in t)?t.children.find(x=>x.name==='fill'):null; if(f){res.fill.push(f.id); if(APPLY) f.fills=solid('#0031C6');} }
    } else if(/Write gate panel/.test(i.name)||/Write gate/.test(mn)){
      const tt=i.findOne(x=>x.type==='TEXT'&&/^Log in or sign up to write a review/.test(x.characters));
      if(tt){ res.gate.push(i.id); if(APPLY){ i.fills=solid('#F5F7F8'); const dp=i.dashPattern; i.strokes=solid('#D8DADB'); i.strokeWeight=1; i.dashPattern=(dp&&dp.length)?dp:[4,4]; } }
    }
    if(/Average block|Card|Rating/.test(i.name)){
      const vs=i.findAll(x=>(x.type==='VECTOR'||x.type==='RECTANGLE')&&x.fills!==figma.mixed&&x.fills.length&&x.fills[0].type==='SOLID'&&(x.fills[0].opacity??1)>0.99&&x.fills[0].color.r>0.95&&x.fills[0].color.g>0.6&&x.fills[0].color.g<0.86&&x.fills[0].color.b<0.25);
      for(const v of vs){ res.star.push(v.id); if(APPLY) v.fills=solid('#FFB400'); }
    }
  }
}
return {chip:res.chip.length,gate:res.gate.length,track:res.track.length,fill:res.fill.length,star:res.star.length,skippedDark:res.skippedDark,gateIds:res.gate,sampleChip:res.chip.slice(0,3)};
