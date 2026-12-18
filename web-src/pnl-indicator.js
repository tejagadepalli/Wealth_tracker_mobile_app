// Sheet-reported P&L is display metadata. It never participates in valuation.
const PnlIndicator=(()=>{
 const normalize=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
 const amountKeys=['amount','profitloss','profitandloss','profitlossamount','pnl','pnlamount','value','totalprofitloss'];
 const percentKeys=['percentage','percent','returnpercent','returnpct','pnlpercent','profitlosspercent','return'];
 const capitalKeys=['matchinginvestedcapital','investedcapital'];
 function number(v){
  if(typeof v==='number')return Number.isFinite(v)?v:null;
  if(typeof v!=='string'||!v.trim())return null;
  let s=v.trim().replace(/−/g,'-').replace(/[₹$,\s%]/g,'');
  if(/^\(.*\)$/.test(s))s='-'+s.slice(1,-1);
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return null;
  const n=Number(s);return Number.isFinite(n)?n:null;
 }
 function read(raw){
  if(!raw||typeof raw!=='object')return null;
  const section=Object.entries(raw).find(([k])=>normalize(k)==='dailyprofitandloss');
  if(!section)return null;
  let value=section[1];
  if(Array.isArray(value)){
   if(value.length!==1)return null;
   value=value[0];
  }
  if(typeof value!=='object'||value===null){let amount=number(value);return amount===null?null:{amount,percent:null}}
  const fields=Object.fromEntries(Object.entries(value).map(([k,v])=>[normalize(k),v]));
  const pick=keys=>{for(const k of keys)if(k in fields)return number(fields[k]);return null};
  const amount=pick(amountKeys);if(amount===null)return null;
  let percent=pick(percentKeys),capital=pick(capitalKeys);
  if(percent===null&&capital!==null&&capital>0)percent=amount/capital*100;
  return {amount,percent:Number.isFinite(percent)?percent:null};
 }
 let stale=false,controller=null,element=null,signature='',visual=[0,0],angle=0,lastSign=null;
 const money=n=>'₹'+Math.abs(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const percent=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(2)+'%';
 const sign=n=>n>0?1:n<0?-1:0;
 function markup(data,hidden){
  if(hidden||!data)return '<span class="pnl-period">1D P&L</span> <span class="pnl-indicator neutral"><span class="pnl-symbol" aria-hidden="true">—</span><span>'+ (hidden?'••••••':'Unavailable')+'</span></span>';
  const s=sign(data.amount);
  return '<span class="pnl-period">1D P&L</span> <span class="pnl-indicator '+(s>0?'profit':s<0?'loss':'neutral')+'"><svg class="pnl-symbol" viewBox="0 0 18 18" aria-hidden="true"><path d="'+(s===0?'M3 9h12': 'M8 3.5q1-1.7 2 0l6 10q.8 1.5-1 1.5H3q-1.8 0-1-1.5z')+'"/></svg><span class="pnl-amount">'+money(data.amount)+'</span>'+(data.percent===null?'':'<span class="pnl-percent">('+percent(data.percent)+')</span>')+'</span>';
 }
 function render(data,hidden){return '<span id="pnlSlot">'+markup(data,hidden)+'<small class="pnl-stale" '+(stale&&!hidden?'':'hidden')+'>Data may be stale</small></span>'}
 function attach(data,hidden){
  const el=document.querySelector('#pnlSlot');if(!el)return;
  element=el;
  if(hidden||!data){controller?.stop();controller=null;signature='';visual=[0,0];lastSign=null;return}
  const next=JSON.stringify(data),s=sign(data.amount),symbol=el.querySelector('svg');
  if(symbol&&s!==0){
   const target=s>0?0:180;
   if(lastSign===null)angle=target;
   symbol.style.transform='rotate('+angle+'deg)';
   if(lastSign!==null&&s!==lastSign&&lastSign!==0&&typeof symbol.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const a=symbol.animate([{transform:'rotate('+angle+'deg)'},{transform:'rotate('+target+'deg)'}],{duration:350,easing:'ease-in-out'});a.onfinish=()=>symbol.style.transform='rotate('+target+'deg)';
   }else symbol.style.transform='rotate('+target+'deg)';
   angle=target;
  }
  lastSign=s;
  const paint=v=>{visual=v.slice();const current=element;if(!current?.isConnected)return;
   const a=current.querySelector('.pnl-amount'),p=current.querySelector('.pnl-percent');
   if(a)a.textContent=money(v[0]);if(p&&data.percent!==null)p.textContent='('+percent(v[1])+')';
  };
  const target=[data.amount,data.percent??0];
  if(next===signature&&controller){paint(visual);return}
  signature=next;controller?.stop();
  controller=WealthMotion.tween(visual,{duration:700,easing:t=>t*t*(3-2*t),update:paint});
  controller.retarget(target);
 }
 function setStale(value){stale=value;const el=document.querySelector('#pnlSlot .pnl-stale');if(el)el.hidden=!value||!!document.querySelector('#pnlSlot .pnl-indicator.neutral')}
 return {read,render,attach,setStale,number};
})();
