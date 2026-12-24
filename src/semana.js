// ---------- Sua semana: resumo, meta escolhida, desafio, recordes, conquistas e lembrete no calendário. Tudo local, nada zera nem pune.
const wkTitle=()=>t('Sua semana|Tu semana|Your week|Ваша неделя')
let wkKind='semana',wkBack=1,wkRun=0
const wkDay=(d=dayKey())=>addDays(d,-(new Date(d+'T12:00:00').getDay()+6)%7)
function wkPrefs(){let x={};try{x=JSON.parse(kept('paw.semana'))||{}}catch{}let g=x.goal;return {off:x.off===true,seen:typeof x.seen==='string'?x.seen:'',goal:g&&WK_GOALS().some(y=>y[0]===g.k)&&g.n>0&&g.n<=500?{k:g.k,n:Math.round(g.n)}:null,ch:x.ch&&weakName(x.ch.k)&&typeof x.ch.w==='string'?x.ch:null,got:x.got&&typeof x.got==='object'&&!Array.isArray(x.got)?x.got:null}}
const wkSave=x=>keep('paw.semana',JSON.stringify(x))
const WK_GOALS=()=>[['dias',t('dias treinados|días entrenados|practice days|дни тренировок')],['problemas',t('problemas resolvidos|problemas resueltos|puzzles solved|решённые задачи')],['partidas',t('partidas analisadas|partidas analizadas|games analyzed|разобранные партии')],['livros',t('exercícios de livros|ejercicios de libros|book exercises|упражнения из книг')]]
const wkPuz=v=>v.ok&&['problemas','modos'].includes(v.src),wkTheme=v=>['mateIgnorado','matePerdido'].includes(v.theme)?'mate':v.theme
// Um período: semana de segunda a domingo, ou o mês. back 0 é o atual.
function wkSpan(kind,back){
if(kind==='semana'){let a=addDays(wkDay(),-7*back);return {from:a,to:addDays(a,6),old:addDays(a,-7)}}
let d=new Date(dayKey()+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()-back);let from=dayKey(+d),e=new Date(d);e.setMonth(e.getMonth()+1);let to=addDays(dayKey(+e),-1);d.setMonth(d.getMonth()-1);return {from,to,old:dayKey(+d)}}
const wkIn=(day,a,b)=>day>=a&&day<=b
function wkFacts(tries,games,{from,to,old}){
let mine=games.filter(g=>wkIn(dayKey(g.when),from,to)),past=games.filter(g=>wkIn(dayKey(g.when),old,addDays(from,-1))),avg=l=>l.length?l.reduce((s,g)=>s+g.acc,0)/l.length:null,list=tries.filter(v=>wkIn(v.day,from,to)),before=tries.filter(v=>wkIn(v.day,addDays(from,-28),addDays(from,-1))),log=diary()
let days=new Set(list.map(v=>v.day));for(let k in log)if(wkIn(k,from,to)&&dayCount(log[k])>0)days.add(k)
let rate=(l,k)=>{let x=l.filter(v=>wkTheme(v)===k);return x.length>=5?100*x.filter(v=>v.ok).length/x.length:null}
let moved=['pendurada','garfo','cravada','espeto','descoberto','mate'].map(k=>{let a=rate(list,k),b=rate(before,k);return {k,d:a==null||b==null?0:Math.round(a-b)}}).sort((a,b)=>b.d-a.d),sorted=[...mine].sort((a,b)=>b.acc-a.acc)
return {games:mine,acc:avg(mine),was:avg(past),best:sorted[0],worst:sorted.length>1?sorted.at(-1):null,tries:list.length,puz:list.filter(wkPuz).length,days:days.size,up:moved[0].d>0?moved[0]:null,down:moved.at(-1).d<0?moved.at(-1):null}}
const wkCount=(k,tries,from)=>k==='dias'?wkFacts(tries,[],{from,to:addDays(from,6),old:from}).days:k==='problemas'?tries.filter(v=>v.day>=from&&wkPuz(v)).length:k==='livros'?tries.filter(v=>v.day>=from&&v.src==='livro').length:historyRows.filter(r=>r.time&&dayKey(r.time)>=from).length
// Três sugestões a partir do ritmo real das 4 semanas anteriores.
function wkIdeas(k,tries){
let start=wkDay(),n=0;for(let i=1;i<=4;i++){let a=addDays(start,-7*i),b=addDays(a,6);n+=k==='partidas'?historyRows.filter(r=>r.time&&wkIn(dayKey(r.time),a,b)).length:wkCount(k,tries.filter(v=>v.day<=b),a)}
let pace=n/4,min={dias:[2,3,5],problemas:[10,20,40],partidas:[1,3,5],livros:[5,10,20]}[k],top=k==='dias'?7:500,l=pace<min[0]?min:[pace,pace*1.25,pace*1.6].map((x,i)=>Math.max(i+1,Math.ceil(x)));l=l.map(x=>Math.min(top,x));for(let i=1;i<3;i++)if(l[i]<=l[i-1])l[i]=Math.min(top,l[i-1]+1);return {pace,list:[...new Set(l)]}}
async function wkTries(){return (await storage('attempts')||[]).filter(tryOk)}
// Desafio: 20 problemas do tema que mais aparece nos seus erros. Fica fixo até domingo.
async function wkChallenge(x,tries,games){
if(x.ch?.w===wkDay())return x.ch
let k='pendurada',why='base';if(games.length>=3){for(let g of games.slice(-WEAK.games)){cardsOf(g);for(let c of g.cards)if(c.k>=7)weakOf(c);await new Promise(r=>setTimeout(r))}let top=weakRows(games).list[0];if(top){k=top.k;why='erros'}}
return x.ch={w:wkDay(),k,why,n:20}}
const wkChDone=(ch,tries)=>tries.filter(v=>v.day>=ch.w&&wkPuz(v)&&wkTheme(v)===ch.k).length
const wkBar=(a,b)=>'<span class="wkBar" role="img" aria-label="'+a+' / '+b+'"><i style="width:'+Math.min(100,100*a/b)+'%"></i></span>'
// ---------- Conquistas: conta feita na hora, data guardada só na primeira vez.
function wkBadges(f){
let N=(list,id,have,title,what)=>list.map((n,i)=>[id+n,have,n,title.replaceAll('#',n),what.replaceAll('#',n)]),all=[]
let add=(list,id,have,title,what)=>all.push(...N(list,id,have,t(title),t(what)))
add([1,10,50],'partidas',f.rows,'Analista #|Analista #|Analyst #|Аналитик #','Partidas analisadas: #|Partidas analizadas: #|Games analyzed: #|Разобрано партий: #')
add([3,7,30,100],'serie',f.streak,'Chama #|Llama #|Flame #|Огонь #','Dias seguidos de treino: #|Días seguidos de entrenamiento: #|Practice days in a row: #|Дней тренировок подряд: #')
add([10,50,150],'dias',f.days,'Presença #|Presencia #|Regular #|Постоянство #','Dias com treino, no total: #|Días con entrenamiento, en total: #|Days with practice, in total: #|Всего дней с тренировкой: #')
add([10,100,500],'prob',f.puz,'Tático #|Táctico #|Tactician #|Тактик #','Problemas resolvidos: #|Problemas resueltos: #|Puzzles solved: #|Решено задач: #')
add([1200,1500,1800],'nota',f.rating,'Nota #|Nota #|Rating #|Рейтинг #','Chegar a # nos Problemas, com 20 resolvidos ou mais|Llegar a # en Problemas, con 20 resueltos o más|Reach # in Puzzles, with 20 or more solved|Достичь # в задачах, решив не меньше 20')
add([5],'limpa',f.clean,'Mão firme|Mano firme|Steady hand|Твёрдая рука','# partidas seguidas sem capivarada|# partidas seguidas sin errores graves|# games in a row without a blunder|# партий подряд без зевка')
add([1],'gigante',f.upset,'Zebra|Batacazo|Upset|Сенсация','Vencer alguém com rating maior que o seu|Ganar a alguien con más rating que tú|Beat someone rated higher than you|Обыграть соперника с более высоким рейтингом')
add([90],'fina',Math.floor(f.acc),'Partida fina|Partida fina|Fine game|Чистая партия','Precisão estimada de #% ou mais em uma partida|Precisión estimada del #% o más en una partida|Estimated accuracy of #% or more in a game|Оценка точности # % и выше в одной партии')
add([1,5],'medalha',f.medals,'Teórico #|Teórico #|Theorist #|Теоретик #','Medalhas de abertura: #|Medallas de apertura: #|Opening medals: #|Медалей за дебюты: #')
add([1,10],'mestres',f.famous,'Plateia #|Público #|Spectator #|Зритель #','Partidas históricas vistas até o fim: #|Partidas históricas vistas hasta el final: #|Famous games watched to the end: #|Просмотрено знаменитых партий: #')
let by=(s,n,id,a,b)=>add([n],id,f.src[s]||0,a,b)
by('livro',10,'livro','Leitor|Lector|Reader|Читатель','# exercícios de livro certos|# ejercicios de libro correctos|# book exercises solved|# верных упражнений из книг')
by('quintal',50,'quintal','Lição aprendida|Lección aprendida|Lesson learned|Урок усвоен','# erros seus corrigidos|# errores tuyos corregidos|# of your own mistakes fixed|# своих ошибок исправлено')
by('finais',10,'finais','Finalista|Finalista|Endgamer|Эндшпилист','# finais cumpridos|# finales cumplidos|# endings completed|# эндшпилей выполнено')
by('mates',10,'mates','Xeque-mate|Jaque mate|Checkmate|Мат','# mates treinados|# mates entrenados|# mates practiced|# матов отработано')
by('casas',50,'casas','Mapa na cabeça|Mapa en la cabeza|Board in mind|Доска в голове','# casas certas|# casillas correctas|# squares found|# верных полей')
by('visao',20,'visao','Visão|Visión|Vision|Видение','# acertos em Visão|# aciertos en Visión|# correct in Vision|# верных ответов в разделе «Видение»')
by('prevenir',20,'prevenir','Cuidado|Cuidado|Careful|Осторожность','# decisões seguras certas|# decisiones seguras correctas|# correct safety decisions|# верных решений о безопасности')
by('pensar',5,'pensar','Cabeça própria|Cabeza propia|Own mind|Своя голова','# respostas certas em Pensar primeiro|# respuestas correctas en Pensar primero|# correct answers in Think first|# верных ответов в «Сначала подумай»')
by('defesa',5,'defesa','Resistente|Resistente|Resilient|Стойкость','# objetivos de defesa ou conversão|# objetivos de defensa o conversión|# defense or conversion goals|# целей в защите или реализации')
by('armadilhas',5,'armadilhas','Desconfiado|Desconfiado|Suspicious|Недоверчивый','# armadilhas resolvidas|# trampas resueltas|# traps solved|# ловушек решено')
add([10],'semerrar',f.modes.sequencia||0,'Embalo|Racha limpia|On a roll|В ударе','# seguidos em Sem errar|# seguidos en Sin fallar|# in a row in No misses|# подряд в режиме «Без ошибок»')
add([1],'corrida',f.modes.corrida?1:0,'Relógio|Reloj|Clock|Часы','Terminar uma Corrida de 10|Terminar una Carrera de 10|Finish a Race of 10|Закончить гонку на 10')
add([1],'cegas',f.blind,'No escuro|A oscuras|In the dark|В темноте','Vencer ou empatar às cegas|Ganar o empatar a ciegas|Win or draw blindfold|Победить или сыграть вничью вслепую')
add([1],'memoria',f.line,'De cor|De memoria|By heart|Наизусть','Uma linha às cegas sem erro|Una línea a ciegas sin fallos|A blindfold line without a miss|Вариант вслепую без ошибок')
return all}
async function wkAll(tries,games){
await pzLoad();await linesOnce();let log=diary(),days=new Set(tries.map(v=>v.day));for(let k in log)if(dayCount(log[k])>0)days.add(k)
let src={};for(let v of tries)if(v.ok){let k=v.src==='ciclo'?'livro':v.src;src[k]=(src[k]||0)+1}
let clean=0,run=0;for(let g of games){run=g.errs.reduce((s,e)=>s+e[2],0)?0:run+1;clean=Math.max(clean,run)}
let foeElo=g=>{let x=tagsOf(historyRows[g.row]?.pgn||'');return +(g.side==='w'?x.BlackElo:x.WhiteElo)||0},beat=games.filter(g=>g.res==='w').map(g=>[foeElo(g),g.elo]),top=0,n=0,prev='';for(let k of Object.keys(log).filter(k=>activeDay(log[k])).sort()){n=prev&&addDays(prev,1)===k?n+1:1;top=Math.max(top,n);prev=k}
let right=0,most=0;for(let v of [...tries].filter(v=>v.src==='problemas').sort((a,b)=>a.at-b.at)){right=v.ok?right+1:0;most=Math.max(most,right)}
let puz=tries.filter(wkPuz).length
return {rows:historyRows.length,streak:Math.max(streak(),top),days:days.size,dayset:days,puz,rating:puz>=20?Math.floor(pz.r):0,clean,upset:beat.filter(([a,b])=>a&&b&&a>b).length,acc:Math.max(0,...games.map(g=>g.acc)),foe:Math.max(0,...beat.map(x=>x[0])),medals:Object.keys(lineProgress.medals||{}).length,famous:Object.values(histDone()).filter(x=>x?.seen).length,src,modes:mdPrefs().best,most,blind:tries.filter(v=>v.src==='cegas'&&v.ok&&v.item.startsWith('partida')).length,line:tries.filter(v=>v.src==='cegas'&&v.ok&&v.item.startsWith('linha')).length}}
// Na primeira vez o que já foi feito entra calado; depois, cada uma avisa uma vez só.
function wkAward(x,list){
let first=!x.got,got=x.got||={},fresh=list.filter(b=>b[1]>=b[2]&&!got[b[0]]);for(let b of fresh)got[b[0]]=dayKey()
if(!first&&fresh.length&&!x.off)toast(t('Conquista: |Logro: |Achievement: |Достижение: ')+fresh.map(b=>b[3]).join(', '));return fresh.length}
// ---------- Página
const wkDate=d=>new Date(d+'T12:00:00').toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'}),wkPoints=d=>(d>0?'+':d<0?'−':'')+decN(Math.abs(d),1)
function wkRows(f){
let row=(a,b,c='')=>'<div class="wkRow"><span>'+a+'</span><b>'+b+'</b><small>'+c+'</small></div>',game=g=>esc(g.foe||'—')+' · '+outcomeName(g.res)
return [[t('Dias treinados|Días entrenados|Practice days|Дни тренировок'),f.days,''],[t('Problemas resolvidos|Problemas resueltos|Puzzles solved|Решённые задачи'),f.puz,''],[t('Partidas jogadas|Partidas jugadas|Games played|Сыграно партий'),f.games.length,t('das suas analisadas|de las tuyas analizadas|of your analyzed games|из ваших разобранных')],
f.acc!=null&&[t('Precisão média|Precisión media|Average accuracy|Средняя точность'),decN(f.acc,1)+'%',f.was!=null?wkPoints(f.acc-f.was)+t(' que no período anterior| que en el periodo anterior| vs the previous period| к прошлому периоду'):t('estimada|estimada|estimated|оценка')],
f.best&&[t('Melhor partida|Mejor partida|Best game|Лучшая партия'),decN(f.best.acc,1)+'%',game(f.best)],f.worst&&[t('Mais difícil|Más difícil|Toughest game|Самая трудная'),decN(f.worst.acc,1)+'%',game(f.worst)],
f.up&&[t('Tema que mais melhorou|Tema que más mejoró|Most improved theme|Больше всего выросла тема'),'+'+f.up.d,weakName(f.up.k)],f.down&&[t('Tema para rever|Tema para repasar|Theme to review|Тема для повторения'),'−'+Math.abs(f.down.d),weakName(f.down.k)]].filter(Boolean).map(x=>row(...x)).join('')}
async function openWeek(){
let run=++wkRun;if(away('semana')||!$('#wkSum'))sheet('semana',wkTitle(),pupWait());if(!historyRows.length)await historyList();let tries=await wkTries();await loadYard();if(run!==wkRun||away('semana'))return
let games=myGames(),x=wkPrefs(),span=wkSpan(wkKind,wkBack),f=wkFacts(tries,games,span),facts=await wkAll(tries,games);await wkChallenge(x,tries,games);let list=wkBadges(facts);if(run!==wkRun||away('semana'))return
wkAward(x,list);x.seen=wkDay();wkSave(x)
let kind=x.goal?.k||'dias',ideas=wkIdeas(kind,tries),done=x.goal?wkCount(kind,tries,wkDay()):0,ch=x.ch,chN=wkChDone(ch,tries),names=Object.fromEntries(WK_GOALS()),weeks=Array.from({length:8},(_,i)=>{let a=addDays(wkDay(),-7*(7-i));return [a,[...facts.dayset].filter(d=>wkIn(d,a,addDays(a,6))).length]})
let btn=(a,v,n,on)=>'<button data-wk="'+a+':'+v+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+n+'</button>'
sheet('semana',wkTitle(),'<div class="modes" role="group" aria-label="'+t('Período|Periodo|Period|Период')+'">'+[['semana:0',t('Esta semana|Esta semana|This week|Эта неделя')],['semana:1',t('Semana passada|Semana pasada|Last week|Прошлая неделя')],['mes:0',t('Este mês|Este mes|This month|Этот месяц')],['mes:1',t('Mês passado|Mes pasado|Last month|Прошлый месяц')]].map(([v,n])=>btn('ver',v,n,v===wkKind+':'+wkBack)).join('')+'</div>'+
'<section id="wkSum"><h4>'+wkDate(span.from)+' – '+wkDate(span.to)+'</h4>'+(f.tries||f.games.length||f.days?wkRows(f)+'<button data-wk="imagem">'+t('Salvar como imagem|Guardar como imagen|Save as image|Сохранить картинку')+'</button>':'<p>'+t('Sem treinos nem partidas neste período.|Sin entrenamientos ni partidas en este periodo.|No practice or games in this period.|Нет тренировок и партий за этот период.')+'</p>')+'</section>'+
'<section id="wkGoal"><h4>'+t('Meta da semana|Meta de la semana|Weekly goal|Цель недели')+'</h4>'+(x.goal?'<p><b>'+done+' / '+x.goal.n+'</b> '+names[kind]+(done>=x.goal.n?' ✓':'')+'</p>'+wkBar(done,x.goal.n):'<p>'+t('Escolha uma, se quiser. Não bater não zera nada.|Elige una, si quieres. No alcanzarla no borra nada.|Pick one if you like. Missing it resets nothing.|Выберите, если хотите. Невыполнение ничего не обнуляет.')+'</p>')+
'<div class="modes" role="group" aria-label="'+t('Tipo de meta|Tipo de meta|Goal type|Тип цели')+'">'+WK_GOALS().map(([k,n])=>btn('tipo',k,capital(n),!!x.goal&&k===kind)).join('')+'</div>'+(x.goal?'<div class="row wrap">'+ideas.list.map(n=>btn('meta',n,n,n===x.goal.n)).join('')+'<button data-wk="semmeta">'+t('Sem meta|Sin meta|No goal|Без цели')+'</button></div><p class="mut"><small>'+t('Seu ritmo nas últimas 4 semanas: |Tu ritmo en las últimas 4 semanas: |Your pace over the last 4 weeks: |Ваш темп за 4 недели: ')+decN(ideas.pace,1)+t(' por semana.| por semana.| per week.| в неделю.')+'</small></p>':'')+'</section>'+
'<section id="wkCh"><h4>'+t('Desafio da semana|Desafío de la semana|Weekly challenge|Вызов недели')+'</h4><p><b>'+chN+' / '+ch.n+'</b> '+t('problemas do tema |problemas del tema |puzzles on |задач на тему ')+'<b>'+weakName(ch.k)+'</b>'+(chN>=ch.n?' ✓':'')+'. '+(ch.why==='erros'?t('É o que mais aparece nos seus erros.|Es lo que más aparece en tus errores.|It shows up most in your mistakes.|Чаще всего встречается в ваших ошибках.'):t('Um bom começo enquanto não há partidas suas.|Un buen comienzo mientras no haya partidas tuyas.|A good start until there are games of yours.|Хорошее начало, пока нет ваших партий.'))+'</p>'+wkBar(chN,ch.n)+'<button class="main" data-wk="desafio">'+t('Treinar este tema|Entrenar este tema|Practice this theme|Тренировать тему')+'</button></section>'+
'<section><h4>'+t('Recordes|Récords|Records|Рекорды')+'</h4><div class="tiles">'+[[t('Maior sequência|Mayor racha|Longest streak|Лучшая серия'),facts.streak,t('dias|días|days|дни')],[t('Melhor precisão|Mejor precisión|Best accuracy|Лучшая точность'),facts.acc?decN(facts.acc,1)+'%':'—',t('estimada|estimada|estimated|оценка')],[t('Maior rating vencido|Mayor rating vencido|Highest rating beaten|Сильнейший побеждённый'),facts.foe||'—',t('nas suas partidas|en tus partidas|in your games|в ваших партиях')],[t('Problemas seguidos|Problemas seguidos|Puzzles in a row|Задач подряд'),facts.most,t('certos|correctos|solved|верно')]].map(([a,b,c])=>'<div><small>'+a+'</small><b>'+b+'</b><small>'+c+'</small></div>').join('')+'</div>'+
'<p class="wkWeeks" role="img" aria-label="'+t('Dias ativos por semana: |Días activos por semana: |Active days per week: |Активных дней в неделю: ')+weeks.map(w=>w[1]).join(', ')+'">'+weeks.map(([a,n])=>'<span><i style="height:'+(4+n*7)+'px"></i><small>'+n+'</small></span>').join('')+'</p><small class="mut">'+t('Dias ativos por semana, nas últimas 8.|Días activos por semana, en las últimas 8.|Active days per week, over the last 8.|Активные дни по неделям, последние 8.')+'</small></section>'+
'<section id="wkBadges"><h4>'+t('Conquistas|Logros|Achievements|Достижения')+' · '+list.filter(b=>x.got[b[0]]).length+' / '+list.length+'</h4><ul>'+list.map(b=>{let on=x.got[b[0]];return '<li class="'+(on?'tem':'')+'"><b>'+(on?'✓ ':'')+b[3]+'</b><small>'+b[4]+'</small><small>'+(on?wkDate(on):Math.min(b[1],b[2])+' / '+b[2])+'</small></li>'}).join('')+'</ul></section>'+
(medalRow()?'<section id="wkMedals"><h4>'+t('Medalhas de abertura|Medallas de apertura|Opening medals|Медали за дебюты')+'</h4>'+medalRow()+'</section>':'')+'<section id="wkBell"><h4>'+t('Lembrete|Recordatorio|Reminder|Напоминание')+'</h4><p>'+t('O site não tem servidor, então não consegue avisar quando está fechado. O calendário do seu aparelho consegue: escolha a hora e adicione um evento diário. Para parar, apague o evento.|El sitio no tiene servidor, así que no puede avisar cuando está cerrado. El calendario de tu dispositivo sí: elige la hora y añade un evento diario. Para dejarlo, borra el evento.|The site has no server, so it cannot alert you while closed. Your device’s calendar can: pick a time and add a daily event. To stop, delete the event.|У сайта нет сервера, поэтому закрытым он не напомнит. Это может календарь устройства: выберите время и добавьте ежедневное событие. Чтобы отключить, удалите событие.')+'</p><div class="row wrap"><input type="time" id="wkTime" value="19:00" aria-label="'+t('Hora|Hora|Time|Время')+'"><button data-wk="agenda">'+t('Adicionar ao calendário|Añadir al calendario|Add to calendar|Добавить в календарь')+'</button></div></section>'+
'<label class="row"><input type="checkbox" id="wkOn"'+(x.off?'':' checked')+'><span>'+t('Mostrar semana, meta e avisos no Início|Mostrar semana, meta y avisos en Inicio|Show week, goal and alerts on Home|Показывать неделю, цель и уведомления на главной')+'</span></label>')}
// ---------- Faixa no Início: resumo pronto (uma vez por semana), continuar e meta.
function wkNext(){
let k=Object.keys(srAll()).filter(k=>(SR[k]||k==='quintal')&&srSaved(k)&&!srSaved(k).later).sort((a,b)=>srSaved(b).when-srSaved(a).when)[0];if(k)return {html:'data-sr="retoma" data-srk="'+k+'"',name:PLACES()[k][1]+', '+srLeft(srSaved(k))}
let done=histDone(),g=histList().find(g=>g.id===done.last&&done[g.id]?.ply&&!done[g.id].seen);return g?{html:'data-hist="abre" data-id="'+g.id+'"',name:histName(g)}:null}
async function drawWeek(){
if(!$('#wkHome'))return
let x=wkPrefs(),tries=await wkTries(),box=$('#wkHome');if(!box)return
let last=wkFacts(tries,[],wkSpan('semana',1)),next=wkNext(),out=''
if(next)out+='<div><p>'+t('Continue de onde parou|Sigue donde lo dejaste|Pick up where you left off|Продолжите с того же места')+'</p><button class="main" '+next.html+'>'+esc(next.name)+'</button></div>'
let sv=match?null:savedMatch();if(sv)out='<div id="abertaHome"><p>'+t('Partida em andamento: |Partida en curso: |Game in progress: |Незаконченная партия: ')+esc(savedMatchName(sv))+'</p><button class="main" data-aberta="volta">'+t('Continuar a partida|Seguir la partida|Resume the game|Продолжить партию')+'</button><button class="sublinha" data-aberta="x">'+t('Descartar|Descartar|Discard|Удалить')+'</button></div>'+out
out+=await dgCall();if(box!==$('#wkHome'))return
if(!x.off){
if(x.seen<wkDay()&&(last.tries||last.days))out+='<div><p>'+t('O resumo da sua semana passada está pronto.|El resumen de tu semana pasada está listo.|Your summary of last week is ready.|Готов итог прошлой недели.')+'</p><button data-wk="abre">'+t('Ver resumo|Ver resumen|See summary|Открыть итог')+'</button></div>'
if(x.goal){let n=wkCount(x.goal.k,tries,wkDay());out+='<div><p>'+t('Meta: |Meta: |Goal: |Цель: ')+'<b>'+n+' / '+x.goal.n+'</b> '+Object.fromEntries(WK_GOALS())[x.goal.k]+(n>=x.goal.n?' ✓':'')+'</p>'+wkBar(n,x.goal.n)+'<button class="sublinha" data-wk="hoje">'+wkTitle()+'</button></div>'}}
box.hidden=!out;html('#wkHome',out)}
async function wkImage(){
let span=wkSpan(wkKind,wkBack),f=wkFacts(await wkTries(),myGames(),span),cv=document.createElement('canvas');cv.width=1080;cv.height=1080
let c=cv.getContext('2d'),box=document.createElement('div');box.innerHTML=wkRows(f);await document.fonts?.ready
let ink='#111111',mut='#5f5b54',body=getComputedStyle(document.body).fontFamily,head=getComputedStyle($('#details h2')).fontFamily,text=(s,x,y,size,color,font,weight,align='left',max=900)=>{c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;while(c.measureText(s).width>max&&s.length>2)s=s.slice(0,-2)+'…';c.fillText(s,x,y)}
c.fillStyle='#F1EEE7';c.fillRect(0,0,1080,1080);text(APP_NAME.toLowerCase(),80,110,44,ink,head,800);c.fillStyle='#E0321C';c.fillRect(80,134,64,8)
text(wkKind==='semana'?t('Minha semana|Mi semana|My week|Моя неделя'):t('Meu mês|Mi mes|My month|Мой месяц'),80,262,104,ink,head,800);text(wkDate(span.from)+' – '+wkDate(span.to),80,318,32,mut,body,500)
;[...box.children].forEach((e,i)=>{let y=404+i*76,[a,b,d]=[...e.children].map(z=>z.textContent);c.fillStyle='#cfcabf';c.fillRect(80,y-50,920,2);text(a,80,y,30,ink,body,500,'left',420);text(b,640,y,38,ink,head,800,'right');text(d,1000,y,22,mut,body,500,'right',340)})
text(new URL(NEW_ADDRESS).host,80,1040,24,mut,body,500);let blob=await new Promise(r=>cv.toBlob(r,'image/png')),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=APP_NAME+'-'+span.from+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function wkCalendar(){
let v=$('#wkTime').value;if(!/^\d\d[:]\d\d$/.test(v))return $('#wkTime').focus()
let day=dayKey().replaceAll('-',''),at=day+'T'+v.replace(':','')+'00',now=new Date().toISOString().replace(/[-:]|\.\d+/g,'')
download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chesstelier//Lembrete//PT','BEGIN:VEVENT','UID:lembrete-diario@chesstelier.pages.dev','DTSTAMP:'+now,'DTSTART:'+at,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:'+t('Treinar xadrez|Entrenar ajedrez|Chess practice|Тренировка по шахматам'),'URL:'+NEW_ADDRESS,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Chesstelier','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),APP_NAME+'.ics')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-wk]');if(!b)return
let [k,...r]=b.dataset.wk.split(':'),v=r.join(':'),x=wkPrefs()
if(k==='abre'){wkKind='semana';wkBack=1;return visit('semana')}
if(k==='hoje'){wkKind='semana';wkBack=0;return visit('semana')}
if(k==='ver'){[wkKind,wkBack]=[r[0],+r[1]]}
if(k==='imagem')return wkImage()
if(k==='agenda')return wkCalendar()
if(k==='desafio'){let q={mate:'mate2'}[x.ch.k]||x.ch.k;goRun++;goAfter=['problemas','[data-pztheme='+q+']'];return visit('problemas')}
if(k==='semmeta'){x.goal=null;wkSave(x)}
if(k==='meta'){x.goal={k:x.goal.k,n:+v};wkSave(x)}
if(k==='tipo')return wkTries().then(l=>{x.goal={k:v,n:wkIdeas(v,l).list[0]};wkSave(x);wkAgain(b.dataset.wk)})
wkAgain(b.dataset.wk)})
const wkAgain=q=>{let top=$('#details').scrollTop,y=scrollY;return openWeek().then(()=>{$('#details').scrollTop=top;scrollTo(0,y);$('[data-wk="'+q+'"]')?.focus({preventScroll:true})})}
document.addEventListener('change',e=>{if(!['wkOn','wkSet'].includes(e.target.id))return;let x=wkPrefs();x.off=!e.target.checked;wkSave(x)})
function offerWeek(){$('#reviewDepth')?.closest('label')?.insertAdjacentHTML('beforebegin','<label><span>'+t('Semana, meta e conquistas no Início|Semana, meta y logros en Inicio|Week, goal and achievements on Home|Неделя, цель и достижения на главной')+'</span><input type="checkbox" id="wkSet"'+(wkPrefs().off?'':' checked')+'></label>')}
