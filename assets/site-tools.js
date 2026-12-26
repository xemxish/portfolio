(()=>{'use strict';
const base=new URL('.',document.currentScript.src);
const trigger=document.getElementById('music-trigger'), theme=document.getElementById('theme');
if(!trigger||!theme)return;
const tracks=[['Mosslight','mosslight'],['Refraction','refraction'],['Negative Space','negative_space'],['Lilac Hours','lilac_hours']];
const get=k=>{try{return localStorage.getItem('xemx-music-'+k)}catch{return null}};
const set=(k,v)=>{try{localStorage.setItem('xemx-music-'+k,String(v))}catch{}};
let index=Math.max(0,tracks.findIndex(t=>t[1]===get('track')));
const trailers=[...document.querySelectorAll('video[data-trailer]')];
const audio=document.createElement('audio'); audio.preload='none'; audio.loop=true; document.body.append(audio);
const panel=document.createElement('section');panel.className='music-pop';panel.id='music-panel';panel.hidden=true;panel.setAttribute('aria-label','Music player');
panel.innerHTML='<div class="music-head"><strong>Sift OST · Vol. 1</strong><button type="button" id="music-close" aria-label="Close music player">×</button></div><p class="music-title" id="music-title"></p><p class="music-credit">Soundtrack by Myra · directed by xemx.</p><label><span class="sr-only">Track</span><select id="music-track" aria-label="Soundtrack"></select></label><input type="range" id="music-seek" min="0" max="1" step="0.1" value="0" disabled aria-label="Playback position"><div class="music-times"><span id="music-time">0:00</span><span id="music-duration">–:–</span></div><div class="music-buttons"><button type="button" id="music-prev" aria-label="Previous track">◀</button><button type="button" id="music-play" aria-label="Play">Play</button><button type="button" id="music-next" aria-label="Next track">▶</button></div><label class="music-volume">Volume <input type="range" id="music-volume" min="0" max="1" step="0.01" aria-label="Volume"></label><p class="music-status" id="music-status" role="status">Press play to listen.</p>';
document.body.append(panel);
const $=id=>document.getElementById('music-'+id),select=$('track'),seek=$('seek'),vol=$('volume'),play=$('play');
for(const [name,id] of tracks){const option=document.createElement('option');option.value=id;option.textContent=name;select.append(option)}
let savedVol=get('volume');audio.volume=savedVol===null?.55:Math.max(0,Math.min(1,Number(savedVol)||0));vol.value=audio.volume;
function fmt(seconds){return Number.isFinite(seconds)?Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0'):'–:–'}
function sync(){const playing=!audio.paused;trigger.dataset.playing=String(playing);trigger.setAttribute('aria-label',playing?'Music — playing':'Music player');play.textContent=playing?'Pause':'Play';play.setAttribute('aria-label',play.textContent);$('time').textContent=fmt(audio.currentTime);$('duration').textContent=fmt(audio.duration);seek.disabled=!Number.isFinite(audio.duration);if(!seek.disabled){seek.max=audio.duration;seek.value=audio.currentTime}}
function load(n){index=(n+tracks.length)%tracks.length;audio.pause();const [name,id]=tracks[index];$('title').textContent=name;select.value=id;set('track',id);audio.src=new URL('ost/'+id+'.ogg',base).href;seek.value=0;seek.disabled=true;$('status').textContent='Press play to listen.';sync()}
async function start(){try{trailers.forEach(v=>v.pause());await audio.play();$('status').textContent='Playing on this page.'}catch{$('status').textContent='Playback could not start. Try another track or browser.';sync()}}
function change(n){const playing=!audio.paused;load(n);if(playing)start()}
function close(focus=false){panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus()}
trigger.onclick=()=>{if(!panel.hidden){close();return}panel.style.setProperty('--music-top',Math.ceil(document.querySelector('header').getBoundingClientRect().bottom+8)+'px');panel.hidden=false;trigger.setAttribute('aria-expanded','true');$('close').focus()};
$('close').onclick=()=>close(true);theme.addEventListener('click',()=>close());document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close(true)});
play.onclick=()=>{if(audio.paused)start();else{audio.pause();$('status').textContent='Paused.'}};
$('prev').onclick=()=>change(index-1);$('next').onclick=()=>change(index+1);select.onchange=()=>change(tracks.findIndex(t=>t[1]===select.value));
seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)};
vol.oninput=()=>{audio.volume=Number(vol.value);set('volume',audio.volume)};
for(const event of ['play','pause','timeupdate','loadedmetadata','durationchange','emptied'])audio.addEventListener(event,sync);
audio.addEventListener('error',()=>{$('status').textContent='Track unavailable or unsupported by this browser.';sync()});
trailers.forEach(v=>v.addEventListener('play',()=>{if(!audio.paused){audio.pause();$('status').textContent='Paused for trailer.'}}));
window.addEventListener('pagehide',()=>audio.pause());
load(index);
if(location.protocol==='file:')for(const link of document.querySelectorAll('a[href]')){const href=link.getAttribute('href');if(/^(?!(?:[a-z]+:|\/\/|#)).*\/$/i.test(href))link.href=href+'index.html'}
})();
