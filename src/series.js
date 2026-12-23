
// ---------- Séries: anterior, pular, refazer, retomar de onde parou e mover os dois lados. Um registro para todos os treinos numerados.
const srJson=x=>JSON.stringify(x,(k,v)=>v instanceof Set?{$s:[...v]}:v),srRead=x=>JSON.parse(x,(k,v)=>v&&typeof v==='object'&&Array.isArray(v.$s)?new Set(v.$s):v)
const SR={
prevenir:{at:()=>pr,put:p=>pr=p,title:prTitle,n:()=>SAFE.round,next:()=>prNext(),end:()=>prEnd(),drop:()=>prDrop(),fresh:()=>prStart(),keep:p=>({plan:p.plan,used:p.used,own:p.own.slice(-10),log:p.log}),board:()=>begBoard(prTitle(),'casa','prevenir','pr')},
pensar:{at:()=>th&&th.log?th:null,put:p=>th=p,title:thTitle,n:()=>THINK.round,next:()=>thNext(),end:()=>thEnd(),drop:()=>thDrop(),fresh:x=>thStart(x.mode),keep:p=>({mode:p.mode,used:p.used,log:p.log,last:p.last}),board:p=>thBoard(p.mode)},
visao:{at:()=>vis,put:p=>vis=p,title:visTitle,n:()=>VIS.round,next:()=>visNext(),end:()=>visFinish(),drop:()=>visDrop(),fresh:()=>visStart(),keep:p=>({mode:p.mode,time:p.time,own:p.own,secs:p.secs,late:p.late,used:p.used}),board:p=>visBoard(p.mode)},
fischer:{at:()=>fi,put:p=>fi=p,title:fiTitle,n:p=>p.pool.length,next:()=>fiNext(),end:()=>fiFinish(),drop:()=>fiDrop(),fresh:x=>fiStart(x.only),keep:p=>({pool:p.pool,only:p.only}),board:()=>begBoard(fiTitle(),'casa','fischer','fi')},
historicas:{at:()=>hg,put:p=>hg=p,title:histTitle,n:p=>(p.g||histBy(p.gid)).q.length,next:()=>hgNext(),end:()=>hgFinish(),drop:()=>hgDrop(),fresh:x=>hgStart(x.gid),keep:p=>({gid:p.g.id}),load:p=>{p.g=histBy(p.gid);p.moves=p.g.m.split(' ')},board:p=>begBoard(histName(p.g),'lista','historicas','hist')}}
const exitWord=()=>t('Sair|Salir|Exit|Выйти')
function srAll(){try{let x=srRead(kept('paw.series')||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}
const srStore=x=>{try{keep('paw.series',srJson(x))}catch{}}
const srSaved=k=>{let x=srAll()[k];if(!x||!Number.isInteger(x.at)||x.at<0||!x.done||!(x.at||Object.keys(x.done).length))return null;try{if(k==='historicas'&&!histBy(x.gid)||k==='quintal'&&!srYard(x))return null;return x}catch{return null}}
function srClear(k){let x=srAll();if(k in x){delete x[k];srStore(x)}}
function srSave(k){
let s=SR[k],p=s?.at();if(!p)return
let x=srAll();x[k]={at:p.at,ok:p.ok,n:s.n(p),when:Date.now(),done:p.done||{},got:p.got||{},...s.keep(p)};srStore(x)}
// Cada posição é feita uma vez e fica guardada: voltar mostra a mesma.
function srGet(p,make,i=p.at){
p.items??={};p.got??={};if(p.got[i])return Promise.resolve(p.got[i])
return p.items[i]??=make().then(x=>{if(x)p.got[i]=x;else delete p.items[i];return x},e=>{delete p.items[i];throw e})}
const srFirst=p=>!p.done?.[p.at]
// Botões da série. Pular não conta como erro; refazer não conta de novo.
function srBar(k){
let p=SR[k].at(),bar=$('.pzBar');if(!p||!bar)return
bar.querySelector('.srNav')?.remove();let last=p.at+1>=SR[k].n(p),b=$('#begCount'),d=p.done?.[p.at]
b.insertAdjacentHTML('afterend','<span class="srNav"><button data-sr="antes" data-srk="'+k+'" '+(p.at?'':'disabled')+'>'+ico('left')+' '+t('Anterior|Anterior|Previous|Назад')+'</button><button data-sr="depois" data-srk="'+k+'">'+(d?last?t('Concluir|Terminar|Finish'):nextWord():t('Pular|Saltar|Skip|Пропустить'))+' '+ico('right')+'</button></span>')
if(d&&!p.redo)b.textContent+=d.ok?' ✓':' ✗'}
// Chamado quando a posição aparece. Se já foi respondida, mostra a resposta guardada.
function srShow(k){
let p=SR[k].at();p.done??={};srBar(k);let d=p.done[p.at];if(!d||p.redo){srSave(k);return false}
p.over=true;p.step='fim';begDraw({fen:d.fen,me:d.me,arrows:d.arrows});html('#begMsg',d.html);$('#begMsg').className=d.ok?'ok':'no'
html('#begActs','<button class="main" data-sr="depois" data-srk="'+k+'">'+(p.at+1<SR[k].n(p)?nextWord():t('Concluir|Terminar|Finish'))+'</button><button data-sr="refaz" data-srk="'+k+'">'+t('Refazer|Rehacer|Redo|Ещё раз')+'</button>')
playOn(begCg,d.fen);srSave(k);return true}
// Chamado quando a resposta sai. O texto e a posição ficam para quem voltar.
function srDone(k,ok,o,free=true){
let p=SR[k].at();p.done??={};if(srFirst(p))p.done[p.at]={ok,html:$('#begMsg').innerHTML,...o};p.redo=false;srBar(k);srSave(k);if(free)playOn(begCg,o.fen)}
function srResume(k){
let x=srSaved(k);if(!x)return visit(k)
if(k==='quintal')return Promise.resolve(srYard(x,true)).then(ok=>{if(!ok){srClear(k);visit(k)}})
let s=SR[k];s.drop();let p={...x,items:{},done:x.done,got:x.got||{}};s.load?.(p);p.at=Math.min(p.at,s.n(p)-1);s.put(p);s.board(p);s.next()}
const srLeft=x=>(x.at+1)+'/'+x.n
// Pergunta no alto da página do próprio treino.
function srAsk(k){
let x=srSaved(k);if(!x)return ''
return '<section class="srCard" role="group"><p><b>'+t('Você parou em |Te quedaste en |You stopped at |Вы остановились на ')+srLeft(x)+'</b></p><div class="row wrap"><button class="main" data-sr="retoma" data-srk="'+k+'">'+t('Retomar de onde parou|Seguir donde lo dejaste|Pick up where you left off|Продолжить с этого места')+'</button><button data-sr="zero" data-srk="'+k+'">'+t('Recomeçar do zero|Empezar de cero|Start over|Начать заново')+'</button></div></section>'}
// Cartão no alto de Treinar: o treino interrompido mais recente.
function srCard(){
let l=Object.keys(srAll()).filter(k=>(SR[k]||k==='quintal')&&srSaved(k)&&!srSaved(k).later).sort((a,b)=>srSaved(b).when-srSaved(a).when);if(!l.length)return ''
let k=l[0],x=srSaved(k);return '<section class="srCard" id="srCard"><p><b>'+t('Você parou em |Te quedaste en |You stopped at |Вы остановились: ')+PLACES()[k][1]+', '+srLeft(x)+'</b></p><div class="row wrap"><button class="main" data-sr="retoma" data-srk="'+k+'">'+t('Retomar|Seguir|Resume|Продолжить')+'</button><button data-sr="later" data-srk="'+k+'">'+t('Deixar para depois|Dejar para después|Leave for later|Отложить')+'</button></div></section>'}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-sr]');if(!b)return
let k=b.dataset.srk,a=b.dataset.sr,s=SR[k]
if(a==='retoma')return srResume(k)
if(a==='later'){let x=srAll();if(x[k])x[k].later=true;srStore(x);return $('#srCard')?.remove()}
if(a==='zero'){let x=srSaved(k);srClear(k);if(k==='quintal'||!x)return visit(k);return s.fresh(x)}
let p=s?.at();if(!p)return
p.redo=a==='refaz';if(p.wait)clearTimeout(p.wait)
if(a==='antes'){if(!p.at)return;p.at--}
if(a==='depois'){if(p.at+1>=s.n(p)){if(!Object.keys(p.done||{}).length){s.drop();srClear(k);return visit(k)}return s.end()}p.at++}
s.next()})
// Depois da resposta, as peças dos dois lados andam. É só para olhar: não conta tentativa nem muda nota.
function playOn(board,fen,box=$('#begActs')){
if(!board||!box)return
let c;try{c=new Chess(fen)}catch{return}
box.querySelector('.playOn')?.remove();box.insertAdjacentHTML('beforeend','<small class="playOn"><span>'+t('Mova as peças dos dois lados para testar. Não conta.|Mueve las piezas de ambos lados para probar. No cuenta.|Move either side to explore. It does not count.|Можно ходить за обе стороны. Это не засчитывается.')+'</span><button hidden>'+t('Voltar à posição|Volver a la posición|Back to the position|Вернуть позицию')+'</button></small>')
let back=box.querySelector('.playOn button'),draw=(last,first)=>{let turn=side(c.turn()),dests=new Map();for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
board.set({...(first?{}:{fen:c.fen(),lastMove:last,check:c.inCheck()}),turnColor:turn,movable:{free:false,rookCastle:false,color:turn,dests,events:{after:(a,b)=>{c.move(uciMove(queenIt(c,a,b)));board.setAutoShapes([]);back.hidden=false;draw([a,b])}}},selectable:{enabled:true},draggable:{enabled:true},events:{select:undefined}})}
back.onclick=()=>{c=new Chess(fen);back.hidden=true;draw(undefined)};draw(null,true)}
// Rever erros e Quintal: a mesma ideia, numa janela por cima, sem perder o exercício.
function exploreHere(){
let p=attempt?.p||cur();detail(t('Mover as peças|Mover las piezas|Move the pieces|Подвигать фигуры'),'<div class="pzCg exCg"></div><div id="exActs" class="row"></div>')
let board=Chessground($('.exCg'),{fen:p.fen,orientation:flip?'black':'white',lastMove:p.m?[p.m.from,p.m.to]:undefined,animation:{enabled:!calm(),duration:210},premovable:{enabled:false},disableContextMenu:true});requestAnimationFrame(()=>board.redrawAll());playOn(board,p.fen,$('#exActs'))}
document.addEventListener('click',e=>{if(e.target.closest('button')?.id==='explore')exploreHere()})
// Quintal: a volta guardada só vale se as posições ainda existem.
function srYard(x,run){
let list=(x.ids||[]).map(id=>yardCards.get(id));if(!yardCards.size)return run?loadYard().then(()=>srYard(x,true)):true
let at=x.done[x.at]?x.at+1:x.at;if(!list.length||list.some(c=>!c)||at>=list.length)return false
if(run){if($('#details').open)$('#details').close();drill={kind:x.kind,total:x.n,list,at,ok:x.ok,done:x.count||0,ms:x.ms||0,again:x.again||new Set(),res:x.done};seat()}
return true}
function srYardSave(){
if(!drill||drill.kind==='weak')return
let x=srAll();x.quintal={kind:drill.kind,ids:drill.list.map(c=>c.id),at:drill.at,ok:drill.ok,count:drill.done,ms:drill.ms,n:drill.total,again:drill.again,when:Date.now(),done:drill.res||{}};srStore(x)}
document.addEventListener('click',e=>{
let k=e.target.closest('button')?.id;if(!drill||k!=='drillPrev'&&k!=='drillSkip')return
if(k==='drillPrev'){if(drill.at){drill.at--;seat()}return}
if(drill.at+1<drill.list.length){drill.at++;return seat()}
if(drill.done)return endDrill();srClear('quintal');quitDrill()})
