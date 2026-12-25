// ---------- Academia de finais: jogar até o resultado certo. Tablebase pública do Lichess quando há internet; senão, Stockfish, com aviso.
const endTitle=()=>t('Academia de finais|Academia de finales|Endgame academy|Школа эндшпиля')
const endLevels=()=>[t('Mates básicos|Mates básicos|Basic mates|Простые маты'),t('Rei e peão contra rei|Rey y peón contra rey|King and pawn vs king|Король и пешка против короля'),t('Oposição e casas-chave|Oposición y casillas clave|Opposition and key squares|Оппозиция и ключевые поля'),t('Finais de peões|Finales de peones|Pawn endings|Пешечные окончания'),t('Lucena e Philidor|Lucena y Philidor|Lucena and Philidor|Лусена и Филидор'),t('Finais de torres|Finales de torres|Rook endings|Ладейные окончания'),t('Finais complexos|Finales complejos|Complex endings|Сложные окончания'),t('Finais de bispos|Finales de alfiles|Bishop endings|Слоновые окончания'),t('Finais de cavalos|Finales de caballos|Knight endings|Коневые окончания'),t('Bispo contra cavalo|Alfil contra caballo|Bishop vs knight|Слон против коня'),t('Finais de damas|Finales de damas|Queen endings|Ферзевые окончания'),t('Peças diferentes|Piezas distintas|Mixed pieces|Разные фигуры'),t('Práticos e fortalezas|Prácticos y fortalezas|Practical and fortresses|Практика и крепости')]
const endGoal=e=>e[3]==='d'?t('Empatar|Empatar|Draw|Ничья'):t('Ganhar|Ganar|Win|Выиграть')
const TB_URL='https://tablebase.lichess.ovh/standard?fen=',TB_CACHE='paw-finais-1'
let ends=null,en=null,enRun=0,tbLine=Promise.resolve(),tbStop=0
const endsOk=v=>v.v===1&&!!v.done&&Object.entries(v.done).every(([k,x])=>/^\w{3,14}$/.test(k)&&Number.isInteger(x.box)&&Number.isInteger(x.n)&&typeof x.ok==='boolean'&&/^\d{4}-\d\d-\d\d$/.test(x.due))
async function endsLoad(){if(!ends){let x=null;try{x=await metaStore('readonly',s=>s.get('finais'))}catch{}ends=x&&endsOk(x)?x:{v:1,done:{}}}return ends}
const endsSave=()=>metaStore('readwrite',s=>s.put(ends,'finais')).catch(()=>{})
// Um pedido por vez. Se o serviço pedir calma, espera 1 minuto usando só o motor. Vai apenas a posição.
function tablebase(fen){
let run=async()=>{
let url=TB_URL+encodeURIComponent(fen.replace(/ \d+ \d+$/,' 0 1').replaceAll(' ','_')),box=null;try{box=await caches.open(TB_CACHE)}catch{}
let hit=await box?.match(url);if(hit)return hit.json()
if(Date.now()<tbStop||!navigator.onLine)return null
let off=new AbortController,clock=setTimeout(()=>off.abort(),4000)
try{let r=await fetch(url,{signal:off.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(r.status===429){tbStop=Date.now()+61e3;return null}if(!r.ok)return null
await box?.put(url,r.clone()).catch(()=>{});return await r.json()}catch{tbStop=Date.now()+15e3;return null}finally{clearTimeout(clock)}}
let p=tbLine.then(run,run);tbLine=p.catch(()=>{});return p}
function enDrop(){enRun++;en=null;thDrop()}
async function openEnds(){
enDrop();endTest=null;let run=enRun;sheet('finais',endTitle(),pupWait());await endsLoad();if(!historyRows.length)await historyList();await linesOnce();if(away('finais')||run!==enRun)return
let good=ENDS.filter(e=>ends.done[e[0]]?.ok).length,due=ENDS.filter(e=>ends.done[e[0]]?.due<=dayKey()),next=due[0]||ENDS.find(e=>!ends.done[e[0]]?.ok)
sheet('finais',endTitle(),'<div class="begHome">'+pupSays(13,t('Jogue cada final até o fim. Eu defendo o melhor que puder.|Juega cada final hasta el fin. Yo defiendo lo mejor que pueda.|Play each ending to the finish. I will defend as well as I can.|Доиграйте каждый эндшпиль до конца. Я буду защищаться изо всех сил.'))+
'<h4>'+t('Concluídos|Terminados|Completed|Пройдено')+' · '+good+' / '+ENDS.length+'</h4>'+(next?'<button class="main big" data-end="'+next[0]+'">'+(due.length?t('Rever: |Repasar: |Review: |Повторить: '):t('Continuar: |Continuar: |Continue: |Продолжить: '))+endLevels()[next[1]]+'</button>':'')+
endModes()+endOwnHtml()+endLevels().map((n,i)=>'<h4>'+n+'</h4><div class="endList">'+ENDS.filter(e=>e[1]===i).map(e=>{let x=ends.done[e[0]];return '<button data-end="'+e[0]+'">'+miniBoard(e[2].split(' ')[0],endGoal(e)).split('<small>')[0]+'<b>'+(x?.ok?'✓ ':'')+endGoal(e)+'</b><small>'+colorWord(e[2].split(' ')[1])+'</small></button>'}).join('')+'</div>').join('')+
'<p class="mut">'+t('Os resultados foram conferidos na tablebase pública do Lichess. Com internet, cada lance é conferido lá: só a posição é enviada. Sem internet, o Stockfish avalia, e aí o resultado é aproximado.|Los resultados se comprobaron en la tablebase pública de Lichess. Con internet, cada jugada se comprueba allí: solo se envía la posición. Sin internet, evalúa Stockfish y el resultado es aproximado.|Results were checked against the public Lichess tablebase. Online, every move is checked there: only the position is sent. Offline, Stockfish evaluates, so the result is approximate.|Результаты проверены по открытой базе эндшпилей Lichess. С интернетом каждый ход сверяется там: отправляется только позиция. Без интернета оценивает Stockfish, и результат приблизителен.')+'</p></div>')}
async function endPlay(id,o={}){
enDrop();if(!o.exam)endTest=null;await endsLoad();let e=endFind(id);if(!e||away('finais'))return
if(o.mirror)e=endMirror(e)
let c=new Chess(e[2]);en={e,c,me:c.turn(),moves:0,slips:0,run:enRun,since:window.performance.now(),busy:false,approx:false,mirror:!!o.mirror,help:endCfg.help&&!o.exam}
begBoard(endLevels()[e[1]],'casa','finais','en');endDraw();begText('#begSay',colorWord(en.me)+': '+(e[3]==='d'?t('segure o empate por 12 lances.|aguanta las tablas 12 jugadas.|hold the draw for 12 moves.|удержите ничью 12 ходов.'):e[3]==='q'?t('ganhe: promova o peão ou dê mate.|gana: promociona el peón o da mate.|win: promote the pawn or give mate.|выиграйте: проведите пешку или поставьте мат.'):t('ganhe: chegue ao mate.|gana: llega al mate.|win: get to checkmate.|выиграйте: доведите до мата.')));endActs()}
const endCount=()=>{$('#begCount').textContent=en.e[3]==='d'?en.moves+' / '+END_HOLD:t('Lances: |Jugadas: |Moves: |Ходы: ')+en.moves}
function endDraw(last,arrows){let c=en.c;begDraw({c,me:en.me,free:!en.busy&&!en.over&&c.turn()===en.me,last,play:endMove,arrows});endCount()}
const endActs=()=>html('#begActs',!en.help?(endTest?'':'<button data-en="zerar">'+t('Recomeçar|Reiniciar|Restart|Заново')+'</button>'):'<button data-en="dica">'+t('Conselho|Consejo|Advice|Совет')+'</button><button data-en="melhor">'+t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход')+'</button><button data-en="zerar">'+t('Recomeçar|Reiniciar|Restart|Заново')+'</button>')
const endNote=x=>x+(en.approx?' '+t('Avaliação aproximada, pelo motor.|Evaluación aproximada, por el motor.|Approximate evaluation, by the engine.|Оценка приблизительная, по движку.'):'')
async function endMove(a,b){
let p=en,c=p.c,before=c.fen(),u=queenIt(c,a,b),m=c.move(uciMove(u)),draw=p.e[3]==='d',alive=()=>en===p&&!away('finais')
p.busy=true;endDraw([a,b]);begText('#begMsg','')
if(c.isCheckmate())return endFinish(true)
if(c.isGameOver())return draw?endFinish(true):endSlip(before,t('Isso é empate.|Eso es tablas.|That is a draw.|Это ничья.'))
let j=await tablebase(c.fen()),e=null;if(!alive())return
let res=resultAfter(j);p.approx=res==null
if(res==null||draw)try{[e]=await askEngine(c.fen(),{depth:p.approx?16:12})}catch{}
if(!alive())return
if(res==null&&e)res=resultOf(e.mate!=null?0:-e.cp,e.mate!=null?-e.mate:null)
if(!keeps(p.e[3],res))return endSlip(before,draw?t('Com esse lance, a posição passa a perder.|Con esa jugada, la posición pasa a perder.|That move turns the position into a loss.|После этого хода позиция проиграна.'):t('Com esse lance, a vitória escapa.|Con esa jugada, se escapa la victoria.|That move lets the win slip.|Этот ход упускает победу.'))
p.moves++
// Ganhando, ele resiste o máximo; no empate, o motor escolhe a tentativa mais difícil entre as que não pioram.
let list=j?.moves||[],best=list[0],reply=best?.uci||e?.pv[0]||c.moves({verbose:true})[0].lan
if(draw&&e&&(!best||list.find(x=>x.uci===e.pv[0])?.category===best.category))reply=e.pv[0]
if(endCfg.def!=='perfeita'){reply=await endReply(p,list,reply);if(!alive())return}
await new Promise(r=>setTimeout(r,calm()?0:260));if(!alive())return
let r=c.move(uciMove(reply)),last=[r.from,r.to]
if(c.isCheckmate()){p.busy=false;p.over=true;endDraw(last);return begText('#begMsg',t('Mate. Recomece e tente outro caminho.|Mate. Reinicia y prueba otro camino.|Checkmate. Restart and try another way.|Мат. Начните заново и попробуйте иначе.'),'no')}
if(c.isGameOver()){if(draw)return endFinish(true,last);p.over=true;p.busy=false;endDraw(last);return begText('#begMsg',t('Empate. Recomece e tente outro caminho.|Tablas. Reinicia y prueba otro camino.|A draw. Restart and try another way.|Ничья. Начните заново и попробуйте иначе.'),'no')}
if(draw&&p.moves>=END_HOLD)return endFinish(true,last)
if(p.e[3]==='q'&&c.board().flat().some(x=>x?.type==='q'&&x.color===p.me)&&!c.board().flat().some(x=>x?.type==='q'&&x.color!==p.me))return endFinish(true,last)
p.busy=false;p.before=null;endDraw(last);begText('#begMsg',endNote(t('Certo.|Bien.|Good.|Верно.')),'ok')}
function endSlip(before,text){let p=en;p.slips++;if(!p.help)return endFail(text);p.c=new Chess(before);p.busy=false;endDraw();begText('#begMsg',endNote(text+' '+t('Voltei o lance: tente outro.|Volví atrás: prueba otra.|I took it back: try another.|Я вернул ход: попробуйте другой.')),'no')}
async function endBest(){
let p=en,c=p.c;if(!p.help||p.busy||p.over||c.turn()!==p.me)return;p.slips++;let was=c.fen()
let j=await tablebase(c.fen()),u=j?.moves?.[0]?.uci;if(!u)try{u=(await askEngine(c.fen(),{depth:16}))[0]?.pv[0]}catch{}
if(en===p&&!away('finais')&&u&&!p.busy&&p.c.fen()===was)endDraw(undefined,[u])}
function endFinish(ok,last){
let p=en,id=p.e[0],clean=p.slips===0,x=ends.done[id]??={box:0,n:0,ok:false,due:''};p.over=true;p.busy=false;endDraw(last)
x.n++;x.ok=true;x.at??=dayKey();x.box=clean?Math.min(YARD.steps.length,x.box+1):Math.max(1,x.box);x.due=addDays(dayKey(),YARD.steps[x.box-1]);endsSave();logTry('finais',id,clean,window.performance.now()-p.since,p.e[1]===3?'peoes':'final',p.e[2])
let i=ENDS.findIndex(e=>e[0]===id),next=i<0?null:ENDS[i+1]
html('#begMsg','<b>✓ '+(p.e[3]==='d'?t('Empate garantido!|¡Tablas aseguradas!|Draw secured!|Ничья удержана!'):t('Final ganho!|¡Final ganado!|Ending won!|Эндшпиль выигран!'))+'</b> '+(clean?t('Sem nenhum tropeço.|Sin ningún tropiezo.|Without a single slip.|Без единой ошибки.'):t('Tropeços: |Tropiezos: |Slips: |Ошибок: ')+p.slips+'.')+(p.approx?' '+endNote(''):''));$('#begMsg').className='ok'
html('#begActs',(next?'<button class="main" data-end="'+next[0]+'">'+nextWord()+'</button>':'')+'<button data-en="zerar">'+t('Jogar de novo|Jugar otra vez|Play again|Сыграть ещё')+'</button><button data-en="espelho">'+t('Posição parecida|Posición parecida|Similar position|Похожая позиция')+'</button>');endStep(clean);$('#begActs button').scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
// Sem ajuda: o erro encerra, fica marcado para rever e mostra o conselho.
function endFail(text){
let p=en,id=p.e[0],x=ends.done[id]??={box:0,n:0,ok:false,due:''};p.over=true;p.busy=false;endDraw()
x.n++;x.box=0;x.due=addDays(dayKey(),1);x.at??=dayKey();endsSave();logTry('finais',id,false,window.performance.now()-p.since,p.e[1]===3?'peoes':'final',p.e[2])
begText('#begMsg',endNote(text+' '+t(p.e[4])),'no');if(!endStep(false))html('#begActs','<button class="main" data-en="zerar">'+t('Jogar de novo|Jugar otra vez|Play again|Сыграть ещё')+'</button><button data-en="casa">'+endTitle()+'</button>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-end],[data-en]');if(!b)return
if(b.dataset.end)return endPlay(b.dataset.end)
let k=b.dataset.en;if(k==='casa')return openEnds()
if(endMode(k,b.dataset.v))return
if(!en)return
if(k==='zerar')return endPlay(en.e[0],{mirror:en.mirror})
if(k==='dica')return begText('#begMsg',t(en.e[4]))
if(k==='melhor')return endBest()})
