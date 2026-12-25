// ---------- Meu repertório: árvore das partidas e das linhas treinadas, favoritas, teste final e medalhas
const repTitle=()=>t('Meu repertório|Mi repertorio|My repertoire|Мой репертуар')
let rt=null,rtRun=0,linesRead=false,repSide='w'
async function linesOnce(){if(!linesRead){linesRead=true;await loadLines()}lineProgress.fav??={};lineProgress.medals??={};return lineProgress}
const linesOk=v=>v.lines&&typeof v.lines==='object'&&Object.values(v.lines).every(x=>[x.box,x.n,x.ok].every(Number.isInteger)&&/^\d{4}-\d\d-\d\d$/.test(x.due))&&Object.entries(v.fav||{}).every(([k,x])=>/^[wb]\|.{1,120}$/.test(k)&&x===true)&&Object.entries(v.medals||{}).every(([k,x])=>/^[wb]\|.{1,120}$/.test(k)&&/^\d{4}-\d\d-\d\d$/.test(x))
const favKey=(side,fam)=>side+'|'+fam,isFav=(side,fam)=>!!lineProgress.fav?.[favKey(side,fam)],medalOf=(side,fam)=>lineProgress.medals?.[favKey(side,fam)]
const starButton=(side,fam)=>'<button class="repStar" data-repfav="'+openKey(side,fam)+'" aria-pressed="'+isFav(side,fam)+'" title="'+t('Favorita|Favorita|Favorite|Избранный')+'" aria-label="'+t('Favorita|Favorita|Favorite|Избранный')+'">'+(isFav(side,fam)?'★':'☆')+'</button>'
// Medalha própria: fita, disco e um peão.
const medalSvg=()=>'<svg class="repMedal" viewBox="0 0 64 80" aria-hidden="true"><path d="M18 2h12l6 26H26zM46 2H34l-6 26h10z" fill="#0a6fd6"/><circle cx="32" cy="50" r="24" fill="#e0a21b"/><circle cx="32" cy="50" r="19" fill="#ffd267"/><g fill="#7a5200"><circle cx="32" cy="42" r="5.500"/><path d="M27 48h10v2h-2.500q.500 5 4.500 9v4H25v-4q4-4 4.500-9H27z"/></g></svg>'
const medalName=k=>{let [side,fam]=[k[0],k.slice(2)];return t('Mestre: |Maestro: |Master: |Мастер: ')+esc(translateOpening(fam))+' · '+colorWord(side)}
const medalRow=()=>{let l=Object.entries(lineProgress.medals||{});return l.length?'<div class="repMedals">'+l.map(([k,d])=>'<figure>'+medalSvg()+'<figcaption>'+medalName(k)+'<small>'+new Date(d+'T12:00:00').toLocaleDateString(locale())+'</small></figcaption></figure>').join('')+'</div>':''}
// Partidas de um lado, só as que começam da posição inicial.
function repGames(side){
let out=[];for(let r of historyRows){if(ownedSide(r)!==side)continue
let tags=tagsOf(r.pgn),list=r.analyses?.[r.review]?.moves||Object.values(r.analyses||{})[0]?.moves;if(tags.FEN||!list?.length)continue
let res=tags.Result;out.push({sans:list.slice(0,REP.plies).map(m=>m.san),res:res==='1/2-1/2'?'d':res==='1-0'||res==='0-1'?(res==='1-0')===(side==='w')?'w':'l':'*'})}
return out}
const repLines=side=>Object.entries(lineProgress.lines).filter(([k])=>k[0]===side).map(([k,x])=>({moves:k.slice(2).split(' '),box:x.box,due:x.due,seq:k.slice(2)}))
const repFam=path=>{let name='';for(let i=1;i<=path.length;i++)name=eco[path.slice(0,i).join(' ')]?.replace(/^[A-E]\d\d · /,'')||name;return name}
const repLabel=(x)=>(x.ply%2?Math.ceil(x.ply/2)+'. ':x.ply/2+'… ')+formatMove(x.san,x.ply%2?'w':'b')
function repNode(x,path){
let p=[...path,x.san],rate=repRate(x),kids=repKids(x),name=eco[p.join(' ')]?.replace(/^[A-E]\d\d · /,''),info=[x.n&&x.n+'×',rate!==null&&rate+'%',x.box!==null&&t('memória |memoria |memory |память ')+x.box+' / '+LESSON.days.length,x.due&&t('rever|repasar|review|повторить')].filter(Boolean).join(' · ')
let head='<span><b>'+repLabel(x)+'</b>'+(name?' <small>'+esc(translateOpening(name))+'</small>':'')+'</span><small>'+info+'</small>'
return kids.length&&x.ply<REP.plies?'<details data-reppath="'+esc(p.join(' '))+'"><summary>'+head+'</summary><div class="repKids"></div></details>':'<div class="repLeaf">'+head+'</div>'}
async function openRepertoire(){
rtDrop();sheet('aberturas',repTitle(),pupWait());let run=rtRun;await linesOnce();if(!historyRows.length)await historyList();if(away('aberturas')||run!==rtRun)return
let games=repGames(repSide),lines=repLines(repSide),root=repTree(games,lines,dayKey()),miss=unseen(root,repSide).slice(0,5),due=lines.filter(l=>l.due<=dayKey()).length,favs=Object.keys(lineProgress.fav).filter(k=>k[0]===repSide)
sheet('aberturas',repTitle(),'<div class="begHome"><div class="row wrap"><button data-rep="aberturas">← '+openingsTitle()+'</button><button class="main" data-mr="abrir">'+mrTitle()+'</button><div class="sp"></div>'+['w','b'].map(c=>'<button data-repside="'+c+'" aria-pressed="'+(repSide===c)+'" class="'+(repSide===c?'on':'')+'">'+colorWord(c)+'</button>').join('')+'</div>'+
'<p class="mut">'+t('Partidas: |Partidas: |Games: |Партий: ')+games.length+' · '+t('linhas treinadas: |líneas entrenadas: |lines practiced: |вариантов изучено: ')+lines.length+' · '+t('para rever: |para repasar: |due: |к повторению: ')+due+'</p>'+
(favs.length?'<h4>'+t('Favoritas|Favoritas|Favorites|Избранное')+'</h4>'+favs.map(k=>{let fam=k.slice(2);return '<div class="openRow"><div class="sp"><b>'+esc(translateOpening(fam))+'</b><small>'+(medalOf(repSide,fam)?t('Medalha conquistada|Medalla conseguida|Medal earned|Медаль получена'):t('No plano do dia até a medalha|En el plan del día hasta la medalla|In your daily plan until the medal|В плане дня до получения медали'))+'</small></div><div class="openActions">'+starButton(repSide,fam)+'<button data-open-train="'+openKey(repSide,fam)+'">'+t('Treinar|Entrenar|Practice')+'</button><button class="main" data-reptest="'+openKey(repSide,fam)+'">'+t('Teste final|Prueba final|Final test|Экзамен')+'</button></div></div>'}).join(''):'')+
(miss.length?'<h4>'+t('Respostas que você ainda não estudou|Respuestas que aún no has estudiado|Replies you have not studied yet|Ответы, которые вы ещё не изучили')+'</h4>'+miss.map(m=>{let fam=repFam(m.path).split(': ')[0];return '<div class="openRow"><div class="sp"><b>'+repText(m.path)+'</b><small>'+(fam?esc(translateOpening(fam))+' · ':'')+m.n+'×</small></div>'+(openingBook().families.get(fam)?'<button data-open-train="'+openKey(repSide,fam)+'">'+t('Treinar|Entrenar|Practice')+'</button>':'')+'</div>'}).join(''):'')+
'<h4>'+t('Árvore|Árbol|Tree|Дерево')+'</h4>'+(root.kids.size?'<div id="repTree">'+repKids(root).map(x=>repNode(x,[])).join('')+'</div>':'<p>'+t('Ainda vazio deste lado. Analise partidas suas ou treine uma abertura.|Aún vacío de este lado. Analiza partidas tuyas o entrena una apertura.|Still empty on this side. Analyze your games or practice an opening.|С этой стороны пока пусто. Разберите свои партии или изучите дебют.')+'</p>')+
'<p class="mut">'+t('× é quantas partidas suas passaram ali; % conta vitória como 1 e empate como meio. Sem dado, nada aparece.|× indica cuántas partidas tuyas pasaron por ahí; % cuenta victoria como 1 y tablas como medio. Sin datos, no aparece nada.|× is how many of your games went there; % counts a win as 1 and a draw as half. No data, nothing shown.|× показывает, сколько ваших партий прошло здесь; % считает победу за 1, ничью за половину. Нет данных, нет и числа.')+'</p>'+medalRow()+'</div>')
$('#repTree')?.addEventListener('toggle',e=>{let d=e.target,box=d.querySelector?.(':scope>.repKids');if(!d.open||!box||box.childElementCount)return;let path=d.dataset.reppath.split(' '),x=root;for(let s of path)x=x.kids.get(s);box.innerHTML=repKids(x).map(k=>repNode(k,path)).join('')},true)}
const repText=path=>path.map((s,i)=>(i%2?'':i/2+1+'. ')+formatMove(s,i%2?'b':'w')).join(' ')

// ---------- Teste final: lembrar, responder e jogar. O critério aparece antes.
function rtDrop(){rtRun++;rt=null;enDrop()}
const rtMoves=path=>{let c=new Chess();for(let s of path)c.move(s);return c}
function askTest(side,fam){
rtDrop();sheet('aberturas',t('Teste final|Prueba final|Final test|Экзамен')+': '+esc(translateOpening(fam)),'<div class="begHome">'+pupSays(13,t('Quer a medalha? São três partes, sem dica.|¿Quieres la medalla? Son tres partes, sin pistas.|Want the medal? Three parts, no hints.|Хотите медаль? Три части, без подсказок.'))+'<ol class="first"><li>'+t('Lembrar 3 linhas principais, sem nenhum erro.|Recordar 3 líneas principales, sin ningún error.|Recall 3 main lines without a single mistake.|Вспомнить 3 главных варианта без единой ошибки.')+'</li><li>'+t('Responder a 5 variações do adversário e acertar pelo menos 4.|Responder a 5 variantes del rival y acertar al menos 4.|Answer 5 opponent variations and get at least 4 right.|Ответить на 5 продолжений соперника, минимум 4 верно.')+'</li><li>'+t('Jogar uma partida nessa abertura contra o motor enfraquecido: chegar ao lance 25 sem ficar 3 pontos de peça atrás, ou ganhar antes.|Jugar una partida de esa apertura contra el motor debilitado: llegar a la jugada 25 sin quedar 3 puntos de pieza abajo, o ganar antes.|Play a game in this opening against a weakened engine: reach move 25 without being 3 piece points down, or win earlier.|Сыграть партию этим дебютом с ослабленным движком: дойти до 25-го хода, не отстав на 3 очка фигур, или выиграть раньше.')+'</li></ol><label class="row wrap"><span>'+t('Força do motor na partida|Fuerza del motor en la partida|Engine strength in the game|Сила движка в партии')+'</span><select id="rtLevel">'+[t('Leve|Suave|Light|Слабый'),t('Média|Media|Medium|Средний'),t('Forte|Fuerte|Strong|Сильный')].map((n,i)=>'<option value="'+i+'"'+(i===rtLevel()?' selected':'')+'>'+n+'</option>').join('')+'</select></label><button class="main big" data-rttest="'+openKey(side,fam)+'">'+pzStartWord()+'</button><button data-rep="casa">'+backWord()+'</button></div>')}
// Profundidade e quanto o motor aceita ceder, em centésimos de peão. A medalha tem o mesmo critério nas três.
const RT_FORCE=[[3,300],[7,120],[11,40]],rtLevel=()=>Math.max(0,Math.min(2,Number(kept('paw.repForca'))||0))
const rtPool=fam=>{let f=openingBook().families.get(fam);return DEEP[fam]?deepLines(fam):f?.lines||[]}
function rtStart(side,fam){
rtDrop();let pool=[...rtPool(fam)].sort((a,b)=>b.weight-a.weight);if(!pool.length)return openRepertoire()
let main=pool.slice(0,REP.recall);while(main.length<REP.recall)main.push(pool[main.length%pool.length])
rt={side,fam,force:rtLevel(),part:1,at:0,main,recall:0,replies:0,game:null,wrong:[],pool,path:[],bad:false,run:rtRun};begBoard(t('Teste final|Prueba final|Final test|Экзамен')+': '+esc(translateOpening(fam)),'casa','aberturas','rep');rtLine()}
// Saiu do exame (outra página ou a lista de aberturas): nada atrasado pode mexer na tela.
const rtGone=p=>rt!==p||away('aberturas')||!$('#begSay')
const rtMine=()=>(rt.path.length%2===0)===(rt.side==='w')
function rtDraw(last,free=true){let p=rt,c=p.c;begDraw({c,me:p.side,free:free&&c.turn()===p.side&&!c.isGameOver(),last,play:rtMove});$('#begCount').textContent=p.part===3?t('Lance |Jugada |Move |Ход ')+Math.ceil(c.history().length/2)+' / '+REP.moves:(p.at+1)+' / '+(p.part===1?REP.recall:REP.replies)}
const rtSay=(a,b)=>{begText('#begSay',t('Parte |Parte |Part |Часть ')+rt.part+' / 3. '+a);if(b!==undefined)begText('#begMsg',b)}
function rtLine(){let p=rt;Object.assign(p,{line:p.main[p.at],path:[],c:new Chess(),bad:false});html('#begActs','');rtSay(t('Jogue a linha: |Juega la línea: |Play the line: |Сыграйте вариант: ')+(p.line.name||translateOpening(p.fam)).replace(/<[^>]+>/g,''),'');rtDraw();rtAuto()}
// O adversário segue a linha pedida.
function rtAuto(){
let p=rt;if(p.path.length>=p.line.moves.length)return rtLineEnd()
if(rtMine())return rtDraw()
setTimeout(()=>{if(rtGone(p)||p.part!==1||rtMine())return;let m=p.c.move(p.line.moves[p.path.length]);p.path.push(m.san);rtDraw([m.from,m.to]);if(p.path.length>=p.line.moves.length)rtLineEnd()},calm()?20:350)}
function rtFail(seq){let id=rt.side+'|'+seq;if(!rt.wrong.includes(seq))rt.wrong.push(seq);let x=lineProgress.lines[id]||{box:0,n:0,ok:0};x.box=0;x.due=dayKey();lineProgress.lines[id]=x;saveLines()}
function rtLineEnd(){let p=rt;if(!p.bad)p.recall++;p.at++;if(p.at<REP.recall)return setTimeout(()=>{if(!rtGone(p))rtLine()},calm()?60:700)
p.part=2;p.at=0
// Posições em que é a vez do usuário, depois de um lance do adversário, em linhas diferentes quando há.
p.asks=prShuffle(p.pool.flatMap(l=>l.moves.map((_,i)=>i).filter(i=>i>1&&(i%2===0)===(p.side==='w')).map(i=>({line:l,i})))).filter((x,i,a)=>a.findIndex(y=>y.line.moves.slice(0,y.i).join()===x.line.moves.slice(0,x.i).join())===i).slice(0,REP.replies)
while(p.asks.length<REP.replies)p.asks.push(p.asks[p.asks.length%Math.max(1,p.asks.length)]);rtReply()}
function rtReply(){let p=rt,q=p.asks[p.at];if(!q)return rtGame();p.line=q.line;p.path=q.line.moves.slice(0,q.i);p.c=rtMoves(p.path);let h=p.c.history({verbose:true}).at(-1);rtSay(t('Qual é a resposta da teoria?|¿Cuál es la respuesta de la teoría?|What is the book reply?|Каков ответ по теории?'));rtDraw([h.from,h.to])}
function rtMove(a,b){
let p=rt,u=queenIt(p.c,a,b);if(p.part===3)return rtPlay(u)
let m=p.c.move(uciMove(u)),path=[...p.path,m.san].join(' '),want=p.line.moves[p.path.length]
if(p.part===1){
if(m.san===want){p.path.push(m.san);begText('#begMsg','');rtDraw([a,b]);return rtAuto()}
p.c.undo();if(!p.bad){p.bad=true;rtFail(p.line.seq)}
begText('#begMsg',t('Não é o lance desta linha. Siga a seta.|No es la jugada de esta línea. Sigue la flecha.|Not this line’s move. Follow the arrow.|Это ход не из этого варианта. Следуйте стрелке.'),'no');rtDraw();let z=new Chess(p.c.fen()).move(want);return begCg.setAutoShapes([{orig:z.from,dest:z.to,brush:'green'}])}
// Vale qualquer lance da base que continue dentro da mesma abertura.
let ok=m.san===want||p.pool.some(l=>l.seq===path||l.seq.startsWith(path+' '))
rtDraw([a,b],false);if(ok)p.replies++;else rtFail(p.line.seq)
let z=new Chess(rtMoves(p.path).fen()).move(want);begText('#begMsg',ok?t('Certo.|Correcto.|Right.|Верно.'):t('A linha segue com |La línea sigue con |The line goes |Вариант продолжается: ')+z.san,ok?'ok':'no');if(!ok)html('#begMsg',t('A linha segue com |La línea sigue con |The line goes |Вариант продолжается: ')+formatMove(z))
p.at++;html('#begActs','<button class="main" data-rep="mais">'+nextWord()+'</button>')}
function rtGame(){let p=rt;p.part=3;p.at=0;p.c=new Chess();p.line=p.main[Math.floor(Math.random()*p.main.length)];html('#begActs','');rtSay(t('Abra com a sua abertura; depois jogue livre.|Empieza con tu apertura; luego juega libre.|Start with your opening; then play freely.|Начните своим дебютом, дальше играйте свободно.'),'');rtDraw();rtFoe()}
// Motor fraco de propósito: na teoria segue a linha; depois escolhe ao acaso entre lances razoáveis, sem profundidade.
async function rtFoe(){
let p=rt,c=p.c,run=rtRun;if(c.turn()===p.side||c.isGameOver())return
let h=c.history(),u=null,book=h.length<REP.book&&h.every((s,i)=>s===p.line.moves[i])&&p.line.moves[h.length]
if(!book)try{let l=await askEngine(c.fen(),{depth:RT_FORCE[p.force][0],multi:8}),good=l.filter(x=>x.mate==null&&l[0].mate==null&&l[0].cp-x.cp<=RT_FORCE[p.force][1]);u=(good.length?good[Math.floor(Math.random()*good.length)]:l[0])?.pv[0]}catch{}
if(rtGone(p)||run!==rtRun)return
let m=c.move(book||(u?uciMove(u):c.moves()[0]));rtDraw([m.from,m.to]);rtJudge()}
function rtPlay(u){let p=rt,c=p.c,h=c.history(),m=c.move(uciMove(u))
// Nos primeiros lances, a partida precisa ser da abertura do teste.
if(h.length<REP.book&&h.every((s,i)=>s===p.line.moves[i])&&p.line.moves[h.length]&&m.san!==p.line.moves[h.length]&&!p.pool.some(l=>l.seq.startsWith([...h,m.san].join(' ')))){c.undo();rtDraw();return begText('#begMsg',t('Comece pela abertura do teste.|Empieza con la apertura de la prueba.|Start with the opening being tested.|Начните с дебюта экзамена.'),'no')}
begText('#begMsg','');rtDraw([m.from,m.to]);if(!rtJudge())rtFoe()}
function rtJudge(){
let p=rt,c=p.c,done=c.isGameOver()||c.history().length>=REP.moves*2;if(!done)return false
p.game=c.isCheckmate()?c.turn()!==p.side:pieceSum(c.fen(),p.side)>-REP.material;setTimeout(()=>{if(!rtGone(p))rtEnd()},calm()?30:700);return true}
function rtEnd(){
let p=rt,ok=testPassed(p),key=favKey(p.side,p.fam);if(ok){lineProgress.medals[key]??=dayKey();saveLines()}
for(let s of p.wrong)logTry('aberturas',p.side+'|'+s,false,null,'outro')
let {side,fam,recall,replies,game,wrong}=p;rtDrop();let mark=x=>x?'✓':'✗'
sheet('aberturas',t('Resultado do teste|Resultado de la prueba|Test result|Результат теста'),'<div class="drillEnd">'+(ok?medalSvg():custom.pibble===false?'':dog(4,true))+'<p><b>'+(ok?medalName(key):t('Ainda não foi desta vez.|Esta vez no fue.|Not this time.|Пока не вышло.'))+'</b></p><p>'+mark(recall===REP.recall)+' '+t('Linhas lembradas: |Líneas recordadas: |Lines recalled: |Вариантов вспомнили: ')+recall+' / '+REP.recall+'<br>'+mark(replies>=REP.need)+' '+t('Respostas certas: |Respuestas correctas: |Right replies: |Верных ответов: ')+replies+' / '+REP.replies+'<br>'+mark(game)+' '+t('Partida contra o motor|Partida contra el motor|Game against the engine|Партия с движком')+'</p>'+(wrong.length?'<p>'+t('Voltaram para o treino de hoje:|Vuelven al entrenamiento de hoy:|Back in today’s practice:|Вернулись в сегодняшнюю тренировку:')+'</p>'+wrong.slice(0,4).map(s=>'<p><small>'+repText(s.split(' ').slice(0,10))+'</small></p>').join('')+'<button class="main" data-open-train="'+openKey(side,fam)+'">'+t('Treinar|Entrenar|Practice')+'</button>':'')+'<button data-rep="casa">'+repTitle()+'</button></div>')}
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-rep],[data-repside],[data-repfav],[data-reptest],[data-rttest]');if(!b)return
let d=b.dataset,pair=x=>[x[0],x.slice(2)]
if(d.rep==='casa')return openRepertoire()
if(d.rep==='aberturas'){rtDrop();return showOpenings()}
if(d.rep==='mais'&&rt?.part===2){html('#begActs','');begText('#begMsg','');return rt.at<REP.replies?rtReply():rtGame()}
if(d.repside){repSide=d.repside;return openRepertoire()}
if(d.repfav){await linesOnce();let k=d.repfav;if(lineProgress.fav[k])delete lineProgress.fav[k];else lineProgress.fav[k]=true;saveLines();let on=!!lineProgress.fav[k];for(let x of document.querySelectorAll('[data-repfav]'))if(x.dataset.repfav===k){x.setAttribute('aria-pressed',on);x.textContent=on?'★':'☆'}return}
if(d.reptest){await linesOnce();return askTest(...pair(d.reptest))}
if(d.rttest)return rtStart(...pair(d.rttest))})
// Plano do dia: uma só vaga de abertura. Primeiro favorita sem medalha com revisão pendente, depois favorita sem medalha, depois a mais jogada.
function planOpening(){
let today=dayKey(),open=Object.keys(lineProgress.fav||{}).filter(k=>!lineProgress.medals?.[k]&&openingBook().families.get(k.slice(2))),dueOf=k=>rtPool(k.slice(2)).filter(l=>lineProgress.lines[k[0]+'|'+l.seq]?.due<=today).length,best=open.sort((a,b)=>dueOf(b)-dueOf(a))[0]
if(best)return {side:best[0],fam:best.slice(2),due:dueOf(best)}
let mine=myOpenings()[0];return mine&&{side:mine.side,fam:mine.fam,due:rtPool(mine.fam).filter(l=>lineProgress.lines[mine.side+'|'+l.seq]?.due<=today).length}}
document.addEventListener('change',e=>{if(e.target.id==='rtLevel')keep('paw.repForca',e.target.value)})
