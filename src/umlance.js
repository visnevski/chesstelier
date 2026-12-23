// ---------- Um lance: problema jogável direto no Início. Um lance só, sem vida e sem mudar a nota; erro vai para a revisão.
let one=null,oneCg=null,oneRun=0
const ONE_THEMES=['pendurada','garfo','cravada','mate1']
const levelWait=()=>beg.level===null&&!kept('paw.nivel')
async function drawOne(){
let run=++oneRun,el=$('#umLance');if(!el)return
await begLoad();await pzLoad();await autoLevel();if(run!==oneRun||!el.isConnected)return
if(!one){let q=await oneFind();if(run!==oneRun||!el.isConnected||!q)return;one=oneOf(q)}
let id=one.q.th;oneCg?.destroy?.();oneCg=null
html('#umLance','<div class="umTxt"><h2>'+t('Um lance|Una jugada|One move|Один ход')+'</h2><p id="umSay" role="status"></p><div class="acts" id="umActs"></div>'+(levelWait()?'<div class="umNivel"><p>'+t('Seu nível, para escolher os problemas:|Tu nivel, para elegir los problemas:|Your level, to pick the puzzles:|Ваш уровень, чтобы подобрать задачи:')+'</p><div class="chips">'+levelNames().map((x,i)=>'<button data-onelevel="'+i+'">'+x+'</button>').join('')+'<button class="sublinha" data-onelevel="x">'+t('Pular|Saltar|Skip|Пропустить')+'</button></div></div>':'')+'</div><div class="umBoard"></div>')
el.hidden=false;oneCg=Chessground($('.umBoard'),{animation:{enabled:!calm(),duration:210}});oneDraw()}
async function oneFind(){
let used=new Set();for(let n=0;n<4;n++){let theme=ONE_THEMES[Math.floor(Math.random()*ONE_THEMES.length)];try{let q=await prPack({used},theme);if(q)return q}catch{return null}}
return null}
function oneOf(q){let c=new Chess(q.fen);let m=c.move(uciMove(q.line[0]));return {q,c,me:c.turn(),last:[m.from,m.to],over:null}}
function oneDraw(){
let o=one,c=o.c,free=o.over===null,turn=side(c.turn()),dests=new Map();if(free)for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
oneCg.set({fen:c.fen(),orientation:side(o.me),turnColor:turn,check:c.inCheck(),lastMove:o.last,movable:{free:false,rookCastle:false,color:free?turn:undefined,dests,events:{after:oneTry}},premovable:{enabled:false},disableContextMenu:true})
let T=PZ_THEMES()[o.q.th],say=$('#umSay');say.className=o.over===null?'':o.over?'ok':'no'
say.textContent=o.over===null?colorWord(o.me)+t(' jogam. Ache o melhor lance.| juegan. Encuentra la mejor jugada.| to move. Find the best move.|: ход. Найдите лучший.'):(o.over?'✓ '+t('Isso. |Eso es. |Yes. |Верно. '):t('A solução é |La solución es |The solution is |Решение: ')+o.best+'. ')+(T?T[0]+'. ':'')
html('#umActs','<button class="'+(o.over===null?'sublinha':'main')+'" data-one="outro">'+t('Outro problema|Otro problema|Another puzzle|Другая задача')+'</button><button class="sublinha" data-one="tema">'+t('Treinar este tema|Entrenar este tema|Practice this theme|Тренировать эту тему')+'</button>')}
function oneTry(a,b){
let o=one,want=o.q.line[1],before=o.c.fen(),u=a+b+(o.c.get(a)?.type==='p'&&/[18]$/.test(b)?want[4]||'q':''),best=new Chess(before).move(uciMove(want));o.best=formatMove(best)
let m=o.c.move(uciMove(u)),ok=u===want||o.c.isCheckmate();o.last=[a,b]
// Sem carregar o motor no Início: vale a solução do problema, ou qualquer mate.
if(!ok){o.c=new Chess(before);let x=o.c.move(uciMove(want));o.last=[x.from,x.to];pz.due[o.q.id]??={q:o.q,box:0,due:addDays(dayKey(),1)}}
o.over=ok;if(!pz.seen.includes(o.q.id))pz.seen.push(o.q.id);pzSave();logTry('problemas',o.q.id,ok,null,pzTry(o.q.th));logDay(d=>{d.puz=[...new Set([...d.puz||[],o.q.id])]});if(oneCg&&$('#umSay')){oneDraw();if(m.captured&&prefs.volume&&prefs.capture)playSound('capture',true)}drawStreak()}
// Rating da conta: ritmo com mais partidas entre as 60 últimas, rápidas na frente. Com menos de 5 partidas no ritmo não ajusta.
// Lichess e Chess.com são escalas diferentes: o desconto de 300 pontos no Lichess é estimativa.
function accountLevel(){
let games=myGames().filter(g=>g.elo&&g.speed!=='daily').slice(-60),per=new Map()
for(let g of games){let k=g.speed+'|'+g.site;per.set(k,[...per.get(k)||[],g])}
let best=[...per].filter(x=>x[1].length>=5).sort((a,b)=>(b[0].startsWith('rapid'))-(a[0].startsWith('rapid'))||b[1].length-a[1].length)[0];if(!best)return null
let [speed,site]=best[0].split('|'),elo=best[1].at(-1).elo;return {speed,site,elo,tier:tierOf(site==='li'?elo-300:elo)}}
async function autoLevel(){
if(beg.level!==null&&kept('paw.nivel')!=='conta')return
let x=accounts.size?accountLevel():null;if(!x||beg.level===x.tier&&kept('paw.nivel')==='conta')return
await setLevel(x.tier);keep('paw.nivel','conta')}
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-one],[data-onelevel]');if(!b)return
let d=b.dataset
if(d.onelevel){if(d.onelevel==='x')keep('paw.nivel','pulou');else{keep('paw.nivel','eu');await setLevel(+d.onelevel);one=null}return drawOne()}
if(d.one==='outro'){one=null;let b0=$('#umActs button');if(b0)b0.disabled=true;await drawOne();$('#umActs button')?.focus({preventScroll:true})}
if(d.one==='tema'){let th=one.q.th,wide=PZ_THEMES()[th]?th:'garfo';goRun++;goAfter=null;visit('problemas');await pzLoad();pzStart('tema',wide)}})
