(()=>{'use strict';
const picker=document.getElementById('platform-picker');
const select=document.getElementById('download-platform');
if(!picker||!select)return;
const panels=[...document.querySelectorAll('[data-platform-panel]')];
const recommendation=document.getElementById('platform-recommendation');
const hero=document.getElementById('platform-hero-download');
const heroMeta=document.getElementById('platform-hero-meta');
const ua=navigator.userAgent||'', platform=navigator.userAgentData?.platform||navigator.platform||'';
function detect(){
  if(/android/i.test(ua+' '+platform)){
    const version=ua.match(/Android\s+(\d+)/i);
    if(version&&Number(version[1])<4)return '';
    return version&&Number(version[1])<9?'legacy':'android';
  }
  if(/cros|chrome\s?os/i.test(ua+' '+platform))return '';
  if(/iphone|ipad|ipod|ios/i.test(ua+' '+platform)||(platform==='MacIntel'&&navigator.maxTouchPoints>1))return '';
  if(/windows|win32|win64/i.test(ua+' '+platform))return 'windows';
  if(/linux/i.test(ua+' '+platform))return 'linux';
  return '';
}
const detected=detect();
const choices={
 android:{name:'Android 9+',text:'Download Android APK',url:'Sift-v0.9.9.7.apk',download:true,meta:'Android 9+ · v0.9.9.7 · 5.77 MB · signed APK'},
 legacy:{name:'Sift Legacy',text:'Get Sift Legacy',url:location.protocol==='file:'?'../sift-legacy/index.html':'../sift-legacy/',download:false,meta:'Android 4–9 · v1.0 · 127.4 KB · signed APK'},
 linux:{name:'Linux (Qt)',text:'Get Sift for Linux',url:'#download',download:false,meta:'Sift Qt v0.1 · Arch package / Linux source · experimental'},
 windows:{name:'Windows (Qt)',text:'Get Sift for Windows',url:'#download',download:false,meta:'Sift Qt v0.1 · Windows 10/11 x64 · launcher/build kit'}
};
function render(id){
 const choice=choices[id];
 select.value=choice?id:'';
 for(const panel of panels)panel.hidden=!choice||panel.dataset.platformPanel!==id;
 if(!choice){
   hero.textContent='↓ Choose a platform';hero.href='#download';hero.removeAttribute('download');
   heroMeta.textContent='Android, Linux and Windows · select your platform';
   recommendation.textContent='No supported platform detected. Choose the device you intend to use.';
   return;
 }
 hero.textContent='↓ '+choice.text;hero.href=choice.url;
 if(choice.download)hero.setAttribute('download','');else hero.removeAttribute('download');
 heroMeta.textContent=choice.meta;
 recommendation.textContent=id===detected?'Recommended for this device.':detected?'Manually selected · recommended: '+choices[detected].name+'.':'Selected for download.';
}
picker.hidden=false;
if(detected){
 const option=[...select.options].find(o=>o.value===detected);
 if(option)option.textContent+=' · recommended';
}
render(detected);
select.addEventListener('change',()=>render(select.value));
})();
