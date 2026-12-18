// One shared highlight per segmented control. Groups may be replaced by render().
const TabIndicators=(()=>{
 const groups=new Map(),selector='[data-motion-tabs]',tabSelector='button:not(:disabled)';
 let focusKey=null,resizeFrame=0;
 const keyFor=el=>el.dataset.motionTabs;
 const tabs=group=>[...group.querySelectorAll(tabSelector)];
 const active=group=>group.querySelector('button.active')||group.querySelector('button[aria-pressed="true"]');
 function measure(group,tab){
  if(tab.offsetParent===group)return [tab.offsetLeft,tab.offsetTop,tab.offsetWidth,tab.offsetHeight];
  let a=group.getBoundingClientRect(),b=tab.getBoundingClientRect();
  return [b.left-a.left-group.clientLeft+group.scrollLeft,
   b.top-a.top-group.clientTop+group.scrollTop,b.width,b.height];
 }
 function beforeRender(){
  focusKey=document.activeElement?.closest(selector)?.dataset.motionTabs||null;
  for(const entry of groups.values())if(entry.group.isConnected){
   entry.scrollLeft=entry.group.scrollLeft;entry.scrollTop=entry.group.scrollTop;
  }
 }
 function detach(entry){entry.observer?.disconnect();entry.group.removeEventListener('scroll',entry.onScroll)}
 function destroy(entry){detach(entry);entry.motion.stop();entry.highlight.remove()}
 function paint(entry,values){
  let [x,y,w,h]=values;
  entry.highlight.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+Math.max(0,w)/entry.baseWidth+','+Math.max(0,h)/entry.baseHeight+')';
 }
 function update(entry,immediate=false){
  let tab=active(entry.group);if(!tab||!entry.group.isConnected)return;
  let target=measure(entry.group,tab);
  if(target[2]<=0||target[3]<=0)return;
  if(immediate||!motionEnabled())entry.motion.jump(target);
  else entry.motion.retarget(target);
 }
 function bind(group,entry){
  entry.group=group;
  entry.onScroll=()=>{entry.scrollLeft=group.scrollLeft;entry.scrollTop=group.scrollTop};
  group.addEventListener('scroll',entry.onScroll,{passive:true});
  if(typeof ResizeObserver==='function'){
   entry.observer=new ResizeObserver(()=>update(entry));
   entry.observer.observe(group);tabs(group).forEach(t=>entry.observer.observe(t));
  }
 }
 function sync(){
  let seen=new Set();
  document.querySelectorAll(selector).forEach(group=>{
   let key=keyFor(group),tab=active(group);if(!tab)return;seen.add(key);
   let entry=groups.get(key);
   if(entry){
    detach(entry);
    group.scrollLeft=entry.scrollLeft;group.scrollTop=entry.scrollTop;
    group.prepend(entry.highlight);bind(group,entry);
   }else{
    let initial=measure(group,tab),highlight=document.createElement('span');
    if(initial[2]<=0||initial[3]<=0)return;
    highlight.className='tab-highlight';highlight.setAttribute('aria-hidden','true');
    highlight.style.width=initial[2]+'px';highlight.style.height=initial[3]+'px';
    entry={group,highlight,baseWidth:initial[2],baseHeight:initial[3],scrollLeft:group.scrollLeft,scrollTop:group.scrollTop};
    entry.motion=WealthMotion.spring(initial,{
     physics:WealthMotion.config.gentle,restDelta:.05,restSpeed:.2,update:v=>paint(entry,v)
    });
    groups.set(key,entry);group.prepend(highlight);bind(group,entry);paint(entry,initial);
   }
   group.classList.add('has-tab-highlight');
   if(!group.hasAttribute('role'))group.setAttribute('role','group');
   tabs(group).forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
   update(entry);
   if(focusKey===key)tab.focus({preventScroll:true});
  });
  for(const [key,entry] of groups)if(!seen.has(key)){destroy(entry);groups.delete(key)}
  focusKey=null;
 }
 function refresh(){
  if(resizeFrame)return;
  resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;for(const entry of groups.values())update(entry)});
 }
 function install(){
  window.addEventListener('resize',refresh,{passive:true});
  document.fonts?.ready.then(refresh);
  document.fonts?.addEventListener?.('loadingdone',refresh);
  document.addEventListener('keydown',e=>{
   let group=e.target.closest(selector);if(!group||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   let list=tabs(group),i=list.indexOf(e.target.closest('button'));if(i<0)return;
   let rtl=getComputedStyle(group).direction==='rtl',next;
   if(e.key==='ArrowRight')next=i+(rtl?-1:1);
   else if(e.key==='ArrowLeft')next=i+(rtl?1:-1);
   else if(e.key==='Home')next=0;
   else if(e.key==='End')next=list.length-1;
   else return;
   e.preventDefault();let b=list[(next+list.length)%list.length];b.focus();if(b!==list[i])b.click();
  });
 }
 return {beforeRender,sync,install,refresh};
})();
