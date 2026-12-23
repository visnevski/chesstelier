// ---------- Navegação: logo que volta ao início e botões de lance que repetem enquanto pressionados
const homeLabel=()=>t('Voltar à tela inicial|Volver a la pantalla de inicio|Back to the home screen')
function logoLabel(){let el=$('#goHome');el.title=homeLabel();el.setAttribute('aria-label',homeLabel())}
function busyWith(){
if(home)return ''
if(match)return t('A partida contra o motor está em andamento.|La partida contra el motor está en curso.|Your game against the engine is in progress.')
if(drill)return t('O treino está em andamento. As respostas já dadas ficam salvas.|El entrenamiento está en curso. Las respuestas ya dadas quedan guardadas.|Practice is in progress. Answers already given are saved.')
if(lesson&&!lesson.over)return t('A linha de abertura ainda não terminou.|La línea de apertura aún no terminó.|The opening line is not finished yet.')
if(training)return t('A revisão de erros está em andamento.|La revisión de errores está en curso.|Your mistake review is in progress.')
if(scanning&&!failed)return t('A análise está em andamento e será cancelada.|El análisis está en curso y se cancelará.|The analysis is in progress and will be cancelled.')
if(verifying&&!deepDone)return t('O resultado está pronto, mas a conferência final ainda está em andamento.|El resultado está listo, pero la verificación final sigue en curso.|The result is ready, but the final check is still running.')
return ''}
function leaveForHome(){raceEnd(false);for(let d of document.querySelectorAll('dialog[open]'))d.close();if(deepDone)conclude();entrance()}
function goHome(to=''){
wanted=to
if(home)return arrive('inicio')
raceEnd()
let why=busyWith()
if(!why)return leaveForHome()
let place=to&&to!=='inicio'&&PLACES()[to]?.[1]
detail(place?t('Sair para |¿Salir a |Leave for |Перейти в раздел ')+place+'?':t('Sair para a tela inicial?|¿Salir a la pantalla de inicio?|Leave for the home screen?'),'<p>'+why+'</p><div class="row"><button class="main" id="leaveYes">'+t('Sair|Salir|Leave')+'</button><button id="leaveNo">'+t('Continuar aqui|Seguir aquí|Stay here')+'</button></div>')
$('#leaveNo').focus()}
$('#goHome').addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();goHome()})
document.addEventListener('click',e=>{
let id=e.target.closest('button')?.id
if(id==='leaveYes'){let k=wanted;leaveForHome();if(k)arrive(k)}
if(id==='leaveNo')$('#details').close()})
// O botão voltar do navegador sai da partida para a tela inicial, com a mesma pergunta.
function markPlace(){if(!history.state?.paw)history.pushState({paw:1},'')}
addEventListener('popstate',()=>{
if(history.state?.paw)return
if(home)return spot?arrive('inicio'):history.back()
if(busyWith()){markPlace();goHome()}else leaveForHome()})

// Um só contador para botão e teclado. Enquanto corre, só tabuleiro, lista, gráfico e relógios mudam.
let race=null,raceTimer,settleTimer,swallow=0
const racing=()=>!!race?.on
const raceStops=dir=>free?dir>0?branch.length>=free.line.length:!branch.length:dir>0?branch.length>0||idx>=moves.length:!branch.length&&idx<=0
function raceStart(dir,source){
raceEnd()
if(home||match||drill||editing||lesson||!free&&game.length<2)return
race={dir,source,on:false,n:0}
raceTimer=setTimeout(raceStep,C.holdMs)}
function raceStep(){
let r=race
if(!r)return
if(home||match||drill||editing||$('dialog[open]')||raceStops(r.dir))return raceEnd()
if(!r.on){
r.on=true;clearTimeout(settleTimer);raceSettling=false;stop();hush();pendingSound=null;lastAttempt=attempt=cycle=null;training=shown=wrong=solved=false
document.body.classList.add('racing');cg.set({animation:{enabled:false},movable:{color:undefined,dests:new Map()}});cg.setAutoShapes([]);html('#badge','')}
if(free)branch=free.line.slice(0,branch.length+r.dir);else if(r.dir<0&&branch.length)branch.pop();else{branch=[];idx+=r.dir}
raceDraw()
if(raceStops(r.dir))return raceEnd()
raceTimer=setTimeout(raceStep,Math.max(C.raceFast,C.raceSlow-4*r.n++))}
function raceDraw(){
let p=cur(),c=new Chess(p.fen),x=v(p),percent=x==null?50:Math.min(95,Math.max(5,win(x)))
cg.set({fen:p.fen,turnColor:side(c.turn()),check:c.inCheck(),lastMove:p.m?[p.m.from,p.m.to]:undefined})
$('.bar div').style.height=percent+'%';$('.bar span').textContent=x==null?'·':Math.abs(x)>C.mateThreshold?fmt(Math.abs(x)):(Math.abs(x)/100).toFixed(1)
if($('#chartTitle .mint'))$('#chartTitle .mint').textContent=fmt(x)
if(free){$('.freeLine .on')?.classList.remove('on');let on=$('.freeLine [data-free="'+branch.length+'"]');on?.classList.add('on');on?.scrollIntoView({block:'nearest'});return}
$('#graph svg path:last-child')?.setAttribute('d','M'+1000*idx/moves.length+' 0v100')
for(let w of ['w','b']){let el=$(((w=='w')!=flip?'#botP':'#topP')+' .clock');if(el&&timed){let tm=game[idx].m?.times[w]??(!game[idx].m&&/^\d+/.test(h.TimeControl)?parseInt(h.TimeControl):null);el.innerHTML=ico('clock')+clock(tm);el.classList.toggle('low',tm!=null&&tm<parseInt(h.TimeControl)*C.lowClockFraction)}}
$('.turn .on')?.classList.remove('on')
let on=$('.turn [data-i="'+idx+'"]');if(on){on.classList.add('on');if(!tab){let box=$('.scroll');box.scrollTop=on.offsetTop-box.clientHeight/2+20}}}
// Para de andar já; comentário, motor, voz e o som do lance final só depois de uma pausa curta.
function raceEnd(settleNow=true){
clearTimeout(raceTimer)
let was=racing();race=null
if(!was)return
clearTimeout(settleTimer)
cg.set({animation:{enabled:!calm()}})
document.body.classList.remove('racing')
if(settleNow){raceSettling=true;settleTimer=setTimeout(raceSettle,C.settleMs)}else raceSettling=false}
let raceSettling=false
function raceSettle(){clearTimeout(settleTimer);if(!raceSettling)return;raceSettling=false;if(home)return;render();moveFeedback(cur(),{jump:true})}
const navButton=e=>e.target.closest?.('nav [data-nav="1"],nav [data-nav="3"]')
document.addEventListener('pointerdown',e=>{
swallow=0
let b=navButton(e);if(!b||e.button||!e.isPrimary)return
raceStart(b.dataset.nav==='3'?1:-1,'pointer')},true)
function releasePointer(){if(race?.source!=='pointer')return;if(race.on)swallow=window.performance.now()+400;raceEnd()}
for(let n of ['pointerup','pointercancel'])addEventListener(n,releasePointer,true)
document.addEventListener('pointermove',e=>{
if(race?.source!=='pointer')return
let b=$('nav [data-nav="'+(race.dir>0?3:1)+'"]')?.getBoundingClientRect()
if(!b||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)releasePointer()},true)
document.addEventListener('click',e=>{if(swallow>window.performance.now()&&e.detail){swallow=0;if(navButton(e)){e.stopPropagation();e.preventDefault()}}},true)
document.addEventListener('contextmenu',e=>{if(e.target.closest('nav'))e.preventDefault()})
addEventListener('keyup',e=>{if(race&&race.source===e.key)raceEnd()},true)
addEventListener('blur',()=>raceEnd());document.addEventListener('visibilitychange',()=>{if(document.hidden)raceEnd()})
