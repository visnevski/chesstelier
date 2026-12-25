// ---------- Caderno do Pibble: cinco notas, evolução e atividade. Só dados deste navegador.
// Toda nota é a mesma conta: 100 × acertos ÷ oportunidades, nas últimas 30 partidas.
const NOTES={games:30,window:10,minGames:5,need:[40,15,12,5,15],block:10,opening:12,clear:.8,hurry:3}
const bookName=()=>t('Caderno|Cuaderno|Notebook|Тетрадь')
const noteNames=()=>t('Largada,Firmeza,Faro,Mordida,Fôlego|Salida,Firmeza,Olfato,Mordida,Aliento|Launch,Footing,Scent,Bite,Breath').split(',')
const noteTopics=()=>t('Abertura,Erros graves,Tática,Converter vantagem,Relógio|Apertura,Errores graves,Táctica,Convertir ventaja,Reloj|Opening,Serious mistakes,Tactics,Converting an edge,Clock').split(',')
const noteHelp=()=>t('lances até o 12º, fora do livro, sem imprecisão ou erro;trechos de 10 lances sem erro grave;posições com um só lance claramente melhor, e você o achou;partidas com vantagem clara que você venceu;trechos de 10 lances sem apuro de tempo nem erro grave em menos de 3 s|jugadas hasta la 12, fuera del libro, sin imprecisión ni error;tramos de 10 jugadas sin error grave;posiciones con una sola jugada claramente mejor, y la encontraste;partidas con ventaja clara que ganaste;tramos de 10 jugadas sin apuro de tiempo ni error grave en menos de 3 s|moves up to move 12, out of book, with no inaccuracy or mistake;10-move stretches with no serious mistake;positions with one clearly best move, and you found it;games with a clear advantage that you won;10-move stretches with no time trouble and no serious mistake in under 3 s').split(';')
const noteUnits=()=>t('lances,trechos,posições,partidas,trechos|jugadas,tramos,posiciones,partidas,tramos|moves,stretches,positions,games,stretches').split(',')
const reportCache=new Map(),family=n=>n.replace(/^[A-E]\d\d · /,'').split(':')[0].split(',')[0]
function openingFamily(n){return translateOpening(n)}
const dayKey=(at=Date.now())=>{let d=new Date(at);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// diário: partidas abertas e treinos de cada dia
function diary(){try{let x=JSON.parse(localStorage.getItem('paw.days'));return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}}
function logDay(change,key=dayKey()){let all=diary(),d=all[key]??={};change(d);for(let k of Object.keys(all).sort().slice(0,-400))delete all[k];keep('paw.days',JSON.stringify(all))}
const scoreOf=x=>!x?null:x.mate!=null?Math.sign(x.mate)*(C.mateBase-Math.abs(x.mate)):x.cp
function chance(x,elo){return Math.abs(x)>=C.mateThreshold?Number(x>0):1/(1+Math.exp(-C.winSlope*clamp((elo||C.ratingBase)/C.ratingBase,C.minRatingFactor,1)*x))}
// Clássica só existe no Lichess: 25 min ou mais de duração estimada.
function rhythm(tc,site){let k=speedOf(tc),m=tc?.match(/^(\d+)(?:\+(\d+))?$/);return site==='li'&&m&&+m[1]+40*(+m[2]||0)>=1500?'classical':k}
function digest(r){
let depths=Object.keys(r.analyses||{}).map(Number).sort((a,b)=>b-a),data=r.analyses?.[depths[0]],tags=tagsOf(r.pgn),c=ownedSide(r)
// Desafio com o motor sem peças não conta nas notas.
if(!data?.moves?.length||!c||tags.Event===DS_EVENT)return null
let key=histID(r.pgn),id=key+depths[0]+c+data.moves.length+data.appSummary?.[c==='w'?'white':'black']?.accuracy
if(reportCache.has(id))return Object.assign(reportCache.get(id),{at:r.time})
let hits=labelSets.map(x=>data.moves.filter(m=>x.includes(m.classification)).length),names=labelSets[hits.indexOf(Math.max(...hits))]
let g;try{g=new Chess(tags.FEN||undefined)}catch{return null}
let seq='',op='',theory=0,errs=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],count=[0,0,0],mine=[],elo=+(c==='w'?tags.WhiteElo:tags.BlackElo)||0,sign=c==='w'?1:-1,last=null,top=0
let base=+(tags.TimeControl?.match(/^(\d+)(?:\+|$)/)?.[1]||0)
data.moves.forEach((m,i)=>{if(m.classification===names[5])theory=i+1})
for(let [i,m] of data.moves.entries()){
let ph=endgame(g.fen())?2:i+1<=theory+C.openingExtra?0:1,k=names.indexOf(m.classification),done,before=g.fen()
try{done=g.move(m.san)}catch{return null}
if(i<C.bookPlies){seq+=(i?' ':'')+m.san;if(eco[seq])op=eco[seq]}
if(m.color===c){
count[ph]++;if(k>=6)errs[ph][k-6]++
let lines=m.bestLines||[],one=scoreOf(lines[0]),two=scoreOf(lines[1]),now=one==null?null:chance(one*sign,elo)
if(now!=null)top=Math.max(top,now)
let only=two!=null&&k!==5&&now-chance(two*sign,elo)>=C.uniqueGap&&!(last?.captured&&lines[0].uci?.[0]?.slice(2,4)===last.to)
mine.push({ply:i+1,k,ph,only,now,gift:i>0&&[7,8,9].includes(names.indexOf(data.moves[i-1].classification)),found:m.expectedLoss<=C.excellent,low:base&&m.clock!=null?m.clock<base*C.lowClockFraction:null,spent:m.spent,loss:m.expectedLoss,before,san:m.san})}
last=done}
let res=tags.Result==='1/2-1/2'?'d':tags.Result==='*'||!tags.Result?'*':(tags.Result==='1-0')===(c==='w')?'w':'l'
let share=(list,good)=>[list.filter(good).length,list.length],blocks=[];for(let i=0;i<mine.length;i+=NOTES.block){let b=mine.slice(i,i+NOTES.block);if(b.length>=NOTES.block/2)blocks.push(b)}
let grave=x=>x.k===7||x.k===8,timedBlocks=blocks.filter(b=>b.every(x=>x.low!=null))
let notes=[share(mine.filter(x=>x.k!==5&&x.ph<2&&x.ply<=NOTES.opening*2),x=>x.k<6),share(blocks,b=>!b.some(grave)),share(mine.filter(x=>x.only),x=>x.found),top>=NOTES.clear&&res!=='*'?[Number(res==='w'),1]:[0,0],share(timedBlocks,b=>!b.some(x=>x.low||grave(x)&&x.spent!=null&&x.spent<NOTES.hurry))]
let spent=mine.filter(x=>Number.isFinite(x.spent)&&x.spent>=0).map(x=>x.spent),site=/lichess/i.test(tags.Site||tags.Link||'')?'li':'cc'
let out={key,side:c,elo,site,speed:rhythm(tags.TimeControl,site),paceSum:spent.reduce((a,b)=>a+b,0),paceN:spent.length,acc:data.appSummary?.[c==='w'?'white':'black']?.accuracy,errs,count,op:family(op||tags.Opening||''),res,notes,mine,foe:c==='w'?tags.Black:tags.White,at:r.time,when:Date.parse((tags.UTCDate||tags.Date||'').replaceAll('.','-')+'T'+(tags.UTCTime||'12:00:00')+'Z')||r.time}
reportCache.set(id,out);return out}
function myGames(limit=150){return historyRows.map((r,i)=>({r,i})).filter(({r})=>ownedSide(r)).slice(0,limit).map(({r,i})=>{let x=digest(r);return x&&x.acc!=null?Object.assign(x,{row:i}):null}).filter(Boolean).sort((a,b)=>a.when-b.when)}
function noteOf(games,k){
let used=games.filter(g=>g.notes[k][1]),ok=used.reduce((s,g)=>s+g.notes[k][0],0),n=used.reduce((s,g)=>s+g.notes[k][1],0)
return {ok,n,games:used.length,value:used.length>=NOTES.minGames&&n>=NOTES.need[k]?Math.round(100*ok/n):null}}
function missing(x,k){
let a=Math.max(0,NOTES.minGames-x.games),b=Math.max(0,NOTES.need[k]-x.n),n=k===3?Math.max(a,b):a||b
return (n===1?t('Falta |Falta ||Нужно ещё '):t('Faltam |Faltan ||Нужно ещё '))+n+' '+(k===3?t('partidas com vantagem clara|partidas con ventaja clara|more games with a clear advantage'):a?t('partidas suas com esse dado|partidas tuyas con ese dato|more of your games with this data'):noteUnits()[k]+t('|| more'))}
let noteShown=-1
function trendOf(games,k){
let points=k===-2?games.map((g,i)=>({g,y:i<games.length-NOTES.games?null:overallOf(games.slice(0,i+1)).value})).filter(p=>p.y!=null):k<0?games.map((g,i)=>({g,y:games.slice(Math.max(0,i-4),i+1).reduce((s,x)=>s+x.acc,0)/Math.min(5,i+1),dot:g.acc})):games.map((g,i)=>({g,y:noteOf(games.slice(Math.max(0,i+1-NOTES.window),i+1),k).value})).filter(p=>p.y!=null)
points=points.slice(-NOTES.games)
let title=k===-2?overallName():k<0?t('Precisão estimada|Precisión estimada|Estimated accuracy'):noteNames()[k],note=k===-2?t('Cada ponto usa as suas últimas 30 partidas até aquele dia.|Cada punto usa tus últimas 30 partidas hasta ese día.|Each point uses your last 30 games up to that day.'):k<0?t('Linha: média de 5 partidas. Pontos: cada partida.|Línea: media de 5 partidas. Puntos: cada partida.|Line: 5-game average. Dots: each game.'):t('Cada ponto usa as 10 partidas anteriores.|Cada punto usa las 10 partidas anteriores.|Each point uses the previous 10 games.')
if(points.length<2)return '<p class="mut">'+title+': '+t('ainda não há partidas suficientes para mostrar a evolução.|aún no hay partidas suficientes para mostrar la evolución.|not enough games yet to show a trend.')+'</p>'
let all=points.flatMap(p=>p.dot!=null?[p.y,p.dot]:[p.y]),lo=Math.max(0,10*Math.floor((Math.min(...all)-3)/10)),hi=Math.min(100,10*Math.ceil((Math.max(...all)+3)/10)),X=i=>26+268*i/(points.length-1),Y=a=>74-64*(a-lo)/(hi-lo||1),day=p=>new Date(p.g.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'})
return '<svg class="trend" viewBox="0 0 300 92" role="img" aria-label="'+title+': '+points[0].y.toFixed(0)+' → '+points.at(-1).y.toFixed(0)+'"><path class="grid" d="M26 74H294M26 10H294"/><text x="22" y="13" text-anchor="end">'+hi+'</text><text x="22" y="77" text-anchor="end">'+lo+'</text><text x="26" y="87">'+day(points[0])+'</text><text x="294" y="87" text-anchor="end">'+day(points.at(-1))+'</text>'+points.map((p,i)=>p.dot!=null?'<circle cx="'+X(i)+'" cy="'+Y(p.dot)+'" r="1.8"/>':'').join('')+'<path class="line" d="M'+points.map((p,i)=>X(i)+' '+Y(p.y)).join('L')+'"/></svg><small class="mut">'+title+'. '+note+'</small>'}
function activity(){
let log=diary(),mine=new Map(historyRows.filter(ownedSide).map(r=>[histID(r.pgn),ownedSide(r)])),per=new Map(),add=(k,id)=>{if(!per.has(k))per.set(k,new Set());per.get(k).add(id)},known=new Set(Object.values(log).flatMap(d=>d.games||[]))
for(let [k,d] of Object.entries(log))for(let id of d.games||[])if(mine.has(id))add(k,id)
for(let r of historyRows){let id=histID(r.pgn);if(mine.has(id)&&!known.has(id))add(dayKey(r.time),id)}
let now=new Date();now.setHours(12,0,0,0);let start=new Date(now);start.setDate(start.getDate()-(now.getDay()+6)%7-21)
let cells='';for(let i=0;i<28;i++){let d=new Date(start);d.setDate(d.getDate()+i);let k=dayKey(+d),n=per.get(k)?.size||0,h=(log[k]?.answers||[]).filter(a=>a.played&&mine.get(a.key)===a.side).length,text=d.toLocaleDateString(locale(),{weekday:'short',day:'numeric',month:'short'})+': '+n+' '+(n===1?t('partida|partida|game|партия'):t('partidas|partidas|games|партий'))+(h?', '+h+' '+(h===1?t('posição treinada|posición entrenada|position trained|позиция разобрана'):t('posições treinadas|posiciones entrenadas|positions trained|позиций разобрано')):'')
cells+='<span class="lv'+(d>now?' off':' l'+(n+h/5>=4?3:n+h/5>=2?2:n||h?1:0))+(k===dayKey()?' now':'')+'" title="'+text+'" aria-label="'+text+'">'+d.getDate()+'</span>'}
let heads='';for(let i=0;i<7;i++){let d=new Date(start);d.setDate(d.getDate()+i);heads+='<b>'+d.toLocaleDateString(locale(),{weekday:'narrow'})+'</b>'}
return '<div class="month">'+heads+cells+'</div>'}
// Nota geral: só apresenta as cinco notas que já existem. Média simples, de 0 a 99.
const overallName=()=>t('Nota geral|Nota general|Overall')
function overallOf(games){
let notes=[0,1,2,3,4].map(k=>noteOf(games.slice(-NOTES.games),k).value),ready=notes.filter(x=>x!=null)
return {notes,ready:ready.length,value:ready.length===5?Math.min(99,Math.round(ready.reduce((a,b)=>a+b,0)/5)):null}}
function noteTiles(games){return '<div class="notes">'+noteNames().map((n,k)=>{let x=noteOf(games.slice(-NOTES.games),k);return '<button class="note" data-note="'+k+'" aria-pressed="'+(noteShown===k)+'"><span><b>'+n+'</b><small>'+noteTopics()[k]+'</small></span><strong>'+(x.value??'—')+'</strong><i><i style="width:'+(x.value||0)+'%"></i></i><small>'+(x.value==null?missing(x,k):x.ok+t(' de | de | of ')+x.n+' '+noteUnits()[k])+'</small></button>'}).join('')+'</div>'}
let notebook=[],bookSpeed=''
const bookGames=()=>bookSpeed?notebook.filter(g=>g.speed===bookSpeed):notebook
const rhythmName=k=>k==='classical'?t('Clássica|Clásica|Classical'):speedName(k),rhythmOrder=['bullet','blitz','rapid','classical','daily','other']
function drawTrend(){let games=bookGames(),k=noteShown>=0?noteShown:overallOf(games).value!=null?-2:-1;html('#noteTrend',(k===-2?[-2,-1]:[k]).map(k=>'<div>'+trendOf(games,k)+'</div>').join(''))}
function pickNote(k){noteShown=noteShown===k?-1:k;for(let b of document.querySelectorAll('[data-note]'))b.setAttribute('aria-pressed',+b.dataset.note===noteShown);drawTrend()}
function drawHero(){
let games=bookGames(),o=overallOf(games),v=o.value,count=rhythmOrder.map(k=>[k,notebook.filter(g=>g.speed===k).length]).filter(x=>x[1])
let chips=count.length>1?'<div class="chips" role="group" aria-label="'+t('Ritmo|Ritmo|Time control')+'">'+[['',notebook.length],...count].map(([k,n])=>'<button data-rhythm="'+k+'" aria-pressed="'+(bookSpeed===k)+'" class="'+(bookSpeed===k?'on':'')+'">'+(k?rhythmName(k):t('Todas|Todas|All'))+' <small>'+n+'</small></button>').join('')+'</div>':''
html('#hero',chips+'<div class="hero"><div class="ovr"><div class="ovrTop"><div><strong>'+(v??'—')+'</strong><span>'+overallName()+'</span></div>'+(custom.pibble===false?'':dog(v==null?5:v>=80?10:v>=65?2:v>=50?4:13,true))+'</div><b class="cut">'+esc(myName()||t('Você|Tú|You'))+'</b><small>'+(v==null?o.ready+' / 5 '+t('notas prontas. A geral aparece com as cinco.|notas listas. La general aparece con las cinco.|scores ready. The overall appears once all five are.'):t('Número do Chesstelier, não do Chess.com|Número de Chesstelier, no de Chess.com|A Chesstelier number, not from Chess.com'))+'</small></div>'+noteTiles(games)+'</div>');drawTrend()}
// Rating real da conta em cada partida e tempo por lance, separados por ritmo e por site.
function rhythmCards(games){
let sites=new Set(games.map(g=>g.site)).size>1,groups=new Map()
for(let g of games){let k=g.speed+'|'+g.site;groups.set(k,[...groups.get(k)||[],g])}
let pace=s=>s==null?'—':s<10?decN(s,1)+' s':s<90?Math.round(s)+' s':Math.round(s/60)+' min'
return '<div class="rhythms">'+[...groups].sort((a,b)=>rhythmOrder.indexOf(a[0].split('|')[0])-rhythmOrder.indexOf(b[0].split('|')[0])).map(([k,list])=>{
let [speed,site]=k.split('|'),elos=list.map(g=>g.elo).filter(Boolean),near=elos.slice(-11),n=list.reduce((s,g)=>s+g.paceN,0),sum=list.reduce((s,g)=>s+g.paceSum,0),delta=near.length>1?near.at(-1)-near[0]:null,lo=Math.min(...elos),hi=Math.max(...elos),X=i=>2+96*i/(elos.length-1),Y=v=>26-22*(v-lo)/(hi-lo||1)
return '<div class="rhythm"><div class="row"><b class="sp">'+rhythmName(speed)+(sites?' · '+(site==='li'?'Lichess':'Chess.com'):'')+'</b><small>'+list.length+' '+(list.length===1?t('partida|partida|game'):t('partidas|partidas|games'))+'</small></div><div class="two"><div><small>'+t('Rating médio|Rating medio|Average rating')+'</small><strong>'+(elos.length?Math.round(elos.reduce((a,b)=>a+b,0)/elos.length):'—')+'</strong></div><div><small>'+t('Tempo por lance|Tiempo por jugada|Time per move')+'</small><strong>'+(speed==='daily'||!n?'—':pace(sum/n))+'</strong></div></div>'+(elos.length>1?'<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M'+elos.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')+'"/></svg>':'')+'<small>'+(delta==null?t('Uma partida com rating.|Una partida con rating.|One rated game.').replace(/^.*$/,x=>elos.length?x:t('Sem rating nas partidas.|Sin rating en las partidas.|No rating in these games.')):t('Agora |Ahora |Now ')+near.at(-1)+' · <b class="'+(delta>0?'up':delta<0?'down':'')+'">'+(delta>0?'▲ ':delta<0?'▼ ':'')+Math.abs(delta)+'</b> '+(near.length===2?t('desde a anterior|desde la anterior|since the previous game'):t('em |en |over ')+(near.length-1)+t(' partidas| partidas| games')))+'</small></div>'}).join('')+'</div>'}
// Partidas guardadas que não entram nas notas, com o motivo e o jeito de resolver.
function leftOut(){
let ask=historyRows.map((r,i)=>({r,i})).filter(x=>ownership(x.r)==='ask'),other=historyRows.filter(r=>ownership(r)==='none').length
if(!ask.length&&!other)return ''
let why=[ask.length&&ask.length+t(' sem lado definido| sin color definido| with no side chosen| без указанного цвета'),other&&other+t(' de outra pessoa| de otra persona| played by someone else| чужих')].filter(Boolean).join(' · ')
return '<section id="leftOut"><p><b>'+t('Fora das notas: |Fuera de las notas: |Not counted: |Не учтены: ')+why+'</b></p>'+(ask.length?'<p class="mut">'+t('Diga qual lado foi o seu para a partida contar.|Di qué color fue el tuyo para que la partida cuente.|Tell us which side was yours so the game counts.|Укажите свой цвет, чтобы партия учитывалась.')+'</p>'+ask.slice(0,6).map(({r,i})=>{let h=tagsOf(r.pgn);return '<div class="opRow"><b class="cut">'+esc((h.White||colorWord('w'))+' × '+(h.Black||colorWord('b')))+'</b><button data-edit-owner="'+i+'">'+t('Escolher lado|Elegir color|Choose side|Выбрать цвет')+'</button></div>'}).join(''):'')+'</section>'}
async function showReport(){
sheet('caderno',bookName(),pupWait());await new Promise(r=>setTimeout(r,30));await linesOnce()
let games=notebook=myGames();noteShown=-1;bookSpeed=''
if(away('caderno'))return
let local='<p class="mut">'+t('Calculado só com as suas partidas analisadas neste navegador. Nada é enviado.|Calculado solo con tus partidas analizadas en este navegador. No se envía nada.|Built only from your games analyzed in this browser. Nothing is sent.')+'</p>'
if(!games.length)return sheet('caderno',bookName(),local+pupSays(5,t('O Caderno começa com a sua primeira partida analisada.|El Cuaderno empieza con tu primera partida analizada.|The Notebook starts with your first analyzed game.'))+'<p><button class="main" data-go="diagnostico">'+dgTitle()+'</button></p>'+leftOut()+accountHelp())
let avg=a=>a.reduce((x,y)=>x+y,0)/a.length,score=l=>['w','d','l'].map((k,i)=>l.filter(g=>g.res===k).length+[winsLetter,drawsLetter,lossLetter][i]()).join(' ')
let names=phaseNames(),sum=(p,k)=>games.reduce((s,g)=>s+g.errs[p][k],0),moves=p=>games.reduce((s,g)=>s+g.count[p],0)
let rate=p=>moves(p)?100*(sum(p,1)+sum(p,2)+sum(p,3))/moves(p):0,worst=[0,1,2].sort((a,b)=>rate(b)-rate(a))[0]
let ops=new Map();for(let g of games)ops.set(g.op,[...ops.get(g.op)||[],g])
let top=[...ops].sort((a,b)=>b[1].length-a[1].length).slice(0,6)
let tile=(a,b,c)=>'<div><small>'+a+'</small><b>'+b+'</b><small>'+c+'</small></div>'
sheet('caderno',bookName(),'<div class="book">'+
'<section class="bk wide"><div id="hero"></div>'+'<details class="how"><summary>'+t('Como cada nota é calculada|Cómo se calcula cada nota|How each score works')+'</summary><p>'+t('Todas usam a mesma conta: 100 × acertos ÷ oportunidades, nas suas últimas 30 partidas. O que conta como acerto:|Todas usan la misma cuenta: 100 × aciertos ÷ oportunidades, en tus últimas 30 partidas. Qué cuenta como acierto:|All use the same sum: 100 × successes ÷ opportunities, over your last 30 games. What counts as a success:')+'</p><ul class="plain">'+noteNames().map((n,k)=>'<li><b>'+n+':</b> '+noteHelp()[k]+'</li>').join('')+'</ul><p><b>'+overallName()+':</b> '+t('média simples das cinco notas, arredondada, com teto de 99. Só aparece quando as cinco estão prontas. É um número do Chesstelier: não é rating e não vem do Chess.com.|media simple de las cinco notas, redondeada, con tope de 99. Solo aparece cuando las cinco están listas. Es un número de Chesstelier: no es rating ni viene de Chess.com.|the plain average of the five scores, rounded and capped at 99. It only shows once all five are ready. It is a Chesstelier number: not a rating, and not from Chess.com.')+'</p></details>'+'</section>'+
'<section class="bk wide">'+'<h4>'+t('Evolução|Evolución|Progress')+'</h4><div id="noteTrend"></div>'+'</section>'+
'<section class="bk wide"><h4>'+dgTitle()+'</h4><button data-go="diagnostico">'+t('O que mais pesa nas suas últimas 15 partidas|Qué pesa más en tus últimas 15 partidas|What weighs most in your last 15 games|Что важнее всего в последних 15 партиях')+'</button></section>'+
'<section class="bk wide"><h4>'+habTitle()+'</h4><button data-go="habilidades">'+t('Pontos fortes e fracos, com as posições de cada número|Puntos fuertes y débiles, con las posiciones de cada número|Strengths and weaknesses, with the positions behind each number|Сильные и слабые стороны с позициями для каждого числа')+'</button></section>'+'<section class="bk wide"><h4>'+wkTitle()+'</h4><button data-go="semana">'+t('Resumo, meta e conquistas|Resumen, meta y logros|Summary, goal and achievements|Итог, цель и достижения')+'</button><button data-talk>'+talkTitle()+'</button></section><section class="bk wide"><h4>'+t('Treinos|Entrenamientos|Practice|Тренировки')+'</h4><div id="evo"></div></section>'+(Object.keys(lineProgress.medals||{}).length?'<section class="bk wide"><h4>'+t('Medalhas|Medallas|Medals|Медали')+'</h4>'+medalRow()+'</section>':'')+'<section class="bk wide"><h4>'+weakTitle()+'</h4><div id="weak">'+pupWait()+'</div></section>'+monthlyPanel(games)+'<section class="bk wide">'+'<h4>'+t('Rating e tempo por ritmo|Rating y tiempo por ritmo|Rating and time by time control')+'</h4>'+rhythmCards(games)+'<p class="mut">'+t('Rating da sua conta em cada partida, não o estimado.|Rating de tu cuenta en cada partida, no el estimado.|Your account rating in each game, not the estimate.')+'</p>'+'</section>'+
'<section class="bk">'+'<h4>'+t('Visão geral|Resumen|Overview')+'</h4>'+'<div class="tiles">'+tile(t('Partidas|Partidas|Games'),games.length,score(games))+tile(t('Precisão média|Precisión media|Average accuracy'),decN(avg(games.map(g=>g.acc)),1)+'%',t('estimada|estimada|estimated'))+tile(t('Onde mais erra|Dónde más falla|Weakest phase'),rate(worst)?names[worst]:'—',decN(rate(worst),1)+t(' erros a cada 100 lances| errores cada 100 jugadas| mistakes per 100 moves'))+'</div>'+'</section>'+
'<section class="bk">'+'<h4>'+t('Atividade por dia|Actividad por día|Activity by day')+'</h4>'+activity()+'</section>'+
'<section class="bk">'+'<h4>'+t('Partidas recentes|Partidas recientes|Recent games')+'</h4>'+games.slice(-6).reverse().map(g=>'<button class="opRow link" data-history="'+g.row+'"><b>'+esc(g.foe||'—')+'</b><span>'+outcomeName(openKind(g.res,historyRows[g.row]?.pgn||''))+' · '+new Date(g.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'})+'</span><span>'+decN(g.acc,1)+'%</span></button>').join('')+'</section>'+
'<section class="bk">'+'<h4>'+t('Erros por fase|Errores por fase|Mistakes by phase')+'</h4><div class="grid5"><span></span>'+[6,7,9,8].map(k=>'<span title="'+labels()[k]+'">'+mark(k)+'</span>').join('')+names.map((x,p)=>'<b>'+x+'</b>'+[0,1,3,2].map(k=>'<span>'+sum(p,k)+'</span>').join('')).join('')+'</div>'+'</section>'+
'<section class="bk wide">'+'<h4>'+t('Aberturas mais jogadas|Aperturas más jugadas|Most played openings')+'</h4>'+top.map(([o,l])=>'<div class="opRow"><b>'+esc(o?openingFamily(o):t('Desconhecida|Desconocida|Unknown'))+'</b><span>'+l.length+' · '+score(l)+'</span><span>'+decN(avg(l.map(g=>g.acc)),1)+'%</span></div>').join('')+'</section>'+
'</div>'+leftOut()+local);drawHero();drawEvo().catch(()=>{});monthlyDraw(games);drawWeak(games).catch(e=>{console.error(e.stack);html('#weak','')})}
document.addEventListener('click',e=>{let b=e.target.closest('[data-rhythm]');if(b){bookSpeed=b.dataset.rhythm;noteShown=-1;drawHero()}})

function monthlyPanel(games){
return '<section class="bk wide"><h4>'+t('Por mês|Por mes|By month|По месяцам')+'</h4><div class="row"><select id="monthSide" aria-label="'+t('Minha cor|Mi color|My color|Мой цвет')+'"><option value="">'+t('Ambas as cores|Ambos colores|Both colors|Оба цвета')+'</option><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select><select id="monthSpeed" aria-label="'+t('Ritmo|Ritmo|Time control|Контроль времени')+'"><option value="">'+t('Todos os ritmos|Todos los ritmos|All time controls|Все контроли')+'</option>'+[...new Set(games.map(g=>g.speed))].map(k=>'<option value="'+esc(k)+'">'+rhythmName(k)+'</option>').join('')+'</select><select id="monthOpen" aria-label="'+t('Abertura|Apertura|Opening|Дебют')+'"><option value="">'+t('Todas as aberturas|Todas las aperturas|All openings|Все дебюты')+'</option>'+[...new Set(games.map(g=>g.op).filter(Boolean))].sort((a,b)=>translateOpening(a).localeCompare(translateOpening(b),locale())).map(op=>'<option value="'+esc(op)+'">'+esc(translateOpening(op))+'</option>').join('')+'</select></div><p class="mut">'+t('Precisão média por partida e capivaradas por 100 lances seus. Até 150 partidas do Caderno.|Precisión media por partida y errores graves por 100 jugadas propias. Hasta 150 partidas del Cuaderno.|Mean game accuracy and blunders per 100 of your moves. Up to 150 Notebook games.|Средняя точность партий и зевки на 100 ваших ходов. До 150 партий из дневника.')+'</p><div id="monthPhases"></div><div id="monthData" aria-live="polite"></div></section>'}
function monthlyDraw(games){
let sidePick=$('#monthSide'),speedPick=$('#monthSpeed'),openingPick=$('#monthOpen')
function update(){
let months=new Map(),byPhase=phaseNames().map(name=>({name,n:0,bad:0})),results={w:0,d:0,l:0}
for(let g of games){
if(openingPick.value&&g.op!==openingPick.value||sidePick.value&&g.side!==sidePick.value||speedPick.value&&g.speed!==speedPick.value)continue
let date=new Date(g.when)
if(!Number.isFinite(date.getTime())||!g.when)continue
if(Object.hasOwn(results,g.res))results[g.res]++
for(let m of g.mine){let phase=byPhase[m.ph];if(phase){phase.n++;if(m.k===8)phase.bad++}}
let key=date.getFullYear()*12+date.getMonth(),row=months.get(key)||{date,n:0,acc:0,blunders:0,moves:0}
row.n++;row.acc+=g.acc;row.moves+=g.mine.length;row.blunders+=g.mine.filter(m=>m.k===8).length
months.set(key,row)}
let fmt=n=>n.toLocaleString(locale(),{maximumFractionDigits:1})
html('#monthPhases',months.size?'<p>'+outcomeName('w')+' × '+results.w+' · '+outcomeName('d')+' × '+results.d+' · '+outcomeName('l')+' × '+results.l+'</p><details><summary>'+t('Capivaradas por fase nos meses exibidos|Errores graves por fase en los meses mostrados|Blunders by phase across displayed months|Зевки по стадиям за показанные месяцы')+'</summary>'+byPhase.map(p=>'<p>'+esc(p.name)+' · '+p.bad+' / '+p.n+' '+t('lances|jugadas|moves|ходов')+(p.n?' · '+fmt(p.bad*100/p.n)+'%':'')+'</p>').join('')+'</details>':'')
html('#monthData',[...months.values()].reverse().map(x=>{
let a=x.acc/x.n,b=x.moves?x.blunders*100/x.moves:0
return '<div class="monthStat"><b>'+x.date.toLocaleDateString(locale(),{month:'short',year:'numeric'})+' × '+x.n+'</b><div><span>'+fmt(a)+'%</span><i style="width:'+Math.min(100,Math.max(a,0))+'%"></i></div><div><span>'+labels()[8]+' · '+(x.moves?fmt(b):'—')+'</span><i style="width:'+b+'%"></i></div></div>'}).join('')||t('Sem partidas neste filtro.|Sin partidas para este filtro.|No games for this filter.|Нет партий с этим фильтром.'))}
openingPick.onchange=sidePick.onchange=speedPick.onchange=update;update()}
