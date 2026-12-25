// ---------- Preparação contra um rival: partidas públicas recentes viram um resumo das aberturas dele e do que treinar.
// Consulta só o nick público, um pedido por vez, pelas mesmas funções da busca de partidas. O resumo fica no aparelho.
const RIVAL={months:4,games:120,min:3,saved:5,rows:6}
const rvTitle=()=>t('Preparar contra um rival|Prepararte contra un rival|Prepare for an opponent|Подготовка к сопернику')
let rv=null,rvRun=0,rvStop=null
const rvSaved=()=>{try{let l=JSON.parse(kept('paw.rival')||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x.u==='string'&&['cc','li'].includes(x.site)&&Array.isArray(x.rows)):[]}catch{return []}}
function rvDrop(){rvRun++;rvStop?.abort();rvStop=null;rv=null}
// Lances sem abrir a partida inteira no motor de regras: aqui bastam os primeiros.
const rvMoves=pgn=>pgn.replace(/^\[.*\]\s*$/gm,'').replace(/\{[^}]*\}/g,' ').replace(/\([^)]*\)/g,' ').replace(/\$\d+/g,' ').replace(/\d+\.+/g,' ').split(/\s+/).filter(x=>/^[a-hKQRBNO]/.test(x)).map(x=>x.replace(/[!?]+$/,''))
function rvRead(pgn,u){
let h=Object.fromEntries([...pgn.matchAll(/^\[(\w+) "(.*)"\]/gm)].map(a=>[a[1],a[2]]));if(!h.White||!h.Black||h.FEN||h.Variant&&!/standard|normal/i.test(h.Variant))return null
let s=h.White.toLowerCase()===u?'w':h.Black.toLowerCase()===u?'b':'';if(!s||!['1-0','0-1','1/2-1/2'].includes(h.Result))return null
let all=rvMoves(pgn);if(all.length<4)return null
let seq='',fam='';for(let [i,m] of all.slice(0,C.bookPlies).entries()){seq+=(i?' ':'')+m;if(eco[seq])fam=eco[seq].replace(/^[A-E]\d\d · /,'').split(': ')[0]}
return {s,r:h.Result==='1/2-1/2'?'d':(h.Result==='1-0')===(s==='w')?'w':'l',fam,first:s==='w'?all[0]:all[0]+' '+all[1],m:all.slice(0,16).join(' '),pace:rvPace(h.TimeControl),n:Math.ceil(all.length/2),elo:+h[s==='w'?'WhiteElo':'BlackElo']||0,end:/checkmate|resign|time/i.exec(h.Termination||'')?.[0].toLowerCase()||''}}
async function rvFetch(site,u,signal,read=rvRead,most=RIVAL.games){
let base=location.protocol==='file:'?null:(WEB_RELEASE?'/api':''),get=async(local,url,type)=>{let r=await fetch(base===null?url:base+local,{signal,headers:{Accept:type}});let bad=r.headers.get('X-Game-Error');if(bad)throw Error(bad);if(!r.ok)throw Error(r.status);return r}
let now=new Date(),dates=Array.from({length:RIVAL.months},(_,i)=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i)).toISOString().slice(0,7)),out=[]
if(site==='cc')dates=(await (await get('/archives/'+u,'https://api.chess.com/pub/player/'+u+'/games/archives','application/json')).json()).archives.map(x=>x.slice(-7).replace('/','-')).reverse().slice(0,RIVAL.months)
for(let d of dates){let [y,m]=d.split('-').map(Number),r=await get('/games/'+site+'/'+u+'/'+d,site==='cc'?'https://api.chess.com/pub/player/'+u+'/games/'+d.replace('-','/'):'https://lichess.org/api/games/user/'+u+'?clocks=true&since='+Date.UTC(y,m-1)+'&until='+(Date.UTC(y,m)-1),site==='cc'?'application/json':'application/x-chess-pgn')
let list=site==='cc'?(await r.json()).games.filter(g=>g.pgn&&(!g.rules||g.rules==='chess')).sort((a,b)=>b.end_time-a.end_time).map(g=>g.pgn):(await r.text()).replace(/\r/g,'').split(/(?=^\[Event ")/m)
for(let p of list){let x=p.trim()&&read(p,u);if(x)out.push(x);if(out.length>=most)return out}}
return out}
function rvSum(site,u,list){
let rows=[];for(let s of ['w','b']){let by=new Map();for(let g of list)if(g.s===s&&g.fam){let x=by.get(g.fam)||{s,fam:g.fam,w:0,d:0,l:0};x[g.r]++;by.set(g.fam,x)}rows.push(...by.values())}
let firsts=s=>{let c={};for(let g of list)if(g.s===s)c[g.first]=(c[g.first]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,5)}
return {u,site,g:list.slice(0,RIVAL.games).map(g=>[g.s,g.r,g.pace,g.m]),at:dayKey(),n:list.length,elo:list.find(g=>g.elo)?.elo||0,rows,first:{w:firsts('w'),b:firsts('b')},c:Object.fromEntries(['w','b'].map(s=>[s,list.filter(g=>g.s===s).length])),short:list.filter(g=>g.r==='l'&&g.n<=25).length,lost:list.filter(g=>g.r==='l').length}}
const rvN=x=>x.w+x.d+x.l,rvPct=x=>Math.round(100*(x.w+x.d/2)/rvN(x))
function openRival(){
rvDrop();let old=rvSaved(),last=old[0]
sheet('rival',rvTitle(),'<p>'+t('Digite o nick público do adversário. O site lê as partidas recentes dele e mostra o que ele joga e onde pontua menos.|Escribe el nombre público del rival. El sitio lee sus partidas recientes y muestra qué juega y dónde puntúa menos.|Enter your opponent’s public username. The site reads their recent games and shows what they play and where they score worst.|Введите открытый ник соперника. Сайт прочитает его недавние партии и покажет, что он играет и где набирает меньше.')+'</p><form id="rivalForm"><select id="rivalSite" aria-label="'+t('Plataforma|Plataforma|Platform|Платформа')+'"><option value="cc">Chess.com</option><option value="li"'+(last?.site==='li'?' selected':'')+'>Lichess</option></select><input id="rivalNick" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="'+t('Nick do rival|Nombre del rival|Opponent’s username|Ник соперника')+'" placeholder="'+t('Nick do rival|Nombre del rival|Opponent’s username|Ник соперника')+'"><button class="main">'+t('Preparar|Preparar|Prepare|Подготовиться')+'</button></form><div id="rivalOut" role="status"></div>'+(old.length?'<h4>'+t('Últimos rivais|Últimos rivales|Recent opponents|Недавние соперники')+'</h4><div class="chips">'+old.map((x,i)=>'<button data-rival="'+i+'">'+esc(x.u)+' · '+(x.site==='cc'?'Chess.com':'Lichess')+'</button>').join('')+'</div>':''))}
async function rvGo(site,u){
let say=x=>html('#rivalOut','<p>'+x+'</p>');u=u.trim().toLowerCase();if(!/^[a-z0-9_-]{2,40}$/.test(u))return say(t('Confira o nick.|Comprueba el nombre.|Check the username.|Проверьте ник.'))
rvStop?.abort();let run=++rvRun,stop=rvStop=new AbortController();say(t('Buscando partidas…|Buscando partidas…|Fetching games…|Загружаем партии…'))
try{let list=await rvFetch(site,u,stop.signal);if(run!==rvRun||away('rival'))return
if(!list.length)return say(t('Nenhuma partida pública recente desse nick.|Ninguna partida pública reciente de ese nombre.|No recent public games for that username.|Нет недавних открытых партий у этого ника.'))
let x=rvSum(site,u,list);keep('paw.rival',JSON.stringify([x,...rvSaved().filter(y=>y.u!==u||y.site!==site)].slice(0,RIVAL.saved)));rvShow(x)
}catch(e){if(run!==rvRun||away('rival')||e.name==='AbortError')return;say(friendly(!navigator.onLine||e.message==='offline'?'offline':e.message==='429'?'limit':['404','403','401'].includes(e.message)?'nick':'service'))}}
// ---------- Onde ele erra: as 10 partidas mais recentes pela mesma leitura rápida do Diagnóstico. Serve de prévia, sem nota nem acusação.
const RV_ERR={games:10,drill:12,gain:150}
let rvPgn=null,rvDrill=[]
const rvErrOk=e=>e&&Number.isInteger(e.games)&&Array.isArray(e.ph)&&e.ph.length===3&&e.ph.every(Number.isInteger)&&e.th&&typeof e.th==='object'&&Array.isArray(e.drill)&&e.drill.every(pzItem)
const rvId=s=>{let h=5381;for(let c of s)h=(Math.imul(h,33)^c.charCodeAt(0))>>>0;return h.toString(36).padStart(5,'0').slice(-5)}
function rvErrSum(games){
let th={},ph=[0,0,0],drill=[],ids=new Set()
for(let g of games)for(let c of g.cards){
let w=weakOf(c),k=w.theme==='outro'?'':w.theme;if(k)th[k]=(th[k]||0)+1
ph[c.end?2:c.ply<=NOTES.opening*2?0:1]++
let mine=c.color==='w'?-1:1,id=rvId(c.fen+c.san),m;if(!c.reply?.[0]||mine*c.after<RV_ERR.gain||ids.has(id))continue
try{m=new Chess(c.fen).move(c.san)}catch{continue}
ids.add(id);drill.push({id,fen:c.fen,line:[m.lan,c.reply[0]],rt:1500,th:w.side==='fell'?({mate:'mate2',pendurada:'pendurada',garfo:'garfo',cravada:'cravada',espeto:'espeto',descoberto:'descoberto',atracao:'sacrificio'})[k]||'rival':'rival',loss:c.loss})}
drill.sort((a,b)=>b.loss-a.loss);return {games:games.length,ph,th,drill:drill.slice(0,RV_ERR.drill).map(({loss,...q})=>q)}}
async function rvErrors(x){
let run=++rvRun,live=()=>run===rvRun&&!away('rival'),say=s=>{let e=$('#rvErrMsg');if(e)e.textContent=s},pool=null,games=[]
if(dgBusy())return say(t('O Diagnóstico está usando o motor. Espere ele terminar.|El Diagnóstico está usando el motor. Espera a que termine.|The check-up is using the engine. Wait for it to finish.|Диагностика сейчас занимает движок. Дождитесь её окончания.'))
let b=$('[data-rverr]');if(b)b.disabled=true
try{
if(rvPgn?.k!==x.site+x.u){say(t('Buscando partidas…|Buscando partidas…|Fetching games…|Загружаем партии…'));rvStop?.abort();rvStop=new AbortController();let l=await rvFetch(x.site,x.u,rvStop.signal,(p,u)=>rvRead(p,u)&&p,RV_ERR.games);rvPgn={k:x.site+x.u,l}}
if(!live())return
let all=rvPgn.l.slice(0,RV_ERR.games);pool=dgWorkers()
for(let [i,p] of all.entries()){let show=f=>say(t('Lendo a partida |Leyendo la partida |Reading game |Партия ')+(i+1)+' / '+all.length+' · '+Math.round(100*(i+f)/all.length)+'%');show(0)
try{let g=await dgGame(p,pool,0,x,live,show);if(g)games.push(g)}catch(e){if(!live())return;if(e.message==='engine')throw e}}
if(!live())return
if(!games.length)return say(t('Nenhuma partida pôde ser lida.|No se pudo leer ninguna partida.|No game could be read.|Не удалось прочитать ни одной партии.'))
x.err=rvErrSum(games);keep('paw.rival',JSON.stringify([x,...rvSaved().filter(y=>y.u!==x.u||y.site!==x.site)].slice(0,RIVAL.saved)));rvShow(x);$('#rvErr')?.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})
}catch(e){if(live()){say(friendly(!navigator.onLine||e.message==='offline'?'offline':e.message==='429'?'limit':'service'));if(b)b.disabled=false}}finally{for(let o of pool||[])o.w.terminate()}}
function rvErrBox(x){
let e=rvErrOk(x.err)?x.err:null,head='<section class="rvS" id="rvErr"><h4>'+t('Onde o rival erra|Dónde falla el rival|Where they slip|Где он ошибается')+'</h4>'
if(!e)return head+'<p>'+t('Lê as 10 partidas mais recentes com o Stockfish, neste aparelho. Leva alguns segundos no computador e mais no celular.|Lee las 10 partidas más recientes con Stockfish, en este dispositivo. Tarda unos segundos en el ordenador y más en el móvil.|Reads the 10 most recent games with Stockfish, on this device. It takes a few seconds on a computer and longer on a phone.|Читает 10 последних партий со Stockfish на этом устройстве. На компьютере несколько секунд, на телефоне дольше.')+'</p><button data-rverr>'+t('Ler as partidas do rival|Leer sus partidas|Read their games|Прочитать партии')+'</button><p id="rvErrMsg" role="status"></p></section>'
let sum=e.ph[0]+e.ph[1]+e.ph[2],rows=Object.entries(e.th).sort((a,b)=>b[1]-a[1])
return head+'<p>'+t('Erros graves em |Errores graves en |Serious mistakes in |Грубых ошибок, партий ')+e.games+t(' partidas: | partidas: | games: |: ')+'<b>'+sum+'</b></p><div class="fiTable">'+[t('Abertura|Apertura|Opening|Дебют'),t('Meio-jogo|Medio juego|Middlegame|Миттельшпиль'),t('Final|Final|Endgame|Эндшпиль')].map((n,i)=>'<div class="fiRow"><b>'+n+'</b><span>'+e.ph[i]+'</span><i></i></div>').join('')+'</div>'+(rows.length?'<p><b>'+t('Tipo de golpe|Tipo de golpe|Kind of tactic|Вид удара')+'</b></p><div class="fiTable">':'')+rows.map(([k,n])=>'<div class="fiRow"><b>'+weakName(k)+'</b><span>'+n+'</span><i></i></div>').join('')+(rows.length?'</div>':'')+(e.drill.length?'<button class="main" data-rvdrill>'+t('Treinar castigar estes erros|Entrenar cómo castigar estos errores|Practice punishing these mistakes|Тренировать наказание ошибок')+' ('+e.drill.length+')</button>':'')+'<p class="mut">'+t('É uma leitura rápida, com poucas partidas. Mostra tendência, não certeza.|Es una lectura rápida, con pocas partidas. Muestra una tendencia, no una certeza.|This is a quick read of a few games. It shows a tendency, not a certainty.|Это быстрый просмотр нескольких партий: тенденция, а не точный вывод.')+'</p></section>'}
document.addEventListener('click',e=>{let b=e.target.closest('[data-rverr],[data-rvdrill]');if(!b||!rv)return
if(b.dataset.rverr!==undefined)return rvErrors(rv)
rvDrill=rv.err.drill;visit('problemas');pzLoad().then(()=>pzStart('rival'))})
function rvShow(x){
rv=x;rvAt='';setTimeout(()=>rvCross(x))
let fams=openingBook().families,can=f=>fams.get(f)?.lines.length,line=s=>s.split(' ').map((m,i)=>(i?'1…':'1.')+formatMove(m,i?'b':'w')).join(' ')
let side=s=>{let l=x.rows.filter(r=>r.s===s).sort((a,b)=>rvN(b)-rvN(a)).slice(0,RIVAL.rows),mine=s==='w'?'b':'w';return '<section class="rvS"><h4>'+t('Quando joga de |Cuando juega con |When playing |Когда играет: ')+colorWord(s).toLowerCase()+' · '+x.c[s]+'</h4>'+(x.c[s]?'<p class="mut">'+x.first[s].map(([m,n])=>line(m)+' '+Math.round(100*n/x.c[s])+'%').join(' · ')+'</p><div class="fiTable">'+l.map(r=>'<div class="fiRow"><b>'+esc(translateOpening(r.fam))+'</b><span>'+rvN(r)+' · '+rvPct(r)+'%</span><small>+'+r.w+' ='+r.d+' −'+r.l+'</small>'+(can(r.fam)?'<button data-open-fam="'+openKey(mine,r.fam)+'">'+t('Praticar|Practicar|Practice|Тренировать')+'</button>':'<i></i>')+'</div>').join('')+'</div>':'')+'</section>'}
let weak=x.rows.filter(r=>rvN(r)>=RIVAL.min&&rvPct(r)<50).sort((a,b)=>rvPct(a)-rvPct(b)||rvN(b)-rvN(a)).slice(0,3)
sheet('rival',esc(x.u),'<button data-rival="casa">'+backWord()+'</button><p>'+x.n+t(' partidas recentes| partidas recientes| recent games| недавних партий')+(x.elo?' · '+x.elo:'')+' · '+(x.site==='cc'?'Chess.com':'Lichess')+'</p><section class="rvS"><h4>'+t('O que preparar|Qué preparar|What to prepare|Что подготовить')+'</h4>'+(weak.length?'<ul>'+weak.map(r=>'<li><b>'+esc(translateOpening(r.fam))+'</b>, '+(r.s==='w'?t('com brancas|con blancas|they have White|он белыми'):t('com pretas|con negras|they have Black|он чёрными'))+': '+rvPct(r)+t('% dos pontos em | % de los puntos en |% of the points in |% очков в партиях: ').replace(' %','%')+rvN(r)+t(' partidas.| partidas.| games.|.')+'</li>').join('')+'</ul>':'<p>'+t('Nenhuma abertura com 3 partidas ou mais fica abaixo de 50% dos pontos.|Ninguna apertura con 3 partidas o más baja del 50% de los puntos.|No opening with 3 or more games scores below 50%.|Нет дебюта с 3 и более партиями ниже 50% очков.')+'</p>')+(x.lost>=5?'<p>'+t('Das derrotas, |De las derrotas, |Of their losses, |Из поражений ')+x.short+t(' de | de | of | из ')+x.lost+t(' foram em até 25 lances.| fueron en 25 jugadas o menos.| came within 25 moves.| случились не позже 25-го хода.')+'</p>':'')+'</section>'+side('w')+side('b')+rvBookBox(x)+rvErrBox(x)+'<p class="mut"><small>'+t('Amostra pequena engana: use como pista. “Praticar” abre a abertura com a cor contrária à dele.|Una muestra pequeña engaña: úsala como pista. “Practicar” abre la apertura con el color contrario al suyo.|Small samples mislead, so treat this as a hint. “Practice” opens the line with the opposite color.|Малая выборка обманчива: это лишь подсказка. «Тренировать» открывает дебют за противоположный цвет.')+'</small></p>')}
document.addEventListener('submit',e=>{if(e.target.id!=='rivalForm')return;e.preventDefault();rvGo($('#rivalSite').value,$('#rivalNick').value)})
document.addEventListener('click',e=>{let b=e.target.closest('[data-rival]');if(!b)return;if(b.dataset.rival==='casa')return openRival();let x=rvSaved()[+b.dataset.rival];if(x){rvDrop();rvShow(x)}})
