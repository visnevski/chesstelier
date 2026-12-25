// ---------- Início: a manchete conta o que a análise salva mostra. Só leitura; nenhuma conta ou classificação muda aqui.
// Na manchete o lance vai com letras (Tc6), sem figura no meio da frase.
const letterMove=san=>{let L=pieceLetters();return esc(san).replace(/(^|=)([RNBQK])/g,(_,a,p)=>a+L['RNBQK'.indexOf(p)])}
const storyData=r=>{let a=r?.analyses?.[r.review]||Object.values(r?.analyses||{})[0];return a&&!a.partial&&a.moves?.length?a:null}
// Pontos esperados e perda de um lance salvo, do lado de quem jogou: os mesmos números do Resumo e do painel do lance.
// Mesma conta de pe(), com o rating dado: o Início usa a partida salva, sem ela estar aberta. fase9/decisivo.cjs confere que os números batem.
function peAt(x,r){return Math.abs(x)>=C.mateThreshold?Number(x>0):1/(1+Math.exp(-C.winSlope*clamp((r||C.ratingBase)/C.ratingBase,C.minRatingFactor,1)*x))}
function savedMove(m,rate){
let one=m.color==='w'?1:-1,q=m.scoring||m,x=scoreOf(q.before),y=scoreOf(q.after);if(x==null||y==null)return {}
let r=rate?.[m.color==='w'?'white':'black'],a=peAt(one*x,r),b=peAt(one*y,r);return {a:100*a,b:100*b,loss:Number.isFinite(m.expectedLoss)?m.expectedLoss:Math.max(0,a-b)}}
// Escolhe o momento da manchete: sempre o lance decisivo, o de maior perda, como no Resumo.
// rows: lances salvos; mine: 'w', 'b' ou null; res: 'w', 'd', 'l' ou '*'. a e b vão de 0 a 100, do lado de quem jogou.
// k é o índice da classe; grave = Erro, Capivarada ou Chance Perdida.
function pickStory(rows,mine,res){
let pov=mine||'w',list=rows.map((m,i)=>({...m,ply:i+1,own:m.color===pov})).filter(x=>x.a!=null&&x.b!=null),bad=list.filter(x=>x.k>=7&&x.k<=9),made=(kind,at)=>({kind,at})
let top=list.reduce((x,y)=>!x||y.loss>x.loss?y:x,null);if(!(top?.loss>=C.good))top=null
if(!mine||!'wdl'.includes(res))return bad.length&&top?made('change',top):made('clean',null)
let clean=!top||!bad.some(x=>x.own),his=top&&!top.own
if(res==='l')return clean?made('lossClean',null):his?made('lossMissed',top):made(top.a>=45&&top.b<45?'lossTurn':'lossError',top)
if(res==='w')return clean?made('winClean',his&&top.k>=7?top:null):his?made(100-top.a<45&&100-top.b>=50?'winTurn':'winError',top):made('winScare',top)
if(his&&100-top.a<=30&&100-top.b>30)return made('drawSaved',top)
return clean?made('drawClean',null):made(!his&&top.a>=70&&top.b<70?'drawLost':'drawError',top)}
const STORY={
lossTurn:'A partida virou/no lance #|La partida giró/en la jugada #|The game turned/on move #|Перелом случился/на ходу #',
lossError:'O maior erro/foi no lance #|El mayor error/fue en la jugada #|The biggest mistake/was move #|Главная ошибка —/на ходу #',
lossClean:'Derrota sem/erro grave|Derrota sin/errores graves|A loss with no/serious mistake|Поражение без/грубых ошибок',
winClean:'Vitória sem/erro grave|Victoria sin/errores graves|A win with no/serious mistake|Победа без/грубых ошибок',
lossMissed:'A sua chance veio/no lance #|Tu oportunidad llegó/en la jugada #|Your chance came/on move #|Ваш шанс был/на ходу #',
winTurn:'A virada veio/no lance #|La remontada llegó/en la jugada #|The turnaround came/on move #|Перелом наступил/на ходу #',
winError:'A vitória veio/no lance #|La victoria llegó/en la jugada #|The win came/on move #|Победа пришла/на ходу #',
winScare:'Vitória com susto/no lance #|Victoria con susto/en la jugada #|A win with a scare/on move #|Победа с испугом/на ходу #',
drawLost:'A vitória escapou/no lance #|La victoria se escapó/en la jugada #|The win slipped away/on move #|Победа ускользнула/на ходу #',
drawSaved:'O empate veio/no lance #|Las tablas llegaron/en la jugada #|The draw was saved/on move #|Ничья спасена/на ходу #',
drawError:'Empate, com erro/no lance #|Tablas, con error/en la jugada #|A draw, with a slip/on move #|Ничья, ошибка/на ходу #',
drawClean:'Empate sem/erro grave|Tablas sin/errores graves|A draw with no/serious mistake|Ничья без/грубых ошибок',
change:'A partida mudou/no lance #|La partida cambió/en la jugada #|The game changed/on move #|Игра изменилась/на ходу #',
clean:'Partida sem/erro grave|Partida sin/errores graves|A game with no/serious mistake|Партия без/грубых ошибок'}
// Número do lance como na partida, também quando ela começa de uma posição montada.
function plyName(r,ply){let f=(tagsOf(r.pgn).FEN||'').split(' '),black=f[1]==='b',n=(ply-1+(black?1:0));return {no:(+f[5]||1)+Math.floor(n/2),dots:n%2?'…':'.'}}
function storyOf(r){
let a=storyData(r);if(!a)return null
let key=histID(r.pgn)+a.preset+a.moves.length+lang+ownedSide(r)+style+notation+a.moves.at(-1).depth;if(storyCache.has(key))return storyCache.get(key)
let side=ownedSide(r),tags=sideTags(tagsOf(r.pgn)),R=tags.Result,res=!side||!R||R==='*'?'*':R==='1/2-1/2'?'d':(R==='1-0')===(side==='w')?'w':'l'
let hits=labelSets.map(x=>a.moves.filter(m=>x.includes(m.classification)).length),names=labelSets[hits.indexOf(Math.max(...hits))]
let rows=a.moves.map(m=>({color:m.color,k:names.indexOf(m.classification),before:scoreOf(m.before),after:scoreOf(m.after),...savedMove(m,a.rating)})),x=pickStory(rows,side,res),at=x.at,out={...x,ply:at?.ply||0,row:historyRows.indexOf(r),side,res,rows,tags,acc:accOf(r)}
let foe=side?tags[side==='w'?'Black':'White']:'',acc=out.acc[side==='b'?1:0],n=Math.ceil(rows.length/2),pct=v=>Math.round(v)+'%'
if(at){
let m=a.moves[at.ply-1],p=plyName(r,at.ply),k=rows[at.ply-1].k;out.no=p.no;out.k=k;out.move=p.no+p.dots+letterMove(m.san)
try{let c=new Chess(tags.FEN||undefined);for(let y of a.moves.slice(0,at.ply-1))c.move(y.san);let mv=c.move(m.san);out.fig={from:mv.from,to:mv.to,rows:c.fen().split(' ')[0],flip:side==='b'}}catch{}
let best;try{let u=m.bestLines?.[0]?.uci?.[0];if(at.own&&u){let c=new Chess(tags.FEN||undefined);for(let y of a.moves.slice(0,at.ply-1))c.move(y.san);let b=c.move(u);if(b.san!==m.san)best=p.no+p.dots+letterMove(b.san)}}catch{}
let whose=!side?colorWord(rows[at.ply-1].color):at.own?'':t('do adversário|del rival|your opponent’s move|ход соперника'),of=!side?t('a chance de vitória de quem jogou caiu de |la probabilidad de victoria de quien jugó bajó de |winning chances for the side that moved dropped from |шансы на победу у сделавшего ход упали с '):at.own?t('a sua chance de vitória caiu de |tu probabilidad de victoria bajó de |your winning chances dropped from |ваши шансы на победу упали с '):t('a chance de vitória do adversário caiu de |la probabilidad de victoria del rival bajó de |your opponent’s winning chances dropped from |шансы соперника на победу упали с ')
out.lead=out.move+(whose?', '+whose:'')+' ('+labels()[k]+'): '+of+pct(at.a)+t(' para | a | to | до ')+pct(at.b)+'.'+(best&&side?' '+t('Melhor era |Lo mejor era |Better was |Лучше было ')+best+'.':'')
if(x.kind==='winClean')out.lead=t('O adversário errou em |El rival falló en |Your opponent slipped with |Соперник ошибся: ')+out.move+t(', e você não devolveu.|, y tú no fallaste después.|, and you gave nothing back.|, а вы не вернули долг.')}
else out.lead=(foe?t('Contra |Contra |Against |Соперник: ')+esc(foe)+'. ':'')+n+t(' lances| jugadas| moves')+(Number.isFinite(acc)?', '+t('precisão de |precisión de |accuracy |точность ')+decN(acc,1)+'%':'')+'.'
let [one,two]=t(STORY[x.kind]).split('/');out.title=one+'<br>'+two.replace('#','<em>'+out.no+'</em>')
storyCache.set(key,out);return out}
const storyCache=new Map()
function latestStory(){let own=historyRows.find(r=>ownedSide(r)&&storyData(r))||historyRows.find(storyData);return own?storyOf(own):null}
// Linha da avaliação em miniatura. Claro: vantagem das brancas.
function sparkline(rows){
let w=Math.max(1,rows.length),last=50,pts=rows.map((m,i)=>{if(m.after!=null)last=100-win(m.after);return 'L'+(100*(i+1)/w).toFixed(1)+' '+last.toFixed(1)}).join('')
return '<svg class="spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100"/><path d="M0 50'+pts+'V100H0z"/></svg>'}
const pawnArt=()=>'<i class="foco" aria-hidden="true"></i><i class="sombra" aria-hidden="true"></i><i class="peao" aria-hidden="true"></i>'
// A sombra do peão é uma dama: segue a luz do mouse. Parada no toque e com movimento reduzido.
let lightAt=0
document.addEventListener('pointermove',e=>{
if(lightAt||e.pointerType!=='mouse'||!home||calm())return
lightAt=requestAnimationFrame(()=>{lightAt=0;let box=$('#capa'),pawn=box?.querySelector('.peao');if(!pawn)return
let c=box.getBoundingClientRect(),p=pawn.getBoundingClientRect();if(e.clientY>c.bottom+80||!p.width)return
let side=clamp((p.left+p.width/2-e.clientX)/c.width,-1,1),up=clamp((p.bottom-e.clientY)/p.height,0,1.2),lean=-side*62
// Com a luz de frente, a sombra ainda sai de trás do peão: nunca menos de 28 graus.
// Vai para a esquerda, onde há espaço.
if(Math.abs(lean)<28)lean=28
box.style.setProperty('--skew',lean.toFixed(1)+'deg');box.style.setProperty('--long',(1.02-up*.42).toFixed(3));box.style.setProperty('--lx',((e.clientX-c.left)/c.width*100).toFixed(1)+'%');box.style.setProperty('--ly',((e.clientY-c.top)/c.height*100).toFixed(1)+'%')})})
function storyHero(s){
setTimeout(capaPlay)
let go=s.ply?t('Rever o lance |Revisar la jugada |Review move |Смотреть ход ')+s.no:t('Rever a partida|Revisar la partida|Review the game|Смотреть партию')
return '<div id="capa" data-kind="'+s.kind+'"><h1>'+s.title+'</h1><p class="lead">'+s.lead+'</p><div class="acts"><button class="main cta" data-history="'+s.row+'" data-ply="'+s.ply+'">'+go+'</button><button class="sublinha" data-home="partidas">'+t('Trazer outra partida|Traer otra partida|Bring another game|Добавить другую партию')+'</button><button class="sublinha" data-quick="last">'+t('Analisar a última|Analizar la última|Analyze latest')+'</button></div>'+capaFig(s)+pawnArt()+'</div>'}
let heroFrom=''
// O lance da manchete num tabuleiro pequeno: a peça sai da casa de origem uma vez, com a seta marcando o caminho.
function capaFig(s){
let g=s.fig;if(!g)return ''
let xy=q=>{let x='abcdefgh'.indexOf(q[0]),y=8-+q[1];return g.flip?[7-x,7-y]:[x,y]},[a,b]=xy(g.from),[c,d]=xy(g.to),L=Math.hypot(c-a,d-b),ux=(c-a)/L,uy=(d-b)/L,px=v=>(v*10).toFixed(1),ex=c+.5-ux*.12,ey=d+.5-uy*.12,bx=ex-ux*.42,by=ey-uy*.42
return '<div id="capaFig" data-dx="'+(a-c)+'" data-dy="'+(b-d)+'" data-x="'+c+'" data-y="'+d+'">'+miniBoard(g.flip?[...g.rows].reverse().join(''):g.rows,t('Tabuleiro com o lance |Tablero con la jugada |Board showing the move |Доска с ходом ')+s.move.replace(/<[^>]+>/g,'')).split('<small>')[0]+'<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="'+a*10+'" y="'+b*10+'" width="10" height="10"/><rect x="'+c*10+'" y="'+d*10+'" width="10" height="10"/><path class="l" d="M'+px(a+.5)+' '+px(b+.5)+'L'+px(bx)+' '+px(by)+'"/><path class="p" d="M'+px(ex)+' '+px(ey)+'L'+px(bx-uy*.24)+' '+px(by+ux*.24)+'L'+px(bx+uy*.24)+' '+px(by-ux*.24)+'z"/></svg></div>'}
let capaSeen=''
function capaPlay(){
let e=$('#capaFig'),k=e&&e.innerHTML;if(!e||!e.offsetParent||capaSeen===k)return
capaSeen=k;let {dx,dy,x,y}=e.dataset,p=[...e.querySelectorAll('piece')].find(q=>q.style.left===x*12.5+'%'&&q.style.top===y*12.5+'%')
mx(p,[{transform:'translate('+dx*100+'%,'+dy*100+'%)'},{transform:'translate('+dx*100+'%,'+dy*100+'%)',offset:.35},{transform:'none'}],1100)
mx(e.querySelector('svg'),[{opacity:0},{opacity:0,offset:.4},{opacity:1}],1100)}
function newHero(){
heroFrom=heroFrom||activeSite
return '<div id="capa" class="novo"><h1>'+t('Reveja a<br>sua partida|Revisa<br>tu partida|Review<br>your game|Разберите<br>свою партию')+'</h1><p class="lead">'+t('Cole uma partida ou busque pelo seu nick. O Stockfish mostra onde ela virou, e você treina a partir daí.|Pega una partida o búscala por tu usuario. Stockfish muestra dónde giró, y entrenas a partir de ahí.|Paste a game or search by username. Stockfish shows where it turned, and you practice from there.|Вставьте партию или найдите её по нику. Stockfish покажет перелом, и вы начнёте тренировку с него.')+'</p><div class="heroFrom" role="group">'+[['cc','Chess.com'],['li','Lichess'],['pgn','PGN']].map(([k,n])=>'<button data-hero="'+k+'" aria-pressed="'+(heroFrom===k)+'">'+n+'</button>').join('')+'</div><form id="heroForm"><input id="heroNick" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="'+t('Seu nick|Tu usuario|Your username|Ваш ник')+'" placeholder="'+t('Seu nick|Tu usuario|Your username|Ваш ник')+'" value="'+esc(heroFrom==='pgn'?'':nick(heroFrom))+'"><button class="main">'+t('Buscar|Buscar|Find')+'</button></form><div id="heroFamous">'+famousRow(heroFrom)+'</div><button class="sublinha" data-go="iniciante">'+t('Estou começando no xadrez|Estoy empezando en el ajedrez|I am new to chess|Я только начинаю')+'</button>'+pawnArt()+'</div>'}
function heroSource(k){
if(k==='pgn'){setHomeTab('partidas');setSource('pgn');$('#form textarea').focus();return}
heroFrom=k;for(let b of document.querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',b.dataset.hero===k)
html('#heroFamous',famousRow(k))
$('#heroNick').value=nick(k);$('#heroNick').focus()}
document.addEventListener('submit',e=>{
if(e.target.id!=='heroForm')return
e.preventDefault();let u=$('#heroNick').value.trim();if(!u)return $('#heroNick').focus()
let site=heroFrom==='li'?'li':'cc';setHomeTab('partidas');setSource(site);$('#nick'+site).value=u;keep('paw.'+site,u);search(false,null,true)})
// As últimas partidas, com o desenho da avaliação e onde cada uma virou.
function lastGames(){
let list=historyRows.filter(storyData).slice(0,4);if(!list.length)return ''
return '<div id="minhas"><h2>'+t('Suas partidas|Tus partidas|Your games|Ваши партии')+'</h2><div>'+list.map(r=>{let s=storyOf(r),a=s.acc[s.side==='b'?1:0],who=s.side?s.tags[s.side==='w'?'Black':'White']||'—':[s.tags.White,s.tags.Black].join(' × ')
return '<button class="jogo" data-history="'+s.row+'"'+(s.ply?' data-ply="'+s.ply+'"':'')+'><span><b>'+esc(who)+'</b><small>'+(s.side&&s.res!=='*'?outcomeName(s.res)+' · ':'')+new Date(r.time).toLocaleDateString(locale(),{day:'numeric',month:'short'})+'</small></span>'+sparkline(s.rows)+'<span class="num" title="'+t('Precisão|Precisión|Accuracy')+'">'+(Number.isFinite(a)?decN(a,1):'—')+'</span><span class="vira">'+(s.ply?mark(s.k)+'<b>'+s.move+'</b>'+(s.side&&!s.at.own?'<small>'+t('do adversário|del rival|opponent|соперник')+'</small>':''):t('sem erro grave|sin errores graves|no serious mistake|без грубых ошибок'))+'</span></button>'}).join('')+'<button class="sublinha" data-home="partidas">'+t('Ver todas|Ver todas|See all|Показать все')+'</button></div></div>'}
// O peão claro aparece nos temas escuros.
function paintPawn(){document.body.classList.toggle('escuro',lum(cssColor('--canvas'))<.2)}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>paintPawn())

// ---------- Análise: lance grande, avaliação em número, legenda da figura, Aparência e Mais
const reviewing=()=>!home&&!match&&!editing&&!free&&!lesson
function scoreWords(x){
if(x==null)return ''
if(Math.abs(x)>=C.mateThreshold){let n=C.mateBase-Math.abs(x);return n?t('Mate em |Mate en |Mate in |Мат в ')+n:t('Xeque-mate|Jaque mate|Checkmate')}
return Math.abs(x)<50?t('Posição igual|Posición igualada|Equal position|Равная позиция'):x>0?t('Brancas melhor|Mejor las blancas|White is better|У белых лучше'):t('Pretas melhor|Mejor las negras|Black is better|У чёрных лучше')}
const moveTag=m=>m.before.split(' ')[5]+(m.color==='b'?'…':'.')+formatMove(m)
function moveHead(){
if(!reviewing()||training||drill)return ''
let p=cur(),g=branch.length?p.grade:stats[idx]
return '<div class="lanceTop"><h2 class="lance">'+(p.m?moveTag(p.m)+(g?mark(g.k):''):t('Posição inicial|Posición inicial|Starting position'))+'</h2><div id="nota"></div></div>'}
function drawScore(x){let el=$('#nota');if(el)el.innerHTML=x==null?'':'<b>'+(Math.abs(x)>=C.mateBase?'#':fmt(x))+'</b><small>'+scoreWords(x)+'</small>'}
function figRow(){
let on=reviewing(),p=game[idx],m=cur()?.m;$('#figRow').hidden=!on;if(!on)return
let start=!m?t('Posição inicial|Posición inicial|Starting position'):t('Posição depois de |Posición tras |Position after |Позиция после ')+moveTag(m)
html('#figRow','<small class="leg">'+(training?'':m?t('Fig. |Fig. |Fig. |Рис. ')+m.before.split(' ')[5]+'. '+start:start)+'</small><button data-nav="5" title="'+flipTitle()+'">'+ico('flip')+'<span>'+t('Virar|Girar|Flip')+'</span></button>'+bigButton()+'<button id="lookOpen">'+ico('board')+'<span>'+t('Aparência|Apariencia|Appearance')+'</span></button>'+(training?'':'<button id="moreOpen">'+ico('more')+'<span>'+t('Mais|Más|More')+'</span></button>'))}
function moreMenu(){
let ready=!scanning&&!failed
detail(t('Mais|Más|More'),'<div class="gameMore"><button id="playHere" '+(cur().end||scanning?'disabled':'')+'>'+t('Jogar a partir daqui|Jugar desde aquí|Play from here')+'</button><button data-nav="2">'+(timer?t('Pausar a reprodução|Pausar la reproducción|Pause playback|Остановить показ'):t('Reproduzir a partida|Reproducir la partida|Play the game through|Показать партию'))+'</button><button id="fen">'+t('Copiar FEN|Copiar FEN|Copy FEN')+'</button><button id="pgn">'+t('Baixar PGN anotado|Descargar PGN anotado|Download annotated PGN')+'</button><button id="shareImage" '+(ready?'':'disabled')+'>'+t('Baixar imagem|Descargar imagen|Download image')+'</button><button id="infoGame">'+t('Informações da partida|Información de la partida|Game information')+'</button></div><h4>'+t('Motor|Motor|Engine|Движок')+'</h4>'+depthControls()+'<div class="row wrap">'+options('focusSide','Destacar|Destacar|Highlight','Eu,Adversário,Ambos|Yo,Rival,Ambos|Me,Opponent,Both',focusSide)+'</div>')}
// Fecha o Mais antes de a ação do botão rodar.
document.addEventListener('click',e=>{if(e.target.closest('.gameMore button:not(:disabled),#details #deeper:not(:disabled)'))$('#details').close()},true)
function lookPanel(){
let top=$('#details').scrollTop
detail(t('Aparência|Apariencia|Appearance'),'<div class="lookQuick">'+(appearance==='original'?'<h4>'+t('Tema|Tema|Theme')+'</h4><div class="modes">'+[['auto','Sistema|Sistema|System|Система'],['light','Claro|Claro|Light|Светлая'],['dark','Escuro|Oscuro|Dark|Тёмная']].map(([k,n])=>'<button data-qs="'+k+'" aria-pressed="'+(scheme===k)+'" class="'+(scheme===k?'on':'')+'">'+t(n)+'</button>').join('')+'</div>':'')+'<h4>'+t('Tabuleiro|Tablero|Board')+'</h4>'+boardGallery()+'<h4>'+t('Peças|Piezas|Pieces')+'</h4>'+pieceGallery()+'<h4>'+t('Coordenadas|Coordenadas|Coordinates|Координаты')+'</h4><div class="modes">'+t('Dentro,Fora,Ocultas|Dentro,Fuera,Ocultas|Inside,Outside,Hidden|Внутри,Снаружи,Скрыть').split(',').map((n,i)=>'<button data-qc="'+i+'" aria-pressed="'+(coords===i)+'" class="'+(coords===i?'on':'')+'">'+n+'</button>').join('')+'</div><button class="sublinha" id="allLook">'+t('Todas as opções|Todas las opciones|All options|Все настройки')+'</button></div>')
$('#details').scrollTop=top}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(d.hero)heroSource(d.hero)
if(b.id==='moreOpen')moreMenu()
if(b.id==='lookOpen')lookPanel()
if(b.id==='allLook'){$('#details').close();settings();$('#look')?.scrollIntoView({block:'start'})}
if(!b.closest('.lookQuick'))return
if(d.board){if(d.board==='custom'&&boardChoice!=='custom')for(let k in SQUARES)custom[k]=cssColor(SQUARES[k][1]);boardChoice=d.board}
if(d.piece)custom.pieces=d.piece
if(d.qs){scheme=d.qs;chooseLook()}
if(d.qc){coords=+d.qc;$('.board').className='board coord'+coords}
if(d.board||d.piece||d.qs||d.qc){applyTheme();saveTheme();cg.redrawAll();lookPanel();$('.lookQuick [data-'+(d.board?'board="'+d.board:d.piece?'piece="'+d.piece:d.qs?'qs="'+d.qs:'qc="'+d.qc)+'"]')?.focus()}})

// ---------- Páginas do menu: índice de Treinar e ações que ficam dentro de outra página
const trainPlaces=['iniciante','problemas','prevenir','pensar','quintal','aberturas','casas','finais','mates','fischer','clube','desafios','visao','historicas','defesa','armadilhas','cegas','modos','rival']
const areaOf=k=>trainPlaces.includes(k)||['treinar','estudo'].includes(k)?'treinar':['elo','diagnostico','habilidades'].includes(k)?'caderno':k==='novidades'?'config':['livre','editor','noticias'].includes(k)?'partidas':k
// Entrada por objetivo e por tema, antes do índice completo.
function trainGoals(){
let go=(k,n,then)=>'<button data-go="'+k+'"'+(then?" data-then='"+then+"'":'')+'>'+n+'</button>',T=PZ_THEMES()
return '<div class="metas"><h3>'+t('O que você quer melhorar?|¿Qué quieres mejorar?|What do you want to improve?|Что хотите улучшить?')+'</h3><div class="row wrap">'+go('prevenir',t('Parar de perder peças|Dejar de perder piezas|Stop losing pieces|Не терять фигуры'))+go('problemas',t('Ver mais táticas|Ver más táctica|See more tactics|Видеть тактику'),'[data-pz=nivel]')+go('pensar',t('Calcular melhor|Calcular mejor|Calculate better|Лучше считать'),'[data-th=lab]')+go('aberturas',t('Sair bem da abertura|Salir bien de la apertura|Get out of the opening well|Хорошо разыгрывать дебют'))+go('finais',t('Ganhar finais|Ganar finales|Win endgames|Выигрывать эндшпиль'))+go('iniciante',t('Começar do zero|Empezar de cero|Start from scratch|Начать с нуля'))+'</div><label>'+t('Ou escolha um tema de problema|O elige un tema de problema|Or pick a puzzle theme|Или выберите тему задач')+' <select id="themeGo"><option value="">—</option>'+Object.entries(T).map(([k,x])=>'<option value="'+k+'">'+x[0]+'</option>').join('')+'</select></label><button id="themeRun" data-go="problemas" hidden></button>'+'</div>'}
document.addEventListener('change',e=>{if(e.target.id!=='themeGo'||!e.target.value)return;let b=$('#themeRun');b.dataset.then='[data-pztheme='+e.target.value+']';b.click()})
function trainIndex(){
let place=k=>{let [,n,w]=PLACES()[k];return [k,n,w]},row=([k,n,w,then])=>'<button data-go="'+k+'"'+(then?" data-then='"+then+"'":'')+'>'+trainIcon(k,then)+'<b>'+n+'</b>'+(w?'<small>'+w+'</small>':'')+'<i class="vai" aria-hidden="true">→</i></button>'
let groups=[
[t('Dos seus erros|De tus errores|From your mistakes|Из ваших ошибок'),place('quintal'),place('defesa'),place('prevenir'),place('pensar'),
['pensar',t('Laboratório de cálculo|Laboratorio de cálculo|Calculation lab|Лаборатория расчёта'),t('Calcule a linha inteira sem mexer as peças|Calcula la línea entera sin mover las piezas|Calculate the whole line without moving the pieces|Рассчитайте весь вариант, не двигая фигур'),'[data-th=lab]'],
['pensar',t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'),t('Julgue a posição antes do motor|Juzga la posición antes que el motor|Judge the position before the engine does|Оцените позицию раньше движка'),'[data-th=nota]'],
['pensar',t('Minha análise de uma partida|Mi análisis de una partida|My own game analysis|Мой разбор партии'),t('O motor fica calado até você responder|El motor calla hasta que respondas|The engine stays quiet until you answer|Движок молчит, пока вы не ответите'),'#thMine']],
[pzTitle(),place('modos'),['problemas',t('Problema do dia|Problema del día|Puzzle of the day|Задача дня'),t('Um por dia, sem gastar vida|Uno al día, sin gastar vidas|One a day, no heart spent|Одна в день, без потери жизни'),'[data-pz=dia]'],
['problemas',t('Dezesseis temas|Dieciséis temas|Sixteen themes|Шестнадцать тем'),t('Mate, garfo, cravada, finais e outros|Mate, doble, clavada, finales y otros|Mates, forks, pins, endgames and more|Мат, вилка, связка, эндшпиль и другие')],
['problemas',t('Subir de nível|Subir de nivel|Level up|Рост уровня'),t('Com nota própria e cinco vidas por dia|Con nota propia y cinco vidas al día|With its own rating and five hearts a day|Со своим рейтингом и пятью жизнями в день'),'[data-pz=nivel]'],
['problemas',t('Revisar os que errei|Repasar los que fallé|Review the ones I missed|Повторить ошибки'),'','[data-pz=rever]']],
[t('Aberturas|Aperturas|Openings'),place('aberturas'),place('armadilhas'),place('rival'),['aberturas',t('Meu repertório|Mi repertorio|My repertoire|Мой репертуар'),t('Árvore, favoritas, teste final e medalhas|Árbol, favoritas, prueba final y medallas|Tree, favorites, final test and medals|Дерево, избранное, итоговый тест и медали'),'[data-rep=casa]'],
['aberturas',t('Explorar minhas partidas|Explorar mis partidas|Explore my games|Мои партии по дебютам'),t('Onde você sai da teoria|Dónde sales de la teoría|Where you leave theory|Где вы выходите из теории'),'#openExplore']],
[t('Finais|Finales|Endgames|Эндшпиль'),place('finais'),place('mates')],
[t('Mestres|Maestros|Masters|Мастера'),place('historicas'),...(fischerOn()?[place('fischer')]:[])],
[t('Jogar|Jugar|Play|Играть'),place('clube'),place('desafios')],
[t('Base|Base|Basics|Основы'),place('visao'),place('cegas'),place('iniciante'),['iniciante',t('Descobrir o meu nível|Descubrir mi nivel|Find my level|Узнать мой уровень'),'','[data-beg=diag]'],place('casas'),['casas',t('Reconstruir posição|Reconstruir posición|Rebuild a position|Восстановить позицию'),'','#memoryStart']]]
return srCard()+'<section class="stCard"><button class="main" data-go="estudo">'+stTitle()+'</button><p>'+PLACES().estudo[2]+'</p></section>'+trainGoals()+'<div class="places indice comIcone">'+groups.map(([n,...l])=>'<section><h3>'+n+'</h3><div>'+l.map(row).join('')+'</div></section>').join('')+'</div>'}
// goRun muda a cada saída: um atalho antigo não abre nada na visita seguinte à mesma página.
let goAfter=null,goRun=0
function followStep(k){
if(goAfter?.[0]!==k)return
let [,q]=goAfter,run=goRun,end=Date.now()+6000;goAfter=null
let look=()=>{if(run!==goRun||k==='livre'?!free:spot!==k)return;let b=$(q);if(b&&b.tagName!=='BUTTON')return showStep(b);if(b&&!b.disabled)return pressIt(b);if(b&&Date.now()>end-5400)return showStep(b.closest('.step')||b);if(Date.now()<end)setTimeout(look,60)};look()}
// Seção sem nada para abrir: a página para nela, com o foco.
function showStep(el){el.scrollIntoView({block:'start'});el.tabIndex=-1;el.focus({preventScroll:true})}
const boardLinks=()=>'<div class="tools3">'+[['livre',freeTitle()],['livre',t('Jogar contra o motor|Jugar contra el motor|Play the engine'),'#playHere'],['editor',editTitle()],['noticias',nwTitle()]].map(([k,n,then])=>'<button class="sublinha" data-go="'+k+'"'+(then?' data-then="'+then+'"':'')+'>'+n+'</button>').join('')+'</div>'
