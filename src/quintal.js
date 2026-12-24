// ---------- Quintal de treino: posições dos seus próprios erros, com repetição espaçada. Tudo local.
const YARD={steps:[1,3,7,16,35,90],round:10,fresh:5,lap:[10,20],recent:20,depth:14}
const yardName=()=>t('Quintal de treino|Patio de entrenamiento|Training yard')
const roundName=()=>t('Ronda do dia|Ronda del día|Daily round'),lapName=()=>t('Voltas no quintal|Vueltas al patio|Yard laps'),walkName=()=>t('Passeio de hoje|Paseo de hoy|Today’s walk')
const addDays=(k,n)=>{let d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return dayKey(+d)}
let drill=null,yard=null,yardCards=new Map(),drillTick
// cada motivo de erro vira um tema de treino
const themes=()=>({hang:t('peças deixadas em risco|piezas dejadas en peligro|pieces left at risk'),ignored:t('ameaças que você não viu|amenazas que no viste|threats you missed'),guardGone:t('peças que perderam a defesa|piezas que perdieron su defensa|pieces that lost their defender'),trade:t('trocas ruins|malos cambios|bad trades'),missed:t('material que você podia ganhar|material que podías ganar|material you could have won'),loses:t('sequências que perdem material|secuencias que pierden material|sequences that lose material'),fork:t('ataques duplos|ataques dobles|double attacks'),mate:t('mates que você permitiu|mates que permitiste|mates you allowed'),missedMate:t('mates que você deixou passar|mates que dejaste pasar|mates you missed'),castle:t('roque e segurança do rei|enroque y seguridad del rey|castling and king safety'),shield:t('peões que protegem o rei|peones que protegen al rey|pawns that protect the king')})
function whyOf(c){
if(c.why!=null)return c.why
let m=new Chess(c.fen).move(c.san),{lines,reply,after:y}=c,x=lines[0].v
let sign=m.color==='w'?1:-1,seq=reply||[]
try{return c.why=cause({k:8,x:sign*x,y:sign*y,mate:sign*y<=-C.mateThreshold,trade:exchange(m,seq)},m,{fen:m.before,lines},{fen:m.after,lines:[{v:y,seq}]},false)?.k||''}catch{return c.why=''}}
function cardsOf(g){
if(g.cards)return
g.cards=[]
let r=historyRows[g.row],depths=Object.keys(r.analyses).map(Number).sort((a,b)=>b-a),rows=r.analyses[depths[0]].moves,tags=tagsOf(r.pgn)
for(let x of g.mine){if(x.k<6)continue
let m=rows[x.ply-1],next=rows[x.ply],lines=(m.bestLines||[]).filter(l=>l.uci?.length).map(l=>({v:scoreOf(l),seq:l.uci.slice(0,10)})),after=scoreOf((m.scoring||m).after)
if(!lines.length||after==null)continue
let c=new Chess(x.before),move;try{move=c.move(x.san)}catch{continue}
if(lines[0].seq[0]===move.lan)continue
let reply=next?.bestLines?.[0]?.uci?.slice(0,10)||[]
g.cards.push({id:g.key+':'+x.ply,fen:x.before,san:x.san,color:g.side,lines,after,reply,d:m.scoring?.depth||m.depth||C.reviewDepth,k:x.k,ply:x.ply,loss:x.loss,when:g.when,op:g.op,res:g.res,white:tags.White,black:tags.Black,we:tags.WhiteElo,be:tags.BlackElo})}}
function harvest(){
let out=new Map()
for(let g of myGames()){cardsOf(g);for(let c of g.cards)out.set(c.id,c)}
return out}
async function loadYard(){
historyRows.length||await historyList();await linesOnce();yardCards=harvest()
if(!yard){let x=null;try{x=await metaStore('readonly',s=>s.get('treino'))}catch{}
yard=x&&x.cards?x:{cards:{},lap:null}}
if(yard.lap?.ids.some(id=>!yardCards.has(id)))yard.lap=null
return yard}
const saveYard=()=>metaStore('readwrite',s=>s.put(yard,'treino')).catch(()=>{})
const serious=()=>[...yardCards.values()].filter(c=>c.k>=7)
function roundCards(today=dayKey()){
let all=serious(),due=all.filter(c=>yard.cards[c.id]?.due<=today).sort((a,b)=>yard.cards[a.id].due<yard.cards[b.id].due?-1:1)
let quota=Math.max(0,YARD.fresh-all.filter(c=>yard.cards[c.id]?.first===today).length),fresh=all.filter(c=>!yard.cards[c.id]).sort((a,b)=>b.when-a.when||b.loss-a.loss)
// Erros nas aberturas favoritas ainda sem medalha entram antes, em até metade das vagas novas.
let fav=fresh.filter(c=>{let k=favKey(c.color,c.op);return lineProgress.fav?.[k]&&!lineProgress.medals?.[k]}).slice(0,Math.floor(quota/2));fresh=[...fav,...fresh.filter(c=>!fav.includes(c))].slice(0,quota)
return {due:due.length,fresh:fresh.length,list:[...due,...fresh].slice(0,YARD.round)}}
// acerto afasta a próxima revisão; erro traz a posição de volta no dia seguinte
function schedule1(id,ok,today=dayKey()){
let x=yard.cards[id]??={box:0,first:today,seen:0,ok:0};x.seen++;if(ok)x.ok++
x.box=ok?Math.min(YARD.steps.length,x.box+1):0;x.last=today;x.due=addDays(today,ok?YARD.steps[x.box-1]:1);return x}
function walk(){
let today=dayKey(),saved=diary()[today]?.plan
if(saved&&saved.every(x=>x.k!=='round'||Array.isArray(x.scope))&&saved.every(x=>x.ids?x.ids.every(id=>yardCards.has(id)):x.k==='loss'?myGames().some(g=>g.key===x.key&&g.res==='l'):x.scope?.every(id=>yardCards.has(id))))return saved
if(saved)logDay(d=>{delete d.plan;delete d.done})
let plan=[],games=notebook=myGames(),near=games.slice(-YARD.recent),keys=new Set(near.map(g=>g.key)),pool=serious().filter(c=>keys.has(c.id.slice(0,c.id.lastIndexOf(':')))),names=themes(),by={}
for(let c of pool)if(names[whyOf(c)])(by[c.why]??=[]).push(c)
let [why,list]=Object.entries(by).sort((a,b)=>b[1].length-a[1].length)[0]||[]
let late=c=>yard.cards[c.id]?.last||'';if(list)plan.push({k:'theme',why,ids:list.sort((a,b)=>late(a)<late(b)?-1:late(a)>late(b)?1:b.when-a.when).slice(0,3).map(c=>c.id)})
let ops=new Map();for(let g of near)if(g.op){let x=ops.get(g.op)||{n:0,ids:[]};x.n++;x.ids.push(...g.cards.filter(c=>c.ply<=NOTES.opening*2).map(c=>c.id));ops.set(g.op,x)}
let bad=[...ops].filter(([,x])=>x.n>1&&x.ids.length).sort((a,b)=>b[1].ids.length/b[1].n-a[1].ids.length/a[1].n)[0]
if(bad)plan.push({k:'opening',op:bad[0],n:bad[1].n,ids:bad[1].ids.slice(-3)})
let lost=games.filter(g=>g.res==='l').at(-1);if(lost)plan.push({k:'loss',key:lost.key,foe:lost.foe})
let r=roundCards();if(r.list.length)plan.unshift({k:'round',scope:r.list.map(c=>c.id),n:r.list.length})
if(plan.length)logDay(d=>{d.plan=plan});return plan}
const finishStep=k=>logDay(d=>{d.done=[...new Set([...d.done||[],k])]})
const playedToday=d=>new Set((d?.answers||[]).filter(a=>a.played&&yardCards.get(a.id)?.color===a.side).map(a=>a.id)).size
const activeDay=d=>dayCount(d)>=3||!!d?.daily
const streakRun=()=>{let log=diary();return daysRun(k=>activeDay(log[k]),dayKey(),addDays)}
const streak=()=>streakRun().n
function week(){
let log=diary(),now=new Date(),first=addDays(dayKey(),-(now.getDay()+6)%7),{ice}=streakRun()
return '<div class="week">'+Array.from({length:7},(_,i)=>{let k=addDays(first,i),x=log[k]||{},on=activeDay(x),d=new Date(k+'T12:00:00'),text=d.toLocaleDateString(locale(),{weekday:'long'})+': '+(on?t('treinou|entrenaste|trained'):ice.includes(k)?t('congelado|congelado|frozen|заморожен'):k>dayKey()?'—':t('sem treino|sin entreno|no training'))
return '<span class="'+(on?'hit':'')+(k===dayKey()?' now':'')+'" title="'+text+'" aria-label="'+text+'"><small>'+d.toLocaleDateString(locale(),{weekday:'narrow'})+'</small><b>'+(on?flame(1):ice.includes(k)?'❄':d.getDate())+'</b></span>'}).join('')+'</div>'}
const plural=(n,s)=>n+' '+t(s).split('/')[lang===3?ruForm(n):n===1?0:1]
function lapTable(){
let laps=yard.lap?.rounds||[];if(!laps.length)return ''
return '<div class="laps"><b>'+t('Volta|Vuelta|Lap')+'</b><b>'+t('Acertos|Aciertos|Solved')+'</b><b>'+t('Tempo por posição|Tiempo por posición|Time per position')+'</b>'+laps.slice(-6).map((x,i)=>'<span>'+(Math.max(0,laps.length-6)+i+1)+'</span><span>'+x.ok+' / '+x.n+'</span><span>'+Math.round(x.ms/x.n/1000)+' s</span>').join('')+'</div>'}
async function openYard(){
sheet('quintal',yardName(),pupWait());await new Promise(r=>setTimeout(r,20));await loadYard()
if(away('quintal'))return
let all=serious(),head='<p class="mut">'+t('Posições dos seus próprios erros, guardadas só neste navegador.|Posiciones de tus propios errores, guardadas solo en este navegador.|Positions from your own mistakes, kept in this browser only.')+'</p>'
if(!all.length)return sheet('quintal',yardName(),head+(historyRows.some(ownedSide)?pupSays(5,t('Suas partidas analisadas não têm erros graves para treinar. Analise mais partidas ou veja os problemas.|Tus partidas analizadas no tienen errores graves para entrenar. Analiza más partidas o prueba los problemas.|Your analyzed games have no serious mistakes to practice. Analyze more games or try the puzzles.|В ваших партиях нет грубых ошибок для тренировки. Проанализируйте ещё партии или решайте задачи.'))+'<div class="row"><button class="main" data-go="partidas">'+PLACES().partidas[1]+'</button><button data-go="problemas">'+pzTitle()+'</button></div>':pupSays(5,t('Ainda não há erros seus para treinar.|Todavía no hay errores tuyos para entrenar.|No mistakes of yours to practice yet.'))+accountHelp()))
let plan=walk(),day=diary()[dayKey()]||{},done=new Set(day.done||[]),r=roundCards(),names=themes(),n=streak(),boxes=all.map(c=>yard.cards[c.id]?.box??-1),firm=boxes.filter(b=>b>=4).length,fresh=boxes.filter(b=>b<0).length
let say=x=>x.k==='round'?[roundName(),t('Treinar |Entrenar |Practice ')+plural(x.n,'posição/posições|posición/posiciones|position/positions')]:x.k==='theme'?[plural(x.ids.length,'posição/posições|posición/posiciones|position/positions')+': '+names[x.why],t('É o seu erro mais comum nas últimas partidas|Es tu error más común en las últimas partidas|Your most common mistake in recent games')]:x.k==='opening'?[esc(openingFamily(x.op)),t('A abertura em que você mais erra no começo|La apertura en la que más fallas al inicio|The opening where you slip most early on')]:[t('Rever a última derrota|Revisar la última derrota|Review your last loss'),t('Contra |Contra |Against ')+esc(x.foe||'—')]
sheet('quintal',yardName(),head+'<div class="yardTop"><div>'+flame(n)+'<b>'+n+'</b><small>'+daysWord(n)+'</small></div>'+week()+'</div>'+
'<p class="mut">'+dayCount(day)+' / 3 · '+streakRule()+'</p><h4>'+walkName()+' · '+plan.filter(x=>done.has(x.k)).length+' / '+plan.length+'</h4>'+plan.map((x,i)=>{let [a,b]=say(x);return '<div class="step'+(done.has(x.k)?' ok':'')+'"><i aria-hidden="true">'+(done.has(x.k)?'✓':i+1)+'</i><span><b>'+a+'</b><small>'+b+'</small></span><button data-walk="'+i+'">'+(done.has(x.k)?t('Repetir|Repetir|Again'):t('Começar|Empezar|Start'))+'</button></div>'}).join('')+
'<h4>'+roundName()+'</h4><div class="step plain"><span><b>'+(r.list.length?plural(r.due,'posição para rever/posições para rever|posición para repasar/posiciones para repasar|position to review/positions to review')+' · '+plural(r.fresh,'nova/novas|nueva/nuevas|new/new'):t('Tudo em dia. Volte amanhã.|Todo al día. Vuelve mañana.|All caught up. Come back tomorrow.'))+'</b><small>'+t('Acertou, a posição volta mais tarde (1, 3, 7, 16, 35 e 90 dias). Errou, volta amanhã.|Si aciertas, la posición vuelve más tarde (1, 3, 7, 16, 35 y 90 días). Si fallas, vuelve mañana.|Solve it and it returns later (1, 3, 7, 16, 35 and 90 days). Miss it and it returns tomorrow.')+'</small></span><button data-yard="round" class="main" '+(r.list.length?'':'disabled')+'>'+t('Começar|Empezar|Start')+'</button></div>'+
'<div class="tiles">'+[[t('Novas|Nuevas|New'),fresh],[t('Em treino|En práctica|In practice'),all.length-fresh-firm],[t('Firmes|Firmes|Solid'),firm]].map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')+'</div>'+
'<h4>'+lapName()+'</h4><div class="step plain"><span><b>'+(yard.lap?plural(yard.lap.ids.length,'posição/posições|posición/posiciones|position/positions')+t(' na turma| en el grupo| in the set'):t('Sempre as mesmas posições, volta após volta|Siempre las mismas posiciones, vuelta tras vuelta|The same positions, lap after lap'))+'</b><small>'+t('O objetivo é acertar mais e pensar menos tempo a cada volta. Não muda a agenda da ronda.|La meta es acertar más y tardar menos en cada vuelta. No cambia la agenda de la ronda.|Aim to solve more, faster, on every lap. It does not change your daily round.')+'</small></span>'+(yard.lap?'<button data-yard="lap" class="main">'+t('Nova volta|Nueva vuelta|New lap')+'</button>':YARD.lap.filter((x,i)=>!i||all.length>=x).map(x=>'<button data-yard="set'+x+'">'+Math.min(x,all.length)+'</button>').join(''))+'</div>'+lapTable()+(yard.lap?'<button data-yard="reset">'+t('Trocar de turma|Cambiar de grupo|Change the set')+'</button>':''))
$('#details').scrollTop=0}
function startStep(i){
let x=walk()[i];if(!x)return
if(x.k==='loss'){let row=historyRows.findIndex(r=>histID(r.pgn)===x.key);finishStep('loss');if(row>=0){let item=historyRows[row];$('#details').close();review=C.reviewOptions.includes(item.review)?item.review:C.reviewDepth;importNow(item.pgn,item)}return}
startDrill(x.k,x.k==='round'?roundCards().list:x.ids.map(id=>yardCards.get(id)).filter(Boolean))}
function yardAction(a){
if(a==='round')return startDrill('round',roundCards().list)
if(a==='reset'){yard.lap=null;saveYard();return openYard()}
if(a.startsWith('set')){let n=+a.slice(3);yard.lap={ids:serious().sort((a,b)=>b.when-a.when||b.loss-a.loss).slice(0,n).map(c=>c.id),rounds:[]};saveYard()}
startDrill('lap',yard.lap.ids.map(id=>yardCards.get(id)).filter(Boolean))}
function startDrill(kind,list){
if(!list.length)return toast(t('Nenhuma posição para treinar agora.|No hay posiciones para entrenar ahora.|No positions to practice right now.'))
$('#details').close();drill={kind,total:list.length,list:[...list],at:0,ok:0,done:0,ms:0,again:new Set(),res:{}};seat()}
// coloca a posição no tabuleiro com a análise já guardada, sem refazer a partida
function seat(){
let card=drill.list[drill.at],c=new Chess(card.fen),a=point(c),m=c.move(card.san),b=point(c,m)
markPlace();endFree();silence();closeMatch();stop();version++;if(liveJob||pool.length!==1)clearPool()
m.times={};put(a,{lines:card.lines,d:Math.min(card.d,YARD.depth),done:true});if(!b.end)put(b,{lines:[{v:card.after,seq:card.reply}],d:Math.min(card.d,YARD.depth),done:true})
game=[a,b];moves=[m];h={White:card.white,Black:card.black,WhiteElo:card.we,BlackElo:card.be,Result:'*'};me=card.color;book=0;opening=card.op;original='';timed=example=legacy=false;rawAcc=savedRecord=null
home=scanning=verifying=deepDone=failed=unverified=false;plan=new Map();pendingDeep.clear();deepBuffer.clear();verified={};chosen=new Set();known.clear();cycle=null;extra=null
document.body.classList.remove('home');document.body.classList.add('drilling')
idx=0;tab=0;branch=[];attempt=lastAttempt=null;training=true;wrong=shown=solved=false;flip=card.color==='b'
drill.answered=false;srYardSave();drill.start=window.performance.now();drill.spent=0
cg.redrawAll();render();if(!pool.length&&!needsEngine())createWorker();window.scrollTo(0,0);clearInterval(drillTick);drillTick=setInterval(drillClock,500)}
const drillMs=()=>drill.answered?drill.spent:window.performance.now()-drill.start
function drillClock(){let el=$('#drillClock');if(!drill)clearInterval(drillTick);else if(el)el.textContent=clock(drillMs()/1000)}
// só a primeira resposta de cada posição conta
function drillAnswer(ok,played=false){
if(!drill||drill.answered)return
let card=drill.list[drill.at],repeat=drill.again.has(drill.at);drill.spent=drillMs();drill.answered=true;drill.last=ok
if(drill.res[drill.at])return // refazer não conta duas vezes
drill.res[drill.at]={ok}
if(!repeat){drill.done++;drill.ms+=drill.spent;if(ok)drill.ok++
logDay(d=>{(d.answers??=[]).push({played,id:card.id,key:card.id.slice(0,card.id.lastIndexOf(':')),side:card.color});d.drills=(d.drills||0)+1;d.right=(d.right||0)+(ok?1:0)})
logTry('quintal',card.id,ok,drill.spent,tryTheme(card),card.fen)
if(drill.kind!=='lap'){schedule1(card.id,ok);saveYard()
if(!ok){drill.again.add(drill.list.length);drill.list.push(card)}}}
srYardSave()}
function nextDrill(){if(!drill.answered)return;drill.at++;if(drill.at<drill.list.length)seat();else endDrill()}
function leaveDrill(){drill=null;clearInterval(drillTick);document.body.classList.remove('drilling')}
function endDrill(){
let x=drill;if(x.kind==='weak'){}else if(x.kind==='lap'){yard.lap.rounds.push({at:Date.now(),ok:x.ok,n:x.done,ms:Math.round(x.ms)});saveYard()}else if(Object.keys(x.res).length>=x.total)finishStep(x.kind)
srClear('quintal')
leaveDrill();entrance()
let text=x.ok+t(' de | de | of ')+x.done+t(' certas na primeira · média de | correctas a la primera · media de | solved first try · average ')+Math.round(x.ms/x.done/1000)+t(' s por posição| s por posición| s per position'),old=x.kind==='lap'&&yard.lap.rounds.at(-2)
detail(t('Treino concluído|Entrenamiento completado|Practice complete'),'<div class="drillEnd">'+(custom.pibble===false?'':dog(x.ok*2>=x.done?1:4,true))+'<p><b>'+text+'</b></p>'+(old?'<p>'+t('Volta anterior: |Vuelta anterior: |Previous lap: ')+old.ok+' / '+old.n+' · '+Math.round(old.ms/old.n/1000)+' s</p>':'')+week()+'<button id="yardBack" class="main">'+t('Voltar ao quintal|Volver al patio|Back to the yard')+'</button></div>');dayParty()}
function quitDrill(){leaveDrill();entrance();openYard()}
function drillTop(){
let card=drill.list[drill.at],again=drill.again.has(drill.at)
return '<div class="drillTop"><b>'+Math.min(drill.at+1,drill.total)+' / '+drill.total+(drill.res[drill.at]?drill.res[drill.at].ok?' ✓':' ✗':'')+'</b><span class="cut">'+(drill.kind==='lap'?lapName():drill.kind==='round'?roundName():drill.kind==='weak'?weakTitle():walkName())+(again?' · '+t('de novo|otra vez|again')+' '+(drill.at-drill.total+1):'')+'</span><span id="drillClock" role="timer">'+clock(drillMs()/1000)+'</span><button id="drillPrev" '+(drill.at?'':'disabled')+'>'+t('Anterior|Anterior|Previous|Назад')+'</button>'+(drill.answered?'':'<button id="drillSkip">'+t('Pular|Saltar|Skip|Пропустить')+'</button>')+'<button id="quitDrill">'+t('Sair|Salir|Exit')+'</button></div>'}
function drillBar(){
let wait=attempt&&!attempt.ready
return (attempt||shown?quizButtons():'')+'<button class="main" id="'+(drill.answered?'nextDrill':'train')+'" '+(wait?'disabled':'')+'>'+(drill.answered?drill.at+1<drill.list.length?t('Próxima posição|Siguiente posición|Next position'):t('Concluir|Terminar|Finish'):t('Revelar resposta|Mostrar respuesta|Reveal answer'))+'</button>'}
function drillStory(){
let card=drill.list[drill.at],d=new Date(card.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'})
return drill.answered?t('Na partida de |En la partida del |In your game of ')+d+t(' você jogou | jugaste | you played ')+formatMove(moves[0])+'.':t('Sua partida de |Tu partida del |Your game of ')+d+'. '+colorWord(card.color)+t(' jogam.| juegan.| to move.')}
