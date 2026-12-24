// ---------- Casa ideal: onde uma peça ficaria melhor, e se dá para chegar lá. O mapa é hipótese; o plano só vale depois de testado contra o motor.
const idTitle=()=>t('Casa ideal da peça|Casilla ideal de la pieza|Best square for a piece|Лучшее поле для фигуры')
let idl=null,idRun=0
const idTime=()=>full&&!needsEngine()?[90,700,350]:[130,1000,500]
function idClose(){idRun++;idl?.w?.terminate();if(idl)idl.w=null;clearTimeout(idl?.clock)}
async function idGo(p,fen,ms){
await allEngine(p);let w=p.w;if(!w)throw Error('cancel')
return new Promise((ok,no)=>{let out=null;p.clock=setTimeout(()=>no(Error('motor')),ms+20000);w.onerror=()=>no(Error('motor'))
w.onmessage=({data:s})=>{if(typeof s!=='string')return
let m=/ depth (\d+) .*?score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)/.exec(s);if(m)out={d:+m[1],v:cpOf({[m[2]]:+m[3]}),pv:m[4].trim().split(' ').slice(0,8)}
if(s.startsWith('bestmove')){clearTimeout(p.clock);out?ok(out):no(Error('motor'))}}
for(let c of ['setoption name MultiPV value 1','position fen '+fen,'go movetime '+ms])w.postMessage(c)})}
const idSide=v=>(new Chess(idl.fen).turn()===idl.color?1:-1)*v,idCap=v=>Math.max(-2000,Math.min(2000,v))
const idPiece=s=>{let p=new Chess(idl.fen).get(s);let i='RNBQK'.indexOf(p.type.toUpperCase());return i>=0?pieceLetters()[i]+s:t('peão |peón |pawn |пешка ')+s}
const idGain=g=>(g>=5?'+':g<=-5?'−':'')+decN(Math.abs(g)/100,1)
const tierName=()=>({otima:t('ótima|excelente|excellent|отличное'),boa:t('boa|buena|good|хорошее'),igual:t('igual|igual|the same|то же'),ruim:t('ruim|mala|bad|плохое'),pessima:t('péssima|pésima|terrible|ужасное')})
function openIdeal(fen){
idClose();try{if(new Chess(fen).isGameOver())fen=''}catch{fen=''}
let run=idRun;idl={fen,run,flip,quiz:false,step:'peca',guess:{},from:''};detail(idTitle(),'<div id="ideal"></div>');$('#details').addEventListener('close',()=>{if(run===idRun)idClose()},{once:true})
if(!fen)return html('#ideal','<p>'+t('A partida acabou nesta posição. Escolha um lance anterior.|La partida terminó en esta posición. Elige una jugada anterior.|The game is over in this position. Pick an earlier move.|Партия здесь окончена. Выберите более ранний ход.')+'</p>')
idDraw()}
function idBoard(){
let p=idl,c=new Chess(p.fen),rows=p.fen.split(' ')[0];if(p.flip)rows=[...rows].reverse().join('')
let res=new Map((p.list||[]).map(x=>[x.to,x])),route=p.guess.way||[],T=tierName()
return '<div class="mapBoard idBoard">'+miniBoard(rows,idTitle()).split('<small>')[0]+'<div class="mateCells">'+Array.from({length:64},(_,k)=>{let i=p.flip?63-k:k,s='abcdefgh'[i%8]+(8-(i>>3)),q=c.get(s),x=res.get(s),on=s===p.from||s===p.open||s===p.guess.to||route.includes(s)
return '<button data-ideal="'+s+'" class="'+(on?'chosen ':'')+(x?'h-'+x.tier:'')+'" aria-label="'+s+(q?' '+idPiece(s):'')+(x?' '+T[x.tier]+' '+idGain(x.gain):'')+'">'+(x?'<i>'+idGain(x.gain)+'</i>':route.includes(s)?'<i>'+(route.indexOf(s)+1)+'</i>':'')+'</button>'}).join('')+'</div></div>'}
function idDraw(){
if(!$('#ideal'))return
let p=idl,say='',side='',btn=(k,n,main)=>'<button '+(main?'class="main" ':'')+'data-idact="'+k+'">'+n+'</button>'
if(p.step==='peca'){say=p.quiz?t('Qual é a pior peça do lado que joga? Toque nela.|¿Cuál es la peor pieza del bando que juega? Tócala.|Which is the worst piece of the side to move? Tap it.|Какая фигура у стороны хода хуже всех? Нажмите на неё.'):t('Toque na peça que você quer investigar.|Toca la pieza que quieres investigar.|Tap the piece you want to look into.|Нажмите на фигуру, которую хотите изучить.');side=btn('quiz',p.quiz?t('Só ver o mapa|Solo ver el mapa|Just show the map|Просто показать карту'):t('Responder antes de ver|Responder antes de ver|Answer before seeing|Сначала ответить самому'))}
if(p.step==='casa'){say=t('Qual seria a casa ideal dela?|¿Cuál sería su casilla ideal?|What would be its ideal square?|Какое поле для неё лучшее?')}
if(p.step==='rota'){say=t('Toque nas casas do caminho, na ordem, até |Toca las casillas del camino, en orden, hasta |Tap the squares of the route, in order, up to |Отметьте по порядку поля пути до ')+p.guess.to+'.';side=btn('limpar',t('Limpar|Borrar|Clear|Очистить'))+btn('semrota',t('Não sei|No lo sé|I don’t know|Не знаю'))}
if(p.step==='impede'){say=t('Como o adversário poderia atrapalhar esse plano?|¿Cómo podría el rival impedir ese plan?|How could the opponent stop that plan?|Как соперник может помешать этому плану?');side='<textarea id="idWhy" rows="2" maxlength="300" aria-label="'+esc(say)+'"></textarea><div class="row">'+btn('ver',t('Ver o mapa|Ver el mapa|Show the map|Показать карту'),1)+'</div>'}
if(p.step==='roda')side='<p id="idSay" role="status">'+t('Preparando o motor…|Preparando el motor…|Starting the engine…|Запускаем движок…')+'</p><div class="wkBar" id="idBar"><i style="width:3%"></i></div>'+btn('outra',t('Cancelar|Cancelar|Cancel|Отмена'))
if(p.step==='erro')side='<p role="alert">'+t('O motor não respondeu.|El motor no respondió.|The engine did not answer.|Движок не ответил.')+'</p>'+btn('ver',t('Tentar de novo|Intentar de nuevo|Try again|Повторить'),1)
if(p.step==='mapa')side=idResult()+'<div class="row">'+btn('outra',t('Outra peça|Otra pieza|Another piece|Другая фигура'))+'</div>'
html('#ideal','<div class="mapWrap">'+idBoard()+'<div class="mapSide">'+(say?'<p><b>'+say+'</b></p>':'')+side+'</div></div>')}
function idResult(){
let p=idl,l=p.list,T=tierName(),out='';if(!l.length)return '<p>'+t('Não há casa vazia válida para testar com esta peça.|No hay casilla vacía válida para probar con esta pieza.|There is no valid empty square to test for this piece.|Для этой фигуры нет допустимых пустых полей.')+'</p>'
let row=x=>'<button data-ideal="'+x.to+'" aria-pressed="'+(p.open===x.to)+'"><b>'+x.to+'</b> '+idGain(x.gain)+' <small>'+T[x.tier]+'</small></button>'
out+='<p>'+idPiece(p.from)+'. '+t('Cada casa mostra quanto a avaliação mudaria, em peões, se a peça já estivesse lá. É hipótese, não é lance.|Cada casilla muestra cuánto cambiaría la evaluación, en peones, si la pieza ya estuviera allí. Es una hipótesis, no una jugada.|Each square shows how the evaluation would change, in pawns, if the piece were already there. It is a hypothesis, not a move.|Каждое поле показывает, как изменилась бы оценка в пешках, стой фигура уже там. Это гипотеза, а не ход.')+'</p>'
if(p.quiz)out+=idQuiz()
out+='<h4>'+t('Melhores casas|Mejores casillas|Best squares|Лучшие поля')+'</h4><div class="mapPick">'+l.slice(0,4).map(row).join('')+'</div><h4>'+t('Piores casas|Peores casillas|Worst squares|Худшие поля')+'</h4><div class="mapPick">'+l.slice(4).slice(-3).reverse().map(row).join('')+'</div>'
return out+(p.open?idSquare(l.find(x=>x.to===p.open)):'')}
function idQuiz(){
let p=idl,g=p.guess,i=p.list.findIndex(x=>x.to===g.to),x=p.list[i],passive=posMap('passivas',p.fen)[p.color],best=standing(p.fen,p.from,g.to||p.from),out=''
out+='<li>'+t('Pior peça: você disse |Peor pieza: dijiste |Worst piece: you said |Худшая фигура: вы сказали ')+idPiece(p.from)+'. '+(passive.length?t('Pela mobilidade, as mais passivas são: |Por movilidad, las más pasivas son: |By mobility, the most passive are: |По подвижности самые пассивные: ')+passive.map(idPiece).join(', '):t('Pela mobilidade, nenhuma está muito passiva|Por movilidad, ninguna está muy pasiva|By mobility, none is very passive|По подвижности очень пассивных нет'))+'.</li>'
if(x)out+='<li>'+t('Casa ideal: |Casilla ideal: |Ideal square: |Лучшее поле: ')+g.to+' '+t('ficou em |quedó en |ranked |на месте ')+(i+1)+' / '+p.list.length+' ('+idGain(x.gain)+').</li>'
if(g.way?.length)out+='<li>'+t('Seu caminho: |Tu camino: |Your route: |Ваш путь: ')+g.way.join(' → ')+(best.way?'. '+t('O mais curto tem |El más corto tiene |The shortest takes |Кратчайший: ')+best.way.length+t(' lances.| jugadas.| moves.| ход.'):'')+'</li>'
if(g.why)out+='<li>'+t('Você previu: |Previste: |You expected: |Вы предположили: ')+esc(g.why)+'</li>'
return '<ul class="idQuiz">'+out+'</ul><p class="mut">'+t('Abra a sua casa e teste a manobra para ver a resposta do motor.|Abre tu casilla y prueba la maniobra para ver la respuesta del motor.|Open your square and test the route to see the engine’s reply.|Откройте своё поле и проверьте манёвр, чтобы увидеть ответ движка.')+'</p>'}
function idSquare(x){
let p=idl,f=squareFacts(p.fen,p.from,x.to),s=standing(p.fen,p.from,x.to),li=[],T=tierName(),line=()=>{let c=new Chess(x.fen),n=[];for(let u of x.pv||[])try{n.push(formatMove(c.move(uciMove(u))))}catch{break}return n.join(' ')}
let kind=s.kind==='legal'?t('Lance legal agora.|Jugada legal ahora.|A legal move right now.|Возможный ход прямо сейчас.'):s.kind==='caminho'?t('Existe caminho com o tabuleiro parado: |Hay camino con el tablero quieto: |There is a route if nothing else moves: |Путь есть, если остальные фигуры стоят: ')+s.way.join(' → ')+' ('+s.way.length+t(s.way.length===1?' lance| jugada| move| ход':' lances| jugadas| moves| ход.')+').'+(s.safe?'':' '+t('Passa por casa em que a peça pode ser perdida.|Pasa por una casilla donde la pieza puede perderse.|It crosses a square where the piece can be lost.|Проходит через поле, где фигуру можно потерять.')):t('Só hipótese: não achei caminho até ela com esta estrutura. Não é um plano.|Solo hipótesis: no encontré camino hasta ella con esta estructura. No es un plan.|Hypothesis only: I found no route there with this structure. It is not a plan.|Только гипотеза: при такой структуре пути туда нет. Это не план.')
if(f.outpost)li.push(t('posto avançado: defendida por peão, e nenhum peão adversário a alcança|puesto avanzado: defendida por un peón y ningún peón rival la alcanza|outpost: defended by a pawn and out of reach of enemy pawns|форпост: защищён пешкой и недоступен чужим пешкам'));else{if(f.held)li.push(t('defendida por peão|defendida por un peón|defended by a pawn|защищено пешкой'));if(f.kicked.length)li.push(t('pode ser expulsa pelo peão de |puede ser expulsada por el peón de |can be kicked by the pawn on |может быть прогнана пешкой с ')+f.kicked.join(', '))}
if(f.targets.length)li.push(t('ataca |ataca |attacks |нападает на ')+f.targets.join(', '))
li.push(t('alcança |alcanza |reaches |доступно полей: ')+f.reach+t(' casas| casillas| squares|'))
if(f.helpers.length)li.push(t('apoio de |apoyo de |supported by |поддержка: ')+f.helpers.join(', '));else li.push(t('sem defesa de outra peça|sin defensa de otra pieza|not defended by another piece|без защиты другой фигурой'))
if(f.attackers.length)li.push(t('atacada por |atacada por |attacked by |под боем: ')+f.attackers.join(', '))
let r=x.test,test=r==='…'?'<p role="status">'+t('Testando a manobra…|Probando la maniobra…|Testing the route…|Проверяем манёвр…')+'</p>':r==='x'?'<p role="alert">'+t('O motor não respondeu.|El motor no respondió.|The engine did not answer.|Движок не ответил.')+'</p>':r?'<p class="idTest"><b>'+(r.ok?t('Viável contra a melhor defesa.|Viable contra la mejor defensa.|Works against the best defence.|Работает против лучшей защиты.'):r.stop?t('O adversário impede.|El rival lo impide.|The opponent stops it.|Соперник мешает.'):t('Chega, mas não compensa.|Llega, pero no compensa.|It gets there, but it is not worth it.|Доходит, но не окупается.'))+'</b> '+r.line+' <small>('+idGain(r.gain)+')</small></p>':s.way?'<button class="main" data-idact="testar">'+t('Testar contra o motor|Probar contra el motor|Test against the engine|Проверить против движка')+'</button>':''
return '<section class="idOne"><h4>'+x.to+' · '+idGain(x.gain)+' · '+T[x.tier]+'</h4><p>'+kind+'</p><ul>'+li.map(y=>'<li>'+y+'</li>').join('')+'</ul>'+(x.pv?'<p class="allPv">'+t('Se já estivesse lá: |Si ya estuviera allí: |If it were there: |Если бы стояла там: ')+line()+'</p>':'')+test+'</section>'}
async function idStart(){
let p=idl,run=p.run,[a,b]=idTime(),bar=k=>{let e=$('#idBar i');if(e){e.style.width=k+'%';$('#idSay').textContent=t('Testando casas: |Probando casillas: |Testing squares: |Проверяем поля: ')+Math.round(k)+'%'}};p.step='roda';idDraw()
try{let list=targets(p.fen,p.from),n=0,base=await idGo(p,p.fen,b);p.base=idCap(idSide(base.v));if(run!==idRun||p.step!=='roda')return
for(let x of list){let r=await idGo(p,x.fen,a);if(run!==idRun||p.step!=='roda')return;Object.assign(x,{v:idCap(idSide(r.v)),pv:r.pv});bar(5+80*++n/list.length)}
let rank=()=>list.sort((x,y)=>y.v-x.v||(x.to<y.to?-1:1)),deep=new Set([...rank().slice(0,5),...list.slice(-2)]);if(list.some(x=>x.to===p.guess.to))deep.add(list.find(x=>x.to===p.guess.to));n=0
for(let x of deep){let r=await idGo(p,x.fen,b);if(run!==idRun||p.step!=='roda')return;Object.assign(x,{v:idCap(idSide(r.v)),pv:r.pv});bar(85+15*++n/deep.size)}
rank();for(let x of list){x.gain=x.v-p.base;x.tier=gainTier(x.gain)}
p.list=list;p.step='mapa';p.open=p.quiz&&list.some(x=>x.to===p.guess.to)?p.guess.to:list[0]?.to||''
if(p.quiz&&p.guess.to){let i=list.findIndex(x=>x.to===p.guess.to);logTry('pensar','casa:'+fenId(p.fen)+p.from,i>=0&&(i<3||list[0].v-list[i].v<=30),null,'outro',p.fen)}
idDraw()}catch{if(run!==idRun)return;p.w?.terminate();p.w=null;p.step='erro';idDraw()}}
// A manobra jogada de verdade: o adversário responde sempre com o melhor lance do motor.
async function idTest(){
let p=idl,run=p.run,x=p.list.find(y=>y.to===p.open),s=standing(p.fen,p.from,x.to);if(!s.way||x.test&&x.test!=='x')return
x.test='…';idDraw()
try{let c=new Chess(p.fen),at=p.from,line=[],stop=false,say=m=>line.push(formatMove(m)),ms=idTime()[2]
let foe=async()=>{let r=await idGo(p,c.fen(),ms);say(c.move(uciMove(r.pv[0])))}
if(c.turn()!==p.color)await foe()
for(let [i,to] of s.way.entries()){let m=c.get(at)?.color===p.color&&c.moves({verbose:true}).find(m=>m.from===at&&m.to===to);if(!m){stop=true;break}say(c.move(m));at=to;if(c.isGameOver())break;if(i<s.way.length-1)await foe();if(run!==idRun)return}
let v=c.isCheckmate()?2000:c.isGameOver()?0:0;if(!c.isGameOver()){let r=await idGo(p,c.fen(),idTime()[1]);v=idCap(r.v)*(c.turn()===p.color?1:-1)}if(run!==idRun)return
x.test={ok:!stop&&v-p.base>=-50,stop,line:line.join(' '),gain:v-p.base}}catch{if(run!==idRun)return;p.w?.terminate();p.w=null;x.test='x'}
idDraw()}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset;if(b.id==='idealOpen'||d.idealfen)return openIdeal(d.idealfen||cur().fen)
if(!idl||!$('#ideal'))return
let p=idl,s=d.ideal,a=d.idact
if(a==='quiz'){p.quiz=!p.quiz;return idDraw()}
if(a==='limpar'){p.guess.way=[];return idDraw()}
if(a==='semrota'){p.guess.way=[];p.step='impede';return idDraw()}
if(a==='ver'){p.guess.why=$('#idWhy')?.value.trim()||p.guess.why||'';return idStart()}
if(a==='outra'){let q=p.quiz;openIdeal(p.fen);idl.quiz=q;return idDraw()}
if(a==='testar')return idTest()
if(!s)return
if(p.step==='peca'){let q=new Chess(p.fen).get(s);if(!q||p.quiz&&q.color!==new Chess(p.fen).turn())return;p.from=s;p.color=q.color;if(p.quiz){p.step='casa';return idDraw()}return idStart()}
if(p.step==='casa'){if(!targets(p.fen,p.from).some(x=>x.to===s))return;p.guess.to=s;p.guess.way=[];p.step='rota';return idDraw()}
if(p.step==='rota'){if(new Chess(p.fen).get(s)||p.guess.way.length>7)return;p.guess.way.push(s);if(s===p.guess.to)p.step='impede';return idDraw()}
if(p.step==='mapa'&&p.list.some(x=>x.to===s)){p.open=s;idDraw();document.querySelector('.mapPick [data-ideal="'+s+'"]')?.focus()}})
