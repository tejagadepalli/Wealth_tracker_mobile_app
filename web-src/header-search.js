// A fixed header slot lets the search surface expand left without moving its neighbors.
const SearchControl=(()=>{
 const closedWidth=39;
 let slot,surface,button,entry,input,results,motion,expanded=false,focused=false,width=340;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function measure(){
  let r=slot.getBoundingClientRect(),menu=document.getElementById('menu');
  let left=menu&&getComputedStyle(menu).display!=='none'?menu.getBoundingClientRect().right+8:12;
  width=Math.max(closedWidth,Math.min(360,r.right-left));
  slot.style.setProperty('--search-final-width',width+'px');
 }
 function paint(value){
  let p=clamp(value),w=closedWidth+(width-closedWidth)*p,alpha=clamp((p-.18)/.82);
  surface.style.width=w+'px';surface.style.borderRadius=(11+8*p)+'px';
  surface.style.paddingInline=(6*p)+'px';slot.style.setProperty('--search-width',w+'px');
  entry.style.opacity=String(alpha);results.style.opacity=String(clamp((p-.55)/.45));
  results.style.pointerEvents=expanded&&p>.8?'auto':'none';
  results.style.transform='translateY('+((1-p)*6)+'px)';
  if(expanded&&!focused&&p>=.78){focused=true;input.focus({preventScroll:true})}
 }
 function open(){
  if(document.querySelector('dialog[open]'))return;
  if(expanded){input.focus({preventScroll:true});return}
  expanded=true;focused=false;measure();entry.inert=false;results.hidden=false;results.inert=false;
  button.setAttribute('aria-expanded','true');updateResults();motion.retarget(1);
 }
 function close(restore=true){
  if(!expanded)return;
  expanded=false;focused=false;entry.inert=true;results.inert=true;button.setAttribute('aria-expanded','false');
  if(restore)button.focus({preventScroll:true});motion.retarget(0);
 }
 function updateResults(){results.innerHTML=searchResultsMarkup(input.value)}
 function install(){
  slot=document.getElementById('headerSearch');surface=slot.querySelector('.search-surface');
  button=document.getElementById('searchOpen');entry=slot.querySelector('.search-entry');
  input=document.getElementById('globalQuery');results=document.getElementById('assetSearchResults');
  const mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
  slot.querySelector('kbd').textContent=mac?'⌘ K':'Ctrl K';button.setAttribute('aria-keyshortcuts',mac?'Meta+K':'Control+K');
  motion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,restDelta:.001,restSpeed:.01,update:paint,
   finish:p=>{if(p===0&&!expanded){results.hidden=true;input.value='';results.replaceChildren()}}
  });
  measure();paint(0);
  button.addEventListener('click',open);input.addEventListener('input',updateResults);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){let first=results.querySelector('button');if(first){e.preventDefault();first.click()}}});
  document.addEventListener('pointerdown',e=>{if(expanded&&!slot.contains(e.target))close(false)},{passive:true});
  slot.addEventListener('focusout',()=>queueMicrotask(()=>{if(expanded&&!slot.contains(document.activeElement))close(false)}));
  document.addEventListener('keydown',e=>{
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
    e.preventDefault();open();
   }else if(e.key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();close()}
  });
  window.addEventListener('resize',()=>{measure();paint(motion.value)},{passive:true});
 }
 return {install,open,close};
})();
