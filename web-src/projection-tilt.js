// Pointer velocity drives a small spring rotation on selected projection surfaces.
(function(root){
 'use strict';
 const limit=4,referenceSpeed=1100;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function bounded(x,y){const magnitude=Math.hypot(x,y),factor=magnitude>limit?limit/magnitude:1;return [x*factor,y*factor]}
 function velocityTarget(dx,dy,elapsed,previous=[0,0]){
  const dt=clamp(elapsed,8,80)/1000;
  const vx=dx/dt,vy=dy/dt;
  // Smooth noisy pointer samples before converting pixels per second to degrees.
  return bounded(previous[0]*.3-vy/referenceSpeed*limit*.7,
                 previous[1]*.3+vx/referenceSpeed*limit*.7);
 }
 function install(){
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const selector='#main[data-motion-page="projections"] .metric, #main[data-motion-page="projections"] [data-projection-tilt]';
  const surfaces=new Map();let active=null,last=null,target=[0,0],idle=0;
  const allowed=()=>fine.matches&&motionEnabled()&&!WealthMotion.reduced;
  const surface=node=>node instanceof Element&&!node.closest('input,button,select,textarea,label,a,[role="slider"],.chart-wrap')?node.closest(selector):null;
  function discard(el){
   const entry=surfaces.get(el);if(!entry)return;
   entry.motion.stop();el.style.removeProperty('transform');el.classList.remove('projection-tilting');surfaces.delete(el);
  }
  function settle(){
   clearTimeout(idle);idle=0;last=null;target=[0,0];
   if(active){const entry=surfaces.get(active);if(entry)entry.motion.retarget([0,0]);active=null}
  }
  function reset(){
   clearTimeout(idle);idle=0;active=null;last=null;target=[0,0];
   for(const el of [...surfaces.keys()])discard(el);
  }
  function getMotion(el){
   let entry=surfaces.get(el);if(entry)return entry.motion;
   const motion=WealthMotion.spring([0,0],{physics:WealthMotion.config.gentle,restDelta:.005,restSpeed:.04,
    update:([x,y])=>{
     if(!el.isConnected){discard(el);return}
     el.classList.add('projection-tilting');
     const [rx,ry]=bounded(x,y);
     el.style.transform='perspective(1100px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
    },finish:([x,y])=>{if(x===0&&y===0)discard(el)}
   });
   surfaces.set(el,{motion});return motion;
  }
  document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||e.buttons||!allowed()){if(active)reset();return}
   const el=surface(e.target);
   if(el!==active){settle();active=el}
   if(!el)return;
   const sample={x:e.clientX,y:e.clientY,t:e.timeStamp};
   if(last){
    target=velocityTarget(sample.x-last.x,sample.y-last.y,sample.t-last.t,target);
    getMotion(el).retarget(target);
   }
   last=sample;clearTimeout(idle);
   idle=setTimeout(()=>{target=[0,0];const entry=surfaces.get(el);if(entry)entry.motion.retarget([0,0]);last=null},65);
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(active&&surface(e.relatedTarget)!==active)settle()},{passive:true});
  document.addEventListener('pointercancel',settle,{passive:true});
  document.addEventListener('pointerdown',reset,{passive:true});
  window.addEventListener('blur',settle);window.addEventListener('scroll',settle,{passive:true});
  fine.addEventListener?.('change',reset);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',reset);
  return {reset};
 }
 const api={velocityTarget,limit};
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof document!=='undefined')root.ProjectionTilt=install();
})(globalThis);
