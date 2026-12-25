// ---------- Plano de estudo: a pessoa diz o tempo, os dias e o objetivo; o site monta o dia, a semana e o mês e explica cada tarefa.
const stTitle=()=>t('Plano de estudo|Plan de estudio|Study plan|План занятий')
// atividade: [nome, página, botão que abre lá dentro, o que fazer]
const ST_INFO=()=>({
erros:[t('Seus próprios erros|Tus propios errores|Your own mistakes|Ваши ошибки'),'quintal','',t('Refaça posições em que você errou.|Repite posiciones en las que fallaste.|Replay positions you got wrong.|Повторите позиции, где вы ошиблись.')],
tatica:[t('Tática|Táctica|Tactics|Тактика'),'problemas','[data-pz=nivel]',t('Problemas no seu nível.|Problemas de tu nivel.|Puzzles at your level.|Задачи вашего уровня.')],
ameacas:[t('Perceber ameaças|Percibir amenazas|Spotting threats|Видеть угрозы'),'prevenir','',t('Decida se um lance perde algo antes de jogar.|Decide si una jugada pierde algo antes de jugarla.|Decide whether a move loses something before playing it.|Решите, теряет ли ход что-то, до того как сыграть.')],
mates:[t('Mates e finais de peões|Mates y finales de peones|Mates and pawn endings|Маты и пешечные окончания'),'mates','',t('Mate em um e a corrida de peões.|Mate en una y la carrera de peones.|Mate in one and pawn races.|Мат в один ход и гонка пешек.')],
licoes:[t('Lições da trilha|Lecciones del camino|Path lessons|Уроки'),'iniciante','',t('A próxima lição do caminho.|La siguiente lección del camino.|The next lesson on the path.|Следующий урок.')],
calculo:[t('Cálculo|Cálculo|Calculation|Расчёт'),'pensar','[data-th=lab]',t('Calcule a linha inteira sem mexer as peças.|Calcula la línea entera sin mover las piezas.|Calculate the whole line without moving the pieces.|Рассчитайте вариант, не двигая фигуры.')],
visao:[t('Visão de tabuleiro|Visión del tablero|Board vision|Видение доски'),'visao','',t('Veja casas, linhas e ataques mais rápido.|Ve casillas, líneas y ataques más rápido.|See squares, lines and attacks faster.|Быстрее видеть поля, линии и нападения.')],
finais:[t('Finais|Finales|Endgames|Эндшпиль'),'finais','',t('Uma posição que todo jogador precisa saber.|Una posición que todo jugador debe saber.|A position every player should know.|Позиция, которую должен знать каждый.')],
estrategia:[t('Partidas de mestres|Partidas de maestros|Master games|Партии мастеров'),'historicas','',t('Escolha o plano e compare com o da partida.|Elige el plan y compáralo con el de la partida.|Pick the plan and compare it with the game.|Выберите план и сравните с партией.')],
defesa:[t('Defesa e conversão|Defensa y conversión|Defense and conversion|Защита и реализация'),'defesa','',t('Segure ou ganhe posições das suas partidas.|Aguanta o gana posiciones de tus partidas.|Hold or win positions from your games.|Держите или выигрывайте позиции из ваших партий.')],
repertorio:[t('Aberturas|Aperturas|Openings|Дебюты'),'aberturas','',t('Repita as linhas do seu repertório.|Repite las líneas de tu repertorio.|Repeat your repertoire lines.|Повторите линии репертуара.')],
livro:[t('Livro|Libro|Book|Книга'),'livros','',t('Continue o capítulo ou os exercícios do seu livro.|Sigue el capítulo o los ejercicios de tu libro.|Continue the chapter or the exercises in your book.|Продолжите главу или упражнения.')]})
const stGoals=()=>({geral:t('Melhorar em tudo|Mejorar en todo|Improve overall|Расти во всём'),erros:t('Errar menos|Fallar menos|Make fewer mistakes|Меньше ошибаться'),tatica:t('Tática e cálculo|Táctica y cálculo|Tactics and calculation|Тактика и расчёт'),abertura:t('Aberturas|Aperturas|Openings|Дебюты'),final:t('Finais|Finales|Endgames|Эндшпиль'),estrategia:t('Estratégia|Estrategia|Strategy|Стратегия')})
const stLevels=()=>t('Iniciante,Intermediário,Avançado|Principiante,Intermedio,Avanzado|Beginner,Intermediate,Advanced|Начинающий,Средний,Сильный').split(',')
let st=null
function stPrefs(){let x={};try{x=JSON.parse(kept('paw.estudo'))||{}}catch{}
return {set:x.set===true,min:ST_MIN.includes(x.min)?x.min:20,days:x.days>=1&&x.days<=7?Math.round(x.days):4,goal:ST_GOALS[x.goal]?x.goal:'geral',level:[0,1,2].includes(x.level)?x.level:null,off:Array.isArray(x.off)?x.off.filter(k=>ST_ACTS[k]):[],day:x.day&&typeof x.day.d==='string'&&Array.isArray(x.day.list)?{d:x.day.d,list:x.day.list.filter(y=>ST_ACTS[y?.k]&&y.min>0&&y.min<=90).map(y=>({k:y.k,min:Math.round(y.min),ok:y.ok===true}))}:null}}
const stSave=x=>keep('paw.estudo',JSON.stringify(x))
async function stLoad(){
await habLoad();let p=stPrefs(),today=dayKey(),last={},rows=habRows(90),skill=Object.fromEntries(rows.map(x=>[x.k,x.v])),month=Object.fromEntries(habRows(30).map(x=>[x.k,x])),all=hab.all
for(let k in ST_ACTS){let d='';for(let x of all)if(ST_ACTS[k].src.includes(x.src)&&x.day>d)d=x.day;last[k]=d?Math.max(0,Math.round((new Date(today+'T12:00:00')-new Date(d+'T12:00:00'))/864e5)):null}
skill.visualizacao||=''
let elo=myGames().slice(-10).map(g=>g.elo).filter(Boolean),avgElo=elo.length?elo.reduce((a,b)=>a+b,0)/elo.length:0,books=0;try{books=(await shelfGet('livros')).length}catch{}
st={rows,month,elo:avgElo,all,s:{level:p.level??stLevel(avgElo),goal:p.goal,off:p.off,games:historyRows.some(ownedSide),books:books>0,skill,last}}}
// A sessão de hoje fica guardada: não muda enquanto a pessoa treina.
function stToday(fresh){
let p=stPrefs(),d=dayKey();if(!fresh&&p.day?.d===d)return p.day.list
let list=stSession(p.min,st.s).map(({k,min})=>({k,min,ok:false}));stSave({...p,day:{d,list}});return list}
// Feita: três respostas hoje naquela atividade, ou a marca da própria pessoa.
const stDone=x=>x.ok||st.all.filter(y=>y.day===dayKey()&&ST_ACTS[x.k].src.includes(y.src)).length>=3
function stWhy(k){
let a=ST_ACTS[k],s=st.s,row=st.rows.find(x=>x.k===a.skill),d=s.last[k],out=[]
if(ST_GOALS[s.goal].includes(k))out.push(t('faz parte do seu objetivo|es parte de tu objetivo|it is part of your goal|это часть вашей цели'))
if(row?.v==='fraca')out.push(t('é um ponto fraco medido: |es un punto débil medido: |it is a measured weakness: |это измеренная слабость: ')+row.main.r.value+'%')
if(row?.v==='forte')out.push(t('já é um ponto forte; aqui é só para manter|ya es un punto fuerte; aquí es solo para mantener|already a strength; this is just to keep it|уже сильная сторона, только поддержать'))
if(stStuck(st.month[a.skill]?.main))out.push(t('está parado há dois meses|está estancado desde hace dos meses|it has not moved in two months|без изменений два месяца'))
if(d==null&&row?.v!=='forte')out.push(t('você ainda não treinou isto aqui|todavía no entrenaste esto aquí|you have not practiced this here yet|вы ещё не тренировали это здесь'))
else if(d>=7)out.push(t('faz |hace |it has been |прошло ')+d+t(' dias que você não treina| días que no lo entrenas| days since you practiced it| дн. без тренировки'))
if(!out.length)out.push(t('peso normal para o seu nível|peso normal para tu nivel|normal weight for your level|обычная доля для вашего уровня'))
return capital(out.slice(0,2).join('; '))+'.'}
function stForm(p){
let sel=(id,list,now)=>'<select id="'+id+'">'+list.map(([v,n])=>'<option value="'+v+'"'+(String(v)===String(now)?' selected':'')+'>'+n+'</option>').join('')+'</select>'
return '<div class="stForm"><label>'+t('Tempo por dia|Tiempo por día|Time per day|Время в день')+sel('stMin',ST_MIN.map(x=>[x,x+' min']),p.min)+'</label><label>'+t('Dias por semana|Días por semana|Days per week|Дней в неделю')+sel('stDaysN',[1,2,3,4,5,6,7].map(x=>[x,x]),p.days)+'</label><label>'+t('Objetivo|Objetivo|Goal|Цель')+sel('stGoal',Object.entries(stGoals()),p.goal)+'</label><label>'+t('Nível|Nivel|Level|Уровень')+sel('stLvl',[['',t('Automático|Automático|Automatic|Автоматически')+' ('+stLevels()[stLevel(st.elo)]+')'],...stLevels().map((n,i)=>[i,n])],p.level??'')+'</label></div>'}
function stDraw(){
let p=stPrefs(),info=ST_INFO(),list=stToday(),today=dayKey(),dow=(new Date(today+'T12:00:00').getDay()+6)%7,left=list.reduce((a,x)=>a+(stDone(x)?0:x.min),0)
let last={...st.s.last};for(let x of list)last[x.k]=0
let ahead=stAhead(p.min,{...st.s,last},dow+1,dow+27,stDays(p.days)),name=d=>new Date(addDays(today,d-dow)+'T12:00:00').toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'short'}),week=ahead.filter(x=>x.d<=dow+7)
let month=[0,1,2,3].map(w=>{let sum={};for(let x of ahead)if(Math.floor((x.d-dow-1)/7)===w)for(let y of x.list)sum[y.k]=(sum[y.k]||0)+y.min;let l=Object.entries(sum).sort((a,b)=>b[1]-a[1]);return {l:l.slice(0,3),all:l.reduce((a,x)=>a+x[1],0),rest:l.slice(3).reduce((a,x)=>a+x[1],0)}})
let weak=st.rows.filter(x=>x.v==='fraca'&&!['consistencia','decisao'].includes(x.k)).sort((a,b)=>b.cost-a.cost)[0],did=new Set(st.all.filter(x=>x.day>=addDays(today,-dow)).map(x=>x.day)).size
sheet('estudo',stTitle(),'<div class="st">'+stForm(p)+
'<h3>'+(left?t('Hoje, |Hoy, |Today, |Сегодня, ')+left+' min':list.length?t('Hoje, tudo feito|Hoy, todo hecho|All done today|На сегодня всё'):t('Hoje|Hoy|Today|Сегодня'))+'</h3>'+
(list.length?'<div class="stList">'+list.map((x,i)=>{let ok=stDone(x);return '<div class="stRow'+(ok?' done':'')+'"><b class="stN">'+(ok?'✓':x.min)+'<small>'+(ok?'':' min')+'</small></b><div><b>'+info[x.k][0]+'</b><p>'+info[x.k][3]+'</p><small>'+t('Por quê: |Por qué: |Why: |Почему: ')+stWhy(x.k)+'</small></div><div class="row wrap"><button class="'+(ok?'':'main')+'" data-go="'+info[x.k][1]+'"'+(info[x.k][2]?" data-then='"+info[x.k][2]+"'":'')+'>'+t('Abrir|Abrir|Open|Открыть')+'</button>'+(ok?'':'<button data-st="feito" data-vez="'+i+'">'+t('Já fiz|Ya lo hice|Done|Готово')+'</button><button data-st="troca" data-vez="'+i+'">'+t('Trocar|Cambiar|Swap|Заменить')+'</button>')+'<button data-st="tira" data-k="'+x.k+'" aria-label="'+esc(t('Tirar do plano: |Quitar del plan: |Remove from plan: |Убрать из плана: ')+info[x.k][0])+'">'+t('Tirar do plano|Quitar del plan|Remove|Убрать')+'</button></div></div>'}).join('')+'</div>':'<p class="notice">'+t('Você tirou todas as atividades. Devolva alguma abaixo.|Quitaste todas las actividades. Devuelve alguna abajo.|You removed every activity. Put one back below.|Вы убрали все занятия. Верните что-нибудь ниже.')+'</p>')+
(p.off.length?'<p class="mut">'+t('Fora do plano: |Fuera del plan: |Off the plan: |Вне плана: ')+p.off.map(k=>'<button class="sublinha" data-st="volta" data-k="'+k+'">'+info[k][0]+' ↺</button>').join(' ')+'</p>':'')+
'<div class="row stAgain"><button data-st="refaz">'+t('Refazer o plano de hoje|Rehacer el plan de hoy|Rebuild today’s plan|Пересобрать план')+'</button></div>'+
'<h3>'+t('Próximos dias|Próximos días|Coming days|Ближайшие дни')+'</h3><div class="stWeek">'+week.map(x=>'<div><b>'+name(x.d)+'</b><span>'+x.list.map(y=>info[y.k][0]+' '+y.min+' min').join(' · ')+'</span></div>').join('')+'</div>'+
'<h3>'+t('As próximas 4 semanas|Las próximas 4 semanas|The next 4 weeks|Ближайшие 4 недели')+'</h3><div class="stWeek">'+month.map((m,i)=>'<div><b>'+t('Semana |Semana |Week |Неделя ')+(i+1)+' · '+m.all+' min</b><span>'+[...m.l.map(([k,n])=>info[k][0]+' '+n+' min'),...(m.rest?[t('outros |otros |others |другое ')+m.rest+' min']:[])].join(' · ')+'</span></div>').join('')+'</div>'+
'<h3>'+t('Metas|Metas|Goals|Цели')+'</h3><ul><li>'+t('Esta semana: treinar em |Esta semana: entrenar |This week: practice on |На этой неделе: тренироваться ')+p.days+t(' dias. Até agora: | días. Hasta ahora: | days. So far: | дн. Пока: ')+did+'.</li><li>'+(weak?t('Este mês: tirar “|Este mes: sacar “|This month: move “|В этом месяце: вывести «')+esc(weak.name)+t('” dos pontos fracos. Hoje: |” de los puntos débiles. Hoy: |” out of your weaknesses. Now: |» из слабых сторон. Сейчас: ')+weak.main.r.value+'%.':t('Este mês: juntar dados para medir as suas habilidades.|Este mes: reunir datos para medir tus habilidades.|This month: gather data to measure your skills.|В этом месяце: собрать данные для оценки навыков.'))+' <button class="sublinha stIn" data-go="habilidades">'+t('Ver habilidades|Ver habilidades|See skills|Открыть навыки')+'</button></li><li>'+t('Teste do mês: |Prueba del mes: |Monthly test: |Проверка месяца: ')+'<button class="sublinha stIn" data-go="modos">'+PLACES().modos[1]+'</button></li></ul>'+
'<details class="how"><summary>'+t('Como o plano é feito|Cómo se hace el plan|How the plan is built|Как составляется план')+'</summary><p>'+t('Cada atividade tem um peso para o seu nível. O peso sobe se a habilidade é um ponto fraco, se faz parte do objetivo e quanto mais tempo você fica sem treinar; e cai se já é um ponto forte ou se você treinou hoje. O tempo é dividido por esses pesos. Partidas novas mudam o plano do dia seguinte, ou na hora em “Refazer”. Dia perdido não acumula tarefa.|Cada actividad tiene un peso para tu nivel. El peso sube si la habilidad es un punto débil, si es parte del objetivo y cuanto más tiempo pasas sin entrenarla; y baja si ya es un punto fuerte o si entrenaste hoy. El tiempo se reparte según esos pesos. Las partidas nuevas cambian el plan del día siguiente, o al momento con “Rehacer”. Un día perdido no acumula tareas.|Each activity has a weight for your level. It rises if the skill is a weakness, if it is part of your goal and the longer you go without it; it falls if it is already a strength or you practiced it today. Time is split by those weights. New games change the next day’s plan, or right away with “Rebuild”. A missed day never piles up tasks.|У каждого занятия есть вес для вашего уровня. Он растёт, если навык слабый, входит в цель или давно не тренировался, и падает, если навык сильный или вы занимались сегодня. Время делится по этим весам. Новые партии меняют план следующего дня или сразу по кнопке «Пересобрать». Пропущенный день не копит задания.')+'</p></details></div>')}
async function openStudy(){
sheet('estudo',stTitle(),pupWait());await stLoad();if(away('estudo'))return
stDraw()}
const stStay=f=>{let y=scrollY,top=$('#details').scrollTop;f();stDraw();$('#details').scrollTop=top;scrollTo(0,y)}
document.addEventListener('change',e=>{
let id=e.target.id;if(!['stMin','stDaysN','stGoal','stLvl'].includes(id)||!st)return
let p=stPrefs(),v=e.target.value;if(id==='stMin')p.min=+v;if(id==='stDaysN')p.days=+v;if(id==='stGoal')p.goal=v;if(id==='stLvl')p.level=v===''?null:+v
p.set=true;if(id!=='stDaysN')p.day=null;stSave(p);st.s.goal=p.goal;st.s.level=p.level??stLevel(st.elo);stStay(()=>{});$('#'+id)?.focus({preventScroll:true})})
document.addEventListener('click',e=>{
let b=e.target.closest('[data-st]');if(!b||!st)return
let a=b.dataset.st,p=stPrefs(),i=+b.dataset.vez,list=p.day?.list||[]
if(a==='feito')stStay(()=>{list[i].ok=true;stSave(p)})
if(a==='refaz')stStay(()=>stToday(true))
if(a==='troca'){let now=list[i],used=list.map(x=>x.k),order=Object.keys(ST_ACTS).filter(k=>stScore(k,st.s)>0).sort((x,y)=>stScore(y,st.s)-stScore(x,st.s)),at=order.indexOf(now.k),next=[...order.slice(at+1),...order.slice(0,at)].find(k=>!used.includes(k));if(next)stStay(()=>{now.k=next;stSave(p)});return}
if(a==='tira')stStay(()=>{p.off=[...new Set([...p.off,b.dataset.k])];st.s.off=p.off;p.day=null;stSave(p)})
if(a==='volta')stStay(()=>{p.off=p.off.filter(k=>k!==b.dataset.k);st.s.off=p.off;p.day=null;stSave(p)})})
// Ligação discreta no Início, junto do treino do dia.
const stLink=()=>{let p=stPrefs();return '<button class="sublinha" data-go="estudo">'+stTitle()+(p.set?': '+p.min+' min':'')+'</button>'}
