// A ajuda fechada sai da página: nada de botões repetidos escondidos.
$('#over').addEventListener('close',()=>{if(!$('#over').open)html('#over','')})
// ---------- Rever meus erros: contador, saída sempre à vista e resumo no fim. Só conta a primeira resposta de cada posição.
let quizRun=null
// Altura do menu de baixo no celular: a barra fixa do treino fica logo acima dele.
const barLift=()=>queueMicrotask(()=>document.body.style.setProperty('--dockH',($('#dock')?.offsetHeight||0)+'px'))
const quizLast=()=>!!quizRun&&quizRun.list.at(-1)===idx+1
function quizMark(ok){if(training&&!drill&&quizRun?.list.includes(idx+1)&&!(idx+1 in quizRun.res))quizRun.res[idx+1]=ok}
function quizBar(){
if(!training||drill||lesson||match)return ''
barLift();let l=quizRun?.list||errors,i=l.indexOf(idx+1)
return '<div class="quizAt"><b>'+(i<0?'':t('Erro |Error |Mistake |Ошибка ')+(i+1)+t(' de | de | of | из ')+l.length)+'</b><button id="quitQuiz">'+t('Sair do treino|Salir del entrenamiento|End practice')+'</button></div>'}
const moveNumber=i=>{let m=game[i].m;return m.before.split(' ')[5]+(m.color==='w'?'.':'…')+formatMove(m)}
function quizEnd(){
let {list,res}=quizRun,ok=list.filter(i=>res[i]).length,miss=list.filter(i=>!res[i]);go(idx)
detail(t('Resumo do treino|Resumen del entrenamiento|Practice summary|Итог тренировки'),'<p><b>'+ok+t(' de | de | of | из ')+list.length+'</b> '+t('na primeira tentativa.|al primer intento.|on the first try.|с первой попытки.')+'</p><ul class="quizList">'+list.map(i=>'<li><button data-quizgo="'+i+'"><i aria-hidden="true">'+(res[i]?'✓':'✗')+'</i><b>'+moveNumber(i)+'</b><small>'+(res[i]?t('você achou um lance bom|encontraste una buena jugada|you found a good move|вы нашли хороший ход'):t('rever com calma|repasar con calma|worth another look|стоит повторить'))+'</small></button></li>').join('')+'</ul><div class="row wrap">'+(miss.length&&miss.length<list.length?'<button class="main" data-quizrun="'+miss.join()+'">'+t('Repetir só os que faltaram|Repetir solo los que faltaron|Repeat the missed ones|Повторить пропущенные')+'</button>':'')+'<button data-quizrun="'+list.join()+'">'+t('Repetir todos|Repetir todos|Repeat all|Повторить все')+'</button><button data-dismiss="1">'+t('Voltar à partida|Volver a la partida|Back to the game|К партии')+'</button></div>')}

// ---------- Começar revisão: abre no começo da partida e passa pelos momentos que decidiram a partida, na ordem em que aconteceram.
let tour=null
const tourKeys=()=>stats.filter(s=>s&&C.verifyClasses.includes(s.k)&&(focusSide===2||!me||(game[s.i].m.color===me)===(focusSide===0))).map(s=>s.i)
function startTour(){
let l=tourKeys();tour=l.length?{list:l,at:-1,of:original}:null;tab=0;go(0);talk();tourSee()}
// No celular, o comentário do lance fica logo acima da barra fixa.
function tourSee(){if(tour&&innerWidth<=880)$('#coach')?.scrollIntoView({block:'end',behavior:calm()?'auto':'smooth'})}
function tourBar(){
if(!tour||tour.of!==original||tab||training||drill||match||free||lesson)return ''
barLift();let last=tour.at===tour.list.length-1
return '<div class="quizAt tourAt"><b>'+(tour.at<0?t('Começo da partida · momentos: |Comienzo de la partida · momentos: |Start of the game · moments: |Начало партии · моментов: ')+tour.list.length:t('Momento |Momento |Moment |Момент ')+(tour.at+1)+t(' de | de | of | из ')+tour.list.length)+'</b>'+(last?'':'<button id="tourQuit">'+t('Sair da revisão|Salir de la revisión|End review|Завершить')+'</button>')+'<button class="main" id="tourNext">'+(last?t('Concluir|Terminar|Finish'):nextWord())+'</button></div>'}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.dataset.quizgo){$('#details').close();tab=0;return go(+b.dataset.quizgo)}
if(b.dataset.quizrun){$('#details').close();quizRun={list:b.dataset.quizrun.split(',').map(Number),res:{}};let n=quizRun.list[0];stop();cycle=null;attempt=lastAttempt=null;idx=n-1;tab=0;branch=[];training=true;wrong=shown=solved=false;flip=moves[idx].color==='b';render();return talk()}
if(b.id==='tourQuit'){tour=null;return paint()}
if(b.id==='tourNext'){if(++tour.at<tour.list.length){go(tour.list[tour.at]);tourSee()}else{tour=null;tab=1;paint(true)}$('#tourNext')?.focus({preventScroll:true})}
if(b.dataset.setgo){let el=$('#settings').querySelector(b.dataset.setgo),h=el?.querySelector('h3,h4')||el;if(h){el.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});h.tabIndex=-1;h.focus({preventScroll:true})}}})

// ---------- Atalhos de Ajustes
const settingsNav=()=>'<div class="setNav" role="navigation" aria-label="'+t('Ir para|Ir a|Jump to|Перейти к')+'">'+[['#accounts',t('Contas|Cuentas|Accounts|Аккаунты')],['.localData',t('Dados|Datos|Data|Данные')],['#soundPrefs',t('Som|Sonido|Sound|Звук')],['#look',t('Aparência|Apariencia|Appearance')],['#engineBox',t('Motor|Motor|Engine|Движок')],['#licencas',t('Licenças|Licencias|Licenses|Лицензии')]].map(([s,n])=>'<button data-setgo="'+s+'">'+n+'</button>').join('')+'</div>'
