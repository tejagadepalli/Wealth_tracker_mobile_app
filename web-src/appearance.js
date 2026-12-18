// Appearance preferences are stored independently of financial records.
const appearancePresets={
 Blue:['#528bfa','#67b8f7'],Purple:['#a477ef','#d39cf4'],Green:['#62bb75','#a5db72'],
 Orange:['#f29a4b','#f3c46c'],Red:['#e76c72','#f49b82'],Teal:['#38b6a5','#70d6c3'],
 Lime:['#c9ef6b','#e3bb72'],Cyan:['#39c9e8','#83e4f0'],Pink:['#e57baa','#f1a4cb'],Monochrome:['#a4acb8','#d1d5db'],Olive:['#c9ef6b','#e3bb72']
};
const appearanceDefaults={preset:'Olive',mode:'dark',primary:'#c9ef6b',accent:'#e3bb72',background:'',sidebar:''};
const appearanceKey='wealthdash_appearance_v1';
let appearance={...appearanceDefaults};
const validHex=v=>/^#[0-9a-f]{6}$/i.test(v||'');
try{
 let saved=JSON.parse(localStorage.getItem(appearanceKey)||'null');
 if(saved){for(const k of ['primary','accent','background','sidebar'])if(validHex(saved[k]))appearance[k]=saved[k];
  if(['dark','light','system'].includes(saved.mode))appearance.mode=saved.mode;
  if(appearancePresets[saved.preset]||saved.preset==='Custom')appearance.preset=saved.preset;
 }else{let old=localStorage.getItem('wealthdash_theme');if(['dark','light'].includes(old))appearance.mode=old}
}catch(e){}
const colorScheme=matchMedia('(prefers-color-scheme: light)');
function rgbParts(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function mixColor(a,b,t){return '#'+rgbParts(a).map((v,i)=>Math.round(v*(1-t)+rgbParts(b)[i]*t).toString(16).padStart(2,'0')).join('')}
function luminance(hex){return rgbParts(hex).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
function readableOn(hex){return luminance(hex)>.179?'#17191d':'#ffffff'}
function contrastRatio(a,b){let x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function appearanceChartColors(){
 let p=appearance.primary,a=appearance.accent;
 if(appearance.preset==='Olive')return ['#c9ef6b','#e6bb70','#d8a93b','#a4af98','#82b9a0','#b49bce','#a5cf83','#9eaecb','#849687'];
 return [p,a,mixColor(a,'#ffffff',.25),mixColor(p,'#ffffff',.35),mixColor(p,'#248b87',.55),mixColor(a,'#a56ee6',.55),mixColor(p,'#66a75d',.55),mixColor(a,'#5278b5',.55),mixColor(p,'#8e949e',.65)];
}
function applyAppearance(save=true){
 let root=document.documentElement,mode=appearance.mode==='system'?(colorScheme.matches?'light':'dark'):appearance.mode;
 root.dataset.theme=mode;
 let light=mode==='light',p=appearance.primary,a=appearance.accent;
 let bg=appearance.background||(appearance.preset==='Olive'?(light?'#f3f4e9':'#141610'):mixColor(light?'#ffffff':'#101218',p,light?.045:.045));
 // Keep a saved custom hue while honoring the selected light or dark mode.
 if(appearance.background){
  for(let i=0;i<16&&(luminance(bg)>.42)!==light;i++)bg=mixColor(bg,light?'#ffffff':'#101218',.18);
 }
 root.dataset.theme=light?'light':'dark';
 let side=appearance.sidebar||(appearance.preset==='Olive'?(light?'#fffef4':'#1b1e15'):mixColor(bg,p,.065));
 let sideText=readableOn(side),text=light?'#202530':'#f2f3f6';
 if(contrastRatio(bg,text)<4.5)text=readableOn(bg);
 let surface=mixColor(bg,light?'#ffffff':'#ffffff',light?.72:.055);
 let surface2=mixColor(bg,light?p:'#ffffff',light?.12:.10);
 let link=p;
 for(let i=0;i<12&&contrastRatio(link,surface)<4.5;i++)link=mixColor(link,light?'#101318':'#ffffff',.13);
 let vars={'--bg':bg,'--side':side,'--surface':surface,'--surface2':surface2,'--line':mixColor(bg,text,.17),'--text':text,'--muted':mixColor(bg,text,.72),'--faint':mixColor(bg,text,.60),'--blue':link,'--accent':p,'--theme-accent':a,'--on-accent':readableOn(p),'--side-text':sideText,'--input':mixColor(bg,surface,.45),'--glass':surface,'--good':light?'#286738':'#9cdbad','--bad':light?'#a13236':'#ff9999'};
 for(const [k,v] of Object.entries(vars))root.style.setProperty(k,v);
 appearanceChartColors().forEach((color,i)=>root.style.setProperty('--chart-'+i,color));
 root.style.colorScheme=light?'light':'dark';
 if(save)try{localStorage.setItem(appearanceKey,JSON.stringify(appearance))}catch(e){}
}
function appearanceQuickToggle(){appearance.mode=document.documentElement.dataset.theme==='dark'?'light':'dark';applyAppearance()}
colorScheme.addEventListener?.('change',()=>{if(appearance.mode==='system'){
 applyAppearance(false);if(typeof ThemeReveal!=='undefined')ThemeReveal.sync();
}});
applyAppearance(false);
