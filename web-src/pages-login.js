// A convenience screen lock for static Pages hosting. This is not authentication.
'use strict';
const SESSION_KEY='wealthdash_screen_unlocked_v1';
const PIN_HASH='__PIN_HASH__';
const byId=id=>document.getElementById(id);
function showMessage(text,ok=false){byId('message').textContent=text;byId('message').classList.toggle('success',ok)}
function paint(){
 const value=byId('otp').value;
 document.querySelectorAll('.pin-progress span').forEach((el,i)=>el.classList.toggle('complete',i<value.length));
 document.querySelector('.form-card').classList.toggle('pin-ready',value.length===4);
 document.querySelectorAll('.digits i').forEach((el,i)=>{
  el.textContent=i<value.length?'●':'';
  el.classList.toggle('filled',i<value.length);el.classList.toggle('focused',i===value.length);
 });
}
const card=document.querySelector('.form-card');
function updateClock(){
 const now=new Date(),clock=byId('localTime');if(!clock)return;
 clock.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 clock.dateTime=now.toISOString();
}
updateClock();setInterval(updateClock,60000);
if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let frame=0,point=null;
 card.addEventListener('pointermove',e=>{
  point=[e.clientX,e.clientY];if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;if(!point)return;const r=card.getBoundingClientRect();
   card.style.setProperty('--pointer-x',(point[0]-r.left)+'px');
   card.style.setProperty('--pointer-y',(point[1]-r.top)+'px');
   card.style.setProperty('--art-x',Math.max(-5,Math.min(5,(point[0]-r.left-r.width/2)/35))+'px');
   card.style.setProperty('--art-y',Math.max(-4,Math.min(4,(point[1]-r.top-r.height/2)/55))+'px');
  });
 },{passive:true});
 card.addEventListener('pointerleave',()=>{point=null;card.style.removeProperty('--pointer-x');card.style.removeProperty('--pointer-y');card.style.removeProperty('--art-x');card.style.removeProperty('--art-y')});
}
try{if(sessionStorage.getItem(SESSION_KEY)==='1')location.replace('dashboard.html')}catch(e){}
byId('otp').addEventListener('input',()=>{byId('otp').value=byId('otp').value.replace(/[^0-9]/g,'').slice(0,4);paint()});
byId('pinForm').addEventListener('submit',async e=>{
 e.preventDefault();const button=e.currentTarget.querySelector('button[type=submit]');button.disabled=true;
 try{
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(byId('otp').value));
  const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==PIN_HASH){card.classList.remove('rejected');void card.offsetWidth;card.classList.add('rejected');showMessage('Incorrect PIN. Try again.');byId('otp').value='';paint();byId('otp').focus();return}
  sessionStorage.setItem(SESSION_KEY,'1');showMessage('PIN accepted. Opening workspace…',true);
  document.querySelector('.form-card').classList.add('verified');
  setTimeout(()=>location.replace('dashboard.html'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:850);
 }catch(err){showMessage('Unable to unlock. Use HTTPS with browser storage enabled.')}
 finally{button.disabled=false}
});

// Render a lightweight projected 3D wire vault. The original SVG is the fallback.
(function animateVault(){
 const canvas=document.querySelector('.vault-motion'),art=document.querySelector('.vault-art');
 if(!canvas||!art)return;
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!ctx)return;
 let width=0,height=0,dpr=1,frame=0,last=0,elapsed=0,charge=0,goal=0,visible=true;
 const U=44,V=18,points=new Float32Array(U*V*3),target={x:0,y:0},pointer={x:0,y:0};
 function resize(){
  const r=art.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  if(width&&height)draw();
 }
 function draw(){
  if(!width||!height)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const scale=Math.min(width/480,height/240),ox=(width-480*scale)/2,oy=(height-240*scale)/2;
  ctx.translate(ox,oy);ctx.scale(scale,scale);
  const t=elapsed,rx=1.03+Math.sin(t*.65)*.14+pointer.y*.15,ry=Math.sin(t*.48)*.32+pointer.x*.22,rz=-.22+Math.sin(t*.42)*.13;
  const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  for(let u=0;u<U;u++)for(let v=0;v<V;v++){
   const a=u/U*Math.PI*2,b=v/V*Math.PI*2,r=1.06+.40*Math.cos(b);
   const x=r*Math.cos(a),y=r*Math.sin(a),z=.40*Math.sin(b);
   const y1=y*cx-z*sx,z1=y*sx+z*cx,x2=x*cy+z1*sy,z2=-x*sy+z1*cy;
   const x3=x2*cz-y1*sz,y3=x2*sz+y1*cz,p=5.8/(5.8-z2),i=(u*V+v)*3;
   points[i]=240+x3*105*p;points[i+1]=116+y3*105*p;points[i+2]=z2;
  }
  // Fixed elliptical dial and a rotating luminous sweep.
  ctx.save();ctx.translate(240,116);ctx.scale(1,.52);
  for(const radius of [155,169,180]){
   ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.strokeStyle='rgba(127,220,199,.21)';ctx.lineWidth=1;
   ctx.setLineDash(radius===169?[2,6]:[]);ctx.stroke();
  }
  ctx.setLineDash([]);
  const angle=t*.7;
  for(let i=0;i<64;i++){
   const a=i*Math.PI/32,outer=180,inner=outer-(i%4===0?8:3);
   ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);
   ctx.strokeStyle='rgba(155,226,207,'+(i%4===0?.55:.27)+')';ctx.stroke();
  }
  for(let i=0;i<22;i++){
   const a=angle-i*.025;
   ctx.beginPath();ctx.arc(0,0,169,a-.025,a);ctx.strokeStyle='rgba(160,255,221,'+(.85*(1-i/22))+')';ctx.lineWidth=3;ctx.stroke();
  }
  ctx.restore();
  const gradient=ctx.createLinearGradient(115,35,360,210);
  gradient.addColorStop(0,'#c6ffe5');gradient.addColorStop(.42,'#69dbc7');gradient.addColorStop(.75,'#4aa8a8');gradient.addColorStop(1,'#e6b981');
  ctx.strokeStyle=gradient;ctx.lineWidth=.82;
  for(let band=0;band<3;band++){
   ctx.beginPath();
   function segment(i,j){
    const depth=(points[i+2]+points[j+2])/2;
    if(Math.min(2,Math.max(0,Math.floor((depth+.8)*1.85)))!==band)return;
    ctx.moveTo(points[i],points[i+1]);ctx.lineTo(points[j],points[j+1]);
   }
   for(let u=0;u<U;u++)for(let v=0;v<V;v++){
    const i=(u*V+v)*3;
    segment(i,(((u+1)%U)*V+v)*3);segment(i,(u*V+(v+1)%V)*3);
   }
   ctx.globalAlpha=.23+band*.22+charge*.10;ctx.stroke();
  }
  ctx.globalAlpha=1;
  // Traveling points follow the actual projected surface.
  for(let n=0;n<9;n++){
   const u=Math.floor((t*7+n*U/9)%U),v=(n*7+3)%V,i=(u*V+v)*3;
   ctx.beginPath();ctx.arc(points[i],points[i+1],1.8+charge*.8,0,Math.PI*2);
   ctx.fillStyle=n%3===0?'#ffd59a':'#b1ffe0';ctx.fill();
  }
 }
 function tick(now){
  frame=0;if(!visible||motion.matches)return;
  const dt=last?Math.min((now-last)/1000,.06):0;last=now;elapsed+=dt;
  charge+=(goal-charge)*Math.min(1,dt*5);
  pointer.x+=(target.x-pointer.x)*Math.min(1,dt*5);pointer.y+=(target.y-pointer.y)*Math.min(1,dt*5);
  draw();frame=requestAnimationFrame(tick);
 }
 function start(){if(!frame&&visible&&!motion.matches){last=0;frame=requestAnimationFrame(tick)}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
 function preference(){
  stop();art.classList.toggle('motion-live',!motion.matches);
  if(motion.matches){draw()}else start();
 }
 new ResizeObserver(resize).observe(art);
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else stop()});
 motion.addEventListener('change',preference);
 card.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const r=art.getBoundingClientRect();
  target.x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2)));
  target.y=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height/2)));
 },{passive:true});
 card.addEventListener('pointerleave',()=>{target.x=0;target.y=0});
 byId('otp').addEventListener('input',()=>{goal=byId('otp').value.length/4});
 resize();preference();
})();
