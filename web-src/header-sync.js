// Compact, interruptible header control for the hosted sheet refresh.
const HeaderSync=(()=>{
 let button,label,caption,motion,timer,status='idle';
 function install(onRefresh){
  if(button)return;
  const theme=document.getElementById('themeToggle');
  button=document.createElement('button');button.id='headerSync';button.type='button';
  button.className='header-sync';button.title='Refresh Google Sheet';
  button.setAttribute('aria-label','Refresh Google Sheet');
  button.innerHTML='<span class="header-sync-icon">'+icon('sync')+'</span><span class="header-sync-label" aria-hidden="true"></span>';
  theme.before(button);label=button.querySelector('.header-sync-label');
  caption=document.createElement('span');caption.className='sr-only';caption.setAttribute('role','status');caption.setAttribute('aria-live','polite');button.after(caption);
  const paint=p=>{
   let n=Math.max(0,Math.min(1,p));
   button.style.width=(39+65*n)+'px';label.style.opacity=String(Math.max(0,(n-.25)/.75));
  };
  motion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:paint,restDelta:.001,restSpeed:.01});
  paint(0);button.addEventListener('click',()=>{if(status!=='syncing')onRefresh()});
 }
 function set(next){
  if(!button)return;
  clearTimeout(timer);status=next;button.dataset.status=next;
  const text=next==='syncing'?'Syncing':next==='success'?'Synced':next==='error'?'Failed':'';
  label.textContent=text;caption.textContent=text;
  button.title=next==='syncing'?'Syncing Google Sheet':next==='error'?'Sync failed. Click to retry.':'Refresh Google Sheet';
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-busy',String(next==='syncing'));
  motion.retarget(next==='idle'?0:1);
  if(next==='success'||next==='error')timer=setTimeout(()=>set('idle'),2600);
 }
 return {install,set};
})();
