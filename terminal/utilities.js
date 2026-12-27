 
(function(root){
'use strict';
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const btn=(text,fn)=>{const x=el('button','',text);x.type='button';x.addEventListener('click',fn);return x};
const baseName=p=>p.split('/').pop()||'/';
const dirname=p=>p.slice(0,p.lastIndexOf('/'))||'/';
let context=null,analyser=null,source=null;
function audioGraph(audio){
  if(root.XemxAudio?.spectrum)return root.XemxAudio.spectrum();
  if(location.protocol==='file:')throw Error('Serve this site over HTTP or HTTPS to enable the audio spectrum.');
  const AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');
  if(!context){context=new AC();analyser=context.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.78;source=context.createMediaElementSource(audio);source.connect(analyser);analyser.connect(context.destination)}
  context.resume().catch(()=>{});return analyser;
}
function createUtilities(shell,mount,onClose){
 let cleanup=()=>{}, active=false, back=null, beforeClose=()=>true, keyHandler=()=>{};
 const controls=[document.getElementById('shell-screen'),document.getElementById('shell-form'),document.querySelector('.shell-keys')];
 const shortcuts=document.querySelector('.shell-shortcuts');
 const status=t=>{const line=mount.querySelector('.tui-status');if(line)line.textContent=t};
 function close(force=false){if(!active||(!force&&!beforeClose()))return;const returning=back;back=null;cleanup();if(returning){beforeClose=()=>true;open(returning.name,returning.path);return}active=false;mount.hidden=true;mount.replaceChildren();controls.forEach(x=>x.hidden=false);shortcuts.hidden=false;onClose()}
 function layout(name,path=''){
  mount.replaceChildren();const bar=el('div','tui-bar'),title=el('strong','',name+(path?' · '+path:''));bar.append(title,btn('Exit ×',()=>close()));
  const body=el('div','tui-body'),foot=el('div','tui-foot'),info=el('div','tui-status','');info.setAttribute('role','status');mount.append(bar,body,info,foot);return {bar,title,body,foot};
 }
 function editor(path,vim){
  const {body,foot,title}=layout(vim?'vim':'nano',path);const file=shell.read(path);
  const nameRow=el('div','tui-fields'),label=el('label','','File'),dest=el('input');dest.value=path;dest.setAttribute('aria-label','Virtual filename');label.append(dest);nameRow.append(label);body.append(nameRow);
  const area=el('textarea','tui-editor');area.value=file?.text||'';area.spellcheck=false;area.autocapitalize='off';area.setAttribute('aria-label','Text editor');body.append(area);
  let saved=area.value,savedPath=path,mode=vim?'NORMAL':'EDIT',pending='';
  function setMode(m){mode=m;area.readOnly=vim&&m!=='INSERT';status(vim?'-- '+mode+' --  '+(mode==='NORMAL'?'i insert · : command · / search':'Esc normal'):'Ctrl+O save · Ctrl+W find · Ctrl+X exit');area.focus()}
  function save(){const result=shell.write(dest.value,area.value);status(result.error?result.text:'Written to '+shell.resolve(dest.value));if(!result.error){saved=area.value;savedPath=shell.resolve(dest.value);dest.value=savedPath;title.textContent=(vim?'vim':'nano')+' · '+savedPath}return !result.error}
  function dirty(){return area.value!==saved||shell.resolve(dest.value)!==savedPath}
  beforeClose=()=>{if(dirty()&&!root.confirm('Exit without saving these virtual changes?'))return false;return true};
  function search(){const q=root.prompt('Find text');if(!q)return;let i=area.value.indexOf(q,area.selectionEnd);if(i<0)i=area.value.indexOf(q);if(i<0){status('Not found: '+q);return}area.focus();area.setSelectionRange(i,i+q.length);status('Found at character '+(i+1))}
  function replaceRange(start,end,text=''){area.value=area.value.slice(0,start)+text+area.value.slice(end);area.setSelectionRange(start+text.length,start+text.length)}
  function moveCursor(k){let at=area.selectionStart;const lineStart=area.value.lastIndexOf('\n',at-1)+1, end=area.value.indexOf('\n',at),lineEnd=end<0?area.value.length:end;let next=at;
   if(k==='h')next=Math.max(0,at-1);if(k==='l')next=Math.min(area.value.length,at+1);if(k==='0')next=lineStart;if(k==='$')next=lineEnd;
   if(k==='j'&&end>=0){const ne=area.value.indexOf('\n',end+1);next=Math.min(ne<0?area.value.length:ne,end+1+at-lineStart)}
   if(k==='k'&&lineStart>0){const ps=area.value.lastIndexOf('\n',lineStart-2)+1;next=Math.min(lineStart-1,ps+at-lineStart)}
   area.setSelectionRange(next,next);
  }
  function command(){const cmd=root.prompt('Vim command (:w, :q, :wq, :q!, :w filename)',':')?.replace(/^:/,'').trim();if(!cmd)return;if(cmd==='w')save();else if(cmd==='wq'){if(save())close(true)}else if(cmd==='q'){if(dirty())status('Unsaved changes. Use :wq or :q!.');else close(true)}else if(cmd==='q!')close(true);else if(cmd.startsWith('w ')){dest.value=cmd.slice(2);save()}else status('Unsupported command: '+cmd)}
  foot.append(btn(vim?':w Save':'^O Save',save),btn(vim?'/ Find':'^W Find',search));
  if(vim){foot.append(btn('i Insert',()=>setMode('INSERT')),btn('Esc Normal',()=>setMode('NORMAL')),btn(': Command',command),btn(':wq',()=>{if(save())close(true)}),btn('←',()=>{moveCursor('h');area.focus()}),btn('↓',()=>{moveCursor('j');area.focus()}),btn('↑',()=>{moveCursor('k');area.focus()}),btn('→',()=>{moveCursor('l');area.focus()}))}
  else foot.append(btn('^X Exit',()=>close()));
  area.addEventListener('keydown',e=>{
    if(!vim&&e.ctrlKey&&['o','w','x'].includes(e.key.toLowerCase())){e.preventDefault();({o:save,w:search,x:()=>close()})[e.key.toLowerCase()]();return}
    if(e.key==='Escape'&&vim){e.preventDefault();e.stopPropagation();setMode('NORMAL');return}
    if(vim&&mode==='NORMAL'&&!e.ctrlKey&&!e.metaKey){const k=e.key;if(k==='Tab')return;e.preventDefault();
     if(k==='i'||k==='a'){if(k==='a')area.setSelectionRange(Math.min(area.value.length,area.selectionStart+1),Math.min(area.value.length,area.selectionStart+1));setMode('INSERT')}
     else if(k===':')command();else if(k==='/')search();else if(['h','j','k','l','0','$'].includes(k))moveCursor(k);
     else if(k==='x')replaceRange(area.selectionStart,area.selectionStart+1);
     else if(k==='d'&&pending==='d'){let a=area.value.lastIndexOf('\n',area.selectionStart-1)+1,b=area.value.indexOf('\n',area.selectionStart);replaceRange(a,b<0?area.value.length:b+1);pending='';return}
     pending=k==='d'?'d':'';
    }else if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();replaceRange(area.selectionStart,area.selectionEnd,'    ')}
  });
  setMode(mode);
 }
 function manager(path,compact){
  const {body,foot,title}=layout(compact?'nnn':'ranger',path);let cwd=path,selected=0,showHidden=false,items=[];
  const pane=el('div','tui-files'+(compact?' compact':'')),parent=el('div','tui-column tui-parent'),list=el('div','tui-column'),preview=el('div','tui-column');pane.tabIndex=0;pane.setAttribute('aria-label','Virtual file manager');if(!compact)pane.append(parent);pane.append(list);if(!compact)pane.append(preview);body.append(pane);
  const current=()=>items[selected];
  function render(focus=false){items=shell.children(cwd,showHidden);selected=Math.max(0,Math.min(selected,items.length-1));title.textContent=(compact?'nnn':'ranger')+' · '+cwd;list.replaceChildren();parent.replaceChildren();preview.replaceChildren();
   if(!compact){for(const p of shell.children(dirname(cwd),showHidden)){const b=btn((shell.read(p)?.dir?'▸ ':'  ')+baseName(p),()=>{if(shell.read(p)?.dir){cwd=p;selected=0;render(true)}});b.className='tui-file'+(p===cwd?' selected':'');parent.append(b)}}
   if(!items.length)list.append(el('p','tui-mini','Empty directory'));
   for(const [i,p] of items.entries()){const node=shell.read(p),b=btn((node.dir?'▸ ':'· ')+baseName(p),()=>{if(selected===i)enter();else{selected=i;render(true)}});b.className='tui-file'+(selected===i?' selected':'');b.setAttribute('aria-pressed',String(selected===i));list.append(b)}
   const p=current(),n=p&&shell.read(p);if(n&&!compact)preview.append(el('pre','tui-preview',n.dir?shell.children(p,showHidden).map(baseName).join('\n')||'(empty)':n.text||'(empty file)'));
   if(focus){pane.focus();list.querySelector('.selected')?.scrollIntoView({block:'nearest'})}
  }
  function enter(){const p=current();if(!p)return;const n=shell.read(p);if(n.dir){cwd=p;selected=0;render(true)}else{if(!shell.isInstalled('nano')){status('nano is not installed. Run pacman -S nano in the shell.');return}open('nano',p);back={name:compact?'nnn':'ranger',path:cwd}}}
  function up(){if(cwd==='/')return;const old=cwd;cwd=dirname(cwd);selected=Math.max(0,shell.children(cwd,showHidden).indexOf(old));render(true)}
  const action=(type)=>{let p=current(),value,result;if(type==='mkdir'||type==='new'){value=root.prompt(type==='new'?'New filename':'New folder name');if(!value)return;let dest=shell.resolve(cwd+'/'+value);result=type==='new'?shell.read(dest)?{error:true,text:'Already exists.'}:shell.write(dest,''):shell.mkdir(dest)}
   else{if(!p)return;if(type==='delete'){if(!root.confirm('Remove '+baseName(p)+' from the virtual filesystem?'))return;result=shell.remove(p,true)}else{value=root.prompt(type==='rename'?'New name or path':'Copy to name or path',baseName(p));if(!value)return;result=shell.transfer(p,value.startsWith('/')?value:cwd+'/'+value,type==='rename')}}
   status(result.text);render(true)};
  foot.append(btn('↑ Parent',up),btn('↑ Select',()=>{selected--;render(true)}),btn('↓ Select',()=>{selected++;render(true)}),btn('Open',enter),btn('New file',()=>action('new')),btn('New folder',()=>action('mkdir')),btn('Rename',()=>action('rename')),btn('Copy',()=>action('copy')),btn('Delete',()=>action('delete')),btn('Hidden',()=>{showHidden=!showHidden;render(true)}));
  keyHandler=e=>{if(e.ctrlKey||e.metaKey||e.altKey||!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','j','k','h','l','Enter','q','n','m','r','c','d','.'].includes(e.key))return;if(e.target.tagName==='BUTTON'&&e.key==='Enter')return;e.preventDefault();switch(e.key){case 'ArrowUp':case 'k':selected--;render(true);break;case 'ArrowDown':case 'j':selected++;render(true);break;case 'ArrowLeft':case 'h':up();break;case 'ArrowRight':case 'l':case 'Enter':enter();break;case 'q':close();break;case 'n':action('new');break;case 'm':action('mkdir');break;case 'r':action('rename');break;case 'c':action('copy');break;case 'd':action('delete');break;case '.':showHidden=!showHidden;render(true);break}};
  render(true);status('↑↓ select · Enter open · ← parent · q exit');
 }
 function canvasApp(name){const {body,foot}=layout(name);const canvas=el('canvas','tui-canvas');canvas.setAttribute('aria-label',name+' visualization');body.append(canvas);return {body,foot,canvas,ctx:canvas.getContext('2d')}}
 function matrix(){const {canvas,ctx,foot}=canvasApp('cmatrix');let paused=false,drops=[],last=0,id=0;const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコ';
  function draw(t){id=requestAnimationFrame(draw);if(paused||t-last<65)return;last=t;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;drops=Array.from({length:Math.floor(w/14)},()=>Math.random()*-30)}
   if(!ctx)return;ctx.fillStyle='rgba(4,12,7,.13)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#79dc9a';ctx.font='14px monospace';drops.forEach((y,i)=>{ctx.fillText(chars[Math.floor(Math.random()*chars.length)],i*14,y*14);drops[i]=y*14>h&&Math.random()>.96?0:y+1})}
  const toggle=btn('Pause',()=>{paused=!paused;toggle.textContent=paused?'Resume':'Pause'});foot.append(toggle);id=requestAnimationFrame(draw);cleanup=()=>cancelAnimationFrame(id);keyHandler=e=>{if(e.key==='q')close()};status('Animated glyph rain · q to quit');
 }
 function cava(){const {canvas,ctx,foot}=canvasApp('cava');const engine=root.XemxAudio;const audio=engine?.audio||document.querySelector('audio');let id=0,fft=null,data=null;
  if(!audio){status('The site soundtrack player is unavailable.');return}
  function enable(){try{fft=audioGraph(audio);data=new Uint8Array(fft.frequencyBinCount);status('Live frequency spectrum · Sift OST')}catch(e){status(e.message)}}
  function toggle(){enable();document.getElementById('music-play')?.click()}
  const play=btn(audio.paused?'Play OST':'Pause OST',toggle);foot.append(btn('◀ Previous',()=>document.getElementById('music-prev')?.click()),play,btn('Next ▶',()=>document.getElementById('music-next')?.click()));
  if(!audio.paused)enable();else status('Press Play OST to start the real spectrum.');
  const onPlay=()=>{if(!audio.paused&&!fft)enable()};let unsubscribe;if(engine)unsubscribe=engine.subscribe(onPlay);else audio.addEventListener('play',onPlay);
  function draw(){id=requestAnimationFrame(draw);const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   play.textContent=audio.paused?'Play OST':'Pause OST';const title=document.getElementById('music-title')?.textContent||'Sift OST';if(ctx){const css=getComputedStyle(document.documentElement);ctx.fillStyle=css.getPropertyValue('--bg2').trim()||'#151515';ctx.fillRect(0,0,w,h);const accent=css.getPropertyValue('--accent').trim()||'#abe0ac';ctx.fillStyle=accent;ctx.font='13px monospace';ctx.fillText(title,12,22);
    if(fft&&!audio.paused){fft.getByteFrequencyData(data)}else data?.fill(0);
    const count=Math.max(12,Math.min(64,Math.floor(w/10))),bw=w/count;for(let i=0;i<count;i++){const a=Math.floor(Math.pow(i/count,2)*Math.min(500,data?.length||0)),b=Math.max(a+1,Math.floor(Math.pow((i+1)/count,2)*Math.min(500,data?.length||0)));let sum=0;for(let j=a;j<b;j++)sum+=data?.[j]||0;const v=sum/(b-a)/255,hb=Math.max(2,v*(h-42));ctx.fillRect(i*bw+2,h-8-hb,Math.max(1,bw-4),hb)}}
  }id=requestAnimationFrame(draw);cleanup=()=>{cancelAnimationFrame(id);if(unsubscribe)unsubscribe();else audio.removeEventListener('play',onPlay)};keyHandler=e=>{if(e.key==='q')close()};
 }
 function btop(){const {body,foot}=layout('btop');const note=el('p','tui-mini','Simulated CPU and RAM · no device metrics are read.');body.append(note);const meters=[];
  for(const label of ['CPU (simulated)','RAM (simulated)','Virtual filesystem entries','Virtual packages']){const row=el('div','tui-meter'),l=el('label','',label),value=el('span'),meter=el('progress');meter.max=100;l.append(value);row.append(l,meter);body.append(row);meters.push([value,meter])}
  const uptime=el('pre','tui-preview');body.append(uptime);let start=Date.now(),paused=false;const tick=()=>{if(paused)return;let t=(Date.now()-start)/1000;const values=[Math.round(18+12*Math.sin(t/2)+Math.random()*9),Math.round(36+4*Math.sin(t/4)),shell.count,shell.packageCount];values.forEach((v,i)=>{meters[i][0].textContent=v+(i<2?'%':'');meters[i][1].max=i<2?100:i===2?280:11;meters[i][1].value=v});uptime.textContent='guest@'+shell.host+'\nMonitor session: '+Math.floor(t)+'s\nShell: virtual JS · Network: offline shell'};
  const t=btn('Pause',()=>{paused=!paused;t.textContent=paused?'Resume':'Pause'});foot.append(t);tick();let timer=setInterval(tick,1000);cleanup=()=>clearInterval(timer);keyHandler=e=>{if(e.key==='q')close()};
 }
 function snake(){const {canvas,ctx,foot}=canvasApp('snake');canvas.classList.add('snake');canvas.width=canvas.height=320;const N=20,S=16;let body,dir,next,food,score,playing=false,over=false,best=0;
  try{best=Number(localStorage.getItem('xemx-snake-best'))||0}catch{}
  function place(){let empty=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!body.some(p=>p[0]===x&&p[1]===y))empty.push([x,y]);return empty[Math.floor(Math.random()*empty.length)]}
  function reset(){body=[[10,10],[9,10],[8,10]];dir=next=[1,0];score=0;food=place();over=false;playing=false;draw();status('Score: 0 · Best: '+best+' · Press Start')}
  function draw(){if(!ctx)return;const css=getComputedStyle(document.documentElement),ink=css.getPropertyValue('--accent').trim()||'#8cba73';ctx.fillStyle=css.getPropertyValue('--bg2').trim()||'#171d15';ctx.fillRect(0,0,320,320);ctx.strokeStyle=css.getPropertyValue('--line').trim()||'#283128';ctx.lineWidth=.5;for(let i=0;i<=N;i++){ctx.beginPath();ctx.moveTo(i*S,0);ctx.lineTo(i*S,320);ctx.moveTo(0,i*S);ctx.lineTo(320,i*S);ctx.stroke()}ctx.fillStyle=ink;body.forEach(([x,y])=>ctx.fillRect(x*S+1,y*S+1,S-2,S-2));if(food){ctx.fillStyle=css.getPropertyValue('--danger').trim()||'#e75d76';ctx.fillRect(food[0]*S+3,food[1]*S+3,S-6,S-6)}}
  function step(){if(!playing||over)return;dir=next;let p=[body[0][0]+dir[0],body[0][1]+dir[1]],eat=food&&p[0]===food[0]&&p[1]===food[1];if(p.some(v=>v<0||v>=N)||body.slice(0,eat?body.length:-1).some(q=>q[0]===p[0]&&q[1]===p[1])){over=true;playing=false;status('Game over · Score '+score+' · Best '+best);start.textContent='Restart';return}body.unshift(p);if(eat){score++;if(score>best){best=score;try{localStorage.setItem('xemx-snake-best',best)}catch{}}food=place();if(!food){over=true;playing=false;start.textContent='Restart'}}else body.pop();draw();status((over?'Board cleared · ':'')+'Score: '+score+' · Best: '+best)}
  const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  function turn(k){const v=dirs[k];if(v&&v[0]*dir[0]+v[1]*dir[1]!==-1)next=v}
  const start=btn('Start',()=>{if(over)reset();playing=!playing;start.textContent=playing?'Pause':'Resume'});foot.append(start,btn('Reset',()=>{reset();start.textContent='Start'}));for(const [k,l] of [['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['ArrowRight','→']])foot.append(btn(l,()=>turn(k)));
  keyHandler=e=>{if(dirs[e.key]){e.preventDefault();turn(e.key)}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();start.click()}else if(e.key==='q')close()};
  reset();let timer=setInterval(step,125);cleanup=()=>clearInterval(timer);
 }
 function open(name,path){if(active&&!beforeClose())return;back=null;cleanup();cleanup=()=>{};beforeClose=()=>true;keyHandler=()=>{};active=true;controls.forEach(x=>x.hidden=true);shortcuts.hidden=true;mount.hidden=false;
  if(name==='nano'||name==='vim')editor(path,name==='vim');else if(name==='ranger'||name==='nnn')manager(path,name==='nnn');else if(name==='cmatrix')matrix();else if(name==='cava')cava();else if(name==='btop')btop();else if(name==='snake')snake();
  if(!mount.contains(document.activeElement))mount.querySelector('button')?.focus();
 }
 mount.addEventListener('keydown',e=>{if(e.defaultPrevented)return;if(e.key==='Escape'){e.preventDefault();close()}else keyHandler(e)});
 root.addEventListener('pagehide',()=>cleanup());
 return {open,close,get active(){return active}};
}
root.createUtilities=createUtilities;
})(globalThis);
