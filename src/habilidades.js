// ---------- Habilidades: o que as partidas e os treinos mostram, com as posições de cada número. Não altera as cinco notas.
const habTitle=()=>t('Habilidades|Habilidades|Skills|Навыки')
// chave: [nome, o que conta nas partidas, habilidades de treino que entram]
const HAB=()=>({
tatica:[t('Reconhecimento tático|Reconocimiento táctico|Tactical recognition|Тактическое зрение'),t('Posições com um só lance claramente melhor: você o achou.|Posiciones con una sola jugada claramente mejor: la encontraste.|Positions with only one clearly better move: you found it.|Позиции с единственным явно лучшим ходом: вы его нашли.')],
oportunidades:[t('Aproveitar o erro do adversário|Aprovechar el error del rival|Punishing mistakes|Использование ошибок соперника'),t('Logo depois de um erro dele, você jogou o melhor lance ou um equivalente.|Justo después de su error, jugaste la mejor jugada o una equivalente.|Right after their mistake, you played the best move or an equal one.|Сразу после его ошибки вы сделали лучший или равный ему ход.')],
calculo:[t('Cálculo de variantes|Cálculo de variantes|Calculation|Расчёт вариантов')],
candidatos:[t('Lances candidatos|Jugadas candidatas|Candidate moves|Ходы-кандидаты')],
visualizacao:[t('Visualização|Visualización|Visualization|Видение доски')],
avaliacao:[t('Avaliação da posição|Evaluación de la posición|Position evaluation|Оценка позиции')],
estrategia:[t('Escolha de plano|Elección de plan|Choosing a plan|Выбор плана')],
ameacas:[t('Perceber ameaças|Percibir amenazas|Spotting threats|Видеть угрозы')],
pecas:[t('Segurança das peças|Seguridad de las piezas|Piece safety|Безопасность фигур'),t('Trechos de 10 lances em que nenhum erro seu deixou uma peça sem defesa.|Tramos de 10 jugadas sin errores que dejen una pieza sin defensa.|10-move stretches where no mistake of yours left a piece hanging.|Отрезки по 10 ходов, где ваши ошибки не оставили фигуру без защиты.')],
rei:[t('Segurança do rei|Seguridad del rey|King safety|Безопасность короля'),t('Trechos de 10 lances em que nenhum erro seu expôs o rei ou deixou passar um mate.|Tramos de 10 jugadas sin errores que expongan al rey o permitan un mate.|10-move stretches where no mistake of yours exposed the king or allowed mate.|Отрезки по 10 ходов, где ваши ошибки не открыли короля и не допустили мат.')],
defesa:[t('Defesa em posição inferior|Defensa en posición inferior|Defending worse positions|Защита в худшей позиции'),t('Com chance entre 5% e 35%, seu lance não piorou a posição.|Con entre 5% y 35% de opciones, tu jugada no empeoró la posición.|With a 5% to 35% chance, your move did not make things worse.|При шансах от 5% до 35% ваш ход не ухудшил позицию.')],
resistencia:[t('Salvar partidas|Salvar partidas|Saving games|Спасение партий'),t('Partidas em que sua chance caiu a 20% ou menos e você não perdeu.|Partidas en que tu opción bajó a 20% o menos y no perdiste.|Games where your chance fell to 20% or less and you did not lose.|Партии, где ваши шансы упали до 20% или ниже, но вы не проиграли.')],
conversao:[t('Converter vantagem|Convertir ventaja|Converting an edge|Реализация перевеса'),t('Partidas em que sua chance chegou a 80% e você venceu.|Partidas en que tu opción llegó a 80% y ganaste.|Games where your chance reached 80% and you won.|Партии, где ваши шансы достигли 80% и вы победили.')],
abertura:[t('Jogar a abertura|Jugar la apertura|Playing the opening|Игра в дебюте'),t('Seus lances até o 12º, fora do livro, sem imprecisão nem erro.|Tus jugadas hasta la 12, fuera del libro, sin imprecisión ni error.|Your moves up to move 12, out of book, without an inaccuracy or mistake.|Ваши ходы до 12-го вне книги без неточностей и ошибок.')],
repertorio:[t('Lembrar o repertório|Recordar el repertorio|Remembering your repertoire|Знание репертуара')],
transicao:[t('Mudança de fase|Cambio de fase|Phase transitions|Переход между стадиями'),t('Seus 4 primeiros lances depois da abertura e ao entrar no final, sem erro.|Tus 4 primeras jugadas tras la apertura y al entrar en el final, sin error.|Your first 4 moves after the opening and on entering the endgame, without a mistake.|Ваши первые 4 хода после дебюта и в начале эндшпиля без ошибок.')],
final:[t('Finais|Finales|Endgames|Эндшпиль'),t('Seus lances no final sem imprecisão nem erro. Um final já perdido também conta: veja as posições antes de concluir.|Tus jugadas en el final sin imprecisión ni error. Un final ya perdido también cuenta: mira las posiciones antes de concluir.|Your endgame moves without an inaccuracy or mistake. An endgame that was already lost counts too: check the positions first.|Ваши ходы в эндшпиле без неточностей и ошибок. Уже проигранный эндшпиль тоже считается: сначала посмотрите позиции.')],
decisao:[t('Tomada de decisão|Toma de decisiones|Decision making|Принятие решений'),t('Seus lances no meio-jogo sem imprecisão nem erro.|Tus jugadas en el medio juego sin imprecisión ni error.|Your middlegame moves without an inaccuracy or mistake.|Ваши ходы в миттельшпиле без неточностей и ошибок.')],
tempo:[t('Uso do relógio|Uso del reloj|Clock use|Расход времени'),t('Trechos de 10 lances sem apuro de tempo e sem erro grave em menos de 3 s.|Tramos de 10 jugadas sin apuros de tiempo ni error grave en menos de 3 s.|10-move stretches without time trouble or a serious mistake in under 3 s.|Отрезки по 10 ходов без цейтнота и грубых ошибок быстрее 3 с.')],
consistencia:[t('Constância|Regularidad|Consistency|Стабильность'),t('Partidas inteiras sem erro grave.|Partidas enteras sin error grave.|Whole games without a serious mistake.|Целые партии без грубых ошибок.')]})
// O que o site não sabe medir separado aparece com o motivo, nunca com número.
const habNot=()=>t('Profundidade do cálculo: os treinos medem se a linha foi certa, não até onde você enxergou.;Profilaxia: há um treino em Prevenir, ainda sem nota própria.;Coordenação das peças e compreensão estratégica nas partidas: não há medida confiável aqui.;Cursos: o site mede exercícios e lições, não a leitura.|Profundidad del cálculo: los ejercicios miden si la línea fue correcta, no hasta dónde viste.;Profilaxis: hay un ejercicio en Prevenir, todavía sin nota propia.;Coordinación de piezas y comprensión estratégica en las partidas: no hay una medida fiable aquí.;Cursos: el sitio mide ejercicios y lecciones, no la lectura.|Calculation depth: practice measures whether the line was right, not how far you saw.;Prophylaxis: there is an exercise under Prevent, with no score of its own yet.;Piece coordination and strategic understanding in games: there is no reliable measure here.;Courses: the site measures exercises and lessons, not reading.|Глубина расчёта: упражнения проверяют верность варианта, а не то, как далеко вы видели.;Профилактика: есть упражнение в разделе предотвращения, но отдельной оценки пока нет.;Взаимодействие фигур и понимание стратегии в партиях: надёжной меры здесь нет.;Курсы: сайт измеряет упражнения и уроки, а не чтение.').split(';')
const habGo={tatica:'problemas',oportunidades:'quintal',calculo:'pensar',candidatos:'pensar',visualizacao:'visao',avaliacao:'pensar',estrategia:'curso',ameacas:'prevenir',pecas:'prevenir',rei:'quintal',defesa:'defesa',resistencia:'defesa',conversao:'defesa',abertura:'aberturas',repertorio:'aberturas',transicao:'quintal',final:'finais',decisao:'quintal',tempo:'modos',consistencia:'quintal'}
let hab=null,habDays=90,habSeen=null
// Evidências das partidas. Cada uma aponta a partida e o lance.
function habGames(games){
let out=[],put=(g,k,x,ok)=>out.push({k,ok:!!ok,at:g.when||g.at,day:dayKey(g.when||g.at),key:g.key,row:g.row,ply:x.ply,san:x.san,fen:x.before,foe:g.foe,loss:Math.max(0,x.loss||0)})
for(let g of games){
let m=g.mine;if(!m.length)continue
cardsOf(g);let theme=new Map(g.cards.map(c=>[c.ply,tryTheme(c)])),grave=x=>x.k===7||x.k===8,bad=x=>x.k>=6
for(let x of m){
if(x.only)put(g,'tatica',x,x.found)
if(x.gift)put(g,'oportunidades',x,x.found)
if(x.now!=null&&x.now>=.05&&x.now<=.35)put(g,'defesa',x,!bad(x))
if(x.k!==5&&x.ph<2&&x.ply<=NOTES.opening*2)put(g,'abertura',x,!bad(x))
if(x.ph===2)put(g,'final',x,!bad(x))
if(x.ph===1&&x.k!==5)put(g,'decisao',x,!bad(x))}
for(let i=0;i<m.length;i+=NOTES.block){
let b=m.slice(i,i+NOTES.block);if(b.length<NOTES.block/2)continue
let hang=b.find(x=>theme.get(x.ply)==='pendurada'),king=b.find(x=>['reiExposto','mateIgnorado'].includes(theme.get(x.ply)))
put(g,'pecas',hang||b[0],!hang);put(g,'rei',king||b[0],!king)
if(b.every(x=>x.low!=null)){let late=b.find(x=>x.low||grave(x)&&x.spent!=null&&x.spent<NOTES.hurry);put(g,'tempo',late||b[0],!late)}}
for(let ph of [1,2]){let i=m.findIndex(x=>x.ph===ph);if(i>0){let b=m.slice(i,i+4),e=b.find(x=>x.k>=7);if(b.length===4)put(g,'transicao',e||b[0],!e)}}
if(g.res!=='*'){let up=m.find(x=>x.now>=NOTES.clear),low=m.find(x=>x.now!=null&&x.now<=.2);if(up)put(g,'conversao',up,g.res==='w');if(low)put(g,'resistencia',low,g.res!=='l')}
let first=m.find(grave);put(g,'consistencia',first||m.at(-1),!first)}
return out}
// Evidências dos treinos, pelo registro único.
function habTries(all){
return all.filter(x=>x.skill&&x.skill!=='regras').map(x=>({...x,k:/^cand:/.test(x.item)?'candidatos':x.skill,key:x.src+'|'+x.item}))}
const habSpan=n=>[addDays(dayKey(),1-n),dayKey()]
function habRows(days=habDays){
let [from,to]=habSpan(days),old=[addDays(from,-days),addDays(from,-1)]
return Object.entries(HAB()).map(([k,[name,how]])=>{
let g=hab.g.filter(x=>x.k===k),s=hab.s.filter(x=>x.k===k),one=(list,least)=>{let now=habBetween(list,from,to),was=habBetween(list,...old),r=habRate(now,least);return {list:now,was,r,old:habRate(was,least),diff:habChange(r,habRate(was,least))}}
let x={k,name,how,g:one(g,HB.games),s:one(s,3)};x.main=x.g.r.value!==null?x.g:x.s;x.v=habSide(x.main.r);x.cost=x.g.list.filter(e=>!e.ok).reduce((a,e)=>a+e.loss,0);return x})}
const habSure=n=>t('sem dados,baixa,média,alta|sin datos,baja,media,alta|no data,low,medium,high|нет данных,низкая,средняя,высокая').split(',')[n]
function habCell(x,side){
let c=x[side],r=c.r,label=side==='g'?t('Partidas|Partidas|Games'):t('Treinos|Entrenamientos|Practice')
if(!r.n)return '<div class="habNum"><small>'+label+'</small><b>—</b><small>'+(side==='g'&&!x.how?t('não medida nas partidas|no se mide en las partidas|not measured in games|не измеряется в партиях'):t('sem dados|sin datos|no data|нет данных'))+'</small></div>'
let few=r.value===null,diff=c.diff
return '<div class="habNum"><small>'+label+'</small><button data-hab="ver" data-k="'+x.k+'" data-lado="'+side+'" aria-label="'+esc(x.name+', '+label+': '+(few?habSure(0):r.value+'%')+'. '+t('Ver posições|Ver posiciones|See positions|Показать позиции'))+'">'+(few?habSure(0):r.value+'%')+'</button><small>'+r.ok+' / '+r.n+(few?' · '+t('mínimo |mínimo |minimum |минимум ')+HB.min:' · '+r.lo+'–'+r.hi+'%<br>'+t('confiança |confianza |confidence |надёжность ')+habSure(r.sure))+(diff?'<br>'+t('antes |antes |before |раньше ')+c.old.value+'% ('+(diff.d>0?'+':diff.d<0?'−':'')+Math.abs(diff.d)+(diff.real?'':', '+t('pode ser acaso|puede ser azar|could be chance|возможна случайность'))+')':'')+'</small></div>'}
// Por habilidade: módulo do curso, partida-modelo e meio-lance, e se o livro da biblioteca trata disso.
const habStudy={abertura:['c_desenv','opera',18],tatica:['c_material','opera',18],oportunidades:['c_rei','doisbispos',28],defesa:['c_avaliar'],resistencia:['c_avaliar'],estrategia:['c_pior','petrosian',40],avaliacao:['c_avaliar','lasker1914',45],rei:['c_rei','doisbispos',28],ameacas:['c_rei'],pecas:['c_material'],conversao:['c_converter','capatart',68,1],transicao:['c_entrarfinal','capatart',68,1],final:['c_passado','capatart',68,1]}
function habPlan(l){
l=l.filter(x=>habStudy[x.k]).slice(0,2);if(!l.length)return ''
return '<h3>'+t('O que estudar para melhorar|Qué estudiar para mejorar|What to study to improve|Что изучить для роста')+'</h3><div class="habList">'+l.map(x=>{let [m,g,ply,book]=habStudy[x.k];return '<div class="habRow two habFix"><b>'+esc(x.name)+'</b><div class="row wrap"><button data-hab="modulo" data-id="'+m+'">'+t('Conceito: |Concepto: |Concept: |Идея: ')+t(csOf(m)[1])+'</button>'+(g?'<button data-curso="modelo" data-id="'+g+'" data-lance="'+ply+'">'+t('Partida-modelo: |Partida modelo: |Model game: |Образцовая партия: ')+esc(histName(histBy(g)))+'</button>':'')+(book?'<button data-hab="livro">'+t('Livro: |Libro: |Book: |Книга: ')+'Chess Fundamentals</button>':'')+'<button data-go="'+habGo[x.k]+'">'+t('Exercícios|Ejercicios|Exercises|Упражнения')+'</button></div></div>'}).join('')+'</div>'}
const habWord=v=>({forte:t('Ponto forte|Punto fuerte|Strength|Сильная сторона'),fraca:t('Ponto fraco|Punto débil|Weakness|Слабая сторона')})[v]||''
function habDraw(){
let rows=habRows(),seen=rows.filter(x=>x.g.r.n||x.s.r.n),strong=rows.filter(x=>x.v==='forte'),weak=rows.filter(x=>x.v==='fraca').sort((a,b)=>b.cost-a.cost||a.main.r.value-b.main.r.value)
// Pontos fracos provados primeiro; depois, o que mais custou nas partidas. As medidas amplas não indicam um treino.
let clear=x=>!['consistencia','decisao'].includes(x.k),ranked=[...weak.filter(clear),...rows.filter(x=>x.v==='meio'&&x.cost>0&&clear(x)).sort((a,b)=>b.cost-a.cost)],first=ranked.slice(0,3)
let [from,to]=habSpan(habDays),keep=habKept(hab.s).filter(x=>x.day>=from),kr=habRate(keep,3),near=hab.games.filter(g=>g.day>=from&&g.day<=to),again=habRecur(near).slice(0,6),spent=new Map()
for(let x of hab.s)if(x.day>=from&&x.ms)spent.set(x.src,(spent.get(x.src)||0)+x.ms)
let names=evoNames(),list=l=>l.length?l.map(x=>'<li>'+esc(x.name)+'</li>').join(''):'<li>'+t('Ainda nada que os dados provem.|Todavía nada que los datos prueben.|Nothing the data can prove yet.|Пока данные ничего не доказывают.')+'</li>'
hab.again=again;hab.keep=keep
sheet('habilidades',habTitle(),'<div class="hab"><p>'+t('O que as suas partidas e os seus treinos mostram. Toque em um número para ver as posições dele.|Lo que muestran tus partidas y tus entrenamientos. Toca un número para ver sus posiciones.|What your games and practice show. Tap a number to see its positions.|Что показывают ваши партии и тренировки. Нажмите на число, чтобы увидеть его позиции.')+'</p>'+
'<div class="row habSpan" role="group" aria-label="'+t('Período|Período|Period|Период')+'">'+[7,30,90].map((n,i)=>'<button data-hab="dias" data-n="'+n+'" aria-pressed="'+(habDays===n)+'">'+t('Semana,Mês,3 meses|Semana,Mes,3 meses|Week,Month,3 months|Неделя,Месяц,3 месяца').split(',')[i]+'</button>').join('')+'</div>'+
'<p class="mut">'+near.length+' '+t('partidas analisadas|partidas analizadas|analyzed games|разобранных партий')+' · '+hab.s.filter(x=>x.day>=from).length+' '+t('respostas em treinos|respuestas en entrenamientos|practice answers|ответов в тренировках')+'. '+t('“Antes” é o período igual anterior.|“Antes” es el período igual anterior.|“Before” is the previous equal period.|«Раньше» — предыдущий такой же период.')+'</p>'+
(seen.length?'<div class="habTop"><section><h3>'+t('Pontos fortes|Puntos fuertes|Strengths|Сильные стороны')+'</h3><ul>'+list(strong)+'</ul></section><section><h3>'+t('Pontos fracos|Puntos débiles|Weaknesses|Слабые стороны')+'</h3><ul>'+list(weak)+'</ul></section><section><h3>'+t('Por onde começar|Por dónde empezar|Where to start|С чего начать')+'</h3>'+(first.length?first.map(x=>'<button data-go="'+habGo[x.k]+'">'+esc(x.name)+'</button>').join(''):'<p>'+t('Analise mais partidas ou treine mais um pouco para aparecer uma prioridade.|Analiza más partidas o entrena un poco más para ver una prioridad.|Analyze more games or practice a bit more to get a priority.|Разберите ещё партии или потренируйтесь, чтобы появился приоритет.')+'</p>')+'</section></div>'+habPlan(ranked):'<p class="notice">'+t('Sem dados neste período. Analise partidas ou faça um treino para começar.|Sin datos en este período. Analiza partidas o haz un entrenamiento para empezar.|No data for this period. Analyze games or do some practice to begin.|Нет данных за этот период. Разберите партии или потренируйтесь.')+'</p>')+
'<div class="habList">'+seen.map(x=>'<div class="habRow"><div><b>'+esc(x.name)+'</b>'+(habWord(x.v)?'<em class="'+x.v+'">'+habWord(x.v)+'</em>':'')+(x.how?'<small>'+x.how+'</small>':'')+'</div>'+habCell(x,'g')+habCell(x,'s')+'</div>').join('')+'</div>'+
(again.length?'<h3>'+t('Erros que se repetem|Errores que se repiten|Recurring mistakes|Повторяющиеся ошибки')+'</h3><div class="habList">'+again.map((x,i)=>'<div class="habRow two"><b>'+esc(habTheme(x.t))+'</b><div class="habNum"><button data-hab="tema" data-vez="'+i+'">'+x.games+' / '+near.length+'</button><small>'+t('partidas|partidas|games|партий')+'</small></div></div>').join('')+'</div>':'')+
(keep.length?'<h3>'+t('O que ficou na memória|Lo que quedó en la memoria|What you retained|Что запомнилось')+'</h3><div class="habRow two"><small>'+t('Exercícios que você tinha acertado e que voltaram em outro dia.|Ejercicios que habías acertado y que volvieron otro día.|Exercises you had solved that came back on another day.|Упражнения, решённые раньше и повторённые в другой день.')+'</small><div class="habNum"><button data-hab="fica">'+(kr.value===null?habSure(0):kr.value+'%')+'</button><small>'+kr.ok+' / '+kr.n+'</small></div></div>':'')+
(spent.size?'<h3>'+t('Tempo de treino|Tiempo de entrenamiento|Practice time|Время тренировок')+'</h3><p>'+[...spent].sort((a,b)=>b[1]-a[1]).map(([k,ms])=>esc(names[k]||t('Outros|Otros|Other|Другое'))+' <b>'+Math.max(1,Math.round(ms/6e4))+' min</b>').join(' · ')+'</p>':'')+
'<details class="how"><summary>'+t('Como cada número é calculado|Cómo se calcula cada número|How each number works|Как считается каждое число')+'</summary><p>'+t('Todo número é 100 × acertos ÷ oportunidades no período. A faixa ao lado mostra onde a taxa verdadeira provavelmente está (intervalo de Wilson, 95%). Com menos de |Cada número es 100 × aciertos ÷ oportunidades en el período. El rango al lado muestra dónde está probablemente la tasa real (intervalo de Wilson, 95%). Con menos de |Every number is 100 × successes ÷ chances in the period. The range beside it shows where the true rate probably is (Wilson interval, 95%). With fewer than |Каждое число — это 100 × удачи ÷ возможности за период. Диапазон рядом показывает, где, вероятно, находится истинная доля (интервал Уилсона, 95%). Если меньше ')+HB.min+t(' oportunidades ou 3 partidas, não há número.| oportunidades o 3 partidas, no hay número.| chances or 3 games, no number is shown.| возможностей или 3 партий, числа нет.')+'</p><p>'+t('Ponto forte: a faixa inteira fica em 70% ou mais. Ponto fraco: inteira em 60% ou menos. As partidas valem mais que os treinos quando há as duas medidas.|Punto fuerte: todo el rango está en 70% o más. Punto débil: todo en 60% o menos. Las partidas pesan más que los entrenamientos cuando hay ambas medidas.|Strength: the whole range is 70% or more. Weakness: all of it is 60% or less. Games outrank practice when both are measured.|Сильная сторона: весь диапазон от 70%. Слабая: весь до 60%. Если есть обе меры, партии важнее тренировок.')+'</p><p>'+t('As habilidades têm dificuldades diferentes: compare cada uma com ela mesma ao longo do tempo. Estes números não entram nas notas do Caderno.|Las habilidades tienen dificultades distintas: compara cada una consigo misma en el tiempo. Estos números no entran en las notas del Cuaderno.|Skills differ in difficulty: compare each one with itself over time. These numbers do not affect the Notebook scores.|Навыки различаются по сложности: сравнивайте каждый с самим собой. Эти числа не влияют на оценки в Тетради.')+'</p></details>'+
'<details class="how"><summary>'+t('O que ainda não é medido|Lo que todavía no se mide|What is not measured yet|Что пока не измеряется')+'</summary><ul>'+habNot().map(x=>'<li>'+x+'</li>').join('')+rows.filter(x=>!seen.includes(x)).map(x=>'<li>'+esc(x.name)+': '+t('sem dados neste período.|sin datos en este período.|no data in this period.|нет данных за этот период.')+'</li>').join('')+'</ul></details></div>')}
const habTheme=k=>({mateIgnorado:t('Mate que você permitiu|Mate que permitiste|Mate you allowed|Допущенный мат'),matePerdido:t('Mate que você não viu|Mate que no viste|Mate you missed|Незамеченный мат'),troca:t('Troca ruim|Cambio malo|Bad trade|Плохой размен'),reiExposto:t('Rei exposto|Rey expuesto|Exposed king|Открытый король'),desenvolvimento:t('Desenvolvimento|Desarrollo|Development|Развитие'),peoes:t('Lances de peão|Jugadas de peón|Pawn moves|Ходы пешками')})[k]||weakName(k)
// As posições de um número: erros primeiro, 30 por vez.
function habShow(title,list,n=30){
habSeen={title,list:[...list].sort((a,b)=>a.ok-b.ok||b.at-a.at),n}
let l=habSeen.list
sheet('habilidades',habTitle(),'<div class="hab"><button class="sublinha" data-hab="volta">← '+habTitle()+'</button><h3>'+esc(title)+'</h3><p>'+l.filter(x=>x.ok).length+' / '+l.length+'</p><div class="habPos">'+l.slice(0,n).map((x,i)=>{
let day=new Date(x.at).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit',year:'2-digit'}),what=x.row!=null?(x.fen.split(' ')[5]+(x.fen.split(' ')[1]==='w'?'. ':'… ')+esc(x.san)+' · '+esc(x.foe||'—')):esc(evoNames()[x.src]||''),board=x.fen?miniBoard(x.fen.split(' ')[0],x.fen.split(' ')[1]==='w'?t('Brancas jogam|Juegan blancas|White to move|Ход белых'):t('Pretas jogam|Juegan negras|Black to move|Ход чёрных')).split('<small>')[0]:''
let body=board+'<span><b>'+(x.ok?'✓ '+t('certo|bien|right|верно'):'✕ '+t('errado|mal|wrong|неверно'))+'</b><small>'+what+' · '+day+'</small></span>'
return x.row!=null?'<button data-history="'+x.row+'" data-ply="'+x.ply+'">'+body+'</button>':x.fen?'<button data-hab="abre" data-vez="'+i+'">'+body+'</button>':'<div>'+body+'<small>'+t('Este treino não guarda uma posição.|Este entrenamiento no guarda una posición.|This practice does not store a position.|Эта тренировка не сохраняет позицию.')+'</small></div>'}).join('')+'</div>'+(l.length>n?'<button data-hab="mais">'+t('Mostrar mais|Mostrar más|Show more|Показать ещё')+' ('+(l.length-n)+')</button>':'')+'</div>')
if(n===30)scrollTo(0,0)}
async function openSkills(){
sheet('habilidades',habTitle(),pupWait());await habLoad();if(away('habilidades'))return
habDraw()}
async function habLoad(){
historyRows.length||await historyList();await linesOnce()
let games=myGames(),all=await learnAll(),tries=habTries(all),at=Date.now()
// Em pedaços curtos, para a tela não travar com muitas partidas.
for(let g of games){cardsOf(g);for(let c of g.cards)tryTheme(c);if(Date.now()-at>25){await new Promise(ok=>setTimeout(ok));at=Date.now()}}
let g=habGames(games),fix=new Set(['pendurada','garfo','cravada','mateIgnorado','matePerdido','troca','desenvolvimento','reiExposto','peoes','espeto','descoberto','desvio','atracao'])
hab={g,all,s:tries,games:games.map(x=>{let themes={};for(let c of x.cards||[]){let k=tryTheme(c);if(fix.has(k)&&c.k>=7)(themes[k]??=[]).push({ok:false,at:x.when||x.at,row:x.row,ply:c.ply,san:c.san,fen:c.fen,foe:x.foe})}return {day:dayKey(x.when||x.at),themes}})}}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-hab]');if(!b||!hab)return
let a=b.dataset.hab
if(a==='dias'){habDays=+b.dataset.n;habDraw();return $('[data-hab=dias][aria-pressed=true]')?.focus({preventScroll:true})}
if(a==='volta')return habDraw()
if(a==='modulo'){openCourse();csLesson(b.dataset.id);return}
if(a==='livro'){showBooks();let n=0,w=setInterval(()=>{let q=$('[data-library=capablanca]');if(q||++n>50){clearInterval(w);q?.scrollIntoView({block:'center'});q?.focus({preventScroll:true})}},100);return}
if(a==='mais')return habShow(habSeen.title,habSeen.list,habSeen.n+30)
if(a==='ver'){let x=habRows().find(x=>x.k===b.dataset.k);return habShow(x.name+' · '+(b.dataset.lado==='g'?t('Partidas|Partidas|Games'):t('Treinos|Entrenamientos|Practice')),x[b.dataset.lado].list)}
if(a==='tema'){let x=hab.again[+b.dataset.vez];return habShow(habTheme(x.t),x.list)}
if(a==='fica')return habShow(t('O que ficou na memória|Lo que quedó en la memoria|What you retained|Что запомнилось'),hab.keep)
if(a==='abre'){let f=habSeen.list[+b.dataset.vez].fen;f=f.split(' ').length<6?f+' 0 1':f;if(positionProblem(f))return;closePage();openFree({fen:f,side:f.split(' ')[1]})}})
