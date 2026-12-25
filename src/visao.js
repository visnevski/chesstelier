// ---------- Visão tática: tocar em tudo que pode ser capturado, ou em toda peça que pode dar xeque. As respostas saem das regras do jogo.
const visTitle=()=>t('Visão tática|Visión táctica|Tactical vision|Тактическое зрение')
// Níveis de tempo por posição. As faixas de rating são sugestão, não medida.
const TIMES=[['livre',0,'até 600|hasta 600|up to 600|до 600'],['baixo',60,'600 a 1000|600 a 1000|600 to 1000|600–1000'],['medio',30,'1000 a 1400|1000 a 1400|1000 to 1400|1000–1400'],['alto',10,'1400 a 1800|1400 a 1800|1400 to 1800|1400–1800'],['pro',5,'1800 a 2200|1800 a 2200|1800 to 2200|1800–2200'],['max',3,'2200 ou mais|2200 o más|2200 and up|от 2200'],['impossivel',1,'']]
const timeName=k=>t({livre:'Livre|Libre|Free|Свободно',baixo:'Baixo|Bajo|Low|Низкий',medio:'Médio|Medio|Medium|Средний',alto:'Alto|Alto|High|Высокий',pro:'Pro',max:'Max',impossivel:'Impossível|Imposible|Impossible|Невозможно',seu:'Seu tempo|Tu tiempo|Your time|Своё время'}[k])
const VIS={round:10,packs:['pendurada','garfo','cravada','mate1','mate2']}
const visModes=()=>({capturas:t('O que pode ser capturado?|¿Qué se puede capturar?|What can be captured?|Что можно взять?'),xeques:t('Quem pode dar xeque?|¿Quién puede dar jaque?|Which pieces can give check?|Кто может дать шах?'),ameacas:t('O que o adversário ameaça capturar?|¿Qué amenaza capturar el rival?|What does your opponent threaten to take?|Что соперник грозит взять?'),soltas:t('Que peças dele estão sem defesa?|¿Qué piezas suyas están sin defensa?|Which of their pieces are undefended?|Какие его фигуры без защиты?')})
// Os mesmos níveis servem à Visão tática, aos problemas com tempo e ao treino de casas.
function timeCards(attr,x){
let card=(k,s,who)=>'<button data-'+attr+'="'+k+'" aria-pressed="'+(x.time===k)+'"><b>'+timeName(k)+'</b><span>'+(k==='livre'?t('sem relógio|sin reloj|no clock|без часов'):s+' s')+'</span><small>'+(who?t('Recomendado: |Recomendado: |Suggested: |Рекомендуется: ')+who:k==='impossivel'?t('Desafio, para qualquer um tentar|Reto, para que cualquiera lo intente|A challenge anyone can try|Вызов для любого'):t('De 1 a 300 s|De 1 a 300 s|1 to 300 s|От 1 до 300 с'))+'</small></button>'
return '<div class="visTimes">'+TIMES.map(([k,s,who])=>card(k,s,who&&t(who))).join('')+card('seu',x.own,'')+'</div>'}
const timePrefs=x=>({time:TIMES.some(y=>y[0]===x.time)||x.time==='seu'?x.time:'livre',own:Math.max(1,Math.min(300,Math.round(+x.own)||20))}),timeKey=x=>x.time==='seu'?x.own+'s':x.time
let vis=null,visRun=0,visTick=0
function visPrefs(){let x={};try{x=JSON.parse(kept('paw.visao'))||{}}catch{}
return {mode:['capturas','xeques','ameacas','soltas'].includes(x.mode)?x.mode:'capturas',time:TIMES.some(y=>y[0]===x.time)||x.time==='seu'?x.time:'baixo',own:Math.max(1,Math.min(300,Math.round(+x.own)||20)),best:x.best&&typeof x.best==='object'?x.best:{}}}
const visSave=x=>keep('paw.visao',JSON.stringify(x))
const visSecs=x=>x.time==='seu'?x.own:TIMES.find(y=>y[0]===x.time)[1]
// Casas certas: peças adversárias capturáveis por lance legal, ou peças próprias com algum lance legal de xeque.
const visAnswers=seeAnswers
function visDrop(){visRun++;clearInterval(memTick);mem=null;cancelAnimationFrame(visTick);vis=null;begDrop()}
function openVision(){
visDrop();let x=visPrefs(),modes=visModes(),key=x.mode+'|'+(x.time==='seu'?x.own+'s':x.time),best=x.best[key]
sheet('visao',visTitle(),'<div class="visHome"><p>'+t('Toque em todas as casas certas. Um toque errado encerra a posição.|Toca todas las casillas correctas. Un toque equivocado termina la posición.|Tap every right square. One wrong tap ends the position.|Коснитесь всех верных полей. Одна ошибка завершает позицию.')+'</p><div class="modes" role="group">'+Object.entries(modes).map(([k,n])=>'<button data-vismode="'+k+'" aria-pressed="'+(x.mode===k)+'" class="'+(x.mode===k?'on':'')+'">'+n+'</button>').join('')+'<button data-vis="memoria">'+memTitle()+'</button></div><h4>'+t('Tempo por posição|Tiempo por posición|Time per position|Время на позицию')+'</h4>'+timeCards('vistime',x)+(x.time==='seu'?'<label class="row">'+timeName('seu')+' <input type="number" id="visOwn" min="1" max="300" value="'+x.own+'" inputmode="numeric"> s</label>':'')+'<div class="row"><button class="main big" data-vis="ir">'+pzStartWord()+' · '+VIS.round+t(' posições| posiciones| positions| позиций')+'</button><span class="mut">'+(best?t('Recorde neste nível: |Récord en este nivel: |Best at this level: |Рекорд на этом уровне: ')+best.ok+' / '+VIS.round:t('Sem recorde neste nível.|Sin récord en este nivel.|No record at this level.|На этом уровне рекорда нет.'))+'</span></div><p class="mut"><small>'+t('As faixas são sugestão pelo rating de rápidas do Chess.com, não uma medida.|Los rangos son una sugerencia según el rating de rápidas de Chess.com, no una medida.|Ranges are a suggestion based on Chess.com rapid ratings, not a measurement.|Диапазоны ориентировочные, по рейтингу рапида Chess.com.')+'</small></p></div>')}
async function visFind(v){
for(let n=0;n<30&&vis===v;n++){
let q=await prPack(v,VIS.packs[Math.floor(Math.random()*VIS.packs.length)]);if(!q)return null
v.used.add(q.id);let c=new Chess(q.fen);if(Math.random()<.5)c.move(uciMove(q.line[0]))
if(c.isGameOver())continue
let fen=c.fen(),want=visAnswers(fen,v.mode);if(want.size>=(v.mode==='xeques'?1:2)&&want.size<9)return {id:q.id,fen,want}}
return null}
async function visStart(){
let x=visPrefs();visDrop();let run=visRun;sheet('visao',visTitle(),pupWait());await pzLoad();if(away('visao')||run!==visRun)return
vis={mode:x.mode,time:x.time,own:x.own,secs:visSecs(x),at:0,ok:0,late:0,used:new Set(),done:{}};visBoard(x.mode);visNext()}
function visBoard(mode){begBoard(visModes()[mode],'casa','visao','vis');$('.pzBar').insertAdjacentHTML('beforeend','<b id="visClock" class="clockRed" role="timer"></b>')}
async function visNext(){
let v=vis,q,lost=false,at=v.at;v.over=true;begText('#begCount',(v.at+1)+' / '+VIS.round);begText('#begMsg','');html('#begActs','');begText('#visClock','','clockRed')
srBar('visao')
try{q=await srGet(v,()=>visFind(v))}catch{lost=true}
if(vis!==v||v.at!==at||away('visao'))return
if(!q){visDrop();return sheet('visao',visTitle(),'<p>'+(lost?t('Sem internet e sem posições guardadas. Conecte uma vez e elas ficam no aparelho.|Sin internet y sin posiciones guardadas. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved positions. Connect once and they stay on your device.|Нет интернета и сохранённых позиций. Подключитесь один раз, и они останутся на устройстве.'):t('Não achei posições novas agora. Tente outra rodada.|No encontré posiciones nuevas ahora. Prueba otra ronda.|No new positions right now. Try another round.|Новых позиций пока нет. Попробуйте ещё раз.'))+'</p><button data-vis="casa">'+backWord()+'</button>')}
if(v.at+1<VIS.round)srGet(v,()=>visFind(v),at+1).catch(()=>{})
Object.assign(v,{q,c:new Chess(q.fen),hit:new Set(),over:false,since:window.performance.now()})
begText('#begSay',colorWord(v.c.turn())+t(' jogam. | juegan. | to move. |: ход. ')+(v.mode==='soltas'?t('Toque nas peças adversárias que nenhuma outra defende. O rei não conta; peão conta.|Toca las piezas rivales que ninguna otra defiende. El rey no cuenta; el peón sí.|Tap the enemy pieces that nothing defends. The king does not count; pawns do.|Коснитесь фигур соперника, которые никто не защищает. Король не считается, пешки считаются.'):v.mode==='ameacas'?t('Se a vez fosse do adversário, o que ele poderia capturar? Toque nas suas peças.|Si le tocara al rival, ¿qué podría capturar? Toca tus piezas.|If it were your opponent’s turn, what could they take? Tap your pieces.|Если бы ходил соперник, что он мог бы взять? Коснитесь своих фигур.'):v.mode==='xeques'?t('Toque nas peças que podem dar xeque agora.|Toca las piezas que pueden dar jaque ahora.|Tap the pieces that can give check now.|Коснитесь фигур, которые могут дать шах.'):t('Toque nas peças adversárias que podem ser capturadas agora.|Toca las piezas rivales que se pueden capturar ahora.|Tap the enemy pieces that can be captured now.|Коснитесь фигур соперника, которые можно взять.')))
if(srShow('visao'))return
visDraw();if(v.secs)visTicking(v,q)}
function visTicking(v,q){
let left=v.secs-(window.performance.now()-v.since)/1000;if(vis!==v||v.q!==q||v.over||away('visao'))return
if(left<=0){if(srFirst(v))v.late++;return visEnd(false,true)}
let el=$('#visClock');if(el)el.textContent=clockText(left,v.secs)
visTick=requestAnimationFrame(()=>visTicking(v,q))}
// Perto do fim aparecem os décimos: últimos 10 s, ou o terço final quando o limite é curto.
const clockText=(left,total)=>left<=(total<=10?total/3:10)?decN(Math.max(0,left),1):total>=60?Math.floor(Math.ceil(left)/60)+':'+String(Math.ceil(left)%60).padStart(2,'0'):String(Math.ceil(left))
function visDraw(bad){
let v=vis;begDraw({c:v.c,me:v.c.turn(),tap:visTap});begCg.setAutoShapes([...[...v.hit].map(s=>({orig:s,brush:'green'})),...(v.over?[...v.q.want].filter(s=>!v.hit.has(s)).map(s=>({orig:s,brush:'yellow'})):[]),...(bad?[{orig:bad,brush:'red'}]:[])])}
function visTap(s){
let v=vis;if(!v||v.over||v.hit.has(s))return
if(!v.q.want.has(s))return visEnd(false,false,s)
v.hit.add(s);if(v.hit.size===v.q.want.size)return visEnd(true);visDraw()}
function visEnd(ok,late=false,bad=''){
let v=vis;v.over=true;cancelAnimationFrame(visTick);if(srFirst(v)){if(ok)v.ok++;logTry('visao',(late?'tempo:':'')+v.mode+':'+v.q.fen,ok,window.performance.now()-v.since,'outro')}visDraw(bad)
let left=v.q.want.size-v.hit.size,miss=left?t('Faltavam |Faltaban |Missing: |Осталось: ')+left+t(', em amarelo.|, en amarillo.|, in yellow.|, жёлтым.'):''
begText('#begMsg',ok?'✓ '+t('Todas: |Todas: |All of them: |Все: ')+v.q.want.size+'.':(late?t('Tempo esgotado. |Se acabó el tiempo. |Time is up. |Время вышло. '):t('Essa casa não. |Esa casilla no. |Not that square. |Не это поле. '))+miss,ok?'ok':'no')
html('#begActs','<button class="main" data-vis="mais">'+(v.at+1<VIS.round?nextWord():t('Concluir|Terminar|Finish'))+'</button>');srDone('visao',ok,{fen:v.q.fen,me:v.c.turn(),arrows:[...v.q.want]});$('#begActs .main').focus({preventScroll:true})}
function visFinish(){
srClear('visao')
let {ok,late,mode,time,own}=vis,x=visPrefs(),key=mode+'|'+(time==='seu'?own+'s':time),old=x.best[key]?.ok??-1,record=ok>old;if(record){x.best[key]={ok,day:dayKey()};visSave(x)}
visDrop();sheet('visao',visTitle(),'<div class="drillEnd"><p class="visScore"><b>'+ok+' / '+VIS.round+'</b></p><p>'+visModes()[mode]+' · '+timeName(time)+(record&&ok?' · '+t('novo recorde|nuevo récord|new best|новый рекорд'):'')+'</p>'+(late?'<p class="mut">'+t('Por tempo esgotado: |Por tiempo agotado: |Out of time: |Не хватило времени: ')+late+'</p>':'')+'<button class="main" data-vis="ir">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-vis="casa">'+backWord()+'</button></div>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-vis],[data-vismode],[data-vistime]');if(!b)return
let d=b.dataset,x=visPrefs()
if(d.vismode){x.mode=d.vismode;visSave(x);openVision();return $('[data-vismode="'+d.vismode+'"]').focus({preventScroll:true})}
if(d.vistime){x.time=d.vistime;visSave(x);openVision();return $('[data-vistime="'+d.vistime+'"]').focus({preventScroll:true})}
if(d.vis==='casa')return openVision()
if(d.vis==='memoria')return openMemory()
if(d.vis==='ir')return visStart()
if(d.vis==='mais'&&vis)return ++vis.at<VIS.round?visNext():visFinish()})
document.addEventListener('change',e=>{if(e.target.id==='visOwn'){let x=visPrefs();x.own=Math.max(1,Math.min(300,Math.round(+e.target.value)||20));visSave(x);e.target.value=x.own;openVision()}})
