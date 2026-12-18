// Anchored holding detail. A single spring drives both directions of the flight.
const HoldingGeometry=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function visible(row,clip,viewport){
  let x=clamp(Math.max(row.x,clip.x),0,viewport.w-1),y=clamp(Math.max(row.y,clip.y),0,viewport.h-1);
  return {x,y,w:Math.max(1,Math.min(viewport.w,row.x+row.w,clip.x+clip.w)-x),
   h:Math.max(1,Math.min(viewport.h,row.y+row.h,clip.y+clip.h)-y),row};
 }
 function destination(from,viewport,height){
  let w=Math.min(Math.max(1,viewport.w-24),Math.max(480,from.w+32));
  let h=Math.min(Math.max(1,viewport.h-24),Math.max(from.h+32,height));
  return {x:clamp(from.x,12,Math.max(12,viewport.w-w-12)),
   y:clamp(from.y-(h-from.h)/2,12,Math.max(12,viewport.h-h-12)),w,h};
 }
 return {clamp,visible,destination};
})();
if(typeof module==='object'&&module.exports)module.exports=HoldingGeometry;
const HoldingExpansion=(()=>{
 let dialog,surface,body,preview,shared,slot,closeButton,motion=null,source=null,trigger=null;
 let closing=false,from=null,to=null,titleFrom=null,titleTo=null,progress=0,record=null;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const rect=el=>{let r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}};
 function visibleRow(row){
  let r=rect(row),wrap=row.closest('.table-wrap'),clip=wrap?rect(wrap):{x:0,y:0,w:innerWidth,h:innerHeight};
  return HoldingGeometry.visible(r,clip,{w:innerWidth,h:innerHeight});
 }
 function titleBounds(el){
  let a=rect(el.firstElementChild),b=rect(el.lastElementChild);
  return {x:a.x,y:Math.min(a.y,b.y),w:b.x+b.w-a.x,h:Math.max(a.y+a.h,b.y+b.h)-Math.min(a.y,b.y)};
 }
 function ensure(){
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.className='holding-flight-dialog';
  dialog.setAttribute('aria-label','Holding details');
  dialog.innerHTML='<div class="holding-flight-surface"></div><div class="holding-flight-preview" aria-hidden="true"></div>'+
   '<div class="holding-flight-shared" aria-hidden="true"></div><div class="holding-flight-body"></div>';
  document.body.appendChild(dialog);
  surface=dialog.querySelector('.holding-flight-surface');preview=dialog.querySelector('.holding-flight-preview');
  shared=dialog.querySelector('.holding-flight-shared');body=dialog.querySelector('.holding-flight-body');
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('click',e=>{
   if(!closing||e.detail===0||!source?.isConnected)return;
   let r=visibleRow(source);
   if(e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y&&e.clientY<=r.y+r.h){
    e.preventDefault();e.stopPropagation();reopen();
   }
  },true);
  dialog.addEventListener('click',e=>{
   if(e.target===dialog){
    let r=source?.isConnected?visibleRow(source):null;
    if(closing&&r&&e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y&&e.clientY<=r.y+r.h)reopen();
    else close();
   }
  });
  window.addEventListener('resize',refresh,{passive:true});
  window.addEventListener('scroll',e=>{if(e.target===document||e.target===window||e.target.contains?.(source))refresh()},{passive:true,capture:true});
 }
 function measure(){
  if(!source?.isConnected)return;
  from=visibleRow(source);
  // The body is laid out at its final size before the flight begins.
  let w=Math.min(innerWidth-24,Math.max(480,from.w+32));
  body.style.width=w+'px';body.style.height='auto';
  to=HoldingGeometry.destination(from,{w:innerWidth,h:innerHeight},body.scrollHeight);
  let h=to.h;
  body.style.height=h+'px';body.style.left=to.x+'px';body.style.top=to.y+'px';
  titleFrom=titleBounds(source.querySelector('.asset-cell'));
  titleTo=titleBounds(slot);
  surface.style.width=w+'px';surface.style.height=h+'px';
  let r=from.row;
  preview.style.left=from.x+'px';preview.style.top=from.y+'px';
  preview.style.width=from.w+'px';preview.style.height=from.h+'px';
  let table=preview.querySelector('table');table.style.left=(r.x-from.x)+'px';table.style.top=(r.y-from.y)+'px';table.style.width=r.w+'px';
 }
 const ease=(x,a,b)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 function paint(p){
  if(!from||!to)return;
  progress=p;
  let mix=(a,b)=>a+(b-a)*p;
  let x=mix(from.x,to.x),y=mix(from.y,to.y),w=mix(from.w,to.w),h=mix(from.h,to.h);
  let sx=Math.max(.001,w/to.w),sy=Math.max(.001,h/to.h),radius=mix(10,18);
  surface.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+sx+','+sy+')';
  surface.style.borderRadius=(radius/sx)+'px / '+(radius/sy)+'px';
  surface.style.boxShadow='0 '+(4+12*p)+'px '+(12+24*p)+'px #0003';
  preview.style.opacity=String(1-ease(p,.08,.42));
  body.style.opacity=String(ease(p,.34,.82));
  body.style.pointerEvents=p>.72?'auto':'none';
  let a=titleFrom,b=titleTo;
  shared.style.transform='translate3d('+mix(a.x,b.x)+'px,'+mix(a.y,b.y)+'px,0) scale('+
   Math.max(.01,mix(1,b.w/Math.max(1,a.w)))+','+Math.max(.01,mix(1,b.h/Math.max(1,a.h)))+')';
  shared.style.width=a.w+'px';shared.style.height=a.h+'px';
 }
 function refresh(){if(!dialog?.open)return;measure();paint(progress)}
 function cloneTitle(){
  let cell=source.querySelector('.asset-cell').cloneNode(true);
  cell.querySelector('button')?.replaceWith(Object.assign(document.createElement('span'),{className:'table-action',textContent:trigger.textContent}));
  return cell;
 }
 function open(row,button,k,i,details){
  ensure();
  if(dialog.open){if(source===row&&closing)reopen();return}
  source=row;trigger=button;record={k,i};closing=false;progress=0;
  let table=document.createElement('table'),cols=document.createElement('colgroup');
  for(const td of row.cells){let col=document.createElement('col');col.style.width=rect(td).w+'px';cols.appendChild(col)}
  table.appendChild(cols);let tbody=document.createElement('tbody'),copy=row.cloneNode(true);
  copy.querySelector('.asset-cell')?.setAttribute('style','visibility:hidden');
  copy.querySelectorAll('button,input').forEach(el=>{el.tabIndex=-1;el.disabled=true});
  tbody.appendChild(copy);table.appendChild(tbody);preview.replaceChildren(table);
  shared.replaceChildren(cloneTitle());
  body.innerHTML='<div class="holding-flight-heading"><div class="holding-title-slot"></div>'+
   '<button class="icon-btn holding-close" aria-label="Close holding details">×</button></div>'+
   '<div class="holding-flight-details">'+details+'</div><div class="holding-flight-actions"><button class="secondary holding-edit">Edit holding</button></div>';
  slot=body.querySelector('.holding-title-slot');slot.appendChild(cloneTitle());
  closeButton=body.querySelector('.holding-close');closeButton.onclick=()=>close();
  body.querySelector('.holding-edit').onclick=()=>{let r=record;destroy(false);editModal(r.k,r.i)};
  trigger.setAttribute('aria-expanded','true');
  dialog.showModal();measure();paint(0);source.classList.add('holding-source-hidden');
  motion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:paint,finish:p=>{
   if(closing&&p===0)destroy(true);
  }});
  motion.retarget(1);closeButton.focus({preventScroll:true});
 }
 function reopen(){if(!motion)return;closing=false;motion.retarget(1)}
 function close(){if(!motion||closing)return;closing=true;measure();motion.retarget(0)}
 function destroy(restore=true){
  if(!dialog?.open)return;
  motion?.stop();motion=null;source?.classList.remove('holding-source-hidden');
  trigger?.setAttribute('aria-expanded','false');
  let focus=trigger;dialog.close();source=trigger=record=null;closing=false;
  if(restore&&focus?.isConnected)focus.focus({preventScroll:true});
 }
 return {open,close,destroy};
})();
