// ---------- Profilaxia: primeiro o que o adversário quer jogar, depois o lance que impede. Posições reais, conferidas pelo motor antes de publicar. Mora em Prevenir.
const PF={round:6,tries:2}
const pfTitle=()=>t('Impedir o plano dele|Frenar su plan|Stop their plan|Помешать замыслу')
let pf=null
// [fen, linha da ameaça, solução, lances aceitos, a ameaça ainda é jogável, nota, id]
const pfOk=x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string'&&typeof x[3]==='string'
const pfCard=()=>'<section class="step plain"><span><b>'+pfTitle()+'</b><small>'+t('Descubra o próximo lance dele e jogue o que o impede.|Descubre su próxima jugada y juega lo que la impide.|Find their next move, then play the move that stops it.|Найдите его следующий ход и сыграйте то, что ему мешает.')+'</small></span><button class="main" data-pf="ir">'+pzStartWord()+'</button></section>'
const pfGone=m=>pf!==m||away('prevenir')
const pfPass=fen=>passTurn(fen)
async function pfStart(){
prDrop();let run=prRun,m=pf={at:0,ok:0,log:[],list:[]};sheet('prevenir',pfTitle(),pupWait());let l=null
try{l=(await pack('profilaxia')).itens.filter(pfOk)}catch{}await pzLoad()
if(run!==prRun||pfGone(m))return
if(!l?.length){pf=null;return sheet('prevenir',pfTitle(),'<p>'+t('Não deu para baixar as posições. Confira a internet e tente de novo.|No se pudieron descargar las posiciones. Revisa la conexión e inténtalo de nuevo.|The positions could not be downloaded. Check your connection and try again.|Не удалось загрузить позиции. Проверьте соединение и попробуйте снова.')+'</p><button class="main" data-pf="ir">'+t('Tentar de novo|Intentar de nuevo|Try again|Повторить')+'</button>')}
let seen=new Set();try{seen=new Set(JSON.parse(kept('paw.profilaxia'))||[])}catch{}
let fresh=l.filter(x=>!seen.has(x[6]));if(fresh.length<PF.round){seen.clear();fresh=l}
let r=pz?.r||1200;m.seen=seen;m.list=prShuffle(fresh.sort((a,b)=>Math.abs(a[5]-r)-Math.abs(b[5]-r)).slice(0,24)).slice(0,PF.round)
begBoard(pfTitle(),'casa','prevenir','pf');pfAsk()}
function pfAsk(){
let m=pf,q=m.q=m.list[m.at],me=q[0].split(' ')[1];Object.assign(m,{step:1,bad:0,clean:true,since:window.performance.now()});begText('#begCount',(m.at+1)+' / '+PF.round);begText('#begMsg','')
begText('#begSay',t('1. Se fosse a vez dele, o que o adversário jogaria? Mova a peça dele.|1. Si fuera su turno, ¿qué jugaría el rival? Mueve su pieza.|1. If it were their turn, what would your opponent play? Move their piece.|1. Если бы ходил соперник, что бы он сыграл? Сделайте ход за него.'))
pfDraw(me);html('#begActs','<button data-pf="mostra">'+t('Mostrar a ameaça|Mostrar la amenaza|Show the threat|Показать угрозу')+'</button>')}
function pfDraw(me=pf.q[0].split(' ')[1]){let m=pf,c=m.step===1?pfPass(m.q[0]):new Chess(m.q[0]);begDraw({c,me,free:true,play:(a,b)=>pfPlay(queenIt(c,a,b))});if(m.step===2)begCg.setAutoShapes([{orig:m.q[1].slice(0,2),dest:m.q[1].slice(2,4),brush:'red'}])}
const pfNo=text=>{begText('#begMsg',text,'no');pfDraw()}
function pfPlay(u){
let m=pf,q=m.q;if(pfGone(m)||m.step>2)return
if(m.step===1){if(u===q[1].split(' ')[0])return pfTwo(true)
m.clean=false;if(++m.bad>=PF.tries)return pfTwo(false)
return pfNo(t('Há algo mais forte para ele. Procure xeques, capturas e ataques duplos.|Hay algo más fuerte para él. Busca jaques, capturas y ataques dobles.|They have something stronger. Look for checks, captures and double attacks.|У него есть ход сильнее. Ищите шахи, взятия и двойные удары.'))}
if(q[3].split(' ').includes(u))return pfDone(u,true)
m.clean=false;if(++m.bad>=PF.tries)return pfDone(u,false)
pfNo(t('Esse lance não basta. A seta mostra o que ele quer.|Esa jugada no alcanza. La flecha muestra lo que quiere.|That move is not enough. The arrow shows what they want.|Этого хода мало. Стрелка показывает его замысел.'))}
function pfTwo(ok){
let m=pf,q=m.q;m.step=2;m.bad=0;if(!ok)m.clean=false
begText('#begMsg',(ok?'✓ ':'')+t('A ameaça é |La amenaza es |The threat is |Угроза: ')+thLine(pfPass(q[0]).fen(),q[1].split(' '),3)+'.',ok?'ok':'')
begText('#begSay',t('2. Agora é a sua vez. Impeça isso.|2. Ahora te toca a ti. Impídelo.|2. Now it is your turn. Stop it.|2. Теперь ваш ход. Помешайте этому.'));pfDraw();html('#begActs','<button data-pf="resolve">'+t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход')+'</button>')}
function pfDone(u,ok){
let m=pf,q=m.q,best=ok?u:q[2],c=new Chess(q[0]),mv=c.move(uciMove(best)),good=ok&&m.clean;m.step=3;m.ok+=good;m.log.push({fen:q[0],ok:good,best});m.seen.add(q[6]);keep('paw.profilaxia',JSON.stringify([...m.seen].slice(-400)))
logTry('prevenir','profilaxia:'+q[6],good,window.performance.now()-m.since,'defesa',q[0]);begDraw({fen:c.fen(),me:mv.color,last:[mv.from,mv.to]})
let still=false;try{still=!!new Chess(c.fen()).move(uciMove(q[1].split(' ')[0]))}catch{}
begText('#begSay',formatMove(mv)+'. '+(still?t('A ameaça continua possível, mas deixa de funcionar.|La amenaza sigue siendo posible, pero ya no funciona.|The threat is still playable, but it no longer works.|Угрозу ещё можно исполнить, но она уже не работает.'):t('Agora esse lance nem é possível.|Ahora esa jugada ni siquiera es posible.|Now that move is not even possible.|Теперь этот ход даже невозможен.')))
begText('#begMsg',good?t('✓ Você viu o plano e o impediu.|✓ Viste el plan y lo frenaste.|✓ You saw the plan and stopped it.|✓ Вы увидели замысел и помешали ему.'):t('Compare com a resposta e siga.|Compara con la respuesta y sigue.|Compare with the answer and go on.|Сравните с ответом и продолжайте.'),good?'ok':'no')
html('#begActs','<button class="main" data-pf="mais">'+(m.at+1<PF.round?nextWord():t('Concluir|Terminar|Finish|Готово'))+'</button>');$('#begActs .main').focus({preventScroll:true})}
function pfEnd(){
let m=pf;pf=null;begDrop();sheet('prevenir',pfTitle(),'<div class="drillEnd"><p class="visScore"><b>'+m.ok+' / '+PF.round+'</b></p><p>'+t('Posições em que você achou a ameaça e o lance de primeira.|Posiciones en las que encontraste la amenaza y la jugada a la primera.|Positions where you found both the threat and the move first time.|Позиции, где вы с первого раза нашли и угрозу, и ход.')+'</p><p class="mut">'+t('Leve para a partida: antes de jogar, pergunte o que o adversário faria se você passasse a vez.|Llévalo a la partida: antes de jugar, pregunta qué haría el rival si pasaras el turno.|Take it to your games: before moving, ask what your opponent would do if you passed.|Перенесите в партию: перед ходом спросите, что сделал бы соперник, если бы вы пропустили ход.')+'</p><div class="row"><button class="main" data-pf="ir">'+t('Mais uma rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-pf="casa">'+prTitle()+'</button></div></div>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-pf]');if(!b)return
let k=b.dataset.pf;if(k==='ir')return pfStart();if(k==='casa'){pf=null;return openPrevent()}
if(!pf||pfGone(pf))return
if(k==='mostra'&&pf.step===1)pfTwo(false);if(k==='resolve'&&pf.step===2){pf.clean=false;pfDone('',false)}
if(k==='mais'&&pf.step===3){if(++pf.at<PF.round)pfAsk();else pfEnd()}})
