/* Original educational experiments for xemx.in. No network or dependencies. */
(function(root){
'use strict';
const N4=[[1,0],[-1,0],[0,1],[0,-1]], clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function rng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
function huffman(text){
 const bytes=new TextEncoder().encode(text),freq=new Map();for(const b of bytes)freq.set(b,(freq.get(b)||0)+1);
 let q=[...freq].sort((a,b)=>a[0]-b[0]).map(([b,f])=>({b,f})),serial=0;q.forEach(x=>x.s=serial++);
 while(q.length>1){q.sort((a,b)=>a.f-b.f||a.s-b.s);const l=q.shift(),r=q.shift();q.push({l,r,f:l.f+r.f,s:serial++})}
 const tree=q[0]||null,codes=new Map();function visit(n,c){if(!n)return;if(n.b!==undefined)codes.set(n.b,c||'0');else{visit(n.l,c+'0');visit(n.r,c+'1')}}visit(tree,'');
 let count=0;for(const [b,f] of freq)count+=f*codes.get(b).length;
 // Concrete compact encoding: 4-byte original length + 2-byte symbol count + (byte, 4-byte frequency) x n + packed data.
 return {tree,codes,freq,bytes:bytes.length,bits:count,packed:6+freq.size*5+Math.ceil(count/8),encoded:Array.from(bytes,b=>codes.get(b)).join('')};
}
function search(w,h,weights,start,end,mode){
 const total=w*h,dist=new Float64Array(total).fill(Infinity),prev=new Int32Array(total).fill(-1),done=new Uint8Array(total),order=[];
 const heuristic=p=>mode==='A*'?Math.abs(p%w-end%w)+Math.abs((p/w|0)-(end/w|0)):0;
 if(!weights[start]||!weights[end])return {order,path:[],cost:Infinity};
 dist[start]=0;const q=[{p:start,f:heuristic(start)}];
 while(q.length){let i=0;if(mode!=='BFS')for(let j=1;j<q.length;j++)if(q[j].f<q[i].f)i=j;
 const {p}=q.splice(i,1)[0];if(done[p])continue;done[p]=1;order.push(p);if(p===end)break;
 for(const [dx,dy] of N4){let x=p%w+dx,y=(p/w|0)+dy;if(x<0||x>=w||y<0||y>=h)continue;const v=y*w+x;if(!weights[v]||done[v])continue;
 const cost=dist[p]+(mode==='BFS'?1:weights[v]);if(cost<dist[v]){dist[v]=cost;prev[v]=p;q.push({p:v,f:cost+heuristic(v)})}}
 }
 const path=[];if(done[end])for(let p=end;p>=0;p=prev[p])path.push(p);path.reverse();
 return {order,path,cost:path.length?path.slice(1).reduce((acc,p)=>acc+weights[p],0):Infinity};
}
function resample(points,n=128){
 if(points.length<2)return [];const p=points.concat([points[0]]),cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 const len=cum.at(-1);if(!len)return [];let j=1;return Array.from({length:n},(_,i)=>{const d=i*len/n;while(j<cum.length-1&&cum[j]<d)j++;const t=(d-cum[j-1])/(cum[j]-cum[j-1]||1);return [p[j-1][0]+(p[j][0]-p[j-1][0])*t,p[j-1][1]+(p[j][1]-p[j-1][1])*t]});
}
function dft(points){let N=points.length;return Array.from({length:N},(_,k)=>{let r=0,i=0;points.forEach(([x,y],n)=>{let t=-2*Math.PI*k*n/N;r+=x*Math.cos(t)-y*Math.sin(t);i+=x*Math.sin(t)+y*Math.cos(t)});return {r:r/N,i:i/N,k:k>N/2?k-N:k,amp:Math.hypot(r,i)/N}}).sort((a,b)=>b.amp-a.amp)}
function sudokuSolve(arr,limit=1,onStep=null){
 const b=Array.from(arr),solutions=[];let steps=0;const digits=Array.from({length:9},(_,i)=>i+1);
 const peers=(p,q)=>p!==q&&(p/9|0)===(q/9|0)||p!==q&&p%9===q%9||p!==q&&((p/27|0)===(q/27|0)&&(p%9/3|0)===(q%9/3|0));
 const cand=p=>digits.filter(d=>!b.some((v,q)=>v===d&&peers(p,q)));
 if(b.length!==81||b.some((d,p)=>!Number.isInteger(d)||d<0||d>9||d&&b.some((v,q)=>v===d&&peers(p,q))))return {solutions,steps};
 function go(){if(solutions.length>=limit)return;let p=-1,opts=null;for(let i=0;i<81;i++)if(!b[i]){let a=cand(i);if(!a.length)return;if(!opts||a.length<opts.length){p=i;opts=a;if(a.length===1)break}}
  if(p<0){solutions.push(b.slice());return}for(const d of opts){b[p]=d;steps++;onStep?.(p,d);go();if(solutions.length>=limit)return;b[p]=0;onStep?.(p,0)}}
 go();return {solutions,steps};
}
function sudokuPuzzle(seed,holes=42){
 let rand=rng(seed);const sh=a=>{for(let i=a.length-1;i>0;i--){const j=rand()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const perm=sh([1,2,3,4,5,6,7,8,9]),groups=()=>sh([0,1,2]).flatMap(g=>sh([0,1,2]).map(i=>g*3+i)),rows=groups(),cols=groups();
 let b=rows.flatMap(r=>cols.map(c=>perm[(r*3+(r/3|0)+c)%9]));for(const p of sh([...Array(81).keys()])){if(b.filter(x=>!x).length>=holes)break;let old=b[p];b[p]=0;if(sudokuSolve(b,2).solutions.length!==1)b[p]=old}return b;
}
function evolve(pop,optimum,mutation,rand){
 const scored=pop.map(x=>({x,w:Math.exp(-((x-optimum)**2)/.035)+.01}));const sum=scored.reduce((a,b)=>a+b.w,0);
 return pop.map(()=>{let t=rand()*sum,chosen=scored.at(-1).x;for(const a of scored){t-=a.w;if(t<=0){chosen=a.x;break}}return clamp(chosen+(rand()+rand()-1)*mutation,0,1)});
}
function maze(n,seed){
 const w=2*n+1,h=w,grid=new Uint8Array(w*h),rand=rng(seed),order=[],stack=[w+1];grid[w+1]=1;order.push(w+1);
 while(stack.length){const p=stack.at(-1),x=p%w,y=p/w|0,opts=N4.map(([dx,dy])=>[x+2*dx,y+2*dy,dx,dy]).filter(([a,b])=>a>0&&a<w-1&&b>0&&b<h-1&&!grid[b*w+a]);
 if(!opts.length){stack.pop();continue}const [a,b,dx,dy]=opts[rand()*opts.length|0],mid=(y+dy)*w+x+dx,goal=b*w+a;grid[mid]=grid[goal]=1;order.push(mid,goal);stack.push(goal)}
 return {w,h,grid,order,start:w+1,end:(h-2)*w+w-2};
}
function phash(gray){const N=32,vals=[];for(let v=0;v<8;v++)for(let u=0;u<8;u++){if(!u&&!v)continue;let t=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)t+=gray[y*N+x]*Math.cos(Math.PI*(x+.5)*u/N)*Math.cos(Math.PI*(y+.5)*v/N);vals.push(Math.round(t*(u?1:1/Math.sqrt(2))*(v?1:1/Math.sqrt(2))*1e6)/1e6)}
 const sorted=vals.slice().sort((a,b)=>a-b),mid=sorted[31];return vals.map(x=>x>mid?1:0)}
function quantize(pixels,k){
 let boxes=[Array.from({length:pixels.length/4|0},(_,i)=>[pixels[4*i],pixels[4*i+1],pixels[4*i+2]])];
 function stats(b){let min=[255,255,255],max=[0,0,0];for(const p of b)for(let c=0;c<3;c++){min[c]=Math.min(min[c],p[c]);max[c]=Math.max(max[c],p[c])}let r=max.map((m,c)=>m-min[c]);return {range:Math.max(...r),axis:r.indexOf(Math.max(...r))}}
 while(boxes.length<k){let best=-1,score=-1;boxes.forEach((b,i)=>{let s=stats(b).range;if(b.length>1&&s>score){score=s;best=i}});if(best<0||score===0)break;let b=boxes.splice(best,1)[0],axis=stats(b).axis;b.sort((a,b)=>a[axis]-b[axis]);const half=b.length>>1;boxes.push(b.slice(0,half),b.slice(half))}
 let palette=boxes.map(b=>[0,1,2].map(c=>Math.round(b.reduce((a,p)=>a+p[c],0)/b.length)));
 const data=new Uint8ClampedArray(pixels.length);let err=0;for(let i=0;i<pixels.length;i+=4){let best=palette[0],d=Infinity;for(const c of palette){let e=(c[0]-pixels[i])**2+(c[1]-pixels[i+1])**2+(c[2]-pixels[i+2])**2;if(e<d){d=e;best=c}}data[i]=best[0];data[i+1]=best[1];data[i+2]=best[2];data[i+3]=pixels[i+3];err+=d}return {data,palette,mse:err/(pixels.length/4*3)};
}
// Triangle rasterization with depth interpolation; camera remains in front of fixed meshes.
const CUBE=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const CUBE_F=[[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[3,7,6],[3,6,2],[0,4,7],[0,7,3],[1,2,6],[1,6,5]];
const PYR=[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,1.35,0]],PYR_F=[[0,1,2],[0,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]];
function raster(w,h,angle,pitch,shape='Cube',light=true){
 const vertices=shape==='Cube'?CUBE:PYR,faces=shape==='Cube'?CUBE_F:PYR_F,d=new Float32Array(w*h).fill(Infinity),data=new Uint8ClampedArray(w*h*4);
 for(let p=0;p<w*h;p++)data.set([14,18,26,255],p*4);
 const ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(pitch),sb=Math.sin(pitch);
 const v=vertices.map(([x,y,z])=>{let X=x*ca+z*sa,Z=z*ca-x*sa;return [X,y*cb-Z*sb,y*sb+Z*cb+4.3]});
 const scale=Math.min(w,h)*1.34,p=v.map(([x,y,z])=>[w/2+x/z*scale,h/2-y/z*scale,z]);
 const edge=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
 const colors=[[95,202,204],[105,144,240],[231,147,179],[200,177,111],[140,209,145],[186,155,240]];
 for(let f=0;f<faces.length;f++){const [i,j,k]=faces[f],a=p[i],b=p[j],c=p[k],area=edge(a,b,c[0],c[1]);if(Math.abs(area)<1e-5)continue;
  const u=v[j].map((x,n)=>x-v[i][n]),q=v[k].map((x,n)=>x-v[i][n]),normal=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]],len=Math.hypot(...normal)||1;
  let shade=light?clamp(.25+.75*Math.abs((normal[0]*.4+normal[1]*.6-normal[2]*.7)/len),.25,1):.9,col=colors[(f/2|0)%colors.length].map(x=>Math.round(x*shade));
  for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));x++){let l=edge(b,c,x+.5,y+.5)/area,m=edge(c,a,x+.5,y+.5)/area,n=1-l-m;if(Math.min(l,m,n)<-1e-6)continue;let z=1/(l/a[2]+m/b[2]+n/c[2]),idx=y*w+x;if(z<d[idx]){d[idx]=z;data[idx*4]=col[0];data[idx*4+1]=col[1];data[idx*4+2]=col[2];data[idx*4+3]=255}}
 }
 return {data,p,faces,triangles:faces.length};
}
const font=[0xF0,0x90,0x90,0x90,0xF0,0x20,0x60,0x20,0x20,0x70,0xF0,0x10,0xF0,0x80,0xF0,0xF0,0x10,0xF0,0x10,0xF0,0x90,0x90,0xF0,0x10,0x10,0xF0,0x80,0xF0,0x10,0xF0,0xF0,0x80,0xF0,0x90,0xF0,0xF0,0x10,0x20,0x40,0x40,0xF0,0x90,0xF0,0x90,0xF0,0xF0,0x90,0xF0,0x10,0xF0,0xF0,0x90,0xF0,0x90,0x90,0xE0,0x90,0xE0,0x90,0xE0,0xF0,0x80,0x80,0x80,0xF0,0xE0,0x90,0x90,0x90,0xE0,0xF0,0x80,0xF0,0x80,0xF0,0xF0,0x80,0xF0,0x80,0x80];
class Chip8{
 constructor(){this.mem=new Uint8Array(4096);this.v=new Uint8Array(16);this.pixels=new Uint8Array(2048);this.keys=new Uint8Array(16);this.stack=[];this.mem.set(font,0x50);this.pc=0x200;this.i=0;this.dt=this.st=0;this.wait=-1;this.error=''}
 load(bytes){if(bytes.length>3584||!bytes.length)throw Error('ROM must contain 1–3584 bytes.');this.mem.set(bytes,0x200)}
 tick(){if(this.dt)this.dt--;if(this.st)this.st--}
 step(){if(this.error)return false;try{if(this.wait>=0){let k=this.keys.findIndex(x=>x);if(k<0)return false;this.v[this.wait]=k;this.wait=-1;return true}
 if(this.pc<0x200||this.pc>4094)throw Error('Program counter outside ROM memory');const op=this.mem[this.pc]<<8|this.mem[this.pc+1];this.pc+=2;
 const x=op>>8&15,y=op>>4&15,n=op&15,kk=op&255,nnn=op&4095,V=this.v;let a=V[x],b=V[y],ok=true;
 switch(op>>12){case 0:if(op===0x00e0)this.pixels.fill(0);else if(op===0x00ee){if(!this.stack.length)throw Error('Stack underflow');this.pc=this.stack.pop()}else ok=false;break;
 case 1:this.pc=nnn;break;case 2:if(this.stack.length>=16)throw Error('Stack overflow');this.stack.push(this.pc);this.pc=nnn;break;
 case 3:if(a===kk)this.pc+=2;break;case 4:if(a!==kk)this.pc+=2;break;case 5:if(n)ok=false;else if(a===b)this.pc+=2;break;
 case 6:V[x]=kk;break;case 7:V[x]=a+kk;break;
 case 8:{let f=null;switch(n){case 0:V[x]=b;break;case 1:V[x]=a|b;break;case 2:V[x]=a&b;break;case 3:V[x]=a^b;break;case 4:V[x]=a+b;f=a+b>255?1:0;break;case 5:V[x]=a-b;f=a>=b?1:0;break;case 6:V[x]=a>>1;f=a&1;break;case 7:V[x]=b-a;f=b>=a?1:0;break;case 14:V[x]=a<<1;f=a>>7;break;default:ok=false}if(f!==null)V[15]=f;break}
 case 9:if(n)ok=false;else if(a!==b)this.pc+=2;break;case 10:this.i=nnn;break;case 11:this.pc=nnn+V[0];break;case 12:V[x]=(Math.random()*256|0)&kk;break;
 case 13:if(this.i+n>4096)throw Error('Sprite outside memory');V[15]=0;for(let r=0;r<n;r++)for(let c=0;c<8;c++)if(this.mem[this.i+r]&128>>c){const p=((b+r)%32)*64+(a+c)%64;if(this.pixels[p])V[15]=1;this.pixels[p]^=1}break;
 case 14:if(kk===0x9e){if(this.keys[a])this.pc+=2}else if(kk===0xa1){if(!this.keys[a])this.pc+=2}else ok=false;break;
 case 15:switch(kk){case 7:V[x]=this.dt;break;case 10:this.wait=x;break;case 21:this.dt=a;break;case 24:this.st=a;break;case 30:this.i+=a;break;case 41:this.i=0x50+(a&15)*5;break;case 51:if(this.i+2>=4096)throw Error('BCD outside memory');this.mem.set([a/100|0,a/10%10|0,a%10],this.i);break;case 85:case 101:if(this.i+x>=4096)throw Error('Register transfer outside memory');if(kk===85)this.mem.set(V.slice(0,x+1),this.i);else V.set(this.mem.slice(this.i,this.i+x+1));break;default:ok=false}break;
 }if(!ok)throw Error('Unsupported opcode 0x'+op.toString(16).padStart(4,'0'));return true}catch(e){this.error=e.message;return false}}
}
// Original keypad-controlled glyph: waits for hexadecimal key, clears screen, displays that digit.
const CHIP_DEMO=Uint8Array.from([0x00,0xE0,0x60,0x1C,0x61,0x0D,0xF2,0x0A,0x00,0xE0,0xF2,0x29,0xD0,0x15,0x12,0x06]);
const algorithms={huffman,search,resample,dft,sudokuSolve,sudokuPuzzle,evolve,maze,phash,quantize,raster,Chip8,CHIP_DEMO,rng};
if(typeof module==='object'&&module.exports){module.exports=algorithms;return}
if(typeof document==='undefined')return;
const view=document.getElementById('view'),tools=document.getElementById('controls'),status=document.getElementById('demo-status');
const $=(tag,txt='',parent=view)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent.append(e);return e};
function msg(s){if(status)status.textContent=s}
function button(txt,fn,primary=false,parent=tools){let b=$('button',txt,parent);b.type='button';if(primary)b.className='primary';b.onclick=fn;return b}
function select(label,options,fn){let l=$('label',label,tools),s=$('select','',l);for(const o of options)$('option',o,s);s.onchange=()=>fn(s.value);return s}
function range(label,min,max,value,fn,step=1){let l=$('label','',tools),t=$('span',label+': '+value,l),s=$('input','',l);Object.assign(s,{type:'range',min,max,value,step});s.oninput=()=>{t.textContent=label+': '+s.value;fn(+s.value)};return s}
function canvas(w,h,parent=view){let c=$('canvas','',parent);c.width=w;c.height=h;return c}
function paint(c,data){let g=c.getContext('2d'),im=g.createImageData(c.width,c.height);im.data.set(data);g.putImageData(im,0,0)}
function rects(c,w,h,fn){let g=c.getContext('2d'),a=c.width/w,b=c.height/h;for(let y=0;y<h;y++)for(let x=0;x<w;x++){g.fillStyle=fn(y*w+x);g.fillRect(x*a,y*b,a+.1,b+.1)}}
const COL={bg:'#101722',wall:'#343d4b',accent:'#aed99a',visit:'#325a70',path:'#f8cb80',goal:'#ed91ad',text:'#c8d4e3'};
function drawLine(g,points,col,width=2){if(!points.length)return;g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.stroke()}
let animation=0;function cancel(){cancelAnimationFrame(animation);animation=0}
function frame(fn){animation=requestAnimationFrame(fn)}
function pos(c,e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
function demoHuffman(){
 let ta=$('textarea');ta.maxLength=4000;ta.setAttribute('aria-label','Text to compress');ta.value='sift sift sift — the little things add up. the little things add up.';let c=canvas(740,330),pre=$('pre'),tab=$('table');
 function render(){const h=huffman(ta.value),g=c.getContext('2d');g.fillStyle=COL.bg;g.fillRect(0,0,c.width,c.height);tab.replaceChildren();const head=$('tr','',tab);['Byte','Count','Code'].forEach(x=>$('th',x,head));
 for(const [b,f] of [...h.freq].sort((a,b)=>b[1]-a[1]).slice(0,32)){const tr=$('tr','',tab);[b>=32&&b<127?String.fromCharCode(b):'0x'+b.toString(16),String(f),h.codes.get(b)].forEach(x=>$('td',x,tr))}
 if(h.tree){const leaves=h.freq.size;let rank=0;function walk(n,depth){if(n.b!==undefined)return {x:(++rank)/(leaves+1)*c.width,y:33+depth*37,n};let l=walk(n.l,depth+1),r=walk(n.r,depth+1);return {x:(l.x+r.x)/2,y:33+depth*37,n,l,r}}
 const tree=walk(h.tree,0);let maxY=0;function measure(n){maxY=Math.max(maxY,n.y);if(n.l){measure(n.l);measure(n.r)}}measure(tree);let scale=Math.min(1,(c.height-24)/maxY);
 function draw(n){let y=n.y*scale;if(n.l){for(const [child,lab] of [[n.l,'0'],[n.r,'1']]){drawLine(g,[[n.x,y],[child.x,child.y*scale]],COL.visit,1.5);g.fillStyle=COL.path;g.font='10px monospace';g.fillText(lab,(n.x+child.x)/2,(y+child.y*scale)/2);draw(child)}}g.fillStyle=n.l?COL.wall:COL.accent;g.beginPath();g.arc(n.x,y,Math.min(11,Math.max(2,c.width/(leaves+1)/3)),0,Math.PI*2);g.fill();if(leaves<45||n.l&&n.n.f===h.bytes){g.fillStyle=COL.text;g.font='11px monospace';g.fillText(n.n.b===undefined?n.n.f:n.n.b>=33&&n.n.b<127?String.fromCharCode(n.n.b):'·',n.x+4,y-8)}}draw(tree)}
 pre.textContent=h.encoded.slice(0,720)+(h.encoded.length>720?'…':'');msg(h.bytes+' UTF-8 bytes · '+h.bits+' encoded bits ('+Math.ceil(h.bits/8)+' payload bytes)\n'+h.packed+' bytes with frequency header · '+(h.bytes?(100*h.packed/h.bytes).toFixed(1)+'% of original':'empty input'))}
 button('Compress',render,true);button('Repetitive example',()=>{ta.value='ABRACADABRA '.repeat(120);render()});button('Clear',()=>{ta.value='';render()});render();
}
function demoPath(){
 let w=30,h=20,start=w+1,end=w*(h-2)+w-2,grid=new Uint8Array(w*h).fill(1),mode='A*',brush='Wall',c=canvas(750,500),result=null,visible=0;const g=c.getContext('2d');
 function draw(){const vis=new Set(result?.order.slice(0,visible)||[]),path=new Set(result&&visible>=result.order.length?result.path:[]);rects(c,w,h,p=>p===start?COL.accent:p===end?COL.goal:path.has(p)?COL.path:vis.has(p)?COL.visit:!grid[p]?COL.wall:grid[p]>1?'#594638':COL.bg);g.strokeStyle='#ffffff0c';g.lineWidth=1;for(let x=0;x<=w;x++){g.beginPath();g.moveTo(x*c.width/w,0);g.lineTo(x*c.width/w,c.height);g.stroke()}for(let y=0;y<=h;y++){g.beginPath();g.moveTo(0,y*c.height/h);g.lineTo(c.width,y*c.height/h);g.stroke()}}
 function clearResult(){cancel();result=null;visible=0}
 function solve(){clearResult();result=search(w,h,grid,start,end,mode);let t=0;function animate(now){if(now-t>20){visible+=12;t=now;draw()}if(visible<result.order.length)frame(animate);else{draw();msg(mode+' · '+result.order.length+' visited · '+(result.path.length?(result.path.length-1)+' moves · weighted cost '+result.cost:'No route'))}}frame(animate)}
 let drawing=false;function edit(e){let [x,y]=pos(c,e),p=clamp(y/c.height*h|0,0,h-1)*w+clamp(x/c.width*w|0,0,w-1);if(brush==='Start'&&grid[p]&&p!==end)start=p;else if(brush==='Goal'&&grid[p]&&p!==start)end=p;else if(p!==start&&p!==end)grid[p]=brush==='Wall'?0:brush==='Mud'?5:1;clearResult();draw()}
 c.onpointerdown=e=>{drawing=true;c.setPointerCapture(e.pointerId);edit(e)};c.onpointermove=e=>{if(drawing)edit(e)};c.onpointerup=c.onpointercancel=()=>drawing=false;
 select('Algorithm',['A*','BFS','Dijkstra'],v=>{mode=v;clearResult();draw()});select('Brush',['Wall','Mud','Erase','Start','Goal'],v=>brush=v);button('Find path',solve,true);button('Random obstacles',()=>{clearResult();for(let p=0;p<grid.length;p++){let r=Math.random();grid[p]=r<.2?0:r<.35?5:1}grid[start]=grid[end]=1;draw()});button('Clear grid',()=>{clearResult();grid.fill(1);draw();msg('Draw obstacles or choose a weighted mud brush.')});draw();msg('Draw obstacles. Green = start; pink = goal; brown = cost 5.');
}
function demoFourier(){
 const c=canvas(720,470),g=c.getContext('2d');let points=[],coeff=[],trace=[],phase=0,count=24,speed=1,active=false,drawing=false;
 function sampleShape(name){points=Array.from({length:200},(_,i)=>{let t=2*Math.PI*i/200;if(name==='Heart')return [11*16*Math.sin(t)**3,-11*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))];return [170*Math.cos(t)*(1+.35*Math.cos(5*t)),170*Math.sin(t)*(1+.35*Math.cos(5*t))]});start()}
 function draw(){g.fillStyle=COL.bg;g.fillRect(0,0,c.width,c.height);g.save();g.translate(c.width/2,c.height/2);drawLine(g,points,'#536477',1);if(active&&coeff.length){let x=0,y=0;for(const a of coeff.slice(0,count)){const t=2*Math.PI*a.k*phase,r=a.r*Math.cos(t)-a.i*Math.sin(t),i=a.r*Math.sin(t)+a.i*Math.cos(t);g.strokeStyle='#71839588';g.beginPath();g.arc(x,y,a.amp,0,Math.PI*2);g.stroke();drawLine(g,[[x,y],[x+r,y+i]],COL.text,1);x+=r;y+=i}trace.push([x,y]);if(trace.length>1500)trace.shift();drawLine(g,trace,COL.path,2.5);g.fillStyle=COL.accent;g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill()}g.restore()}
 function start(){cancel();const p=resample(points,128);if(!p.length){msg('Draw a longer curve first.');return}coeff=dft(p);phase=0;trace=[];active=true;let last=0;function loop(t){if(t-last>=22){last=t;phase=(phase+.003*speed)%1;draw()}frame(loop)}frame(loop);msg('128 evenly spaced samples · '+count+' largest Fourier terms')}
 c.onpointerdown=e=>{cancel();active=false;drawing=true;points=[];c.setPointerCapture(e.pointerId);let [x,y]=pos(c,e);points.push([x-c.width/2,y-c.height/2]);draw()};c.onpointermove=e=>{if(drawing){let [x,y]=pos(c,e);points.push([x-c.width/2,y-c.height/2]);draw()}};c.onpointerup=c.onpointercancel=()=>{if(drawing){drawing=false;start()}};
 range('Epicycles',1,128,count,v=>{count=v;trace=[];msg('128 samples · '+count+' terms')});range('Speed',.25,3,speed,v=>speed=v,.25);button('Heart',()=>sampleShape('Heart'));button('Flower',()=>sampleShape('Flower'));button('Pause / resume',()=>{if(active){active=false;cancel();msg('Paused')}else start()});button('Clear drawing',()=>{cancel();active=false;points=[];trace=[];draw()});sampleShape('Heart')
}
function demoSudoku(){
 let seed=Date.now(),holes=42,original=[],cells=[],board=$('div');board.className='sudoku-grid';let solving=false;
 function valid(b,i){return !b[i]||!b.some((x,j)=>i!==j&&x===b[i]&&((i/9|0)===(j/9|0)||i%9===j%9||(i/27|0)===(j/27|0)&&(i%9/3|0)===(j%9/3|0)))}
 function read(){return cells.map(c=>+c.value||0)}function check(){let b=read();cells.forEach((c,i)=>c.classList.toggle('conflict',!valid(b,i)));return b.every((x,i)=>valid(b,i))}
 function build(){cancel();solving=false;original=sudokuPuzzle(seed++,holes);board.replaceChildren();cells=original.map((x,i)=>{let c=$('input','',board);c.type='text';c.inputMode='numeric';c.maxLength=1;c.setAttribute('aria-label','Row '+(1+(i/9|0))+', column '+(1+i%9));c.value=x||'';c.readOnly=!!x;c.className=(x?'given ':'')+(i%9===2||i%9===5?'block-right ':'')+((i/9|0)===2||(i/9|0)===5?'block-bottom':'');c.oninput=()=>{cancel();solving=false;c.value=c.value.replace(/[^1-9]/g,'').slice(-1);check();if(read().every(Boolean)&&check())msg('Solved!')};return c});msg(original.filter(x=>!x).length+' blanks · unique solution')}
 function solve(){cancel();if(!check()){msg('Resolve highlighted conflicts first.');return}let events=[],r=sudokuSolve(read(),1,(p,d)=>{if(events.length<40000)events.push([p,d])});if(!r.solutions.length){msg('No solution for these entries.');return}solving=true;let i=0;function step(){if(!solving)return;for(let n=0;n<4&&i<events.length;n++,i++){const [p,d]=events[i];cells[p].value=d||''}if(i<events.length)frame(step);else{r.solutions[0].forEach((d,p)=>cells[p].value=d);solving=false;check();msg('Solved · '+r.steps+' candidate assignments')}}frame(step)}
 select('Difficulty',['Medium','Easy','Hard'],v=>{holes=v==='Easy'?32:v==='Hard'?50:42;build()});button('New puzzle',build,true);button('Solve animation',solve);button('Check',()=>msg(check()?(read().every(Boolean)?'Solved!':'No conflicts so far.'):'Highlighted entries conflict.'));button('Reset entries',()=>{cancel();solving=false;cells.forEach((c,i)=>c.value=original[i]||'');check();msg('Reset to original puzzle.')});build()
}
function demoEvolution(){
 const c=canvas(720,420),g=c.getContext('2d');let pop=[],opt=.75,mut=.15,n=140,generation=0,history=[],running=false,last=0,rand=rng(Date.now());
 function reset(){cancel();running=false;pop=Array.from({length:n},()=>rand());generation=0;history=[];draw()}
 function step(){pop=evolve(pop,opt,mut,rand);generation++;history.push(pop.reduce((a,b)=>a+b,0)/pop.length);if(history.length>100)history.shift();draw()}
 function draw(){g.fillStyle=COL.bg;g.fillRect(0,0,c.width,c.height);const bins=Array(24).fill(0);for(const x of pop)bins[Math.min(23,x*24|0)]++;let max=Math.max(1,...bins);g.fillStyle=COL.text;g.font='14px monospace';g.fillText('TRAIT DISTRIBUTION',12,25);g.fillText('MEAN TRAIT OVER TIME',12,258);for(let i=0;i<24;i++){g.fillStyle='hsl('+(i*10+40)+' 48% 55%)';let h=bins[i]/max*175;g.fillRect(12+i*29,224-h,24,h)}drawLine(g,[[12+opt*696,35],[12+opt*696,230]],COL.path,2);drawLine(g,history.map((x,i)=>[12+i/99*696,400-x*120]),COL.accent,2);let mean=pop.reduce((a,b)=>a+b,0)/pop.length;msg('Generation '+generation+' · '+pop.length+' organisms · mean '+mean.toFixed(3)+' · optimum '+opt.toFixed(2))}
 function loop(t){if(!running)return;if(t-last>100){last=t;step()}frame(loop)}
 let run=button('Run / pause',()=>{running=!running;cancel();if(running)frame(loop)},true);button('Step generation',()=>{if(!running)step()});button('Reset population',reset);range('Environmental optimum',0,1,opt,v=>{opt=v;draw()},.01);range('Mutation',0,.6,mut,v=>mut=v,.01);range('Population',40,300,n,v=>{n=v;reset()},10);reset();
}
function demoMaze(){
 let n=15,seed=Date.now(),m,visible=0,path=[],c=canvas(600,600);
 function draw(){let carved=new Set(m.order.slice(0,visible)),route=new Set(path);rects(c,m.w,m.h,p=>p===m.start?COL.accent:p===m.end?COL.goal:route.has(p)?COL.path:carved.has(p)?COL.bg:COL.wall)}
 function generate(animate=true){cancel();m=maze(n,seed++);path=[];visible=animate?1:m.order.length;draw();if(!animate){msg('Perfect maze · '+n+' × '+n+' cells');return}function loop(){visible+=Math.max(4,n);draw();if(visible<m.order.length)frame(loop);else msg('Generated '+n+' × '+n+' maze')}frame(loop)}
 button('Generate',()=>generate(),true);range('Cells per side',5,30,n,v=>{n=v;generate(false)});button('Solve',()=>{cancel();visible=m.order.length;let r=search(m.w,m.h,m.grid,m.start,m.end,'BFS'),i=0;function loop(){path=r.path.slice(0,i+=3);draw();if(i<r.path.length)frame(loop);else msg('Shortest route: '+(r.path.length-1)+' passages')}frame(loop)});button('Hide solution',()=>{cancel();visible=m.order.length;path=[];draw()});generate(false)
}
function demoRaster(){
 let c=canvas(400,300),g=c.getContext('2d'),angle=.6,pitch=.4,shape='Cube',lighting=true,wire=false,spin=false,last=0;
 function draw(){let r=raster(c.width,c.height,angle,pitch,shape,lighting);paint(c,r.data);if(wire)for(let f of r.faces)drawLine(g,[...f.map(i=>r.p[i].slice(0,2)),r.p[f[0]].slice(0,2)],COL.text,.9);msg(r.triangles+' triangles · '+c.width+'×'+c.height+' software pixels · depth buffer active')}
 function loop(t){if(!spin)return;if(t-last>35){angle+=.025;last=t;draw()}frame(loop)}
 select('Mesh',['Cube','Pyramid'],v=>{shape=v;draw()});range('Yaw',0,628,60,v=>{angle=v/100;draw()});range('Pitch',-157,157,40,v=>{pitch=v/100;draw()});button('Rotate / pause',()=>{spin=!spin;cancel();if(spin)frame(loop)},true);button('Wireframe overlay',()=>{wire=!wire;draw()});button('Lighting on / off',()=>{lighting=!lighting;draw()});button('Save PNG',()=>{const a=document.createElement('a');a.download='raster.png';a.href=c.toDataURL('image/png');a.click()});draw()
}
function demoChip(){
 const c=canvas(640,320);c.classList.add('chip-display');const g=c.getContext('2d');let cpu=new Chip8(),rom=CHIP_DEMO,speed=600,playing=false,lag=0,prev=0,tickLag=0;cpu.load(rom);
 function draw(){g.fillStyle='#0d1614';g.fillRect(0,0,c.width,c.height);g.fillStyle='#b5dc99';for(let p=0;p<2048;p++)if(cpu.pixels[p])g.fillRect(p%64*10,(p/64|0)*10,10,10);msg('PC 0x'+cpu.pc.toString(16).padStart(3,'0')+' · I 0x'+cpu.i.toString(16)+' · DT '+cpu.dt+' · '+(cpu.error|| (cpu.wait>=0?'Waiting for key':'Ready')))}
 function run(t){if(!playing)return;let dt=prev?Math.min(50,t-prev):0;prev=t;lag+=dt*speed/1000;tickLag+=dt;while(tickLag>=1000/60){cpu.tick();tickLag-=1000/60}for(let i=0;i<Math.min(200,Math.floor(lag));i++){cpu.step()}lag-=Math.floor(lag);draw();if(cpu.error){playing=false;return}frame(run)}
 function reset(){cancel();cpu=new Chip8();cpu.load(rom);prev=lag=tickLag=0;playing=false;draw()}
 button('Run / pause',()=>{playing=!playing;cancel();prev=0;if(playing)frame(run)},true);button('Step opcode',()=>{playing=false;cancel();cpu.step();draw()});button('Reset',reset);button('Original keypad demo',()=>{rom=CHIP_DEMO;reset();msg('Press Run and tap a hexadecimal key to display its digit.')});
 range('Instructions/sec',60,1800,speed,v=>speed=v,60);let label=$('label','Load local .ch8 ROM',tools),file=$('input','',label);file.type='file';file.accept='.ch8,.rom,.bin';file.onchange=async()=>{try{if(!file.files[0])return;let f=file.files[0];if(f.size>3584||f.size===0)throw Error('Choose a ROM of 1–3584 bytes.');rom=new Uint8Array(await f.arrayBuffer());reset()}catch(e){msg(e.message)}};
 const keys=$('div','',tools);keys.className='chip-keys';const map={'1':1,'2':2,'3':3,'4':12,'q':4,'w':5,'e':6,'r':13,'a':7,'s':8,'d':9,'f':14,'z':10,'x':0,'c':11,'v':15},buttons={};
 function key(k,on){cpu.keys[k]=+on;buttons[k]?.classList.toggle('active',on)}
 for(const k of [1,2,3,12,4,5,6,13,7,8,9,14,10,0,11,15]){const b=button(k.toString(16).toUpperCase(),()=>{},false,keys);buttons[k]=b;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key(k,true)};b.onpointerup=b.onpointercancel=()=>key(k,false);b.onclick=()=>{if(cpu.wait>=0){key(k,true);cpu.step();key(k,false);draw()}}}
 document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey||!Object.prototype.hasOwnProperty.call(map,e.key.toLowerCase()))return;e.preventDefault();key(map[e.key.toLowerCase()],true)});document.addEventListener('keyup',e=>{if(Object.prototype.hasOwnProperty.call(map,e.key.toLowerCase()))key(map[e.key.toLowerCase()],false)});root.addEventListener('blur',()=>{for(let k=0;k<16;k++)key(k,false)});
 reset();msg('Original keypad demo · Run, then tap a hexadecimal key. Classic CHIP-8; no external ROMs included.')
}
function sampleImage(c,variant=0){let g=c.getContext('2d'),w=c.width,h=c.height;const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,variant?'#644b90':'#405c85');grad.addColorStop(1,variant?'#e9a285':'#e4ad7e');g.fillStyle=grad;g.fillRect(0,0,w,h);g.fillStyle='#f6dba2';g.beginPath();g.arc(w*.72,h*.27,w*.13,0,Math.PI*2);g.fill();for(let k=0;k<3;k++){g.fillStyle=['#657d8c','#315664','#23383b'][k];g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=2)g.lineTo(x,h*(.48+k*.14)+h*.09*Math.sin(x/w*12+k+variant*.12));g.lineTo(w,h);g.fill()}}
function imageInput(label,c,fn){let l=$('label',label,tools),i=$('input','',l);i.type='file';i.accept='image/*';i.onchange=()=>{let file=i.files[0];if(!file)return;if(file.size>30*1024*1024){msg('Select an image smaller than 30 MB.');return}let url=URL.createObjectURL(file),img=new Image();img.onload=()=>{try{let g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);let s=Math.min(c.width/img.width,c.height/img.height);g.drawImage(img,(c.width-img.width*s)/2,(c.height-img.height*s)/2,img.width*s,img.height*s);fn()}finally{URL.revokeObjectURL(url)}};img.onerror=()=>{URL.revokeObjectURL(url);msg('Cannot decode this image.')};img.src=url};return i}
function pair(){let row=$('div');row.className='image-pair';return ['Original','Result'].map(t=>{let b=$('div','',row);$('p',t,b);return canvas(256,256,b)})}
function demoPhash(){let [a,b]=pair();b.previousElementSibling.textContent='Comparison';let source=a.previousElementSibling;source.textContent='Image A';let result=$('pre');
 function hash(c){let tmp=document.createElement('canvas');tmp.width=tmp.height=32;let g=tmp.getContext('2d');g.drawImage(c,0,0,32,32);let d=g.getImageData(0,0,32,32).data;return phash(Array.from({length:1024},(_,i)=>.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2]))}
 function compare(){let x=hash(a),y=hash(b),dist=x.reduce((s,v,i)=>s+(v!==y[i]),0);result.textContent='A  '+x.join('')+'\nB  '+y.join('')+'\n   '+x.map((v,i)=>v===y[i]?'·':'^').join('');msg('Hamming distance '+dist+' / 63 · '+(100*(63-dist)/63).toFixed(1)+'% matching bits (not a probability)')}
 imageInput('Image A',a,compare);imageInput('Image B',b,compare);button('Compare',compare,true);button('Copy A to B',()=>{b.getContext('2d').drawImage(a,0,0);compare()});button('Sample pair',()=>{sampleImage(a,0);sampleImage(b,1);compare()});sampleImage(a,0);sampleImage(b,1);compare()
}
function demoQuantize(){const [a,b]=pair();let k=8,sw=$('div');sw.className='swatches';function apply(){let pix=a.getContext('2d').getImageData(0,0,a.width,a.height).data,r=quantize(pix,k);paint(b,r.data);sw.replaceChildren();r.palette.forEach(rgb=>{let s=$('span','',sw);s.style.background='rgb('+rgb.join(',')+')';s.title=rgb.join(',')});msg(r.palette.length+' palette colours · mean squared RGB error '+r.mse.toFixed(1))}
 imageInput('Choose a local image',a,apply);range('Palette size',2,32,k,v=>k=v);button('Quantize',apply,true);button('Sample',()=>{sampleImage(a);apply()});button('Save PNG',()=>{const x=document.createElement('a');x.download='quantized.png';x.href=b.toDataURL('image/png');x.click()});sampleImage(a);apply()
}
const demos={huffman:demoHuffman,pathfinder:demoPath,fourier:demoFourier,sudoku:demoSudoku,evolution:demoEvolution,chip8:demoChip,maze:demoMaze,raster:demoRaster,phash:demoPhash,quantize:demoQuantize};
function preview(c,kind){
 let g=c.getContext('2d'),w=c.width,h=c.height;g.fillStyle=COL.bg;g.fillRect(0,0,w,h);
 if(kind==='maze'){let m=maze(11,77),r=search(m.w,m.h,m.grid,m.start,m.end,'BFS'),p=new Set(r.path);rects(c,m.w,m.h,i=>p.has(i)?COL.path:m.grid[i]?COL.bg:COL.wall)}
 else if(kind==='pathfinder'){let a=new Uint8Array(24*13).fill(1),rand=rng(59);for(let i=0;i<a.length;i++)if(rand()<.23)a[i]=0;a[25]=a[286]=1;let r=search(24,13,a,25,286,'A*'),p=new Set(r.path),s=new Set(r.order);rects(c,24,13,i=>p.has(i)?COL.path:s.has(i)?COL.visit:a[i]?COL.bg:COL.wall)}
 else if(kind==='raster'){paint(c,raster(w,h,.6,.5,'Cube').data)}
 else if(kind==='fourier'){const pts=Array.from({length:120},(_,i)=>{let t=i*Math.PI/60;return [w/2+100*Math.cos(t)*(1+.35*Math.cos(5*t)),h/2+80*Math.sin(t)*(1+.35*Math.cos(5*t))]});drawLine(g,pts,COL.path,3);[35,58,95].forEach((r,i)=>{g.strokeStyle=COL.visit;g.beginPath();g.arc(250+i*13,130-i*5,r,0,Math.PI*2);g.stroke()})}
 else if(kind==='sudoku'){let b=sudokuPuzzle(42,42);g.font='19px monospace';g.textAlign='center';for(let i=0;i<81;i++){let x=123+i%9*26,y=13+(i/9|0)*26;g.fillStyle=b[i]?COL.wall:COL.bg;g.fillRect(x,y,25,25);g.fillStyle=COL.accent;if(b[i])g.fillText(b[i],x+12,y+20)}}
 else if(kind==='huffman'){function node(x,y,label){g.fillStyle=COL.accent;g.beginPath();g.arc(x,y,18,0,7);g.fill();g.fillStyle=COL.bg;g.font='13px monospace';g.textAlign='center';g.fillText(label,x,y+4)}drawLine(g,[[80,200],[150,110],[240,45],[330,110],[400,200]],COL.visit,3);drawLine(g,[[220,200],[150,110]],COL.visit,3);drawLine(g,[[290,200],[330,110]],COL.visit,3);[[240,45,'12'],[150,110,'5'],[330,110,'7'],[80,200,'A'],[220,200,'B'],[290,200,'C'],[400,200,'D']].forEach(p=>node(...p))}
 else if(kind==='evolution'){let pop=Array.from({length:180},()=>Math.random()),r=rng(42);for(let j=0;j<7;j++)pop=evolve(pop,.7,.35,r);let bins=Array(24).fill(0);for(let x of pop)bins[Math.min(23,x*24|0)]++;bins.forEach((v,i)=>{g.fillStyle='hsl('+(i*10+40)+' 48% 55%)';g.fillRect(i*20+2,h-10-v/Math.max(...bins)*230,16,v/Math.max(...bins)*230)})}
 else if(kind==='chip8'){const cpu=new Chip8();cpu.load(CHIP_DEMO);for(let i=0;i<6;i++)cpu.step();cpu.keys[10]=1;for(let i=0;i<4;i++)cpu.step();g.fillStyle=COL.accent;g.font='90px monospace';g.textAlign='center';g.fillText('CHIP-8',w/2,h/2+27);g.font='14px monospace';g.fillText('64 × 32',w/2,h-30)}
 else{sampleImage(c);if(kind==='quantize'){let tmp=document.createElement('canvas');tmp.width=120;tmp.height=65;let tg=tmp.getContext('2d');tg.drawImage(c,0,0,120,65);let d=tg.getImageData(0,0,120,65),r=quantize(d.data,6);paint(tmp,r.data);g.drawImage(tmp,60,0,60,65,w/2,0,w/2,h)}else{g.fillStyle='#172333c9';g.fillRect(0,h-44,w,44);g.fillStyle=COL.accent;g.font='15px monospace';g.fillText('101001 · 101011 · 63 bits',18,h-16)}}
}
document.querySelectorAll('[data-code-preview]').forEach(c=>preview(c,c.dataset.codePreview));const project=document.querySelector('[data-project]')?.dataset.project;if(project&&demos[project])demos[project]();
root.addEventListener('pagehide',cancel);
})(typeof globalThis!=='undefined'?globalThis:this);
