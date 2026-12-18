// Static browser screen lock. Server-side authentication is needed for real access control.
'use strict';
const SESSION_KEY='wealthdash_screen_unlocked_v1',PIN_HASH='__PIN_HASH__';
const input=document.getElementById('otp'),entry=document.querySelector('.entry'),message=document.getElementById('message');
const dots=[...document.querySelectorAll('.indicators i')],motion=matchMedia('(prefers-reduced-motion: reduce)');
let pin='',busy=false,revision=0,resetTimer=0;
try{if(sessionStorage.getItem(SESSION_KEY)==='1')location.replace('dashboard.html')}catch(e){}
function paint(){input.value=pin;dots.forEach((d,i)=>d.classList.toggle('filled',i<pin.length))}
function clearError(){clearTimeout(resetTimer);entry.classList.remove('rejected');message.textContent=''}
function reject(){
 busy=false;pin='';paint();entry.classList.add('rejected');message.textContent='Incorrect PIN. Try again.';
 resetTimer=setTimeout(()=>entry.classList.remove('rejected'),650);
}
async function validate(token){
 try{
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pin));
  if(token!==revision)return;
  const hash=[...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==PIN_HASH){reject();return}
  sessionStorage.setItem(SESSION_KEY,'1');sessionStorage.setItem('wealthdash_intro','1');entry.classList.add('verified');message.textContent='Workspace unlocked';
  setTimeout(()=>location.replace('dashboard.html'),motion.matches?0:1100);
  sessionStorage.setItem(SESSION_KEY,'1');entry.classList.add('verified');message.textContent='Workspace unlocked';
  if(!motion.matches&&typeof Element.prototype.animate==='function'){
   await successPortal();
   sessionStorage.setItem('wealthdash_portal','1');
  }
  location.replace('dashboard.html');
 }catch(e){busy=false;message.textContent='Unable to unlock. Use HTTPS with browser storage enabled.'}
}
async function successPortal(){
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 // The indicators converge before the glass bubble appears.
 dots.forEach((d,i)=>{d.style.setProperty('--merge-x',((1.5-i)*31)+'px')});
 await wait(500);
 const portal=document.createElement('div');portal.className='success-portal';
 portal.setAttribute('role','status');portal.setAttribute('aria-label','Hi Teja. Now you can see your net worth portfolio.');
 portal.innerHTML='<div class="success-bubble"><svg class="success-check" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" pathLength="1"/><path d="M29 51l14 14 29-32" pathLength="1"/></svg><div class="welcome-copy"><strong>Hi Teja</strong><span>Now you can see your<br>net worth portfolio.</span></div></div>';
 document.body.append(portal);
 await portal.animate([{opacity:0},{opacity:1}],{duration:300,fill:'both'}).finished;
 portal.classList.add('draw-check');
 await wait(1250);
 await wait(450);
 portal.classList.add('welcome');
 await wait(2300);
}
function key(k){
 if(entry.classList.contains('verified'))return;
 if(k==='back'){revision++;busy=false;clearError();pin=pin.slice(0,-1);paint();return}
 if(busy||!/^[0-9]$/.test(k)||pin.length>=4)return;
 clearError();pin+=k;paint();
 if(pin.length===4){busy=true;validate(++revision)}
}
document.querySelectorAll('[data-key]').forEach(button=>{
 button.addEventListener('click',()=>key(button.dataset.key));
 button.addEventListener('pointerdown',e=>{
  if(motion.matches)return;
  const r=button.getBoundingClientRect(),size=Math.max(r.width,r.height)*2;
  const ripple=document.createElement('span');ripple.className='ripple';ripple.style.cssText='width:'+size+'px;height:'+size+'px;left:'+(e.clientX-r.left)+'px;top:'+(e.clientY-r.top)+'px';
  button.append(ripple);ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
  if(e.pointerType==='touch'&&navigator.vibrate)navigator.vibrate(8);
 });
 button.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches)return;
  const r=button.getBoundingClientRect();button.style.setProperty('--dx',((e.clientX-r.left-r.width/2)*.07)+'px');button.style.setProperty('--dy',((e.clientY-r.top-r.height/2)*.07)+'px');
  button.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');button.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%');
 });
 button.addEventListener('pointerleave',()=>{button.style.removeProperty('--mx');button.style.removeProperty('--my');button.style.removeProperty('--dx');button.style.removeProperty('--dy')});
});
document.getElementById('pinForm').addEventListener('submit',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^[0-9]$/.test(e.key)){e.preventDefault();key(e.key)}
 else if(e.key==='Backspace'){e.preventDefault();key('back')}
});
input.addEventListener('input',()=>{const value=input.value.replace(/\D/g,'').slice(0,4);revision++;busy=false;pin='';paint();for(const c of value)key(c)});
const root=document.documentElement,toggle=document.querySelector('.theme-switch');
function setTheme(light){root.classList.toggle('light',light);toggle.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');toggle.textContent=light?'☾':'☼'}
let saved;try{saved=localStorage.getItem('wealthdash_login_theme')}catch(e){}
setTheme(saved?saved==='light':matchMedia('(prefers-color-scheme: light)').matches);
toggle.addEventListener('click',()=>{const light=!root.classList.contains('light');setTheme(light);try{localStorage.setItem('wealthdash_login_theme',light?'light':'dark')}catch(e){}});
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!motion.matches){
 let frame=0,x=50,y=35;
 document.addEventListener('pointermove',e=>{x=e.clientX/innerWidth*100;y=e.clientY/innerHeight*100;if(!frame)frame=requestAnimationFrame(()=>{frame=0;root.style.setProperty('--pointer-x',x+'%');root.style.setProperty('--pointer-y',y+'%')})},{passive:true});
}
