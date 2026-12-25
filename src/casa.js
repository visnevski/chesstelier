// ---------- Estrutura do site: menu lateral, barra inferior, páginas e configurações
// spot é a página aberta; vazio é o início ou uma partida. Cada página usa um <dialog> não modal, no fluxo da tela.
let spot='',wanted=''
Object.assign(paths,{tune:'M3 7h4M12 7h9M3 17h9M17 17h4M9.500 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M14.500 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',calc:'M5 3h14v18H5zM8.500 7.500h7M8.500 12.500h.01M12 12.500h.01M15.500 12.500h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01',crown:'M4 8l4 4 4-7 4 7 4-4-2 11H6z',mind:'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5',shield:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',flag:'M5 21V4M5 4h13l-3 4 3 4H5',home:'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',gear:'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M10 2.500h4l.6 2.700 2 1.100 2.600-.8 2 3.500-2 1.800v2.400l2 1.800-2 3.500-2.600-.8-2 1.100-.6 2.700h-4l-.6-2.700-2-1.100-2.600.8-2-3.500 2-1.800v-2.400l-2-1.800 2-3.500 2.600.8 2-1.100z',news:'M4 10v4h4l8 5V5l-8 5zM19 9q2 3 0 6M8 14l1 6h3l-1-4',paw:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.500a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9M12 11.900v.200',games:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',board:'M4 4h16v16H4zM4 12h16M12 4v16',build:'M5 21h14M7 21l1-7h8l1 7M9 14V9h6v5M12 9V3M9 5h6',grow:'M9 3H3v6M15 21h6v-6M3 3l7 7M21 21l-7-7',more:'M4 7h16M4 12h16M4 17h16',fold:'M13 6l-6 6 6 6M19 6l-6 6 6 6',flip:'M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4'})
const settingsTitle=()=>t('Ajustes|Ajustes|Settings'),newsTitle=()=>t('Novidades|Novedades|What’s new|Что нового')
const flipTitle=()=>t('Virar tabuleiro|Girar tablero|Flip board')
const trainTitle=()=>t('Treinar|Entrenar|Practice')
const PLACES=()=>({
inicio:['home',t('Início|Inicio|Home'),t('Seu plano do dia, com o que treinar agora|Tu plan del día, con lo que toca entrenar|Your plan for today, with what to practice now'),'navHome'],
partidas:['games',gamesTitle(),t('Buscar, analisar e rever partidas|Buscar, analizar y repasar partidas|Find, analyze and revisit games'),'navGames'],
caderno:['user',bookName(),t('Suas notas, evolução e erros por fase|Tus notas, evolución y errores por fase|Your scores, progress and mistakes by phase'),'report'],
treinar:['paw',trainTitle(),t('Tudo para treinar, em uma página|Todo para entrenar, en una página|All practice, on one page|Все тренировки на одной странице'),'navTrain'],
mates:['paw',t('Mate em um e finais de peões|Mate en una y finales de peones|Mate in one and pawn endings|Мат в один ход и пешечные окончания'),t('Seis mates curtos e cinco lições com reis e peões|Seis mates cortos y cinco lecciones con reyes y peones|Six short mates and five king and pawn lessons|Шесть коротких матов и пять уроков с королями и пешками'),'mateLabLink'],
casas:['board',squareTitle(),t('Coordenadas, cores e diagonais|Coordenadas, colores y diagonales|Coordinates, colors and diagonals|Координаты, цвета и диагонали'),'squareGames'],
iniciante:['flag',begTitle(),t('Lições curtas do zero e teste de nível|Lecciones cortas desde cero y prueba de nivel|Short lessons from scratch and a level test|Короткие уроки с нуля и тест уровня'),'beginner'],
prevenir:['shield',prTitle(),t('Decida se um lance perde algo antes de jogar|Decide si una jugada pierde algo antes de jugarla|Decide whether a move loses something before playing it|Решите, теряет ли ход что-то, до того как сыграть'),'prevent'],
pensar:['mind',thTitle(),t('Partida real, quem está melhor? e a sua análise sem motor|Partida real, ¿quién está mejor? y tu análisis sin motor|Real game, who is better? and your own analysis without an engine|Как в партии, у кого лучше и свой разбор без движка'),'think'],
rival:['flag',rvTitle(),t('As aberturas dele e o que treinar, pelo nick público|Sus aperturas y qué entrenar, por su nombre público|Their openings and what to practice, from a public username|Его дебюты и что тренировать, по открытому нику'),'rivalGo'],
trilhas:['list',tlTitle(),t('Cinco níveis, com o próximo passo para você|Cinco niveles, con tu próximo paso|Five levels, with your next step|Пять уровней и ваш следующий шаг')],
modos:['clock',mdTitle(),t('Corrida, sem errar, tempo por problema e às cegas|Carrera, sin fallar, tiempo por problema y a ciegas|Race, no misses, time per puzzle and blindfold|Гонка, без ошибок, время на задачу и вслепую'),'modosGo'],
noticias:['flag',nwTitle(),t('Torneios ao vivo, resultados e partidas para analisar|Torneos en vivo, resultados y partidas para analizar|Live tournaments, results and games to analyze|Турниры, результаты и партии для разбора')],
diagnostico:['bulb',dgTitle(),t('Suas últimas 15 partidas, o que pesa mais e por onde começar|Tus últimas 15 partidas, qué pesa más y por dónde empezar|Your last 15 games, what weighs most and where to start|Последние 15 партий: что важнее и с чего начать')],
habilidades:['chart',habTitle(),t('Pontos fortes, fracos e prioridades, com as posições de cada número|Puntos fuertes, débiles y prioridades, con las posiciones de cada número|Strengths, weaknesses and priorities, with the positions behind each number|Сильные и слабые стороны и приоритеты с позициями для каждого числа')],
curso:['book',csTitle(),t('Planos, peões e seis aberturas, lance a lance|Planes, peones y seis aperturas, jugada a jugada|Plans, pawns and six openings, move by move|Планы, пешки и шесть дебютов, ход за ходом'),'curso'],
estudo:['chart',stTitle(),t('O que treinar hoje, nesta semana e no mês, no tempo que você tem|Qué entrenar hoy, esta semana y este mes, en el tiempo que tienes|What to practice today, this week and this month, in the time you have|Что тренировать сегодня, на неделе и в месяце за ваше время')],
semana:['chart',wkTitle(),t('Resumo, meta, desafio e conquistas|Resumen, meta, desafío y logros|Summary, goal, challenge and achievements|Итог, цель, вызов и достижения')],
cegas:['mind',blTitle(),t('Partida e aberturas sem ver as peças, por texto ou voz|Partida y aperturas sin ver las piezas, por texto o voz|A game and openings without seeing the pieces, by text or voice|Партия и дебюты без фигур на доске, текстом или голосом')],
defesa:['shield',defTitle(),t('Converta, sobreviva e resista nas suas próprias posições|Convierte, sobrevive y resiste en tus propias posiciones|Convert, survive and resist in your own positions|Реализация, спасение и защита в ваших позициях'),'defesaGo'],
armadilhas:['flag',trapTitle(),t('Treze armadilhas, para aplicar e para evitar|Trece trampas, para aplicar y para evitar|Thirteen traps, to set and to avoid|Тринадцать ловушек: поставить и избежать'),'armadilhasGo'],
historicas:['book',histTitle(),t('41 partidas famosas para assistir ou adivinhar|41 partidas famosas para ver o adivinar|41 famous games to watch or guess|41 знаменитая партия: смотреть или угадывать'),'historicasGo'],
visao:['bulb',visTitle(),t('Capturas, xeques, ameaças, peças sem defesa e memória|Capturas, jaques, amenazas, piezas sin defensa y memoria|Captures, checks, threats, undefended pieces and memory|Взятия, шахи, угрозы, фигуры без защиты и память'),'visaoGo'],
clube:['board',clubName(),t('Vinte níveis, do 100 ao 4000, com modo treino|Veinte niveles, del 100 al 4000, con modo entrenamiento|Twenty levels, from 100 to 4000, with a training mode|Двадцать уровней, от 100 до 4000, с режимом тренировки'),'clubeGo'],
desafios:['flag',dsTitle(),t('Onze níveis: o motor com menos peças ou com regras|Once niveles: el motor con menos piezas o con reglas|Eleven levels: the engine with fewer pieces or with rules|Одиннадцать уровней: движок с меньшим числом фигур или с ограничениями'),'desafiosGo'],
fischer:['crown',fiTitle(),t('Lances de partidas reais, aberturas dele e um bot de |Jugadas de partidas reales, sus aperturas y un bot de |Moves from real games, his openings and a bot rated |Ходы из реальных партий, его дебюты и бот силой ')+FI_ELO,'fischerGo'],
finais:['crown',endTitle(),t('Do mate de dama a Lucena, jogados até o fim|Del mate de dama a Lucena, jugados hasta el fin|From the queen mate to Lucena, played to the finish|От мата ферзём до Лусены, до самого конца'),'endings'],
problemas:['bulb',pzTitle(),t('Problema do dia, temas e subir de nível, com vidas|Problema del día, temas y subir de nivel, con vidas|Puzzle of the day, themes and leveling up, with hearts|Задача дня, темы и рост уровня, с жизнями'),'puzzles'],
quintal:['paw',yardName(),t('Posições dos seus próprios erros, com revisão em dias|Posiciones de tus propios errores, con repaso en días|Positions from your own mistakes, reviewed over days'),'yard'],
aberturas:['book',openingsTitle(),t('O que você mais joga, linhas para praticar e o seu próprio repertório, com PGN|Lo que más juegas, líneas para practicar y tu propio repertorio, con PGN|What you play most, lines to practice and your own repertoire, with PGN|Что вы играете чаще, варианты для тренировки и свой репертуар с PGN'),'openings'],
livros:['shelf',booksTitle(),t('Livros em PDF, estudos e cursos, com tabuleiro ao lado e exercícios|Libros en PDF, estudios y cursos, con tablero al lado y ejercicios|PDF books, studies and courses, with a board beside the text and exercises'),'books'],
livre:['board',freeTitle(),t('Jogue pelos dois lados com o motor, ou cole FEN e PGN|Juega con ambos bandos con el motor, o pega FEN y PGN|Play both sides with the engine, or paste FEN and PGN'),'freeBoard'],
elo:['calc',eloTitle(),t('Variação por partida e desempenho em torneios|Variación por partida y rendimiento en torneos|Rating change and tournament performance|Изменение рейтинга и результат турнира'),'eloTool'],
editor:['build',editTitle(),t('Coloque as peças e analise a posição|Coloca las piezas y analiza la posición|Place the pieces and analyze the position'),'editBoard'],
novidades:['news',newsTitle(),t('O que mudou em cada versão|Qué cambió en cada versión|What changed in each version'),'newsOpen'],
config:['gear',settingsTitle(),t('Contas, backup, apagar dados, instalar, motor, sons, idioma e aparência|Cuentas, copia de seguridad, borrar datos, instalar, motor, sonidos, idioma y apariencia|Accounts, backup, delete data, install, engine, sounds, language and appearance'),'homeSettings']})
const AREAS=['inicio','partidas','treinar','livros','caderno']
function drawMenu(){
let name=k=>k==='caderno'?t('Caderno|Cuaderno|Notebook'):k==='livros'?t('Livros|Libros|Books'):PLACES()[k][1]
html('#menu',AREAS.map(k=>'<button data-go="'+k+'" id="'+PLACES()[k][3]+'">'+name(k)+'</button>').join(''))
$('#menu').setAttribute('aria-label',t('Menu principal|Menú principal|Main menu'));$('#dock').setAttribute('aria-label',t('Menu principal|Menú principal|Main menu'))
html('#dock',AREAS.map(k=>'<button data-go="'+k+'">'+ico(PLACES()[k][0])+'<span>'+name(k)+'</span></button>').join(''))
html('#settingsOpen',ico('tune')+'<i class="newDot"></i>');$('#settingsOpen').title=settingsTitle();$('#settingsOpen').setAttribute('aria-label',settingsTitle())
markMenu();newsDot();if(home)drawHomeTabs()}
function markMenu(){
document.body.classList.toggle('onPage',!!spot)
let now=areaOf(spot||(home?homeTab==='plano'?'inicio':'partidas':lesson||drill||match?.solta||match?.bot==='fischer'?'treinar':'partidas'))
for(let b of document.querySelectorAll('#menu [data-go],#dock [data-go]'))b.toggleAttribute('aria-current',b.dataset.go===now)
mxMenu()
$('#settingsOpen').toggleAttribute('aria-current',now==='config')}
function setMotion(on){keep('paw.still',on?'0':'1');document.body.classList.toggle('still',!on);cg.set({animation:{enabled:!calm()}})}
document.body.classList.toggle('still',kept('paw.still')==='1')
$('#settings').addEventListener('change',e=>{if(e.target.id==='motion')setMotion(e.target.checked)})

// Abre um <dialog> como página. Uma janela comum aberta por cima volta para a página ao fechar.
function openPage(el,name){
let fresh=spot!==name
for(let d of document.querySelectorAll('dialog.asPage[open]'))if(d!==el){d.classList.remove('asPage');d.close()}
if(el.open&&!el.classList.contains('asPage'))el.close()
el.classList.add('asPage');el.dataset.lugar=name;el.setAttribute('role','region');spot=name;closeGuide();markPlace();markMenu()
if(!el.open)el.show()
if(fresh){let top=el.querySelector('h2');top.tabIndex=-1;top.focus({preventScroll:true});window.scrollTo(0,0)}}
function showDetail(){
let el=$('#details')
if(el.classList.contains('asPage')){el.classList.remove('asPage');el.removeAttribute('role');if(el.open)el.close()}
if(!el.open)el.showModal()
el.scrollTop=0}
function sheet(name,title,body){
if(!home)return detail(title,body)
let up=areaOf(name),back=up!==name&&!/pzPlay/.test(body)?'<button class="sublinha crumb" data-go="'+up+'">← '+PLACES()[up][1]+'</button>':''
$('#details').classList.toggle('estudo',!['livros','caderno','treinar'].includes(name));html('#details',back+'<div class="row pageHead"><h2 class="sp">'+title+'</h2>'+(name==='caderno'?'<button class="sublinha" data-go="elo">'+eloTitle()+'</button>':'')+'</div>'+((SR[name]||name==='quintal')&&!/pzPlay|drillEnd/.test(body)?srAsk(name):'')+body);openPage($('#details'),name)}
// A pessoa saiu, ou abriu outra janela por cima, enquanto a página carregava.
const away=name=>spot!==name||!$('#details').classList.contains('asPage')
function closePage(){
spot=''
for(let d of document.querySelectorAll('dialog.asPage')){d.classList.remove('asPage');d.removeAttribute('role');if(d.open)d.close()}
markMenu()}
for(let id of ['#details','#settings'])$(id).addEventListener('close',()=>{
if($(id).open||!spot)return
if(!home)return closePage()
if(!document.querySelector('dialog[open]'))arrive(spot)})

function arrive(k){
requestAnimationFrame(()=>{if(spot===k||k==='inicio'||k==='partidas')mxEnter($('#details').open?$('#details'):document.body)})
wanted=''
// Uma janela aberta por cima fecha ao mudar de lugar.
let over=$('#details');if(over.open&&!over.classList.contains('asPage')){let s=spot;spot='';over.close();spot=s}
if(k==='inicio'){
if(homeTab!=='plano'){closePage();setHomeTab('plano');return window.scrollTo(0,0)}
if(!spot)return window.scrollTo({top:0,behavior:calm()?'auto':'smooth'})
closePage();drawWeek().catch(()=>{});window.scrollTo(0,0)}
if(k==='partidas'){closePage();setHomeTab('partidas');window.scrollTo(0,0)}
if(k==='caderno')showReport()
if(k==='treinar')sheet('treinar',trainTitle(),trainIndex())
if(k==='mates')mateLab()
if(k==='casas')squareGamesPage()
if(k==='iniciante')openBeginner()
if(k==='problemas')openPuzzles()
if(k==='prevenir')openPrevent()
if(k==='pensar')openThink()
if(k==='finais')openEnds()
if(k==='fischer')openFischer()
if(k==='clube')chooseClub(true)
if(k==='desafios')openChallenges()
if(k==='visao')openVision()
if(k==='historicas')openHist()
if(k==='defesa')openDefense()
if(k==='cegas')openBlind()
if(k==='semana')openWeek()
if(k==='habilidades')openSkills()
if(k==='curso')openCourse()
if(k==='estudo')openStudy()
if(k==='diagnostico')openCheckup()
if(k==='noticias')openNews()
if(k==='trilhas')openPaths()
if(k==='modos')openModes()
if(k==='rival')openRival()
if(k==='armadilhas')openTraps()
if(k==='quintal')openYard()
if(k==='aberturas')showOpenings()
if(k==='livros')showBooks()
if(k==='elo')showElo()
if(k==='novidades')showNews()
if(k==='config')settings()
if(k==='livre'){closePage();resumeFree()}
if(k==='editor'){closePage();openEditor(START)}
followStep(k)}
// Trocar de lugar com algo em andamento pergunta antes, como a logo.
function visit(k){
if(k==='config'&&!home)return settings()
if(home)return arrive(k)
if(busyWith())return goHome(k)
leaveForHome();arrive(k)}
const placeList=list=>'<div class="places">'+list.map(k=>{let [icon,name,what]=PLACES()[k];return '<button data-go="'+k+'">'+ico(icon)+'<span><b>'+name+'</b><small>'+what+'</small></span>'+(k==='novidades'?'<i class="newDot"></i>':'')+'</button>'}).join('')+'</div>'
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.dataset.go){
if($('#over').open)$('#over').close()
if(b.closest('.places')&&!$('#details').classList.contains('asPage'))$('#details').close()
goRun++;goAfter=b.dataset.then?[b.dataset.go,b.dataset.then]:null;return visit(b.dataset.go)}
if(b.id==='settingsOpen')visit('config')
if(b.id==='help2')help()})

// Novidades: um ponto avisa; nada abre sozinho. Quem chega pela primeira vez não recebe aviso.
const newsKey='paw.news'
function newsDot(){document.body.classList.toggle('hasNews',kept(newsKey)!==NEWS[0][0])}
if(!kept(newsKey)&&!kept('paw.guide.home')&&!kept('paw.days'))keep(newsKey,NEWS[0][0])
// "Experimentar" leva à novidade mais útil da versão. Só para lugares que existem.
const NEWS_GO={'8.24-beta':'curso','8.23-beta':'historicas','8.22-beta':'aberturas','8.21-beta':'livros','8.20-beta':'curso','8.19-beta':'curso','8.18-beta':'livros','8.17-beta':'curso','8.16-beta':'livros','8.15-beta':'curso','8.14-beta':'curso','8.13-beta':'curso','8.12-beta':'curso','8.11-beta':'curso','8.10-beta':'curso','8.09-beta':'curso','8.08-beta':'prevenir','8.07-beta':'trilhas','8.06-beta':'modos','8.05-beta':'livros','8.04-beta':'editor','8.03-beta':'curso','8.02-beta':'curso','8.01-beta':'finais','8.00-beta':'aberturas','7.100.0-beta':'estudo','7.86.0-beta':'problemas','7.85.0-beta':'caderno','7.84.0-beta':'rival','7.83.0-beta':'problemas','7.79.0-beta':'livros','7.77.0-beta':'diagnostico','7.76.0-beta':'iniciante','7.74.0-beta':'desafios','7.72.0-beta':'clube'}
const newsTry=v=>NEWS_GO[v]?'<button class="sublinha" data-go="'+NEWS_GO[v]+'">'+t('Experimentar: |Probar: |Try it: |Попробовать: ')+PLACES()[NEWS_GO[v]][1]+'</button>':''
function showNews(){
let at=NEWS.findIndex(x=>x[0]===kept(newsKey))
let row=([v,date,...items],i)=>'<section class="news"><h3>'+v.replace('-',' ')+' <small>'+new Date(date+'T12:00:00').toLocaleDateString(locale(),{day:'numeric',month:'long'})+'</small>'+(at<0||i<at?' <b class="newTag">'+t('novo|nuevo|new')+'</b>':'')+'</h3><ul class="plain">'+items.map(x=>'<li>'+t(x)+'</li>').join('')+'</ul>'+newsTry(v)+'</section>'
sheet('novidades',newsTitle(),NEWS.map(row).join('')+'<div id="newsOld"><button id="newsMore">'+t('Ver versões anteriores|Ver versiones anteriores|Show earlier versions|Показать прошлые версии')+' ('+NEWS_OLD+')</button></div>')
$('#newsMore').onclick=()=>packInto('novidades','#newsOld',x=>html('#newsOld',x.itens.map(r=>row(r,1e4)).join('')))
keep(newsKey,NEWS[0][0]);newsDot()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&spot&&!guide&&!document.querySelector('dialog[open]:not(.asPage)')){e.preventDefault();arrive('inicio')}},true)

function eloTitle(){return t('Calculadora de Elo|Calculadora de Elo|Elo calculator|Калькулятор Эло')}
function showElo(){
let field=(name,id,value,step=1)=>'<label>'+t(name)+'<input id="'+id+'" type="number" required min="'+(step===1?1:0)+'" max="9999" step="'+step+'" value="'+value+'"></label>'
sheet('elo',eloTitle(),'<div class="eloCalc"><section><h3>'+t('Uma partida|Una partida|One game|Одна партия')+'</h3>'+
field('Seu Elo|Tu Elo|Your Elo|Ваш Эло','eloSelf',1500)+field('Elo do adversário|Elo del rival|Opponent Elo|Эло соперника','eloOther',1500)+field('K','eloK',20)+
'<output id="eloChange"></output></section><section><h3>'+t('Desempenho no torneio|Rendimiento en el torneo|Tournament performance|Турнирный перформанс')+'</h3><label>'+t('Elo de cada adversário em ordem, um por partida|Elo de cada rival en orden, uno por partida|Opponent ratings in order, one per game|Рейтинги соперников по порядку, по одному на партию')+'<textarea id="eloList" rows="3" placeholder="1400 1500 1600"></textarea></label>'+
field('Pontos obtidos|Puntos obtenidos|Points scored|Набранные очки','eloScore',1.5,0.5)+'<output id="eloPerformance"></output></section></div><p>'+t('Estimativas locais pelo modelo Elo. Os dados digitados não são salvos.|Estimaciones locales según el modelo Elo. Los datos no se guardan.|Local Elo estimates. Entries are never saved.|Локальная оценка по модели Эло. Введённые данные не сохраняются.')+'</p>')
let expected=(a,b)=>1/(1+10**((b-a)/400)),fmt=(n,d=1)=>n.toLocaleString(locale(),{maximumFractionDigits:d,useGrouping:false}),bad=t('Confira os valores.|Revisa los valores.|Check the values.|Проверьте значения.')
function update(){
let fields=['#eloSelf','#eloOther','#eloK'].map(id=>$(id)),[a,b,k]=fields.map(f=>f.valueAsNumber),x=expected(a,b)
$('#eloChange').textContent=fields.every(f=>f.validity.valid)?t('Pontuação esperada|Puntuación esperada|Expected score|Ожидаемый результат')+' '+fmt(x*100)+'%\n'+[1,.5,0].map((s,i)=>{
let delta=k*(s-x)
return [t('Vitória|Victoria|Win|Победа'),t('Empate|Tablas|Draw|Ничья'),t('Derrota|Derrota|Loss|Поражение')][i]+'   '+(delta>0?'+':'')+fmt(delta)+' → '+fmt(a+delta)
}).join('\n'):bad
let raw=$('#eloList').value.trim(),scores=raw.split(/[\s,;]+/),points=$('#eloScore'),total=points.valueAsNumber,out=$('#eloPerformance')
if(!raw){out.textContent='—';return}
if(!scores.every(v=>/^\d{1,4}$/.test(v)&&+v>0)||!points.validity.valid||total>scores.length){out.textContent=bad;return}
let ratings=scores.map(Number)
out.textContent=fmt(total)+' / '+ratings.length+' · '
if(!total||total===ratings.length){out.textContent+=t('Sem estimativa finita|Sin estimación finita|No finite estimate|Нет конечной оценки');return}
let lo=-10000,hi=20000
for(let i=0;i<30;i++){
let mid=(lo+hi)/2
if(ratings.reduce((sum,r)=>sum+expected(mid,r),0)<total)lo=mid
else hi=mid
}
out.textContent+='Elo ≈ '+fmt((lo+hi)/2,0)
}
$('.eloCalc').oninput=update
update()}

function squareTitle(){return t('Treino de casas|Entrena casillas|Square drills|Тренировка полей')}
function squareGamesPage(){
let names=[t('Coordenadas|Coordenadas|Coordinates|Координаты'),t('Cor da casa|Color de casilla|Square color|Цвет поля'),t('Diagonal|Diagonal|Diagonal|Диагональ'),t('Cavalo|Caballo|Knight|Конь')]
let dark=t('Escura|Oscura|Dark|Тёмное'),light=t('Clara|Clara|Light|Светлое'),yes=t('Sim|Sí|Yes|Да'),no=t('Não|No|No|Нет')
sheet('casas',squareTitle(),'<section id="sqLab"><button id="memoryStart">'+memoryTitle()+'</button><div class="row">'+names.map((v,i)=>'<button data-mode="'+i+'">'+v+'</button>').join('')+'</div><label class="sqTime">'+t('Tempo por casa|Tiempo por casilla|Time per square|Время на поле')+' <select id="sqTime">'+TIMES.map(([k,s])=>'<option value="'+k+'"'+(kept('paw.squares.time')===k?' selected':'')+'>'+timeName(k)+(s?' · '+s+' s':'')+'</option>').join('')+'</select></label><p id="sqTip"></p><p id="sqBest"></p><div class="sqHead"><div id="sqTask" aria-live="polite"></div><b id="sqClock" class="clockRed" role="timer"></b></div><div id="sqPlay"></div><p id="sqResult" role="status"></p><button id="sqStart"></button></section>')
$('#memoryStart').onclick=memoryLab
let mode,goal,correct,count,start,previous,active=false
let limit=()=>TIMES.find(x=>x[0]===$('#sqTime')?.value)?.[1]||0,tick=0,lab=$('#sqLab')
$('#sqTime').onchange=e=>{keep('paw.squares.time',e.target.value);select(mode)}
let key=()=>'paw.squares.v1.'+mode+(limit()?'.'+$('#sqTime').value:''),random=()=>Math.floor(Math.random()*64),name=i=>'abcdefgh'[i%8]+(1+(i>>3))
let tips=[t('Clique na casa indicada.|Pulsa la casilla indicada.|Tap the named square.|Нажмите указанное поле.'),t('Qual é a cor da casa?|¿De qué color es la casilla?|What color is this square?|Какого цвета поле?'),t('Estão na mesma diagonal?|¿Están en la misma diagonal?|On the same diagonal?|На одной диагонали?'),t('Leve o cavalo ao alvo pelo caminho mais curto.|Lleva el caballo a la meta por el camino más corto.|Reach the target in the fewest knight moves.|Доведите коня до цели за минимум ходов.')]
function record(){
let best=Number(kept(key()))
$('#sqBest').textContent=t('Recorde sem erros|Récord sin errores|Fastest perfect round|Рекорд без ошибок')+' · '+(best>0?decN((best/1000),2)+' s':'—')}
function select(i){
active=false;clearInterval(tick);$('#sqClock').textContent='';mode=i
for(let b of document.querySelectorAll('#sqLab [data-mode]'))b.setAttribute('aria-pressed',String(+b.dataset.mode===i))
$('#sqTip').textContent=tips[i]+' · 10 ×'
$('#sqStart').textContent=t('Começar|Empezar|Start|Начать')
for(let id of ['#sqTask','#sqPlay','#sqResult'])html(id,'')
record()}
let horse,steps,clean,asked,item
function jump(a,b){return Math.abs(a%8-b%8)*Math.abs((a>>3)-(b>>3))===2}
function distances(target){
let queue=[target],dist=Array(64).fill(-1)
dist[target]=0
for(let i of queue)for(let j=0;j<64;j++)if(dist[j]<0&&jump(i,j)){dist[j]=dist[i]+1;queue.push(j)}
return dist}
function markHorse(){
for(let b of document.querySelectorAll('#sqPlay [data-answer]')){
let i=+b.dataset.answer
b.classList.toggle('horse',i===horse);b.classList.toggle('target',i===goal)}
$('#sqTask').textContent=(count+1)+'/10 · '+name(horse)+' → '+name(goal)+' · '+steps[horse]}
// Tempo por casa: ao acabar conta como erro, mostra a resposta e segue.
function clock(){
clearInterval(tick);let s=limit();if(!s){$('#sqClock').textContent='';return}
tick=setInterval(()=>{if(!active||!lab.isConnected)return clearInterval(tick)
let left=s-(window.performance.now()-asked)/1000;$('#sqClock').textContent=clockText(left,s);if(left<=0){clearInterval(tick);settle(false,true)}},50)}
function next(){
asked=window.performance.now();clock()
let a=random(),b=random()
while(a===previous)a=random()
previous=a
if(mode===3){
horse=a;clean=true
let dist=distances(a)
while(dist[b]<2||dist[b]>4)b=random()
goal=b;steps=distances(b);item=name(a)+'-'+name(b);markHorse();return}
let prompt=name(a)
goal=mode===0?a:(a%8+(a>>3))%2
if(mode===2){
let same=Math.random()<.5
while(a===b||(Math.abs(a%8-b%8)===Math.abs((a>>3)-(b>>3)))!==same)b=random()
goal=Number(same);prompt+=' · '+name(b)}
item=mode===2?name(a)+'-'+name(b):name(a)
$('#sqTask').textContent=(count+1)+'/10 · '+prompt}
function begin(){
count=correct=0;active=true
html('#sqResult','')
$('#sqStart').textContent=t('Recomeçar|Reiniciar|Restart|Заново')
html('#sqPlay',mode===1||mode===2? [mode===1?dark:no,mode===1?light:yes].map((v,i)=>'<button data-answer="'+i+'">'+v+'</button>').join(''):'<div class="sqGrid">'+Array.from({length:64},(_,j)=>{
let i=j^56
return '<button aria-label="'+name(i)+'" data-answer="'+i+'">'+(j%8===0?8-(j>>3):'')+(j>=56?'abcdefgh'[j%8]:'')+'</button>'}).join('')+'</div>')
next();start=window.performance.now()}
$('#sqLab').onclick=e=>{
let b=e.target.closest('button')
if(!b)return
if(b.dataset.mode!=null)return select(+b.dataset.mode)
if(b.id==='sqStart')return begin()
if(!active||b.dataset.answer==null)return
let choice=+b.dataset.answer,hit=choice===goal
if(mode===3){
if(!jump(horse,choice)){
clean=false;$('#sqResult').textContent='✗ '+name(horse)+' → '+name(choice);return}
if(steps[choice]>=steps[horse])clean=false
horse=choice
if(!hit){markHorse();$('#sqResult').textContent=clean?'✓':'↺';return}
hit=clean}
settle(hit)}
function settle(hit,late=false){
logTry('casas',(late?'tempo:':'')+['coordenada','cor','diagonal','cavalo'][mode]+':'+item,hit,window.performance.now()-asked)
if(hit)correct++
let answer=mode===0||mode===3?name(goal):mode===1?(goal?light:dark):(goal?yes:no)
$('#sqResult').textContent=(late?t('Tempo esgotado. |Se acabó el tiempo. |Time is up. |Время вышло. '):'')+(hit?'✓ ':'✗ ')+$('#sqTask').textContent.split(' · ').slice(1).join(' · ')+(mode===1||mode===2?' → '+answer:'')
if(++count<10)return next()
active=false;clearInterval(tick);$('#sqClock').textContent=''
let ms=Math.round(window.performance.now()-start)
if(correct===10&&(!Number(kept(key()))||ms<Number(kept(key()))))keep(key(),String(ms))
html('#sqPlay','');record()
$('#sqTask').textContent='✓ '+correct+'/10 · '+decN((ms/1000),2)+' s'}
select(0)}

function mateLabTitle(){return t('Mate em um|Mate en una|Mate in one|Мат в один ход')}
function mateLab(){
let lessons=[
['6k1/5ppp/8/8/8/8/8/4R1K1','Corredor|Pasillo|Back rank|Последняя горизонталь','Os três peões bloqueiam o rei. Ataque a última fileira.|Los tres peones bloquean al rey. Ataca la última fila.|Three pawns trap the king. Attack the back rank.|Три пешки заперли короля. Атакуйте последнюю горизонталь.'],
['7k/8/5K2/8/8/8/6Q1/8','Dama e rei|Dama y rey|Queen and king|Ферзь и король','Encoste a dama no rei adversário com apoio do seu rei.|Acerca la dama al rey rival con apoyo de tu rey.|Put the queen next to the enemy king, protected by yours.|Поставьте ферзя рядом с чужим королём под защитой своего.'],
['7k/5K2/8/8/8/8/8/6R1','Torre e rei|Torre y rey|Rook and king|Ладья и король','Seu rei cobre g7 e g8. Dê xeque pela coluna h.|Tu rey cubre g7 y g8. Da jaque por la columna h.|Your king covers g7 and g8. Check along the h-file.|Ваш король держит g7 и g8. Дайте шах по линии h.'],
['7k/8/8/8/8/8/R7/4K1R1','Escada|Escalera|Ladder|Линейный мат','A torre de g1 corta a fuga. Use a outra torre.|La torre de g1 corta la fuga. Usa la otra torre.|The g1 rook cuts off escape. Use the other rook.|Ладья g1 отрезает путь к бегству. Используйте вторую ладью.'],
['7k/5K2/7B/8/8/3B4/8/8','Dois bispos|Dos alfiles|Two bishops|Два слона','O bispo de d3 controla h7. Dê xeque com o outro.|El alfil de d3 controla h7. Da jaque con el otro.|The d3 bishop covers h7. Give check with the other bishop.|Слон d3 держит h7. Дайте шах вторым слоном.'],
['6rk/6pp/8/4N3/8/8/8/4K3','Mate abafado|Mate de la coz|Smothered mate|Спёртый мат','O rei está cercado pelas próprias peças. O cavalo pode saltar.|El rey está rodeado por sus piezas. El caballo puede saltar.|The king is boxed in by its own pieces. A knight can jump over them.|Король окружён своими фигурами. Конь может перепрыгнуть через них.']]
sheet('mates',mateLabTitle(),'<section id="mateLab"><button id="pawnLessons">'+pawnTitle()+'</button><div class="row"><select id="mateSide" aria-label="'+t('Quem joga|Quién juega|Side to move|Чей ход')+'"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select><select id="matePick" aria-label="'+mateLabTitle()+'">'+lessons.map((l,i)=>'<option value="'+i+'">'+(i+1)+' / 6 · '+t(l[1])+'</option>').join('')+'</select><button id="mateHint">'+t('Dica|Pista|Hint|Подсказка')+'</button></div><p id="mateHelp"></p><div id="mateBoard"></div><p id="mateMsg" role="status"></p><button id="mateNext" hidden></button></section>')
let pos,i,from,done,black,since,counted,pick=$('#matePick'),msg=$('#mateMsg')
// Só a primeira tentativa conta. Quem pediu a dica não acertou sozinho.
function first(ok){if(!counted){counted=true;logTry('mates','mate:'+i+(black?':b':':w'),ok,window.performance.now()-since,'matePerdido')}}
function reset(){
i=+pick.value;from=null;done=counted=false;since=window.performance.now();black=$('#mateSide').value==='b'
let placement=lessons[i][0]
if(black)placement=placement.split('/').reverse().join('/').replace(/[A-Za-z]/g,c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase())
pos=new Chess(placement+(black?' b':' w')+' - - 0 1')
$('#mateBoard').classList.toggle('blackLesson',black)
$('#mateHelp').textContent=black?t('Pretas jogam. Toque na peça e depois no destino.|Juegan negras. Toca la pieza y luego el destino.|Black to move. Tap a piece, then its destination.|Ход чёрных. Выберите фигуру и поле назначения.'):t('Brancas jogam. Toque na peça e depois no destino.|Juegan blancas. Toca la pieza y luego el destino.|White to move. Tap a piece, then its destination.|Ход белых. Выберите фигуру и поле назначения.')
msg.textContent='';$('#mateNext').hidden=true;$('#mateHint').disabled=false
html('#mateBoard',miniBoard(pos.fen().split(' ')[0],mateLabTitle()).split('<small>')[0]+'<div class="mateCells">'+Array.from({length:64},(_,k)=>{
let sq='abcdefgh'[k%8]+(8-(k>>3)),piece=pos.get(sq)
return '<button data-square="'+sq+'" aria-label="'+sq+(piece?' '+colorWord(piece.color)+' '+piece.type.toUpperCase():'')+'"></button>'}).join('')+'</div>')}
function lessonHint(){return t(lessons[i][2]).replace(/([a-h])([1-8])/g,(s,file,rank)=>black?file+(9-rank):s)}
$('#pawnLessons').onclick=pawnLessons;$('#mateSide').onchange=pick.onchange=reset
$('#mateHint').onclick=()=>{first(false);$('#mateHelp').textContent=lessonHint()}
$('#mateNext').onclick=()=>{pick.value=(i+1)%lessons.length;reset()}
$('#mateBoard').onclick=e=>{
let b=e.target.closest('[data-square]')
if(!b||done)return
let to=b.dataset.square
if(pos.get(to)?.color===pos.turn()){
from=to
for(let el of document.querySelectorAll('.mateCells button'))el.classList.toggle('chosen',el===b)
msg.textContent=from;return}
if(!from)return
let move=pos.moves({square:from,verbose:true}).find(m=>m.to===to)
if(!move){msg.textContent=t('Lance ilegal|Jugada ilegal|Illegal move|Недопустимый ход');return}
pos.move(move.san)
if(!pos.isCheckmate()){
first(false)
pos.undo();msg.textContent=t('Ainda não é mate. Tente de novo.|No es mate. Vuelve a intentarlo.|No mate yet. Try again.|Это не мат. Попробуйте ещё раз.');return}
done=true;first(true)
html('#mateBoard',miniBoard(pos.fen().split(' ')[0],t(lessons[i][1])))
html('#mateMsg','✓ '+formatMove(move.san,move.color))
$('#mateHelp').textContent=lessonHint();$('#mateHint').disabled=true
$('#mateNext').textContent=i===lessons.length-1?t('Recomeçar|Reiniciar|Restart|Заново'):nextWord()
$('#mateNext').hidden=false}
reset()}

function pawnTitle(){return t('Finais de peões|Finales de peones|Pawn endings|Пешечные окончания')}
function pawnLessons(){
let square=t('Regra do quadrado|Regla del cuadrado|Rule of the square|Правило квадрата'),opposition=t('Oposição direta|Oposición directa|Direct opposition|Прямая оппозиция')
let caught=t('O rei alcança a8 em quatro passos. Pode capturar a dama assim que o peão promove.|El rey llega a a8 en cuatro pasos y captura la dama recién coronada.|The king reaches a8 in four steps and can capture the new queen.|Король достигает a8 за четыре хода и забирает нового ферзя.')
let lines=[
['8/8/8/8/P3k3/8/8/7K w','a5 Kd5 a6 Kc6 a7 Kb7 a8=Q+ Kxa8',true,caught],
['8/8/8/8/P4k2/8/8/7K w','a5 Ke5 a6 Kd6 a7 Kc7 a8=Q',false,t('O rei precisa de cinco passos até a8. O peão precisa de quatro.|El rey necesita cinco pasos hasta a8. El peón solo cuatro.|The king needs five steps to a8. The pawn needs four.|До a8 королю нужно пять ходов, а пешке четыре.')],
['8/8/8/8/P4k2/8/8/7K b','Ke5 a5 Kd5 a6 Kc6 a7 Kb7 a8=Q+ Kxa8',true,t('Com a vez, o rei entra no quadrado por e5 e alcança o peão.|Al mover primero el rey entra en el cuadrado por e5 y alcanza al peón.|Moving first, the king enters the square via e5 and catches the pawn.|Своим ходом король входит в квадрат через e5 и догоняет пешку.')],
['8/8/4k3/8/4K3/4P3/8/8 b','Kd6 Kf5',true,t('O rei preto precisa ceder espaço. Se for para d6, o branco avança por f5.|El rey negro debe ceder espacio. Si va a d6, el blanco avanza por f5.|Black must yield ground. After the king goes to d6, White advances to f5.|Чёрные уступают место. После ухода короля на d6 белый король идёт на f5.')],
['8/8/4k3/8/4K3/4P3/8/8 w','Kd4 Kd6',false,t('As pretas têm a oposição. Ao ir para d6, o rei preto mantém uma casa entre os reis.|Las negras tienen la oposición. En d6 el rey negro mantiene una casilla entre los reyes.|Black has the opposition. Moving to d6 keeps one square between the kings.|Оппозиция у чёрных. Ход на d6 оставляет одно поле между королями.')]]
sheet('mates',pawnTitle(),'<section id="pawnLab"><button id="backMates">'+mateLabTitle()+'</button><h3 id="pawnTopic"></h3><p id="pawnQuestion"></p><div id="pawnBoard"></div><div class="row" id="pawnAnswer"><button id="pawnYes">'+t('Sim|Sí|Yes|Да')+'</button><button id="pawnNo">'+t('Não|No|No|Нет')+'</button></div><p id="pawnFeedback" role="status"></p><div id="pawnSteps" hidden><div class="row"><button id="pawnPrev">'+ico('left')+backWord()+'</button><button id="pawnForward">'+t('Ver lance|Ver jugada|Show move|Показать ход')+ico('right')+'</button></div><button id="pawnNew"></button></div></section>')
let index=0,step,frames,since
function draw(){
let f=frames[step]
html('#pawnBoard',miniBoard(f.fen.split(' ')[0],step+' / '+(frames.length-1))+'<div>'+f.label+'</div>')
$('#pawnPrev').disabled=step===0;$('#pawnForward').disabled=step===frames.length-1}
function loadLesson(){
let [start,seq]=lines[index],c=new Chess(start+' - - 0 1')
since=window.performance.now();step=0;frames=[{fen:c.fen(),label:c.turn()==='w'?t('Brancas jogam|Juegan blancas|White to move|Ход белых'):t('Pretas jogam|Juegan negras|Black to move|Ход чёрных')}]
for(let san of seq.split(' ')){let m=c.move(san,{strict:true});frames.push({fen:c.fen(),label:formatMove(m.san,m.color)})}
$('#pawnQuestion').textContent=index<3?t('O rei preto alcança o peão se ele avançar sempre?|¿Alcanza el rey negro al peón si avanza siempre?|Can the black king catch the pawn if it keeps pushing?|Догонит ли чёрный король пешку, если она идёт без остановки?'):t('As brancas têm a oposição nesta posição?|¿Tienen las blancas la oposición?|Does White have the opposition here?|У белых оппозиция?')
$('#pawnTopic').textContent=(index+1)+' / '+lines.length+' · '+(index<3?square:opposition)
$('#pawnNew').textContent=index===lines.length-1?t('Recomeçar|Reiniciar|Restart|Заново'):nextWord()
$('#pawnSteps').hidden=true;$('#pawnAnswer').hidden=false;$('#pawnFeedback').textContent='';draw()}
function answer(value){
let line=lines[index]
logTry('mates','peoes:'+index,line[2]===value,window.performance.now()-since,'final')
$('#pawnFeedback').textContent=(line[2]===value?'✓ ':'✗ ')+line[3]
$('#pawnSteps').hidden=false;$('#pawnAnswer').hidden=true}
$('#pawnYes').onclick=()=>answer(true);$('#pawnNo').onclick=()=>answer(false)
$('#pawnPrev').onclick=()=>{step--;draw()};$('#pawnForward').onclick=()=>{step++;draw()}
$('#pawnNew').onclick=()=>{index=(index+1)%lines.length;loadLesson()}
$('#backMates').onclick=mateLab;loadLesson()}

function memoryTitle(){return t('Reconstruir posição|Reconstruir posición|Rebuild a position|Восстановить позицию')}
const memorySeen=new Set()
function memoryLab(){
let pieces=['K','k','R','n','B','q','N','b'],icons='♔♚♖♞♗♛♘♝'
let squares=Array.from({length:64},(_,k)=>'abcdefgh'[k%8]+(8-(k>>3)))
function placement(board){
let rows=[]
for(let i=0;i<64;i+=8)rows.push(squares.slice(i,i+8).map(s=>board[s]||'1').join('').replace(/1+/g,m=>String(m.length)))
return rows.join('/')}
function randomBoard(n){
for(let attempt=0;attempt<200;attempt++){
let board={},free=squares.slice()
for(let p of pieces.slice(0,n))board[free.splice(Math.floor(Math.random()*free.length),1)[0]]=p
let fen=placement(board)
if(memorySeen.has(fen))continue
let c=new Chess(fen+' w - - 0 1')
if(c.inCheck()||c.isAttacked(Object.keys(board).find(s=>board[s]==='k'),'w')||c.isGameOver())continue
memorySeen.add(fen);return board}
return null}
sheet('casas',memoryTitle(),'<section id="memoryLab"><div class="row"><button id="memoryBack">'+backWord()+'</button><select id="memorySize" aria-label="'+t('Peças|Piezas|Pieces|Фигуры')+'">'+[3,4,6,8].map(n=>'<option value="'+n+'">'+n+' · '+t('Peças|Piezas|Pieces|Фигуры')+'</option>').join('')+'</select><button id="memoryNew">'+t('Nova posição|Nueva posición|New position|Новая позиция')+'</button></div><p id="memoryTask" role="status"></p><div id="memoryBoard"></div><div class="row" id="memoryPieces"></div><button id="memoryAction"></button></section>')
let target,placed,selected,stage,since,scored,size=$('#memorySize'),task=$('#memoryTask'),action=$('#memoryAction')
function draw(){
let board=stage===0?target:placed
html('#memoryBoard',miniBoard(placement(board),memoryTitle()).split('<small>')[0]+(stage===0?'':'<div class="mateCells">'+squares.map(s=>'<button data-memory="'+s+'" aria-label="'+s+'" class="'+(stage===2&&board[s]!==target[s]?'miss':'')+'"></button>').join('')+'</div>'))
html('#memoryPieces',stage===1?pieces.slice(0,+size.value).map((p,i)=>'<button data-icon="'+p+'" aria-pressed="'+(selected===p)+'">'+icons[i]+'</button>').join(''):'')}
function fresh(){
target=randomBoard(+size.value)
if(!target){task.textContent=t('Tente outra posição|Prueba otra posición|Try another position|Попробуйте другую позицию');action.disabled=true;return}
stage=0;scored=false;placed={};selected=pieces[0];action.disabled=false
task.textContent=t('Memorize as casas e cores das peças.|Memoriza las casillas y los colores.|Remember the squares and piece colors.|Запомните поля и цвета фигур.')
action.textContent=t('Ocultar peças|Ocultar piezas|Hide pieces|Скрыть фигуры');draw()}
$('#memoryBack').onclick=squareGamesPage
size.onchange=$('#memoryNew').onclick=fresh
$('#memoryPieces').onclick=e=>{let v=e.target.dataset.icon;if(v){selected=v;draw()}}
$('#memoryBoard').onclick=e=>{
let s=e.target.dataset.memory
if(!s||stage!==1)return
if(placed[s]===selected)delete placed[s]
else{
for(let key in placed)if(placed[key]===selected)delete placed[key]
placed[s]=selected
selected=pieces.slice(0,+size.value).find(p=>!Object.values(placed).includes(p))||selected}
draw()}
action.onclick=()=>{
if(stage===0){
stage=1;since=window.performance.now();task.textContent=t('Escolha a peça e toque na casa. Repita para remover.|Elige la pieza y toca la casilla. Repite para quitarla.|Pick a piece and tap a square. Repeat to remove it.|Выберите фигуру и поле. Повторите для удаления.')
action.textContent=t('Conferir|Comprobar|Check|Проверить');draw();return}
if(stage===2){stage=0;action.onclick();return}
let hits=Object.keys(target).filter(s=>placed[s]===target[s]).length,perfect=hits===+size.value
if(!scored){scored=true;logTry('casas','memoria:'+placement(target),perfect,window.performance.now()-since)}
stage=2;task.textContent=(perfect?'✓ ':'✗ ')+hits+' / '+size.value+' · '+t('Posição original abaixo|Posición original abajo|Original position below|Исходная позиция ниже')
draw();html('#memoryPieces',miniBoard(placement(target),memoryTitle()))
action.textContent=t('Tentar de novo|Volver a intentar|Try again|Повторить')}
fresh()}

// Dicas de visita: Ajustes na segunda, favoritos numa seguinte (só com teclado e mouse). Uma por visita, nunca de novo depois de fechada.
const visitNo=(()=>{try{let n=+(kept('paw.visitas')||0);if(!sessionStorage.getItem('paw.visita')){sessionStorage.setItem('paw.visita','1');keep('paw.visitas',String(++n))}return n}catch{return 0}})()
function visitTip(){
$('#visitTip')?.remove();if(!home||oldAddress())return
let seen=(kept('paw.dicas')||'').split(','),pc=matchMedia('(hover:hover) and (pointer:fine)').matches&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches,mac=/Mac/.test(navigator.platform)
let k=visitNo===2&&!seen.includes('ajustes')?'ajustes':visitNo>=4&&pc&&!seen.includes('favorito')?'favorito':'';if(!k)return
let text=k==='ajustes'?t('Em Ajustes você muda cores, peças, fontes, som e treinador.|En Ajustes puedes cambiar colores, piezas, fuentes, sonido y entrenador.|In Settings you can change colors, pieces, fonts, sound and coach.|В настройках можно сменить цвета, фигуры, шрифты, звук и тренера.'):t('Para voltar rápido, salve o Chesstelier nos favoritos: |Para volver rápido, guarda Chesstelier en favoritos: |To come back quickly, bookmark Chesstelier: |Чтобы быстро вернуться, добавьте Chesstelier в закладки: ')+(mac?'⌘ + D':'Ctrl + D')+'.'
$('#homeTabs').insertAdjacentHTML('afterend','<aside id="visitTip" class="row"><span class="sp">'+text+'</span>'+(k==='ajustes'?'<button data-go="config">'+settingsTitle()+'</button>':'')+'<button data-tip="'+k+'" aria-label="'+t('Fechar|Cerrar|Close|Закрыть')+'">×</button></aside>')
$('#visitTip').onclick=e=>{if(!e.target.closest('button'))return;keep('paw.dicas',[...seen.filter(Boolean),k].join(','));$('#visitTip').remove()}}
