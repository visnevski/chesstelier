// ---------- Treino de aberturas: linhas da base CC0 do Lichess, escolhidas a partir das partidas do usuário
const LESSON={perRound:5,days:[1,3,7,16,35,90],maxPlies:20,delay:450}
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
await loadLines()
if(home&&!historyRows.length)await refreshHistory()
if(away('aberturas'))return
let mine=myOpenings(),done=Object.values(lineProgress.lines),due=done.filter(x=>x.due<=dayKey()).length
sheet('aberturas',openingsTitle(),'<p class="mut">'+t('O app joga um lado e você responde pelo outro, seguindo linhas conhecidas.|La app juega con un bando y tú respondes con el otro, siguiendo líneas conocidas.|The app plays one side and you answer for the other, following known lines.')+(done.length?' '+t('Linhas treinadas: |Líneas entrenadas: |Lines practiced: ')+done.length+' · '+t('para rever: |para repasar: |to review: ')+due+'.':'')+'</p><h4>'+t('Suas aberturas|Tus aperturas|Your openings')+'</h4>'+
(mine.length?mine.slice(0,8).map(g=>'<div class="openRow"><div class="sp"><b>'+esc(translateOpening(g.fam))+'</b><small>'+colorWord(g.side)+' · '+resultText(g)+'</small><p>'+exitText(g)+'</p></div><div class="openActions"><button class="main" data-open-train="'+openKey(g.side,g.fam)+'">'+t('Treinar|Entrenar|Practice')+'</button><button data-open-fam="'+openKey(g.side,g.fam)+'">'+t('Variantes|Variantes|Variations')+'</button></div></div>').join(''):'<p>'+t('Analise partidas suas para ver aqui o que você mais joga. Você já pode treinar qualquer abertura da lista abaixo.|Analiza tus partidas para ver aquí lo que más juegas. Ya puedes entrenar cualquier apertura de la lista.|Analyze your games to see what you play most. You can already practice any opening from the list below.')+'</p>'+(accounts.size?'':accountHelp()))+
'<h4>'+t('Todas as aberturas|Todas las aperturas|All openings')+'</h4><input id="openSearch" type="search" autocomplete="off" aria-label="'+t('Buscar abertura|Buscar apertura|Search openings')+'" placeholder="'+t('Buscar abertura|Buscar apertura|Search openings')+'"><div id="openList"></div><p class="mut"><small>'+t('Linhas da base de aberturas do Lichess (CC0). Ela dá nomes às variantes, mas não diz quais são as mais jogadas nem avalia os lances.|Líneas de la base de aperturas de Lichess (CC0). Da nombre a las variantes, pero no indica cuáles se juegan más ni evalúa las jugadas.|Lines from the Lichess openings database (CC0). It names variations but does not say which are most popular or rate the moves.')+'</small></p>')
$('#openSearch').oninput=listOpenings;listOpenings()}
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function listOpenings(){
let q=plain($('#openSearch').value.trim()),all=[...openingBook().families.values()].filter(f=>f.lines.length&&(!q||plain(f.name+' '+translateOpening(f.name)).includes(q))).sort((a,b)=>b.lines.length-a.lines.length)
html('#openList',all.slice(0,q?20:10).map(f=>'<button class="opRow link" data-open-fam="'+openKey(f.side,f.name)+'"><b>'+esc(translateOpening(f.name))+'</b><span>'+f.lines.length+' '+(f.lines.length>1?t('linhas|líneas|lines'):t('linha|línea|line'))+'</span></button>').join('')||'<p>'+t('Nenhuma abertura com esse nome.|Ninguna apertura con ese nombre.|No opening with that name.')+'</p>')}
function showFamily(side,name){
let f=openingBook().families.get(name);if(!f)return
let groups={};for(let l of f.lines)(groups[l.group]??=[]).push(l)
let head=translateOpening(name),short=g=>{let s=translateOpening(name+': '+g);return s.startsWith(head)?capital(s.slice(head.length).replace(/^[,:] /,'')):s}
sheet('aberturas',esc(head),'<div class="row"><span>'+t('Jogar de|Jugar con|Play as')+'</span>'+['w','b'].map(c=>'<button data-open-fam="'+openKey(c,name)+'" aria-pressed="'+(side===c)+'" class="'+(side===c?'on':'')+'">'+colorWord(c)+'</button>').join('')+'<div class="sp"></div><button id="openBack">← '+openingsTitle()+'</button></div><p><button class="main" data-open-train="'+openKey(side,name)+'">'+t('Treinar todas as variantes|Entrenar todas las variantes|Practice all variations')+'</button></p>'+
Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).map(([g,list])=>{let ok=list.filter(l=>lineProgress.lines[side+'|'+l.seq]?.box>0).length;return '<button class="opRow link" data-open-train="'+openKey(side,name,g||'*')+'"><b>'+(g?esc(short(g)):t('Linha principal|Línea principal|Main line'))+'</b><span>'+ok+' / '+list.length+'</span></button>'}).join(''))}

function startLesson(side,fam,group){
let f=openingBook().families.get(fam);if(!f)return
let pool=f.lines.filter(l=>!group||l.group===(group==='*'?'':group)),mine=home||historyRows.length?myOpenings().find(g=>g.side===side&&g.fam===fam)?.paths||[]:[],today=dayKey()
// Primeiro as que venceram, depois as novas mais próximas do que o usuário já joga.
let near=l=>Math.max(0,...mine.map(p=>{let i=0;while(i<p.length&&p[i]===l.moves[i])i++;return i}))/l.moves.length
let rank=l=>{let x=lineProgress.lines[side+'|'+l.seq];return x?x.due<=today?100-x.box:-50-x.box:l.weight+4*near(l)}
let queue=[...pool].sort((a,b)=>rank(b)-rank(a)).slice(0,LESSON.perRound)
if(!queue.length)return
blankGame(START);lesson={side,fam,group,pool,queue,at:0,ok:0};flip=side==='b';document.body.classList.add('lesson');cg.redrawAll();seatLine();window.scrollTo(0,0)}
function seatLine(){
clearTimeout(lessonTimer);branch=[];Object.assign(lesson,{line:lesson.queue[lesson.at],misses:0,shown:false,over:false,note:t('Jogue o lance da teoria.|Juega la jugada de la teoría.|Play the book move.'),mood:null});lessonNext()}
const lessonTurn=()=>!!lesson&&!lesson.over&&(branch.length%2===0)===(lesson.side==='w')
function lessonNext(){
let l=lesson
if(branch.length>=l.line.moves.length)return lessonDone()
render()
if(!lessonTurn())lessonTimer=setTimeout(()=>{if(lesson!==l||home)return
let c=new Chess(cur().fen);branch.push(point(c,c.move(l.line.moves[branch.length])));l.shown=false;render();moveFeedback(cur(),{auto:true});if(branch.length>=l.line.moves.length)lessonDone()},calm()?150:LESSON.delay)}
function lessonMove(f){
let l=lesson;if(!lessonTurn())return render()
let c=new Chess(cur().fen),m=c.move(f),seq=branch.map(p=>p.m.san),want=l.line.moves[branch.length]
if(m.san!==want){
let path=[...seq,m.san].join(' '),other=l.shown?null:l.pool.filter(x=>x.seq===path||x.seq.startsWith(path+' ')).sort((a,b)=>b.weight-a.weight)[0]
if(!other){
if(prefixes.has(path)){l.mood=null;l.note=t('É um lance de teoria, mas sai desta variante. Procure o lance que segue a linha.|Es una jugada de teoría, pero sale de esta variante. Busca la que sigue la línea.|That is a book move, but it leaves this variation. Find the move that follows the line.')}
else{l.misses++;l.mood=6;l.note=t('Esse lance não está na base para esta posição. |Esa jugada no está en la base para esta posición. |That move is not in the book for this position. ')+(l.misses>1?t('Veja a seta e jogue o lance.|Mira la flecha y juega la jugada.|Follow the arrow and play the move.'):t('Tente de novo.|Inténtalo otra vez.|Try again.'));if(l.misses>1)l.shown=true}
return render()}
// Outra continuação da mesma abertura: aceita e troca de linha.
l.line=other;l.queue[l.at]=other}
branch.push(point(c,m));l.shown=false;l.mood=5
l.note=whyMove(m,t('Certo: |Correcto: |Right: '))||t('Certo.|Correcto.|Right.')
moveFeedback(cur(),{auto:true});lessonNext()}
function lessonDone(){
let l=lesson,id=l.side+'|'+l.line.seq,x=lineProgress.lines[id]||{box:0,n:0,ok:0},good=!l.misses
x.n++;if(good)x.ok++;x.box=good?Math.min(LESSON.days.length,x.box+1):0
x.due=dayKey(Date.now()+864e5*(good?LESSON.days[x.box-1]:1));lineProgress.lines[id]=x;saveLines()
l.over=true;if(l.at+1===l.queue.length){finishStep('lines');dayParty()}if(good)l.ok++;l.mood=good?2:null
l.note=(good?t('Linha completa, sem erros.|Línea completa, sin errores.|Line complete, no mistakes.'):t('Linha completa. Ela volta amanhã.|Línea completa. Vuelve mañana.|Line complete. It comes back tomorrow.'))+(l.at+1===l.queue.length?' '+t('Resultado: |Resultado: |Result: ')+l.ok+' / '+l.queue.length+t(' sem erros.| sin errores.| without mistakes.'):'')
render()}
function reachedName(){let name=lesson.fam,seq='';for(let [i,p] of branch.entries()){seq+=(i?' ':'')+p.m.san;name=eco[seq]?.replace(/^[A-E]\d\d · /,'')||name}return translateOpening(name)}
function lessonView(){
let l=lesson,last=l.at+1===l.queue.length,turn=lessonTurn()
html('.tabs','<b class="sp">'+esc(translateOpening(l.fam))+'</b><b>'+(l.at+1)+' / '+l.queue.length+'</b>')
html('#content','<div id="lesson"><div id="coach">'+dog(l.mood)+'<div><strong>'+(l.mood===6?'':l.mood!=null?mark(l.mood):'')+(l.over?t('Linha concluída|Línea terminada|Line finished'):turn?t('Sua vez!|¡Tu turno!|Your turn!'):'…')+'</strong><p>'+l.note+(l.shown&&turn?' '+t('O lance é |La jugada es |The move is ')+formatMove(l.line.moves[branch.length],l.side)+'.':'')+'</p></div></div><p class="openName">'+ico('book')+' '+esc(reachedName())+'</p><div class="freeLine">'+branch.map(p=>(p.m.color==='w'?'<small>'+p.m.before.split(' ')[5]+'.</small>':'')+'<span>'+formatMove(p.m)+'</span>').join(' ')+'</div></div>')
drawNav((l.over?'<button class="main" id="lessonNext">'+(last?t('Nova rodada|Nueva ronda|New round'):t('Próxima linha|Siguiente línea|Next line'))+'</button>':'<button class="main" id="lessonShow" '+(turn&&!l.shown?'':'disabled')+'>'+t('Mostrar o lance|Mostrar la jugada|Show the move')+'</button>')+'<button class="flip" data-nav="5" title="'+flipTitle()+'">'+ico('flip')+'<span>'+t('Virar|Girar|Flip')+'</span></button>')
html('.bottom',(l.over?'<div class="row"><button id="lessonAgain">'+t('Repetir linha|Repetir línea|Repeat line')+'</button><button id="lessonFree">'+t('Ver no tabuleiro livre|Ver en el tablero libre|Open on the free board')+'</button></div>':'')+'<button id="lessonQuit">'+t('Voltar às aberturas|Volver a las aperturas|Back to openings')+'</button>')
html('footer','');html('#badge','');cg.setAutoShapes([])
if(l.shown&&turn){let m=new Chess(cur().fen).move(l.line.moves[branch.length]);cg.setAutoShapes([{orig:m.from,dest:m.to,brush:'rank0'}])}
talk()}
function endLesson(){clearTimeout(lessonTimer);lesson=null;document.body.classList.remove('lesson')}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(b.id==='openBack')showOpenings()
if(d.openFam)showFamily(...d.openFam.split('|'))
if(d.openTrain){$('#details').close();startLesson(...d.openTrain.split('|'))}
if(!lesson)return
if(b.id==='lessonShow'){lesson.misses++;lesson.shown=true;lesson.mood=null;lesson.note=whyMove(new Chess(cur().fen).move(lesson.line.moves[branch.length]));render()}
if(b.id==='lessonNext'){if(lesson.at+1<lesson.queue.length){lesson.at++;seatLine()}else startLesson(lesson.side,lesson.fam,lesson.group)}
if(b.id==='lessonAgain')seatLine()
if(b.id==='lessonFree')openFree({line:branch.map(p=>p.m.lan),side:lesson.side})
if(b.id==='lessonQuit'){entrance();showOpenings()}})
const whyMove=(m,lead='')=>{let s=joined(purposes(m));return s?lead+(lead?s:capital(s))+'.':''}
