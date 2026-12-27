(()=>{'use strict';
const base=new URL('.',document.currentScript.src);
const trigger=document.getElementById('music-trigger'), theme=document.getElementById('theme');
if(!trigger||!theme)return;
const tracks=[['Mosslight','mosslight'],['Refraction','refraction'],['Negative Space','negative_space'],['Lilac Hours','lilac_hours']];
const get=k=>{try{return localStorage.getItem('xemx-music-'+k)}catch{return null}};
const set=(k,v)=>{try{localStorage.setItem('xemx-music-'+k,String(v))}catch{}};
// Session-local handoff avoids syncing playback between unrelated browser tabs.
// A resume request is saved only when an already-playing page is being left.
// Ordinary position checkpoints do not enable autoplay in a fresh page/tab.
const stateKey='xemx-music-session-v1';
function readState(){
 try{
  const s=JSON.parse(sessionStorage.getItem(stateKey));
  if(!s||!tracks.some(t=>t[1]===s.track)||!Number.isFinite(s.position)||s.position<0)return null;
  return {track:s.track,position:s.position,resume:s.resume===true};
 }catch{return null}
}
let index=Math.max(0,tracks.findIndex(t=>t[1]===get('track')));
const trailers=[...document.querySelectorAll('video[data-trailer]')];
const audio=document.createElement('audio');audio.preload='none';audio.loop=true;document.body.append(audio);
const panel=document.createElement('section');panel.className='music-pop';panel.id='music-panel';panel.hidden=true;panel.setAttribute('aria-label','Music player');
panel.innerHTML='<div class="music-head"><strong>Sift OST · Vol. 1</strong><button type="button" id="music-close" aria-label="Close music player">×</button></div><p class="music-title" id="music-title"></p><p class="music-credit">Soundtrack by Myra · directed by xemx.</p><label><span class="sr-only">Track</span><select id="music-track" aria-label="Soundtrack"></select></label><input type="range" id="music-seek" min="0" max="1" step="0.1" value="0" disabled aria-label="Playback position"><div class="music-times"><span id="music-time">0:00</span><span id="music-duration">–:–</span></div><div class="music-buttons"><button type="button" id="music-prev" aria-label="Previous track">◀</button><button type="button" id="music-play" aria-label="Play">Play</button><button type="button" id="music-next" aria-label="Next track">▶</button></div><label class="music-volume">Volume <input type="range" id="music-volume" min="0" max="1" step="0.01" aria-label="Volume"></label><p class="music-status" id="music-status" role="status">Press play to listen.</p>';
document.body.append(panel);
const $=id=>document.getElementById('music-'+id),select=$('track'),seek=$('seek'),vol=$('volume'),play=$('play');
for(const [name,id] of tracks){const option=document.createElement('option');option.value=id;option.textContent=name;select.append(option)}
let savedVol=get('volume');audio.volume=savedVol===null?.55:Math.max(0,Math.min(1,Number(savedVol)||0));vol.value=audio.volume;
let wantsPlay=false,leaving=false,pendingPosition=null,generation=0,lastCheckpoint=0;
function fmt(seconds){return Number.isFinite(seconds)?Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0'):'–:–'}
function position(){return pendingPosition!==null?pendingPosition:(Number.isFinite(audio.currentTime)?Math.max(0,audio.currentTime):0)}
function saveState(resume=false,force=false){
 if(leaving&&!force)return;
 try{
  sessionStorage.setItem(stateKey,JSON.stringify({track:tracks[index][1],position:position(),resume}));
  lastCheckpoint=Date.now();
 }catch{}
}
function sync(){
 const playing=!audio.paused&&!leaving;
 trigger.dataset.playing=String(playing);trigger.setAttribute('aria-label',playing?'Music — playing':'Music player');
 play.textContent=playing?'Pause':position()>0?'Resume':'Play';play.setAttribute('aria-label',play.textContent);
 $('time').textContent=fmt(position());$('duration').textContent=fmt(audio.duration);
 seek.disabled=!Number.isFinite(audio.duration);
 if(!seek.disabled){seek.max=audio.duration;seek.value=Math.min(position(),audio.duration)}
}
// Set the default start offset before requesting playback, then reapply it once
// metadata is available. Keep the saved value through load/emptied events.
function applyPendingPosition(){
 if(pendingPosition===null)return;
 let target=pendingPosition;
 if(audio.readyState>=1&&Number.isFinite(audio.duration)&&audio.duration>0){
  target=Math.min(target,Math.max(0,audio.duration-.05));
  try{audio.currentTime=target;pendingPosition=null}catch{}
 }else{
  try{audio.currentTime=target}catch{}
 }
}
function load(n,offset=0){
 generation++;index=(n+tracks.length)%tracks.length;
 audio.pause();const [name,id]=tracks[index];
 pendingPosition=Math.max(0,Number.isFinite(offset)?offset:0);
 $('title').textContent=name;select.value=id;set('track',id);
 audio.preload=pendingPosition>0?'metadata':'none';audio.src=new URL('ost/'+id+'.ogg',base).href;
 // Explicitly reset the media resource before setting its start offset.
 audio.load();applyPendingPosition();
 seek.value=position();seek.disabled=true;
 $('status').textContent=position()>0?'Position restored.':'Press play to listen.';
 sync();
}
async function start(){
 const token=++generation;
 wantsPlay=true;
 // Never let a trailer and the soundtrack play at the same time.
 trailers.forEach(v=>v.pause());
 applyPendingPosition();saveState();
 try{
  await audio.play();
  if(token!==generation||leaving)return;
  $('status').textContent='Playing.';saveState();sync();
 }catch(error){
  if(token!==generation||leaving)return;
  // Playback policy may reject automatic resume after a document navigation.
  // Preserve the offset and offer a one-tap, user-initiated resume instead.
  if(error?.name==='NotAllowedError'){
   $('status').textContent=position()>0?'Tap Resume to continue from '+fmt(position())+'.':'Tap Play to start the soundtrack.';
  }else{
   $('status').textContent='Playback could not start. Try again or choose another track.';
  }
  saveState();sync();
 }
}
function stop(message='Paused.'){
 generation++;wantsPlay=false;audio.pause();saveState();$('status').textContent=message;sync();
}
function change(n){
 const playing=!audio.paused;
 wantsPlay=playing;load(n);saveState();if(playing)start();
}
function restore(){
 const state=readState();
 leaving=false;wantsPlay=Boolean(state?.resume);
 const n=state?tracks.findIndex(t=>t[1]===state.track):Math.max(0,tracks.findIndex(t=>t[1]===get('track')));
 load(n,state?.position||0);
 // Consume a handoff once; a new tab won't inherit an ongoing autoplay flag.
 saveState();
 if(wantsPlay)start();
}
function close(focus=false){panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus()}
trigger.onclick=()=>{if(!panel.hidden){close();return}panel.style.setProperty('--music-top',Math.ceil(document.querySelector('header').getBoundingClientRect().bottom+8)+'px');panel.hidden=false;trigger.setAttribute('aria-expanded','true');$('close').focus()};
$('close').onclick=()=>close(true);theme.addEventListener('click',()=>close());document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close(true)});
play.onclick=()=>{if(audio.paused)start();else stop()};
$('prev').onclick=()=>change(index-1);$('next').onclick=()=>change(index+1);select.onchange=()=>change(tracks.findIndex(t=>t[1]===select.value));
seek.oninput=()=>{if(Number.isFinite(audio.duration)){pendingPosition=Number(seek.value);applyPendingPosition();saveState();sync()}};
vol.oninput=()=>{audio.volume=Number(vol.value);set('volume',audio.volume)};
audio.addEventListener('loadedmetadata',()=>{applyPendingPosition();saveState();sync()});
audio.addEventListener('timeupdate',()=>{sync();if(Date.now()-lastCheckpoint>=600)saveState()});
audio.addEventListener('seeked',()=>{saveState();sync()});
for(const event of ['play','pause','durationchange','emptied'])audio.addEventListener(event,sync);
audio.addEventListener('error',()=>{if(!leaving){$('status').textContent='Track unavailable or unsupported by this browser.';saveState();sync()}});
trailers.forEach(v=>v.addEventListener('play',()=>{if(!audio.paused||wantsPlay)stop('Paused for trailer.')}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState()});
window.addEventListener('pagehide',()=>{
 // Store intent BEFORE pause. Pause/metadata events during teardown must not
 // overwrite the checkpoint. The next document restores it from this tab.
 saveState(wantsPlay,true);leaving=true;generation++;audio.pause();
});
window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
restore();
if(location.protocol==='file:')for(const link of document.querySelectorAll('a[href]')){const href=link.getAttribute('href');if(/^(?!(?:[a-z]+:|\/\/|#)).*\/$/i.test(href))link.href=href+'index.html'}
})();
