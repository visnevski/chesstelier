// Parceiro de clube: joga como pessoas de uma faixa de rating. Redes originais do projeto Maia (GPL-3), rodando só neste aparelho.
const clubName=()=>t('Parceiro de clube|Compañero de club|Club partner|Клубный партнёр')
let clbNets={}
const clbLoad=n=>clbNets[n]??=(async()=>{
let url='leitor/clube/maia-'+n+'.pb.gz',box=null,raw;try{box=await caches.open('paw-clube-1')}catch{}
let hit=await box?.match(url);if(hit)raw=new Uint8Array(await hit.arrayBuffer())
// O motor completo pode estar baixando ao mesmo tempo: prioridade alta e até três tentativas.
else for(let k=0;;k++)try{let r=await fetch(url,{priority:'high'});if(!r.ok)throw Error('rede '+r.status);raw=new Uint8Array(await r.arrayBuffer());await box?.put(url,new Response(raw)).catch(()=>{});break}catch(e){if(k>1)throw e;await new Promise(r=>setTimeout(r,700*(k+1)))}
// Alguns servidores já entregam o arquivo aberto.
if(raw[0]===31&&raw[1]===139)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
return clbParse(raw)})().catch(e=>{delete clbNets[n];throw e})
// Com o Fischer desligado em Ajustes, o nível 2800 continua, com outro nome e sem o livro dele.
const clbPlain=x=>x.livro&&!fischerOn(),clbName=n=>{let x=clbOf(n);return clbPlain(x)?t('Relâmpago|Relámpago|Lightning|Молния'):t(x.name)},clbAbout=x=>clbPlain(x)?t('Ataca com precisão e quase não erra.|Ataca con precisión y casi no falla.|Attacks precisely and rarely errs.|Атакует точно и почти не ошибается.'):t(x.about)
// O nível do Fischer aparece com o mesmo número do bot dele; por dentro, continua guardado como 2800.
const clbShow=n=>{let x=clbOf(n);return x.livro&&fischerOn()?FI_ELO:x.n}
const clbTrain=()=>kept('paw.clubeBarra')==='1'
async function clubMove(a,token){
let c=a.c,x=clbOf(a.level),start=window.performance.now(),u,legal=c.moves({verbose:true}).map(m=>m.from+m.to+(m.promotion||''))
if(legal.length===1)u=legal[0]
else if(x.net){let net=await clbLoad(x.net),l=clbMoves(net,[...c.history({verbose:true}).map(m=>m.before),c.fen()].slice(-9),legal);let st=a.estilo;if(st==='aberturas')u=clbBookMove(c);if(st==='rival')u=rvBookMove(c);if(!u&&CLB_STYLES[st])u=clbStyled(clbRows(c,l,x),x,st);if(!u){if(x.guarda)l=clbGuard(c,l,x,Chess);u=clbTemper(l,x)}}
else{u=x.livro&&fischerOn()?fischerBookMove(c):null
if(!u){let w=pool[0]||createWorker();await w.ready;if(match!==a)return null
w.postMessage('setoption name Skill Level value '+C.skillMax);w.postMessage('setoption name UCI_LimitStrength value '+!!x.elo);if(x.elo)w.postMessage('setoption name UCI_Elo value '+x.elo)
let r=await compute(w,{...cur(),limite:x.nodes},0,1,full&&!x.nodes?threads:1,token,null,x.ms);if(match!==a||!r)return null;u=r.lines[0].seq[0]}}
let wait=(calm()?150:650)-(window.performance.now()-start);if(wait>0)await new Promise(r=>setTimeout(r,wait));return u}
// ---------- Modo treino: a barra acompanha a partida. Mede a posição, sem dizer o lance.
async function clbWatch(a,token){
let p=cur();if(!a.treino||a.seen===p.fen||p.end)return
let w=pool[0]||createWorker();await w.ready;if(match!==a||token!==version)return
w.postMessage('setoption name UCI_LimitStrength value false');w.postMessage('setoption name Skill Level value '+C.skillMax)
let r=await compute(w,{fen:p.fen},0,1,full?threads:1,token,null,350);if(match!==a||!r)return
let v=r.lines[0].v,mine=x=>a.side==='w'?win(x):100-win(x),was=a.bar;a.seen=p.fen;a.bar=v
if(p.m?.color===a.side)a.fell=was!=null&&mine(was)-mine(v)>=12
updateLive();let e=$('#clbFell');if(e){e.hidden=!a.fell;e.textContent=clbFellText()}}
const clbFellText=()=>t('A barra caiu depois do seu lance. O que o adversário pode fazer agora?|La barra cayó tras tu jugada. ¿Qué puede hacer ahora el rival?|The bar dropped after your move. What can your opponent do now?|После вашего хода шкала упала. Что теперь может соперник?')
const clbBarButton=()=>match?.bot==='clube'?'<button data-clb="barra" aria-pressed="'+!!match.treino+'">'+(match.treino?t('Esconder a barra|Ocultar la barra|Hide the bar|Скрыть шкалу'):t('Mostrar a barra|Mostrar la barra|Show the bar|Показать шкалу'))+'</button>':''
const clubLevel=()=>{let k=+kept('paw.clube');if(k)return clbOf(k).n;if(beg?.level===0)return 100;let r=pz?.n?pz.r:kept('paw.nivel')==='pulou'||!pz?1200:pz.r;return clbOf(r).n}
let clbAt=0
const clbGroups=()=>[[t('Começando|Empezando|Starting out|Начало'),100,500],[t('Pegando o jeito|Tomando el ritmo|Getting the hang of it|Осваиваюсь'),700,1200],[t('Jogador de clube|Jugador de club|Club player|Клубный игрок'),1500,2000],[t('Muito forte|Muy fuerte|Very strong|Очень сильный'),2200,3000],[t('Além dos humanos|Más allá de los humanos|Beyond humans|Сильнее людей'),3200,4000]]
const clbPicked=()=>{let x=clbOf(clbAt);return '<b class="clbNum">'+clbShow(x.n)+'</b><div><strong>'+clbName(x.n)+'</strong><p>'+clbAbout(x)+'</p></div>'}
// page: página própria, vinda de Treinar. Durante uma partida, abre como janela.
function chooseClub(page){
clbAt=clubLevel();let here=!page&&!home&&cur().fen!==START&&!cur().end
let body='<div class="clbTop"><div id="clbPick" class="clbPick" aria-live="polite">'+clbPicked()+'</div><p class="row clbRow"><label>'+t('Você joga de|Juegas con|You play|Вы играете')+' <select id="playSide"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select></label><label class="clbTreino"><input type="checkbox" role="switch" id="clbTreino" '+(clbTrain()?'checked':'')+'> '+t('Modo treino: mostrar a barra de avaliação|Modo entrenamiento: mostrar la barra de evaluación|Training mode: show the evaluation bar|Режим тренировки: показывать шкалу оценки')+'</label></p>'+clbStyleField()+'<div class="gameMenu"><button class="main" data-clb="nova">'+t('Nova partida|Nueva partida|New game|Новая партия')+'</button>'+(here?'<button data-clb="aqui">'+t('Continuar desta posição|Continuar desde esta posición|Continue from this position|Продолжить с этой позиции')+'</button>':'')+'</div><p id="clbMsg" role="status"></p></div><div id="clbLevel">'+clbGroups().map(([name,a,z])=>'<section><h4>'+name+'</h4><div class="clbGrid">'+CLB.filter(x=>x.n>=a&&x.n<=z).map(x=>'<button data-nivel="'+x.n+'" aria-pressed="'+(x.n===clbAt)+'"><b>'+clbShow(x.n)+'</b><span>'+clbName(x.n)+'</span></button>').join('')+'</div></section>').join('')+'</div><p class="mut">'+t('Os números são estimativas, não rating oficial. Até 1800, cada nível escolhe entre lances que pessoas jogaram no Lichess (redes do projeto Maia) e baixa cerca de 1,3 MB uma vez. Acima disso joga o Stockfish; na primeira vez, o motor baixa inteiro.|Los números son estimaciones, no un rating oficial. Hasta 1800, cada nivel elige entre jugadas que personas hicieron en Lichess (redes del proyecto Maia) y descarga cerca de 1,3 MB una vez. Por encima juega Stockfish; la primera vez se descarga el motor completo.|The numbers are estimates, not official ratings. Up to 1800, each level picks among moves people played on Lichess (Maia project networks) and downloads about 1.3 MB once. Above that, Stockfish plays; the first time, the full engine is downloaded.|Числа приблизительные, это не официальный рейтинг. До 1800 каждый уровень выбирает из ходов людей на Lichess (сети проекта Maia) и один раз загружает около 1,3 МБ. Выше играет Stockfish; в первый раз движок загружается целиком.')+(fischerOn()?' '+t('Nível 2800: homenagem não oficial a Bobby Fischer.|Nivel 2800: homenaje no oficial a Bobby Fischer.|Level 2800: an unofficial tribute to Bobby Fischer.|Уровень 2800: неофициальная дань памяти Бобби Фишеру.'):'')+'</p>'
if(page)sheet('clube',clubName(),body);else detail(clubName(),body)
clbStyleSync()
if(here)$('#playSide').value=cur().fen.split(' ')[1]}
document.addEventListener('click',e=>{let b=e.target.closest('[data-nivel]');if(!b)return
clbAt=+b.dataset.nivel;for(let x of document.querySelectorAll('[data-nivel]'))x.setAttribute('aria-pressed',x===b);html('#clbPick',clbPicked());$('#clbMsg').textContent='';clbStyleSync()})
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-clb]');if(!b)return
if(b.dataset.clb==='abre')return chooseClub()
if(b.dataset.clb==='barra'){match.treino=!match.treino;keep('paw.clubeBarra',match.treino?'1':'0');paint();return pump()}
let level=clbAt,x=clbOf(level),side=$('#playSide').value,treino=$('#clbTreino').checked,fresh=b.dataset.clb==='nova',estilo=x.net?$('#clbStyle').value:'';if(x.net)keep('paw.clubeEstilo',estilo);keep('paw.clube',String(level));keep('paw.clubeBarra',treino?'1':'0')
// Baixa o nível antes de abrir o tabuleiro: depois, o motor completo disputaria a rede.
let word=b.textContent,run=goRun,all=document.querySelectorAll('[data-clb]');for(let x of all)x.disabled=true;$('#clbMsg').textContent='';b.textContent=t('Baixando o nível…|Descargando el nivel…|Downloading the level…|Загрузка уровня…')
try{if(x.net)await clbLoad(x.net)}catch{if(b.isConnected){for(let x of all)x.disabled=false;b.textContent=word;$('#clbMsg').textContent=t('Não deu para baixar este nível. Confira a internet e tente de novo.|No se pudo descargar este nivel. Revisa la conexión e inténtalo de nuevo.|This level could not be downloaded. Check your connection and try again.|Не удалось загрузить уровень. Проверьте интернет и попробуйте ещё раз.')}return}
if(estilo==='fraquezas'){let w=await clbWeakest();estilo=w?.style||'';if(b.isConnected)toast(w?t('Seu ponto mais baixo: |Tu punto más bajo: |Your lowest skill: |Ваш слабый навык: ')+w.skill+'. '+t('Estilo |Estilo |Style: |Стиль: ')+clbStyleName(estilo).toLowerCase()+'.':t('Ainda não há dados para achar o seu ponto fraco. Estilo natural.|Aún no hay datos para hallar tu punto débil. Estilo natural.|Not enough data to find your weak spot yet. Natural style.|Пока мало данных, чтобы найти слабое место. Обычный стиль.'))}
if(!b.isConnected||!$('#details').open||run!==goRun)return
$('#details').close()
if(fresh){closePage();openFree({side})}
startMatch({level,side,bot:'clube',solta:fresh,treino,estilo})})
