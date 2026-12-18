// Delegated button feedback. The button's layout box stays stable for magnetic motion.
const WealthButtons=(()=>{
 const states=new WeakMap(),magnetic=new WeakMap(),pressed=new Map();
 let installed=false,pending=null,frame=0,magTarget=null,magRect=null;
 const control='button,[role="button"]';
 const enabled=b=>b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true';
 const reduce=()=>WealthMotion.reduced||!motionEnabled();
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 function state(b){
  let s=states.get(b);if(s)return s;
  s=WealthMotion.spring(1,{physics:WealthMotion.config.spring,update:v=>b.style.setProperty('--press-scale',String(v))});
  states.set(b,s);return s;
 }
 function press(b,on){
  if(!b)return;
  if(reduce()){states.get(b)?.stop();b.style.removeProperty('--press-scale');return}
  state(b).retarget(on?.965:1);
 }
 function mag(b,x=0,y=0){
  let s=magnetic.get(b);
  if(!s){s=WealthMotion.spring([0,0],{physics:WealthMotion.config.gentle,update:v=>{
   b.style.setProperty('--mag-x',v[0]+'px');b.style.setProperty('--mag-y',v[1]+'px');
  }});magnetic.set(b,s)}
  if(reduce()){s.jump([0,0]);return} s.retarget([x,y]);
 }
 function prepare(){
  document.querySelectorAll('[data-action="mask"],[data-action="ledgers"],[data-action="add"],[data-action="pension-add"],#paletteTrigger').forEach(b=>{
   // Scope magnetic behavior to the requested entry points.
   let home=document.querySelector('#main')?.dataset.motionPage;
   if(!(b.id==='paletteTrigger'||home==='overview'&&['mask','ledgers'].includes(b.dataset.action)||home==='ledgers'&&b.dataset.action==='add'||home==='pension'&&b.dataset.action==='pension-add'))return;
   if(b.classList.contains('magnetic-target'))return;
   b.classList.add('magnetic-target');let content=document.createElement('span');content.className='magnetic-content';
   while(b.firstChild)content.appendChild(b.firstChild);b.appendChild(content);
  });
 }
 function release(id){let b=pressed.get(id);if(b){press(b,false);pressed.delete(id)}}
 function clearMag(){
  if(frame)cancelAnimationFrame(frame);frame=0;pending=null;
  if(magTarget)mag(magTarget);magTarget=null;magRect=null;
 }
 function flushMag(){
  frame=0;if(!pending)return;let {b,x,y}=pending;pending=null;
  if(!b.isConnected||!fine.matches||reduce()){clearMag();return}
  if(b!==magTarget){clearMag();magTarget=b;magRect=b.getBoundingClientRect()}
  mag(b,(x-magRect.left-magRect.width/2)*.10,(y-magRect.top-magRect.height/2)*.16);
 }
 function install(){
  if(installed)return;installed=true;
  prepare();
  document.addEventListener('pointerdown',e=>{let b=e.target.closest(control);if(enabled(b)&&e.button===0){pressed.set(e.pointerId,b);press(b,true)}},{passive:true});
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>release(e.pointerId),{passive:true});
  document.addEventListener('keydown',e=>{let b=e.target.closest(control);if(enabled(b)&&[' ','Enter'].includes(e.key)&&!e.repeat)press(b,true)});
  document.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key))press(e.target.closest(control),false)});
  window.addEventListener('blur',()=>{for(const id of [...pressed.keys()])release(id);clearMag()});
  document.addEventListener('focusout',e=>{if(e.target.matches(control))press(e.target,false)});
  document.addEventListener('pointermove',e=>{
   let b=e.target.closest('.magnetic-target');if(!b||e.pointerType!=='mouse'||!fine.matches||reduce())return;
   pending={b,x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(flushMag);
  },{passive:true});
  document.addEventListener('pointerout',e=>{let b=e.target.closest('.magnetic-target');if(b&&!b.contains(e.relatedTarget))clearMag()},{passive:true});
  window.addEventListener('resize',clearMag,{passive:true});window.addEventListener('scroll',clearMag,{passive:true,capture:true});
  fine.addEventListener?.('change',clearMag);
 }
 return {install,refresh:prepare};
})();
