// ---------- Caderno do Pibble: cinco notas, evolução e atividade. Só dados deste navegador.
// Toda nota é a mesma conta: 100 × acertos ÷ oportunidades, nas últimas 30 partidas.
const NOTES={games:30,window:10,minGames:5,need:[40,15,12,5,15],block:10,opening:12,clear:.8,hurry:3}
const bookName=()=>t('Caderno do Pibble|Cuaderno de Pibble|Pibble’s Notebook')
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
function digest(r){
let depths=Object.keys(r.analyses||{}).map(Number).sort((a,b)=>b-a),data=r.analyses?.[depths[0]],tags=tagsOf(r.pgn),c=ownedSide(r)
if(!data?.moves?.length||!c)return null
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
mine.push({ply:i+1,k,ph,only,found:m.expectedLoss<=C.excellent,low:base&&m.clock!=null?m.clock<base*C.lowClockFraction:null,spent:m.spent,loss:m.expectedLoss,before,san:m.san})}
last=done}
let res=tags.Result==='1/2-1/2'?'d':tags.Result==='*'||!tags.Result?'*':(tags.Result==='1-0')===(c==='w')?'w':'l'
let share=(list,good)=>[list.filter(good).length,list.length],blocks=[];for(let i=0;i<mine.length;i+=NOTES.block){let b=mine.slice(i,i+NOTES.block);if(b.length>=NOTES.block/2)blocks.push(b)}
let grave=x=>x.k===7||x.k===8,timedBlocks=blocks.filter(b=>b.every(x=>x.low!=null))
let notes=[share(mine.filter(x=>x.k!==5&&x.ph<2&&x.ply<=NOTES.opening*2),x=>x.k<6),share(blocks,b=>!b.some(grave)),share(mine.filter(x=>x.only),x=>x.found),top>=NOTES.clear&&res!=='*'?[Number(res==='w'),1]:[0,0],share(timedBlocks,b=>!b.some(x=>x.low||grave(x)&&x.spent!=null&&x.spent<NOTES.hurry))]
let out={key,side:c,elo,acc:data.appSummary?.[c==='w'?'white':'black']?.accuracy,errs,count,op:family(op||tags.Opening||''),res,notes,mine,foe:c==='w'?tags.Black:tags.White,at:r.time,when:Date.parse((tags.UTCDate||tags.Date||'').replaceAll('.','-')+'T'+(tags.UTCTime||'12:00:00')+'Z')||r.time}
reportCache.set(id,out);return out}
function myGames(limit=150){return historyRows.map((r,i)=>({r,i})).filter(({r})=>ownedSide(r)).slice(0,limit).map(({r,i})=>{let x=digest(r);return x&&x.acc!=null?Object.assign(x,{row:i}):null}).filter(Boolean).sort((a,b)=>a.when-b.when)}
function noteOf(games,k){
let used=games.filter(g=>g.notes[k][1]),ok=used.reduce((s,g)=>s+g.notes[k][0],0),n=used.reduce((s,g)=>s+g.notes[k][1],0)
return {ok,n,games:used.length,value:used.length>=NOTES.minGames&&n>=NOTES.need[k]?Math.round(100*ok/n):null}}
function missing(x,k){
let a=Math.max(0,NOTES.minGames-x.games),b=Math.max(0,NOTES.need[k]-x.n),n=k===3?Math.max(a,b):a||b
return (n===1?t('Falta |Falta |'):t('Faltam |Faltan |'))+n+' '+(k===3?t('partidas com vantagem clara|partidas con ventaja clara|more games with a clear advantage'):a?t('partidas suas com esse dado|partidas tuyas con ese dato|more of your games with this data'):noteUnits()[k]+t('|| more'))}
let noteShown=-1
function trendOf(games,k){
let points=k<0?games.map((g,i)=>({g,y:games.slice(Math.max(0,i-4),i+1).reduce((s,x)=>s+x.acc,0)/Math.min(5,i+1),dot:g.acc})):games.map((g,i)=>({g,y:noteOf(games.slice(Math.max(0,i+1-NOTES.window),i+1),k).value})).filter(p=>p.y!=null)
points=points.slice(-NOTES.games)
let title=k<0?t('Precisão estimada|Precisión estimada|Estimated accuracy'):noteNames()[k],note=k<0?t('Linha: média de 5 partidas. Pontos: cada partida.|Línea: media de 5 partidas. Puntos: cada partida.|Line: 5-game average. Dots: each game.'):t('Cada ponto usa as 10 partidas anteriores.|Cada punto usa las 10 partidas anteriores.|Each point uses the previous 10 games.')
if(points.length<2)return '<p class="mut">'+title+': '+t('ainda não há partidas suficientes para mostrar a evolução.|aún no hay partidas suficientes para mostrar la evolución.|not enough games yet to show a trend.')+'</p>'
let all=points.flatMap(p=>p.dot!=null?[p.y,p.dot]:[p.y]),lo=Math.max(0,10*Math.floor((Math.min(...all)-3)/10)),hi=Math.min(100,10*Math.ceil((Math.max(...all)+3)/10)),X=i=>26+268*i/(points.length-1),Y=a=>74-64*(a-lo)/(hi-lo||1),day=p=>new Date(p.g.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'})
return '<svg class="trend" viewBox="0 0 300 92" role="img" aria-label="'+title+': '+points[0].y.toFixed(0)+' → '+points.at(-1).y.toFixed(0)+'"><path class="grid" d="M26 74H294M26 10H294"/><text x="22" y="13" text-anchor="end">'+hi+'</text><text x="22" y="77" text-anchor="end">'+lo+'</text><text x="26" y="87">'+day(points[0])+'</text><text x="294" y="87" text-anchor="end">'+day(points.at(-1))+'</text>'+points.map((p,i)=>p.dot!=null?'<circle cx="'+X(i)+'" cy="'+Y(p.dot)+'" r="1.8"/>':'').join('')+'<path class="line" d="M'+points.map((p,i)=>X(i)+' '+Y(p.y)).join('L')+'"/></svg><small class="mut">'+title+'. '+note+'</small>'}
function activity(){
let log=diary(),mine=new Map(historyRows.filter(ownedSide).map(r=>[histID(r.pgn),ownedSide(r)])),per=new Map(),add=(k,id)=>{if(!per.has(k))per.set(k,new Set());per.get(k).add(id)},known=new Set(Object.values(log).flatMap(d=>d.games||[]))
for(let [k,d] of Object.entries(log))for(let id of d.games||[])if(mine.has(id))add(k,id)
for(let r of historyRows){let id=histID(r.pgn);if(mine.has(id)&&!known.has(id))add(dayKey(r.time),id)}
let now=new Date();now.setHours(12,0,0,0);let start=new Date(now);start.setDate(start.getDate()-(now.getDay()+6)%7-21)
let cells='';for(let i=0;i<28;i++){let d=new Date(start);d.setDate(d.getDate()+i);let k=dayKey(+d),n=per.get(k)?.size||0,h=(log[k]?.answers||[]).filter(a=>a.played&&mine.get(a.key)===a.side).length,text=d.toLocaleDateString(locale(),{weekday:'short',day:'numeric',month:'short'})+': '+n+t(' partidas| partidas| games')+(h?', '+h+t(' posições treinadas| posiciones entrenadas| positions trained'):'')
cells+='<span class="lv'+(d>now?' off':' l'+(n+h/5>=4?3:n+h/5>=2?2:n||h?1:0))+(k===dayKey()?' now':'')+'" title="'+text+'" aria-label="'+text+'">'+d.getDate()+'</span>'}
let heads='';for(let i=0;i<7;i++){let d=new Date(start);d.setDate(d.getDate()+i);heads+='<b>'+d.toLocaleDateString(locale(),{weekday:'narrow'})+'</b>'}
return '<div class="month">'+heads+cells+'</div>'}
function notesLeft(games){let left=[0,1,2,3,4].filter(k=>noteOf(games.slice(-NOTES.games),k).value==null).length;return left?'<p class="mut">'+(5-left)+' / 5 '+t('notas prontas. Analise mais partidas suas para liberar as outras.|notas listas. Analiza más partidas tuyas para desbloquear las demás.|scores ready. Analyze more of your games to unlock the rest.')+'</p>':''}
function noteTiles(games){return '<div class="notes">'+noteNames().map((n,k)=>{let x=noteOf(games.slice(-NOTES.games),k);return '<button class="note" data-note="'+k+'" aria-pressed="'+(noteShown===k)+'"><span><b>'+n+'</b><small>'+noteTopics()[k]+'</small></span><strong>'+(x.value??'—')+'</strong><i><i style="width:'+(x.value||0)+'%"></i></i><small>'+(x.value==null?missing(x,k):x.ok+t(' de | de | of ')+x.n+' '+noteUnits()[k])+'</small></button>'}).join('')+'</div>'}
let notebook=[]
function pickNote(k){noteShown=noteShown===k?-1:k;for(let b of document.querySelectorAll('[data-note]'))b.setAttribute('aria-pressed',+b.dataset.note===noteShown);html('#noteTrend',trendOf(notebook,noteShown))}
async function showReport(){
sheet('caderno',bookName(),'<p>…</p>');await new Promise(r=>setTimeout(r,30))
let games=notebook=myGames();noteShown=-1
if(away('caderno'))return
let local='<p class="mut">'+t('Calculado só com as suas partidas analisadas neste navegador. Nada é enviado.|Calculado solo con tus partidas analizadas en este navegador. No se envía nada.|Built only from your games analyzed in this browser. Nothing is sent.')+'</p>'
if(!games.length)return sheet('caderno',bookName(),local+accountHelp())
let avg=a=>a.reduce((x,y)=>x+y,0)/a.length,score=l=>['w','d','l'].map((k,i)=>l.filter(g=>g.res===k).length+[winsLetter,drawsLetter,lossLetter][i]()).join(' ')
let names=phaseNames(),sum=(p,k)=>games.reduce((s,g)=>s+g.errs[p][k],0),moves=p=>games.reduce((s,g)=>s+g.count[p],0)
let rate=p=>moves(p)?100*(sum(p,1)+sum(p,2)+sum(p,3))/moves(p):0,worst=[0,1,2].sort((a,b)=>rate(b)-rate(a))[0]
let ops=new Map();for(let g of games)ops.set(g.op,[...ops.get(g.op)||[],g])
let top=[...ops].sort((a,b)=>b[1].length-a[1].length).slice(0,6)
let tile=(a,b,c)=>'<div><small>'+a+'</small><b>'+b+'</b><small>'+c+'</small></div>'
sheet('caderno',bookName(),local+'<div class="tiles">'+tile(t('Partidas|Partidas|Games'),games.length,score(games))+tile(t('Precisão média|Precisión media|Average accuracy'),avg(games.map(g=>g.acc)).toFixed(1)+'%',t('estimada|estimada|estimated'))+tile(t('Onde mais erra|Dónde más falla|Weakest phase'),rate(worst)?names[worst]:'—',rate(worst).toFixed(1)+t(' erros a cada 100 lances| errores cada 100 jugadas| mistakes per 100 moves'))+'</div>'+
'<h4>'+t('Suas cinco notas|Tus cinco notas|Your five scores')+'</h4>'+notesLeft(games)+noteTiles(games)+'<details class="how"><summary>'+t('Como cada nota é calculada|Cómo se calcula cada nota|How each score works')+'</summary><p>'+t('Todas usam a mesma conta: 100 × acertos ÷ oportunidades, nas suas últimas 30 partidas. O que conta como acerto:|Todas usan la misma cuenta: 100 × aciertos ÷ oportunidades, en tus últimas 30 partidas. Qué cuenta como acierto:|All use the same sum: 100 × successes ÷ opportunities, over your last 30 games. What counts as a success:')+'</p><ul class="plain">'+noteNames().map((n,k)=>'<li><b>'+n+':</b> '+noteHelp()[k]+'</li>').join('')+'</ul></details>'+
'<h4>'+t('Evolução|Evolución|Progress')+'</h4><div id="noteTrend">'+trendOf(games,-1)+'</div>'+
'<h4>'+t('Atividade por dia|Actividad por día|Activity by day')+'</h4>'+activity()+
'<h4>'+t('Partidas recentes|Partidas recientes|Recent games')+'</h4>'+games.slice(-6).reverse().map(g=>'<button class="opRow link" data-history="'+g.row+'"><b>'+esc(g.foe||'—')+'</b><span>'+outcomeName(g.res)+' · '+new Date(g.when).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit'})+'</span><span>'+g.acc.toFixed(1)+'%</span></button>').join('')+
'<h4>'+t('Erros por fase|Errores por fase|Mistakes by phase')+'</h4><div class="grid5"><span></span>'+[6,7,9,8].map(k=>'<span title="'+labels()[k]+'">'+mark(k)+'</span>').join('')+names.map((x,p)=>'<b>'+x+'</b>'+[0,1,3,2].map(k=>'<span>'+sum(p,k)+'</span>').join('')).join('')+'</div>'+
'<h4>'+t('Aberturas mais jogadas|Aperturas más jugadas|Most played openings')+'</h4>'+top.map(([o,l])=>'<div class="opRow"><b>'+esc(o?openingFamily(o):t('Desconhecida|Desconocida|Unknown'))+'</b><span>'+l.length+' · '+score(l)+'</span><span>'+avg(l.map(g=>g.acc)).toFixed(1)+'%</span></div>').join(''))}
