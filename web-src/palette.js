// Floating palette stages a selection until Apply is pressed.
const quickPalettes={
 Blue:['#528bfa','#67b8f7'],Purple:['#a477ef','#d39cf4'],Green:['#62bb75','#a5db72'],
 Lime:['#c9ef6b','#e3bb72'],Orange:['#f29a4b','#f3c46c'],Red:['#e76c72','#f49b82'],
 Pink:['#e57baa','#f1a4cb'],Teal:['#38b6a5','#70d6c3'],Cyan:['#39c9e8','#83e4f0'],
 Monochrome:['#a4acb8','#d1d5db']
};
let paletteChoice=null,palettePresence=null,paletteOpen=false,paletteIconMotion=null,swatchMotion=null,selectionMotion=null;
const paletteClamp=n=>Math.max(0,Math.min(1,n));
function paintPaletteIcon(p){
 p=paletteClamp(p);
 const from=[17,18,15,20,11,21,8,19,3,17,2,12,4,8,6,3,12,2,17,5,21,7,22,11,19,13,17,14,15,12,17,18];
 const to=[5,5];
 for(let i=0;i<5;i++)for(let j=1;j<=3;j++){let t=(i+j/3)/5;to.push(5+14*t,5+14*t)}
 const a=from.map((n,i)=>n+(to[i]-n)*p),glyph=document.querySelector('.palette-glyph');if(!glyph)return;
 glyph.querySelector('.palette-outline').setAttribute('d','M'+a.slice(0,2).join(' ')+' C'+[2,8,14,20,26].map(i=>a.slice(i,i+6).join(' ')).join(' '));
 glyph.querySelector('.palette-cross').style.strokeDashoffset=String(1-p);
 let dots=glyph.querySelector('.palette-dots');dots.style.opacity=String(1-p);dots.setAttribute('transform','translate(12 12) scale('+(1-p)+') translate(-12 -12)');
}
function paintSwatches(p){
 document.querySelectorAll('.palette-swatch,.palette-custom').forEach((el,i)=>{
  let v=paletteClamp((p-i*.035)*1.45);el.style.opacity=String(v);el.style.translate='0 '+((1-v)*7)+'px';
 });
 const indicator=document.querySelector('.palette-selection');if(indicator)indicator.style.opacity=String(paletteClamp(p));
}
function movePaletteSelection(immediate=false){
 const selected=document.querySelector('.palette-swatches .selected'),indicator=document.querySelector('.palette-selection');
 if(!selected||!indicator||!selected.offsetWidth)return;
 const target=[selected.offsetLeft-4,selected.offsetTop-4];
 if(!selectionMotion)selectionMotion=WealthMotion.spring(target,{physics:WealthMotion.config.gentle,update:([x,y])=>{
  indicator.style.transform='translate3d('+x+'px,'+y+'px,0)';
 }});
 if(immediate)selectionMotion.jump(target);else selectionMotion.retarget(target);
}
function currentPalette(){
 return appearance.preset==='Olive'?'Lime':quickPalettes[appearance.preset]?appearance.preset:'Custom';
}
function paletteMarkup(){
 return Object.entries(quickPalettes).map(([name,[color]])=>'<button type="button" class="palette-swatch" data-swatch="'+name+'" aria-label="'+name+'" title="'+name+'" aria-pressed="false" style="--swatch:'+color+'"><span aria-hidden="true">✓</span></button>').join('')+
 '<label class="palette-custom" title="Custom color"><span aria-hidden="true">+</span><input type="color" id="paletteColor" aria-label="Custom color"></label>';
}
function syncPaletteSelection(){
 document.querySelectorAll('[data-swatch]').forEach(b=>{
  let selected=b.dataset.swatch===paletteChoice.name;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));
 });
 let custom=document.querySelector('.palette-custom');
 custom.classList.toggle('selected',paletteChoice.name==='Custom');
 custom.style.setProperty('--custom-color',paletteChoice.color);
 custom.querySelector('span').textContent=paletteChoice.name==='Custom'?'✓':'+';
 document.getElementById('paletteColor').value=paletteChoice.color;
 movePaletteSelection();
}
function openPalette(){
 let popup=document.getElementById('palettePopup'),trigger=document.getElementById('paletteTrigger');

 paletteChoice={name:currentPalette(),color:appearance.primary};syncPaletteSelection();
 paletteOpen=true;palettePresence.show();
 movePaletteSelection(true);paletteIconMotion.retarget(1);swatchMotion.retarget(1);
 void popup.offsetWidth;popup.classList.add('open');trigger.setAttribute('aria-expanded','true');
 (popup.querySelector('.selected')?.matches('button')?popup.querySelector('.selected'):document.getElementById('paletteColor')).focus();
}
function closePalette(restore=true){
 let popup=document.getElementById('palettePopup'),trigger=document.getElementById('paletteTrigger');
 paletteOpen=false;popup.classList.remove('open');popup.inert=true;trigger.setAttribute('aria-expanded','false');
 paletteIconMotion.retarget(0);swatchMotion.retarget(0);
palettePresence.hide();
 if(restore)trigger.focus({preventScroll:true});
}
function initPalette(){
 let trigger=document.getElementById('paletteTrigger'),popup=document.getElementById('palettePopup');
 palettePresence=WealthMotion.presence(popup);popup.classList.add('motion-managed');
 document.getElementById('paletteSwatches').innerHTML=paletteMarkup()+'<span class="palette-selection" aria-hidden="true"></span>';
 paletteIconMotion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:paintPaletteIcon});paintPaletteIcon(0);
 swatchMotion=WealthMotion.spring(0,{physics:WealthMotion.config.gentle,update:paintSwatches});paintSwatches(0);
 trigger.onclick=()=>paletteOpen?closePalette():openPalette();
 popup.addEventListener('click',e=>{
  let sw=e.target.closest('[data-swatch]');if(sw){paletteChoice={name:sw.dataset.swatch,color:quickPalettes[sw.dataset.swatch][0]};syncPaletteSelection()}
 });
 document.getElementById('paletteColor').oninput=e=>{paletteChoice={name:'Custom',color:e.target.value};syncPaletteSelection()};
 document.getElementById('paletteCancel').onclick=()=>closePalette();
 document.getElementById('paletteApply').onclick=()=>{
  if(!paletteChoice)return;
  let {name,color}=paletteChoice,pair=quickPalettes[name]||[color,mixColor(color,'#ffffff',.28)];
  const next={...appearanceDefaults,mode:appearance.mode,preset:name,primary:pair[0],accent:pair[1]};
  closePalette();ThemeReveal.accent(next,trigger);
 };
 document.addEventListener('pointerdown',e=>{if(paletteOpen&&!popup.contains(e.target)&&!trigger.contains(e.target))closePalette(false)});
 document.addEventListener('keydown',e=>{if(paletteOpen&&e.key==='Escape'){e.preventDefault();closePalette()}});
 window.addEventListener('resize',()=>{if(paletteOpen)movePaletteSelection(true)},{passive:true});
 document.getElementById('modal').addEventListener('close',()=>{});
}
