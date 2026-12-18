// Stable identities live beside the financial data and are never serialized.
const LayoutIdentity=(()=>{
 const ids=new WeakMap();let sequence=0;
 function id(kind,row){if(!ids.has(row))ids.set(row,kind+'-'+(++sequence));return ids.get(row)}
 function transfer(kind,oldRow,newRow){ids.set(newRow,id(kind,oldRow))}
 function snapshot(state){
  let result=JSON.parse(JSON.stringify(state));
  for(const k of Object.keys(state))if(Array.isArray(state[k]))state[k].forEach((row,i)=>{
   if(row&&typeof row==='object')transfer(k,row,result[k][i]);
  });
  return result;
 }
 return {id,transfer,snapshot};
})();

const LayoutMotion=(()=>{
 let previous=null,entries=new Map(),ghosts=new Map(),toastMotion=null,toastVisible=false;
 const selector='[data-layout-id]',listSelector='[data-layout-list]';
 const rect=el=>{let r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}};
 const doc=(r)=>[r.x+scrollX,r.y+scrollY];
 const intersects=(r,c)=>r.x<c.x+c.w&&r.x+r.w>c.x&&r.y<c.y+c.h&&r.y+r.h>c.y;
 function clipFor(el,cache=new Map()){
  let r={x:0,y:0,w:innerWidth,h:innerHeight},wrap=el.closest('.table-wrap');
  if(!wrap)return r;
  if(!cache.has(wrap))cache.set(wrap,rect(wrap));
  let w=cache.get(wrap),x=Math.max(r.x,w.x),y=Math.max(r.y,w.y);
  return {x,y,w:Math.max(0,Math.min(r.x+r.w,w.x+w.w)-x),h:Math.max(0,Math.min(r.y+r.h,w.y+w.h)-y)};
 }
 function visualClone(el,r,clip){
  let holder=document.createElement('div');holder.className='layout-ghost';holder.inert=true;holder.setAttribute('aria-hidden','true');
  Object.assign(holder.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px',
   clipPath:'inset('+Math.max(0,clip.y-r.y)+'px '+Math.max(0,r.x+r.w-clip.x-clip.w)+'px '+Math.max(0,r.y+r.h-clip.y-clip.h)+'px '+Math.max(0,clip.x-r.x)+'px)'});
  if(el.tagName==='TR'){
   let table=document.createElement('table'),cols=document.createElement('colgroup');
   for(const cell of el.cells){let col=document.createElement('col');col.style.width=rect(cell).w+'px';cols.appendChild(col)}
   table.appendChild(cols);let tbody=document.createElement('tbody');tbody.appendChild(el.cloneNode(true));table.appendChild(tbody);
   table.style.tableLayout='fixed';table.style.width=r.w+'px';holder.appendChild(table);
  }else holder.appendChild(el.cloneNode(true));
  let clone=holder.querySelector('[data-layout-id]');
  if(clone){clone.style.removeProperty('transform');clone.style.removeProperty('opacity');clone.classList.remove('layout-moving')}
  holder.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  return holder;
 }
 function before(page,reason='update',currentIds=null){
  let main=document.getElementById('main');
  if(!main||main.dataset.motionPage!==page){previous=null;clear();return}
  let lists=new Map(),items=new Map(),clips=new Map();
  main.querySelectorAll(listSelector).forEach(list=>{
   let wrap=list.matches('.table-wrap')?list:list.querySelector('.table-wrap');
   let emptyNode=list.querySelector('.empty'),emptyClone=null;
   if(emptyNode&&motionEnabled()){
    let r=rect(emptyNode),clip=clipFor(emptyNode,clips);
    if(intersects(r,clip))emptyClone=visualClone(emptyNode,r,clip);
   }
   lists.set(list.dataset.layoutList,{scroll:wrap?.scrollLeft||0,empty:!!emptyNode,emptyClone});
  });
  main.querySelectorAll(selector).forEach(el=>{
   let r=rect(el),clip=clipFor(el,clips),id=el.dataset.layoutId;
   let entry=entries.get(id),visible=intersects(r,clip);
   const removed=reason==='data'&&(!currentIds||(!currentIds.has(id)&&!id.startsWith('summary:')));
   items.set(id,{r,visible,velocity:entry?.motion.velocity,clone:removed&&visible?visualClone(el,r,clip):null});
  });
  previous={page,reason,lists,items};
 }
 function removeGhost(id){
  let g=ghosts.get(id);if(g){g.motion.stop();g.el.remove();ghosts.delete(id)}
 }
 function exit(id,snap){
  if(!snap.clone||!motionEnabled())return;
  removeGhost(id);let el=snap.clone;document.body.appendChild(el);
  let motion=WealthMotion.spring(1,{physics:WealthMotion.config.gentle,update:p=>{
   el.style.opacity=String(Math.max(0,p));el.style.transform='scale('+(.97+.03*p)+','+Math.max(.001,p)+')';
  },finish:()=>{el.remove();ghosts.delete(id)}});
  ghosts.set(id,{el,motion});motion.retarget(0);
 }
 function paint(entry,v){
  let [x,y,alpha,sx,sy]=v,el=entry.el;if(!el.isConnected)return;
  el.style.transform='translate3d('+(x-entry.x)+'px,'+(y-entry.y)+'px,0) scale('+sx+','+sy+')';
  el.style.opacity=String(Math.max(0,Math.min(1,alpha)));
 }
 function cleanStyle(el){el.style.removeProperty('transform');el.style.removeProperty('opacity');el.classList.remove('layout-moving')}
 function after(page){
  let main=document.getElementById('main'),snap=previous;previous=null;
  if(!main||!snap||snap.page!==page)return;
  main.querySelectorAll(listSelector).forEach(list=>{
   let old=snap.lists.get(list.dataset.layoutList),wrap=list.matches('.table-wrap')?list:list.querySelector('.table-wrap');
   if(old&&wrap)wrap.scrollLeft=old.scroll;
   let empty=list.querySelector('.empty');
   if(old&&empty&&!old.empty&&motionEnabled())WealthMotion.tween(0,{
    duration:WealthMotion.config.duration.normal,update:p=>{empty.style.opacity=String(p);empty.style.transform='translateY('+((1-p)*8)+'px)'},
    finish:()=>{empty.style.removeProperty('opacity');empty.style.removeProperty('transform')}
   }).retarget(1);
   if(old?.empty&&!empty&&motionEnabled()){
    if(old.emptyClone)exit('empty:'+list.dataset.layoutList,{clone:old.emptyClone,visible:true});
    list.querySelectorAll(selector).forEach((el,i)=>{if(i<12)el.classList.add('layout-enter')});
   }
  });
  let seen=new Set(),clips=new Map();
  // Batch geometry reads before writing any transforms.
  let measured=[...main.querySelectorAll(selector)].map(el=>({el,r:rect(el),clip:clipFor(el,clips)}));
  measured.forEach(({el,r,clip})=>{
   let id=el.dataset.layoutId,[x,y]=doc(r),old=snap.items.get(id),entry=entries.get(id);
   seen.add(id);
   if(!motionEnabled()||!r.w||!r.h){if(entry){entry.motion.stop();cleanStyle(entry.el);entries.delete(id)}return}
   if(old&&!old.visible&&!intersects(r,clip)){
    if(entry){entry.motion.stop();cleanStyle(entry.el);entries.delete(id)}return;
   }
   let ghost=ghosts.get(id),start,velocity;
   if(ghost){
    let g=rect(ghost.el);start=[...doc(g),Number(ghost.el.style.opacity||0),.97,Math.max(.01,g.h/r.h)];
    velocity=[0,0,ghost.motion.velocity,0,0];removeGhost(id);
   }else if(old){
    start=[...doc(old.r),1,1,1];velocity=entry?.motion.velocity||[0,0,0,0,0];
    if(entry){let v=entry.motion.value;start[2]=v[2];start[3]=v[3];start[4]=v[4]}
   }else{
    // Only visible additions animate. Large lists stay inexpensive.
    if(!intersects(r,clip))return;
    start=[x,y+6,0,.985,.985];velocity=[0,0,0,0,0];
   }
   let target=[x,y,1,1,1];
   if(entry){entry.motion.stop();cleanStyle(entry.el)}
   if(Math.abs(start[0]-x)+Math.abs(start[1]-y)<.5&&start[2]===1&&start[3]===1&&start[4]===1){
    cleanStyle(el);entries.delete(id);return;
   }
   entry={el,x,y,motion:null};el.classList.add('layout-moving');
   entry.motion=WealthMotion.spring(start,{velocity,physics:WealthMotion.config.gentle,restDelta:.04,restSpeed:.3,
    update:v=>paint(entry,v),finish:()=>{cleanStyle(entry.el);entries.delete(id)}});
   entries.set(id,entry);paint(entry,start);entry.motion.retarget(target);
  });
  if(snap.reason==='data')for(const [id,old] of snap.items)if(!seen.has(id)&&old.visible)exit(id,old);
  for(const [id,entry] of entries)if(!seen.has(id)){entry.motion.stop();cleanStyle(entry.el);entries.delete(id)}
 }
 function clear(){
  for(const e of entries.values()){e.motion.stop();cleanStyle(e.el)}entries.clear();
  for(const id of [...ghosts.keys()])removeGhost(id);
 }
 function toast(el,show){
  toastVisible=show;
  if(!toastMotion)toastMotion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:p=>{
   el.style.opacity=String(Math.max(0,Math.min(1,p)));
   el.style.transform='translateY('+((1-p)*10)+'px) scale('+(.98+.02*p)+')';
  },finish:()=>{if(!toastVisible)el.classList.remove('show')}});
  if(show)el.classList.add('show');
  toastMotion.retarget(show?1:0);
 }
 return {before,after,clear,toast};
})();
