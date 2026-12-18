'use strict';
const icons = {
 brand:'<path d="M3 17l6-6 4 3 8-10"/><path d="M15 4h6v6"/>',
 overview:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="11" width="7" height="10" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/>',
 wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V6a3 3 0 0 1 3-3h12"/><path d="M21 11h-5a3 3 0 0 0 0 6h5"/><path d="M16 14h1"/>',
 pension:'<path d="M3 9l9-6 9 6H3zM5 20h14M7 11v7m5-7v7m5-7v7"/>',
 trend:'<path d="M3 19h18M4 15l5-5 4 3 7-9m-6 0h6v6"/>',
 settings:'<path d="M12 3l2 3 4-.2.9 3.8 2.1 3-2.1 3-.9 3.8-4-.2-2 2-2-2-4 .2-.9-3.8L3 12.6l2.1-3 .9-3.8 4 .2z"/><circle cx="12" cy="12" r="3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z"/><path d="M8 12l3 3 5-6"/>',
 panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path class="panel-direction" d="M16 9l-3 3 3 3"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 layers:'<path d="M3 8l9-5 9 5-9 5-9-5zm0 5 9 5 9-5m-18 5 9 5 9-5"/>',
 coins:'<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v5c0 2 3 3 6 3s6-1 6-3V6M3 11v5c0 2 3 3 6 3m6-9c4 0 6 2 6 4v4c0 2-3 3-6 3"/>',
 chart:'<path d="M11 3a9 9 0 1 0 10 10H11z"/><path d="M14 3v7h7a8 8 0 0 0-7-7z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 edit:'<path d="M4 20l5-1 11-11-4-4L5 15zM13 7l4 4"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 heart:'<path d="M20.8 8.6c0 4.5-8.8 11-8.8 11S3.2 13.1 3.2 8.6a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9z"/>',
 sync:'<path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5m-4 8a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||icons.layers)+'</svg>'}
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=v=>JSON.parse(JSON.stringify(v));
const money=n=>'₹'+(Number(n)||0).toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2});
const compact=n=>{n=Number(n)||0;let a=Math.abs(n);return (n<0?'−':'')+'₹'+(a>=1e7?(a/1e7).toFixed(2)+' Cr':a>=1e5?(a/1e5).toFixed(2)+' L':a.toLocaleString('en-IN',{maximumFractionDigits:0}))};
const percent=n=>(Number(n)||0).toFixed(2)+'%';
const tone=n=>n>=0?'positive':'negative';
const palette=['#c9ef6b','#e6bb70','#d8a93b','#a4af98','#82b9a0','#b49bce','#a5cf83','#9eaecb','#849687'];
const categories=[
 {key:'stocks',label:'Indian stocks',group:'Stocks',icon:'trend'},
 {key:'usStocks',label:'US stocks',group:'Stocks',icon:'trend'},
 {key:'mutualFunds',label:'Mutual funds',group:'Mutual funds',icon:'layers'},
 {key:'gold',label:'Gold',group:'Gold',icon:'coins'},
 {key:'silver',label:'Silver',group:'Silver',icon:'coins'},
 {key:'fds',label:'Fixed deposits',group:'Fixed deposits',icon:'wallet'},
 {key:'rds',label:'Recurring deposits',group:'Recurring deposits',icon:'wallet'},
 {key:'bonds',label:'Bonds',group:'Bonds',icon:'pension'},
 {key:'savings',label:'Savings',group:'Savings',icon:'wallet'}
];
const field=(key,label,type='number',initial=0)=>({key,label,type,initial});
const schemas={
 stocks:[field('name','Stock name','text','New stock'),field('qty','Quantity'),field('avgPrice','Average price (₹)'),field('currentPrice','Current price (₹)')],
 usStocks:[field('name','Stock name','text','New US stock'),field('qty','Quantity'),field('avgUsd','Average price ($)'),field('currentUsd','Current price ($)')],
 mutualFunds:[field('name','Fund name','text','New fund'),field('type','Scheme type','text','SIP'),field('units','Units'),field('avgNav','Average NAV'),field('currentNav','Current NAV')],
 gold:[field('item','Item','text','Gold'),field('qty','Grams'),field('avgPrice','Average price/g (₹)'),field('currentPrice','Current price/g (₹)')],
 silver:[field('item','Item','text','Silver'),field('qty','Grams'),field('avgPrice','Average price/g (₹)'),field('currentPrice','Current price/g (₹)')],
 fds:[field('bank','Bank','text','Bank'),field('principal','Principal (₹)'),field('rate','Annual rate (%)','number',7),field('tenure','Tenure (years)','number',1),field('startDate','Start date','date',''),field('maturityDate','Maturity date','date','')],
 rds:[field('bank','Bank','text','Bank'),field('monthly','Monthly deposit (₹)'),field('rate','Annual rate (%)','number',6.5),field('months','Tenure (months)','number',12),field('startDate','Start date','date','')],
 bonds:[field('issuer','Issuer','text','Bond'),field('isin','ISIN / series','text',''),field('units','Units'),field('faceValue','Face value (₹)','number',1000),field('purchasePrice','Purchase price (₹)','number',1000),field('coupon','Coupon (%)','number',7.5),field('maturityYear','Maturity year','number',2030)],
 savings:[field('bank','Bank','text','Bank'),field('type','Account type','text','Savings'),field('balance','Balance (₹)'),field('rate','Interest rate (%)','number',3.5),field('goal','Target goal (₹)'),field('notes','Notes','text','')],
 epf:[field('fy','Financial year','text',''),field('prevBalance','Opening balance (₹)'),field('employee','Employee contribution (₹)'),field('employer','Employer contribution (₹)'),field('vpf','VPF contribution (₹)'),field('rate','Rate (%)','number',8.25),field('interest','Interest earned (₹)')],
 eps:[field('fy','Financial year','text',''),field('monthlyContrib','Monthly contribution (₹)'),field('service','Eligible service (years)'),field('salary','Pensionable salary (₹)')]
};
const allKeys=Object.keys(schemas);
const STORE='wealthdash_workspace_v1';
let selected=new Set(),expanded=new Set(),favoritesOnly=false,allocationFocus='',allocationView='gauge';
let state=copy(SEED),storageOK=true, page='overview', ledger='stocks', query='', sort='value', scenario='base', masked=false, undoState=null, toastTimer, syncTime='', collapsed=false;
function validateState(v){
 if(!v||typeof v!=='object'||!v.settings||!v.settings.cagr)throw Error('Missing settings');
 for(const k of allKeys){if(!Array.isArray(v[k]))throw Error('Missing ledger: '+k);
  for(const row of v[k]){if(!row||typeof row!=='object')throw Error('Invalid row in '+k);
   for(const f of schemas[k]){let x=row[f.key];if(f.type==='number'&&(!Number.isFinite(x)||x<0))throw Error('Invalid '+f.label+' in '+k);
    if(f.type!=='number'&&typeof x!=='string')throw Error('Invalid '+f.label+' in '+k);
   }
  }
 }
 for(const k of ['currentAge','retirementAge','financialYear','inflationRate','usdInr','otherAssets','liabilities','sipStartMonthly','sipStepUp','sipCap','sipReturn'])
  if(!Number.isFinite(v.settings[k])||v.settings[k]<0)throw Error('Invalid setting '+k);
 if(v.settings.retirementAge<=v.settings.currentAge||v.settings.retirementAge-v.settings.currentAge>100||v.settings.usdInr<=0)throw Error('Invalid age range or exchange rate');
 for(const k of ['stocks','mutualFunds','gold','silver','fds','rds','epf','bonds','savings'])
  if(!Number.isFinite(v.settings.cagr[k])||v.settings.cagr[k]<0||v.settings.cagr[k]>100)throw Error('Invalid return assumption');
 if(typeof v.settings.include40YrSip!=='boolean')throw Error('Invalid SIP setting');
 if(v.sheetDailyPnl!==undefined&&(!v.sheetDailyPnl||!Number.isFinite(v.sheetDailyPnl.amount)||(v.sheetDailyPnl.percent!==null&&!Number.isFinite(v.sheetDailyPnl.percent))))throw Error('Invalid sheet P&L');
 if(v.favorites!==undefined&&(!Array.isArray(v.favorites)||v.favorites.some(x=>typeof x!=='string')))throw Error('Invalid favorites');
 return v;
}
try{
 let envelope=window.WEALTH_AUTH?window.WEALTH_AUTH.workspace:JSON.parse(localStorage.getItem(STORE)||'null');
 if(envelope){state=validateState(envelope.state);syncTime=envelope.syncTime||''}
}catch(e){storageOK=false}
let workspaceQueue=Promise.resolve(),workspaceFailed=false;
function flushWorkspace(){return workspaceQueue.then(()=>{if(workspaceFailed)throw Error('Workspace save failed');return SheetSync.flush()})}
function saveWorkspace(){
 let payload=JSON.stringify({state,syncTime});
 workspaceQueue=workspaceQueue.catch(()=>{}).then(async()=>{
  try{let r=await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:payload});if(!r.ok)throw Error();workspaceFailed=false;storageOK=true}
  catch(e){workspaceFailed=true;storageOK=false;notify('Server save failed. Download a backup before signing out.')}
 });
}
function persist(){
 SheetSync.onChange(state);
 if(window.WEALTH_AUTH){saveWorkspace();return}
 try{localStorage.setItem(STORE,JSON.stringify({state,syncTime}));storageOK=true;}catch(e){storageOK=false;notify('Browser storage unavailable. Download a backup to keep edits.');}
}
function remember(){undoState=LayoutIdentity.snapshot(state)}
function commit(message){selected.clear();expanded.clear();persist();render({layout:'data'});notify(message,true)}
function notify(message,undo=false){
 const el=$('toast');el.innerHTML='<span>'+esc(message)+'</span>'+(undo&&undoState?'<button id="undo">Undo</button>':'');
 LayoutMotion.toast(el,true);clearTimeout(toastTimer);toastTimer=setTimeout(()=>LayoutMotion.toast(el,false),6500);
 if($('undo'))$('undo').onclick=()=>{if(!undoState)return;let old=LayoutIdentity.snapshot(state);state=undoState;undoState=old;persist();render({layout:'data'});notify('Change undone.',true)};
}
function valuation(k,r){
 const fx=state.settings.usdInr;
 switch(k){
 case 'stocks':case 'gold':case 'silver':return [r.qty*r.avgPrice,r.qty*r.currentPrice];
 case 'usStocks':return [r.qty*r.avgUsd*fx,r.qty*r.currentUsd*fx];
 case 'mutualFunds':return [r.units*r.avgNav,r.units*r.currentNav];
 case 'fds':return [r.principal,r.principal*(1+r.rate/100)**r.tenure];
 case 'rds':return [r.monthly*r.months,r.monthly*r.months+r.monthly*r.months*(r.months+1)/2*(r.rate/100)/12];
 case 'bonds':return [r.units*r.purchasePrice,r.units*r.faceValue];
 case 'savings':return [r.balance,r.balance];
 case 'epf':return [r.employee+r.employer+r.vpf,r.prevBalance+r.employee+r.employer+r.vpf+r.interest];
 default:return [0,0];
 }
}
function summary(){
 let groups=['Stocks','Mutual funds','Gold','Silver','Fixed deposits','Recurring deposits','EPF','Bonds','Savings'].map((label,i)=>({label,color:typeof appearanceChartColors==='function'?'var(--chart-'+i+')':palette[i],inv:0,cur:0,keys:[]}));
 for(const c of categories){let g=groups.find(x=>x.label===c.group);g.keys.push(c.key);for(const r of state[c.key]){let [a,b]=valuation(c.key,r);g.inv+=a;g.cur+=b}}
 let ep=groups.find(g=>g.label==='EPF');ep.keys=['epf'];ep.inv=state.epf.reduce((s,r)=>s+r.employee+r.employer+r.vpf,0);ep.cur=state.epf.length?valuation('epf',state.epf.at(-1))[1]:0;
 let inv=groups.reduce((s,g)=>s+g.inv,0),cur=groups.reduce((s,g)=>s+g.cur,0);
 let last=state.eps.at(-1)||{salary:0,service:0};
 return {groups,inv,cur,pnl:cur-inv,net:cur+state.settings.otherAssets-state.settings.liabilities,eps:last.salary*last.service/70};
}
function project(sc='base'){
 let s=state.settings, base=summary(),h=Math.max(1,Math.floor(s.retirementAge-s.currentAge));
 let adjustment=sc==='low'?-2:sc==='high'?2:0, amounts=Object.fromEntries(base.groups.map(g=>[g.label,g.cur])), rows=[];
 let rateKeys={'Stocks':'stocks','Mutual funds':'mutualFunds','Gold':'gold','Silver':'silver','Fixed deposits':'fds','Recurring deposits':'rds','EPF':'epf','Bonds':'bonds','Savings':'savings'};
 let monthly=s.sipStartMonthly;
 for(let i=0;i<=h;i++){
  if(i){for(const [label,k] of Object.entries(rateKeys)){
   let rate=Math.max(0,s.cagr[k]+(k==='stocks'||k==='mutualFunds'?adjustment:0));
   if(label==='Mutual funds'&&s.include40YrSip){amounts[label]+=monthly*12;monthly=Math.min(s.sipCap,monthly*(1+s.sipStepUp/100))}
   amounts[label]*=1+rate/100;
  }}
  let nominal=Object.values(amounts).reduce((a,b)=>a+b,0);
  rows.push({age:s.currentAge+i,year:s.financialYear+i,nominal,real:nominal/(1+s.inflationRate/100)**i,amounts:{...amounts}});
 }
 return rows;
}
const display=n=>masked?'••••••':money(n), brief=n=>masked?'••••':compact(n);
const nameOf=(k,r)=>r.name||r.item||r.bank||r.issuer||r.fy||'Unnamed';
const favoriteId=(k,r)=>k+':'+nameOf(k,r);
function isFavorite(k,r){return (state.favorites||[]).includes(favoriteId(k,r))}
const navItems=[['overview','Overview','overview'],['ledgers','Asset ledgers','wallet'],['pension','EPF & EPS','pension'],['projections','Projections','trend'],['settings','Settings','settings']];
function nav(){
 if(!$('navigation').children.length){
  $('navigation').innerHTML=navItems.map(([k,l,i])=>'<button class="nav-item" data-page="'+k+'" title="'+esc(l)+'">'+icon(i)+'<span class="nav-label">'+esc(l)+'</span></button>').join('');
  $('mobileNav').innerHTML=navItems.slice(0,4).map(([k,l,i])=>'<button data-page="'+k+'">'+icon(i)+'<span>'+esc(k==='ledgers'?'Assets':k==='pension'?'Pension':l)+'</span></button>').join('');
 }
 document.querySelectorAll('#navigation [data-page],#mobileNav [data-page]').forEach(b=>{
  let current=b.dataset.page===page;b.classList.toggle('active',current);
  if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 });
 $('crumb').textContent=navItems.find(n=>n[0]===page)[1];
}
function go(p){
 if(!navItems.some(n=>n[0]===p))return;
 const changed=page!==p;PageMotion.cancel();selected.clear();page=p;
 document.body.classList.remove('drawer-open');render();window.scrollTo({top:0,behavior:'auto'});
 if(changed)PageMotion.enter();
}
function pageHead(kicker,title,sub,action=''){return '<div class="page-head"><div><div class="eyebrow"><i class="dot"></i>'+esc(kicker)+'</div><h1>'+esc(title)+'</h1><p class="sub">'+esc(sub)+'</p></div>'+action+'</div>'}
function metricCount(value){
 if(typeof value!=='string'||value.includes('•'))return null;
 let m=value.match(/^(−|-)?₹([\d,.]+)(?: (Cr|L))?$/);
 if(m)return {raw:(m[1]?-1:1)*Number(m[2].replaceAll(',',''))*(m[3]==='Cr'?1e7:m[3]==='L'?1e5:1),format:'money'};
 if(/^\d+$/.test(value))return {raw:+value,format:'integer'};
 if(/^\d+(?:\.\d+)?%$/.test(value))return {raw:parseFloat(value),format:'percent'};
 return null;
}
function metric(label,value,note,ico,cls=''){
 let count=metricCount(value);return '<div class="metric"><div class="metric-top"><span>'+esc(label)+'</span><span class="metric-icon">'+icon(ico)+'</span></div><div class="metric-value '+cls+'" '+(count?'data-metric-count="'+esc(count.raw)+'" data-metric-format="'+count.format+'" data-metric-key="'+esc(label)+'"':'')+'>'+value+'</div><div class="metric-note">'+esc(note)+'</div></div>'}
function lineGeometry(values,w,h,pad=8,maxOverride){
 let max=maxOverride??Math.max(1,...values.flat()),min=0;
 const point=(v,i,n)=>[pad+(w-2*pad)*i/Math.max(1,n-1),h-pad-(h-2*pad)*(v-min)/(max-min)];
 return values.map(series=>series.map((v,i)=>point(v,i,series.length)));
}
const pathLine=pts=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
function spark(rows){
 let pts=lineGeometry([rows.map(r=>r.nominal)],440,128,8)[0],d=pathLine(pts),end=pts.at(-1);
 return '<svg viewBox="0 0 440 128" preserveAspectRatio="none" role="img" aria-label="Projected nominal wealth trajectory"><defs><linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#d8f89a" stop-opacity=".48"/><stop offset="1" stop-color="#d8f89a" stop-opacity="0"/></linearGradient></defs><path data-fill="hero" data-close="L432 128 L8 128 Z" d="'+d+' L432 128 L8 128 Z" fill="url(#sparkFill)"/><path data-series="hero" d="'+d+'" fill="none" stroke="#d8f89a" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="'+end[0]+'" cy="'+end[1]+'" r="4" fill="#eaffbd"/></svg>';
}
function trajectory(rows){
 let w=600,h=192,p=10,series=[rows.map(r=>r.nominal),rows.map(r=>r.real)],pts=lineGeometry(series,w,h,p);
 let grid=Array.from({length:5},(_,i)=>'<line x1="10" x2="590" y1="'+(10+i*43)+'" y2="'+(10+i*43)+'" stroke="var(--line)" stroke-dasharray="4 5"/>').join('');
 let d=pathLine(pts[0]),last=rows.length-1;
 return '<div class="chart-wrap"><svg class="line-chart" viewBox="0 0 600 192" role="img" aria-label="Nominal and inflation adjusted projected wealth"><defs><linearGradient id="trajFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#a7d452" stop-opacity=".25"/><stop offset="1" stop-color="#a7d452" stop-opacity=".01"/></linearGradient></defs>'+grid+'<path data-fill="nominal" data-close="L590 182 L10 182 Z" d="'+d+' L590 182 L10 182 Z" fill="url(#trajFill)"/><path data-series="nominal" d="'+d+'" fill="none" stroke="#c9ef6b" stroke-width="2.5"/><path data-series="real" d="'+pathLine(pts[1])+'" fill="none" stroke="#71bda0" stroke-width="2.5"/><line id="chartCursor" x1="590" x2="590" y1="10" y2="182" stroke="var(--muted)" stroke-dasharray="3 4"/><circle id="chartDot" cx="'+pts[0][last][0]+'" cy="'+pts[0][last][1]+'" r="4" fill="#c9ef6b" stroke="white" stroke-width="1.5"/></svg></div><div class="chart-key"><span><i style="background:#c9ef6b"></i>Nominal</span><span><i style="background:#71bda0"></i>Inflation adjusted</span></div><label class="sr-only" for="chartYear">Explore projection year</label><input id="chartYear" type="range" min="0" max="'+last+'" value="'+last+'"><div class="chart-tip" id="chartTip"></div>';
}
function bindChart(rows){
 let slider=$('chartYear');if(!slider)return;
 let pts=lineGeometry([rows.map(r=>r.nominal)],600,192,10)[0];
 let cursor=$('chartCursor'),dot=$('chartDot'),lastIndex=-1;
 const cursorMotion=WealthMotion.spring(pts[pts.length-1],{physics:WealthMotion.config.gentle,restDelta:.05,restSpeed:.5,update:pos=>{
  if(!dot.isConnected){cursorMotion.stop();return}
  cursor.setAttribute('x1',pos[0]);cursor.setAttribute('x2',pos[0]);dot.setAttribute('cx',pos[0]);dot.setAttribute('cy',pos[1]);
 }});
 function update(){let i=+slider.value,r=rows[i];if(i===lastIndex||!r)return;lastIndex=i;
  if(motionEnabled())cursorMotion.retarget(pts[i]);else cursorMotion.jump(pts[i]);
  $('chartTip').textContent=r.year+' · Age '+r.age+' · '+brief(r.nominal)+' nominal · '+brief(r.real)+' real'}
 slider.oninput=update;update();
 let wrap=slider.closest('.card')?.querySelector('.chart-wrap');
 if(!wrap)return;
 let tip=document.createElement('div');tip.className='chart-float';tip.hidden=true;wrap.appendChild(tip);
 let pending=null,frame=0;
 function inspect(){
  frame=0;if(pending===null||!wrap.isConnected)return;
  let x=pending;pending=null;
  let r=wrap.getBoundingClientRect(),fraction=Math.max(0,Math.min(1,((x-r.left)/r.width*600-10)/580));
  let i=Math.round(fraction*(rows.length-1));slider.value=i;update();
  let row=rows[i];tip.textContent=row.year+' · '+brief(row.nominal);
  tip.hidden=false;tip.style.left=Math.max(0,Math.min(r.width-tip.offsetWidth,x-r.left+12))+'px';
  tip.style.top='8px';
 }
 function queue(e){pending=e.clientX;if(!frame)frame=requestAnimationFrame(inspect)}
 wrap.addEventListener('pointermove',queue,{passive:true});
 wrap.addEventListener('pointerdown',queue,{passive:true});
 wrap.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;pending=null;tip.hidden=true});
 wrap.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){cancelAnimationFrame(frame);frame=0;pending=null;tip.hidden=true}});
}
function refreshProjectionResults(){
 ProjectionTilt.reset();let previousMotion=captureMotion();
 $('projectionResults').innerHTML=projectionResults();bindChart(project(scenario));
 $('sipResult').textContent=sipText();runMotion(previousMotion,{chartsOnly:true});
 if(motionEnabled()&&motionMode!=='system')animateCount(previousMotion,false);
}
function openButton(label,action,ico='arrow',extra=''){return '<button class="secondary '+extra+'" data-action="'+action+'">'+esc(label)+' '+(action==='mask'?ContextIcons.eye():icon(ico))+'</button>'}
function overview(){
 let s=summary(),rows=project(scenario),end=rows.at(-1),nonzero=s.groups.filter(g=>g.cur>0),offset=0;
 let stops=nonzero.map(g=>{let start=offset;offset+=g.cur/Math.max(1,s.cur)*100;return g.color+' '+start+'% '+offset+'%'}).join(',');
 let allocation=stops?'conic-gradient('+stops+')':'var(--surface2)';
 let html=pageHead('Personal workspace','Wealth overview','Your portfolio and retirement outlook at a glance.',openButton(masked?'Show amounts':'Hide amounts','mask','eye'));
 html+='<section class="hero"><div><div class="hero-label">'+icon('wallet')+' Total net worth</div><div class="hero-value" '+(masked?'':'data-count-value="'+s.net+'"')+'>'+display(s.net)+'</div><div class="hero-meta">'+PnlIndicator.render(state.sheetDailyPnl,masked)+'<span>FY '+state.settings.financialYear+'</span></div></div><div class="hero-chart">'+wealthLandscape()+'<div class="hero-foot">Portfolio landscape · <button class="replay-link" data-action="replay" title="Replay dashboard motion">↻ Replay motion</button> · Age '+state.settings.currentAge+'–'+end.age+'</div></div></section>';
 html+='<div class="metrics">'+metric('Invested capital',brief(s.inv),'Across asset ledgers','coins')+metric('Portfolio P&L',brief(s.pnl),'Unrealized and estimated','trend',masked?'':tone(s.pnl))+metric('Retirement corpus',brief(end.nominal),'At age '+end.age,'target')+metric('Estimated EPS / month',brief(s.eps),'Excluded from net worth','pension')+'</div>';
 html+='<div class="chart-grid"><section class="card allocation-card"><div class="card-head"><div><div class="section-kicker">PORTFOLIO</div><h2>Asset allocation</h2><p class="sub">Select an asset to inspect its share</p></div><span class="metric-icon">'+icon('chart')+'</span></div>'+allocationVisual(nonzero.sort((a,b)=>b.cur-a.cur),s.cur)+'</section>'
 html+='<section class="card"><div class="card-head"><div><h2>Wealth trajectory</h2><p class="sub">Explore your projected balance by year</p></div><span class="pill">'+({base:'Base',low:'Conservative',high:'Optimistic'}[scenario])+'</span></div>'+trajectory(rows)+'</section></div>';
 html+='<section class="card"><div class="card-head"><div><h2>Asset summary</h2><p class="sub">Select a category to inspect its holdings</p></div>'+openButton('All ledgers','ledgers','arrow','small-btn')+'</div><div class="table-wrap" data-layout-list="summary"><table><thead><tr><th>Asset class</th><th class="num">Invested</th><th class="num">Value</th><th class="num">P&L</th><th class="num">Allocation</th><th class="num">Expected return</th></tr></thead><tbody>';
 const rateKeys=['stocks','mutualFunds','gold','silver','fds','rds','epf','bonds','savings'];
 s.groups.forEach((g,i)=>{let k=g.keys[0],pct=s.cur?g.cur/s.cur*100:0;
 html+='<tr class="row-link" data-layout-id="summary:'+esc(g.label)+'" data-ledger="'+(k||'stocks')+'" '+(g.label==='EPF'?'data-pension="1"':'')+'><td><button class="asset-cell" data-ledger="'+(k||'stocks')+'" '+(g.label==='EPF'?'data-pension="1"':'')+'><span class="asset-icon" style="color:'+g.color+'">'+icon(g.label==='EPF'?'pension':categories.find(c=>c.key===k)?.icon||'layers')+'</span><strong>'+esc(g.label)+'</strong></button></td><td class="num">'+brief(g.inv)+'</td><td class="num">'+brief(g.cur)+'</td><td class="num '+tone(g.cur-g.inv)+'">'+brief(g.cur-g.inv)+'</td><td class="num">'+percent(pct)+'</td><td class="num">'+percent(state.settings.cagr[rateKeys[i]])+'</td></tr>'});
 return html+'</tbody></table></div></section>';
}
function ledgerData(){
 let c=categories.find(c=>c.key===ledger),rows=state[ledger],filtered=rows.map((r,i)=>({r,i,v:valuation(ledger,r)})).filter(({r})=>(!favoritesOnly||isFavorite(ledger,r))&&Object.values(r).some(v=>String(v).toLowerCase().includes(query.toLowerCase())));
 if(sort==='name')filtered.sort((a,b)=>nameOf(ledger,a.r).localeCompare(nameOf(ledger,b.r)));
 else if(sort==='value')filtered.sort((a,b)=>b.v[1]-a.v[1]);
 else filtered.sort((a,b)=>(b.v[1]-b.v[0])-(a.v[1]-a.v[0]));
 return {c,rows,filtered};
}
function ledgerPage(){
 let {c,rows,filtered}=ledgerData();
 let total=rows.reduce((a,r)=>{let v=valuation(ledger,r);return [a[0]+v[0],a[1]+v[1]]},[0,0]);
 let html=pageHead('Portfolio','Asset ledgers','Review and edit your holdings across asset classes.','<button class="primary" data-action="add">'+icon('plus')+' Add holding</button>');
 html+='<div class="tabs" data-motion-tabs="ledgers" aria-label="Asset categories">'+categories.map(x=>'<button class="tab '+(x.key===ledger?'active':'')+'" data-ledger="'+x.key+'">'+esc(x.label)+'</button>').join('')+'</div>';
 html+='<div class="metrics">'+metric('Holdings',String(rows.length),c.label,'layers')+metric('Invested',brief(total[0]),'Cost or deposited amount','coins')+metric('Value',brief(total[1]),'Estimated ledger value','wallet')+metric('Profit / loss',brief(total[1]-total[0]),'Value less invested','trend',tone(total[1]-total[0]))+'</div>';
 html+='<section class="card"><div class="card-head"><div><h2>'+esc(c.label)+'</h2><p class="sub">Edit a holding to change its values</p></div></div><div class="toolbar"><input id="ledgerQuery" type="search" aria-label="Filter holdings" placeholder="Filter holdings…" value="'+esc(query)+'"><select id="ledgerSort" aria-label="Sort holdings">'+[['value','Value'],['name','Name'],['pnl','Profit / loss']].map(([v,l])=>'<option value="'+v+'" '+(sort===v?'selected':'')+'>Sort by '+l+'</option>').join('')+'</select><button class="secondary small-btn '+(favoritesOnly?'active':'')+'" data-action="favorites" aria-pressed="'+favoritesOnly+'">'+icon('heart')+' Favorites</button></div>';
 if(selected.size)html+=selectionBar();
 return html+ledgerResults(c,filtered)+'</section>';
}
function selectionBar(){return '<div class="selection-bar">'+selected.size+' selected <button class="danger small-btn" data-action="delete-selected">Delete selected</button><button class="secondary small-btn" data-action="clear-selection">Clear</button></div>'}
function ledgerResults(c,filtered){
 let html='<div class="ledger-results" data-layout-list="ledger">';
 if(!filtered.length)return html+'<div class="empty">'+icon('layers')+'<h3>'+(query?'No matching holdings':'No holdings yet')+'</h3><p>'+(query?'Try another search.':'Add your first holding to this ledger.')+'</p>'+(query?'':'<button class="primary" data-action="add">Add holding</button>')+'</div></div>';
 html+='<div class="table-wrap"><table><thead><tr><th><span class="sr-only">Select</span></th><th>Holding</th><th class="num">Invested</th><th class="num">Value</th><th class="num">P&L</th><th>Actions</th></tr></thead><tbody>';
 filtered.forEach(({r,i,v})=>{html+='<tr data-layout-id="'+LayoutIdentity.id(ledger,r)+'" data-holding-index="'+i+'"><td><input type="checkbox" data-select="'+i+'" aria-label="Select '+esc(nameOf(ledger,r))+'" '+(selected.has(i)?'checked':'')+'></td><td><div class="asset-cell"><span class="asset-icon">'+icon(c.icon)+'</span><button class="table-action" data-action="expand" data-index="'+i+'" aria-haspopup="dialog" aria-expanded="'+expanded.has(i)+'">'+esc(nameOf(ledger,r))+'</button></div></td><td class="num">'+brief(v[0])+'</td><td class="num">'+brief(v[1])+'</td><td class="num '+tone(v[1]-v[0])+'">'+brief(v[1]-v[0])+'</td><td><div class="inline-actions"><button class="icon-btn favorite '+(isFavorite(ledger,r)?'fav-on':'')+'" data-action="favorite" data-index="'+i+'" aria-label="Toggle favorite" aria-pressed="'+isFavorite(ledger,r)+'">'+icon('heart')+'</button><button class="icon-btn" data-action="edit" data-index="'+i+'" aria-label="Edit holding">'+icon('edit')+'</button><button class="icon-btn" data-action="delete" data-index="'+i+'" aria-label="Delete holding">'+icon('trash')+'</button></div></td></tr>';
  if(expanded.has(i))html+='<tr class="detail-row"><td colspan="6"><div class="detail-grid">'+schemas[ledger].map(f=>'<div><span>'+esc(f.label)+'</span><strong>'+esc(f.type==='number'&&masked?'••••':r[f.key])+'</strong></div>').join('')+'</div></td></tr>'
 });
 return html+'</tbody></table></div></div>';
}
function bindLedgerSelection(){
 document.querySelectorAll('[data-select]').forEach(el=>el.onchange=()=>{
  let i=+el.dataset.select;if(el.checked)selected.add(i);else selected.delete(i);
  let bar=document.querySelector('.selection-bar'),results=document.querySelector('.ledger-results');
  if(selected.size){if(bar)bar.outerHTML=selectionBar();else results.insertAdjacentHTML('beforebegin',selectionBar())}
  else bar?.remove();
 });
}
function refreshLedgerResults(reason){
 // Keep the search field, sort control and navigation mounted while results change.
 LayoutMotion.before(page,reason);
 const {c,filtered}=ledgerData();
 const template=document.createElement('template');template.innerHTML=ledgerResults(c,filtered);
 const next=template.content.querySelector('.ledger-results');
 document.querySelector('.ledger-results').replaceWith(next);
 bindLedgerSelection();LayoutMotion.after(page);
}
function openHolding(row,button,i){
 if(!row||!state[ledger]?.[i])return;
 let details='<div class="detail-grid">'+schemas[ledger].map(f=>'<div><span>'+esc(f.label)+'</span><strong>'+esc(f.type==='number'&&masked?'••••':state[ledger][i][f.key])+'</strong></div>').join('')+'</div>';
 HoldingExpansion.open(row,button,ledger,i,details);
}
function pensionPage(){
 let ep=state.epf.at(-1),closing=ep?valuation('epf',ep)[1]:0,s=summary();
 let html=pageHead('Retirement accounts','EPF & EPS','Track provident fund contributions and pension estimates.');
 html+='<div class="metrics">'+metric('EPF closing balance',brief(closing),'Latest ledger row','pension')+metric('EPF contributions',brief(state.epf.reduce((a,r)=>a+r.employee+r.employer+r.vpf,0)),'All recorded years','coins')+metric('Monthly EPS',brief(s.eps),'Estimated pension','target')+metric('Annual EPS',brief(s.eps*12),'Excluded from net worth','trend')+'</div>';
 html+=epfBars();
 let mismatch=state.epf.some((r,i)=>i>0&&Math.abs(r.prevBalance-valuation('epf',state.epf[i-1])[1])>1);
 if(mismatch)html+='<div class="notice">Some EPF opening balances differ from the previous row’s closing balance. Review the financial year order and balances.</div>';
 for(const k of ['epf','eps']){
  let label=k==='epf'?'EPF contribution ledger':'EPS pension calculator';
  html+='<section class="card" data-layout-list="pension:'+k+'" style="margin-bottom:17px"><div class="card-head"><div><h2>'+label+'</h2><p class="sub">'+(k==='epf'?'Year-by-year balances':'Salary × eligible service / 70')+'</p></div><button class="primary small-btn" data-action="pension-add" data-key="'+k+'">'+icon('plus')+' Add FY</button></div><div class="table-wrap"><table><thead><tr><th>Financial year</th>'+(k==='epf'?'<th class="num">Opening</th><th class="num">Employee</th><th class="num">Employer</th><th class="num">VPF</th><th class="num">Interest</th><th class="num">Closing</th>':'<th class="num">Contribution / mo</th><th class="num">Service</th><th class="num">Salary</th><th class="num">Pension / mo</th>')+'<th>Actions</th></tr></thead><tbody>';
  state[k].forEach((r,i)=>{html+='<tr data-layout-id="'+LayoutIdentity.id(k,r)+'"><td><strong>'+esc(r.fy)+'</strong></td>'+(k==='epf'?[r.prevBalance,r.employee,r.employer,r.vpf,r.interest,valuation(k,r)[1]].map(v=>'<td class="num">'+brief(v)+'</td>').join(''):'<td class="num">'+brief(r.monthlyContrib)+'</td><td class="num">'+esc(r.service)+'</td><td class="num">'+brief(r.salary)+'</td><td class="num">'+brief(r.salary*r.service/70)+'</td>')+'<td><div class="inline-actions"><button class="icon-btn" data-action="edit" data-key="'+k+'" data-index="'+i+'" aria-label="Edit year">'+icon('edit')+'</button><button class="icon-btn" data-action="delete" data-key="'+k+'" data-index="'+i+'" aria-label="Delete year">'+icon('trash')+'</button></div></td></tr>'});
  html+='</tbody></table></div>'+(state[k].length?'':'<div class="empty">No years recorded yet.</div>')+'</section>';
 }
 return html;
}
function settingControl(k,label,min,max,step,unit=''){
 const val=k.startsWith('cagr.')?state.settings.cagr[k.slice(5)]:state.settings[k];
 return '<div class="setting"><label for="set-'+k+'">'+esc(label)+'<output id="out-'+k+'">'+esc(val)+esc(unit)+'</output></label><input id="set-'+k+'" type="range" data-setting="'+k+'" data-unit="'+esc(unit)+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></div>';
}
function projectionResults(){
 let rows=project(scenario),end=rows.at(-1);
 let html='<div class="metrics">'+metric('Nominal corpus',brief(end.nominal),'Age '+end.age,'target')+metric('In today’s rupees',brief(end.real),'Inflation adjusted','coins')+metric('Years to retirement',String(rows.length-1),'Projection horizon','trend')+metric('Inflation',percent(state.settings.inflationRate),'Annual assumption','chart')+'</div>';
 html+='<section class="card"><div class="card-head"><div><h2>Projected wealth</h2><p class="sub">Year-by-year estimate</p></div><span class="pill">'+esc(scenario)+'</span></div>'+trajectory(rows)+'</section>';
 html+='<section class="card"><div class="card-head"><div><h2>Annual breakdown</h2><p class="sub">Nominal and inflation-adjusted values</p></div></div><div class="table-wrap"><table><thead><tr><th>Age</th><th>Year</th><th class="num">Nominal</th><th class="num">Real</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.age+'</td><td>'+r.year+'</td><td class="num">'+brief(r.nominal)+'</td><td class="num">'+brief(r.real)+'</td></tr>').join('')+'</tbody></table></div></section>';
 return html;
}
function projectionPage(){
 let html=pageHead('Planning','Retirement projections','Explore assumptions and compare possible outcomes.');
 html+='<div class="section-stack"><section class="card" data-projection-tilt><div class="card-head"><div><h2>Scenario</h2><p class="sub">Conservative and optimistic adjust stock and fund returns by −2 or +2 percentage points.</p></div></div><div class="scenario" data-motion-tabs="projections" aria-label="Projection scenario">'+[['low','Conservative'],['base','Base case'],['high','Optimistic']].map(([k,l])=>'<button class="tab '+(k===scenario?'active':'')+'" data-scenario="'+k+'">'+l+'</button>').join('')+'</div></section>';
 html+='<section class="card" data-projection-tilt><div class="card-head"><div><h2>Planning assumptions</h2><p class="sub">Changes update the projection immediately</p></div></div><div class="settings-grid">'+[
 ['financialYear','Financial year',2020,2050,1,''],['currentAge','Current age',18,70,1,' yrs'],['retirementAge','Retirement age',30,90,1,' yrs'],['inflationRate','Inflation',0,20,.5,'%'],['usdInr','USD / INR',50,150,.1,'']
 ].map(x=>settingControl(...x)).join('')+'</div></section>';
 html+='<section class="card" data-projection-tilt><div class="card-head"><div><h2>Expected annual returns</h2><p class="sub">Category compounding assumptions</p></div></div><div class="settings-grid">'+[
 ['stocks','Stocks'],['mutualFunds','Mutual funds'],['gold','Gold'],['silver','Silver'],['fds','Fixed deposits'],['rds','Recurring deposits'],['epf','EPF'],['bonds','Bonds'],['savings','Savings']
 ].map(([k,l])=>settingControl('cagr.'+k,l,0,25,.25,'%')).join('')+'</div></section>';
 html+='<section class="card"><div class="card-head"><div><h2>Step-up SIP</h2><p class="sub">Optional annual contributions to mutual funds</p></div><label class="liquid-switch"><input type="checkbox" id="sipToggle" '+(state.settings.include40YrSip?'checked':'')+'> Include</label></div><div class="settings-grid">'+[
 ['sipStartMonthly','Starting monthly SIP',0,100000,500,' ₹'],['sipStepUp','Annual step-up',0,25,.5,'%'],['sipCap','Monthly cap',0,500000,1000,' ₹'],['sipReturn','Standalone SIP return',0,25,.5,'%']
 ].map(x=>settingControl(...x)).join('')+'</div><p id="sipResult" class="sub" style="margin-top:14px"></p></section>';
 return html+'<div id="projectionResults" class="section-stack">'+projectionResults()+'</div><div class="notice">Estimates use annual compounding and exclude other assets and liabilities. Actual returns and pension eligibility may differ.</div></div>';
}
function sipText(){
 let s=state.settings,m=s.sipStartMonthly,v=0,paid=0;
 for(let i=0;i<40;i++){if(i)m=Math.min(s.sipCap,m*(1+s.sipStepUp/100));paid+=m*12;v=(v+m*12)*(1+s.sipReturn/100)}
 return '40-year standalone estimate: '+brief(v)+' · Total contributions '+brief(paid);
}
function settingsPage(){
 return pageHead('Workspace controls','Settings','Manage data, display and your local workspace.')+
 '<div class="section-stack"><section class="card"><div class="card-head"><div><h2>Data storage</h2><p class="sub">'+(window.WEALTH_AUTH?(storageOK?'Private server storage':'Server save unavailable'):(storageOK?'Local browser storage available':'Browser storage unavailable'))+'</p></div><span class="pill">'+icon('shield')+' Private</span></div><div class="notice">Download a backup before moving devices or clearing browser data. In the authenticated workspace, edits are saved on the server.</div><div class="inline-actions"><button class="primary" data-action="backup">'+icon('download')+' Download JSON</button><button class="secondary" data-action="csv">Export summary CSV</button><button class="secondary" data-action="import">Import backup</button><input type="file" id="importFile" accept=".json,application/json" hidden></div></section>'+
 '<section class="card"><div class="card-head"><div><h2>Google Sheet</h2><p class="sub">Original source and optional write-back bridge</p></div></div><p class="sub">Last refresh: '+esc(syncTime||'No refresh in this workspace')+'</p><div class="inline-actions" style="margin-top:13px"><button class="secondary" data-action="sync">'+icon('sync')+' Preview original sheet refresh</button></div><p id="syncMessage" class="sub" style="margin-top:10px"></p><div id="sheetBridge" style="margin-top:16px"><p class="sub" data-bridge-status role="status"></p><div data-bridge-controls hidden><div class="inline-actions" style="margin-top:10px"><button class="secondary" data-bridge-action="load">Load from Sheets</button><button class="primary" data-bridge-action="save">Save to Sheets</button></div><label class="liquid-switch" style="margin-top:10px"><input type="checkbox" id="sheetAuto"> Automatically save changes to Sheets</label></div></div></section>'+
 '<section class="card"><h2>Net worth adjustments</h2><p class="sub">Included in current net worth</p><form id="adjustForm" class="form-grid" style="margin-top:15px"><label class="form-field">Other assets (₹)<input name="otherAssets" type="number" min="0" step="any" required value="'+state.settings.otherAssets+'"></label><label class="form-field">Liabilities (₹)<input name="liabilities" type="number" min="0" step="any" required value="'+state.settings.liabilities+'"></label><div><button class="primary" type="submit">Save adjustments</button></div></form></section>'+
 '<section class="card"><h2>Display preferences</h2><p class="sub">Amount visibility and display mode</p><div class="inline-actions" style="margin-top:12px"><button class="secondary" data-action="theme"><span class="theme-glyph" aria-hidden="true"></span> Switch light / dark</button><button class="secondary" data-action="mask">'+(masked?'Show':'Hide')+' amounts '+ContextIcons.eye()+'</button></div></section>'+
 '<section class="card"><h2>Motion</h2><p class="sub">Choose animation intensity. System reduced-motion preferences always take priority.</p><div class="scenario" data-motion-tabs="motion" aria-label="Motion intensity" style="margin-top:12px">'+[['full','Expressive'],['system','System'],['reduced','Reduced']].map(([k,l])=>'<button class="tab '+(motionMode===k?'active':'')+'" data-action="motion-mode" data-mode="'+k+'">'+l+'</button>').join('')+'</div><button class="secondary" data-action="replay" style="margin-top:12px">Replay motion</button></section>'+
 '<section class="card"><h2>Restore initial snapshot</h2><p class="sub">Replace local edits with the original saved snapshot.</p><button class="danger" data-action="restore" style="margin-top:12px">Restore snapshot</button></section></div>';
}
function render(options={}){
 cancelEntrances();
 HeroMotion.reset();
 const main=$('main'),focused=document.activeElement;
 let focusSelector=null;
 if(main.dataset.motionPage===page&&main.contains(focused)){
  if(focused.id)focusSelector='#'+CSS.escape(focused.id);
  else if(focused.tagName==='BUTTON'){
   const attrs=['data-action','data-index','data-key','data-scenario','data-ledger','data-alloc','data-alloc-view','data-mode'];
   const present=attrs.filter(a=>focused.hasAttribute(a));
   if(present.length)focusSelector='button'+present.map(a=>'['+a+'="'+CSS.escape(focused.getAttribute(a))+'"]' ).join('');
  }
 }
 Spotlight.clear();
 ProjectionTilt.reset();
 HoldingExpansion.destroy(false);
 let currentIds=null;
 if(options.layout==='data'){
  currentIds=new Set();
  for(const [key,rows] of Object.entries(state))if(Array.isArray(rows))
   for(const row of rows)if(row&&typeof row==='object')currentIds.add(LayoutIdentity.id(key,row));
 }
 LayoutMotion.before(page,options.layout||'update',currentIds);
 TabIndicators.beforeRender();
 let previousMotion=captureMotion();
 nav();document.querySelectorAll('[data-icon]').forEach(el=>{if(!el.firstElementChild)el.innerHTML=icon(el.dataset.icon)});

 $('main').innerHTML='<div class="page-in">'+({overview,ledgers:ledgerPage,pension:pensionPage,projections:projectionPage,settings:settingsPage}[page])()+'</div>';
 if(page==='overview'){bindChart(project(scenario));PnlIndicator.attach(state.sheetDailyPnl,masked)}
 if(page==='ledgers'){
  bindLedgerSelection();
  $('ledgerQuery').oninput=e=>{query=e.target.value;refreshLedgerResults('filter')};
  $('ledgerSort').onchange=e=>{sort=e.target.value;refreshLedgerResults('sort')};
 }
 if(page==='projections'){
  bindChart(project(scenario));$('sipResult').textContent=sipText();
  document.querySelectorAll('[data-setting]').forEach(el=>{
   el.oninput=()=>{if(!el.dataset.changed){remember();el.dataset.changed='1'}let k=el.dataset.setting,v=+el.value;
    if(k==='currentAge'&&v>=state.settings.retirementAge)v=state.settings.retirementAge-1;
    if(k==='retirementAge'&&v<=state.settings.currentAge)v=state.settings.currentAge+1;
    el.value=v;if(k.startsWith('cagr.'))state.settings.cagr[k.slice(5)]=v;else state.settings[k]=v;
    $('out-'+k).textContent=v+el.dataset.unit;
    refreshProjectionResults();
   };
   el.onchange=()=>{persist();delete el.dataset.changed};
  });
  $('sipToggle').onchange=e=>{remember();state.settings.include40YrSip=e.target.checked;commit('SIP setting updated.')};
 }
 if(page==='settings'){
  $('adjustForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);remember();state.settings.otherAssets=+f.get('otherAssets');state.settings.liabilities=+f.get('liabilities');commit('Adjustments saved.')};
  $('importFile').onchange=importFile;
 }
 runMotion(previousMotion);
 WealthButtons.refresh();
 ThemeReveal.sync();
 ContextIcons.sync(masked);
 SheetSync.refreshUI();
 TabIndicators.sync();
 LayoutMotion.after(page);
 if(focusSelector)main.querySelector(focusSelector)?.focus({preventScroll:true});
}
let lastAnchor=null;
document.addEventListener('pointerdown',e=>{lastAnchor={x:e.clientX,y:e.clientY}});
const dialog=$('modal');
dialog.addEventListener('close',()=>stopModalMotion(dialog));
function modal(title,body,actions=''){
 $('modalContent').innerHTML='<div class="dialog-head"><h2>'+esc(title)+'</h2><button class="icon-btn" data-action="close" aria-label="Close dialog">'+icon('close')+'</button></div>'+body+(actions?'<div class="dialog-actions">'+actions+'</div>':'');
 if(!dialog.open){dialog.showModal();animateModalFromAnchor(dialog,lastAnchor)}
 if(lastAnchor){let r=dialog.getBoundingClientRect();dialog.style.transformOrigin=Math.max(0,Math.min(r.width,lastAnchor.x-r.left))+'px '+Math.max(0,Math.min(r.height,lastAnchor.y-r.top))+'px'}
}
function closeModal(){dialog.close()}
function editModal(k,i=null){
 if(!schemas[k])return;
 let row=i===null?Object.fromEntries(schemas[k].map(f=>[f.key,f.initial])):copy(state[k][i]);
 if(!row)return;
 modal(i===null?'Add '+(categories.find(c=>c.key===k)?.label||k.toUpperCase())+' record':'Edit record',
 '<form id="editForm"><div class="form-grid">'+schemas[k].map(f=>'<label class="form-field">'+esc(f.label)+'<input name="'+f.key+'" type="'+f.type+'" '+(f.type==='number'?'min="0" step="any" required':'')+' value="'+esc(row[f.key])+'"></label>').join('')+'</div><div class="dialog-actions"><button type="button" class="secondary" data-action="close">Cancel</button><button class="primary" type="submit">Save record</button></div></form>');
 $('editForm').onsubmit=e=>{e.preventDefault();let data=new FormData(e.target);
  for(const f of schemas[k])row[f.key]=f.type==='number'?+data.get(f.key):String(data.get(f.key)||'').trim();
  remember();if(i===null)state[k].push(row);else{LayoutIdentity.transfer(k,state[k][i],row);state[k][i]=row}closeModal();commit('Record saved.');
 };
}
function deleteModal(k,i){
 if(!state[k]?.[i])return;
 modal('Delete record?','<p class="muted">Remove <strong>'+esc(nameOf(k,state[k][i]))+'</strong> from this workspace? Hold the button to confirm, or focus it and press Enter.</p>',
 '<button class="secondary" data-action="close">Cancel</button><button class="danger hold" id="confirmDelete">Hold to delete</button>');
 let button=$('confirmDelete'),timer;
 const remove=()=>{remember();state[k].splice(i,1);closeModal();commit('Record deleted.')};
 const cancel=()=>{clearTimeout(timer);button.classList.remove('holding')};
 button.onpointerdown=e=>{if(e.button!==0)return;button.classList.add('holding');button.setPointerCapture(e.pointerId);timer=setTimeout(remove,850)};
 button.onpointerup=cancel;button.onpointercancel=cancel;
 button.onclick=e=>{if(e.detail===0){cancel();remove()}};
 
}
function confirmReplace(title,description,next){
 modal(title,'<p class="muted">'+esc(description)+'</p>','<button class="secondary" data-action="close">Cancel</button><button class="primary" id="confirmReplace">Replace local data</button>');
 $('confirmReplace').onclick=()=>{remember();next();closeModal();commit('Workspace updated.')};
}
function backup(){
 let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='wealthdash-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Backup prepared.');
}
function exportCSV(){
 let rows=[['Category','Invested INR','Value INR','P&L INR','Allocation %'],...summary().groups.map(g=>[g.label,g.inv.toFixed(2),g.cur.toFixed(2),(g.cur-g.inv).toFixed(2),(summary().cur?g.cur/summary().cur*100:0).toFixed(2)])];
 let blob=new Blob([rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'});
 let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='wealthdash-summary.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importFile(e){
 let file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>10*1024*1024)throw Error('Backup is too large');
  let incoming=validateState(JSON.parse(await file.text()));
  confirmReplace('Import backup','This replaces the current workspace with the selected backup. Download your current data first if needed.',()=>{state=incoming;syncTime=''});
 }catch(err){notify('Import failed: '+err.message)}
}
function searchResultsMarkup(value){
  let q=value.trim().toLowerCase(),matches=[];
  for(const k of allKeys){state[k].forEach((r,i)=>{if(!q||Object.values(r).some(v=>String(v).toLowerCase().includes(q)))matches.push({k,i,r})})}
  return matches.slice(0,40).map(({k,i,r})=>'<button class="result" data-action="search-result" data-key="'+k+'" data-index="'+i+'">'+icon(categories.find(c=>c.key===k)?.icon||'pension')+'<span><strong>'+esc(nameOf(k,r))+'</strong><small>'+esc(categories.find(c=>c.key===k)?.label||k.toUpperCase())+'</small></span></button>').join('')+(matches.length>40?'<p class="sub">Showing 40 of '+matches.length+'. Refine your search.</p>':'')||'<p class="sub">No matching records.</p>';
}
const sourceFields={
 stocks:['Stock / Company Name','Quantity','Avg Purchase Price','Current Price'],
 usStocks:['Stock / Company Name','Quantity','Avg Purchase Price ($)','Current Price ($)'],
 mutualFunds:['Fund Name','Scheme Type','Units Held','Avg NAV','Current NAV'],
 silver:['Item / Description','Quantity (Grams)','Avg Purchase Price/g','Current Price/g'],
 gold:['Item / Description','Quantity (Grams)','Avg Purchase Price/g','Current Price/g'],
 savings:['Bank / Institution','Account Type','Current Balance (₹)','Interest Rate (%)','Target / Goal (₹)','Notes'],
 fds:['Bank / Institution','Principal','Rate','Tenure','Start Date','Maturity Date'],
 rds:['Bank / Institution','Monthly Deposit','Rate','Months','Start Date'],
 bonds:['Bond Name / Issuer','ISIN','Units','Face Value','Purchase Price','Coupon','Maturity Year'],
 epf:['Financial Year','Previous Balance','Employee Contrib.','Employer Contrib.','VPF Contrib.','Interest Rate (%)','Interest Earned'],
 eps:['Financial Year','Monthly Pension Contrib.','Eligible Service (Yrs)','Pensionable Salary (Avg 60m)']
};
function parseSheet(raw){
 let next=copy(state),s=raw.settings;
 const reported=PnlIndicator.read(raw);
 if(reported)next.sheetDailyPnl=reported;
 else delete next.sheetDailyPnl;
 delete next.sheetPnl;
 PnlIndicator.setStale(!reported&&!!next.sheetDailyPnl);
 if(!s||typeof s!=='object')throw Error('Missing sheet settings');
 const num=v=>{if(v===''||v==null)return 0;let n=Number(String(v).replace(/[₹$,%\s,]/g,''));if(!Number.isFinite(n))throw Error('Invalid number in sheet');return n};
 const pct=v=>{let n=num(v);return n>0&&n<1?n*100:n};
 const settingsMap={'Current Age':'currentAge','Retirement Age':'retirementAge','Current Financial Year':'financialYear','Expected Inflation Rate p.a.':'inflationRate','USD to INR Exchange Rate':'usdInr','Other Assets (Cash / Property / Misc)':'otherAssets','Total Liabilities (Loans / Debt)':'liabilities','Contribution Step-Up % p.a.':'stepUpRate'};
 for(const [source,key] of Object.entries(settingsMap))if(source in s)next.settings[key]=['inflationRate','stepUpRate'].includes(key)?pct(s[source]):num(s[source]);
 const rates={stocks:'Stocks Expected Return p.a.',mutualFunds:'Mutual Funds Expected Return p.a.',gold:'Gold Expected Return p.a.',silver:'Silver Expected Return p.a.',fds:'Fixed Deposits (FD) Return p.a.',rds:'Recurring Deposits (RD) Return p.a.',epf:'EPF Interest Rate p.a.',bonds:'Bonds Expected Yield p.a.',savings:'Savings Expected Return p.a.'};
 for(const [k,label] of Object.entries(rates))if(label in s)next.settings.cagr[k]=pct(s[label]);
 if('Include 40-Year SIP Projection in Mutual Funds?' in s)next.settings.include40YrSip=String(s['Include 40-Year SIP Projection in Mutual Funds?']).toLowerCase()==='yes';
 for(const k of allKeys){
  if(!Array.isArray(raw[k]))throw Error('Missing sheet ledger '+k);
  next[k]=raw[k].map(row=>Object.fromEntries(schemas[k].map((f,i)=>{
   let label=sourceFields[k][i];if(!(label in row))throw Error('Unrecognized sheet column '+label);
   let val=row[label];return [f.key,f.type==='number'?(['rate','coupon'].includes(f.key)?pct(val):num(val)):String(val??'').slice(0,f.type==='date'?10:undefined)];
  })));
 }
 return validateState(next);
}
async function syncPreview(){
 let msg=$('syncMessage'),syncButton=document.querySelector('[data-action="sync"]');if(msg)msg.innerHTML='<span class="skeleton-line" aria-hidden="true"></span><span class="sr-only">Fetching sheet</span>';
 if(syncButton){syncButton.disabled=true;syncButton.classList.add('loading')}
 let controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),25000);
 try{
  let res=await fetch(SheetSync.sourceUrl?.()||SHEET_URL,{cache:'no-store',signal:controller.signal});if(!res.ok)throw Error('HTTP '+res.status);
  let incoming=parseSheet(await res.json());
  let count=allKeys.reduce((s,k)=>s+incoming[k].length,0);
  modal('Review sheet refresh','<div class="notice">The sheet contains '+count+' records. Applying replaces your local ledgers and sheet-managed settings. Your standalone SIP controls are retained.</div><p class="sub">'+allKeys.map(k=>esc(k)+' '+incoming[k].length).join(' · ')+'</p>',
   '<button class="secondary" data-action="close">Cancel</button><button class="primary" id="applySheet">Apply refresh</button>');
  $('applySheet').onclick=()=>{SheetSync.pause();remember();state=incoming;syncTime=new Date().toLocaleString();SheetSync.sourceApplied?.();closeModal();commit('Sheet refresh applied.')};
  if(msg)msg.textContent='Preview ready.';
 }catch(err){PnlIndicator.setStale(true);if(msg)msg.textContent='Refresh failed. Check the sheet deployment and connection.';notify('Sheet refresh failed. Local data was kept.')}
 finally{clearTimeout(timeout);if(syncButton){syncButton.disabled=false;syncButton.classList.remove('loading')}}
}
function setTheme(button){ThemeReveal.toggle(button)}
document.addEventListener('click',e=>{
 let el=e.target.closest('button,[data-ledger],[data-alloc]');
 if(!el){let row=e.target.closest('[data-holding-index]');if(row&&!e.target.closest('input,select,a,label'))openHolding(row,row.querySelector('[data-action="expand"]'),+row.dataset.holdingIndex);return}
 if(el.dataset.preset){let k=el.dataset.preset;appearance={...appearanceDefaults,mode:appearance.mode,preset:k,primary:appearancePresets[k][0],accent:appearancePresets[k][1]};applyAppearance();render();return}
 if(el.dataset.colorMode){appearance.mode=el.dataset.colorMode;applyAppearance();render();return}
 if(el.dataset.page){go(el.dataset.page);return}
 if(el.dataset.allocView){allocationView=el.dataset.allocView;render();document.querySelector('[data-alloc-view="'+allocationView+'"]')?.focus({preventScroll:true});return}
 if(el.dataset.barYear!==undefined){let i=el.dataset.barYear;document.querySelectorAll('[data-bar-year]').forEach(b=>{b.classList.toggle('chosen',b.dataset.barYear===i);b.setAttribute('aria-pressed',b.dataset.barYear===i)});let t=$('barDetail');if(t)t.textContent=el.dataset.detail;return}
 if(el.dataset.alloc){allocationFocus=el.dataset.alloc;render();document.querySelector('.gauge-option.chosen')?.focus({preventScroll:true});return}
 if(el.dataset.scenario){
  if(scenario!==el.dataset.scenario){scenario=el.dataset.scenario;
   document.querySelectorAll('[data-scenario]').forEach(b=>b.classList.toggle('active',b.dataset.scenario===scenario));
   TabIndicators.sync();refreshProjectionResults();
  }return;
 }
 if(el.dataset.ledger){
  
  if(el.dataset.pension){go('pension');return}
  let k=el.dataset.ledger;if(categories.some(c=>c.key===k)){ledger=k;query='';favoritesOnly=false;go('ledgers');

  }return;
 }
 let action=el.dataset.action,k=el.dataset.key||ledger,i=el.dataset.index===undefined?null:+el.dataset.index;
 switch(action){
 case 'close':closeModal();break;
 case 'replay':replayMotion();break;
 case 'motion-mode':applyMotionMode(el.dataset.mode);render();break;
 case 'ledgers':go('ledgers');break;
 case 'mask':masked=!masked;ContextIcons.mask(masked);render();break;
 case 'theme':setTheme(el);break;
 case 'glass-gradient-reset':resetGlassGradient();render();break;
 case 'appearance-reset':appearance={...appearanceDefaults};resetGlass();applyAppearance();render();notify('Appearance reset.');break;
 case 'preview-feedback':notify('Appearance preview is active.');break;
 case 'expand':openHolding(el.closest('tr'),el,i);break;
 case 'favorites':favoritesOnly=!favoritesOnly;selected.clear();render();break;
 case 'favorite':{remember();let id=favoriteId(ledger,state[ledger][i]);let list=state.favorites||[];state.favorites=list.includes(id)?list.filter(x=>x!==id):[...list,id];commit(state.favorites.includes(id)?'Added to favorites.':'Removed from favorites.');break}
 case 'clear-selection':selected.clear();document.querySelectorAll('[data-select]').forEach(b=>b.checked=false);
  document.querySelector('.selection-bar')?.remove();$('ledgerQuery')?.focus({preventScroll:true});break;
 case 'delete-selected':{
  let indices=[...selected].sort((a,b)=>b-a);
  modal('Delete selected records?','<p class="muted">Remove '+indices.length+' records from this ledger? You can undo this change.</p>','<button class="secondary" data-action="close">Cancel</button><button class="danger" id="confirmBatch">Delete selected</button>');
  $('confirmBatch').onclick=()=>{remember();indices.forEach(i=>state[ledger].splice(i,1));selected.clear();closeModal();commit('Selected records deleted.')};break
 }
 case 'add':editModal(ledger);break;
 case 'pension-add':editModal(k);break;
 case 'edit':editModal(k,i);break;
 case 'delete':deleteModal(k,i);break;
 case 'backup':backup();break;
 case 'csv':exportCSV();break;
 case 'import':$('importFile').click();break;
 case 'sync':syncPreview();break;
 case 'restore':confirmReplace('Restore saved snapshot','Replace your local workspace with the initial snapshot?',()=>{state=copy(SEED);syncTime=''});break;
 case 'search-result':
  SearchControl.close(false);if(dialog.open)closeModal();if(k==='epf'||k==='eps')go('pension');else{ledger=k;query='';favoritesOnly=false;go('ledgers')}editModal(k,i);break;
 }
});
$('backup').onclick=backup;
$('collapse').onclick=()=>{collapsed=!collapsed;$('app').classList.toggle('collapsed',collapsed);
 $('collapse').title=collapsed?'Expand sidebar':'Collapse sidebar';$('collapse').setAttribute('aria-expanded',String(!collapsed));
 $('collapse').querySelector('.side-label').textContent=collapsed?'Expand sidebar':'Collapse sidebar'};
$('menu').onclick=()=>document.body.classList.add('drawer-open');
$('scrim').onclick=()=>document.body.classList.remove('drawer-open');
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-alloc][role=button]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 if(e.key==='Escape')document.body.classList.remove('drawer-open');
});
TabIndicators.install();
render();
initPalette();
WealthButtons.install();
SearchControl.install();
SheetSync.install();

let touchStart=null;
document.addEventListener('touchstart',e=>{
 let row=e.target.closest('tbody tr'),wrap=row?.closest('.table-wrap');
 // Let wide tables scroll horizontally and leave interactive controls alone.
 if(page==='ledgers'&&row&&!e.target.closest('button,input,select,a,label')&&
    (!wrap||wrap.scrollWidth<=wrap.clientWidth+1)&&row.querySelector('[data-action="edit"]'))
  touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY,row,i:+row.querySelector('[data-action="edit"]').dataset.index};
 else touchStart=null;
},{passive:true});
document.addEventListener('touchend',e=>{if(!touchStart)return;let t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;
 if(page==='ledgers'&&touchStart.row.isConnected&&dx < -85 && Math.abs(dy)<45)editModal(ledger,touchStart.i);touchStart=null;
},{passive:true});
document.addEventListener('touchcancel',()=>touchStart=null,{passive:true});

let dragRange=null,lastRangeX=0;
document.addEventListener('pointerdown',e=>{if(e.target.matches('input[type=range]')){dragRange=e.target;lastRangeX=e.clientX}});
document.addEventListener('pointermove',e=>{if(!dragRange||!motionEnabled())return;let dx=e.clientX-lastRangeX;lastRangeX=e.clientX;dragRange.style.setProperty('--tilt',Math.max(-14,Math.min(14,dx*1.4))+'deg');dragRange.classList.add('dragging')},{passive:true});
function endRange(){if(dragRange){dragRange.classList.remove('dragging');dragRange.style.removeProperty('--tilt');dragRange=null}}
document.addEventListener('pointerup',endRange);document.addEventListener('pointercancel',endRange);
window.addEventListener('blur',endRange);
