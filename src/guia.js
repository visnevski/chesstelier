// ---------- Idioma: escolha manual > ?lang= > salvo automaticamente > navegador
const LANGS=['pt','es','en','ru'],LANG_NAMES=['Português','Español','English','Русский']
const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},kept=k=>{try{return localStorage.getItem(k)}catch{return null}}
let langUnknown=false,langBarOpen=false
// quem já tinha dados antes desta versão não é primeira visita: não recebe os guias sozinho
if(!kept('paw.guide.home')&&(kept('paw.appearance')!==null||kept('paw.cc')!==null||kept('paw.li')!==null)){keep('paw.guide.home','1');keep('paw.guide.game','1')}
{
const code=s=>LANGS.indexOf(String(s||'').toLowerCase().split(/[-_]/)[0]),saved=code(kept('paw.lang')),by=kept('paw.langBy'),url=code(new URLSearchParams(location.search).get('lang'))
if(saved>=0&&by==='manual')lang=saved
else if(url>=0){lang=url;keep('paw.lang',LANGS[lang]);keep('paw.langBy','url')}
else if(saved>=0){lang=saved;langBarOpen=by==='auto'&&!kept('paw.langBar')}
else{
let found=[...(navigator.languages?.length?navigator.languages:[navigator.language])].map(code).find(i=>i>=0)
if(found===undefined){lang=2;langUnknown=true}
else{lang=found;langBarOpen=true;keep('paw.lang',LANGS[lang]);keep('paw.langBy','auto')}}
$('#lang').selectedIndex=lang;if(!new URLSearchParams(location.search).get('game'))document.body.classList.add('barSeen')}
function setLang(i,by='manual'){
lang=i;langUnknown=false;langBarOpen=false;keep('paw.lang',LANGS[i]);keep('paw.langBy',by);keep('paw.langBar','1')
$('#lang').selectedIndex=i;language();if(home)onlineForm();else paint()
if(spot)arrive(spot);else if($('#settings').open)settings()
drawGuide()}
function langLabels(){
$('#langCode').textContent=LANGS[lang].toUpperCase();$('#langBar').hidden=!langBarOpen
if(langBarOpen)html('#langBar','<span>'+t('Detectamos português.|Detectamos español.|We detected English.')+'</span>'+LANGS.map((_,i)=>i).filter(i=>i!==lang).map(i=>'<button data-lang="'+i+'" lang="'+LANGS[i]+'">'+LANG_NAMES[i]+'</button>').join('')+'<button id="langBarClose" aria-label="'+t('Fechar|Cerrar|Close')+'">×</button>')}
function pickLang(){
html('#langPick','<h2><span lang="pt">Escolha o idioma</span><span lang="es">Elige el idioma</span><span lang="en">Choose your language</span><span lang="ru">Выберите язык</span></h2>'+LANG_NAMES.map((n,i)=>'<button data-lang="'+i+'" lang="'+LANGS[i]+'">'+n+'</button>').join(''))
$('#langPick').showModal()}
$('#langPick').oncancel=e=>{e.preventDefault();$('#langPick').close();setLang(2,'auto');autoGuide()}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.dataset.lang){let picked=$('#langPick').open;if(picked)$('#langPick').close();setLang(+b.dataset.lang);if(picked)autoGuide()}
if(b.id==='langBarClose'){langBarOpen=false;keep('paw.langBar','1');langLabels();placeGuide()}
if(b.id==='guideHome'){$('#details').close();if(!home)entrance();closePage();startGuide('home',true)}
if(b.id==='guideGame'){$('#details').close();startGuide('game',true)}})

// ---------- Guias: balão não modal que aponta para os elementos reais
const GUIDES={
home:[
{on:['#sources','#online label:not([hidden]) input[data-site]','#search'],text:'1. Busque: digite seu nick do Chess.com ou Lichess, ou cole um PGN.|1. Busca: escribe tu usuario de Chess.com o Lichess, o pega un PGN.|1. Find: type your Chess.com or Lichess username, or paste a PGN.'},
{on:['#results h3.day','#results [data-game]'],empty:'#results',text:'2. Analise: clique numa partida. A análise roda no seu navegador e fica guardada aqui.|2. Analiza: haz clic en una partida. El análisis se ejecuta en tu navegador y queda guardado aquí.|2. Analyze: click a game. The analysis runs in your browser and is kept here.'},
{on:['#menu #yard','#menu #openings','#dock [data-go=treinar]'],text:'3. Treine: o Quintal usa os seus próprios erros, e o treino de aberturas, as linhas que você joga.|3. Entrena: el Patio usa tus propios errores, y el entrenamiento de aperturas, las líneas que juegas.|3. Practice: the Yard uses your own mistakes, and opening practice uses the lines you play.'},
{on:['#menu #homeSettings','#dock [data-go=mais]'],text:'Em Configurações ficam suas contas, o backup, a instalação como app, os sons e a aparência.|En Configuración están tus cuentas, la copia de seguridad, la instalación como app, los sonidos y la apariencia.|Settings holds your accounts, backup, app install, sounds and appearance.'}],
game:[
{on:['.summary .accuracy','.summary .rating'],text:'A precisão e o rating provisórios podem mudar. “Refinando” significa que o motor está conferindo lances duvidosos.|La precisión y el rating provisionales pueden cambiar. “Afinando” significa que el motor está revisando jugadas dudosas.|Provisional accuracy and rating can change. “Refining” means the engine is double-checking uncertain moves.'},
{on:['[data-tab="0"]','[data-tab="2"]'],text:'Em Análise, veja os lances e as melhores linhas. Em Insights, as fases, os momentos críticos e o tempo.|En Análisis, mira las jugadas y las mejores líneas. En Insights, las fases, los momentos críticos y el tiempo.|Analysis shows the moves and best lines. Insights shows phases, critical moments and time.'},
{on:['#graph'],text:'O gráfico mostra quem estava melhor. Clique num ponto para ir até o lance.|El gráfico muestra quién estaba mejor. Haz clic en un punto para ir a la jugada.|The graph shows who was better. Click a point to jump to that move.'},
{on:['#startReview','#train'],text:'Comece a revisão lance a lance ou pratique em Rever meus erros.|Empieza la revisión jugada a jugada o practica con tus errores.|Start the move-by-move review, or practice your own mistakes.'}]}
let guide=null
// O guia da partida fala do resumo; nestas telas ele trocaria a aba e pararia o motor.
const noGameGuide=()=>!!(match||free||editing||lesson||drill)
function autoGuide(){setTimeout(()=>{
let k=home?'home':'game';if(guide||spot||homeTab==='plano'&&home||langUnknown||noGameGuide()||kept('paw.guide.'+k)||document.querySelector('dialog[open]:not(.asPage)'))return
startGuide(k)},300)}
function startGuide(name,focus=false){
keep('paw.guide.'+name,'1');closeGuide()
if(name==='game'&&tab!==1){tab=1;if(training)go(idx);else paint(true)}
if(name==='home'){if(fonte==='pgn')setSource(activeSite);if(homeTab!=='partidas')setHomeTab('partidas');pickList('recentes')}
guide={name,step:0,games:!!$('#results [data-game]'),timer:setInterval(placeGuide,200)};drawGuide(focus)}
function closeGuide(){
if(!guide)return
clearInterval(guide.timer);guide=null;$('#guide').hidden=$('#guideRing').hidden=true;delete document.body.dataset.guide}
function drawGuide(focus=false){
if(!guide)return
let steps=GUIDES[guide.name],i=guide.step,last=i===steps.length-1
if(guide.name==='home'&&i===1)document.body.dataset.guide='list';else delete document.body.dataset.guide
$('#results').dataset.hint=t('Suas partidas aparecem aqui|Tus partidas aparecen aquí|Your games show up here')
$('#guide').hidden=false;$('#guide').setAttribute('aria-label',t('Guia|Guía|Guide'))
html('#guideText','<small>'+(i+1)+' / '+steps.length+'</small><p>'+t(steps[i].text)+'</p>')
html('#guideButtons','<button data-guide="skip">'+(last?t('Fechar|Cerrar|Close'):t('Pular|Omitir|Skip'))+'</button><span class="sp"></span>'+(i?'<button data-guide="back">'+t('Voltar|Atrás|Back')+'</button>':'')+(last?'':'<button class="main" data-guide="next">'+t('Próximo|Siguiente|Next')+'</button>'))
showTarget();placeGuide();if(focus)($('#guide [data-guide=next]')||$('#guide [data-guide=skip]')).focus({preventScroll:true})}
// Navegadores sem checkVisibility também precisam posicionar o guia na primeira visita.
const guideVisible=e=>e&&(e.checkVisibility?.()??e.getClientRects().length>0)
function guideTargets(){
let s=GUIDES[guide.name][guide.step],seen=s.on.map(q=>$(q)).filter(guideVisible)
return seen.length?seen:[s.empty&&$(s.empty)].filter(guideVisible)}
function guideRect(){
let r=guideTargets().map(e=>e.getBoundingClientRect());if(!r.length)return null
let x=Math.min(...r.map(a=>a.left)),y=Math.min(...r.map(a=>a.top));return {x,y,w:Math.max(...r.map(a=>a.right))-x,h:Math.max(...r.map(a=>a.bottom))-y}}
// rola o mínimo para caber o alvo e o balão
function guideTop(){
if(home)return langBarOpen?$('#langBar').offsetHeight:0
return $('#working').offsetHeight}
function showTarget(){
let els=guideTargets();if(!els.length)return
let box=els[0].closest('.scroll');if(box&&box.scrollHeight>box.clientHeight){let a=els[0].getBoundingClientRect(),b=box.getBoundingClientRect();if(a.top<b.top||els.at(-1).getBoundingClientRect().bottom>b.bottom)box.scrollTop+=a.top-b.top-12}
let r=guideRect(),bar=guideTop(),need=$('#guide').offsetHeight+30,top=bar+10,view=innerHeight-(innerWidth<881?$('nav')?.offsetHeight||0:0)
if(innerWidth>=881){if(r.y<top)scrollBy(0,r.y-top);else if(r.y+r.h>innerHeight-10)scrollBy(0,r.y+r.h-innerHeight+10);return}
if(r.y<top||r.y+r.h>view||r.y+r.h+need>view&&r.y-need<top)scrollBy(0,r.y-top)}
function placeGuide(){
if(!guide)return
if(home!==(guide.name==='home')||match)return closeGuide()
let el=$('#guide'),ring=$('#guideRing'),r=guideRect(),hidden=!!document.querySelector('dialog[open]:not(.asPage)')
el.style.visibility=ring.style.visibility=hidden?'hidden':'visible'
if(guide.name==='home'&&guide.step===0&&!guide.games&&$('#results [data-game]')){guide.games=true;guide.step=1;return drawGuide()}
let w=el.offsetWidth,h=el.offsetHeight,W=document.documentElement.clientWidth,H=innerHeight,gap=16
ring.hidden=!r
if(!r){el.dataset.side='none';el.style.left=(W-w)/2+'px';el.style.top=H-h-12+'px';return}
Object.assign(ring.style,{left:r.x-6+'px',top:r.y-6+'px',width:r.w+12+'px',height:r.h+12+'px'})
let cx=r.x+r.w/2-w/2,cy=r.y+r.h/2-h/2,spots={right:[r.x+r.w+gap,cy],left:[r.x-w-gap,cy],below:[cx,r.y+r.h+gap],above:[cx,r.y-h-gap]},best=null
for(let side of W>=881?['right','left','below','above']:['below','above']){
let [x,y]=spots[side];x=clamp(x,8,Math.max(8,W-w-8));y=clamp(y,Math.min(8+guideTop(),Math.max(8,H-h-8)),Math.max(8,H-h-8))
let over=Math.max(0,Math.min(x+w,r.x+r.w+6)-Math.max(x,r.x-6))*Math.max(0,Math.min(y+h,r.y+r.h+6)-Math.max(y,r.y-6))
if(!best||over<best.over)best={side,x,y,over}}
el.dataset.side=best.over?'none':best.side;el.style.left=best.x+'px';el.style.top=best.y+'px'
el.style.setProperty('--ax',clamp(r.x+r.w/2-best.x,22,w-22)+'px');el.style.setProperty('--ay',clamp(r.y+r.h/2-best.y,22,h-22)+'px')}
$('#guide').onclick=e=>{
let a=e.target.closest('[data-guide]')?.dataset.guide;if(!a||!guide)return
if(a==='skip')return closeGuide()
guide.step+=a==='next'?1:-1;drawGuide(true)}
// teclas usadas dentro do balão não podem virar atalhos do tabuleiro
$('#guide').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide&&!document.querySelector('dialog[open]:not(.asPage)')){e.preventDefault();e.stopPropagation();closeGuide()}},true)
addEventListener('scroll',placeGuide,{capture:true,passive:true});addEventListener('resize',()=>{if(guide){showTarget();placeGuide()}})
function guideButtons(){
return '<div class="row wrap" id="guides"><button class="main" id="guideHome">'+t('Guia da tela inicial|Guía de la pantalla inicial|Home screen guide')+'</button><button class="main" id="guideGame" '+(home||noGameGuide()?'disabled':'')+'>'+t('Guia da partida|Guía de la partida|Game guide')+'</button></div>'+(home?'<p class="mut">'+t('Abra uma partida para ver o guia da partida.|Abre una partida para ver la guía de la partida.|Open a game to see the game guide.')+'</p>':'')}
const tips=()=>'<h4>'+t('Dicas rápidas|Consejos rápidos|Quick tips')+'</h4><ul class="plain">'+t('Segure o botão ou a seta de próximo lance para avançar rápido.;Faça um backup antes de trocar de aparelho ou limpar o navegador: Configurações, Meus dados.;Para instalar como app: Configurações, Adicionar à tela inicial.;Em Minhas contas, adicione seus nicks para as partidas entrarem no Caderno e nos treinos.|Mantén pulsado el botón o la flecha de siguiente jugada para avanzar rápido.;Haz una copia de seguridad antes de cambiar de dispositivo o limpiar el navegador: Configuración, Mis datos.;Para instalar como app: Configuración, Añadir a la pantalla de inicio.;En Mis cuentas, añade tus usuarios para que las partidas cuenten en el Cuaderno y los entrenamientos.|Hold the next-move button or arrow key to fast-forward.;Make a backup before changing devices or clearing your browser: Settings, My data.;To install as an app: Settings, Add to Home Screen.;In My accounts, add your usernames so your games count in the Notebook and practice.').split(';').map(x=>'<li>'+x+'</li>').join('')+'</ul>'
