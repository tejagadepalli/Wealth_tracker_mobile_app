// Theme transitions share one in-flight reveal and can reverse while it is moving.
const ThemeReveal=(()=>{
 const duration=WealthMotion.config.duration?.theme??1100;
 const easing=WealthMotion.config.cssEasing?.reveal??'cubic-bezier(.22,.72,.18,1)';
 const radius=(x,y,w,h)=>Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
 const clamp=n=>Math.max(0,Math.min(1,n));
 let flight=null,pending=null,iconMotion=null,iconTarget=null;
 const sun=[12,7,14.76,7,17,9.24,17,12,17,14.76,14.76,17,12,17,9.24,17,7,14.76,7,12,7,9.24,9.24,7,12,7];
 const moon=[19,15,17,16,13,15,11,12,9,9,9,6,10,3,5,4,2,8,3,13,4,20,13,23,19,15];
 function pathAt(p){let a=sun.map((n,i)=>n+(moon[i]-n)*p);return 'M'+a.slice(0,2).join(' ')+' C'+[2,8,14,20].map(i=>a.slice(i,i+6).join(' ')).join(' ')+' Z'}
 function paintIcons(p){
  document.querySelectorAll('.theme-glyph').forEach(g=>{
   g.querySelector('path.theme-body')?.setAttribute('d',pathAt(p));
   let rays=g.querySelector('.theme-rays');if(rays){rays.style.opacity=String(1-p);rays.setAttribute('transform','rotate('+(p*45)+' 12 12)')}
  });
 }
 function sync(){
  let mode=document.documentElement.dataset.theme;
  if(!flight&&iconMotion&&iconTarget!==mode)iconTo(mode);
  const dark=document.documentElement.dataset.theme==='dark',p=iconMotion?iconMotion.value:(dark?1:0);
  document.querySelectorAll('.theme-glyph').forEach(g=>{
   if(!g.firstChild)g.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="theme-body"/><g class="theme-rays"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>';
  });
  paintIcons(p);
  const button=document.getElementById('themeToggle');
  if(button){button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');button.title=dark?'Switch to light mode':'Switch to dark mode'}
 }
 function iconTo(mode){
  iconTarget=mode;
  if(!iconMotion)iconMotion=WealthMotion.spring(document.documentElement.dataset.theme==='dark'?1:0,{
   physics:WealthMotion.config.gentle,update:p=>paintIcons(clamp(p))});
  iconMotion.retarget(mode==='dark'?1:0);
 }
 function applyState(f,forward){
  if(f.kind==='mode')appearance.mode=forward?f.toMode:f.fromMode;
  else appearance={...(forward?f.toAppearance:f.fromAppearance),mode:appearance.mode};
  applyAppearance();sync();f.applied=forward;
 }
 const sameAccent=(a,b)=>['preset','primary','accent','background','sidebar'].every(k=>a[k]===b[k]);
 function point(button){
  let r=button?.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2}:{x:innerWidth/2,y:innerHeight/2};
 }
 function snapshot(){
  const root=document.documentElement,computed=getComputedStyle(root),overlay=document.createElement('div'),inner=document.createElement('div');
  overlay.className='theme-reveal-fallback';overlay.inert=true;overlay.setAttribute('aria-hidden','true');
  for(let i=0;i<computed.length;i++){let k=computed[i];if(k.startsWith('--'))overlay.style.setProperty(k,computed.getPropertyValue(k))}
  overlay.style.colorScheme=computed.colorScheme;overlay.style.background=getComputedStyle(document.body).background;
  inner.className='theme-reveal-copy';Object.assign(inner.style,{left:-scrollX+'px',top:-scrollY+'px',width:root.clientWidth+'px'});
  document.querySelectorAll('.app,.mobile-nav,.palette-dock,.toast').forEach(el=>{
   let clone=el.cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));inner.appendChild(clone);
  });
  overlay.appendChild(inner);document.body.appendChild(overlay);return overlay;
 }
 // An even-odd polygon cuts a growing circular opening in the old snapshot.
 function hole(x,y,r,w,h){
  let points=['0px 0px',w+'px 0px',w+'px '+h+'px','0px '+h+'px','0px 0px'];
  for(let i=0;i<=64;i++){let a=i*Math.PI*2/64;points.push((x+r*Math.cos(a))+'px '+(y+r*Math.sin(a))+'px')}
  points.push('0px 0px');return 'polygon(evenodd,'+points.join(',')+')';
 }
 function finish(f){
  if(flight!==f)return;
  if(f.applied!==f.forward)applyState(f,f.forward);
  f.overlay?.remove();f.motion?.stop();document.documentElement.classList.remove('theme-reveal-active');flight=null;
  if(f.kind==='mode')iconTo(f.forward?f.toTheme:f.fromTheme);
  const next=pending;pending=null;
  if(next)queueMicrotask(()=>next.kind==='mode'?toggle(next.button):accent(next.value,next.button));
 }
 function fallback(f){
  f.overlay=snapshot();document.documentElement.classList.add('theme-reveal-active');applyState(f,true);
  f.motion=WealthMotion.tween(0,{duration,easing:WealthMotion.config.easing?.standard??(t=>t*t*(3-2*t)),
   update:p=>{let {x,y,w,h,r}=f;f.overlay.style.clipPath=hole(x,y,r*clamp(p),w,h)},
   finish:p=>{if(p===(f.forward?1:0))finish(f)}
  });
  f.motion.retarget(1);
 }
 function direction(f,forward){
   if(f.forward===forward)return;
   f.forward=forward;
   if(f.motion)f.motion.retarget(f.forward?1:0);
   if(f.animation){
    if(!f.forward&&Number(f.animation.currentTime)<=0){f.transition.skipTransition();return}
    f.animation.playbackRate=f.forward?1:-1;f.animation.play();
   }
 }
 function start(f,button){
  if(!motionEnabled()||WealthMotion.reduced){applyState(f,true);if(f.kind==='mode')iconMotion.jump(f.toTheme==='dark'?1:0);return}
  const {x,y}=point(button),w=innerWidth,h=innerHeight;
  Object.assign(f,{x,y,w,h,r:radius(x,y,w,h),forward:true,applied:false});flight=f;
  if(typeof document.startViewTransition!=='function'||typeof document.documentElement.animate!=='function'||
     (typeof CSS!=='undefined'&&!CSS.supports('selector(::view-transition-new(root))'))){fallback(f);return}
  document.documentElement.classList.add('theme-reveal-active');
  let transition;
  try{
   transition=document.startViewTransition(()=>applyState(f,f.forward));
  }catch(e){document.documentElement.classList.remove('theme-reveal-active');fallback(f);return}
  f.transition=transition;
  transition.ready.then(()=>{
   if(!f.forward){transition.skipTransition();return}
   try{
    f.animation=document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+f.r+'px at '+x+'px '+y+'px)']},
     {duration,easing,fill:'both',pseudoElement:'::view-transition-new(root)'});
   }catch(e){
    transition.skipTransition();document.documentElement.classList.remove('theme-reveal-active');
    applyState(f,false);fallback(f);return;
   }
   f.animation.onfinish=()=>{if(!f.forward)applyState(f,false)};
  }).catch(()=>{});
  transition.finished.catch(()=>{}).finally(()=>{
   f.animation?.cancel();if(!f.motion)finish(f);
  });
 }
 function toggle(button){
  if(flight){
   if(flight.kind==='mode'){pending=null;direction(flight,!flight.forward)}
   else pending=pending?.kind==='mode'?null:{kind:'mode',button};
   return;
  }
  const fromTheme=document.documentElement.dataset.theme,toTheme=fromTheme==='dark'?'light':'dark';
  start({kind:'mode',fromMode:appearance.mode,fromTheme,toMode:toTheme,toTheme},button);
 }
 function accent(next,button){
  if(flight){
   if(flight.kind==='accent'){
    if(sameAccent(next,flight.fromAppearance)){pending=null;direction(flight,false)}
    else if(sameAccent(next,flight.toAppearance)){pending=null;direction(flight,true)}
    else{pending={kind:'accent',value:{...next},button};direction(flight,false)}
   }else pending={kind:'accent',value:{...next},button};
   return;
  }
  if(!sameAccent(next,appearance))start({kind:'accent',fromAppearance:{...appearance},toAppearance:{...next}},button);
 }
 function cancel(){
  if(!flight)return;
  const f=flight;f.transition?.skipTransition();
  if(f.motion){f.motion.stop();finish(f)}
 }
 window.addEventListener('resize',cancel);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',cancel);
 iconTarget=document.documentElement.dataset.theme;
 iconMotion=WealthMotion.spring(iconTarget==='dark'?1:0,{
  physics:WealthMotion.config.gentle,update:p=>paintIcons(clamp(p))});
 sync();
 return {toggle,accent,sync,cancel,radius};
})();
