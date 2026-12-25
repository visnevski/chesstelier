// ---------- Fraquezas: em que tipo de golpe você mais cai ou deixa passar. Só temas medidos em temas.js; o resto fica sem tema.
const WEAK={games:30,min:5,recent:10,shown:4,drill:10,note:160}
let whyNotes=null
const weakTitle=()=>t('Fraquezas|Debilidades|Weaknesses|Слабые места')
const weakName=k=>({pendurada:t('Peça pendurada|Pieza colgada|Hanging piece|Незащищённая фигура'),garfo:t('Garfo e ataque duplo|Horquilla y ataque doble|Fork and double attack|Вилка и двойной удар'),cravada:t('Cravada|Clavada|Pin|Связка'),atracao:t('Atração|Atracción|Attraction|Завлечение'),espeto:t('Espeto|Enfilada|Skewer|Линейный удар'),descoberto:t('Ataque descoberto|Ataque a la descubierta|Discovered attack|Вскрытое нападение'),mate:t('Xeque-mate|Jaque mate|Checkmate|Мат')})[k]
// side: 'fell' = seu lance permitiu o golpe; 'missed' = o golpe era seu e passou.
function weakOf(c){
if(c.weak)return c.weak
let none=c.weak={theme:'outro',side:''}
try{
let m=new Chess(c.fen).move(c.san),sign=c.color==='w'?1:-1,x=sign*c.lines[0].v,y=sign*c.after
if(y<=-C.mateThreshold&&x>-C.mateThreshold)return c.weak={theme:'mate',side:'fell'}
if(x>=C.mateThreshold&&y<C.mateThreshold)return c.weak={theme:'mate',side:'missed'}
let find=(side,fen,line,prev)=>{let s=motifs(fen,line||[],prev),k=PROVADOS.find(k=>k!=='mate'&&s.has(k));return k?{theme:k,side}:null}
let fell=()=>find('fell',m.after,c.reply,m),missed=()=>find('missed',c.fen,c.lines[0].seq)
return c.weak=(-y>x?fell()||missed():missed()||fell())||none}catch{return none}}
// Tema para o registro único: o provado quando existe; senão, só os motivos que não dependem de golpe.
function tryTheme(c){let w=weakOf(c),k=themeOfCause[whyOf(c)];return w.theme==='mate'?w.side==='fell'?'mateIgnorado':'matePerdido':w.theme!=='outro'?w.theme:['troca','reiExposto'].includes(k)?k:'outro'}
function weakRows(games){
let used=games.slice(-WEAK.games),rows=Object.fromEntries(PROVADOS.map(k=>[k,{k,list:[],fell:0,missed:0,now:0,old:0}])),all=0,cut=used.length-WEAK.recent
used.forEach((g,i)=>{cardsOf(g);for(let c of g.cards){if(c.k<7)continue;all++;let w=weakOf(c),r=rows[w.theme];if(!r)continue;r.list.push({c:yardCards.get(c.id)||c,g});r[w.side]++;r.last=i;if(i>=cut)r.now++;else r.old++}})
let list=Object.values(rows).filter(r=>r.list.length).sort((a,b)=>b.list.length-a.list.length)
for(let r of list)r.clear=used.length-1-r.last
// Tendência por partida: as 10 últimas contra as anteriores. Com pouco dado, não opina.
for(let r of list){let a=r.now/WEAK.recent,b=r.old/cut;r.trend=cut<WEAK.recent||r.list.length<4?null:a<b*.75?-1:a>b*1.25?1:0}
return {games:used.length,all,list}}
const trendWord=x=>x==null?t('poucos dados para tendência|pocos datos para la tendencia|not enough data for a trend|мало данных для тенденции'):x<0?t('↓ diminuindo|↓ disminuyendo|↓ going down|↓ реже'):x>0?t('↑ aumentando|↑ aumentando|↑ going up|↑ чаще'):t('→ estável|→ estable|→ steady|→ без изменений')
const saveNotes=()=>metaStore('readwrite',s=>s.put(whyNotes,'motivos')).catch(()=>{})
async function drawWeak(games){
let box=$('#weak');if(!box)return
// Em pedaços curtos, para a tela nunca travar.
let rest=()=>new Promise(ok=>setTimeout(ok)),at=Date.now(),recent=new Set(games.slice(-WEAK.games));await rest()
for(let g of games){cardsOf(g);if(recent.has(g))for(let c of g.cards)if(c.k>=7)weakOf(c);if(Date.now()-at>25){await rest();at=Date.now()}}
await rest();await loadYard();if(!whyNotes){let x=null;try{x=await metaStore('readonly',s=>s.get('motivos'))}catch{}whyNotes=x||{}}
box=$('#weak');if(!box)return
if(games.length<WEAK.min){let n=WEAK.min-games.length;return html('#weak','<p class="mut">'+t('Dados insuficientes. Analise mais |Datos insuficientes. Analiza |Not enough data. Analyze |Недостаточно данных. Проанализируйте ещё партий: ')+n+(n===1?t(' partida sua.| partida tuya más.| more game of yours.|.'):t(' partidas suas.| partidas tuyas más.| more games of yours.|.'))+'</p>')}
let rates=await tryRates();if(!$('#weak'))return
let {games:n,all,list}=weakRows(games),named=list.reduce((s,r)=>s+r.list.length,0)
html('#weak','<p class="mut">'+t('Últimas partidas: |Últimas partidas: |Recent games: |Последние партии: ')+n+' · '+t('erros graves: |errores graves: |serious mistakes: |серьёзные ошибки: ')+all+' · '+t('com tema reconhecido: |con tema reconocido: |with a recognized theme: |с распознанной темой: ')+named+'</p>'+
(list.length?list.map(r=>'<details class="weak" data-weak="'+r.k+'"><summary><b>'+weakName(r.k)+'</b><span class="weakN">'+r.list.length+'</span><small>'+[r.fell&&t('permitiu |permitiste |allowed |допустили ')+r.fell,r.missed&&t('deixou passar |dejaste pasar |missed |упустили ')+r.missed,trendWord(r.trend),r.clear>=5&&t('sem aparecer há |sin aparecer desde hace |not seen for |не встречается уже ')+r.clear+t(' partidas| partidas| games| партий'),rates[r.k]&&t('treino em 30 dias: |entrenamiento en 30 días: |practice in 30 days: |тренировка за 30 дней: ')+rates[r.k].join(' / ')].filter(Boolean).join(' · ')+'</small></summary>'+
'<button class="main" data-weakdrill="'+r.k+'">'+t('Treinar isto|Entrenar esto|Practice this|Тренировать')+' · '+Math.min(WEAK.drill,r.list.length)+'</button><div class="weakList">'+
r.list.slice(-WEAK.shown).reverse().map(({c,g})=>{let w=weakOf(c),day=new Date(g.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'}),m=new Chess(c.fen).move(c.san);return '<article><button class="weakPos" data-weakone="'+esc(c.id)+'" aria-label="'+t('Treinar esta posição|Entrenar esta posición|Practice this position|Тренировать эту позицию')+'">'+miniBoard(c.fen.split(' ')[0],weakName(r.k)).split('<small>')[0]+'</button><div><b>'+(w.side==='fell'?t('Permitiu|Permitiste|Allowed|Допустили'):t('Deixou passar|Dejaste pasar|Missed|Упустили'))+'</b><p>'+t('Você jogou |Jugaste |You played |Вы сыграли ')+Math.ceil(c.ply/2)+(c.color==='w'?'. ':'… ')+formatMove(m)+'</p><button class="link" data-history="'+g.row+'">'+esc(g.foe||'—')+' · '+day+'</button><input maxlength="'+WEAK.note+'" data-whynote="'+esc(c.id)+'" value="'+esc(whyNotes[c.id]?.txt||'')+'" placeholder="'+t('Por que errei?|¿Por qué fallé?|Why did I miss it?|Почему я ошибся?')+'" aria-label="'+t('Por que errei?|¿Por qué fallé?|Why did I miss it?|Почему я ошибся?')+'"></div></article>'}).join('')+'</div>'+histShow(r.k)+'</details>').join(''):'<p>'+t('Nenhum golpe conhecido nos seus erros recentes.|Ningún golpe conocido en tus errores recientes.|No known tactic in your recent mistakes.|В недавних ошибках нет известных тактических приёмов.')+'</p>')+
'<details class="how"><summary>'+t('Como o tema é reconhecido|Cómo se reconoce el tema|How themes are recognized|Как определяется тема')+'</summary><p>'+t('O Chesstelier compara o seu lance com a linha do motor. Só mostra temas que acertou em pelo menos 85% dos casos em problemas públicos do Lichess. Erro sem tema claro não entra na lista.|Chesstelier compara tu jugada con la línea del motor. Solo muestra temas que acertó en al menos el 85% de los casos en problemas públicos de Lichess. Un error sin tema claro no entra en la lista.|Chesstelier compares your move with the engine line. It only shows themes it got right at least 85% of the time on public Lichess puzzles. Mistakes with no clear theme are left out.|Chesstelier сравнивает ваш ход с линией движка. Показаны только темы, распознанные верно не менее чем в 85% случаев на открытых задачах Lichess. Ошибки без ясной темы в список не входят.')+'</p></details>')
let rowOf=k=>list.find(r=>r.k===k).list.map(x=>x.c),late=c=>yard.cards[c.id]?.last||''
box.onclick=e=>{let b=e.target.closest('[data-weakdrill],[data-weakone]');if(!b)return
if(b.dataset.weakone){let c=list.flatMap(r=>r.list).find(x=>x.c.id===b.dataset.weakone)?.c;return c&&startDrill('weak',[c])}
startDrill('weak',rowOf(b.dataset.weakdrill).sort((a,b)=>late(a)<late(b)?-1:late(a)>late(b)?1:b.when-a.when).slice(0,WEAK.drill))}
box.onchange=e=>{let id=e.target.dataset?.whynote;if(!id)return;let txt=e.target.value.trim().slice(0,WEAK.note);if(txt)whyNotes[id]={txt,at:Date.now()};else delete whyNotes[id];saveNotes()}}

// ---------- Um erro, tudo junto: o melhor lance, o que acontece depois, a habilidade e os dois treinos. Só lê a análise pronta.
const SKILL=()=>({atracao:t('desconfiar de uma peça oferecida: veja o lance seguinte antes de capturar|desconfiar de una pieza ofrecida: mira la jugada siguiente antes de capturar|being wary of an offered piece: check the next move before capturing|не спешить брать предложенную фигуру: сначала посмотрите следующий ход'),mate:t('ver xeques-mate, os seus e os do rival|ver los jaques mate, los tuyos y los del rival|spotting checkmates, yours and your opponent’s|замечать маты, свои и соперника'),pendurada:t('conferir se cada peça está defendida|comprobar si cada pieza está defendida|checking that every piece is protected|проверять, защищена ли каждая фигура'),garfo:t('perceber quando uma peça ataca duas|ver cuándo una pieza ataca a dos|noticing when one piece attacks two|замечать, когда одна фигура атакует две'),cravada:t('perceber peças presas na linha do rei ou da dama|ver piezas clavadas ante el rey o la dama|noticing pieces pinned to the king or queen|замечать связанные фигуры'),espeto:t('ver o que fica atrás da peça atacada, na mesma linha|ver qué queda detrás de la pieza atacada, en la misma línea|seeing what stands behind the attacked piece on the same line|видеть, что стоит за атакованной фигурой на той же линии'),descoberto:t('ver que peça se abre quando outra sai da frente|ver qué pieza se abre cuando otra se aparta|seeing which piece opens up when another moves away|видеть, какая фигура открывается, когда другая уходит')})
function learnFrom(g){
if(g.k<6||branch.length||!idx)return ''
let p=game[idx],[a]=pair(idx),best=a?.lines[0]?.seq,reply=p.lines?.[0]?.seq;if(!best?.length||best[0]===p.m.lan)return ''
let w=weakOf({fen:a.fen,san:p.m.san,color:p.m.color,lines:a.lines,after:p.lines[0]?.v??0,reply:reply||[],k:g.k}),skill=SKILL()[w.theme],pz={mate:'mate2',pendurada:'pendurada',garfo:'garfo',cravada:'cravada',espeto:'espeto',descoberto:'descoberto',atracao:'sacrificio'}[w.theme]
return '<dl class="learn"><dt>'+t('Melhor era|Mejor era|Better was|Лучше было')+'</dt><dd>'+lineText(a.fen,best,5)+'</dd>'+(reply?.length?'<dt>'+t('Depois do lance jogado|Después de la jugada hecha|After the move played|После сделанного хода')+'</dt><dd>'+lineText(p.fen,reply,5)+'</dd>':'')+(skill?'<dt>'+t('O que treinar|Qué entrenar|What to practice|Что тренировать')+'</dt><dd>'+capital(skill)+'</dd>':'')+'</dl><div class="row wrap"><button class="main" id="tryHere">'+t('Tentar de novo|Reintentar|Try again|Ещё раз')+'</button><button data-go="'+(pz?'problemas':'prevenir')+'"'+(pz?" data-then='[data-pztheme="+pz+"]'":'')+'>'+(pz?t('Treinar este tema|Entrenar este tema|Practice this theme|Тренировать эту тему'):t('Treinar lances seguros|Entrenar jugadas seguras|Practice safe moves|Тренировать безопасные ходы'))+'</button></div>'}
document.addEventListener('click',e=>{if(e.target.closest('button')?.id!=='tryHere'||!idx)return
stop();$('#details').close();idx--;tab=0;branch=[];attempt=lastAttempt=null;extra=null;training=true;wrong=shown=solved=false;flip=moves[idx].color==='b';render();talk()})
