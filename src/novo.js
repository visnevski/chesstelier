// ---------- Casa: fontes, partidas recentes e filtros
let shownGames=30,fonte='cc',recentAt=0
const locale=()=>['pt-BR','es-ES','en-US'][lang]
try{if(localStorage.getItem('pawSite')==='li')fonte=activeSite='li'}catch{}
function speedOf(tc){
let m=String(tc||'').match(/^(\d+)(?:\+(\d+))?$/);if(!m)return /\//.test(tc||'')?'daily':'other'
let s=+m[1]+40*(+m[2]||0);return s<180?'bullet':s<600?'blitz':'rapid'}
const speedName=k=>({bullet:'Bullet',blitz:'Blitz',rapid:t('Rápida|Rápida|Rapid'),daily:t('Diária|Diaria|Daily'),other:t('Outro|Otro|Other')})[k]
const tcText=tc=>{let m=String(tc||'').match(/^(\d+)(?:\+(\d+))?$/);return m?+(m[1]/60).toFixed(1)+'+'+(m[2]||0):tc&&tc!=='-'?tc:'—'}
const outcomeName=k=>({w:t('Vitória|Victoria|Win'),d:t('Empate|Tablas|Draw'),l:t('Derrota|Derrota|Loss'),'*':t('Em aberto|Sin terminar|Unfinished')})[k]
const winsLetter=()=>t('V|V|W'),drawsLetter=()=>t('E|T|D'),lossLetter=()=>t('D|D|L')
function remoteRow(pgn,h,white){
let r=h.Result,when=Date.parse((h.UTCDate||h.Date||'').replaceAll('.','-')+'T'+(h.UTCTime||'12:00:00')+'Z')||0
return {pgn,opp:white?h.Black:h.White,elo:(white?h.BlackElo:h.WhiteElo)||'',side:white?'w':'b',result:r==='1/2-1/2'?'d':r==='*'||!r?'*':(r==='1-0')===white?'w':'l',speed:speedOf(h.TimeControl),rate:h.TimeControl,when}}
function keepRecent(site,u){recentAt=Date.now()
try{localStorage.setItem('paw.recent.'+site,JSON.stringify({u,at:recentAt,rows:remote.slice(0,60)}))}catch{}}
function storedRecent(){
remote=[];recentAt=0
try{let x=JSON.parse(localStorage.getItem('paw.recent.'+activeSite));if(x&&x.u===nick(activeSite)&&Array.isArray(x.rows)){remote=x.rows.filter(r=>r&&typeof r.pgn==='string');recentAt=+x.at||0}}catch{}}
function listHeader(){
shownGames=30
let pick=(id,title,field,label)=>'<select id="'+id+'" aria-label="'+t(title)+'"><option value="">'+t(title)+': '+t('todos|todos|all')+'</option>'+[...new Set(remote.map(g=>g[field]))].map(k=>'<option value="'+esc(k)+'">'+esc(label(k))+'</option>').join('')+'</select>'
html('#filters',remote.length?pick('rate','Ritmo|Ritmo|Time control','speed',speedName)+pick('outcome','Resultado|Resultado|Result','result',outcomeName)+'<button id="refresh">'+ico('refresh')+t('Atualizar|Actualizar|Refresh')+'</button>':'')
if(remote.length)$('#rate').onchange=$('#outcome').onchange=()=>{shownGames=30;showList()}}
function showList(){
let list=remote.map((g,i)=>({...g,i})).filter(g=>(!$('#rate')?.value||g.speed===$('#rate').value)&&(!$('#outcome')?.value||g.result===$('#outcome').value)),day='',out=''
let cls=g=>'r-'+(g.result==='*'?'d':g.result),last=list.slice(0,20),n=k=>last.filter(g=>g.result===k).length
if(last.length)out+='<div class="form"><div class="strip" role="img" aria-label="'+['w','d','l'].map(k=>n(k)+' '+outcomeName(k)).join(', ')+'">'+last.slice().reverse().map(g=>'<i class="'+cls(g)+'"></i>').join('')+'</div><small>'+t('Últimas |Últimas |Last ')+last.length+': <b>'+n('w')+winsLetter()+' · '+n('d')+drawsLetter()+' · '+n('l')+lossLetter()+'</b>'+(recentAt?' · '+t('atualizado |actualizado |updated ')+new Date(recentAt).toLocaleString(locale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'')+'</small></div>'
let today=new Date().toDateString(),yesterday=new Date(Date.now()-864e5).toDateString()
for(let g of list.slice(0,shownGames)){
let d=new Date(g.when),key=g.when?d.toDateString():'?'
if(key!==day){day=key;out+='<h3 class="day">'+(key===today?t('Hoje|Hoy|Today'):key===yesterday?t('Ontem|Ayer|Yesterday'):g.when?d.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'}):'—')+'</h3>'}
out+='<button class="game '+cls(g)+'" data-game="'+g.i+'"><span class="who"><i class="dotSide '+(g.side==='w'?'w':'b')+'"></i><b>'+esc(g.opp)+'</b>'+(g.elo?' <small>'+esc(g.elo)+'</small>':'')+'</span><span class="res">'+outcomeName(g.result)+'</span><small>'+speedName(g.speed)+' · '+esc(tcText(g.rate))+(g.when?' · '+d.toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'}):'')+'</small></button>'}
if(list.length>shownGames)out+='<button id="moreGames">'+t('Mostrar mais|Mostrar más|Show more')+' ('+(list.length-shownGames)+')</button>'
html('#results',out||t('Nenhuma partida.|Sin partidas.|No games.'))}
function setSource(s){
fonte=s;cancelLookup();let pgn=s==='pgn'
for(let b of document.querySelectorAll('[data-source]')){b.classList.toggle('active',b.dataset.source===s);b.setAttribute('aria-selected',b.dataset.source===s)}
$('#pgnPane').hidden=!pgn;$('#online').hidden=pgn;$('#err').textContent=''
if(pgn)return
activeSite=s;$('#site').value=s;try{localStorage.setItem('pawSite',s)}catch{}
for(let l of document.querySelectorAll('#online label[data-for]'))l.hidden=l.dataset.for!==s
html('#results','');html('#filters','');storedRecent();if(remote.length){listHeader();showList()}}
async function onlineForm(){
cancelLookup()
if(fonte!=='pgn'&&!nick(activeSite)&&nick(activeSite==='cc'?'li':'cc'))fonte=activeSite=activeSite==='cc'?'li':'cc'
let now=new Date(),year=now.getFullYear(),months=Array.from({length:12},(_,i)=>new Date(year,i,1).toLocaleString(locale(),{month:'long'})).join(',')
html('#sources',[['cc','Chess.com'],['li','Lichess'],['pgn','PGN']].map(([k,n])=>'<button role="tab" data-source="'+k+'">'+n+'</button>').join(''))
$('#sources').setAttribute('aria-label',t('Fonte da partida|Origen de la partida|Game source'))
html('#online',['cc','li'].map(s=>nickField(s).replace('<label>','<label data-for="'+s+'">')).join('')+'<input type="hidden" id="site"><div class="row"><button id="search" class="main">'+t('Buscar partidas recentes|Buscar partidas recientes|Find recent games')+'</button><button id="lastGame">'+t('Analisar a última|Analizar la última|Analyze latest')+'</button></div><details id="older"><summary>'+t('Buscar outro mês|Buscar otro mes|Find another month')+'</summary><div class="row">'+options('month','Mês|Mes|Month',months,now.getMonth())+options('year','Ano|Año|Year',Array.from({length:year-C.firstYear+1},(_,i)=>year-i).join(','),0)+'<button id="searchMonth">'+t('Buscar|Buscar|Find')+'</button></div></details><div id="filters"></div><div id="results" aria-live="polite"></div>')
for(let input of document.querySelectorAll('#online [data-site]')){
input.oninput=()=>{try{localStorage.setItem('paw.'+input.dataset.site,input.value.trim())}catch{}}
input.onkeydown=e=>{if(e.key==='Enter')$('#search').click()}}
setSource(fonte)
html('#pasteTitle',t('Cole ou abra um PGN|Pega o abre un PGN|Paste or open a PGN'))
html('#drop',t('Arraste um arquivo .pgn aqui|Arrastra un archivo .pgn aquí|Drop a .pgn file here'))
html('#recentTitle',t('Partidas analisadas|Partidas analizadas|Analyzed games'))
html('#report',ico('user')+t('Meu relatório|Mi informe|My report'))
html('#historyList','…');html('#continue','')
html('#historyList',await historyList());$('#report').hidden=!historyRows.length
if(historyRows.length)html('#continue','<button data-history="0">'+t('Continuar a última partida|Continuar la última partida|Continue last game')+' →</button>')}

// ---------- Insights da partida
const phaseNames=()=>t('Abertura,Meio-jogo,Final|Apertura,Medio juego,Final|Opening,Middlegame,Endgame').split(',')
function insights(){
let groups=['w','b'].map(c=>stats.filter(s=>s&&game[s.i].m.color===c))
let phases='<div class="insight"><h4>'+t('Precisão por fase|Precisión por fase|Accuracy by phase')+provTag()+'</h4><div class="phase head"><span></span><b>'+name('w')+'</b><b>'+name('b')+'</b></div>'+phaseNames().map((n,i)=>'<div class="phase"><span>'+n+'</span>'+groups.map(z=>{let x=z.filter(s=>s.phase===i),v=x.length?accuracy(x,true):null;return '<b>'+(v==null?'—':v.toFixed(1)+'%')+'<i class="meter"><i style="width:'+(v||0)+'%"></i></i></b>'}).join('')+'</div>').join('')+'</div>'
let weight=s=>s.k<2?1:s.peLoss,key=stats.filter(s=>s&&(s.peLoss>=C.inaccuracy||s.k<2)).sort((a,b)=>weight(b)-weight(a)).slice(0,8).sort((a,b)=>a.i-b.i)
return '<div class="insight"><h4>'+t('Abertura|Apertura|Opening')+'</h4>'+openingCard()+'</div>'+phases+
'<div class="insight"><h4>'+t('Momentos críticos|Momentos críticos|Critical moments')+provTag()+'</h4>'+(key.map(s=>{let m=game[s.i].m;return '<button class="moment" data-moment="'+s.i+'">'+markAt(s.i)+'<b>'+m.before.split(' ')[5]+(m.color==='b'?'...':'.')+' '+formatMove(m)+'</b><span>'+labels()[s.k]+'</span><small>'+fmt(v(game[s.i-1]))+' → '+fmt(v(game[s.i]))+'</small></button>'}).join('')||'<p class="mut">'+t('Nenhuma virada grande.|Ningún cambio grande.|No big swings.')+'</p>')+'</div>'}

// ---------- Relatório do jogador (só dados deste navegador)
const reportCache=new Map(),family=n=>n.replace(/^[A-E]\d\d · /,'').split(':')[0].split(',')[0]
function openingFamily(n){return translateOpening(n)}
function digest(r){
let depths=Object.keys(r.analyses||{}).map(Number).sort((a,b)=>b-a),data=r.analyses?.[depths[0]],tags=tagsOf(r.pgn),c=mySide(tags)||r.me
if(!data?.moves?.length||!c)return null
let id=histID(r.pgn)+depths[0]+c+r.time;if(reportCache.has(id))return reportCache.get(id)
let hits=labelSets.map(x=>data.moves.filter(m=>x.includes(m.classification)).length),names=labelSets[hits.indexOf(Math.max(...hits))]
let g=new Chess(),seq='',op='',theory=0,errs=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],count=[0,0,0]
data.moves.forEach((m,i)=>{if(m.classification===names[5])theory=i+1})
for(let [i,m] of data.moves.entries()){
let ph=endgame(g.fen())?2:i+1<=theory+C.openingExtra?0:1,k=names.indexOf(m.classification)
try{g.move(m.san)}catch{return null}
if(i<C.bookPlies){seq+=(i?' ':'')+m.san;if(eco[seq])op=eco[seq]}
if(m.color===c){count[ph]++;if(k>=6)errs[ph][k-6]++}}
let res=tags.Result==='1/2-1/2'?'d':tags.Result==='*'?'*':(tags.Result==='1-0')===(c==='w')?'w':'l'
let out={acc:data.appSummary?.[c==='w'?'white':'black']?.accuracy,errs,count,op:family(op||tags.Opening||''),res,when:Date.parse((tags.UTCDate||tags.Date||'').replaceAll('.','-'))||r.time}
reportCache.set(id,out);return out}
async function showReport(){
let box=t('Relatório do jogador|Informe del jugador|Player report')
detail(box,'<p>…</p>');await new Promise(r=>setTimeout(r,30))
let games=historyRows.slice(0,150).map(digest).filter(x=>x&&x.acc!=null).sort((a,b)=>a.when-b.when)
if(!$('#details').open)return
let local='<p class="mut">'+t('Calculado só com as partidas analisadas neste navegador. Nada é enviado.|Calculado solo con las partidas analizadas en este navegador. No se envía nada.|Built only from games analyzed in this browser. Nothing is sent.')+'</p>'
if(!games.length)return detail(box,local+'<p>'+t('Analise partidas suas, com seu nick preenchido na tela inicial, para montar o relatório.|Analiza partidas tuyas, con tu usuario en la pantalla inicial, para crear el informe.|Analyze your own games, with your username set on the home screen, to build the report.')+'</p>')
let avg=a=>a.reduce((x,y)=>x+y,0)/a.length,score=l=>['w','d','l'].map((k,i)=>l.filter(g=>g.res===k).length+[winsLetter,drawsLetter,lossLetter][i]()).join(' ')
let names=phaseNames(),sum=(p,k)=>games.reduce((s,g)=>s+g.errs[p][k],0),moves=p=>games.reduce((s,g)=>s+g.count[p],0)
let rate=p=>moves(p)?100*(sum(p,1)+sum(p,2)+sum(p,3))/moves(p):0,worst=[0,1,2].sort((a,b)=>rate(b)-rate(a))[0]
let ops=new Map();for(let g of games)ops.set(g.op,[...ops.get(g.op)||[],g])
let top=[...ops].sort((a,b)=>b[1].length-a[1].length).slice(0,6)
let recent=games.slice(-30),X=i=>recent.length<2?150:6+288*i/(recent.length-1),lo=Math.max(0,Math.min(...recent.map(g=>g.acc))-5),hi=Math.min(100,Math.max(...recent.map(g=>g.acc))+5),Y=a=>74-64*(a-lo)/(hi-lo||1)
let smooth=recent.map((_,i)=>avg(recent.slice(Math.max(0,i-4),i+1).map(g=>g.acc)))
let tile=(a,b,c)=>'<div><small>'+a+'</small><b>'+b+'</b><small>'+c+'</small></div>'
detail(box,local+'<div class="tiles">'+tile(t('Partidas|Partidas|Games'),games.length,score(games))+tile(t('Precisão média|Precisión media|Average accuracy'),avg(games.map(g=>g.acc)).toFixed(1)+'%',t('estimada|estimada|estimated'))+tile(t('Onde mais erra|Dónde más falla|Weakest phase'),rate(worst)?names[worst]:'—',rate(worst).toFixed(0)+t(' erros a cada 100 lances| errores cada 100 jugadas| mistakes per 100 moves'))+'</div>'+
'<h4>'+t('Evolução da precisão|Evolución de la precisión|Accuracy over time')+'</h4><svg class="trend" viewBox="0 0 300 84" role="img" aria-label="'+t('Precisão por partida|Precisión por partida|Accuracy per game')+'"><path class="grid" d="M0 74H300M0 10H300"/>'+recent.map((g,i)=>'<circle cx="'+X(i)+'" cy="'+Y(g.acc)+'" r="2.6"><title>'+new Date(g.when).toLocaleDateString(locale())+' · '+g.acc.toFixed(1)+'%</title></circle>').join('')+(recent.length>1?'<path class="line" d="M'+smooth.map((a,i)=>X(i)+' '+Y(a)).join('L')+'"/>':'')+'</svg><small>'+t('Escala |Escala |Scale ')+lo.toFixed(0)+'–'+hi.toFixed(0)+'%. '+t('Pontos: cada partida. Linha: média das últimas 5.|Puntos: cada partida. Línea: media de las últimas 5.|Dots: each game. Line: average of the last 5.')+'</small>'+
'<h4>'+t('Erros por fase|Errores por fase|Mistakes by phase')+'</h4><div class="grid5"><span></span>'+[6,7,9,8].map(k=>'<span title="'+labels()[k]+'">'+mark(k)+'</span>').join('')+names.map((x,p)=>'<b>'+x+'</b>'+[0,1,3,2].map(k=>'<span>'+sum(p,k)+'</span>').join('')).join('')+'</div>'+
'<h4>'+t('Aberturas mais jogadas|Aperturas más jugadas|Most played openings')+'</h4>'+top.map(([o,l])=>'<div class="opRow"><b>'+esc(o?openingFamily(o):t('Desconhecida|Desconocida|Unknown'))+'</b><span>'+l.length+' · '+score(l)+'</span><span>'+avg(l.map(g=>g.acc)).toFixed(1)+'%</span></div>').join(''))}

// ---------- Imagem do resumo
async function shareImage(){
let w=1200,hh=675,cv=document.createElement('canvas');cv.width=w;cv.height=hh
let x=cv.getContext('2d'),P=Object.fromEntries(['canvas','panel','ink','mut','mint','graphBg','graphFill'].map(k=>[k,cssColor('--'+k)])),font=getComputedStyle(document.body).fontFamily
let text=(s,px,py,size,color=P.ink,align='left',weight=700,max=0)=>{x.font=weight+' '+size+'px '+font;x.fillStyle=color;x.textAlign=align;s=String(s);if(max&&x.measureText(s).width>max){while(s.length>2&&x.measureText(s+'…').width>max)s=s.slice(0,-1);s+='…'}x.fillText(s,px,py)}
await document.fonts?.ready
x.fillStyle=P.canvas;x.fillRect(0,0,w,hh);x.fillStyle=P.panel;x.beginPath();x.roundRect(30,90,w-60,hh-150,22);x.fill()
text(APP_NAME,36,62,36,P.mint);text(localDate(h)+' · '+tcText(h.TimeControl),w-36,60,22,P.mut,'right',500)
let z=['w','b'].map(c=>stats.filter(s=>s&&game[s.i].m.color===c)),plain=document.createElement('textarea'),un=s=>{plain.innerHTML=s;return plain.value}
;['w','b'].forEach((c,i)=>{let cx=[290,910][i]
text((h[c==='w'?'White':'Black']||colorWord(c))+(rating(c)?' ('+rating(c)+')':''),cx,140,27,P.ink,'center',700,470)
text(percentOf(z[i]),cx,205,56,P.mint,'center',800);text(t('precisão estimada|precisión estimada|estimated accuracy')+' · rating ≈ '+(z[i].length?performance(z[i],c):'—'),cx,238,18,P.mut,'center',500)})
text(h.Result||'*',w/2,238,36,P.ink,'center',800);text(un(openingName()),w/2,276,20,P.mut,'center',500,1000)
let gx=70,gy=298,gw=w-140,gh=110,at=i=>gx+gw*i/moves.length,yy=p=>gy+gh*(1-win(v(p))/100)
x.save();x.beginPath();x.roundRect(gx,gy,gw,gh,12);x.clip();x.fillStyle=P.graphBg;x.fillRect(gx,gy,gw,gh);x.fillStyle=P.graphFill;x.beginPath();x.moveTo(gx,gy+gh)
game.forEach((p,i)=>x.lineTo(at(i),yy(p)));x.lineTo(gx+gw,gy+gh);x.fill();x.strokeStyle=P.mut;x.setLineDash([8,7]);x.beginPath();x.moveTo(gx,gy+gh/2);x.lineTo(gx+gw,gy+gh/2);x.stroke();x.restore()
for(let s of stats)if(s&&(s.k<2||s.k>6)){x.fillStyle=colors[s.k];x.beginPath();x.arc(at(s.i),clamp(yy(game[s.i]),gy+7,gy+gh-7),7,0,7);x.fill()}
;[0,1,2,3,4,5,6,7,9,8].forEach((k,n)=>{let a=70+(n%5)*214,b=448+Math.floor(n/5)*72;x.fillStyle=colors[k];x.beginPath();x.arc(a+15,b+14,15,0,7);x.fill();text(marks[k],a+15,b+20,16,'#fff','center');text(labels()[k],a+40,b+10,17,P.mut,'left',500,165);text(z[0].filter(s=>s.k===k).length+'  /  '+z[1].filter(s=>s.k===k).length,a+40,b+34,21)})
if(custom.pibble!==false)try{let im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dog(0,true).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" '));await im.decode();x.drawImage(im,w/2-55,92,110,110)}catch{}
text(location.protocol==='https:'?location.host:APP_NAME,w-36,hh-22,20,P.mut,'right',500);text('Stockfish 19 · '+t('brancas / pretas|blancas / negras|white / black'),36,hh-22,20,P.mut,'left',500)
let blob=await new Promise(r=>cv.toBlob(r,'image/png')),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=APP_NAME+'-'+histID(original).replace(/[^\w-]/g,'_')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

// ---------- Transparência
function transparency(){
return '<h3>'+t('Em poucas palavras|En pocas palabras|In short')+'</h3><ul class="plain">'+t('É um site: abre no navegador e não instala nada. Só o motor de análise (cerca de 100 MB) é carregado e fica no cache do navegador;Não pede login nem senha;Não tem anúncio nem assinatura;A análise roda no seu navegador;Só nicks e links de partidas passam pelo Cloudflare, para buscar as partidas;É um beta: notas e rating estimado ainda estão sendo calibrados|Es un sitio web: se abre en el navegador y no instala nada. Solo se carga el motor de análisis (unos 100 MB), que queda en la caché del navegador;No pide cuenta ni contraseña;No tiene anuncios ni suscripción;El análisis se ejecuta en tu navegador;Solo los usuarios y enlaces de partidas pasan por Cloudflare, para buscar las partidas;Es una beta: las notas y el rating estimado aún se están calibrando|It is a website: it opens in your browser and installs nothing. Only the analysis engine (about 100 MB) is loaded and kept in the browser cache;No login or password;No ads or subscription;Analysis runs in your browser;Only usernames and game links go through Cloudflare, to fetch the games;It is a beta: scores and estimated ratings are still being calibrated').split(';').map(s=>'<li>'+s+'.</li>').join('')+'</ul>'}
