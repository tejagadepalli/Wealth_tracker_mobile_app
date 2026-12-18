// Reuse the current eyelid geometry across amount-visibility renders.
const ContextIcons=(()=>{
 let eyeMotion=null;
 const open=[2,12,6,5,9,5,12,5,15,5,18,5,22,12,18,19,15,19,12,19,9,19,6,19,2,12];
 const shut=[2,12,6,14,9,15,12,15,15,15,18,14,22,12,18,14,15,15,12,15,9,15,6,14,2,12];
 function paint(p){
  p=Math.max(0,Math.min(1,p));let a=open.map((n,i)=>n+(shut[i]-n)*p);
  const d='M'+a.slice(0,2).join(' ')+' C'+[2,8,14,20].map(i=>a.slice(i,i+6).join(' ')).join(' ')+' Z';
  document.querySelectorAll('.context-eye').forEach(g=>{
   g.querySelector('.eye-lid').setAttribute('d',d);
   let pupil=g.querySelector('.eye-pupil');pupil.setAttribute('r',String(3*(1-p)));
   g.querySelector('.eye-slash').style.strokeDashoffset=String(1-p);
  });
 }
 function sync(masked){
  if(!eyeMotion)eyeMotion=WealthMotion.spring(masked?1:0,{physics:WealthMotion.config.gentle,update:paint});
  paint(eyeMotion.value);
 }
 function mask(masked){if(!eyeMotion)sync(!masked);eyeMotion.retarget(masked?1:0)}
 function eye(){return '<svg class="context-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="eye-lid"/><circle class="eye-pupil" cx="12" cy="12" r="3"/><path class="eye-slash" d="M4 4l16 16" pathLength="1" stroke-dasharray="1"/></svg>'}
 return {sync,mask,eye};
})();
