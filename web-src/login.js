'use strict';
const $=id=>document.getElementById(id);
function message(text,ok=false){$('message').textContent=text;$('message').classList.toggle('success',ok)}
function animatePanel(){
 let p=$('panel'),card=document.querySelector('.form-card');
 p.classList.remove('liquid-enter');card.classList.remove('pulse');void p.offsetWidth;
 p.classList.add('liquid-enter');card.classList.add('pulse');
}
async function request(path,body){
 let r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let data=await r.json();if(!r.ok)throw Error(data.error||'Request failed.');return data;
}
$('otp').oninput=()=>{$('otp').value=$('otp').value.replace(/[^0-9]/g,'').slice(0,6);paintDigits()};
// Keyboard feedback never delays form submission.
document.addEventListener('keydown',e=>{if(e.target.matches('button:not(:disabled)')&&[' ','Enter'].includes(e.key))e.target.classList.add('key-pressed')});
for(const type of ['keyup','focusout'])document.addEventListener(type,e=>e.target.classList?.remove('key-pressed'));
window.addEventListener('blur',()=>document.querySelectorAll('.key-pressed').forEach(b=>b.classList.remove('key-pressed')));
function paintDigits(){
 let value=$('otp').value;
 document.querySelectorAll('.digits i').forEach((el,i)=>{el.textContent=i<value.length?'●':'';el.classList.toggle('filled',i<value.length);el.classList.toggle('focused',i===value.length)});
}
$('pinForm').onsubmit=async e=>{
 e.preventDefault();let b=$('pinForm').querySelector('.submit');b.disabled=true;message('Verifying…');
 try{await request('/api/login',{code:$('otp').value});message('Verified. Opening workspace…',true);let card=document.querySelector('.form-card');card.classList.add('verified');
  let delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:600;
  setTimeout(()=>location.replace('/dashboard'),delay)}
 catch(err){message(err.message);$('otp').focus()}finally{b.disabled=false}
};
animatePanel();
