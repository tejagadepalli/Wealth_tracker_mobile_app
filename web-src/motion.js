// Motion is progressive enhancement. All content remains visible without animation.
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let motionMode='full',chartFrame=0,countFrame=0,motionEpoch=0;
let loginIntro=false;
try{loginIntro=sessionStorage.getItem('wealthdash_intro')==='1';sessionStorage.removeItem('wealthdash_intro')}catch(e){}
try{loginIntro=sessionStorage.getItem('wealthdash_portal')==='1';sessionStorage.removeItem('wealthdash_portal')}catch(e){}
function playWorkspaceIntro(){
 if(!motionEnabled()||!document.body.animate)return;
 const veil=document.createElement('div');
 veil.setAttribute('aria-hidden','true');
 veil.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none;background:radial-gradient(ellipse at 50% 38%,#426c79,#132c37 48%,#101c28 85%);';
 document.body.append(veil);
 const animation=veil.animate([
  {opacity:1,clipPath:'circle(150% at 50% 38%)'},
  {opacity:.65,offset:.35},
  {opacity:0,clipPath:'circle(150% at 50% 38%)'}
 ],{duration:1700,easing:'cubic-bezier(.25,.55,.25,1)',fill:'forwards'});
 animation.finished.then(()=>veil.remove(),()=>veil.remove());
 veil.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 38%,#426c79,#132c37 48%,#101c28 85%);';
 const bubble=document.createElement('div');
 bubble.style.cssText='width:min(78vw,340px);aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#e2fff4;text-align:center;border:1px solid #a5ffe090;background:linear-gradient(145deg,#d0fff13b,#3bbf9e20 45%,#0c554e50);box-shadow:inset 0 2px 3px #d8fff17a,0 0 70px #4be8b64d;';
 bubble.innerHTML='<svg viewBox="0 0 24 24" style="width:38px;fill:none;stroke:#a2ffda;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M5 12l5 5 9-10"/></svg><strong style="font-size:40px;letter-spacing:-2px">Hi Teja</strong><span>Now you can see your<br>net worth portfolio.</span>';
 veil.append(bubble);document.body.append(veil);
 const w=innerWidth,h=innerHeight,r=Math.hypot(w/2,h/2)+4,start=performance.now();
 const app=document.getElementById('app');
 const enter=app?.animate([{transform:'scale(.97)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:1700,easing:'ease-out'});
 function frame(now){
  const t=Math.min(1,(now-start)/1700),p=t*t*(3-2*t);
  bubble.style.opacity=String(Math.max(0,1-t*2.4));
  bubble.style.transform='scale('+(1+p*2)+')';
  const radius=p*r;
  veil.style.maskImage='radial-gradient(circle at 50% 50%,transparent '+radius+'px,#000 '+(radius+2)+'px)';
  veil.style.webkitMaskImage=veil.style.maskImage;
  if(t<1)requestAnimationFrame(frame);else veil.remove();
 }
 requestAnimationFrame(frame);
}

const entranceAnimations=new Set();
function cancelEntrances(){for(const a of entranceAnimations)a.cancel();entranceAnimations.clear()}
try{let saved=localStorage.getItem('wealthdash_motion');if(['full','system','reduced'].includes(saved))motionMode=saved}catch(e){}
function motionEnabled(){return motionMode!=='reduced'&&!motionQuery.matches}
// Animate only explicit page navigation, leaving data re-renders untouched.
const PageMotion=(()=>{
 let active=null;
 function cancel(){if(active){active.cancel();active=null}}
 function enter(){
  cancel();
  const el=document.querySelector('#main .page-in');
  if(!el||!motionEnabled()||typeof el.animate!=='function')return;
  const a=el.animate([
   {opacity:.12,transform:'translateY(16px) scale(.995)'},
   {opacity:1,transform:'translateY(0) scale(1)'}
  ],{duration:WealthMotion.config.duration.page,easing:WealthMotion.config.cssEasing.page});
  active=a;
  a.finished.catch(()=>{}).finally(()=>{if(active===a)active=null});
 }
 return {enter,cancel};
})();
function applyMotionMode(mode){
 motionMode=mode;
 WealthMotion.setReduced(!motionEnabled());
 try{localStorage.setItem('wealthdash_motion',mode)}catch(e){}
 document.documentElement.classList.toggle('motion-off',!motionEnabled());
 document.documentElement.classList.toggle('motion-system',motionMode==='system');
 if(!motionEnabled()){PageMotion.cancel();clearIndicators();cancelEntrances();cancelAnimationFrame(chartFrame);cancelAnimationFrame(countFrame);motionEpoch++;
  if(typeof ThemeReveal!=='undefined')ThemeReveal.cancel();
  viewportObserver?.disconnect();document.querySelectorAll('.await-viewport,.viewport-enter').forEach(el=>el.classList.remove('await-viewport','viewport-enter'));
  for(const e of chartSprings.values())e.motion.stop();chartSprings.clear();
  for(const e of countSprings.values())e.stop();countSprings.clear();
 }
}
WealthMotion.setReduced(!motionEnabled());
document.documentElement.classList.toggle('motion-off',!motionEnabled());
document.documentElement.classList.toggle('motion-system',motionMode==='system');
motionQuery.addEventListener?.('change',()=>{applyMotionMode(motionMode);if(document.querySelector('#main')?.dataset.motionPage)render()});
function visibleRect(el){if(!el)return null;let r=el.getBoundingClientRect();return r.width&&r.height?{left:r.left,top:r.top,width:r.width,height:r.height}:null}
function activeRect(selectors){for(const s of selectors){let r=visibleRect(document.querySelector(s));if(r)return r}return null}
function captureMotion(){
 let paths={};document.querySelectorAll('[data-series]').forEach(p=>paths[p.dataset.series]=p.getAttribute('d'));
 let n=document.querySelector('[data-count-value]');
 let metrics={};document.querySelectorAll('[data-metric-count]').forEach(el=>metrics[el.dataset.metricKey]=+el.dataset.metricCount);
 return {metrics,page:document.querySelector('#main')?.dataset.motionPage,paths,number:n?Number(n.dataset.countValue):null,
  nav:activeRect(['.mobile-nav button.active','.nav-item.active']),tab:activeRect(['.tabs .tab.active','.scenario .tab.active'])};
}
function pointsFromPath(d){
 if(!d)return [];
 let a=d.match(/-?\d+(?:\.\d+)?/g)?.map(Number)||[],out=[];
 for(let i=0;i+1<a.length;i+=2)out.push([a[i],a[i+1]]);
 return out;
}
function samplePoints(pts,n){
 return Array.from({length:n},(_,i)=>{let t=i*(pts.length-1)/Math.max(1,n-1),a=pts[Math.floor(t)],b=pts[Math.min(pts.length-1,Math.ceil(t))],f=t%1;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]});
}
function motionPath(pts){return pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')}
// Retarget the same indicator during rapid navigation, preserving its velocity.
const indicatorMotions=new Map();
function slideIndicator(from,to,scope='nav'){
 if(!from||!to||!motionEnabled()||Math.abs(from.left-to.left)+Math.abs(from.top-to.top)<2)return;
 let entry=indicatorMotions.get(scope);
 if(!entry){
  let el=document.createElement('div');el.className='motion-indicator';el.setAttribute('aria-hidden','true');
  const width=Math.max(1,from.width),height=Math.max(1,from.height);
  Object.assign(el.style,{left:'0px',top:'0px',width:width+'px',height:height+'px',transformOrigin:'0 0'});
  document.body.appendChild(el);
  entry={el,stage:'move',motion:null};
  entry.motion=WealthMotion.spring([from.left,from.top,width,height,.85],{
   physics:WealthMotion.config.gentle,restDelta:.01,restSpeed:.1,
   update:([x,y,w,h,opacity])=>{
    el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+w/width+','+h/height+')';
    el.style.opacity=String(Math.max(0,Math.min(1,opacity)));
   },
   finish:()=>{
    if(entry.stage==='move'){
     entry.stage='fade';let [x,y,w,h]=entry.motion.value;entry.motion.retarget([x,y,w,h,0]);
    }else{el.remove();indicatorMotions.delete(scope)}
   }
  });
  indicatorMotions.set(scope,entry);
 }
 entry.stage='move';entry.motion.retarget([to.left,to.top,to.width,to.height,.85]);
}
function clearIndicators(){
 for(const entry of indicatorMotions.values()){entry.motion.stop();entry.el.remove()}
 indicatorMotions.clear();
}
const chartSprings=new Map();
function animateCharts(prev,force){
 let seen=new Set();
 document.querySelectorAll('[data-series]').forEach(p=>{
  let key=page+':'+p.dataset.series,target=p.dataset.targetD||p.getAttribute('d'),old=prev?.paths?.[p.dataset.series];
  let fill=document.querySelector('[data-fill="'+p.dataset.series+'"]');
  p.dataset.targetD=target;p.classList.remove('draw-line');if(fill)fill.classList.remove('draw-fill');
  let points=pointsFromPath(target),flat=points.flat(),entry=chartSprings.get(key);seen.add(key);
  const paint=values=>{if(!p.isConnected)return;let d=motionPath(Array.from({length:values.length/2},(_,i)=>[values[i*2],values[i*2+1]]));p.setAttribute('d',d);if(fill)fill.setAttribute('d',d+' '+fill.dataset.close)};
  if(entry&&entry.size!==flat.length){entry.motion.stop();chartSprings.delete(key);entry=null}
  if(!entry){
   let from=pointsFromPath(old).flat();
   let initial=!force&&from.length===flat.length?from:flat;
   entry={size:flat.length,motion:WealthMotion.spring(initial,{restDelta:.04,restSpeed:.4,physics:WealthMotion.config.gentle,update:paint})};
   chartSprings.set(key,entry);
  }
  if(force||!old||!motionEnabled()){
   entry.motion.jump(flat);p.setAttribute('d',target);
   if(fill)fill.setAttribute('d',target+' '+fill.dataset.close);
   if(motionEnabled()&&(force||!old)){p.setAttribute('pathLength','1');void p.getBoundingClientRect();p.classList.add('draw-line');if(fill)fill.classList.add('draw-fill')}
  }else entry.motion.retarget(flat,{update:paint});
 });
 for(const [key,entry] of chartSprings)if(!seen.has(key)){entry.motion.stop();chartSprings.delete(key)}
}
let viewportObserver=null;
const countSprings=new Map();
function countText(n,format){return format==='money'?compact(n):format==='percent'?n.toFixed(2)+'%':Math.round(n).toLocaleString('en-IN')}
function animateCount(prev,force){
 let seen=new Set();
 document.querySelectorAll('[data-count-value],[data-metric-count]').forEach(el=>{
  let hero=el.hasAttribute('data-count-value'),target=Number(hero?el.dataset.countValue:el.dataset.metricCount);
  if(!Number.isFinite(target))return;
  let key=page+':'+(hero?'hero':el.dataset.metricKey),entry=countSprings.get(key);seen.add(key);
  let format=hero?'hero':el.dataset.metricFormat,final=el.textContent;
  let paint=n=>{if(el.isConnected)el.textContent=format==='hero'?money(n):countText(n,format)};
  if(!entry){
   let from=force?0:hero?(prev?.number??0):(prev?.metrics?.[el.dataset.metricKey]??0);
   let magnitude=Math.max(1,Math.abs(target));
   entry=loginIntro&&page==='overview'
    ? WealthMotion.tween(0,{duration:2600,easing:t=>t*t*(3-2*t)})
    : WealthMotion.spring(from,{physics:WealthMotion.config.gentle,restDelta:magnitude*.00001,restSpeed:magnitude*.0001});
   countSprings.set(key,entry);
  }
  el.setAttribute('aria-label',final);
  let update=n=>{paint(n);if(Math.abs(n-target)<Math.max(.00001,Math.abs(target)*.00001))el.textContent=final};
  if(force)entry.jump(0);
  entry.retarget(target,{update,finish:()=>{if(el.isConnected)el.textContent=final}});
 });
 for(const [key,s] of countSprings)if(!seen.has(key)){s.stop();countSprings.delete(key)}
}
function observeViewport(){
 viewportObserver?.disconnect();
 if(!motionEnabled()||!('IntersectionObserver' in window))return;
 viewportObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  let el=entry.target;el.classList.remove('await-viewport');el.classList.add('viewport-enter');viewportObserver.unobserve(el);
 }),{threshold:.08});
 document.querySelectorAll('#main .card,#main .metric').forEach(el=>{
  let r=el.getBoundingClientRect();
  if(r.top>innerHeight||r.bottom<0){el.classList.add('await-viewport');viewportObserver.observe(el)}
 });
}
function runMotion(prev,options={}){
 let main=document.querySelector('#main');if(main&&!options.chartsOnly)main.dataset.motionPage=page;
 if(!motionEnabled()){loginIntro=false;return;}
 if(!options.chartsOnly)observeViewport();
 let changed=!prev||prev.page!==page,force=!!options.force;
 if(loginIntro&&!options.chartsOnly)playWorkspaceIntro();
 if(!options.chartsOnly){
  if(changed||force){
   if(force){let hero=document.querySelector('.hero');if(hero){hero.classList.add('sheen-reset');void hero.offsetWidth;hero.classList.remove('sheen-reset')}}
   let nodes=[...document.querySelectorAll('#main .page-head,#main .hero,#main .metric,#main .card')].slice(0,10);
   cancelEntrances();
   nodes.forEach((el,i)=>{if(!el.animate)return;let a=el.animate([
    {opacity:0,transform:'translateY(15px) scale(.985)'},
    {opacity:1,transform:'none'}
   ],{duration:loginIntro?1700:motionMode==='system'?WealthMotion.config.duration.normal:WealthMotion.config.duration.slow,delay:loginIntro?i*140:motionMode==='system'?0:i*35,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
    entranceAnimations.add(a);a.finished.then(()=>entranceAnimations.delete(a),()=>entranceAnimations.delete(a));
   });
   document.querySelectorAll('.donut').forEach(el=>{el.classList.remove('sweep-in');void el.offsetWidth;el.classList.add('sweep-in')});
  }
  if(!force&&motionMode!=='system'){slideIndicator(prev?.nav,activeRect(['.mobile-nav button.active','.nav-item.active']),'nav')}
  if(motionMode!=='system')animateCount(prev,force);
 }
 animateCharts(prev,force);
 if(!options.chartsOnly)loginIntro=false;
}
function replayMotion(){if(!motionEnabled()){notify('Motion is reduced in your preferences.');return}runMotion(null,{force:true})}
let modalMotion=null;
function stopModalMotion(dialog){modalMotion?.stop();modalMotion=null;dialog.style.removeProperty('opacity');dialog.style.removeProperty('transform')}
function animateModalFromAnchor(dialog,anchor){
 stopModalMotion(dialog);
 if(!motionEnabled())return;
 let r=dialog.getBoundingClientRect(),a=anchor||{x:r.left+r.width/2,y:r.top};
 let dx=(a.x-r.left-r.width/2)*.65,dy=(a.y-r.top-r.height/2)*.65;
 modalMotion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:p=>{
  dialog.style.opacity=String(Math.max(0,Math.min(1,p)));
  dialog.style.transform='translate('+dx*(1-p)+'px,'+dy*(1-p)+'px) scale('+(.86+.14*p)+')';
 },finish:()=>{dialog.style.removeProperty('opacity');dialog.style.removeProperty('transform')}}).retarget(1);
}

// The overview landscape follows the pointer without changing the card's hit area.
const HeroMotion=(()=>{
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let hero=null,bounds=null,pending=null,frame=0;
 const motion=WealthMotion.spring([0,0],{physics:WealthMotion.config.gentle,restDelta:.01,restSpeed:.1,
  update:([x,y])=>{if(!hero)return;hero.style.setProperty('--tilt-x',x+'deg');hero.style.setProperty('--tilt-y',y+'deg')},
  finish:([x,y])=>{if(x===0&&y===0&&hero){hero.style.removeProperty('--tilt-x');hero.style.removeProperty('--tilt-y');hero=null;bounds=null}}
 });
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;pending=null;motion.stop();
  if(hero){hero.style.removeProperty('--tilt-x');hero.style.removeProperty('--tilt-y')}hero=null;bounds=null;motion.jump([0,0]);
 }
 function settle(){if(frame)cancelAnimationFrame(frame);frame=0;pending=null;if(hero)motion.retarget([0,0])}
 function flush(){frame=0;if(!pending)return;let {el,x,y}=pending;pending=null;
  if(!el.isConnected||!motionEnabled()||!fine.matches){reset();return}
  if(hero!==el){reset();hero=el;bounds=el.getBoundingClientRect()}
  motion.retarget([((x-bounds.left)/bounds.width-.5)*9,((y-bounds.top)/bounds.height-.5)*-7]);
 }
 document.addEventListener('pointermove',e=>{let el=e.target.closest('.hero');
  if(!el||e.pointerType!=='mouse'||!fine.matches||!motionEnabled())return;
  pending={el,x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(flush);
 },{passive:true});
 document.addEventListener('pointerout',e=>{if(hero&&!hero.contains(e.relatedTarget))settle()},{passive:true});
 window.addEventListener('blur',reset);window.addEventListener('resize',reset,{passive:true});
 window.addEventListener('scroll',reset,{passive:true,capture:true});fine.addEventListener?.('change',reset);
 return {reset};
})();
