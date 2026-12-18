// Glass preferences are independent of portfolio data and color presets.
const glassKey='wealthdash_glass_v1';
const glassDefaults={enabled:true,transparency:24,blur:16,gloss:45,glow:35,gradientA:'',gradientB:''};
let glassPrefs={...glassDefaults};
try{
 let saved=JSON.parse(localStorage.getItem(glassKey)||'null');
 if(saved){
  if(typeof saved.enabled==='boolean')glassPrefs.enabled=saved.enabled;
  for(const k of ['transparency','blur','gloss','glow'])if(Number.isFinite(saved[k]))glassPrefs[k]=Math.max(0,Math.min(k==='blur'?32:100,saved[k]));
  for(const k of ['gradientA','gradientB'])if(/^#[0-9a-f]{6}$/i.test(saved[k]||''))glassPrefs[k]=saved[k];
 }
}catch(e){}
function applyGlass(save=true){
 let root=document.documentElement,p=glassPrefs;
 root.dataset.glass=p.enabled?'on':'off';
 root.style.setProperty('--glass-opacity',Math.max(45,100-p.transparency*.55)+'%');
 root.style.setProperty('--glass-blur',p.blur+'px');
 root.style.setProperty('--glass-shine',p.gloss*.0022);
 root.style.setProperty('--glass-glow',p.glow*.002);
 for(const k of ['gradientA','gradientB']){
  let name=k==='gradientA'?'--gradient-a':'--gradient-b';
  if(p[k])root.style.setProperty(name,p[k]);else root.style.removeProperty(name);
 }
 if(save)try{localStorage.setItem(glassKey,JSON.stringify(p))}catch(e){}
}
function resetGlass(){glassPrefs={...glassDefaults};applyGlass()}
function resetGlassGradient(){
 glassPrefs.gradientA='';glassPrefs.gradientB='';applyGlass();
}
applyGlass(false);

// Move one composited light layer at most once per frame. No component renders.
const Spotlight=(()=>{
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const enabled=()=>!reduced.matches&&(typeof motionEnabled!=='function'||motionEnabled())&&!globalThis.WealthMotion?.reduced;
 const layer=document.createElement('div');layer.className='mouse-spotlight';layer.setAttribute('aria-hidden','true');
 document.body.appendChild(layer);
 let pending=null,frame=0,last=null;
 function clear(){
  if(frame)cancelAnimationFrame(frame);frame=0;pending=null;
  if(last)last.classList.remove('spotlight-surface');last=null;layer.classList.remove('visible');
 }
 function paint(){
  frame=0;if(!pending)return;
  let {x,y,target}=pending;pending=null;
  if(!fine.matches||!enabled()){clear();return}
  layer.style.transform='translate3d('+(x-180)+'px,'+(y-180)+'px,0)';layer.classList.add('visible');
  let el=target?.closest('.card,.metric,.nav-item,.primary,.secondary,.icon-btn,.tab,.gauge-option');
  if(el!==last){last?.classList.remove('spotlight-surface');el?.classList.add('spotlight-surface');last=el}
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!fine.matches||!enabled()){if(last)clear();return}
  pending={x:e.clientX,y:e.clientY,target:e.target};if(!frame)frame=requestAnimationFrame(paint);
 },{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear()},{passive:true});
 window.addEventListener('blur',clear);fine.addEventListener?.('change',clear);
 reduced.addEventListener?.('change',clear);
 return {clear};
})();
