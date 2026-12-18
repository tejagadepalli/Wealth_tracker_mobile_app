// Optional authenticated write-back. Nothing is sent until the bridge is configured and enabled.
const SheetSync=(()=>{
 const key='wealthdash_sheet_sync_v1';
 let configured=false,revision=null,auto=false,busy=false,skipNext=false,failed=false,queue=Promise.resolve(),message='';
 try{let saved=JSON.parse(localStorage.getItem(key)||'null');if(saved){revision=saved.revision||null;auto=!!saved.auto&&!!revision}}catch(e){}
 function savePrefs(){try{localStorage.setItem(key,JSON.stringify({revision,auto}))}catch(e){}}
 function refreshUI(){
  const box=document.getElementById('sheetBridge');if(!box)return;
  box.querySelector('[data-bridge-controls]').hidden=!configured;
  box.querySelector('[data-bridge-status]').textContent=message||(configured?'Bridge connected. Load or save the managed tabs.':'Write-back requires the configured authenticated Sheets bridge.');
  const toggle=box.querySelector('#sheetAuto');toggle.checked=auto;toggle.disabled=!configured||!revision||busy;
  box.querySelectorAll('[data-bridge-action]').forEach(b=>b.disabled=busy||!configured);
 }
 async function request(operation,body={}){
  let response=await fetch('/api/sheets/bridge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({operation,...body})});
  let data=await response.json();if(!response.ok)throw Error(data.error||'Sheets request failed.');return data;
 }
 function pause(){auto=false;savePrefs();refreshUI()}
 function accept(rev){revision=rev;failed=false;skipNext=true;savePrefs();refreshUI()}
 function enqueue(snapshot,manual=false){
  queue=queue.catch(()=>{}).then(async()=>{
   if(!configured||(!manual&&!auto))return;
   busy=true;message='Saving to Google Sheets…';refreshUI();
   try{let result=await request('write',{state:snapshot,revision});revision=result.revision;failed=false;savePrefs();message='Saved to Google Sheets.'}
   catch(e){failed=true;auto=false;savePrefs();message=e.message+' Your local workspace is preserved.';notify(message)}
   finally{busy=false;refreshUI()}
  });return queue;
 }
 function onChange(value){if(skipNext){skipNext=false;return}if(auto&&configured&&revision)enqueue(JSON.parse(JSON.stringify(value)))}
 async function load(){
  if(busy)return;busy=true;message='Reading Google Sheets…';refreshUI();
  try{
   await queue;let data=await request('read');
   if(!data.state){message='Managed tabs do not exist yet. Save to create them.';return}
   const incoming=validateState(data.state);
   modal('Review Google Sheets data','<p class="muted">Loading replaces this workspace with the managed sheet data. You can undo this change.</p>',
    '<button class="secondary" data-action="close">Cancel</button><button class="primary" id="acceptBridge">Load data</button>');
   document.getElementById('acceptBridge').onclick=()=>{remember();state=incoming;syncTime=new Date().toLocaleString();accept(data.revision);closeModal();commit('Google Sheets data loaded.')};
   message='Review the sheet data before loading.';
  }catch(e){message=e.message}finally{busy=false;refreshUI()}
 }
 async function save(){
  if(busy)return;busy=true;message='Checking Google Sheets…';refreshUI();
  try{
   await queue;const remote=await request('read');
   if(remote.revision!==revision){message='The sheet differs from this workspace. Load it before saving.';return}
   modal('Save to Google Sheets','<p class="muted">This writes the current workspace to the dedicated WealthDash tabs. Existing source tabs remain unchanged.</p>',
    '<button class="secondary" data-action="close">Cancel</button><button class="primary" id="confirmBridge">Save to Sheets</button>');
   document.getElementById('confirmBridge').onclick=()=>{closeModal();enqueue(JSON.parse(JSON.stringify(state)),true)};
   message='Ready to save.';
  }catch(e){message=e.message}finally{busy=false;refreshUI()}
 }
 function install(){
  document.addEventListener('click',e=>{let b=e.target.closest('[data-bridge-action]');if(b){if(b.dataset.bridgeAction==='load')load();else save()}});
  document.addEventListener('change',e=>{if(e.target.id==='sheetAuto'){
   if(e.target.checked&&revision&&configured){auto=true;failed=false;message='Automatic saving enabled.';savePrefs();refreshUI()}
   else pause();
  }});
  if(!window.WEALTH_AUTH){refreshUI();return}
  fetch('/api/sheets/status').then(r=>r.json()).then(data=>{configured=!!data.configured;refreshUI()}).catch(()=>refreshUI());
 }
 return {install,refreshUI,onChange,pause,flush:()=>queue.then(()=>{if(failed)throw Error('Google Sheets save failed.')})};
})();
