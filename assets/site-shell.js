 
(()=>{'use strict';
if(location.protocol==='file:')return;
const root=new URL('../',document.currentScript.src);
const paths=new Set(['','projects/','sift/','sift-legacy/','sleeve/','relic/','lab/','terminal/',...['gravity','pixel','life','fractal','particles','huffman','pathfinder','fourier','sudoku','evolution','chip8','maze','raster','phash','quantize'].map(s=>'lab/'+s+'/')]);
const mount=document.getElementById('xemx-view');
const engine=window.XemxAudio;
const positions=new Map();
let current=null,frame=null,sequence=0;
function resolve(value){
 let u;try{u=new URL(value,location.href)}catch{return null}
 if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return null;
 let rel=u.pathname.slice(root.pathname.length);
 if(rel==='index.html'||rel==='view.html')rel='';
 else if(rel.endsWith('/index.html')||rel.endsWith('/view.html'))rel=rel.slice(0,rel.lastIndexOf('/')+1);
 else if(rel&&!rel.endsWith('/'))rel+='/';
 if(!paths.has(rel))return null;
 const publicURL=new URL(rel,root);publicURL.search=u.search;publicURL.hash=u.hash;
 const viewURL=new URL(rel+'view.html',root);viewURL.search=u.search;
 return {path:rel,key:rel+u.search,url:publicURL.href,view:viewURL.href,hash:u.hash};
}
function scrollPosition(){try{return {x:frame.contentWindow.scrollX,y:frame.contentWindow.scrollY}}catch{return {x:0,y:0}}}
function saveScroll(){if(current)positions.set(current.id,scrollPosition())}
function scrollToRoute(route,restore){
 if(!frame)return;
 try{
  const win=frame.contentWindow,doc=win.document;
  if(restore&&positions.has(current.id)){const p=positions.get(current.id);win.scrollTo(p.x,p.y);return}
  if(route.hash&&route.hash!=='#top'){
   let id=route.hash.slice(1);try{id=decodeURIComponent(id)}catch{}
   const target=doc.getElementById(id)||doc.getElementsByName(id)[0];if(target){target.scrollIntoView();return}
  }
  win.scrollTo(0,0);
 }catch{}
}
function updateTitle(win){
 try{document.title=win.document.title||'xemx.';const color=win.document.querySelector('meta[name="theme-color"]')?.content;if(color)document.querySelector('meta[name="theme-color"]')?.setAttribute('content',color)}catch{}
}
function show(route,id,restore=false){
 const same=current&&current.route.key===route.key&&frame;
 current={route,id};
 if(same){scrollToRoute(route,restore);return}
 engine?.clearView();
 const view=document.createElement('iframe');view.id='xemx-page';view.title='xemx. page';view.setAttribute('allow','autoplay');view.src=route.view;
 frame=view;mount.replaceChildren(view);
 view.addEventListener('load',()=>{
  if(frame!==view)return;
  try{
   const win=view.contentWindow;
   updateTitle(win);view.title=win.document.title||'xemx. page';
   scrollToRoute(current.route,restore);
   
   
  }catch{}
 });
}
function navigate(value,caller){
 if(caller&&caller!==frame?.contentWindow)return false;
 const route=resolve(value);if(!route)return false;
 
 if(current&&route.url===current.route.url){scrollToRoute(route,false);return true}
 saveScroll();
 const id=++sequence;
 history.pushState({xemxRoute:id},'',route.url);
 show(route,id);
 return true;
}
function connect(win){
 if(win!==frame?.contentWindow)return false;
 updateTitle(win);return true;
}
function leave(value,caller){
 if(caller!==frame?.contentWindow)return false;
 
 let url;try{url=new URL(value,location.href)}catch{return false}
 if(!['https:','http:','mailto:','tel:'].includes(url.protocol))return false;
 engine?.checkpoint();location.assign(url.href);return true;
}
window.XemxRouter={navigate,connect,leave};
window.addEventListener('popstate',event=>{
 const route=resolve(location.href);if(!route){location.reload();return}
 saveScroll();let id=event.state?.xemxRoute;
 if(!Number.isInteger(id)){id=++sequence;history.replaceState({xemxRoute:id},'',route.url)}
 sequence=Math.max(sequence,id);
 show(route,id,true);
});
const initial=resolve(location.href);
if(!initial){mount.textContent='Page unavailable.';return}
if('scrollRestoration' in history)history.scrollRestoration='manual';
history.replaceState({xemxRoute:0},'',initial.url);
show(initial,0);
})();
