// ---------- Treino de aberturas: linhas da base CC0 do Lichess, escolhidas a partir das partidas do usuário
// good e weak valem só para aceitar lances neste treino; não são os limiares de classificação.
const LESSON={perRound:5,deepRound:2,extra:6,good:60,weak:150,days:[1,3,7,16,35,90],maxPlies:20,delay:450}
let lesson=null,lessonTimer,book1=null,lineProgress={lines:{}}
const openingsTitle=()=>t('Treino de aberturas|Entrenar aperturas|Opening practice')
// Índice da base, montado só na primeira vez que a tela é aberta.
function openingBook(){
if(book1)return book1
let families=new Map(),next=new Map()
for(let [seq,full] of Object.entries(eco)){
let name=full.replace(/^[A-E]\d\d · /,''),[fam,rest='']=name.split(': '),moves=seq.split(' ')
if(!families.has(fam))families.set(fam,[])
families.get(fam).push({seq,moves,name,group:rest.split(', ')[0]})
for(let i=0;i<moves.length;i++){let k=moves.slice(0,i).join(' ');if(!next.has(k))next.set(k,new Set());next.get(k).add(moves[i])}}
for(let [fam,list] of families){
let through={},all=new Set(list.map(l=>l.seq)),inner=new Set()
for(let l of list)for(let i=1;i<=l.moves.length;i++){let k=l.moves.slice(0,i).join(' ');through[k]=(through[k]||0)+1;if(i<l.moves.length&&all.has(k))inner.add(k)}
let root=list.reduce((a,b)=>a.moves.length<=b.moves.length?a:b)
// Sem dados de frequência: linhas por onde passam mais variantes vêm primeiro.
for(let l of list)l.weight=l.moves.reduce((s,_,i)=>s+Math.log(through[l.moves.slice(0,i+1).join(' ')]),0)/l.moves.length
families.set(fam,{name:fam,side:root.moves.length%2?'w':'b',lines:list.filter(l=>!inner.has(l.seq)&&l.moves.length<=LESSON.maxPlies||list.length===1)})}
return book1={families,next}}
async function loadLines(){try{lineProgress=await metaStore('readonly',s=>s.get('aberturas'))||{lines:{}}}catch{}}
function saveLines(){metaStore('readwrite',s=>s.put(lineProgress,'aberturas')).catch(()=>{})}

// Aberturas das partidas do usuário: resultado e onde ele mesmo deixou a teoria.
function myOpenings(){
let {next}=openingBook(),groups=new Map()
for(let r of historyRows){
let me=ownedSide(r),list=r.analyses?.[r.review]?.moves||Object.values(r.analyses||{})[0]?.moves
if(!me||!list?.length)continue
let tags=tagsOf(r.pgn);if(tags.FEN)continue
let sans=list.slice(0,C.bookPlies).map(m=>m.san),n=0,name=''
while(n<sans.length&&prefixes.has(sans.slice(0,n+1).join(' '))){n++;name=eco[sans.slice(0,n).join(' ')]?.replace(/^[A-E]\d\d · /,'')||name}
if(!name)continue
let fam=name.split(': ')[0],key=me+'|'+fam,g=groups.get(key)||{side:me,fam,n:0,w:0,d:0,l:0,exits:{},paths:[]}
groups.set(key,g);g.n++;g.paths.push(sans.slice(0,n))
let res=tags.Result;if(res==='1/2-1/2')g.d++;else if(res==='1-0'||res==='0-1')g[(res==='1-0')===(me==='w')?'w':'l']++
if(n<sans.length&&(n%2===0)===(me==='w')){
let at=sans.slice(0,n).join(' '),options=[...next.get(at)||[]]
if(options.length){let e=g.exits[at+'|'+sans[n]]??={at,ply:n,san:sans[n],options,n:0};e.n++}}}
return [...groups.values()].sort((a,b)=>b.n-a.n)}
// Árvore própria, com plano: o adversário varia o ramo e o treino segue até a posição em que o plano fica claro.
const deepLines=fam=>(DEEP[fam]||[]).map(([name,seq,w,b],i)=>({seq,moves:seq.split(' '),name:t(name),plan:{w,b},group:'#'+i,weight:3}))
const branchesDone=(side,fam)=>deepLines(fam).filter(l=>lineProgress.lines[side+'|'+l.seq]?.box>0).length
const branchCount=(side,fam)=>branchesDone(side,fam)+' / '+DEEP[fam].length+' '+t('ramos treinados|ramas entrenadas|branches practiced')
const orList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+t(' ou | o | or ')+a.at(-1)
function exitText(g){
let e=Object.values(g.exits).sort((a,b)=>b.n-a.n)[0]
if(!e)return t('Nestas partidas, você não foi o primeiro a sair da teoria.|En estas partidas no fuiste el primero en salir de la teoría.|You were not the first to leave theory in these games.')
let c=e.ply%2?'b':'w',no=Math.floor(e.ply/2)+1
return (e.n>1?t('Você costuma sair da teoria no lance |Sueles salir de la teoría en la jugada |You usually leave theory on move '):t('Você saiu da teoria no lance |Saliste de la teoría en la jugada |You left theory on move '))+no+', '+t('com |con |with ')+formatMove(e.san,c)+(e.n>1?' ('+e.n+'×)':'')+'. '+t('A base segue com |La base sigue con |The book continues with ')+orList(e.options.slice(0,4).map(s=>formatMove(s,c)))+'.'}
const openKey=(...a)=>esc(a.join('|'))
function resultText(g){let n=g.w+g.d+g.l;return g.n+' '+(g.n>1?t('partidas|partidas|games'):t('partida|partida|game'))+(n?' · '+Math.round(100*g.w/n)+'% '+t('de vitórias|de victorias|wins')+' ('+g.w+'-'+g.d+'-'+g.l+')':'')}
async function showOpenings(){
sheet('aberturas',openingsTitle(),pupWait())
linesRead=false;await linesOnce()
if(home&&!historyRows.length)await refreshHistory()
if(away('aberturas'))return
let mine=myOpenings(),done=Object.values(lineProgress.lines),due=done.filter(x=>x.due<=dayKey()).length
sheet('aberturas',openingsTitle(),'<button data-rep="casa">'+repTitle()+'</button><p class="mut">'+t('O app joga um lado e você responde pelo outro, seguindo linhas conhecidas.|La app juega con un bando y tú respondes con el otro, siguiendo líneas conocidas.|The app plays one side and you answer for the other, following known lines.')+(done.length?' '+t('Linhas treinadas: |Líneas entrenadas: |Lines practiced: ')+done.length+' · '+t('para rever: |para repasar: |to review: ')+due+'.':'')+'</p><button id="openExplore">'+exploreTitle()+'</button><h4>'+t('Suas aberturas|Tus aperturas|Your openings')+'</h4>'+
(mine.length?mine.slice(0,8).map(g=>'<div class="openRow"><div class="sp"><b>'+esc(translateOpening(g.fam))+'</b><small>'+colorWord(g.side)+' · '+resultText(g)+(DEEP[g.fam]?' · '+branchCount(g.side,g.fam):'')+'</small><p>'+exitText(g)+'</p></div><div class="openActions">'+starButton(g.side,g.fam)+'<button class="main" data-open-train="'+openKey(g.side,g.fam)+'">'+t('Treinar|Entrenar|Practice')+'</button><button data-open-fam="'+openKey(g.side,g.fam)+'">'+t('Variantes|Variantes|Variations')+'</button></div></div>').join(''):'<p>'+t('Analise partidas suas para ver aqui o que você mais joga. Você já pode treinar qualquer abertura da lista abaixo.|Analiza tus partidas para ver aquí lo que más juegas. Ya puedes entrenar cualquier apertura de la lista.|Analyze your games to see what you play most. You can already practice any opening from the list below.')+'</p>'+(accounts.size?'':accountHelp()))+
'<h4>'+t('Aberturas com plano|Aperturas con plan|Openings with a plan')+'</h4><p class="mut">'+t('O adversário muda de ramo a cada linha. Depois da teoria, você joga a posição contra o motor e vê o plano.|El rival cambia de rama en cada línea. Tras la teoría, juegas la posición contra el motor y ves el plan.|The opponent picks a different branch each line. After theory, you play the position against the engine and see the plan.')+'</p>'+Object.keys(DEEP).map(fam=>{let side=openingBook().families.get(fam).side;return '<button class="opRow link" data-open-fam="'+openKey(side,fam)+'"><b>'+esc(translateOpening(fam))+'</b><span>'+branchCount(side,fam)+'</span></button>'}).join('')+
'<h4>'+t('Todas as aberturas|Todas las aperturas|All openings')+'</h4><input id="openSearch" type="search" autocomplete="off" aria-label="'+t('Buscar abertura|Buscar apertura|Search openings')+'" placeholder="'+t('Buscar abertura|Buscar apertura|Search openings')+'"><div id="openList"></div><p class="mut"><small>'+t('Linhas da base de aberturas do Lichess (CC0). Ela dá nomes às variantes, mas não diz quais são as mais jogadas nem avalia os lances.|Líneas de la base de aperturas de Lichess (CC0). Da nombre a las variantes, pero no indica cuáles se juegan más ni evalúa las jugadas.|Lines from the Lichess openings database (CC0). It names variations but does not say which are most popular or rate the moves.')+'</small></p>')
$('#openExplore').onclick=explorePersonal;$('#openSearch').oninput=listOpenings;listOpenings()}
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function listOpenings(){
let q=plain($('#openSearch').value.trim()),all=[...openingBook().families.values()].filter(f=>f.lines.length&&(!q||plain(f.name+' '+translateOpening(f.name)).includes(q))).sort((a,b)=>b.lines.length-a.lines.length)
html('#openList',all.slice(0,q?20:10).map(f=>'<button class="opRow link" data-open-fam="'+openKey(f.side,f.name)+'"><b>'+esc(translateOpening(f.name))+'</b><span>'+f.lines.length+' '+(f.lines.length>1?t('linhas|líneas|lines'):t('linha|línea|line'))+'</span></button>').join('')||'<p>'+t('Nenhuma abertura com esse nome.|Ninguna apertura con ese nombre.|No opening with that name.')+'</p>')}
function showFamily(side,name){
let f=openingBook().families.get(name);if(!f)return
let groups={};for(let l of f.lines)(groups[l.group]??=[]).push(l)
let head=translateOpening(name),short=g=>{let s=translateOpening(name+': '+g);return s.startsWith(head)?capital(s.slice(head.length).replace(/^[,:] /,'')):s}
sheet('aberturas',esc(head),'<div class="row"><span>'+t('Jogar de|Jugar con|Play as')+'</span>'+['w','b'].map(c=>'<button data-open-fam="'+openKey(c,name)+'" aria-pressed="'+(side===c)+'" class="'+(side===c?'on':'')+'">'+colorWord(c)+'</button>').join('')+''+starButton(side,name)+'<button data-reptest="'+openKey(side,name)+'">'+t('Teste final|Prueba final|Final test|Экзамен')+'</button><div class="sp"></div><button id="openBack">← '+openingsTitle()+'</button></div><p><button class="main" data-open-train="'+openKey(side,name)+'">'+t('Treinar os ramos|Entrenar las ramas|Practice the branches')+'</button>'+(opPack(name)?' <button data-oppz="'+opPack(name)+'">'+t('Problemas desta abertura|Problemas de esta apertura|Puzzles from this opening|Задачи по этому дебюту')+'</button>':'')+'</p>'+
(histOfFamily(name).length?'<h4>'+t('Partidas famosas|Partidas famosas|Famous games|Знаменитые партии')+'</h4>'+histOfFamily(name).slice(0,3).map(g=>'<button class="opRow link" data-hist="abre" data-id="'+g.id+'"><b>'+esc(histName(g))+'</b><span>'+esc(histWhere(g))+'</span></button>').join(''):'')+(DEEP[name]?'<h4>'+t('Ramos com plano|Ramas con plan|Branches with a plan')+' · '+branchCount(side,name)+'</h4>'+deepLines(name).map(l=>{let x=lineProgress.lines[side+'|'+l.seq];return '<button class="opRow link" data-open-train="'+openKey(side,name,l.group)+'"><b>'+esc(l.name)+'</b><span>'+(x?.box>0?'✓ '+t('treinado|entrenada|practiced'):x?t('rever|repasar|review'):t('falta|falta|to do'))+'</span></button>'}).join('')+'<h4>'+t('Nomes da base do Lichess|Nombres de la base de Lichess|Names from the Lichess database')+'</h4>':'')+
Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).map(([g,list])=>{let ok=list.filter(l=>lineProgress.lines[side+'|'+l.seq]?.box>0).length;return '<button class="opRow link" data-open-train="'+openKey(side,name,g||'*')+'"><b>'+(g?esc(short(g)):t('Linha principal|Línea principal|Main line'))+'</b><span>'+ok+' / '+list.length+'</span></button>'}).join(''))}

function startLesson(side,fam,group){
let f=openingBook().families.get(fam);if(!f)return
let deep=DEEP[fam]&&(!group||group[0]==='#'),pool=deep?deepLines(fam).filter(l=>!group||l.group===group):f.lines.filter(l=>!group||l.group===(group==='*'?'':group)),mine=home||historyRows.length?myOpenings().find(g=>g.side===side&&g.fam===fam)?.paths||[]:[],today=dayKey()
// Primeiro as que venceram, depois as novas mais próximas do que o usuário já joga.
let near=l=>Math.max(0,...mine.map(p=>{let i=0;while(i<p.length&&p[i]===l.moves[i])i++;return i}))/l.moves.length
let rank=l=>{let x=lineProgress.lines[side+'|'+l.seq];return x?x.due<=today?100-x.box:-50-x.box:l.weight+4*near(l)+(deep?Math.random()*2:0)}
let queue=[...pool].map(l=>[rank(l),l]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).slice(0,deep?LESSON.deepRound:LESSON.perRound)
if(!queue.length)return
blankGame(START);lessonJob=Promise.resolve();if(deep)warmEngine();lesson={tick:0,side,fam,group,pool,queue,at:0,ok:0};flip=side==='b';document.body.classList.add('lesson');cg.redrawAll();seatLine();window.scrollTo(0,0)}
function seatLine(){
clearTimeout(lessonTimer);branch=[];Object.assign(lesson,{line:lesson.queue[lesson.at],misses:0,shown:false,over:false,play:false,busy:false,best:null,left:0,slips:0,tick:lesson.tick+1,note:t('Jogue o lance da teoria.|Juega la jugada de la teoría.|Play the book move.'),mood:null});lessonNext()}
const lessonTurn=()=>!!lesson&&!lesson.over&&!lesson.busy&&(branch.length%2===0)===(lesson.side==='w')
function lessonNext(){
let l=lesson
if(branch.length>=l.line.moves.length)return lessonDone()
render()
if(!lessonTurn())lessonTimer=setTimeout(()=>{if(lesson!==l||home)return
let c=new Chess(cur().fen);branch.push(point(c,c.move(l.line.moves[branch.length])));l.shown=false;render();moveFeedback(cur(),{auto:true});if(branch.length>=l.line.moves.length)lessonDone()},calm()?150:LESSON.delay)}
function lessonMove(f){
let l=lesson;if(!lessonTurn())return render()
if(l.play)return playMove(f)
let c=new Chess(cur().fen),m=c.move(f),seq=branch.map(p=>p.m.san),want=l.line.moves[branch.length]
if(m.san!==want){
let path=[...seq,m.san].join(' '),other=l.shown?null:l.pool.filter(x=>x.seq===path||x.seq.startsWith(path+' ')).sort((a,b)=>b.weight-a.weight)[0]
if(!other){
if(prefixes.has(path)){l.mood=null;l.note=t('É um lance de teoria, mas sai desta variante. Procure o lance que segue a linha.|Es una jugada de teoría, pero sale de esta variante. Busca la que sigue la línea.|That is a book move, but it leaves this variation. Find the move that follows the line.')}
else{l.misses++;l.mood=6;l.note=t('Esse lance não está na base para esta posição. |Esa jugada no está en la base para esta posición. |That move is not in the book for this position. ')+(l.misses>1?t('Veja a seta e jogue o lance.|Mira la flecha y juega la jugada.|Follow the arrow and play the move.'):t('Tente de novo.|Inténtalo otra vez.|Try again.'));if(l.misses>1)l.shown=true}
render();return explainSlip(point(c,m),prefixes.has(path))}
// Outra continuação da mesma abertura: aceita e troca de linha.
l.line=other;l.queue[l.at]=other}
branch.push(point(c,m));l.shown=false;l.mood=5
l.note=whyMove(m,t('Certo: |Correcto: |Right: '))||t('Certo.|Correcto.|Right.')
moveFeedback(cur(),{auto:true});lessonNext()}
function lessonDone(){
let l=lesson,id=l.side+'|'+l.line.seq,x=lineProgress.lines[id]||{box:0,n:0,ok:0},good=!l.misses
logTry('aberturas',id,good,null,'outro')
x.n++;if(good)x.ok++;x.box=good?Math.min(LESSON.days.length,x.box+1):0
x.due=dayKey(Date.now()+864e5*(good?LESSON.days[x.box-1]:1));lineProgress.lines[id]=x;saveLines()
if(good)l.ok++;l.mood=good?2:null
if(l.line.plan&&!cur().end){l.play=true;l.left=LESSON.extra;l.shown=false;l.note=(good?t('Teoria sem erros! |¡Teoría sin errores! |Theory with no mistakes! '):t('Fim da teoria; esta linha volta amanhã. |Fin de la teoría; esta línea vuelve mañana. |End of theory; this line returns tomorrow. '))+t('Agora jogue a posição seguindo o plano.|Ahora juega la posición siguiendo el plan.|Now play the position, following the plan.');return playNext()}
lessonEnd(good)}
function lessonEnd(good){
let l=lesson;l.over=true;l.busy=false;if(l.at+1===l.queue.length){finishStep('lines');dayParty()}
l.note=l.play?(l.trouble||(l.slips?t('Posição jogada até aqui. O plano continua valendo nas suas partidas.|Posición jugada hasta aquí. El plan sigue valiendo en tus partidas.|Position played out. The plan still applies in your games.'):t('Você seguiu bem, sem nenhum deslize.|Seguiste bien, sin ningún desliz.|You carried on well, with no slips.'))):(good?t('Linha completa, sem erros.|Línea completa, sin errores.|Line complete, no mistakes.'):t('Linha completa. Ela volta amanhã.|Línea completa. Vuelve mañana.|Line complete. It comes back tomorrow.'))+(l.at+1===l.queue.length?' '+t('Resultado: |Resultado: |Result: ')+l.ok+' / '+l.queue.length+t(' sem erros.| sin errores.| without mistakes.'):'')
render()}
// ---------- Depois da teoria: lances contra o motor, com comentário curto
let lessonJob=Promise.resolve()
function lessonAsk(p,n,ms){
let l=lesson,token=version,run=async()=>{
if(needsEngine())await prepareEngine()
if(lesson!==l||token!==version)throw Error('cancel')
return compute(pool[0]||createWorker(),p,0,n,full?threads:1,token,null,ms)}
return lessonJob=lessonJob.catch(()=>{}).then(run)}
const level=v=>clamp(v,-1500,1500)
// A ameaça concreta: a resposta do adversário e o que ela consegue.
function whyFails(p,seq){
let list=follow(p.fen,seq||[],8),r=list[0];if(!r)return ''
let mate=list.findIndex(x=>x.san.includes('#')&&x.color===r.color),why=mate>=0?t('e dá mate|y da mate|and mates'):joined(purposes(r,seq.slice(1),p.m)),net=balance(list,r.color)
return t('Depois de |Tras |After ')+formatMove(p.m)+t(', o adversário responde |, el rival responde |, the opponent replies ')+formatMove(r)+(mate>=0?' ':': ')+why+(mate<0&&net>=2&&!/ganha|gana|wins/.test(why)?t(', e ganha material|, y gana material|, winning material'):'')+'.'}
// Com o lance anterior, uma recaptura não é contada como ganho.
const tell=(m,last)=>{let s=joined(purposes(m,[],last));return s?s+'.':''}
const ideaOf=u=>{let m=new Chess(cur().fen).move(u);return {m,why:whyMove(m)}}
// Na teoria: diz se o lance era jogável ou por que ele falha.
async function explainSlip(p,book){
let l=lesson,k=l.tick,at=branch.length,before=l.note,here=()=>lesson===l&&l.tick===k&&branch.length===at&&!home&&l.note===before
try{
let base=await lessonAsk(cur(),1,400);if(!here())return
let after=p.end?{lines:p.lines}:await lessonAsk(p,1,500);if(!base||!after||!here())return
let sign=l.side==='w'?1:-1,loss=level(base.lines[0].v*sign)-level(after.lines[0].v*sign)
if(loss>LESSON.good)l.note+=' '+whyFails(p,after.lines[0].seq)
else if(!book)l.note+=' '+t('Ele é jogável, só não faz parte desta linha.|Es jugable, solo que no forma parte de esta línea.|It is playable, just not part of this line.')
if(l.shown){let x=ideaOf(l.line.moves[at]);if(x.why)l.note+=' '+t('A ideia do lance certo: |La idea de la jugada correcta: |The idea of the right move: ')+x.why.toLowerCase()}
before=l.note;render()}catch{}}
function engineTrouble(e,l){
if(lesson!==l||e?.message==='cancel')return
l.trouble=t('O motor não respondeu neste aparelho, então o treino termina na teoria.|El motor no respondió en este dispositivo, así que el entrenamiento termina en la teoría.|The engine did not answer on this device, so practice ends with theory.');lessonEnd()}
async function playNext(){
let l=lesson,k=l.tick,stale=()=>lesson!==l||l.tick!==k||home
if(cur().end||l.left<1)return lessonEnd()
try{
if((branch.length%2===0)!==(l.side==='w')){
l.busy=true;render()
let x=await lessonAsk(cur(),1,600);if(stale())return
if(!x?.lines[0])throw Error('engine')
await new Promise(ok=>setTimeout(ok,calm()?0:LESSON.delay));if(stale())return
let c=new Chess(cur().fen),last=cur().m,m=c.move(x.lines[0].seq[0]);branch.push(point(c,m));l.busy=false
l.note=(l.said||'')+' '+t('O adversário jogou |El rival jugó |The opponent played ')+formatMove(m)+': '+(tell(m,last)||t('segue o plano.|sigue el plan.|following the plan.'));l.said=''
if(cur().end)return lessonEnd()}
l.busy=false;l.shown=false;l.tries=0;l.best=lessonAsk(cur(),3,900);l.best.catch(()=>{});render();if(branch.length)moveFeedback(cur(),{auto:true})
}catch(e){engineTrouble(e,l)}}
async function playMove(f){
let l=lesson,k=l.tick,from=cur(),c=new Chess(from.fen),m=c.move(f),p=point(c,m),sign=l.side==='w'?1:-1,stale=()=>lesson!==l||l.tick!==k||home
branch.push(p);l.busy=true;l.mood=12;l.note=needsEngine()?t('Preparando o motor…|Preparando el motor…|Preparing the engine…'):t('Deixa eu ver…|Déjame ver…|Let me see…');render();moveFeedback(p,{auto:true})
try{
let base=await l.best;if(stale())return
let hit=base.lines.find(x=>x.seq[0]===m.lan),after=p.end?p.lines[0]:hit?{v:hit.v,seq:hit.seq.slice(1)}:(await lessonAsk(p,1,600))?.lines[0];if(stale())return
let top=base.lines[0],loss=level(top.v*sign)-level(after.v*sign),best=new Chess(from.fen).move(top.seq[0])
l.busy=false
if(loss>LESSON.weak){
branch.pop();l.slips++;l.tries++;l.mood=6;l.shown=l.tries>1;l.hint=top.seq[0];l.note=tone('miss')+whyFails(p,after.seq)+' '+(l.shown?t('Veja a seta: |Mira la flecha: |Follow the arrow: ')+whyMove(best):t('Tente outro lance.|Prueba otra jugada.|Try another move.'));return render()}
l.left--;l.shown=false;l.mood=loss>LESSON.good?null:m.lan===top.seq[0]?1:4
l.said=loss>LESSON.good?t('Dá para jogar. O motor prefere |Se puede jugar. El motor prefiere |Playable. The engine prefers ')+formatMove(best)+': '+whyMove(best,' ').trim().toLowerCase():(tone('good')||t('Boa! |¡Bien! |Good! '))+capital(tell(m,from.m))
l.note=l.said;playNext()}catch(e){if(!stale())branch.length=branch.indexOf(p)<0?branch.length:branch.indexOf(p);engineTrouble(e,l)}}
const lessonWant=()=>lesson.play?lesson.hint:lesson.line.moves[branch.length]
async function showPlay(){let l=lesson,at=branch.length;try{let x=await l.best;if(lesson!==l||branch.length!==at||!x)return;l.hint=x.lines[0].seq[0];l.slips++;l.shown=true;l.mood=null;l.note=whyMove(new Chess(cur().fen).move(l.hint));render()}catch(e){engineTrouble(e,l)}}
function reachedName(){let name=lesson.fam,seq='';for(let [i,p] of branch.entries()){seq+=(i?' ':'')+p.m.san;name=eco[seq]?.replace(/^[A-E]\d\d · /,'')||name}return translateOpening(name)}
function lessonView(){
let l=lesson,last=l.at+1===l.queue.length,turn=lessonTurn()
html('.tabs','<b class="sp">'+esc(translateOpening(l.fam))+'</b><b>'+(l.at+1)+' / '+l.queue.length+'</b>')
html('#content','<div id="lesson"><div id="coach">'+dog(l.mood)+'<div><strong>'+(l.mood===6?'':l.mood!=null?mark(l.mood):'')+(l.over?t('Linha concluída|Línea terminada|Line finished'):l.play?(turn?t('Sua vez!|¡Tu turno!|Your turn!'):'…')+' <small>'+t('faltam |faltan |left: ')+l.left+'</small>':turn?t('Sua vez!|¡Tu turno!|Your turn!'):'…')+'</strong><p>'+l.note+(l.shown&&turn?' '+t('O lance é |La jugada es |The move is ')+formatMove(l.play?new Chess(cur().fen).move(l.hint):l.line.moves[branch.length],l.side)+'.':'')+'</p></div></div>'+(l.line.plan&&(l.play||l.over)?'<div class="planCard"><b>'+t('O plano|El plan|The plan')+' · '+colorWord(l.side)+'</b><p>'+t(l.line.plan[l.side])+'</p></div>':'')+'<p class="openName">'+ico('book')+' '+esc(l.play?translateOpening(l.fam)+' · '+l.line.name:reachedName())+'</p><div class="freeLine">'+branch.map(p=>(p.m.color==='w'?'<small>'+p.m.before.split(' ')[5]+'.</small>':'')+'<span>'+formatMove(p.m)+'</span>').join(' ')+'</div></div>')
drawNav((l.over?'<button class="main" id="lessonNext">'+(last?t('Nova rodada|Nueva ronda|New round'):t('Próxima linha|Siguiente línea|Next line'))+'</button>':'<button class="main" id="lessonShow" '+(turn&&!l.shown?'':'disabled')+'>'+t('Mostrar o lance|Mostrar la jugada|Show the move')+'</button>')+'<button class="flip" data-nav="5" title="'+flipTitle()+'">'+ico('flip')+'<span>'+t('Virar|Girar|Flip')+'</span></button>')
html('.bottom',(l.over?'<div class="row"><button id="lessonAgain">'+t('Repetir linha|Repetir línea|Repeat line')+'</button><button id="lessonFree">'+t('Ver no tabuleiro livre|Ver en el tablero libre|Open on the free board')+'</button></div>':'')+(l.play&&!l.over?'<button id="lessonStop">'+t('Terminar aqui|Terminar aquí|Finish here')+'</button>':'')+(l.play||l.over?'':'<button id="lineBlind" aria-pressed="'+lineBlind()+'" class="'+(lineBlind()?'on':'')+'">'+blindWord()+'</button>')+'<button id="lessonQuit">'+t('Voltar às aberturas|Volver a las aperturas|Back to openings')+'</button>')
lessonHide();html('footer','');html('#badge','');cg.setAutoShapes([])
if(l.shown&&turn){let m=new Chess(cur().fen).move(lessonWant());cg.setAutoShapes([{orig:m.from,dest:m.to,brush:'rank0'}])}
talk()}
// Às cegas: na teoria, as peças somem e a linha segue pela notação. Mostrar o lance traz as peças de volta.
const lineBlind=()=>kept('paw.linhaCega')==='1'
const blindWord=()=>t('Às cegas|A ciegas|Blindfold|Вслепую')
function lessonHide(){document.body.classList.toggle('linhaCega',!!lesson&&lineBlind()&&!lesson.play&&!lesson.over&&!lesson.shown)}
function endLesson(){document.body.classList.remove('linhaCega');clearTimeout(lessonTimer);lesson=null;document.body.classList.remove('lesson')}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(b.id==='openBack')showOpenings()
if(b.id==='lineBlind'&&lesson){keep('paw.linhaCega',lineBlind()?'0':'1');render();return $('#lineBlind')?.focus()}
if(d.openFam)showFamily(...d.openFam.split('|'))
if(d.openTrain){$('#details').close();startLesson(...d.openTrain.split('|'))}
if(!lesson)return
if(b.id==='lessonStop'){lesson.tick++;return lessonEnd()}
if(b.id==='lessonShow'&&lesson.play)return showPlay()
if(b.id==='lessonShow'){lesson.misses++;lesson.shown=true;lesson.mood=null;lesson.note=whyMove(new Chess(cur().fen).move(lesson.line.moves[branch.length]));render()}
if(b.id==='lessonNext'){if(lesson.at+1<lesson.queue.length){lesson.at++;seatLine()}else startLesson(lesson.side,lesson.fam,lesson.group)}
if(b.id==='lessonAgain')seatLine()
if(b.id==='lessonFree')openFree({line:branch.map(p=>p.m.lan),side:lesson.side})
if(b.id==='lessonQuit'){entrance();showOpenings()}})
const whyMove=(m,lead='')=>{let s=joined(purposes(m));return s?lead+(lead?s:capital(s))+'.':''}

function exploreTitle(){return t('Explorar minhas partidas|Explorar mis partidas|Explore my games|Мои партии по ходам')}
function explorePersonal(){
let games=[],path=[],color='',opponent=''
for(let row of historyRows){
let me=ownedSide(row),moves=row.analyses?.[row.review]?.moves||Object.values(row.analyses||{})[0]?.moves
if(!me||!moves?.length)continue
let h=tagsOf(row.pgn)
if(h.FEN||!['1-0','0-1','1/2-1/2'].includes(h.Result))continue
games.push({me,moves,opponent:(me==='w'?h.Black:h.White)||'',result:h.Result==='1/2-1/2'?1:(h.Result==='1-0')===(me==='w')?0:2})}
let labels=[t('Vitórias|Victorias|Wins|Победы'),t('Empates|Tablas|Draws|Ничьи'),t('Derrotas|Derrotas|Losses|Поражения')]
sheet('aberturas',exploreTitle(),'<button id="leaveTree">'+ico('left')+openingsTitle()+'</button><p>'+t('Resultados do seu ponto de vista em partidas analisadas e concluídas.|Resultados desde tu perspectiva en partidas analizadas y terminadas.|Your results in completed, analyzed games.|Ваши результаты в завершённых разобранных партиях.')+'</p><div class="row"><select id="treeColor" aria-label="'+t('Minha cor|Mi color|My color|Мой цвет')+'"><option value="">'+t('Ambas as cores|Ambos colores|Both colors|Оба цвета')+'</option><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select><select id="treeFoe" aria-label="'+t('Adversário|Rival|Opponent|Соперник')+'"><option value="">'+t('Todos os adversários|Todos los rivales|All opponents|Все соперники')+'</option>'+[...new Set(games.map(g=>g.opponent).filter(Boolean))].sort((a,b)=>a.localeCompare(b,locale())).map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select><button id="treePrev">'+ico('left')+backWord()+'</button><button id="treeRoot">'+t('Posição inicial|Posición inicial|Starting position|Начальная позиция')+'</button></div><div id="treeView"></div>')
function draw(){
let c=new Chess()
for(let san of path)c.move(san)
let legal=new Set(c.moves()),rows=new Map()
for(let g of games){
if(opponent&&opponent!==g.opponent||color&&color!==g.me||!path.every((s,i)=>g.moves[i]?.san===s))continue
let next=g.moves[path.length]?.san
if(!legal.has(next))continue
let row=rows.get(next)||{san:next,n:0,counts:[0,0,0]}
row.n++;row.counts[g.result]++;rows.set(next,row)}
let options=[...rows.values()].sort((a,b)=>b.n-a.n)
let title=eco[path.join(' ')]||'',seq=path.map((s,i)=>(i%2?'':(1+i/2)+'. ')+formatMove(s,i%2?'b':'w')).join(' ')
html('#treeView','<p>'+seq+'</p><div class="personalTree"><div>'+miniBoard(c.fen().split(' ')[0],title||colorWord(c.turn()))+'</div><section><strong>'+labels.join(' / ')+'</strong>'+options.map((o,i)=>'<button data-tree="'+i+'"><b>'+formatMove(o.san,c.turn())+' × '+o.n+'</b><span>'+o.counts.map(n=>Math.round(100*n/o.n)+'%').join(' / ')+'</span></button>').join('')+(!options.length?'<p>'+t('Nenhuma continuação registrada.|No hay continuaciones registradas.|No recorded continuation.|Нет записанных продолжений.')+'</p>':'')+'</section></div>')
$('#treePrev').disabled=$('#treeRoot').disabled=!path.length
$('#treeView').onclick=e=>{
let button=e.target.closest('[data-tree]')
if(button){path.push(options[+button.dataset.tree].san);draw()}}}
$('#leaveTree').onclick=showOpenings
$('#treePrev').onclick=()=>{path.pop();draw()}
$('#treeRoot').onclick=()=>{path=[];draw()}
$('#treeFoe').onchange=e=>{opponent=e.target.value;draw()}
$('#treeColor').onchange=e=>{color=e.target.value;draw()}
draw()}
