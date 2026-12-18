// Decorative perspective mesh, generated once and reused across renders.
let landscapeMarkup='';
function wealthLandscape(){
 if(landscapeMarkup)return landscapeMarkup;
 const point=(u,v)=>{
  let hill=Math.exp(-((u-.59)**2*19+(v-.56)**2*12))*53;
  let ripple=(Math.sin(u*12+v*5)*7+Math.cos(u*7-v*9)*5)*(.35+v*.65);
  return [35+u*405+(v-.5)*48,139-v*91-hill+ripple];
 };
 let lines=[];
 for(let j=0;j<=22;j++){
  let pts=Array.from({length:65},(_,i)=>point(i/64,j/22));
  lines.push('<path d="'+pathLine(pts)+'" opacity="'+(.24+j/22*.53).toFixed(2)+'"/>');
 }
 for(let j=0;j<=23;j++){
  let pts=Array.from({length:35},(_,i)=>point(j/23,i/34));
  lines.push('<path d="'+pathLine(pts)+'" opacity=".23"/>');
 }
 return landscapeMarkup='<svg class="terrain" viewBox="0 0 480 180" role="img" aria-label="Decorative wealth landscape"><defs><linearGradient id="terrainInk" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#e4ff8b"/><stop offset="1" stop-color="#76943c"/></linearGradient></defs><g fill="none" stroke="url(#terrainInk)" stroke-width="1.1">'+lines.join('')+'</g></svg>';
}
function allocationGauge(groups,total){
 let active=groups.find(g=>g.label===allocationFocus)||groups[0];
 if(!active)return '<p class="sub">Add holdings to see allocation.</p>';
 let pct=total?active.cur/total*100:0,angle=Math.PI*(1-pct/100),x=100+73*Math.cos(angle),y=91-73*Math.sin(angle);
 return '<div class="gauge-layout"><div class="gauge" role="img" aria-label="'+esc(active.label)+' '+percent(pct)+' of portfolio"><svg viewBox="0 0 200 112" aria-hidden="true"><path d="M27 91 A73 73 0 0 1 173 91" fill="none" stroke="var(--line)" stroke-width="11" stroke-linecap="round"/><path class="gauge-fill" d="M27 91 A73 73 0 0 1 173 91" pathLength="100" stroke-dasharray="'+pct+' 100" fill="none" stroke="var(--accent)" stroke-width="11" stroke-linecap="round"/><path class="gauge-needle" style="--needle-angle:'+ (pct*1.8).toFixed(2)+'deg" d="M100 91 L27 91" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="91" r="6" fill="var(--accent)"/></svg><strong>'+percent(pct)+'</strong><span>'+esc(active.label)+'</span></div><div class="gauge-list">'+groups.map(g=>'<button data-alloc="'+esc(g.label)+'" class="gauge-option '+(g===active?'chosen':'')+'" aria-pressed="'+(g===active)+'"><i style="background:'+g.color+'"></i><span>'+esc(g.label)+'</span><strong>'+percent(total?g.cur/total*100:0)+'</strong></button>').join('')+'</div></div>';
}
function allocationVisual(groups,total){
 if(!groups.length)return allocationGauge(groups,total);
 let controls='<div class="chart-tools" data-motion-tabs="allocation" aria-label="Allocation visualization">'+[['gauge','Gauge'],['donut','Donut']].map(([k,l])=>'<button class="tab '+(allocationView===k?'active':'')+'" data-alloc-view="'+k+'" aria-pressed="'+(allocationView===k)+'">'+l+'</button>').join('')+'</div>';
 if(allocationView==='gauge')return controls+allocationGauge(groups,total);
 let active=groups.find(g=>g.label===allocationFocus)||groups[0],offset=0;
 let circles=groups.map(g=>{let pct=g.cur/Math.max(1,total)*100,start=offset;offset+=pct;
 return '<circle class="donut-segment '+(g===active?'chosen':'')+'" data-alloc="'+esc(g.label)+'" cx="90" cy="90" r="65" pathLength="100" fill="none" stroke="'+g.color+'" stroke-width="20" stroke-dasharray="'+pct+' '+(100-pct)+'" stroke-dashoffset="'+(-start)+'" style="--segment:'+pct+' 100;transform:rotate(-90deg);transform-origin:90px 90px" tabindex="0" role="button" aria-label="'+esc(g.label)+' '+percent(pct)+'"><title>'+esc(g.label)+' · '+brief(g.cur)+' · '+percent(pct)+'</title></circle>'}).join('');
 return controls+'<div class="gauge-layout"><div class="gauge"><svg class="donut-chart" viewBox="0 0 180 180" aria-label="Asset allocation">'+circles+'<text x="90" y="87" fill="var(--text)" text-anchor="middle" font-size="17" font-weight="700">'+percent(active.cur/Math.max(1,total)*100)+'</text><text x="90" y="104" fill="var(--muted)" text-anchor="middle" font-size="10">'+esc(active.label)+'</text></svg></div><div class="gauge-list">'+groups.map(g=>'<button data-alloc="'+esc(g.label)+'" class="gauge-option '+(g===active?'chosen':'')+'" aria-pressed="'+(g===active)+'"><i style="background:'+g.color+'"></i><span>'+esc(g.label)+'</span><strong>'+percent(g.cur/Math.max(1,total)*100)+'</strong></button>').join('')+'</div></div>';
}
function epfBars(){
 let rows=state.epf;if(!rows.length)return '';
 let values=rows.map(r=>valuation('epf',r)[1]),max=Math.max(1,...values);
 return '<section class="card" style="margin-bottom:17px"><div class="card-head"><div><h2>EPF balance by year</h2><p class="sub">Select a bar to inspect the closing balance.</p></div></div><div class="bar-viz">'+rows.map((r,i)=>'<button class="bar-item '+(i===rows.length-1?'chosen':'')+'" data-bar-year="'+i+'" data-detail="'+esc(r.fy+' · '+brief(values[i]))+'" aria-pressed="'+(i===rows.length-1)+'"><span>'+esc(r.fy)+'</span><span class="bar-track"><span class="bar-value" style="width:'+values[i]/max*100+'%;animation-delay:'+Math.min(i*35,250)+'ms"></span></span><strong>'+brief(values[i])+'</strong></button>').join('')+'</div><p class="chart-tip" id="barDetail" aria-live="polite">'+esc(rows.at(-1).fy)+' · '+brief(values.at(-1))+'</p></section>';
}
