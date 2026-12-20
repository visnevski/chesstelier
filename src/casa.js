// ---------- Estrutura do site: menu lateral, barra inferior, páginas e configurações
// spot é a página aberta; vazio é o início ou uma partida. Cada página usa um <dialog> não modal, no fluxo da tela.
let spot='',wanted=''
Object.assign(paths,{home:'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',gear:'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M10 2.500h4l.6 2.700 2 1.100 2.600-.8 2 3.500-2 1.800v2.400l2 1.800-2 3.500-2.600-.8-2 1.100-.6 2.700h-4l-.6-2.700-2-1.100-2.600.8-2-3.500 2-1.800v-2.400l-2-1.800 2-3.500 2.600.8 2-1.100z',news:'M4 10v4h4l8 5V5l-8 5zM19 9q2 3 0 6M8 14l1 6h3l-1-4',paw:'M8 16q0-4 4-4t4 4-2 4-2-1-2 1-2-4M6 12q-2-1-1-3t2 1-1 2M9 9q-1-3 1-4t1 3-2 1M15 9q1-3-1-4t-1 3 2 1M18 12q2-1 1-3t-2 1 1 2',games:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',board:'M4 4h16v16H4zM4 12h16M12 4v16',build:'M5 21h14M7 21l1-7h8l1 7M9 14V9h6v5M12 9V3M9 5h6',more:'M4 7h16M4 12h16M4 17h16',fold:'M13 6l-6 6 6 6M19 6l-6 6 6 6',flip:'M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4'})
const settingsTitle=()=>t('Configurações|Configuración|Settings'),newsTitle=()=>t('Novidades|Novedades|What’s new')
const flipTitle=()=>t('Virar tabuleiro|Girar tablero|Flip board')
const trainTitle=()=>t('Treinar|Entrenar|Practice'),toolsTitle=()=>t('Ferramentas|Herramientas|Tools')
const PLACES=()=>({
inicio:['home',t('Início|Inicio|Home'),t('Seu plano do dia, com o que treinar agora|Tu plan del día, con lo que toca entrenar|Your plan for today, with what to practice now'),'navHome'],
partidas:['games',gamesTitle(),t('Buscar, analisar e rever partidas|Buscar, analizar y repasar partidas|Find, analyze and revisit games'),'navGames'],
caderno:['user',bookName(),t('Suas notas, evolução e erros por fase|Tus notas, evolución y errores por fase|Your scores, progress and mistakes by phase'),'report'],
quintal:['paw',yardName(),t('Posições dos seus próprios erros, com revisão em dias|Posiciones de tus propios errores, con repaso en días|Positions from your own mistakes, reviewed over days'),'yard'],
aberturas:['book',openingsTitle(),t('O que você mais joga, onde sai da teoria e linhas para praticar|Lo que más juegas, dónde sales de la teoría y líneas para practicar|What you play most, where you leave theory, and lines to practice'),'openings'],
livros:['shelf',booksTitle(),t('Livros em PDF, estudos e cursos, com tabuleiro ao lado e exercícios|Libros en PDF, estudios y cursos, con tablero al lado y ejercicios|PDF books, studies and courses, with a board beside the text and exercises'),'books'],
livre:['board',freeTitle(),t('Jogue pelos dois lados com o motor, ou cole FEN e PGN|Juega con ambos bandos con el motor, o pega FEN y PGN|Play both sides with the engine, or paste FEN and PGN'),'freeBoard'],
editor:['build',editTitle(),t('Coloque as peças e analise a posição|Coloca las piezas y analiza la posición|Place the pieces and analyze the position'),'editBoard'],
novidades:['news',newsTitle(),t('O que mudou em cada versão|Qué cambió en cada versión|What changed in each version'),'newsOpen'],
config:['gear',settingsTitle(),t('Contas, backup, apagar dados, instalar, motor, sons, idioma e aparência|Cuentas, copia de seguridad, borrar datos, instalar, motor, sonidos, idioma y apariencia|Accounts, backup, delete data, install, engine, sounds, language and appearance'),'homeSettings']})
function placeButton(k){let [icon,name,,id]=PLACES()[k];return '<button data-go="'+k+'" id="'+id+'" title="'+name+'">'+ico(icon)+'<span>'+name+'</span>'+(k==='novidades'?'<i class="newDot"></i>':'')+'</button>'}
function drawMenu(){
let group=(title,list)=>'<small class="menuGroup">'+title+'</small>'+list.map(placeButton).join('')
html('#menu',placeButton('inicio')+placeButton('partidas')+placeButton('caderno')+group(trainTitle(),['quintal','aberturas','livros'])+group(toolsTitle(),['livre','editor'])+'<span class="menuGap"></span><button id="streakCard" data-go="quintal"></button>'+placeButton('novidades')+placeButton('config')+'<button id="foldMenu">'+ico('fold')+'<span>'+t('Recolher menu|Contraer menú|Collapse menu')+'</span></button><button id="meMenu"></button>')
$('#menu').setAttribute('aria-label',t('Menu principal|Menú principal|Main menu'));$('#dock').setAttribute('aria-label',t('Atalhos|Accesos|Shortcuts'))
html('#dock',[['inicio','home',PLACES().inicio[1]],['partidas','games',gamesTitle()],['treinar','paw',trainTitle()],['caderno','user',t('Caderno|Cuaderno|Notebook')],['mais','more',t('Mais|Más|More')]].map(([k,i,n])=>'<button data-go="'+k+'">'+ico(i)+'<span>'+n+'</span>'+(k==='mais'?'<i class="newDot"></i>':'')+'</button>').join(''))
html('#settingsOpen',ico('gear'));$('#settingsOpen').title=settingsTitle();$('#settingsOpen').setAttribute('aria-label',settingsTitle())
markMenu();newsDot();drawStreak();drawFace();if(home)drawHomeTabs()}
function markMenu(){
document.body.classList.toggle('onPage',!!spot)
let now=spot||(home?homeTab==='plano'?'inicio':'partidas':''),tab=['quintal','aberturas','livros'].includes(now)?'treinar':['config','novidades'].includes(now)?'mais':now
for(let b of document.querySelectorAll('#menu [data-go]'))b.toggleAttribute('aria-current',b.dataset.go===now)
for(let b of document.querySelectorAll('#dock [data-go]'))b.toggleAttribute('aria-current',b.dataset.go===tab)}
function foldMenu(on){document.body.classList.toggle('menuFold',on);keep('paw.menu',on?'1':'0')}
document.body.classList.toggle('menuFold',kept('paw.menu')==='1')
function setMotion(on){keep('paw.still',on?'0':'1');document.body.classList.toggle('still',!on);cg.set({animation:{enabled:!calm()}})}
document.body.classList.toggle('still',kept('paw.still')==='1')
$('#settings').addEventListener('change',e=>{if(e.target.id==='motion')setMotion(e.target.checked)})

// Abre um <dialog> como página. Uma janela comum aberta por cima volta para a página ao fechar.
function openPage(el,name){
let fresh=spot!==name
for(let d of document.querySelectorAll('dialog.asPage[open]'))if(d!==el){d.classList.remove('asPage');d.close()}
if(el.open&&!el.classList.contains('asPage'))el.close()
el.classList.add('asPage');el.setAttribute('role','region');spot=name;closeGuide();markPlace();markMenu()
if(!el.open)el.show()
if(fresh){let top=el.querySelector('h2');top.tabIndex=-1;top.focus({preventScroll:true});window.scrollTo(0,0)}}
function showDetail(){
let el=$('#details')
if(el.classList.contains('asPage')){el.classList.remove('asPage');el.removeAttribute('role');if(el.open)el.close()}
if(!el.open)el.showModal()
el.scrollTop=0}
function sheet(name,title,body){
if(!home)return detail(title,body)
html('#details','<div class="row pageHead"><h2 class="sp">'+title+'</h2></div>'+body);openPage($('#details'),name)}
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
wanted=''
// Uma janela aberta por cima fecha ao mudar de lugar.
let over=$('#details');if(over.open&&!over.classList.contains('asPage')){let s=spot;spot='';over.close();spot=s}
if(k==='inicio'){
if(homeTab!=='plano'){closePage();setHomeTab('plano');return window.scrollTo(0,0)}
if(!spot)return window.scrollTo({top:0,behavior:calm()?'auto':'smooth'})
closePage();window.scrollTo(0,0)}
if(k==='partidas'){closePage();setHomeTab('partidas');window.scrollTo(0,0)}
if(k==='caderno')showReport()
if(k==='quintal')openYard()
if(k==='aberturas')showOpenings()
if(k==='livros')showBooks()
if(k==='novidades')showNews()
if(k==='config')settings()
if(k==='livre'){closePage();resumeFree()}
if(k==='editor'){closePage();openEditor(START)}}
// Trocar de lugar com algo em andamento pergunta antes, como a logo.
function visit(k){
if(k==='treinar')return detail(trainTitle(),placeList(['quintal','aberturas','livros']))
if(k==='mais')return detail(t('Mais|Más|More'),placeList(['livre','editor','novidades','config'])+'<button id="help2">? '+t('Ajuda e guias|Ayuda y guías|Help and guides')+'</button>')
if(k==='config'&&!home)return settings()
if(home)return arrive(k)
if(busyWith()){goHome();wanted=k;return}
leaveForHome();arrive(k)}
const placeList=list=>'<div class="places">'+list.map(k=>{let [icon,name,what]=PLACES()[k];return '<button data-go="'+k+'">'+ico(icon)+'<span><b>'+name+'</b><small>'+what+'</small></span>'+(k==='novidades'?'<i class="newDot"></i>':'')+'</button>'}).join('')+'</div>'
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.dataset.go){
if(b.closest('.places')&&!$('#details').classList.contains('asPage'))$('#details').close()
return visit(b.dataset.go)}
if(b.id==='settingsOpen')visit('config')
if(b.id==='foldMenu')foldMenu(!document.body.classList.contains('menuFold'))
if(b.id==='help2')help()})

// Novidades: um ponto avisa; nada abre sozinho. Quem chega pela primeira vez não recebe aviso.
const newsKey='paw.news'
function newsDot(){document.body.classList.toggle('hasNews',kept(newsKey)!==NEWS[0][0])}
if(!kept(newsKey)&&!kept('paw.guide.home')&&!kept('paw.days'))keep(newsKey,NEWS[0][0])
function showNews(){
let at=NEWS.findIndex(x=>x[0]===kept(newsKey))
sheet('novidades',newsTitle(),NEWS.map(([v,date,...items],i)=>'<section class="news"><h3>'+v.replace('-beta','')+' <small>'+new Date(date+'T12:00:00').toLocaleDateString(locale(),{day:'numeric',month:'long'})+'</small>'+(at<0||i<at?' <b class="newTag">'+t('novo|nuevo|new')+'</b>':'')+'</h3><ul class="plain">'+items.map(x=>'<li>'+t(x)+'</li>').join('')+'</ul></section>').join(''))
keep(newsKey,NEWS[0][0]);newsDot()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&spot&&!guide&&!document.querySelector('dialog[open]:not(.asPage)')){e.preventDefault();arrive('inicio')}},true)
