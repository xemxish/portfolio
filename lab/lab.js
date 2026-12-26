'use strict';
if(location.protocol==='file:')document.querySelectorAll('a[href$="/"]').forEach(a=>a.href+='index.html');
const colors=['#ffbd72','#74d9ea','#a5d58a','#ff86a2','#ab94fe','#ffedbb','#6698ef','#ec93e1'];
function setup(c){
 const g=c.getContext('2d'),W=c.width,H=c.height,preview=!c.id,tools=document.querySelector('#tools'),info=document.querySelector('#info');
 const el=(tag,text='',parent=tools)=>{const e=document.createElement(tag);e.textContent=text;if(!preview)parent.append(e);return e};
 const btn=(name,fn,parent)=>{let b=el('button',name,parent);b.onclick=fn;return b};
 function slide(name,min,max,value,fn){
  const l=el('label',name),v=el('span',value,l),s=el('input','',l);Object.assign(s,{type:'range',min,max,value});
  s.oninput=()=>{v.textContent=s.value;fn(+s.value)};return s
 }
 function choose(label,names,fn){let l=el('label',label),s=el('select','',l);names.forEach(n=>el('option',n,s));s.onchange=()=>fn(s.value);return s}
 const say=text=>{if(!preview)info.textContent=text};
 function bg(){g.fillStyle='#0d1318';g.fillRect(0,0,W,H)}
 function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
 function pointer(start,move,end=()=>{},hover=false){
  let id=null;function pos(e){let b=c.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
  c.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;c.setPointerCapture(id);start(...pos(e))};
  c.onpointermove=e=>{if(e.pointerId===id||hover&&id===null)move(...pos(e))};
  c.onpointerup=e=>{if(id===e.pointerId){id=null;end(...pos(e),false)}};
  c.onlostpointercapture=c.onpointercancel=e=>{if(id===e.pointerId){id=null;end(0,0,true)}};
 }
 function animate(step,draw){
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,acc=0;
  const b=btn(running?'Pause':'Play',()=>{running=!running;b.textContent=running?'Pause':'Play';last=0});
  function frame(t){if(running&&!document.hidden&&!document.querySelector('dialog[open]')){acc+=Math.min(50,last?t-last:16);while(acc>=16){step();acc-=16}draw()}last=t;requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
 }
 function gravity(){
  let bodies=[],strength=100,mass=4,aim=null;
  function add(x,y,vx,vy,m){bodies.push({x,y,vx,vy,m,color:colors[bodies.length%8],trail:[]})}
  function reset(){bodies=[];aim=null;add(W/2,H/2,0,0,650);for(let i=1;i<=4;i++){let a=i*2.1,r=H*(.06+.092*i),v=Math.sqrt(650*strength/100/r);add(W/2+r*Math.cos(a),H/2+r*Math.sin(a),-v*Math.sin(a),v*Math.cos(a),i+1)}draw()}
  function step(){
   for(let i=0;i<bodies.length;i++){
    let a=bodies[i];
    for(let j=i+1;j<bodies.length;j++){
     let b=bodies[j],dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;
     if(d<Math.pow(Math.cbrt(a.m)+Math.cbrt(b.m),2)*4){
      let m=a.m+b.m;for(let k of ['x','y','vx','vy'])a[k]=(a[k]*a.m+b[k]*b.m)/m;
      if(b.m>a.m)a.color=b.color;a.m=m;bodies.splice(j--,1);continue
     }
     let f=strength/100/Math.pow(d+14,1.5);
     a.vx+=dx*f*b.m;a.vy+=dy*f*b.m;b.vx-=dx*f*a.m;b.vy-=dy*f*a.m
    }
   }
   for(let a of bodies){a.trail.push([a.x,a.y]);if(a.trail.length>160)a.trail.shift();a.x+=a.vx;a.y+=a.vy}
   bodies=bodies.filter(a=>Math.abs(a.x-W/2)<W*2&&Math.abs(a.y-H/2)<H*2)
  }
  function draw(){bg();for(let i=0;i<110;i++)dot(i*283.5%W,i*i*39.13%H,.8,'#819aad99');
   for(let a of bodies){g.beginPath();for(const p of a.trail)g.lineTo(...p);g.strokeStyle=a.color+'88';g.lineWidth=1.5;g.stroke();let r=2*Math.cbrt(a.m);dot(a.x,a.y,r*1.65,a.color+'22');dot(a.x,a.y,r,a.color)}
   if(aim){let [x,y,u,v]=aim;dot(x,y,6,'white');g.strokeStyle='white';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
   say(bodies.length+' bodies · '+(bodies.length>=40?'limit reached':'40 max'))
  }
  reset();if(preview){for(let i=0;i<110;i++)step();draw();return}
  animate(step,draw);btn('Reset',reset);slide('Gravity %',0,250,100,v=>strength=v);slide('New mass',1,80,mass,v=>mass=v);
  pointer((x,y)=>{aim=[x,y,x,y];draw()},(x,y)=>{aim[2]=x;aim[3]=y;draw()},(u,v,cancel)=>{if(aim&&!cancel&&bodies.length<40){let [x,y]=aim;add(x,y,(u-x)/45,(v-y)/45,mass)}aim=null;draw()})
 }
 function pixel(){
  const n=32,sz=H/n,key='xemx-pixel-draft',blank=()=>Array(n*n).fill(null);
  let grid=blank(),history=[],color=colors[1],erase=false,prev=null;
  if(preview){
   bg();let sprite=['...11111...','..1333331..','.133333331.','13333333331','13311111331','13144444131','11441414411','..1444441..','..1444441..','...11111...'];
   sprite.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.'){g.fillStyle=({1:'#593752',3:'#fb8576',4:'#fff2c9'})[v];g.fillRect(130+x*20,30+y*20,20,20)}}));return
  }
  try{let a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a)&&a.length===grid.length&&a.every(v=>v===null||/^#[0-9a-f]{6}$/i.test(v)))grid=a}catch{}
  function draw(){grid.forEach((v,i)=>{let x=i%n,y=i/n|0;g.fillStyle=v||((x+y)%2?'#2d363c':'#20292e');g.fillRect(x*sz,y*sz,sz,sz)});say('32 × 32 pixels')}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(grid))}catch{say('Draft storage unavailable')}};
  const snapshot=()=>{history.push(grid.slice());if(history.length>64)history.shift();undo.disabled=false};
  function paint(x,y){let a=Math.floor(x/sz),b=Math.floor(y/sz);if(a<0||a>=n||b<0||b>=n)return;
   let [u,v]=prev||[a,b],steps=Math.max(1,Math.abs(a-u),Math.abs(b-v));
   for(let i=0;i<=steps;i++)grid[Math.round(v+(b-v)*i/steps)*n+Math.round(u+(a-u)*i/steps)]=erase?null:color;prev=[a,b];draw()}
  pointer((x,y)=>{snapshot();prev=null;paint(x,y)},paint,()=>{prev=null;save()});
  let picker=el('input','',el('label','Colour'));picker.type='color';const palette=el('div');palette.className='palette';
  function select(v){color=picker.value=v;erase=false;eraser.setAttribute('aria-pressed','false');for(let b of palette.children)b.setAttribute('aria-pressed',String(b.title===v))}
  for(let v of [...colors,'#ffffff','#101319']){let b=btn('',()=>select(v),palette);b.style.background=v;b.title=v;b.setAttribute('aria-label','Use '+v)}
  picker.oninput=()=>select(picker.value);
  const eraser=btn('Eraser',()=>{erase=!erase;eraser.setAttribute('aria-pressed',String(erase))});
  const undo=btn('Undo',()=>{if(history.length)grid=history.pop();undo.disabled=!history.length;draw();save()});undo.disabled=true;
  btn('Clear',()=>{snapshot();grid=blank();draw();save()});
  btn('Save PNG',()=>{let p=document.createElement('canvas');p.width=p.height=n;let q=p.getContext('2d');grid.forEach((v,i)=>{if(v){q.fillStyle=v;q.fillRect(i%n,i/n|0,1,1)}});let a=document.createElement('a');a.href=p.toDataURL();a.download='xemx-pixel.png';a.click()}).className='primary';
  select(color);draw()
 }
 function life(){
  const cols=preview?48:60,rows=preview?26:40,n=cols*rows,size=W/cols;
  let a=new Uint8Array(n),gen=0,playing=false,speed=8,pen=1;
  function step(){let b=new Uint8Array(n);for(let i=0;i<n;i++){let x=i%cols,y=i/cols|0,k=0;
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(u||v)k+=a[((y+v+rows)%rows)*cols+(x+u+cols)%cols];
   b[i]=+(k===3||k===2&&a[i])}a=b;gen++;draw()}
  function draw(){bg();let live=0;for(let i=0;i<n;i++){live+=a[i];g.fillStyle=a[i]?'#b2df94':'#1e2a30';g.fillRect(i%cols*size,(i/cols|0)*size,size-1,size-1)}say('Generation '+gen+' · '+live+' live')}
  const random=()=>{gen=0;a=a.map(()=>+(Math.random()<.29));draw()};
  random();if(preview)return;
  function pause(){playing=false;play.textContent='Play'}
  const play=btn('Play',()=>{playing=!playing;play.textContent=playing?'Pause':'Play'});play.className='primary';
  btn('Step',()=>{pause();step()});btn('Shuffle',()=>{pause();random()});btn('Clear',()=>{pause();a.fill(0);gen=0;draw()});
  btn('Glider',()=>{pause();a.fill(0);gen=0;for(let i of [1,62,120,121,122])a[i+18*cols+28]=1;draw()});
  slide('Steps / sec',1,30,speed,v=>speed=v);
  let last=0;function frame(t){if(playing&&t-last>=1000/speed&&!document.querySelector('dialog[open]')){step();last=t}requestAnimationFrame(frame)}requestAnimationFrame(frame);
  function mark(x,y,start=false){if(x<0||x>=W||y<0||y>=H)return;let i=Math.floor(y/size)*cols+Math.floor(x/size);if(start)pen=1-a[i];a[i]=pen;draw()}
  pointer((x,y)=>{pause();mark(x,y,true)},mark)
 }
 function fractal(){
  let julia=false,cx=-.5,cy=0,zoom=1,cr=-.8,ci=.156,token=0,drag;
  function draw(){
   const id=++token,scale=3.6/W/zoom,limit=Math.floor(95+Math.log2(zoom)*12);let row=0;
   say((julia?'Julia':'Mandelbrot')+' · '+zoom+'×');
   function chunk(){
    if(token!==id)return;
    let h=Math.min(preview?H:24,H-row),buf=g.createImageData(W,h),data=buf.data;
    for(let j=0;j<h;j++)for(let i=0;i<W;i++){
     let x=cx+(i-W/2)*scale,y=cy+(row+j-H/2)*scale,a=julia?x:0,b=julia?y:0,u=julia?cr:x,v=julia?ci:y,k=0;
     while(a*a+b*b<=4&&k<limit){let t=a*a-b*b+u;b=2*a*b+v;a=t;k++}
     let p=4*(j*W+i);if(k===limit){data[p]=11;data[p+1]=13;data[p+2]=29}
     else{let t=Math.log(k+1-Math.log2(Math.log2(Math.hypot(a,b))))*3.3;for(let l=0;l<3;l++)data[p+l]=125+110*Math.cos(t-l*1.32)}
     data[p+3]=255
    }
    g.putImageData(buf,0,row);row+=h;if(row<H)requestAnimationFrame(chunk)
   }chunk()
  }
  function reset(){cx=julia?0:-.5;cy=0;zoom=1;draw()}
  draw();if(preview)return;
  const set=choose('Set',['Mandelbrot','Julia'],v=>{julia=v==='Julia';real.parentElement.hidden=imag.parentElement.hidden=!julia;reset()});
  const real=slide('Real × 1000',-1000,1000,-800,v=>{cr=v/1000;draw()}),imag=slide('Imag × 1000',-1000,1000,156,v=>{ci=v/1000;draw()});
  real.parentElement.hidden=imag.parentElement.hidden=true;
  btn('Zoom +',()=>{zoom=Math.min(2**38,zoom*2);draw()});btn('Zoom −',()=>{zoom=Math.max(1,zoom/2);draw()});btn('Reset view',reset);
  pointer((x,y)=>drag=[x,y],(x,y)=>{if(drag)say('Release to pan')},(x,y,cancel)=>{
   if(cancel){draw();return}let dx=x-drag[0],dy=y-drag[1],s=3.6/W/zoom;
   if(Math.hypot(dx,dy)<10){cx+=(x-W/2)*s;cy+=(y-H/2)*s;zoom=Math.min(2**38,zoom*2)}
   else{cx-=dx*s;cy-=dy*s}draw()
  })
 }
 function particles(){
  let list=[],target=null,mode='Swirl',power=55,num=preview?450:850;
  function reset(){list=Array.from({length:num},(_,i)=>{let a=Math.random()*6.28,r=Math.random()*H*.56;return {x:W/2+Math.cos(a)*r,y:H/2+Math.sin(a)*r,vx:-Math.sin(a)*2,vy:Math.cos(a)*2,color:colors[i%8]}});bg();say(num+' particles')}
  function step(){let [x,y]=target||[W/2,H/2];for(let p of list){
   let dx=x-p.x,dy=y-p.y,r=Math.hypot(dx,dy)+8,F=power*.006/r,m=mode==='Repel'?-1:mode==='Swirl'?.32:1,t=mode==='Swirl'?.7:0;
   p.vx=.972*p.vx+(dx*m-dy*t)*F;p.vy=.972*p.vy+(dy*m+dx*t)*F;
   p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H
  }}
  function draw(){g.fillStyle='#0d131825';g.fillRect(0,0,W,H);for(let p of list)dot(p.x,p.y,preview?1.6:2,p.color)}
  reset();draw();if(preview){for(let i=0;i<14;i++){step();draw()}return}
  animate(step,draw);btn('Reset',()=>{reset();draw()});choose('Force',['Swirl','Attract','Repel'],x=>mode=x);
  slide('Strength',0,100,power,v=>power=v);slide('Particles',100,1800,num,v=>{num=v;reset();draw()});
  const aim=(x,y)=>target=[x,y];pointer(aim,aim,()=>target=null,true);c.onpointerleave=()=>target=null
 }
 const run={gravity,pixel,life,fractal,particles};run[c.dataset.kind]()
}
document.querySelectorAll('canvas[data-kind]').forEach(setup)
