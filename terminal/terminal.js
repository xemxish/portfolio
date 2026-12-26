(()=>{
const root=document.documentElement,form=document.getElementById('shell-form'),input=document.getElementById('command'),output=document.getElementById('shell-output'),screen=document.getElementById('shell-screen'),prompt=document.getElementById('prompt-path');
const shell=createShell({getTheme:()=>root.dataset.theme+(root.dataset.variant?' / '+root.dataset.variant:''),setTheme:(id,v)=>{
 const tile=document.querySelector('#theme-grid [data-id="'+id+'"]');if(!tile)return false;tile.click();
 if(v){const button=[...document.querySelectorAll('#variant-buttons button')].find(b=>b.textContent.toLowerCase()===v);if(!button||button.disabled)return false;button.click()}return true;
}});
let h=0,draft='';
function print(value,kind=''){if(!value)return;const el=document.createElement('div');el.className='shell-line '+kind;el.textContent=value;output.append(el);while(output.children.length>250)output.firstElementChild.remove();screen.scrollTop=screen.scrollHeight}
function update(){prompt.textContent=shell.prompt;screen.scrollTop=screen.scrollHeight}
function execute(){const line=input.value;if(!line.trim())return;print('guest@xemx:'+shell.prompt+' $ '+line,'shell-command');const res=shell.run(line);input.value='';h=shell.history.length;draft='';if(res.clear)output.replaceChildren();else print(res.text,res.error?'shell-error':'');update();if(res.url){const href=location.protocol==='file:'?res.url+'index.html':res.url;location.assign(href)}}
function complete(){const r=shell.complete(input.value);input.value=r.value;if(r.choices.length>1)print(r.choices.join('  '),'shell-hint')}
function move(delta){const list=shell.history;if(h===list.length)draft=input.value;h=Math.max(0,Math.min(list.length,h+delta));input.value=h===list.length?draft:list[h]||'';input.setSelectionRange(input.value.length,input.value.length)}
form.addEventListener('submit',e=>{e.preventDefault();execute()});
input.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();complete()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}else if(e.ctrlKey&&e.key==='l'){e.preventDefault();output.replaceChildren()}});
for(const b of document.querySelectorAll('[data-command]'))b.addEventListener('click',()=>{input.value=b.dataset.command;execute();input.focus()});
for(const b of document.querySelectorAll('[data-key]'))b.addEventListener('click',()=>{if(b.dataset.key==='tab')complete();else move(b.dataset.key==='up'?-1:1);input.focus()});
update();
})();
