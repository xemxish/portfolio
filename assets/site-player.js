 
(()=>{'use strict';
if(window.XemxAudio)return;
try{
 if(window.parent!==window&&window.parent.XemxAudio){
  window.XemxAudio=window.parent.XemxAudio;return;
 }
}catch{}
const base=new URL('.',document.currentScript.src);
const tracks=[['Mosslight','mosslight'],['Refraction','refraction'],['Negative Space','negative_space'],['Lilac Hours','lilac_hours']];
const key='xemx-music-session-v1';
const get=k=>{try{return localStorage.getItem('xemx-music-'+k)}catch{return null}};
const set=(k,v)=>{try{localStorage.setItem('xemx-music-'+k,String(v))}catch{}};
const audio=document.createElement('audio');
audio.id='xemx-persistent-audio';audio.preload='none';audio.loop=true;audio.hidden=true;
document.body.append(audio);
let index=0,offset=null,revision=0,status='Press play to listen.',lastSave=0,context=null,analyser=null,source=null;
const listeners=new Set();
let beforePlay=()=>{};
function position(){return offset!==null?offset:(Number.isFinite(audio.currentTime)?Math.max(0,audio.currentTime):0)}
function snapshot(){return {index,title:tracks[index][0],track:tracks[index][1],position:position(),duration:audio.duration,volume:audio.volume,playing:!audio.paused,status}}
function notify(){for(const fn of [...listeners]){try{fn(snapshot())}catch{listeners.delete(fn)}}}
function checkpoint(){
 try{sessionStorage.setItem(key,JSON.stringify({track:tracks[index][1],position:position(),resume:false}));lastSave=Date.now()}catch{}
}
function applyOffset(){
 if(offset===null)return;
 if(audio.readyState>=1&&Number.isFinite(audio.duration)&&audio.duration>0){
  try{audio.currentTime=Math.min(offset,Math.max(0,audio.duration-.05));offset=null}catch{}
 }else{try{audio.currentTime=offset}catch{}}
}
function load(n,p=0){
 revision++;index=(n+tracks.length)%tracks.length;audio.pause();
 offset=Math.max(0,Number.isFinite(p)?p:0);
 set('track',tracks[index][1]);audio.preload=offset>0?'metadata':'none';
 audio.src=new URL('ost/'+tracks[index][1]+'.ogg',base).href;
 audio.load();applyOffset();status=position()>0?'Position restored.':'Press play to listen.';checkpoint();notify();
}
async function play(){
 const token=++revision;try{beforePlay()}catch{}applyOffset();
 try{
  
  if(context&&context.state==='suspended')context.resume().catch(()=>{});
  await audio.play();if(token!==revision)return;
  status='Playing.';checkpoint();notify();
 }catch(error){
  if(token!==revision)return;
  status=error?.name==='NotAllowedError'?'Tap Play to start or resume the soundtrack.':'Playback could not start. Try another track.';
  checkpoint();notify();
 }
}
function pause(message='Paused.'){revision++;audio.pause();status=message;checkpoint();notify()}
function change(n){const playing=!audio.paused;load(n);if(playing)play()}
function seek(value){if(!Number.isFinite(value)||!Number.isFinite(audio.duration))return;offset=Math.max(0,Math.min(value,audio.duration));applyOffset();checkpoint();notify()}
function volume(value){if(!Number.isFinite(value))return;audio.volume=Math.max(0,Math.min(1,value));set('volume',audio.volume);notify()}
function spectrum(){
 if(location.protocol==='file:')throw Error('Serve this site over HTTP or HTTPS to enable the audio spectrum.');
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');
 if(!context){context=new AC();analyser=context.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.78;source=context.createMediaElementSource(audio);source.connect(analyser);analyser.connect(context.destination)}
 context.resume().catch(()=>{});return analyser;
}
const api={audio,tracks,snapshot,play,pause,toggle:()=>audio.paused?play():pause(),change,seek,volume,spectrum,
 subscribe(fn){listeners.add(fn);fn(snapshot());return ()=>listeners.delete(fn)},
 setBeforePlay(fn){beforePlay=typeof fn==='function'?fn:()=>{}},
 clearView(){listeners.clear();beforePlay=()=>{}},checkpoint};
window.XemxAudio=api;
let saved=null;try{saved=JSON.parse(sessionStorage.getItem(key))}catch{}
const id=saved&&tracks.some(t=>t[1]===saved.track)?saved.track:get('track');
const savedVolume=get('volume');audio.volume=savedVolume===null?.55:Math.max(0,Math.min(1,Number(savedVolume)||0));
audio.addEventListener('loadedmetadata',()=>{applyOffset();checkpoint();notify()});
audio.addEventListener('timeupdate',()=>{notify();if(Date.now()-lastSave>=600)checkpoint()});
audio.addEventListener('seeked',()=>{checkpoint();notify()});
for(const event of ['play','pause','durationchange','emptied','volumechange'])audio.addEventListener(event,notify);
audio.addEventListener('error',()=>{status='Track unavailable or unsupported by this browser.';checkpoint();notify()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')checkpoint()});
window.addEventListener('pagehide',checkpoint);
load(Math.max(0,tracks.findIndex(t=>t[1]===id)),saved&&saved.track===id&&Number.isFinite(saved.position)?saved.position:0);

})();
