// Browser-only Google OAuth and Sheets API integration for static hosting.
const SheetSync=(()=>{
 const prefs='wealthdash_pages_sheets_v1',prefix='WealthDash_',marker='WealthDash bridge v1';
 const textFields=new Set(['name','type','item','bank','startDate','maturityDate','issuer','isin','notes','fy']);
 let sheetId='',revision=null,auto=false,token='',expires=0,client=null,busy=false,skip=false,queue=Promise.resolve(),message='';
 try{let p=JSON.parse(localStorage.getItem(prefs)||'{}');sheetId=p.sheetId||'';revision=p.revision||null;auto=!!p.auto&&!!revision}catch(e){}
 function savePrefs(){try{localStorage.setItem(prefs,JSON.stringify({sheetId,revision,auto}))}catch(e){}}
 function connected(){return !!token&&Date.now()<expires}
 function refreshUI(){
  const box=document.getElementById('sheetBridge');if(!box)return;
  if(!box.querySelector('#pagesConnect')){
   box.insertAdjacentHTML('afterbegin','<div class="inline-actions" style="margin-bottom:12px"><button class="secondary" id="pagesConnect">Connect Google</button><button class="secondary" id="pagesSheetId">Set spreadsheet ID</button></div>');
  }
  box.querySelector('#pagesConnect').textContent=connected()?'Google connected':'Connect Google';
  box.querySelector('#pagesConnect').disabled=!GOOGLE_CLIENT_ID||connected();
  box.querySelector('[data-bridge-controls]').hidden=!(GOOGLE_CLIENT_ID&&connected()&&sheetId);
  box.querySelector('[data-bridge-status]').textContent=message||(!GOOGLE_CLIENT_ID?'Google OAuth is not configured for this site.':connected()?(sheetId?'Connected to Google Sheets.':'Set the spreadsheet ID to continue.'):'Connect your Google account to access Sheets.');
  const toggle=box.querySelector('#sheetAuto');toggle.checked=auto;toggle.disabled=!connected()||!revision||busy;
  box.querySelectorAll('[data-bridge-action]').forEach(b=>b.disabled=busy||!connected());
 }
 function pause(){auto=false;savePrefs();refreshUI()}
 function accept(rev){revision=rev;skip=true;remember()}
 function canonical(v){return Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v}
 async function hash(v){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(canonical(v))));return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')}
 async function api(path,options={}){
  if(!connected())throw Error('Google authorization expired. Connect again.');
  let r=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(sheetId)+path,{...options,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...(options.headers||{})}});
  if(r.status===401){token='';refreshUI();throw Error('Google authorization expired. Connect again.')}
  if(!r.ok)throw Error('Google Sheets request failed ('+r.status+'). Check access and API configuration.');
  return r.json();
 }
 const columns=()=>Object.fromEntries(Object.entries(schemas).map(([k,fields])=>[k,fields.map(f=>f.key)]));
 async function read(){
  let cols=columns(),names=['meta','settings',...Object.keys(cols)].map(k=>prefix+k);
  let info=await api('?fields=sheets(properties(sheetId,title,gridProperties))');
  let sheets=info.sheets.map(s=>s.properties),present=names.filter(n=>sheets.some(s=>s.title===n));
  if(!present.length)return {state:null,revision:null,sheets};
  if(present.length!==names.length)throw Error('Managed tabs are incomplete or names conflict.');
  let params=new URLSearchParams({valueRenderOption:'UNFORMATTED_VALUE'});
  names.forEach(n=>params.append('ranges',"'"+n+"'"));
  let result=await api('/values:batchGet?'+params.toString());
  params.set('valueRenderOption','FORMULA');
  let formulas=await api('/values:batchGet?'+params.toString());
  if(formulas.valueRanges.some(r=>(r.values||[]).some(row=>row.some(v=>typeof v==='string'&&v.startsWith('=')))))throw Error('Formulas in managed tabs are unsupported.');
  let rows=Object.fromEntries(names.map((n,i)=>[n.slice(prefix.length),result.valueRanges[i].values||[]]));
  if(rows.meta[0]?.[0]!==marker||JSON.stringify(rows.settings[0])!==JSON.stringify(['key','json']))throw Error('Unrecognized managed tabs.');
  let state={};for(let [k,v] of rows.settings.slice(1)){if(k)state[k]=JSON.parse(v)}
  for(let [k,fields] of Object.entries(cols)){
   if(JSON.stringify(rows[k][0])!==JSON.stringify(fields))throw Error('Invalid headers in '+k);
   state[k]=rows[k].slice(1).filter(r=>r.some(v=>v!==''&&v!=null)).map(r=>Object.fromEntries(fields.map((f,i)=>[f,textFields.has(f)?String(r[i]??''):Number(r[i]??0)])));
  }
  validateState(state);return {state,revision:await hash(state),sheets};
 }
 async function write(value){
  validateState(value);
  let current=await read();if(current.revision!==revision)throw Error('The sheet changed. Load it before saving again.');
  let cols=columns(),tables={meta:[[marker]],settings:[['key','json'],...Object.keys(value).filter(k=>!Object.hasOwn(cols,k)).sort().map(k=>[k,JSON.stringify(value[k])])]};
  for(let [k,fields] of Object.entries(cols))tables[k]=[fields,...value[k].map(r=>fields.map(f=>r[f]))];
  let requests=[],ids=new Set(current.sheets.map(s=>s.sheetId));
  for(let [k,rows] of Object.entries(tables)){
   let title=prefix+k,s=current.sheets.find(s=>s.title===title),id=s?.sheetId;
   let rowCount=Math.max(1000,rows.length),columnCount=Math.max(26,rows[0].length);
   if(!s){do{id=Math.floor(Math.random()*2000000000)+1}while(ids.has(id));ids.add(id);
    requests.push({addSheet:{properties:{sheetId:id,title,gridProperties:{rowCount,columnCount,frozenRowCount:1}}}});
   }else{
    rowCount=Math.max(s.gridProperties.rowCount,rows.length);columnCount=Math.max(s.gridProperties.columnCount,rows[0].length);
    if(rowCount!==s.gridProperties.rowCount||columnCount!==s.gridProperties.columnCount)
     requests.push({updateSheetProperties:{properties:{sheetId:id,gridProperties:{rowCount,columnCount}},fields:'gridProperties.rowCount,gridProperties.columnCount'}});
   }
   let data=rows.map(row=>({values:row.map(v=>({userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:String(v??'')}}))}));
   requests.push({updateCells:{range:{sheetId:id,startRowIndex:0,endRowIndex:rowCount,startColumnIndex:0,endColumnIndex:columnCount},rows:data,fields:'userEnteredValue'}});
  }
  await api(':batchUpdate',{method:'POST',body:JSON.stringify({requests})});
  revision=await hash(value);savePrefs();
 }
 function enqueue(value,manual=false){
  queue=queue.catch(()=>{}).then(async()=>{
   if(!manual&&!auto)return;
   busy=true;message='Saving to Google Sheets…';refreshUI();
   try{await write(value);message='Saved to Google Sheets.'}
   catch(e){auto=false;savePrefs();message=e.message+' Local data was kept.';notify(message)}
   finally{busy=false;refreshUI()}
  });return queue;
 }
 function onChange(v){if(skip){skip=false;return}if(auto&&!connected()){auto=false;savePrefs();message='Google authorization expired. Connect again to resume saving.';notify(message);refreshUI();return}if(auto&&revision)enqueue(JSON.parse(JSON.stringify(v)))}
 async function load(){
  if(busy)return;busy=true;refreshUI();
  try{await queue;let data=await read();if(!data.state){message='No managed tabs yet. Save to create them.';return}
   modal('Review Google Sheets data','<p class="muted">Loading replaces this local workspace. You can undo this change.</p>','<button class="secondary" data-action="close">Cancel</button><button class="primary" id="acceptBridge">Load data</button>');
   document.getElementById('acceptBridge').onclick=()=>{skip=true;revision=data.revision;savePrefs();applyLoaded(data.state)};
   message='Review the sheet data before loading.';
  }catch(e){message=e.message}finally{busy=false;refreshUI()}
 }
  // The local preference helper is distinct from the workspace undo snapshot.
 function applyLoaded(incoming){rememberWorkspace();state=incoming;syncTime=new Date().toLocaleString();closeModal();commit('Google Sheets data loaded.')}
 function rememberWorkspace(){remember()}
 async function save(){
  if(busy)return;busy=true;refreshUI();
  try{await queue;let data=await read();if(data.revision!==revision){message='The sheet differs from this workspace. Load it before saving.';return}
   modal('Save to Google Sheets','<p class="muted">This writes your workspace to dedicated WealthDash tabs.</p>','<button class="secondary" data-action="close">Cancel</button><button class="primary" id="confirmBridge">Save to Sheets</button>');
   document.getElementById('confirmBridge').onclick=()=>{closeModal();enqueue(JSON.parse(JSON.stringify(state)),true)};
  }catch(e){message=e.message}finally{busy=false;refreshUI()}
 }
 function connect(){
  if(!GOOGLE_CLIENT_ID||!window.google?.accounts?.oauth2){message='Google sign-in library is unavailable. Try again shortly.';refreshUI();return}
  if(!client)client=google.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID,scope:'https://www.googleapis.com/auth/spreadsheets',
   callback:r=>{if(r.error){message='Google authorization was declined.';refreshUI();return}
    if(!google.accounts.oauth2.hasGrantedAllScopes(r,'https://www.googleapis.com/auth/spreadsheets')){message='Sheets permission was not granted.';refreshUI();return}
   token=r.access_token;expires=Date.now()+Number(r.expires_in)*1000-30000;message='';refreshUI()},
   error_callback:()=>{message='Google sign-in was closed or blocked.';refreshUI()}});
  client.requestAccessToken({prompt:''});
 }
 function setId(){
  modal('Spreadsheet ID','<label class="form-field">Google spreadsheet ID<input id="pagesIdInput" value="'+esc(sheetId)+'" autocomplete="off"></label><p class="sub">Copy the ID between /d/ and /edit in the spreadsheet URL.</p>','<button class="secondary" data-action="close">Cancel</button><button class="primary" id="savePagesId">Save ID</button>');
  document.getElementById('savePagesId').onclick=()=>{let id=document.getElementById('pagesIdInput').value.trim();
   if(!/^[A-Za-z0-9_-]{20,}$/.test(id)){notify('Enter a valid spreadsheet ID.');return}
   if(id!==sheetId){sheetId=id;revision=null;auto=false}message='';savePrefs();closeModal();refreshUI()};
 }
 function install(){
  document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;
   if(b.id==='pagesConnect')connect();else if(b.id==='pagesSheetId')setId();
   else if(b.dataset.bridgeAction==='load')load();else if(b.dataset.bridgeAction==='save')save()});
  document.addEventListener('change',e=>{if(e.target.id==='sheetAuto'){auto=e.target.checked&&!!revision&&connected();savePrefs();refreshUI()}});
  refreshUI();
 }
 return {install,refreshUI,onChange,pause,flush:()=>queue};
})();
