/* A deliberately virtual, read-only shell. No real filesystem, network or code execution. */
(function(root){
'use strict';
const files={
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
 '/etc/os-release':{text:'NAME="xemxOS"\nPRETTY_NAME="xemxOS (Arch-inspired virtual shell)"\nID=xemx\nVERSION=1.0'},
 '/etc/motd':{text:'Make things. Break expectations. Keep learning.'}
};
const themes={whimsy:[],glass:['classic','liquid'],mono:[],bloom:['day','night'],nocturne:[],analog:['daylight','darkroom'],heartbreak:[],afterglow:[]};
const docs={help:'help [command] — list commands or show help',man:'man <command> — command reference',ls:'ls [-a] [path] — list files',pwd:'pwd — current directory',cd:'cd [path] — change virtual directory',cat:'cat <file> — display a virtual file',echo:'echo <text> — print text',tree:'tree [path] — directory tree',open:'open <home|projects|sift|sift-legacy|lab|terminal|path> — open a local page',theme:'theme [list|name [variant]] — change appearance',history:'history — show command history',clear:'clear — clear terminal output',whoami:'whoami — virtual user',uname:'uname [-a] — virtual system',neofetch:'neofetch — virtual system info',date:'date — local date and time',fortune:'fortune — a small surprise',sudo:'sudo — virtual shell has no elevated access',exit:'exit — return to homepage',pacman:'pacman — virtual package manager',arch:'arch — a familiar greeting'};
const aliases={home:'/',projects:'/projects',sift:'/projects/sift','sift-legacy':'/projects/sift-legacy',legacy:'/projects/sift-legacy',lab:'/lab',terminal:'/terminal',gravity:'/lab/gravity',pixel:'/lab/pixel',life:'/lab/life',fractal:'/lab/fractal',particles:'/lab/particles'};
const home='/home/guest';
function createShell(opts={}){
 let cwd=home,prev=home,history=[];
 function resolve(input=''){let p=input||cwd;if(p==='~'||p.startsWith('~/'))p=home+p.slice(1);if(!p.startsWith('/'))p=cwd+'/'+p;let stack=[];for(const s of p.split('/')){if(s==='..')stack.pop();else if(s&&s!=='.')stack.push(s)}return '/'+stack.join('/')}
 function children(path,hidden=false){const prefix=path==='/'?'/':path+'/';return Object.keys(files).filter(p=>p.startsWith(prefix)&&p!==path&&!p.slice(prefix.length).includes('/')&&(hidden||!p.slice(prefix.length).startsWith('.'))).sort()}
 function run(line){line=line.trim();if(!line)return {};history.push(line);history=history.slice(-100);
 const tokens=line.match(/"[^"]*"|'[^']*'|[^\s]+/g)||[],cmd=tokens.shift().toLowerCase(),args=tokens.map(s=>s.replace(/^(['"])(.*)\1$/,'$2')),arg=args[0];const out=text=>({text}),err=text=>({text,error:true});
 const p=resolve(arg);let node=files[p];
 switch(cmd){
 case 'help':case 'man':return out(arg?(docs[arg]||'No manual entry for '+arg):Object.values(docs).join('\n'));
 case 'pwd':return out(cwd);
 case 'ls':{const a=args.includes('-a')||args.includes('-la')||args.includes('-al');const q=resolve(args.find(s=>!s.startsWith('-')));if(!files[q])return err('ls: no such file or directory');return out(files[q].dir?children(q,a).map(x=>x.split('/').pop()+(files[x].dir?'/':'')).join('  '):q.split('/').pop())}
 case 'cd':{const q=arg==='-'?prev:resolve(arg||home);if(!files[q]?.dir)return err('cd: not a directory: '+(arg||''));prev=cwd;cwd=q;return {}}
 case 'cat':if(!arg)return err('usage: cat <file>');return node&&!node.dir?out(node.text):err('cat: '+arg+': '+(node?'is a directory':'no such file'));
 case 'tree':{if(!node?.dir)return err('tree: not a directory');const lines=[p];function walk(q,prefix){const items=children(q);items.forEach((x,i)=>{const last=i===items.length-1;lines.push(prefix+(last?'└── ':'├── ')+x.split('/').pop()+(files[x].dir?'/':''));if(files[x].dir)walk(x,prefix+(last?'    ':'│   '))})}walk(p,'');return out(lines.join('\n'))}
 case 'echo':return out(args.join(' '));
 case 'open':{if(!arg)return err(docs.open);const q=aliases[arg]||resolve(arg);return files[q]?.url?{text:'Opening '+q+'…',url:files[q].url}:err('open: no linked page: '+arg)}
 case 'exit':return {url:'../',text:'logout'};
 case 'theme':{if(!arg)return out('Current theme: '+(opts.getTheme?.()||'whimsy')+'\n'+docs.theme);if(arg==='list')return out(Object.entries(themes).map(([k,v])=>k+(v.length?' ('+v.join(', ')+')':'')).join('\n'));const id=arg.toLowerCase(),v=args[1]?.toLowerCase();if(!Object.hasOwn(themes,id)||v&&!themes[id].includes(v))return err('Unknown theme or variant. Try theme list');const result=opts.setTheme?.(id,v);return result===false?err('That variant is unavailable in this browser.'):out('Theme: '+id+(v?' / '+v:''))}
 case 'history':return out(history.map((x,i)=>String(i+1).padStart(3)+'  '+x).join('\n'));
 case 'clear':return {clear:true};
 case 'whoami':return out('guest');
 case 'uname':return out(arg==='-a'?'xemxOS browser virtual-shell 1.0 (Arch-inspired)':'xemxOS');
 case 'neofetch':return out('       /\\       guest@xemx\n      /  \\      OS: xemxOS (virtual)\n     / /\\ \\     Shell: browser-js\n    / /  \\ \\    Theme: '+(opts.getTheme?.()||'whimsy')+'\n   /_/    \\_\\   Filesystem: read-only virtual\n                 Network: not used by shell');
 case 'date':return out(new Date().toLocaleString());
 case 'fortune':return out(['The best project is the one you actually finish.','There is always another way to look at a problem.','Less, but better.'][Math.floor(Math.random()*3)]);
 case 'arch':return out('I use Arch, btw.');
 case 'sudo':return err('Nice try. This is a read-only virtual terminal.');
 case 'pacman':return out('All virtual packages are up to date. No packages are installed on your device.');
 default:return err(cmd+': command not found. Type help.');
 }}
 function complete(line){const m=line.match(/\S*$/),prefix=m[0],before=line.slice(0,m.index),parts=before.trim().split(/\s+/);let choices=[];
 if(!before.trim())choices=Object.keys(docs);
 else if(parts[0]==='theme')choices=parts.length===1?['list',...Object.keys(themes)]:(themes[parts[1]]||[]);
 else if(['help','man'].includes(parts[0]))choices=Object.keys(docs);
 else if(['ls','cd','cat','open','tree'].includes(parts[0])){const slash=prefix.lastIndexOf('/'),lead=slash<0?'':prefix.slice(0,slash+1),tail=prefix.slice(slash+1),dir=resolve(lead||cwd);choices=children(dir,tail.startsWith('.')).filter(x=>parts[0]!=='cd'||files[x].dir).map(x=>lead+x.split('/').pop()+(files[x].dir?'/':''));if(parts[0]==='open'&&slash<0)choices.push(...Object.keys(aliases));}
 choices=[...new Set(choices)].filter(x=>x.startsWith(prefix)).sort();if(choices.length===1)return {value:before+choices[0]+(choices[0].endsWith('/')?'':' '),choices};
 if(choices.length>1){let common=choices[0];for(const x of choices)while(!x.startsWith(common))common=common.slice(0,-1);return {value:before+common,choices}}
 return {value:line,choices};
 }
 return {run,complete,get cwd(){return cwd},get history(){return history.slice()},get prompt(){return cwd===home?'~':cwd.startsWith(home+'/')?'~'+cwd.slice(home.length):cwd}};
}
if(typeof module==='object')module.exports={createShell};else root.createShell=createShell;
})(globalThis);
