 
(()=>{'use strict';
const trigger=document.getElementById('music-trigger'),theme=document.getElementById('theme'),engine=window.XemxAudio;
if(!trigger||!theme||!engine)return;
const trailers=[...document.querySelectorAll('video[data-trailer]')];
const panel=document.createElement('section');panel.className='music-pop';panel.id='music-panel';panel.hidden=true;panel.setAttribute('aria-label','Music player');
panel.innerHTML='<div class="music-head"><strong>Sift OST · Vol. 1</strong><button type="button" id="music-close" aria-label="Close music player">×</button></div><p class="music-title" id="music-title"></p><p class="music-credit">Soundtrack by Myra · directed by xemx.</p><label><span class="sr-only">Track</span><select id="music-track" aria-label="Soundtrack"></select></label><input type="range" id="music-seek" min="0" max="1" step="0.1" value="0" disabled aria-label="Playback position"><div class="music-times"><span id="music-time">0:00</span><span id="music-duration">–:–</span></div><div class="music-buttons"><button type="button" id="music-prev" aria-label="Previous track">◀</button><button type="button" id="music-play" aria-label="Play">Play</button><button type="button" id="music-next" aria-label="Next track">▶</button></div><label class="music-volume">Volume <input type="range" id="music-volume" min="0" max="1" step="0.01" aria-label="Volume"></label><p class="music-status" id="music-status" role="status">Press play to listen.</p>';
document.body.append(panel);
const $=id=>document.getElementById('music-'+id),select=$('track'),seek=$('seek'),vol=$('volume'),play=$('play');
for(const [name,id] of engine.tracks){const option=document.createElement('option');option.value=id;option.textContent=name;select.append(option)}
function fmt(seconds){return Number.isFinite(seconds)?Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0'):'–:–'}
function sync(s){
 trigger.dataset.playing=String(s.playing);trigger.setAttribute('aria-label',s.playing?'Music — playing':'Music player');
 play.textContent=s.playing?'Pause':s.position>0?'Resume':'Play';play.setAttribute('aria-label',play.textContent);
 $('title').textContent=s.title;select.value=s.track;vol.value=s.volume;
 $('time').textContent=fmt(s.position);$('duration').textContent=fmt(s.duration);seek.disabled=!Number.isFinite(s.duration);
 if(!seek.disabled){seek.max=s.duration;seek.value=Math.min(s.position,s.duration)}
 if($('status').textContent!==s.status)$('status').textContent=s.status;
}
function close(focus=false){panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus()}
trigger.onclick=()=>{if(!panel.hidden){close();return}panel.style.setProperty('--music-top',Math.ceil(document.querySelector('header').getBoundingClientRect().bottom+8)+'px');panel.hidden=false;trigger.setAttribute('aria-expanded','true');$('close').focus()};
$('close').onclick=()=>close(true);theme.addEventListener('click',()=>close());document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close(true)});
play.onclick=()=>engine.toggle();$('prev').onclick=()=>engine.change(engine.snapshot().index-1);$('next').onclick=()=>engine.change(engine.snapshot().index+1);
select.onchange=()=>engine.change(engine.tracks.findIndex(t=>t[1]===select.value));seek.oninput=()=>engine.seek(Number(seek.value));vol.oninput=()=>engine.volume(Number(vol.value));
const unsubscribe=engine.subscribe(sync);
engine.setBeforePlay(()=>trailers.forEach(v=>v.pause()));
trailers.forEach(v=>v.addEventListener('play',()=>{if(engine.snapshot().playing)engine.pause('Paused for trailer.')}));
window.addEventListener('pagehide',unsubscribe,{once:true});
if(location.protocol==='file:')for(const link of document.querySelectorAll('a[href]')){const href=link.getAttribute('href');if(/^(?!(?:[a-z]+:|\/\/|#)).*\/$/i.test(href))link.href=href+'index.html'}


let router=null;try{router=window.parent!==window?window.parent.XemxRouter:null}catch{}
if(router){
 router.connect(window);
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
  const href=a.getAttribute('href');if(!href||href.startsWith('javascript:'))return;
  const url=new URL(href,location.href);
  if(router.navigate(url.href,window)||router.leave(url.href,window))e.preventDefault();
 });
}
})();
