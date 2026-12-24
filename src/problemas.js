// ---------- Problemas: banco CC0 em pacotes pequenos, nota local, vidas, problema do dia e revisão. Tudo neste aparelho.
// Quantos blocos cada tema tem em cada faixa de nota, e quantos deles estão em src/problemas (os demais ficam em ../banco). Escrito por banco.cjs.
const PZ_BLOCKS={misto:[52,130,226,323,289],mate1:[609,240,112,30,2],mate2:[370,261,160,106,21],mate3:[42,81,72,65,25],pendurada:[17,38,46,56,42],garfo:[187,177,119,102,85],cravada:[16,63,65,75,85],espeto:[26,45,40,38,22],descoberto:[36,76,65,71,63],desvio:[13,50,55,62,62],sacrificio:[4,21,55,75,85],defesa:[10,33,46,75,125],promocao:[19,30,37,42,41],torres:[26,45,46,60,71],peoes:[19,33,43,62,95],final:[67,121,156,213,226]}
const PZ_OLD={misto:[0,0,0,0,0],mate1:[30,36,36,9,1],mate2:[31,36,36,36,12],mate3:[5,36,36,36,15],pendurada:[3,17,20,20,10],garfo:[20,20,20,20,20],cravada:[4,20,20,20,20],espeto:[3,18,20,20,8],descoberto:[6,20,20,20,20],desvio:[3,20,20,20,19],sacrificio:[2,11,20,20,20],defesa:[2,13,20,20,20],promocao:[2,13,20,20,11],torres:[3,18,20,20,20],peoes:[2,13,20,20,20],final:[5,20,20,20,20]}
const PZ_URL='leitor/problemas/',PZ_CACHE='paw-problemas-1'
const pzTitle=()=>t('Problemas|Problemas|Puzzles|Задачи')
const PZ_KEEP=240 // pacotes guardados no aparelho, no máximo uns 20 MB
const PZ_THEMES=()=>({
mate1:[t('Mate em 1|Mate en 1|Mate in 1|Мат в 1 ход'),t('O lance final: o rei em xeque, sem casa livre, sem defesa e sem captura.|La jugada final: rey en jaque, sin casillas, sin defensa y sin captura.|The final move: king in check with no square, no block and no capture.|Последний ход: король под шахом, и нет ни поля, ни защиты, ни взятия.')],
mate2:[t('Mate em 2|Mate en 2|Mate in 2|Мат в 2 хода'),t('O primeiro lance tira as saídas; o segundo fecha. Comece pelos xeques.|La primera jugada quita las salidas; la segunda remata. Empieza por los jaques.|The first move removes the exits, the second finishes. Start with checks.|Первый ход отнимает выходы, второй завершает. Начните с шахов.')],
mate3:[t('Mate em 3|Mate en 3|Mate in 3|Мат в 3 хода'),t('Cada lance limita mais o rei. Calcule só as respostas forçadas.|Cada jugada limita más al rey. Calcula solo las respuestas forzadas.|Each move limits the king further. Calculate forced replies only.|Каждый ход всё сильнее ограничивает короля. Считайте вынужденные ответы.')],
pendurada:[weakName('pendurada'),t('Antes de tudo, veja que peça do adversário está sem defesa.|Antes que nada, mira qué pieza rival no tiene defensa.|First of all, look for an enemy piece nobody protects.|Прежде всего найдите фигуру соперника без защиты.')],
garfo:[weakName('garfo'),t('Uma peça ataca duas ao mesmo tempo. O adversário só salva uma.|Una pieza ataca a dos a la vez. El rival solo salva una.|One piece attacks two at once. Only one can be saved.|Одна фигура атакует сразу две. Спасти можно только одну.')],
cravada:[weakName('cravada'),t('A peça presa não pode sair sem expor outra mais valiosa. Ataque-a ou aproveite que ela não defende.|La pieza clavada no puede moverse sin exponer otra más valiosa. Atácala o aprovecha que no defiende.|A pinned piece cannot move without exposing a more valuable one. Attack it, or use the fact that it does not defend.|Связанная фигура не может уйти, не открыв более ценную. Нападите на неё или используйте то, что она не защищает.')],
espeto:[t('Espeto|Enfilada|Skewer|Линейный удар'),t('A peça valiosa está na frente. Ela sai, e você captura a de trás.|La pieza valiosa está delante. Se aparta y capturas la de atrás.|The valuable piece stands in front. It steps away and you take the one behind.|Ценная фигура стоит впереди. Она уходит, и вы берёте ту, что сзади.')],
descoberto:[t('Ataque descoberto|Ataque a la descubierta|Discovered attack|Вскрытое нападение'),t('Uma peça sai do caminho e abre o ataque da que estava atrás.|Una pieza se aparta y abre el ataque de la que estaba detrás.|One piece moves away and opens the attack of the piece behind it.|Фигура уходит и открывает удар той, что стояла за ней.')],
desvio:[t('Desvio|Desviación|Deflection|Отвлечение'),t('Force o defensor a abandonar a tarefa dele.|Obliga al defensor a abandonar su tarea.|Force the defender to leave its job.|Заставьте защитника бросить свою задачу.')],
sacrificio:[t('Sacrifício|Sacrificio|Sacrifice|Жертва'),t('Você entrega material e recebe algo maior logo depois. Confira a linha até o fim.|Entregas material y recibes algo mayor enseguida. Comprueba la línea hasta el final.|You give material and get something bigger soon after. Check the line to the end.|Вы отдаёте материал и вскоре получаете больше. Проверьте вариант до конца.')],
defesa:[t('Defesa|Defensa|Defense|Защита'),t('Aqui o melhor lance segura a posição. Veja o que o adversário ameaça.|Aquí la mejor jugada sostiene la posición. Mira qué amenaza el rival.|Here the best move holds the position. See what your opponent threatens.|Здесь лучший ход удерживает позицию. Посмотрите, чем грозит соперник.')],
promocao:[t('Promoção|Promoción|Promotion|Превращение'),t('Um peão perto do fim vale quase uma dama. Abra o caminho dele.|Un peón cerca del final vale casi una dama. Ábrele paso.|A pawn near the end is worth almost a queen. Clear its path.|Пешка у последней горизонтали почти равна ферзю. Расчистите ей путь.')],
torres:[t('Final de torres|Final de torres|Rook ending|Ладейный эндшпиль'),t('Torre ativa e rei perto dos peões costumam decidir.|Torre activa y rey cerca de los peones suelen decidir.|An active rook and a king near the pawns often decide.|Активная ладья и король рядом с пешками часто решают.')],
peoes:[t('Final de peões|Final de peones|Pawn ending|Пешечный эндшпиль'),t('Conte os lances e use o rei. Um tempo decide.|Cuenta las jugadas y usa el rey. Un tiempo decide.|Count the moves and use your king. One tempo decides.|Считайте ходы и ведите короля. Решает один темп.')],
final:[t('Outros finais|Otros finales|Other endings|Другие окончания'),t('Com poucas peças, cada casa conta. Procure lances que ganham tempo.|Con pocas piezas, cada casilla cuenta. Busca jugadas que ganen tiempo.|With few pieces every square counts. Look for moves that gain time.|Когда фигур мало, важно каждое поле. Ищите ходы с выигрышем темпа.')],
misto:[t('Outros golpes|Otros golpes|Other tactics|Другие удары'),t('Aqui o tema não é avisado. Veja xeques, capturas e ameaças, nessa ordem.|Aquí no se avisa el tema. Mira jaques, capturas y amenazas, en ese orden.|No theme is given here. Check for checks, captures and threats, in that order.|Тема здесь не указана. Смотрите шахи, взятия и угрозы, именно в таком порядке.')]})
const pzTry=k=>/^mate/.test(k)?'matePerdido':['pendurada','garfo','cravada','espeto','descoberto','desvio','sacrificio','defesa','promocao'].includes(k)?k:['torres','peoes','final'].includes(k)?'final':'outro'
const pzStartWord=()=>t('Começar|Empezar|Start'),pzReviewWord=()=>t('Rever erros|Repasar errores|Review mistakes|Повторить ошибки')
const pzNoHearts=()=>t('As vidas de hoje acabaram, mas você pode continuar. A nota e a chama seguem contando.|Se acabaron las vidas de hoy, pero puedes seguir. La nota y la llama siguen contando.|You are out of hearts today, but you can keep going. Your rating and streak still count.|Жизни на сегодня закончились, но можно продолжать. Рейтинг и серия по-прежнему считаются.')
// Problemas por abertura: pacotes ab0 a ab39, na ordem fixa de abertura-problemas.json. Posições até o lance 20 de partidas daquela abertura.
const opOf=k=>/^ab\d+$/.test(k||'')?PZ_OPEN[k.slice(2)]?.[0]:''
const opAlias={'Russian Game':"Petrov's Defense",'Englund Gambit Complex':'Englund Gambit','Englund Gambit Declined':'Englund Gambit'}
const opPack=fam=>{let i=PZ_OPEN.findIndex(x=>x[0]===(opAlias[fam]||fam));return i<0?'':'ab'+i}
// As três aberturas que mais aparecem nas partidas da pessoa, só entre as que têm problemas.
function pzMyOpenings(){
let n={};for(let g of myGames()){let k=opPack(g.op);if(k)n[k]=(n[k]||0)+1}
return Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,3)}
function pzOpenRow(){
let mine=pzMyOpenings(),names=PZ_OPEN.map((x,i)=>['ab'+i,translateOpening(x[0])]).sort((a,b)=>a[1].localeCompare(b[1],locale()))
return '<section id="pzOpen"><h4>'+t('Por abertura|Por apertura|By opening|По дебюту')+'</h4><p class="mut">'+t('Golpes de partidas reais que começaram assim, até o lance 20.|Golpes de partidas reales que empezaron así, hasta la jugada 20.|Tactics from real games that began this way, up to move 20.|Удары из реальных партий с этим началом, до 20-го хода.')+'</p>'+(mine.length?'<div class="pzThemes">'+mine.map(([k,n])=>'<button data-pztheme="'+k+'">'+esc(translateOpening(opOf(k)))+'<small>'+t('nas suas partidas: |en tus partidas: |in your games: |в ваших партиях: ')+n+'</small></button>').join('')+'</div>':'')+'<div class="row wrap"><label for="pzOpenPick">'+t('Escolher a abertura|Elegir la apertura|Pick an opening|Выбрать дебют')+'</label><select id="pzOpenPick">'+names.map(([k,n])=>'<option value="'+k+'"'+(k===mine[0]?.[0]?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select><button data-pz="abertura">'+pzStartWord()+'</button></div></section>'}
let pz=null,pq=null,pzCg=null,pzRun=0
const pzFresh=()=>({v:1,r:null,rd:PZ.rd,n:0,ok:0,h:PZ.hearts,run:0,day:'',seen:[],due:{},daily:{},now:null})
const pzItem=q=>!!q&&/^\w{5}$/.test(q.id)&&/^[\w\/ -]{15,90}$/.test(q.fen)&&Array.isArray(q.line)&&q.line.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&Number.isFinite(q.rt)&&/^\w{3,12}$/.test(q.th)
const pzOk=v=>v.v===1&&(v.log===undefined||Array.isArray(v.log)&&v.log.every(x=>Array.isArray(x)&&/^\d{4}-\d\d-\d\d$/.test(x[0])&&Number.isFinite(x[1])))&&(v.th===undefined||!!v.th&&typeof v.th==='object'&&Object.values(v.th).every(x=>Array.isArray(x)&&x.length===2&&x.every(y=>Number.isInteger(y)&&y>=0)&&x[1]<=x[0]))&&(v.r===null||Number.isFinite(v.r))&&[v.rd,v.n,v.ok,v.h,v.run].every(Number.isFinite)&&typeof v.day==='string'&&Array.isArray(v.seen)&&v.seen.every(x=>/^\w{5}$/.test(x))&&!!v.due&&!!v.daily&&Object.values(v.daily).every(x=>typeof x==='boolean')&&Object.values(v.due).every(x=>Number.isInteger(x.box)&&/^\d{4}-\d\d-\d\d$/.test(x.due)&&pzItem(x.q))&&(v.now===null||pzItem(v.now?.q)&&/^\w{4,5}$/.test(v.now.mode)&&/^\w{0,12}$/.test(v.now.theme))
async function pzLoad(){
if(!pz){let x=null;try{x=await metaStore('readonly',s=>s.get('problemas'))}catch{}pz=x&&pzOk(x)?x:pzFresh()}
await begLoad();if(pz.r===null){let mine=myGames().filter(g=>g.elo).at(-1)?.elo;pz.r=mine?Math.max(PZ.min,Math.min(2400,mine)):beg.level!=null?LEVEL_START[beg.level]:PZ.start}
hearts(pz,dayKey());return pz}
// Feitos e certos na primeira tentativa, por tema. Conta a partir da 7.42.
const pzMark=(q,ok)=>{let x=(pz.th??={})[q.th]??=[0,0];x[0]++;if(ok)x[1]++}
const pzSave=()=>metaStore('readwrite',s=>s.put(pz,'problemas')).catch(()=>{})
// Pacote: primeiro o cache do aparelho, depois a rede.
async function pzPack(name){
let url=PZ_URL+name+'.txt',box=null;try{box=await caches.open(PZ_CACHE)}catch{}
let r=await box?.match(url);if(!r){r=await fetch(url);if(!r.ok||/html/.test(r.headers.get('content-type')))throw Error('pacote');await box?.put(url,r.clone()).catch(()=>{});pzTrim(box)}
let th=name.split('-')[0];return readPack(await r.text()).map(x=>({th,...x}))}
// O aparelho não enche: passando do limite, saem os pacotes guardados há mais tempo. O que a pessoa já fez fica em outro lugar.
const pzTrim=async box=>{try{let l=(await box.keys()).filter(k=>!k.url.endsWith('/dia.txt'));for(let k of l.slice(0,Math.max(0,l.length-PZ_KEEP)))await box.delete(k)}catch{}}
// Sorteio num tema e faixa: primeiro os blocos já guardados, depois até dois novos. Só responde null quando a pessoa já viu tudo dali.
async function pzFrom(theme,b,r,seen){
let base=theme+'-'+b;if(opOf(theme)&&!PZ_OPEN[theme.slice(2)][1].includes(b))return null
let have=new Set((await pzCached(theme)).filter(k=>k===base||k.startsWith(base+'-'))),mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
let all=Array.from({length:PZ_BLOCKS[theme]?.[b]||1},(_,i)=>i||opOf(theme)?base+'-'+(i||1):base),spare=[],lost=null,net=0,old=PZ_OLD[theme]?.[b]??all.length,fresh=all.filter(k=>!have.has(k)),first=new Set(all.slice(0,old))
// Baixa primeiro a seleção original; depois, o resto da base em ordem de popularidade.
for(let k of [...mix(all.filter(k=>have.has(k))),...mix(fresh.filter(k=>first.has(k))),...fresh.filter(k=>!first.has(k))]){
if(!have.has(k)&&spare.length&&net++>1)break
let l;try{l=(await pzPack(k)).filter(x=>!seen.has(x.id))}catch(e){lost=e;break}
if(l.filter(x=>Math.abs(x.rt-r)<150).length>11)return choose(l,r,seen)
spare.push(...l)}
if(!spare.length&&lost)throw lost
return choose(spare,r,seen)}
// Marca como visto ao abrir: sair sem responder não traz o mesmo de novo.
const pzSeen=id=>{if(!pz.seen.includes(id)){pz.seen.push(id);if(pz.seen.length>60000)pz.seen=pz.seen.slice(-60000)}}
async function pzCached(theme){try{let keys=await (await caches.open(PZ_CACHE)).keys();return keys.map(k=>k.url.split('/').at(-1).replace('.txt','')).filter(k=>k!=='dia'&&(!theme||k.startsWith(theme+'-')))}catch{return []}}
async function pzPick(mode,theme){
if(mode==='dia'){let l=await pzPack('dia');return l[dayItem(dayKey(),l.length)]}
if(mode==='rival')return rvDrill.find(q=>!pq.used.has(q.id))||null
if(mode==='rever')return Object.values(pz.due).filter(x=>(theme==='todos'||x.due<=dayKey())&&!pq.used.has(x.q.id)).sort((a,b)=>a.due<b.due?-1:1)[0]?.q||null
let seen=new Set([...pz.seen,...pq.used]),b=bandOf(pz.r),lost=null
let names=theme?[b,b-1,b+1,b-2,b+2,b-3,b+3,b-4,b+4].filter(x=>x>=0&&x<5).map(x=>theme+'-'+x):Object.keys(PZ_THEMES()).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]+'-'+b)
for(let k of names){let [th,at]=k.split('-');try{let q=await pzFrom(th,+at,pz.r,seen);if(q){if(theme&&+at!==b)pq.note=t('Você já viu todos deste nível neste tema. Este é de um nível vizinho.|Ya viste todos los de este nivel en este tema. Este es de un nivel vecino.|You have seen every puzzle at this level in this theme. This one is from a nearby level.|Вы видели все задачи этого уровня по теме. Эта с соседнего уровня.');return q}}catch(e){lost=e;break}}
// Sem internet: usa o que já foi baixado.
for(let k of await pzCached(theme)){let q=choose(await pzPack(k),pz.r,seen);if(q)return q}
if(lost)throw lost
// Tema esgotado: volta o que foi visto há mais tempo.
if(theme){let old=new Map(pz.seen.map((x,i)=>[x,i])),l=[];for(let k of await pzCached(theme))l.push(...(await pzPack(k)).filter(x=>!pq.used.has(x.id)));l.sort((a,b)=>(old.get(a.id)??-1)-(old.get(b.id)??-1));if(l[0])pq.note=t('Você já viu todos deste tema. Voltam os mais antigos.|Ya viste todos los de este tema. Vuelven los más antiguos.|You have seen every puzzle in this theme. The oldest ones come back.|Вы видели все задачи этой темы. Возвращаются самые старые.');return l[0]||null}
return null}
const pzDue=()=>Object.values(pz?.due||{}).filter(x=>x.due<=dayKey()).length
const heartRow=()=>'<span class="hearts" role="img" aria-label="'+t('Vidas: |Vidas: |Hearts: |Жизни: ')+pz.h+' / '+PZ.hearts+'">'+Array.from({length:PZ.hearts},(_,i)=>'<svg viewBox="0 0 24 24" class="'+(i<pz.h?'full':'')+'" aria-hidden="true"><path d="M12 20.500C5 15 2.500 11.500 2.500 8A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2c0 3.500-2.500 7-9.500 12.500z"/></svg>').join('')+'</span>'
const pzRate=()=>Math.round(pz.r)+(pz.rd>110?' ?':'')
const pzCosts=mode=>mode==='nivel'||mode==='tema'
function pzDrop(){pzRun++;pzCg?.destroy?.();pzCg=null}
async function openPuzzles(){
pzDrop();pq=null;closeBookEngine();sheet('problemas',pzTitle(),pupWait());if(!historyRows.length)await historyList();await pzLoad();await loadYard();if(away('problemas')||pq)return
let T=PZ_THEMES(),did=pz.daily[dayKey()],due=pzDue()
let mine=weakRows(myGames()).list.map(r=>r.k==='mate'?(bandOf(pz.r)<2?'mate1':'mate2'):r.k).filter(k=>T[k]).slice(0,3),chips=l=>'<div class="pzThemes">'+l.map(k=>'<button data-pztheme="'+k+'">'+T[k][0]+(pz.th?.[k]?'<small>'+pz.th[k][1]+' / '+pz.th[k][0]+'</small><i style="--v:'+Math.round(100*pz.th[k][1]/pz.th[k][0])+'%"></i>':'')+'</button>').join('')+'</div>'
sheet('problemas',pzTitle(),'<div class="pzHome"><div class="pzTop"><div><small>'+t('Sua nota aqui|Tu nota aquí|Your puzzle rating|Ваш рейтинг задач')+'</small><b>'+pzRate()+'</b></div><div><small>'+t('Vidas|Vidas|Hearts|Жизни')+'</small>'+heartRow()+'</div><div><small>'+t('Resolvidos|Resueltos|Solved|Решено')+'</small><b>'+pz.ok+' / '+pz.n+'</b></div></div>'+
(pz.now?'<button class="main big" data-pz="volta">'+t('Continuar de onde parou|Continuar donde lo dejaste|Pick up where you left off|Продолжить')+'</button>':'')+
'<div class="step plain"><span><b>'+t('Problema do dia|Problema del día|Puzzle of the day|Задача дня')+(did===undefined?'':did?' · ✓':' · ✗')+'</b><small>'+t('O mesmo para todo mundo hoje. Não gasta vida e mantém a sequência.|El mismo para todos hoy. No gasta vidas y mantiene la racha.|The same for everyone today. It costs no hearts and keeps your streak.|Сегодня одна для всех. Не тратит жизни и сохраняет серию.')+'</small></span><button class="main" data-pz="dia">'+(did===undefined?t('Resolver|Resolver|Solve|Решать'):t('Ver de novo|Ver otra vez|Again|Ещё раз'))+'</button></div>'+
'<div class="step plain"><span><b>'+t('Subir de nível|Subir de nivel|Level up|Повысить уровень')+'</b><small>'+t('Temas misturados, perto da sua nota. Só este modo muda a nota.|Temas mezclados, cerca de tu nota. Solo este modo cambia la nota.|Mixed themes near your rating. Only this mode changes it.|Разные темы около вашего рейтинга. Рейтинг меняется только здесь.')+'</small></span><button class="main" data-pz="nivel">'+pzStartWord()+'</button></div>'+
'<div class="step plain"><span><b>'+pzReviewWord()+'</b><small>'+(due?due+t(' para hoje. Não gasta vida.| para hoy. No gasta vidas.| due today. Costs no hearts.| на сегодня. Без потери жизней.'):t('Nada para rever hoje.|Nada que repasar hoy.|Nothing due today.|На сегодня ничего нет.'))+'</small></span><button data-pz="rever"'+(due?'':' disabled')+'>'+pzStartWord()+'</button></div>'+
(pz.h?'':'<p class="pzOut">'+pzNoHearts()+'</p>')+
(mine.length?'<h4>'+t('Parecidos com os seus erros|Parecidos a tus errores|Similar to your mistakes|Похожие на ваши ошибки')+'</h4>'+chips(mine):'')+
'<h4>'+t('Escolher o tema|Elegir el tema|Pick a theme|Выбрать тему')+'</h4>'+chips(Object.keys(T))+(Object.keys(pz.th||{}).length?'<p class="mut"><small>'+t('Em cada tema: certos na primeira tentativa / feitos.|En cada tema: acertados al primer intento / hechos.|For each theme: solved on the first try / attempted.|В каждой теме: решено с первой попытки / всего.')+'</small></p>':'')+
pzOpenRow()+paperRow()+'<p class="mut">'+'6.217.718'.replaceAll('.',['.','.',',',' '][lang])+t(' problemas reais, do banco aberto do | problemas reales, de la base abierta de | real puzzles, from the open database of | реальных задач из открытой базы ')+'<a href="https://database.lichess.org/#puzzles" target="_blank" rel="noopener">Lichess</a>.</p>'+
'<details class="how"><summary>'+t('Como funcionam as vidas e a nota|Cómo funcionan las vidas y la nota|How hearts and rating work|Как работают жизни и рейтинг')+'</summary><p>'+t('Sem vidas, você continua fazendo problemas normalmente.|Sin vidas, sigues haciendo problemas con normalidad.|With no hearts left, you can still solve puzzles as usual.|Без жизней задачи можно решать как обычно.')+'</p><p>'+t('O ? ao lado da nota some quando ela fica firme. São 5 vidas por dia. Errar, usar a dica ou ver a solução tira uma; 3 acertos seguidos devolvem uma. As vidas só valem nesta aba. O problema errado volta para revisão no dia seguinte e depois em intervalos maiores. Os problemas vêm do banco público do Lichess (CC0).|El ? junto a la nota desaparece cuando se estabiliza. Hay 5 vidas al día. Fallar, usar la pista o ver la solución quita una; 3 aciertos seguidos devuelven una. Las vidas solo valen en esta pestaña. El problema fallado vuelve al día siguiente y luego en intervalos mayores. Los problemas vienen de la base pública de Lichess (CC0).|The ? next to your rating goes away once it settles. You get 5 hearts a day. A miss, a hint or showing the solution costs one; 3 in a row gives one back. Hearts only apply to this tab. A missed puzzle returns the next day, then at longer intervals. Puzzles come from the public Lichess database (CC0).|Знак ? рядом с рейтингом исчезает, когда он устоится. В день даётся 5 жизней. Ошибка, подсказка или показ решения отнимает одну; 3 верных подряд возвращают одну. Жизни действуют только в этом разделе. Нерешённая задача вернётся на следующий день, затем через большие промежутки. Задачи взяты из открытой базы Lichess (CC0).')+'</p></details></div>')}
let pzAsk=null
// Sem vidas: um aviso por dia, e depois segue normalmente.
function pzWarn(){
pzDrop();let any=Object.keys(pz.due).length
sheet('problemas',pzTitle(),'<div class="drillEnd pzWarn">'+heartRow()+'<p><b>'+t('As vidas de hoje acabaram.|Se acabaron las vidas de hoy.|You are out of hearts today.|Жизни на сегодня закончились.')+'</b></p><p>'+t('Você pode continuar assim mesmo. A nota e a chama seguem contando, e 3 acertos seguidos devolvem uma vida.|Puedes seguir igualmente. La nota y la llama siguen contando, y 3 aciertos seguidos devuelven una vida.|You can keep going anyway. Your rating and streak still count, and 3 in a row bring a heart back.|Можно продолжать и так. Рейтинг и серия считаются, а 3 верных ответа подряд вернут жизнь.')+'</p><button class="main" data-pz="segue">'+t('Continuar sem vidas|Seguir sin vidas|Keep going without hearts|Продолжить без жизней')+'</button>'+(any?'<button data-pz="errei">'+pzReviewWord()+'</button>':'')+'<button data-pz="casa">'+backWord()+'</button></div>')}
async function pzStart(mode,theme='',ready=null){
if(pzCosts(mode)&&!hearts(pz,dayKey())&&pz.warn!==dayKey()){pz.warn=dayKey();pzSave();pzAsk=[mode,theme,ready];return pzWarn()}
let same=pq&&pq.mode===mode&&pq.theme===theme;pzDrop();let run=pzRun
pq={mode,theme,used:same?pq.used:new Set(),tally:same?pq.tally:{n:0,ok:0}}
let q=ready
try{q||=await pzPick(mode,theme)}catch{if(run===pzRun&&!away('problemas'))sheet('problemas',pzTitle(),pupSays(4,t('Sem internet e nenhum pacote guardado deste tema. Conecte uma vez e ele fica no aparelho.|Sin internet y sin paquete guardado de este tema. Conéctate una vez y quedará en el dispositivo.|No internet and no saved pack for this theme. Connect once and it stays on your device.|Нет интернета, и пакет этой темы не сохранён. Подключитесь один раз, и он останется на устройстве.'))+'<button data-pz="casa">'+backWord()+'</button>');return}
if(run!==pzRun||away('problemas'))return
if(!q)return pzEnd()
pq.used.add(q.id);if(mode!=='rival')pzSeen(q.id);pz.now=pzCosts(mode)?{mode,theme,q}:null;pzSave()
let c=new Chess(q.fen),me=c.turn()==='w'?'b':'w'
Object.assign(pq,{q,c,me,i:0,first:null,over:false,busy:true,since:window.performance.now(),promo:null,hint:0,day:dayKey(),touched:false,last:undefined,heart:0,change:0})
sheet('problemas',pzTitle(),'<div class="pzPlay"><div class="pzCg" aria-label="'+t('Tabuleiro do problema|Tablero del problema|Puzzle board|Доска с задачей')+'"></div><div class="pzSide"><div class="pzBar"><button data-pz="casa">'+backWord()+'</button><span id="pzHearts"></span><b id="pzRating"></b></div><h3>'+colorWord(me)+t(' jogam| juegan| to move| ходят')+'</h3><p id="pzMsg" role="status"></p><div id="pzPromo" class="row"></div><div id="pzActs" class="row"></div></div></div>')
pzCg=Chessground($('.pzCg'),{animation:{enabled:!calm(),duration:210}});pzDraw()
pzSay((mode==='rival'?t('O rival acabou de errar aqui. |El rival acaba de fallar aquí. |Your opponent just slipped here. |Соперник только что ошибся. '):'')+(opOf(theme)?translateOpening(opOf(theme))+'. ':'')+(pq.note?pq.note+' ':'')+t('Ache o melhor lance.|Encuentra la mejor jugada.|Find the best move.|Найдите лучший ход.'));pzTop();pzActs()
setTimeout(()=>{if(run!==pzRun)return;pzMove(q.line[0]);pq.i=1;pq.busy=false;pzDraw()},calm()?0:450)}
const pzSay=(x,k='')=>{let e=$('#pzMsg');if(e){e.textContent=x;e.className=k}}
function pzTop(){html('#pzHearts',pzCosts(pq.mode)?heartRow():'');if(pq.heart<0&&!calm()){let h=document.querySelectorAll('#pzHearts svg')[pz.h];if(h&&!pq.broke){pq.broke=pq.q;h.classList.add('broke');h.innerHTML='<path d="M12 20.500C5 15 2.500 11.500 2.500 8A5 5 0 0 1 12 6.500L10 10.500L13.500 13L11.500 16Z"/><path d="M12 20.500C19 15 21.500 11.500 21.500 8A5 5 0 0 0 12 6.500L10 10.500L13.500 13L11.500 16Z"/>'}}else pq.broke=null;$('#pzRating').textContent=pq.mode==='nivel'?pzRate():''}
function pzActs(){html('#pzActs',pq.over?'<button class="main" data-pz="mais">'+(pq.mode==='dia'?t('Concluir|Terminar|Finish'):nextWord())+'</button>':'<button data-pz="dica">'+t('Dica|Pista|Hint|Подсказка')+'</button><button data-pz="ver">'+t('Ver solução|Ver solución|Show solution|Показать решение')+'</button>')}
const uciMove=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
function pzMove(u){let m=pq.c.move(uciMove(u));pq.last=[m.from,m.to];let k=m.captured?'capture':'move';if(prefs.volume&&prefs[k])playSound(k,true);return m}
function pzDraw(shapes=[]){
if(!pzCg)return
let c=pq.c,turn=side(c.turn()),free=!pq.over&&!pq.busy&&c.turn()===pq.me,dests=new Map();if(free)for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
pzCg.set({fen:c.fen(),orientation:side(pq.me),turnColor:turn,check:c.inCheck(),lastMove:pq.last,movable:{free:false,rookCastle:false,color:free?turn:undefined,dests,events:{after:pzTap}},premovable:{enabled:false},disableContextMenu:true})
pzCg.setAutoShapes(shapes)}
function pzTap(a,b){
if(pq.c.get(a)?.type==='p'&&/[18]$/.test(b)){pq.promo=a+b;pq.busy=true;return html('#pzPromo',['q','r','b','n'].map(k=>'<button data-pzpromo="'+k+'" aria-label="'+t('Promover: |Promocionar: |Promote: |Превратить: ')+k.toUpperCase()+'"><span class="cg-wrap pzPiece"><piece class="'+side(pq.me)+' '+MINI_PIECES[k]+'"></piece></span></button>').join(''))}
pzTryMove(a+b)}
// Só a primeira resposta conta para nota, vida, registro e revisão.
function pzCount(ok){
if(pq.first!==null)return
pq.first=ok
let {q,mode}=pq,ms=window.performance.now()-pq.since;pq.tally.n++;if(ok)pq.tally.ok++
// Posições das partidas de um rival não entram na nota, nos acertos nem na revisão dos problemas.
if(mode==='rival'){logTry('problemas','rival:'+q.id,ok,ms,pzTry(q.th),q.fen);return pzTop()}
pz.n++;pzMark(q,ok);if(ok)pz.ok++
if(mode==='nivel'){let old=Math.round(pz.r);Object.assign(pz,rate(pz,q.rt,ok));pq.change=Math.round(pz.r)-old;pzLog()}
if(pzCosts(mode)){hearts(pz,dayKey());pq.heart=beat(pz,ok)}
if(mode==='dia'&&pz.daily[pq.day]===undefined)pz.daily[pq.day]=ok
pzSeen(q.id)
let d=pz.due[q.id];if(!ok)pz.due[q.id]={q,box:0,due:addDays(dayKey(),1)};else if(d&&mode==='rever'&&d.due<=dayKey()){d.box++;if(d.box>YARD.steps.length)delete pz.due[q.id];else d.due=addDays(dayKey(),YARD.steps[d.box-1])}
let ids=Object.keys(pz.due);if(ids.length>400)delete pz.due[ids[0]]
for(let k of Object.keys(pz.daily).sort().slice(0,-400))delete pz.daily[k]
pz.now=null;pzSave();logTry('problemas',q.id,ok,ms,pzTry(q.th),q.fen);pzTop()}
function pzFinish(solved,note=''){
pzCount(solved);pq.over=true;pq.busy=false;let good=pq.first,T=PZ_THEMES()[pq.q.th]
if(pq.touched)logDay(d=>{d.puz=[...new Set([...d.puz||[],pq.q.id])];if(pq.mode==='dia')d.daily=true},pq.day)
html('#pzMsg','<b>'+(good?'✓ '+t('Resolvido!|¡Resuelto!|Solved!|Решено!'):t('Fica para rever.|Queda para repasar.|Saved for review.|Повторим позже.'))+'</b>'+(pq.mode==='nivel'?' <span class="pzDelta">'+(pq.change>=0?'+':'−')+Math.abs(pq.change)+'</span>':'')+(note?' '+note:'')+(pq.heart>0?' '+t('Você ganhou uma vida.|Ganaste una vida.|You got a heart back.|Вы вернули жизнь.'):'')+(T?'<span class="pzWhy"><b>'+T[0]+'.</b> '+T[1]+'</span>':'')+(pq.mode==='rival'?'':'<small>'+t('Nível do problema: |Nivel del problema: |Puzzle level: |Уровень задачи: ')+pq.q.rt+'</small>'))
$('#pzMsg').className=good?'ok':'';html('#pzPromo','');pzDraw();pzActs();playOn(pzCg,pq.c.fen(),$('#pzActs'));let go=$('#pzActs .main');go?.focus({preventScroll:true});go?.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'});dayParty();drawStreak()}
async function pzTryMove(u){
let run=pzRun,want=pq.q.line[pq.i],c=pq.c;pq.touched=true;pq.busy=true;html('#pzPromo','')
let after=new Chess(c.fen());after.move(uciMove(u));let mated=after.isCheckmate(),fine=u===want||mated
if(!fine){pzDraw();pzCg.set({fen:after.fen(),lastMove:[u.slice(0,2),u.slice(2,4)]});pzSay(t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…|Проверяем движком…'))
try{fine=await pzEqual(c.fen(),want,u)}catch{}
if(run!==pzRun||!pzCg)return}
if(!fine){pq.busy=false;pzCount(false);pzDraw();return pzSay(t('Ainda não. Tente outro lance ou veja a solução.|Todavía no. Prueba otra jugada o mira la solución.|Not yet. Try another move or show the solution.|Пока нет. Попробуйте другой ход или посмотрите решение.'),'no')}
pzMove(u);pq.i++
if(u!==want||pq.i>=pq.q.line.length)return pzFinish(true,u===want||mated?'':t('Seu lance também serve.|Tu jugada también vale.|Your move works too.|Ваш ход тоже подходит.'))
pzDraw();pzSay(t('Isso! Continue.|¡Eso es! Sigue.|Yes! Keep going.|Верно! Продолжайте.'),'ok')
setTimeout(()=>{if(run!==pzRun)return;pzMove(pq.q.line[pq.i]);pq.i++;pq.busy=false;pzDraw()},calm()?0:420)}
// Outro lance vale se também dá mate ou se, para o motor, dá praticamente o mesmo resultado.
async function pzEqual(fen,want,u){
let out=await askEngine(fen,{depth:14,multi:2,moves:[want,u]}),a=out.find(x=>x.pv[0]===want),b=out.find(x=>x.pv[0]===u)
if(!a||!b)return false
if(a.mate>0)return b.mate>0
if(b.mate!=null)return b.mate>0
return a.mate==null&&a.cp-b.cp<=(b.cp>=150?50:25)}
function pzHint(){
pzCount(false);let u=pq.q.line[pq.i];pq.hint++
pzDraw([{orig:u.slice(0,2),...(pq.hint>1?{dest:u.slice(2,4)}:{}),brush:'green'}])
pzSay(PZ_THEMES()[pq.q.th]?.[1]||t('Comece por esta peça.|Empieza por esta pieza.|Start with this piece.|Начните с этой фигуры.'))}
async function pzShow(){
let run=pzRun;pq.busy=true;pzCount(false);html('#pzActs','');html('#pzPromo','')
while(pq.i<pq.q.line.length){pzMove(pq.q.line[pq.i++]);pzDraw();await new Promise(r=>setTimeout(r,calm()?0:600));if(run!==pzRun)return}
pzFinish(false)}
function pzEnd(){
let {n,ok}=pq.tally,later=Object.keys(pz.due).length;pzDrop();pq=null;pz.now=null;pzSave()
sheet('problemas',pzTitle(),'<div class="drillEnd">'+(custom.pibble===false?'':dog(n&&ok*2>=n?1:4,true))+'<p><b>'+(n?ok+t(' de | de | of | из ')+n+t(' na primeira tentativa.| al primer intento.| on the first try.| с первой попытки.'):t('Acabaram os problemas novos aqui.|No quedan problemas nuevos aquí.|No new puzzles left here.|Новых задач здесь больше нет.'))+'</b></p>'+(later?'<p>'+t('Problemas guardados para rever: |Problemas guardados para repasar: |Puzzles saved for review: |Задач на повторение: ')+later+'</p>':'')+week()+(pzDue()?'<button class="main" data-pz="rever">'+pzReviewWord()+'</button>':'')+'<button data-pz="casa">'+backWord()+'</button></div>')}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(d.oppz){visit('problemas');return void pzLoad().then(()=>pzStart('tema',d.oppz))}
if(d.pztheme)return pzStart('tema',d.pztheme)
if(d.pzpromo&&pq?.promo){let u=pq.promo+d.pzpromo;pq.promo=null;return pzTryMove(u)}
if(!d.pz)return
if(d.pz==='casa')return openPuzzles()
if(d.pz==='abertura')return pzStart('tema',$('#pzOpenPick').value)
if(d.pz==='volta')return pz?.now?pzStart(pz.now.mode,pz.now.theme,pz.now.q):openPuzzles()
if(d.pz==='segue')return pzAsk?pzStart(...pzAsk):openPuzzles()
if(d.pz==='errei')return pzStart('rever','todos')
if(['dia','nivel','rever'].includes(d.pz)){if(!pz||spot!=='problemas'){visit('problemas');return}return pzStart(d.pz)}
if(!pq?.q)return
if(d.pz==='mais')return pq.mode==='dia'?openPuzzles():pzStart(pq.mode,pq.theme)
if(pq.busy||pq.over)return
if(d.pz==='dica')pzHint()
if(d.pz==='ver')pzShow()})

// ---------- Sequência de dias em forma de chama.
const dayPuz=d=>d?.puz?.length||0
const dayCount=d=>Math.min(3,playedToday(d)+dayPuz(d))
const streakRule=()=>t('O dia conta com 3 posições jogadas ou com o problema do dia. Uma falha a cada 7 dias fica congelada e não apaga a chama.|El día cuenta con 3 posiciones jugadas o con el problema del día. Un fallo cada 7 días queda congelado y no apaga la llama.|A day counts with 3 positions played or the puzzle of the day. One missed day in 7 is frozen and keeps the flame alive.|День засчитан, если сыграны 3 позиции или задача дня. Один пропуск за 7 дней замораживается, и огонь не гаснет.')
// Cresce em 3, 7, 30 e 100 dias.
function flame(n){
let k=[1,3,7,30,100].filter(x=>n>=x).length
return '<svg class="flame f'+k+'" viewBox="0 0 40 50" aria-hidden="true"><path class="fOut" d="M20 2c2 9 14 14 14 27a14 14 0 0 1-28 0c0-6 3-10 6-14 1 4 3 5 4 5 1-6 0-12 4-18z"/>'+(k>1?'<path class="fMid" d="M20 17c1 6 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 4-8 1 2 2 2 2 2 1-4 0-7 2-10z"/>':'')+(k>2?'<path class="fIn" d="M20 30c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z"/>':'')+(k>3?'<path class="fMid" d="M5 12l1.500 3 3 1.500-3 1.500L5 21l-1.500-3-3-1.500 3-1.500zM35 5l1.200 2.800L39 9l-2.800 1.200L35 13l-1.200-2.800L31 9l2.800-1.200z"/>':'')+(k>4?'<path class="fOut" d="M9 49h22l2-6-7 2-6-4-6 4-7-2z"/>':'')+'</svg>'}
