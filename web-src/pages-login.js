// A convenience screen lock for static Pages hosting. This is not authentication.
'use strict';
const SESSION_KEY='wealthdash_screen_unlocked_v1';
const PIN_HASH='__PIN_HASH__';
const byId=id=>document.getElementById(id);
function showMessage(text,ok=false){byId('message').textContent=text;byId('message').classList.toggle('success',ok)}
function paint(){
 const value=byId('otp').value;
 document.querySelectorAll('.digits i').forEach((el,i)=>{
  el.textContent=i<value.length?'●':'';
  el.classList.toggle('filled',i<value.length);el.classList.toggle('focused',i===value.length);
 });
}
try{if(sessionStorage.getItem(SESSION_KEY)==='1')location.replace('dashboard.html')}catch(e){}
byId('otp').addEventListener('input',()=>{byId('otp').value=byId('otp').value.replace(/[^0-9]/g,'').slice(0,4);paint()});
byId('pinForm').addEventListener('submit',async e=>{
 e.preventDefault();const button=e.currentTarget.querySelector('button[type=submit]');button.disabled=true;
 try{
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(byId('otp').value));
  const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==PIN_HASH){showMessage('Incorrect PIN. Try again.');byId('otp').value='';paint();byId('otp').focus();return}
  sessionStorage.setItem(SESSION_KEY,'1');showMessage('PIN accepted. Opening workspace…',true);
  document.querySelector('.form-card').classList.add('verified');
  setTimeout(()=>location.replace('dashboard.html'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:600);
 }catch(err){showMessage('Unable to unlock. Use HTTPS with browser storage enabled.')}
 finally{button.disabled=false}
});
