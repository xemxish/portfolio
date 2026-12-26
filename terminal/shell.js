/* A deliberately virtual, browser-only shell. No real filesystem, network or code execution. */
(function(root){
'use strict';
const baseFiles={
 '/':{dir:true,url:'../'},
 '/projects':{dir:true,url:'../projects/'},
 '/projects/sift':{dir:true,url:'../sift/'},
 '/projects/sift/README.md':{text:'sift. v0.9.9.7 Stability — offline photo and video review, Smart Sift, Flow, eight themes. Android 9+.'},
 '/projects/sift-legacy':{dir:true,url:'../sift-legacy/'},
 '/projects/sift-legacy/README.md':{text:'sift. legacy v1.0 Revival — 127.4 KB, manual offline gallery review, Android 4.0–9, nine lightweight themes. Separate package.'},
 '/projects/purgatori.txt':{text:'Purgatori — a concept exploring responsible AI-content identification. Not released.'},
 '/projects/xemx.in.txt':{text:'xemx.in — an active portfolio and playground.'},
 '/lab':{dir:true,url:'../lab/'},
 '/lab/gravity':{dir:true,url:'../lab/gravity/'},
 '/lab/pixel':{dir:true,url:'../lab/pixel/'},
 '/lab/life':{dir:true,url:'../lab/life/'},
 '/lab/fractal':{dir:true,url:'../lab/fractal/'},
 '/lab/particles':{dir:true,url:'../lab/particles/'},
 '/home':{dir:true},
 '/home/guest':{dir:true},
 '/home/guest/README.txt':{text:'Welcome to xemx.in. Try ls /, cd /projects, open sift, open sift-legacy, or theme list.'},
 '/home/guest/.secret':{text:'You found a hidden file. Curiosity is a useful habit.'},
 '/about.txt':{text:'xemx. — i just like doing stuff a lot'},
 '/terminal':{dir:true,url:'../terminal/'},
 '/etc':{dir:true},
 '/etc/os-release':{text:'NAME="xemxOS"\nPRETTY_NAME="xemxOS (Arch-inspired virtual shell)"\nID=xemx\nVERSION=2.0'},
 '/etc/motd':{text:'Make things. Break expectations. Keep learning.'}
};
const themes={whimsy:[],glass:['classic','liquid'],mono:[],bloom:['day','night'],nocturne:[],analog:['daylight','darkroom'],heartbreak:[],afterglow:[]};
const docs={help:'help [command] — list commands or show help',man:'man <command> — command reference',ls:'ls [-a] [path] — list files',pwd:'pwd — current directory',cd:'cd [path] — change virtual directory',cat:'cat <file> — display a virtual file',echo:'echo <text> — print text',tree:'tree [path] — directory tree',open:'open <home|projects|sift|sift-legacy|lab|terminal|path> — open a local page',theme:'theme [list|name [variant]] — change appearance',history:'history — show command history',clear:'clear — clear terminal output',whoami:'whoami — virtual user',uname:'uname [-a] — virtual system',neofetch:'neofetch — virtual system info',date:'date — local date and time',fortune:'fortune — a small surprise',sudo:'sudo — virtual shell has no elevated access',exit:'exit — return to homepage',pacman:'pacman — virtual package manager',arch:'arch — a familiar greeting'};
const aliases={home:'/',projects:'/projects',sift:'/projects/sift','sift-legacy':'/projects/sift-legacy',legacy:'/projects/sift-legacy',lab:'/lab',terminal:'/terminal',gravity:'/lab/gravity',pixel:'/lab/pixel',life:'/lab/life',fractal:'/lab/fractal',particles:'/lab/particles'};
const home='/home/guest', appNames=['nano','vim','ranger','nnn','cmatrix','cava','btop','snake'], tools=[...appNames,'fastfetch','tree','fortune'];
Object.assign(docs,{
 fastfetch:'fastfetch — ASCII virtual system information', nano:'nano [file] — edit a virtual text file',
 vim:'vim [file] — basic modal editor', ranger:'ranger [path] — three-column browser', nnn:'nnn [path] — compact file manager',
 cmatrix:'cmatrix — animated terminal rain', cava:'cava — real Sift OST spectrum', btop:'btop — simulated resource monitor',
 snake:'snake — play Snake', ssh:'ssh sift — enter the local Sift shell',
 mkdir:'mkdir <path> — create a folder in your home', touch:'touch <file> — create a text file',
 rm:'rm [-r] <path> — remove a virtual file/folder', mv:'mv <from> <to> — move or rename',
 cp:'cp <from> <to> — copy a virtual file or folder', grep:'grep <text> <file> — find matching lines',
 pacman:'pacman -S <utility> | -R <utility> | -Q — virtual packages',
 echo:'echo <text> [> file | >> file] — print or write text'
});
const validPath=p=>typeof p==='string'&&p.length<=240&&p.startsWith(home+'/')&&p.split('/').every(x=>x!=='.'&&x!=='..'&&!/[\x00-\x1f\x7f'"]/.test(x))&&p.split('/').slice(1).every(Boolean);
const name=p=>p.split('/').pop(), parent=p=>p.slice(0,p.lastIndexOf('/'))||'/';
const writable=p=>validPath(p);

function createShell(opts={}){
 const store=opts.storage, key='xemx-terminal-fs-v2', pkgKey='xemx-terminal-packages-v2';
 const files=Object.assign(Object.create(null),baseFiles);
 let cwd=home,prev=home,history=[],remote=false,localCwd=home,installed=new Set(tools);
 let warning='';
 try{
  const raw=store?.getItem(key);
  if(raw){const data=JSON.parse(raw);if(!Array.isArray(data)||data.length>250)throw Error('invalid');
   const restored=Object.create(null);
   for(const [p,n] of data){if(!validPath(p)||!n||!(n.dir===true||typeof n.text==='string'&&n.text.length<=24000))throw Error('invalid');restored[p]=n.dir?{dir:true}:{text:n.text}}
   for(const p of Object.keys(restored))if(parent(p)!==home&&!restored[parent(p)]?.dir)throw Error('invalid parent');
   if(JSON.stringify(data).length>500000)throw Error('size');
   for(const p of Object.keys(files))if(writable(p))delete files[p];
   Object.assign(files,restored);
  }
  const packages=JSON.parse(store?.getItem(pkgKey)||'null');if(Array.isArray(packages))installed=new Set(packages.filter(p=>tools.includes(p)));
 }catch{warning='Saved terminal data could not be read; using defaults.'}
 function commit(next){const entries=Object.entries(next).filter(([p])=>writable(p));const data=JSON.stringify(entries);
  if(entries.length>250||data.length>500000)throw Error('Virtual storage limit reached (250 entries / 500 KB).');
  if(store)try{store.setItem(key,data)}catch{throw Error('Unable to save: browser storage is unavailable or full.')}
  for(const p of Object.keys(files))delete files[p];Object.assign(files,next);
 }
 function mutate(fn){try{const next=Object.assign(Object.create(null),files);fn(next);commit(next);return {text:'Saved.'}}catch(e){return {text:e.message,error:true}}}
 function checkDest(next,p){if(!writable(p))throw Error('Only /home/guest is writable.');if(!next[parent(p)]?.dir)throw Error('Parent directory does not exist.')}
 function write(p,t,append=false){p=resolve(p);return mutate(next=>{checkDest(next,p);if(next[p]?.dir)throw Error('Is a directory.');const v=(append?(next[p]?.text||''):'')+String(t);if(v.length>24000)throw Error('Text file limit: 24,000 characters.');next[p]={text:v}})}
 function mkdir(p){p=resolve(p);return mutate(next=>{checkDest(next,p);if(next[p])throw Error('Already exists.');next[p]={dir:true}})}
 function remove(p,recursive=false){p=resolve(p);return mutate(next=>{if(!writable(p)||!next[p])throw Error('Cannot remove this path.');if(cwd===p||cwd.startsWith(p+'/'))throw Error('Cannot remove current directory.');if(next[p].dir&&!recursive)throw Error('Directory: use rm -r.');for(const k of Object.keys(next))if(k===p||k.startsWith(p+'/'))delete next[k]})}
 function transfer(from,to,move=false){from=resolve(from);to=resolve(to);return mutate(next=>{if(from==='/'||!next[from]||move&&!writable(from))throw Error('Source unavailable or read-only.');if(next[to]?.dir)to=resolve(to+'/'+name(from));checkDest(next,to);if(next[to]||to===from||to.startsWith(from+'/'))throw Error('Destination exists or is inside source.');if(move&&(cwd===from||cwd.startsWith(from+'/')))throw Error('Cannot move current directory.');for(const k of Object.keys(next))if(k===from||k.startsWith(from+'/')){let dest=to+k.slice(from.length);if(!validPath(dest))throw Error('Invalid destination.');const n=next[k];next[dest]=n.dir?{dir:true}:{text:n.text||''};if(move)delete next[k]}})}
 function packages(args){const flag=args[0],names=args.slice(1);if(!flag||flag==='-Q'||flag==='-Ss')return {text:(flag==='-Ss'?tools:[...installed]).join('\n')||'No virtual utilities installed.'};
  if(!['-S','-R'].includes(flag)||!names.length||names.some(n=>!tools.includes(n)))return {error:true,text:docs.pacman+'\nAvailable: '+tools.join(', ')};
  const next=new Set(installed);names.forEach(n=>flag==='-S'?next.add(n):next.delete(n));try{store?.setItem(pkgKey,JSON.stringify([...next]));installed=next;return {text:(flag==='-S'?'Installed: ':'Removed: ')+names.join(', ')+' (virtual only).'}}catch{return {error:true,text:'Could not save package state.'}}
 }

 function resolve(input=''){let p=input||cwd;if(p==='~'||p.startsWith('~/'))p=home+p.slice(1);if(!p.startsWith('/'))p=cwd+'/'+p;let stack=[];for(const s of p.split('/')){if(s==='..')stack.pop();else if(s&&s!=='.')stack.push(s)}return '/'+stack.join('/')}
 function children(path,hidden=false){const prefix=path==='/'?'/':path+'/';return Object.keys(files).filter(p=>p.startsWith(prefix)&&p!==path&&!p.slice(prefix.length).includes('/')&&(hidden||!p.slice(prefix.length).startsWith('.'))).sort()}
 function run(line){line=line.trim();if(!line)return {};history.push(line);history=history.slice(-100);
 const tokens=line.match(/"[^"]*"|'[^']*'|[^\s]+/g)||[],cmd=tokens.shift().toLowerCase(),args=tokens.map(s=>s.replace(/^(['"])(.*)\1$/,'$2')),arg=args[0];const out=text=>({text}),err=text=>({text,error:true});
 const p=resolve(arg);let node=files[p];
 if(tools.includes(cmd)&&!installed.has(cmd))return err(cmd+': not installed. Try pacman -S '+cmd);
 if(appNames.includes(cmd)){
 if(['nano','vim'].includes(cmd)&&node?.dir&&arg)return err('Is a directory.');
 if(['ranger','nnn'].includes(cmd)&&!node?.dir)return err('Not a directory.');
 return {app:cmd,path:arg?p:(['nano','vim'].includes(cmd)?home+'/untitled.txt':cwd)};}

 switch(cmd){
 case 'help':case 'man':return out(arg?(docs[arg]||'No manual entry for '+arg):Object.values(docs).join('\n'));
 case 'pwd':return out(cwd);
 case 'ls':{const a=args.includes('-a')||args.includes('-la')||args.includes('-al');const q=resolve(args.find(s=>!s.startsWith('-')));if(!files[q])return err('ls: no such file or directory');return out(files[q].dir?children(q,a).map(x=>x.split('/').pop()+(files[x].dir?'/':'')).join('  '):q.split('/').pop())}
 case 'cd':{const q=arg==='-'?prev:resolve(arg||home);if(!files[q]?.dir)return err('cd: not a directory: '+(arg||''));prev=cwd;cwd=q;return {}}
 case 'cat':if(!arg)return err('usage: cat <file>');return node&&!node.dir?out(node.text):err('cat: '+arg+': '+(node?'is a directory':'no such file'));
 case 'tree':{if(!node?.dir)return err('tree: not a directory');const lines=[p];function walk(q,prefix){const items=children(q);items.forEach((x,i)=>{const last=i===items.length-1;lines.push(prefix+(last?'└── ':'├── ')+x.split('/').pop()+(files[x].dir?'/':''));if(files[x].dir)walk(x,prefix+(last?'    ':'│   '))})}walk(p,'');return out(lines.join('\n'))}
 case 'echo':{const i=args.findIndex(x=>x==='>'||x==='>>');if(i<0)return out(args.join(' '));if(i!==args.length-2)return err(docs.echo);return write(args[i+1],args.slice(0,i).join(' ')+'\n',args[i]==='>>')}
 case 'mkdir':return arg?mkdir(arg):err(docs.mkdir);
 case 'touch':return !arg?err(docs.touch):node?node.dir?err('Is a directory.'):out('Exists.'):write(arg,'');
 case 'rm':{const target=args.find(a=>!a.startsWith('-'));return target?remove(target,args.includes('-r')):err(docs.rm)}
 case 'mv':case 'cp':return args.length===2?transfer(arg,args[1],cmd==='mv'):err(docs[cmd]);
 case 'grep':{const n=files[resolve(args[1])];return args.length===2&&n&&!n.dir?out(n.text.split('\n').filter(l=>l.includes(arg)).join('\n')):err(docs.grep)}
 case 'ssh':if(arg!=='sift')return err('Only the virtual host sift is available.');if(remote)return out('Already in sift.');localCwd=cwd;cwd='/projects/sift';remote=true;return out('Connected to sift (local simulation). Try ls, cat README.md or open sift. Type exit to return.');

 case 'open':{if(!arg)return err(docs.open);const q=aliases[arg]||resolve(arg);return files[q]?.url?{text:'Opening '+q+'…',url:files[q].url}:err('open: no linked page: '+arg)}
 case 'exit':if(remote){remote=false;cwd=files[localCwd]?.dir?localCwd:home;return out('Returned to xemx.')}return {url:'../',text:'logout'};
 case 'theme':{if(!arg)return out('Current theme: '+(opts.getTheme?.()||'whimsy')+'\n'+docs.theme);if(arg==='list')return out(Object.entries(themes).map(([k,v])=>k+(v.length?' ('+v.join(', ')+')':'')).join('\n'));const id=arg.toLowerCase(),v=args[1]?.toLowerCase();if(!Object.prototype.hasOwnProperty.call(themes,id)||v&&!themes[id].includes(v))return err('Unknown theme or variant. Try theme list');const result=opts.setTheme?.(id,v);return result===false?err('That variant is unavailable in this browser.'):out('Theme: '+id+(v?' / '+v:''))}
 case 'history':return out(history.map((x,i)=>String(i+1).padStart(3)+'  '+x).join('\n'));
 case 'clear':return {clear:true};
 case 'whoami':return out('guest');
 case 'uname':return out(arg==='-a'?'xemxOS browser virtual-shell 2.0 (Arch-inspired)':'xemxOS');
 case 'fastfetch':case 'neofetch':return out('       /\\       guest@'+(remote?'sift':'xemx')+'\n      /  \\      OS: xemxOS 2.0 (virtual)\n     / /\\ \\     Shell: browser-js\n    / /  \\ \\    Theme: '+(opts.getTheme?.()||'whimsy')+'\n   /_/    \\_\\   Filesystem: persistent virtual\n                 Packages: '+installed.size+' virtual utilities');
 case 'date':return out(new Date().toLocaleString());
 case 'fortune':return out(['The best project is the one you actually finish.','There is always another way to look at a problem.','Less, but better.','A question is a door, not a destination.','Attention is the beginning of understanding.','Choose curiosity over certainty.'][Math.floor(Math.random()*6)]);
 case 'arch':return out('I use Arch, btw.');
 case 'sudo':return err('Nice try. This virtual terminal has no elevated access.');
 case 'pacman':return packages(args);
 default:return err(cmd+': command not found. Type help.');
 }}
 function complete(line){
 const m=line.match(/(?:^|\s)(?:"[^"]*|'[^']*|[^\s]*)$/);const raw=m?m[0].trimStart():'',before=line.slice(0,line.length-raw.length);
 let prefix=raw.replace(/^['"]/,''),parts=before.trim().split(/\s+/),choices=[];
 if(!before.trim())choices=Object.keys(docs);
 else if(parts[0]==='theme')choices=parts.length===1?['list',...Object.keys(themes)]:(themes[parts[1]]||[]);
 else if(['help','man'].includes(parts[0]))choices=Object.keys(docs);
 else if(parts[0]==='pacman')choices=parts.length===1?['-S','-R','-Q','-Ss']:tools;
 else if(parts[0]==='ssh')choices=['sift'];
 else if(['ls','cd','cat','open','tree','nano','vim','ranger','nnn','mkdir','touch','rm','cp','mv','grep','echo'].includes(parts[0])){
 const slash=prefix.lastIndexOf('/'),lead=slash<0?'':prefix.slice(0,slash+1),tail=prefix.slice(slash+1),dir=resolve(lead||cwd);
 choices=children(dir,tail.startsWith('.')).filter(x=>parts[0]!=='cd'||files[x].dir).map(x=>lead+name(x)+(files[x].dir?'/':''));if(parts[0]==='open'&&slash<0)choices.push(...Object.keys(aliases));}
 choices=[...new Set(choices)].filter(x=>x.startsWith(prefix)).sort();
 function formatted(v,final){const q=raw[0]==="'"?"'":raw[0]==='"'?'"':/\s/.test(v)?'"':'';return before+q+v+(final&&!v.endsWith('/')?q+' ':'')}
 if(choices.length===1)return {value:formatted(choices[0],true),choices};
 if(choices.length>1){let common=choices[0];for(const x of choices)while(!x.startsWith(common))common=common.slice(0,-1);return {value:formatted(common,false),choices}}
 return {value:line,choices};
 }
 return {run,complete,resolve,children,read:p=>files[resolve(p)],write,mkdir,remove,transfer,warning,isInstalled:n=>installed.has(n),get count(){return Object.keys(files).length},get packageCount(){return installed.size},get host(){return remote?'sift':'xemx'},get cwd(){return cwd},get history(){return history.slice()},get prompt(){return cwd===home?'~':cwd.startsWith(home+'/')?'~'+cwd.slice(home.length):cwd}};
}
if(typeof module==='object')module.exports={createShell};else root.createShell=createShell;
})(globalThis);
