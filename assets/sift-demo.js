(()=>{'use strict';
const $=id=>document.getElementById(id);
if(location.protocol==='file:')for(const a of document.querySelectorAll('a[data-local]'))a.href=a.dataset.local;
const samples=[...document.querySelectorAll('[data-sample]')];
const updateSamples=()=>samples.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sample===document.documentElement.dataset.theme)));
samples.forEach(b=>b.addEventListener('click',()=>{document.querySelector('#theme-grid [data-id="'+b.dataset.sample+'"]')?.click();updateSamples()}));
if(samples.length){new MutationObserver(updateSamples).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});updateSamples()}
const copy=$('copy-checksum'); if(copy)copy.onclick=async()=>{
 const value=$('checksum').textContent.trim(),status=$('copy-status');
 try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);else{const input=document.createElement('textarea');input.value=value;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();if(!ok)throw Error('copy unavailable')}status.textContent='Copied.'}
 catch{const range=document.createRange();range.selectNodeContents($('checksum'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Selected. Copy manually.'}
};
const root=document.querySelector('[data-demo]');if(!root)return;
const frame=root.querySelector('.demo-phone'),image=$('demo-image'),stage=$('demo-stage'),feedback=$('demo-feedback');
const names=['Mountain cabin','Tea by the window','Palm trees at sunset','Rain on fern leaves','Neon city street','Cat at the window'];
const photos=names.map((name,i)=>({name,src:'../assets/sift/gallery-'+(i+1)+'.webp'}));
let history=[],busy=false,drag=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const countDiscard=()=>history.filter(x=>x==='discard').length;
function render(note){const n=history.length,done=n>=photos.length,q=countDiscard();
 $('demo-count').textContent=n+' / '+photos.length;$('demo-queued').textContent=q;$('demo-progress').style.width=(100*n/photos.length)+'%';
 $('demo-keep').disabled=busy||done;$('demo-discard').disabled=busy||done;$('demo-undo').disabled=busy||!n;
 $('demo-finished').hidden=!done;image.hidden=done;$('demo-info').hidden=done;
 if(!done){image.src=photos[n].src;image.alt=photos[n].name;$('demo-info').textContent=photos[n].name;}
 else $('demo-summary').textContent=(n-q)+' kept · '+q+' queued. No files were changed.';
 if(note)$('demo-status').textContent=note;
}
function resetTransform(){image.style.transform='';image.style.opacity='';image.style.transition='';feedback.removeAttribute('data-choice');feedback.textContent=''}
function decide(choice){if(busy||history.length===photos.length)return;busy=true;render();feedback.dataset.choice=choice;feedback.textContent=choice==='keep'?'✓ Keep':'× Discard';
 image.style.transition='';image.style.transform='translateX('+(choice==='keep'?110:-110)+'%) rotate('+(choice==='keep'?12:-12)+'deg)';image.style.opacity='.15';
 setTimeout(()=>{history.push(choice);busy=false;resetTransform();render(choice==='keep'?'Sample kept.':'Sample queued for discard.');},reduced?0:170)
}
$('demo-keep').onclick=()=>decide('keep');$('demo-discard').onclick=()=>decide('discard');
$('demo-undo').onclick=()=>{if(busy||!history.length)return;history.pop();resetTransform();render('Last decision undone.')};
$('demo-reset').onclick=()=>{if(busy)return;history=[];resetTransform();render('Try it with six sample photos. No gallery access.')};
stage.addEventListener('pointerdown',e=>{if(busy||history.length===photos.length||e.button!==0||e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId);image.style.transition='none'});
stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.abs(x)<Math.abs(y))return;image.style.transform='translateX('+x+'px) rotate('+x/18+'deg)';if(Math.abs(x)>32){feedback.dataset.choice=x>0?'keep':'discard';feedback.textContent=x>0?'✓ Keep':'× Discard'}else feedback.removeAttribute('data-choice')});
stage.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;drag=null;if(Math.abs(x)>=54&&Math.abs(x)>Math.abs(y))decide(x>0?'keep':'discard');else resetTransform()});
stage.addEventListener('pointercancel',()=>{drag=null;resetTransform()});render();
if(root.hasAttribute('data-legacy')&&Array.isArray(window.siftLegacyPalettes)){
 const buttons=[...document.querySelectorAll('[data-legacy-index]')],preview=$('legacy-palette-preview');
 const hex=s=>'#'+s;
 function select(i){const [bg,panel,ink,muted,accent,line,danger]=window.siftLegacyPalettes[i].map(hex);
 const vars={media:bg,bg,bg2:panel,panel,ink,muted,accent,line,danger,onaccent:bg,keep:accent,keepink:bg,discard:panel,discardink:danger};
 Object.entries(vars).forEach(([k,v])=>frame.style.setProperty('--'+k,v));
 Object.entries({bg,panel,ink,muted,accent,line,danger,onaccent:bg}).forEach(([k,v])=>preview.style.setProperty('--lp-'+k,v));
 $('legacy-palette-name').textContent=window.siftLegacyNames[i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(0);
}
})();
