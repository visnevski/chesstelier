// ---------- Diagnóstico das partidas: as últimas 15 em modo rápido, enquanto a pessoa responde três perguntas.
// É uma prévia: nada daqui entra no histórico, nas notas nem na precisão. Os cortes de erro são os mesmos da análise, só lidos.
const DG={games:15,partial:3,depth:12,check:15,ms:20000,fetch:60,step:100,room:30,top:2800,found:200}
const dgTitle=()=>t('Diagnóstico das partidas|Diagnóstico de tus partidas|Game check-up|Диагностика партий')
let dg=null,dgLoaded=false,dgRun=0,dgWork=null,dgStop=null,dgAsk=null
const dgOk=x=>x?.v===1&&typeof x.u==='string'&&['cc','li'].includes(x.site)&&Array.isArray(x.queue)&&x.queue.length<=60&&x.queue.every(p=>typeof p==='string'&&p.length<200000)&&Array.isArray(x.games)&&x.games.length<=60&&x.games.every(g=>typeof g?.id==='string'&&Array.isArray(g.cards)&&Array.isArray(g.found)&&g.cards.every(c=>typeof c?.fen==='string'&&Array.isArray(c.lines)&&c.lines.length))
async function dgLoad(){if(!dgLoaded){let x=null;try{x=await metaStore('readonly',s=>s.get('retrato'))}catch{}if(!dgLoaded){dgLoaded=true;dg=x&&dgOk(x)?x:null}}return dg}
// Partidas de outra pessoa ficam só na memória desta aba.
const dgSave=()=>{if(dg&&!dg.other)metaStore('readwrite',s=>s.put({...dg,games:dg.games.map(g=>({...g,cards:g.cards.map(({weak,...c})=>c)}))},'retrato')).catch(()=>{})}
const dgBusy=()=>!!dgWork
const dgTotal=()=>dg?dg.games.length+dg.queue.length:0
const dgPct=()=>{let n=dgTotal();return n?Math.min(100,Math.round(100*(dg.games.length+(dgWork?.part||0))/n)):0}

// ---------- Leitura das partidas
const dgClocks=pgn=>[...pgn.matchAll(/\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/g)].map(m=>+m[1]*3600+ +m[2]*60+ +m[3])
function dgHead(pgn,u,site){
let x=rvRead(pgn,u);if(!x)return null
let h=tagsOf(pgn);return {...x,pgn,id:histID(pgn),speed:rhythm(h.TimeControl,site),name:x.s==='w'?h.White:h.Black,when:Date.parse((h.UTCDate||h.Date||'').replaceAll('.','-')+'T'+(h.UTCTime||'12:00:00')+'Z')||0}}
function dgWorkers(){
let n=full&&!fallback?Math.max(1,Math.min(6,threads)):1
return Array.from({length:n},()=>{let w=new Worker(workerURL(true)),o={w,on:null};w.onmessage=e=>o.on?.(String(e.data));w.onerror=()=>o.fail?.();w.postMessage('uci');w.postMessage('setoption name Hash value 16');return o})}
function dgGo(o,fen,depth){return new Promise((ok,no)=>{
let sign=fen.split(' ')[1]==='w'?1:-1,best=null,end=f=>x=>{clearTimeout(timer);o.on=o.fail=null;f(x)},timer=setTimeout(()=>end(no)(Error('engine')),DG.ms*3)
o.fail=()=>end(no)(Error('engine'))
o.on=s=>{let m=s.match(/^info .*?\bdepth (\d+).*? score (cp|mate) (-?\d+)\b(?! (?:upper|lower)bound).*? pv (.+)/);if(m)best={d:+m[1],v:sign*(m[2]==='cp'?Math.max(-C.cpLimit*8,Math.min(C.cpLimit*8,+m[3])):Math.sign(+m[3]||-1)*(C.mateBase-Math.abs(+m[3]))),seq:m[4].trim().split(/\s+/).slice(0,10)};else if(s.startsWith('bestmove'))best?end(ok)(best):end(no)(Error('empty'))}
o.w.postMessage('position fen '+fen);o.w.postMessage('go depth '+depth)})}
// A análise aberta na tela e a partida contra o motor têm prioridade: o diagnóstico espera.
const dgWait=async live=>{while(live()&&(scanning||verifying&&!home||match?.thinking))await pause(400)}
// who e live: o Preparar rival usa a mesma leitura, com o seu próprio andamento.
async function dgGame(pgn,pool,run,who=dg,live=()=>run===dgRun,part=x=>{dgWork.part=x;dgTick()}){
let tags=tagsOf(pgn),head=dgHead(pgn,who.u,who.site);if(!head)return null
let c=new Chess();c.loadPgn(pgn.replace(/\{[^}]*\}/g,' '));let ms=c.history({verbose:true}),side=head.s,sign=side==='w'?1:-1,elo=head.elo,clocks=dgClocks(pgn);if(ms.length<4)return null
let fens=[ms[0].before,...ms.map(m=>m.after)],seq='',left=0;for(let [i,m] of ms.slice(0,C.bookPlies).entries()){seq+=(i?' ':'')+m.san;if(!prefixes.has(seq))break;left=i+1}
let ev=Array(fens.length),todo=fens.map((f,i)=>i).filter(i=>i>=Math.max(0,left-1)),n=todo.length,done=0
let over=new Chess(fens.at(-1)).isGameOver();if(over){let mate=ms.at(-1).san.endsWith('#');ev[fens.length-1]={d:99,v:mate?(ms.length%2?1:-1)*C.mateBase:0,seq:[]};todo=todo.filter(i=>i<fens.length-1)}
let each=async(list,depth,step)=>{await Promise.all(pool.map(async o=>{while(list.length){let i=list.shift();await dgWait(live);if(!live())throw Error('cancel');ev[i]=await dgGo(o,fens[i],depth);if(!live())throw Error('cancel');if(step){done++;part(.85*done/n)}}}))}
await each(todo,DG.depth,true)
let loss=i=>chance(ev[i].v*sign,elo)-chance(ev[i+1].v*sign,elo),mine=ms.map((m,i)=>i).filter(i=>ms[i].color===side&&ev[i]&&ev[i+1])
// Só o que parece erro é conferido mais fundo, antes de contar.
let odd=new Set(mine.filter(i=>loss(i)>C.good).flatMap(i=>[i,i+1]));await each([...odd].filter(i=>ev[i].d<DG.check),DG.check,false)
let cards=[],found=[],top=0,base=+(tags.TimeControl?.match(/^(\d+)/)?.[1]||0),timed=base>0&&clocks.length===ms.length,lowGame=false
let when=head.when,id=head.id,op=head.fam||tags.Opening||''
for(let i of mine){
let m=ms[i],a=ev[i],b=ev[i+1],x=loss(i),low=timed&&clocks[i]<base*C.lowClockFraction,was=chance(a.v*sign,elo);top=Math.max(top,was);lowGame||=low
if(a.seq[0]&&a.seq[0]!==m.lan&&x>C.good){
let k=x>C.mistake?8:x>C.inaccuracy?7:6;if(k<7)continue
cards.push({id:id+':'+(i+1),fen:m.before,san:m.san,color:side,lines:[{v:a.v,seq:a.seq}],after:b.v,reply:b.seq,d:a.d,k,ply:i+1,loss:x,when,op,res:head.r,white:tags.White||'',black:tags.Black||'',we:tags.WhiteElo,be:tags.BlackElo,low,was,end:endgame(m.before)})}
else if(x<=C.excellent){let s=motifs(m.before,a.seq,ms[i-1]),q=PROVADOS.find(q=>s.has(q));if(q)found.push({fen:m.before,san:m.san,color:side,k:q,ply:i+1,when})}}
return {id,when,side,res:head.r,elo,op,name:head.name,foe:side==='w'?tags.Black:tags.White,speed:head.speed,plies:ms.length,left,line:ms.slice(0,Math.min(ms.length,left+1)).map(m=>m.lan),cards,found,top,timed,lowGame,flag:timed&&head.end==='time'&&head.r==='l'}}
async function dgStart(){
if(dgWork||!dg?.queue.length)return
let run=++dgRun,pool=null;dgWork={part:0};dgTick()
try{pool=dgWorkers()
while(dg.queue.length&&run===dgRun){let pgn=dg.queue[0],g=null;dgWork.part=0
try{g=await dgGame(pgn,pool,run)}catch(e){if(run!==dgRun||e.message==='cancel')return;console.warn('diagnóstico',e.message);if(e.message==='engine'){dg.fail=true;break}}
if(run!==dgRun)return
dg.queue.shift();if(g){dg.games=[...dg.games.filter(x=>x.id!==g.id),g].sort((a,b)=>b.when-a.when);delete dg.fail}dgWork.part=0;dg.at=Date.now();dgSave();dgTick(true)}
}catch{if(dg)dg.fail=true}finally{for(let o of pool||[])o.w.terminate();if(run===dgRun){dgWork=null;dgTick(true)}}}
function dgPause(){dgRun++;dgWork=null;dgSave();dgTick(true)}

// ---------- Contas do resultado
const dgCards=()=>dg.games.flatMap(g=>g.cards)
const dgKind=c=>{let w=weakOf(c);return w.theme==='outro'?null:w}
// Cada erro entra em uma área só; o peso é a chance de vitória perdida nele, somada e dividida pelas partidas.
function dgAreaOf(c){let w=dgKind(c);return c.low?'relogio':w?'tatica':c.ply<=NOTES.opening*2?'abertura':c.was>=NOTES.clear?'conversao':c.end?'finais':'descuido'}
const dgAreaName=k=>({relogio:t('Relógio|Reloj|Clock|Время'),tatica:t('Tática|Táctica|Tactics|Тактика'),abertura:t('Abertura|Apertura|Opening|Дебют'),conversao:t('Vantagem que escapou|Ventaja que se escapó|Winning positions let go|Упущенный перевес'),finais:t('Finais|Finales|Endings|Эндшпиль'),descuido:t('Lances sem conferir|Jugadas sin revisar|Unchecked moves|Непроверенные ходы')})[k]
const dgAreaWhy=k=>({relogio:t('Erros com pouco tempo no relógio.|Errores con poco tiempo en el reloj.|Mistakes made with little time left.|Ошибки при нехватке времени.'),tatica:t('Golpes que você permitiu ou não viu.|Golpes que permitiste o no viste.|Shots you allowed or did not see.|Удары, которые вы допустили или не заметили.'),abertura:t('Erros nos primeiros 12 lances.|Errores en las primeras 12 jugadas.|Mistakes in the first 12 moves.|Ошибки в первых 12 ходах.'),conversao:t('Você estava ganhando e errou.|Ibas ganando y fallaste.|You were winning and slipped.|Вы выигрывали и ошиблись.'),finais:t('Erros com poucas peças no tabuleiro.|Errores con pocas piezas en el tablero.|Mistakes with few pieces left.|Ошибки, когда фигур осталось мало.'),descuido:t('Erros sem um golpe claro por trás.|Errores sin un golpe claro detrás.|Mistakes with no clear shot behind them.|Ошибки без явного тактического удара.')})[k]
const DG_AREAS=['tatica','descuido','abertura','conversao','finais','relogio']
function dgAreas(){
let sum=Object.fromEntries(DG_AREAS.map(k=>[k,{k,w:0,list:[]}]));for(let c of dgCards()){let a=sum[dgAreaOf(c)];a.w+=c.loss;a.list.push(c)}
let timed=dg.games.some(g=>g.timed);return Object.values(sum).filter(a=>a.k!=='relogio'||timed).map(a=>({...a,w:100*a.w/dg.games.length})).sort((a,b)=>b.w-a.w)}
function dgThemes(){
let rows=[['matePerdido',t('mate que você deixou passar|mate que dejaste pasar|mate you missed|упущенный мат'),'mate','missed'],['mateSofrido',t('mate que você permitiu|mate que permitiste|mate you allowed|допущенный мат'),'mate','fell'],['pendurada',weakName('pendurada'),'pendurada'],['garfo',weakName('garfo'),'garfo'],['cravada',weakName('cravada'),'cravada'],['espeto',weakName('espeto'),'espeto'],['descoberto',weakName('descoberto'),'descoberto']],all=dgCards().map(c=>[c,dgKind(c)])
return rows.map(([k,name,th,side])=>({k,name:capital(name),th,side,list:all.filter(([c,w])=>w?.theme===th&&(!side||w.side===side)).map(x=>x[0])}))}
function dgOpenings(){let by=new Map();for(let g of dg.games)if(g.op){let k=g.side+g.op,x=by.get(k)||{side:g.side,op:g.op,w:0,d:0,l:0,list:[]};x[g.res]++;x.list.push(g);by.set(k,x)}return [...by.values()].sort((a,b)=>b.list.length-a.list.length).slice(0,4)}
const dgScore=x=>Math.round(100*(x.w+x.d/2)/(x.w+x.d+x.l))
// O botão do treino leva ao que o site já tem.
function dgTrain(a){
let own=dgOwn(a.list)
if(a.k==='tatica'&&own.length)return ['data-dg="treina" data-area="tatica"',t('Treinar essas posições|Entrenar esas posiciones|Practice these positions|Тренировать эти позиции')]
if(a.k==='abertura'){let g=dgLeft();if(g)return ['data-dg="aula"',t('Ver onde você saiu da teoria|Ver dónde saliste de la teoría|See where you left theory|Где вы вышли из теории')]}
return ({relogio:['data-go="pensar"',thTitle()],conversao:['data-go="defesa"',defTitle()],finais:['data-go="finais"',endTitle()],abertura:['data-go="aberturas"',openingsTitle()],tatica:['data-go="problemas"',t('Resolver problemas|Resolver problemas|Solve puzzles|Решать задачи')]})[a.k]||['data-go="prevenir"',prTitle()]}
const dgOwn=l=>[...l].sort((a,b)=>b.loss-a.loss)
// Partida em que a própria pessoa saiu da teoria mais cedo, de uma abertura com lições.
const dgBook=g=>{let c=new Chess(),seq='';for(let u of g.line.slice(0,-1))seq+=(seq?' ':'')+c.move(uciMove(u)).san;return c.moves().filter(s=>prefixes.has(seq+' '+s)).map(s=>[s,eco[seq+' '+s]||''])}
function dgLeft(){let l=dg.games.filter(g=>g.left>=2&&g.plies>g.left&&(g.left%2===0)===(g.side==='w')&&g.line.length===g.left+1&&dgBook(g).length);return l.sort((a,b)=>a.left-b.left)[0]||null}

// ---------- Rating e degraus. Sem prazo e sem previsão: só o próximo número redondo alcançável.
const dgElo=()=>dg.games.find(g=>g.speed===dg.speed&&g.elo)?.elo||dg.games.find(g=>g.elo)?.elo||dg.elo||0
const dgNext=e=>Math.ceil((e+DG.room)/DG.step)*DG.step
function dgSteps(e,goal){let out=[];for(let s=Math.min(dgNext(e),Math.max(goal,e+1));s<goal;s+=DG.step)out.push(s);out.push(goal);return out}
function dgReach(){if(dg.other||!dg.next)return;let e=dgElo();if(e>=dg.next){dg.won=dg.next;dg.next=dgNext(e)}}

// ---------- Páginas
const dgBar=step=>dg&&(dgWork||dg.queue.length)?'<div class="dgBarRow"><div id="dgBar" role="status"><i></i><span></span></div>'+(dgWork&&['trava','tempo','meta'].includes(step)?'<button data-dg="para">'+t('Parar|Parar|Stop|Остановить')+'</button>':'')+'</div>':''
const dgBarText=()=>dg.queue.length?t('Partida |Partida |Game |Партия ')+Math.min(dg.games.length+1,dgTotal())+t(' de | de | of | из ')+dgTotal()+' · '+dgPct()+'%':t('Partidas lidas: |Partidas leídas: |Games read: |Прочитано партий: ')+dg.games.length
function dgTick(whole){
let pct=dgPct(),bar=$('#dgBar'),n=dgCards0();if(bar){bar.querySelector('i').style.width=pct+'%';bar.querySelector('span').textContent=dgBarText();if(!dgWork)bar.parentElement.querySelector('button')?.remove()}
let ring=$('#dgRing');if(ring){ring.style.setProperty('--p',pct);ring.querySelector('b').textContent=pct+'%';$('#dgCount').textContent=dgBarText();html('#dgLive',n);for(let li of document.querySelectorAll('#dgDone li'))li.classList.toggle('tem',pct>=+li.dataset.at)
if(whole&&dgAsk==='monta'&&!dg.queue.length)setTimeout(()=>dgAsk==='monta'&&!away('diagnostico')&&dgSafe(()=>dgShow()),calm()?0:900)}
if(whole&&dgAsk==='fim'&&!away('diagnostico')&&!document.querySelector('#details [data-dg]:focus,#details input:focus'))dgSafe(()=>dgShow(true))}
const dgCards0=()=>{if(!dg)return '';let c=dgCards();return '<b>'+c.length+'</b> '+t('erros sérios achados até agora|errores serios encontrados hasta ahora|serious mistakes found so far|серьёзных ошибок найдено')}
function dgPage(step,body){
dgAsk=step;let k=dg?.goal?Math.max(0,Math.min(1,(dg.goal-600)/2000)):.15
sheet('diagnostico',dgTitle(),dgBar(step)+'<div class="dg" data-step="'+step+'" style="--k:'+k.toFixed(2)+'">'+(['fim','aula','galeria'].includes(step)?'':'<div class="dgBack" aria-hidden="true"></div>')+body+'</div>');dgTick();window.scrollTo(0,0)}
async function openCheckup(){
if(!dgLoaded){sheet('diagnostico',dgTitle(),pupWait());await dgLoad();if(away('diagnostico'))return}
if(!dg)return dgUser()
if(dg.queue.length&&!dg.paused)dgStart()
dgSafe(()=>dg.done||dg.games.length&&dg.paused||!dg.queue.length?dgShow():dgQuestion())}
// Um resultado que não abre nunca deixa a página esperando: a pessoa vê o erro e pode refazer.
function dgSafe(f){try{return f()}catch(e){console.error('diagnóstico',e);dgPage('falha','<p>'+t('Não deu para mostrar este resultado.|No se pudo mostrar este resultado.|This result could not be shown.|Не удалось показать результат.')+'</p><div class="row wrap"><button class="main" data-dg="volta">'+t('Tentar de novo|Reintentar|Try again|Повторить')+'</button><button data-dg="nome">'+t('Fazer outro diagnóstico|Hacer otro diagnóstico|Run a new check-up|Новая диагностика')+'</button></div>')}}
function dgUser(msg=''){
let own=['cc','li'].flatMap(s=>ownNicks(s).map(u=>[s,u])),site=dgUser.site||own[0]?.[0]||activeSite
dgPage('nome','<h3>'+t('Qual é o seu usuário?|¿Cuál es tu usuario?|What is your username?|Какой у вас ник?')+'</h3>'+(own.length?'<div class="dgPick">'+own.slice(0,4).map(([s,u])=>'<button class="main" data-dg="conta" data-site="'+s+'" data-u="'+esc(u)+'">'+esc(u)+' · '+siteName(s)+'</button>').join('')+'</div>':'')+
'<form id="dgForm"><div class="modes" role="group">'+['cc','li'].map(s=>'<button type="button" data-dg="site" data-site="'+s+'" aria-pressed="'+(s===site)+'" class="'+(s===site?'on':'')+'">'+siteName(s)+'</button>').join('')+'</div><div class="row"><input id="dgNick" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" aria-label="'+t('Usuário|Usuario|Username|Ник')+'" placeholder="'+t('Seu usuário|Tu usuario|Your username|Ваш ник')+'"><button class="main">'+t('Continuar|Continuar|Continue|Дальше')+'</button></div></form><p id="dgMsg" role="status">'+msg+'</p>'+
'<div class="famosos"><small>'+t('Ou veja o diagnóstico de|O mira el diagnóstico de|Or see the check-up of|Или посмотрите диагностику:')+'</small>'+FAMOUS.map(([u,n,i])=>'<button data-dg="famoso" data-u="'+u+'"><i aria-hidden="true">'+i+'</i>'+n+'</button>').join('')+'</div>'+
'<p class="mut">'+t('O site lê suas últimas partidas públicas e o motor roda aqui, no seu aparelho.|El sitio lee tus últimas partidas públicas y el motor corre aquí, en tu dispositivo.|The site reads your latest public games and the engine runs here, on your device.|Сайт читает ваши последние открытые партии, а движок работает на вашем устройстве.')+'</p><button class="sublinha" data-go="inicio">'+t('Agora não|Ahora no|Not now|Не сейчас')+'</button>')}
let dgFound=null
async function dgFind(site,u,other=false){
u=u.trim().toLowerCase();let say=x=>{if($('#dgMsg'))$('#dgMsg').textContent=x};if(!/^[a-z0-9_-]{2,40}$/.test(u))return say(t('Confira o nick.|Comprueba el nombre.|Check the username.|Проверьте ник.'))
dgStop?.abort();let stop=dgStop=new AbortController();say(t('Buscando partidas…|Buscando partidas…|Fetching games…|Загружаем партии…'));$('#dgMsg')?.insertAdjacentHTML('beforeend',' <button class="sublinha" data-dg="cancela">'+t('Cancelar|Cancelar|Cancel|Отмена')+'</button>')
try{if(!navigator.onLine)throw Error('offline');await linesOnce?.();let list=await rvFetch(site,u,stop.signal,(p,u)=>dgHead(p,u,site),DG.fetch);if(stop.signal.aborted||away('diagnostico'))return
if(!list.length)return say(t('Nenhuma partida pública recente desse nick.|Ninguna partida pública reciente de ese nombre.|No recent public games for that username.|Нет недавних открытых партий у этого ника.'))
let by={};for(let g of list)(by[g.speed]??=[]).push(g);dgFound={site,u,other,name:list[0].name,list,by:Object.entries(by).sort((a,b)=>b[1].length-a[1].length)}
if(ownNicks(site).includes(u))return dgSpeed();if(other)return dgSpeed()
dgPage('voce','<h3>'+t('É você?|¿Eres tú?|Is this you?|Это вы?')+'</h3><div class="dgWho"><span class="face" aria-hidden="true">'+esc(initials(dgFound.name))+'</span><div><b>'+esc(dgFound.name)+'</b><small>'+siteName(site)+'</small></div></div><div class="tiles">'+dgFound.by.slice(0,3).map(([s,l])=>'<div><small>'+speedLabel(s)+'</small><b>'+(l[0].elo||'—')+'</b><small>'+dgRecent(l.length)+'</small></div>').join('')+'</div><div class="dgPick"><button class="main" data-dg="sou">'+t('Sim, sou eu|Sí, soy yo|Yes, that is me|Да, это я')+'</button><button data-dg="naosou">'+t('Não, só estou vendo|No, solo estoy mirando|No, just looking|Нет, просто смотрю')+'</button><button class="sublinha" data-dg="nome">'+t('Trocar usuário|Cambiar usuario|Change username|Сменить ник')+'</button></div>')
}catch(e){if(e.name==='AbortError'||away('diagnostico'))return;say(friendly(!navigator.onLine||e.message==='offline'?'offline':e.message==='429'?'limit':['404','403','401'].includes(e.message)?'nick':'service'))}}
const dgRecent=n=>n+' '+(n===1?t('partida recente|partida reciente|recent game|недавняя партия'):t('partidas recentes|partidas recientes|recent games|недавних партий'))
const speedLabel=s=>({classical:t('Clássica|Clásica|Classical|Классика')})[s]||speedName(s)||s
function dgSpeed(){
let f=dgFound;if(f.by.length===1)return dgBegin(f.by[0][0])
dgPage('ritmo','<h3>'+(f.other?t('Qual ritmo?|¿Qué ritmo?|Which time control?|Какой контроль?'):t('Qual ritmo você quer melhorar?|¿Qué ritmo quieres mejorar?|Which time control do you want to improve?|Какой контроль улучшаем?'))+'</h3><div class="dgPick">'+f.by.map(([s,l],i)=>'<button class="'+(i?'':'main')+'" data-dg="ritmo" data-s="'+s+'">'+speedLabel(s)+'<small>'+dgRecent(l.length)+(i?'':' · '+t('o que você mais joga|lo que más juegas|your most played|играете чаще всего'))+'</small></button>').join('')+'</div>')}
function dgBegin(speed){
let f=dgFound,list=f.list.filter(g=>g.speed===speed).slice(0,DG.games);dgRun++;dgWork=null
dg={v:1,site:f.site,u:f.u,name:f.name,speed,elo:list[0].elo,other:f.other||undefined,games:[],queue:list.map(g=>g.pgn),at:Date.now()};dgSave();dgStart();dgQuestion()}
// Atualiza sem perguntar de novo: só as partidas que ainda não foram lidas.
async function dgRefresh(){
let b=$('[data-dg=atualiza]');if(b)b.disabled=true;let say=x=>{if($('#dgSay'))$('#dgSay').textContent=x};say(t('Buscando partidas…|Buscando partidas…|Fetching games…|Загружаем партии…'))
try{let me=dg,list=(await rvFetch(dg.site,dg.u,new AbortController().signal,(p,u)=>dgHead(p,u,me.site),DG.fetch)).filter(g=>g.speed===me.speed).slice(0,DG.games);if(dg!==me)return
let have=new Set(dg.games.map(g=>g.id)),fresh=list.filter(g=>!have.has(g.id));if(list[0]?.elo)dg.elo=list[0].elo
if(!fresh.length){if(b)b.disabled=false;return say(t('Nenhuma partida nova desde a última leitura.|Ninguna partida nueva desde la última lectura.|No new games since the last reading.|Новых партий нет.'))}
let ids=new Set(list.map(g=>g.id));dg.games=dg.games.filter(g=>ids.has(g.id));dg.queue=fresh.map(g=>g.pgn);dg.paused=false;dgSave();dgStart();dgShow()
}catch(e){if(b)b.disabled=false;say(friendly(navigator.onLine?e.message==='429'?'limit':'service':'offline'))}}
const DG_HOLDS=()=>[['tatica',t('Não vejo os golpes|No veo los golpes|I miss tactics|Не вижу удары')],['relogio',t('O tempo acaba|Se me acaba el tiempo|I run out of time|Не хватает времени')],['abertura',t('Saio mal da abertura|Salgo mal de la apertura|I come out of the opening worse|Плохо выхожу из дебюта')],['conversao',t('Ganho e deixo escapar|Voy ganando y se me escapa|I get winning positions and lose them|Упускаю выигранное')],['nao',t('Não sei|No lo sé|I am not sure|Не знаю')]]
function dgQuestion(){
if(dg.other)return dgBuild()
let skip='<button class="sublinha" data-dg="pula">'+t('Pular|Saltar|Skip|Пропустить')+'</button>'
if(dg.trava==null)return dgPage('trava','<h3>'+t('O que mais te trava?|¿Qué es lo que más te frena?|What holds you back most?|Что мешает больше всего?')+'</h3><div class="dgPick">'+DG_HOLDS().map(([k,n])=>'<button data-dg="trava" data-v="'+k+'">'+n+'</button>').join('')+'</div>'+skip)
if(dg.tempo==null)return dgPage('tempo','<h3>'+t('Quanto tempo por dia dá para treinar?|¿Cuánto tiempo al día puedes entrenar?|How much time a day can you practice?|Сколько времени в день на тренировку?')+'</h3><div class="dgPick">'+[5,10,20,30].map(n=>'<button data-dg="tempo" data-v="'+n+'">'+n+' min</button>').join('')+'</div>'+skip)
if(dg.goal==null&&dg.elo){let from=dgNext(dg.elo),to=Math.max(DG.top,from+400),v=Math.min(to,from+300);return dgPage('meta','<h3>'+t('Qual rating você sonha em ter?|¿Qué rating sueñas con tener?|What rating do you dream of?|О каком рейтинге вы мечтаете?')+'</h3><p class="dgGoal"><b id="dgGoalN">'+v+'</b><small>'+speedLabel(dg.speed)+' · '+t('hoje: |hoy: |today: |сейчас: ')+dg.elo+'</small></p><input type="range" id="dgGoal" min="'+from+'" max="'+to+'" step="50" value="'+v+'" aria-label="'+t('Rating dos sonhos|Rating soñado|Dream rating|Рейтинг мечты')+'"><p class="mut">'+t('O próximo degrau é |El próximo escalón es |The next step is |Следующая ступень: ')+'<b>'+from+'</b>. '+t('Sem prazo: ninguém consegue prometer quando.|Sin plazo: nadie puede prometer cuándo.|No deadline: nobody can promise when.|Без сроков: обещать их нельзя.')+'</p><button class="main" data-dg="meta">'+t('É essa|Es esa|That one|Выбрать')+'</button>'+skip)}
dgBuild()}
function dgBuild(){
if(!dg.queue.length)return dgShow()
dgPage('monta','<h3>'+(dg.other?t('Lendo as partidas de |Leyendo las partidas de |Reading games by |Читаем партии: ')+esc(dg.name):t('Montando o seu plano|Armando tu plan|Building your plan|Составляем ваш план'))+'</h3><div id="dgRing" style="--p:0"><b>0%</b></div><p id="dgCount"></p><p id="dgLive"></p><ul id="dgDone">'+[[7,t('Aberturas|Aperturas|Openings|Дебюты')],[30,t('Tática|Táctica|Tactics|Тактика')],[55,t('Relógio|Reloj|Clock|Время')],[80,t('Finais|Finales|Endings|Эндшпиль')],[100,t('Primeiro treino|Primer entrenamiento|First practice|Первая тренировка')]].map(([n,x])=>'<li data-at="'+n+'">'+x+'</li>').join('')+'</ul><div class="row wrap">'+(dg.games.length>=DG.partial?'':'')+'<button data-dg="parcial">'+t('Ver o que já deu|Ver lo que hay|See what is ready|Посмотреть готовое')+'</button><button class="sublinha" data-dg="para">'+t('Parar por agora|Parar por ahora|Stop for now|Остановить')+'</button></div>'+(dg.goal?'<p class="mut">'+dg.elo+' → '+dg.goal+'</p>':''))}
const dgPos=(c,name,tag)=>'<button class="dgPos" data-dg="pos" data-id="'+esc(c.id||'')+'" data-f="'+esc(c.id?'':c.fen)+'">'+miniBoard(c.fen.split(' ')[0],name).split('<small>')[0]+'<small>'+tag+'</small></button>'
function dgShow(soft){
let n=dg.games.length,y=soft?window.scrollY:0
if(!n)return dg.fail?dgPage('falha','<p>'+t('O motor não conseguiu ler essas partidas. Tente de novo.|El motor no pudo leer esas partidas. Inténtalo de nuevo.|The engine could not read these games. Try again.|Движок не смог прочитать партии. Попробуйте ещё раз.')+'</p><button class="main" data-dg="segue">'+t('Tentar de novo|Reintentar|Try again|Повторить')+'</button>'):dgBuild()
let areas=dgAreas(),a=areas[0],good=areas.filter(x=>x.w<Math.max(1,a.w*.2)).slice(-2),themes=dgThemes(),ops=dgOpenings(),me=!dg.other,part=dg.queue.length>0
dgReach();if(!part&&!dg.done){dg.done=true;if(dg.goal)dg.next=dgNext(dgElo())}dgSave()
let timed=dg.games.filter(g=>g.timed),low=timed.filter(g=>g.lowGame).length,flags=timed.filter(g=>g.flag).length,clear=dg.games.filter(g=>g.top>=NOTES.clear),lost=clear.filter(g=>g.res!=='w').length,tr=a.w>0&&dgTrain(a),said=DG_AREAS.includes(dg.trava)?areas.findIndex(x=>x.k===dg.trava):-1
let e=dgElo(),steps=dg.goal?dgSteps(e,dg.goal):[],tick=t('de | de | of | из ').trim()
dgPage('fim',(dg.won?'<div class="dgWon" role="status"><b>'+dg.won+'</b><p>'+t('Você bateu este degrau. O próximo é |Alcanzaste este escalón. El próximo es |You reached this step. Next up: |Ступень взята. Следующая: ')+dg.next+'.</p></div>':'')+
(part?'':'<div class="row wrap dgNow"><small>'+t('Última leitura: |Última lectura: |Last reading: |Последнее чтение: ')+new Date(dg.at).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</small><button data-dg="atualiza">'+t('Atualizar com partidas novas|Actualizar con partidas nuevas|Update with new games|Добавить новые партии')+'</button><span id="dgSay" role="status"></span></div>')+(dg.other?'<p class="mut" id="dgLook"><small>'+t('Diagnóstico de outra pessoa: ele não fica salvo neste aparelho.|Diagnóstico de otra persona: no se guarda en este dispositivo.|Someone else’s checkup: it is not saved on this device.|Диагностика другого игрока: на этом устройстве она не сохраняется.')+'</small></p>':'')+
'<p class="mut">'+esc(dg.name)+' · '+speedLabel(dg.speed)+' · '+n+' '+(n===1?t('partida|partida|game|партия'):t('partidas|partidas|games|партий'))+(part?' · '+t('resultado parcial, ainda lendo|resultado parcial, aún leyendo|partial result, still reading|частичный результат'):'')+'<br>'+t('Prévia rápida: conta só erros sérios e não muda suas notas. A análise completa de cada partida vai mais fundo.|Vista rápida: cuenta solo errores serios y no cambia tus notas. El análisis completo de cada partida va más a fondo.|Quick preview: it counts only serious mistakes and does not change your ratings here. The full analysis of each game goes deeper.|Быстрый обзор: считаются только серьёзные ошибки, оценки не меняются. Полный разбор партии глубже.')+'</p>'+
(part&&!dgWork?'<p><button class="main" data-dg="segue">'+t('Continuar a leitura|Seguir leyendo|Keep reading|Продолжить')+' · '+n+' / '+dgTotal()+'</button></p>':part?'<p><button data-dg="para">'+t('Parar por agora|Parar por ahora|Stop for now|Остановить')+'</button></p>':'')+
(a.w>0?'<section class="dgFirst"><h3>'+(me?t('Comece por |Empieza por |Start with |Начните с: '):t('O que mais pesa: |Lo que más pesa: |What weighs most: |Важнее всего: '))+dgAreaName(a.k).toLocaleLowerCase(locale())+'</h3><p>'+dgAreaWhy(a.k)+' '+a.list.length+' '+t('em |en |in |в ')+n+' '+t('partidas.|partidas.|games.|партиях.')+'</p>'+(me&&said>=0?'<p class="mut">'+(said===0?t('É o mesmo que você tinha dito.|Es lo mismo que habías dicho.|That matches what you told us.|Это совпадает с вашим ответом.'):t('Você disse “|Dijiste “|You said “|Вы ответили «')+dgAreaName(dg.trava).toLocaleLowerCase(locale())+t('”; nas partidas, outra coisa pesou mais.|”; en las partidas, otra cosa pesó más.|”; in your games, something else weighed more.|», но в партиях важнее другое.'))+'</p>':'')+(me&&tr?'<button class="main" '+tr[0]+'>'+tr[1]+'</button>':'')+'</section>':'<section><h3>'+t('Nenhum erro sério nessas partidas|Ningún error serio en esas partidas|No serious mistakes in these games|Серьёзных ошибок нет')+'</h3></section>')+
'<section><h4>'+t('O que aconteceu|Qué pasó|What happened|Что произошло')+'</h4><div class="dgNums">'+themes.map(x=>'<button data-dg="tema" data-v="'+x.k+'"'+(x.list.length?'':' disabled')+'><b>'+x.list.length+'</b><span>'+x.name+'</span></button>').join('')+'</div></section>'+
'<section><h4>'+t('Do que mais pesa ao que menos pesa|De lo que más pesa a lo que menos|From heaviest to lightest|От важного к мелкому')+'</h4><ol class="dgAreas">'+areas.map(x=>'<li><button data-dg="area" data-v="'+x.k+'"'+(x.list.length?'':' disabled')+'><b>'+dgAreaName(x.k)+'</b><i style="width:'+(a.w?Math.round(100*x.w/a.w):0)+'%"></i><small>'+x.list.length+' '+t('erros sérios|errores serios|serious mistakes|серьёзных ошибок')+'</small></button></li>').join('')+'</ol><small class="mut">'+t('A barra soma a chance de vitória perdida nesses erros.|La barra suma la probabilidad de victoria perdida en esos errores.|The bar adds up the winning chances lost in those mistakes.|Полоса — сумма потерянных в ошибках шансов на победу.')+'</small>'+(good.length&&n>=5?'<p>'+t('Onde está bem: |Donde vas bien: |Where it goes well: |Что хорошо: ')+good.map(x=>dgAreaName(x.k).toLocaleLowerCase(locale())).join(', ')+'.</p>':'')+'</section>'+
(ops.length?'<section><h4>'+t('Aberturas mais jogadas|Aperturas más jugadas|Most played openings|Частые дебюты')+'</h4><ul class="dgOps">'+ops.map(x=>'<li><b>'+esc(translateOpening(x.op))+'</b><small>'+colorWord(x.side)+' · '+x.w+winsLetter()+' '+x.d+drawsLetter()+' '+x.l+lossLetter()+'</small><strong>'+dgScore(x)+'%</strong></li>').join('')+'</ul><small class="mut">'+t('Pontos feitos; com poucas partidas, é só um sinal.|Puntos logrados; con pocas partidas, es solo una señal.|Points scored; with few games it is only a hint.|Набранные очки; при малом числе партий это лишь намёк.')+'</small>'+(dgLeft()?'<p><button data-dg="aula">'+t('Mini aula: onde saiu da teoria|Mini clase: dónde salió de la teoría|Mini lesson: where theory ended|Мини-урок: выход из теории')+'</button></p>':'')+'</section>':'')+
(timed.length||clear.length?'<section><h4>'+t('Relógio e vantagem|Reloj y ventaja|Clock and winning positions|Время и перевес')+'</h4><dl class="contas">'+(timed.length?'<div><dt>'+t('Ficou com menos de 10% do tempo|Quedó con menos del 10% del tiempo|Fell below 10% of the time|Осталось меньше 10% времени')+'</dt><dd>'+low+' '+tick+' '+timed.length+'</dd></div><div><dt>'+t('Perdeu no tempo|Perdió por tiempo|Lost on time|Проиграно по времени')+'</dt><dd>'+flags+'</dd></div>':'')+(clear.length?'<div><dt>'+t('Teve vantagem clara e não venceu|Tuvo ventaja clara y no ganó|Had a clear edge and did not win|Был явный перевес, но не победа')+'</dt><dd>'+lost+' '+tick+' '+clear.length+'</dd></div>':'')+'</dl></section>':'')+
(me&&steps.length?'<section><h4>'+t('Caminho até |Camino a |Road to |Путь к ')+dg.goal+'</h4><ol class="dgSteps"><li class="tem"><b>'+e+'</b><small>'+t('hoje|hoy|today|сейчас')+'</small></li>'+(steps.length>6?[...steps.slice(0,4),null,steps.at(-1)]:steps).map((s,i)=>s==null?'<li aria-hidden="true"><b>…</b></li>':'<li class="'+(i?'':'now')+'"><b>'+s+'</b><small>'+(s===dg.goal?t('seu sonho|tu sueño|your dream|мечта'):areas.filter(x=>x.w>0).length?dgAreaName(areas.filter(x=>x.w>0)[i%areas.filter(x=>x.w>0).length].k):'')+'</small></li>').join('')+'</ol><small class="mut">'+t('Os degraus são números redondos e o treino segue a ordem dos seus erros. Não é previsão.|Los escalones son números redondos y el entrenamiento sigue el orden de tus errores. No es una predicción.|Steps are round numbers and practice follows the order of your mistakes. It is not a forecast.|Ступени — круглые числа, тренировка идёт по порядку ваших ошибок. Это не прогноз.')+'</small></section>':'')+
(me?dgDay(areas)+dgVow():'')+
'<div class="row wrap"><button data-dg="nome">'+t('Outro usuário ou ritmo|Otro usuario o ritmo|Another username or time control|Другой ник или контроль')+'</button>'+(me?'<button data-dg="meta2">'+t('Mudar a meta|Cambiar la meta|Change the goal|Изменить цель')+'</button><button class="sublinha" data-dg="apaga">'+t('Apagar o diagnóstico|Borrar el diagnóstico|Delete the check-up|Удалить диагностику')+'</button>':'')+'</div>')
if(dg.won){dg.won=null;dgSave()}
if(soft)window.scrollTo(0,y)}

// ---------- Primeiro dia: três ou quatro tarefas tiradas das falhas, que a própria pessoa marca.
function dgTasks(areas){
let out=[],seen=new Set();for(let x of areas.filter(x=>x.w>0).slice(0,2)){let [attr,name]=dgTrain(x);if(!seen.has(attr)){seen.add(attr);out.push([x.k,attr,name])}}
let th=dgThemes().sort((a,b)=>b.list.length-a.list.length)[0];if(th?.list.length)out.push(['tema','data-dg="problema" data-v="'+th.th+'"',t('Problemas: |Problemas: |Puzzles: |Задачи: ')+weakName(th.th)])
out.push(['jogo','data-go="clube"',t('Uma partida contra o Parceiro de clube|Una partida contra el Compañero de club|One game against the Club partner|Партия с клубным партнёром')]);return out.slice(0,4)}
function dgDay(areas){
let done=dg.day?.at===dayKey()?dg.day.done:[],l=dgTasks(areas)
return '<section id="dgDay"><h4>'+t('Para hoje|Para hoy|For today|На сегодня')+(dg.tempo?' · '+dg.tempo+' min':'')+'</h4><ul>'+l.map(([k,attr,name])=>'<li><input type="checkbox" data-dgtask="'+k+'" aria-label="'+t('Feito: |Hecho: |Done: |Готово: ')+esc(name)+'"'+(done.includes(k)?' checked':'')+'><button '+attr+'>'+name+'</button></li>').join('')+'</ul></section>'}
function dgVow(){
let on=wkPrefs().goal?.k==='dias'&&wkPrefs().goal.n>=5
return '<section id="dgVow"><h4>'+t('Compromisso, se quiser|Compromiso, si quieres|A commitment, if you like|Обещание, если хотите')+'</h4>'+(dg.vow&&on?'<p>✓ '+t('Combinado: treinar 5 dias por semana. A contagem fica em Sua semana, e falhar não zera nada.|Hecho: entrenar 5 días por semana. La cuenta está en Tu semana, y fallar no borra nada.|Deal: practice 5 days a week. Your week keeps count, and missing a day resets nothing.|Договорились: 5 дней в неделю. Счёт — на странице недели, пропуск ничего не обнуляет.')+'</p><button class="sublinha" data-go="semana">'+wkTitle()+'</button>':'<label class="dgSlide"><span>'+t('Deslize até o fim: treinar 5 dias por semana|Desliza hasta el final: entrenar 5 días por semana|Slide to the end: practice 5 days a week|Сдвиньте до конца: 5 дней в неделю')+'</span><input type="range" id="dgVowGo" min="0" max="100" value="0"></label>')+'</section>'}

// ---------- Galeria: todas as posições de um tema ou de uma área.
let dgView=null
function dgGallery(kind,v,only=''){
dgView={kind,v,only};let th=kind==='tema'?dgThemes().find(x=>x.k===v):null,k=th?.th,name=th?weakName(k):dgAreaName(v)
let l=(th?dgCards().filter(c=>dgKind(c)?.theme===k):dgAreas().find(x=>x.k===v).list).map(c=>({c,s:dgKind(c)?.side||'erro'})),hit=th?dg.games.flatMap(g=>g.found.filter(f=>f.k===k)).map(c=>({c,s:'found'})):[],all=[...l,...hit],label={found:t('Encontrei|Encontré|Found|Нашёл'),missed:t('Deixei passar|Dejé pasar|Missed|Упустил'),fell:t('Permiti|Permití|Allowed|Допустил'),erro:t('Erro|Error|Mistake|Ошибка')}
if(!only&&th?.side)only=dgView.only=th.side
if(only==='todas')only=''
let show=all.filter(x=>!only||x.s===only).sort((a,b)=>b.c.when-a.c.when||a.c.ply-b.c.ply),bad=show.filter(x=>x.s!=='found').map(x=>x.c)
dgPage('galeria','<button class="sublinha crumb" data-dg="volta">← '+t('Resultado|Resultado|Result|Результат')+'</button><h3>'+name+'</h3>'+(th?'<div class="modes" role="group">'+['','found','missed','fell'].map(s=>'<button data-dg="filtro" data-v="'+s+'" aria-pressed="'+(only===s)+'" class="'+(only===s?'on':'')+'">'+(s?label[s]:t('Todas|Todas|All|Все'))+' · '+all.filter(x=>!s||x.s===s).length+'</button>').join('')+'</div>':'')+(bad.length&&!dg.other?'<p><button class="main" data-dg="treinaesta">'+t('Treinar estas posições|Entrenar estas posiciones|Practice these positions|Тренировать эти позиции')+' · '+Math.min(WEAK.drill,bad.length)+'</button></p>':'')+'<div class="dgGrid">'+show.slice(0,60).map(({c,s})=>dgPos(c,name,label[s]+' · '+Math.ceil(c.ply/2)+(c.color==='w'?'. ':'… ')+formatMove(c.san,c.color))).join('')+'</div>'+(show.length?'':'<p class="mut">'+t('Nenhuma posição aqui.|Ninguna posición aquí.|No positions here.|Здесь пока пусто.')+'</p>'))
dgView.bad=bad}
// ---------- Mini aula: o lance em que a pessoa saiu da teoria, em uma partida dela.
function dgLesson(){
let g=dgLeft();if(!g)return dgShow();let c=new Chess(),sans=[];for(let u of g.line.slice(0,-1))sans.push(c.move(uciMove(u)).san)
let fen=c.fen(),mine=c.move(uciMove(g.line.at(-1))),book=dgBook(g),fam=openingBook().families.get(g.op)?.lines.length?g.op:null,no=Math.floor(sans.length/2)+1+(g.side==='w'?'. ':'… ')
dgPage('aula','<button class="sublinha crumb" data-dg="volta">← '+t('Resultado|Resultado|Result|Результат')+'</button><h3>'+esc(translateOpening(g.op))+'</h3><p>'+t('Contra |Contra |Against |Против ')+esc(g.foe||'—')+t(', você jogou |, jugaste |, you played |: вы сыграли ')+'<b>'+no+formatMove(mine)+'</b>'+t(', que não está na lista de aberturas do site. Isso não quer dizer que seja ruim.|, que no está en la lista de aperturas del sitio. Eso no significa que sea malo.|, which is not in the site’s opening list. That does not make it bad.|, этого хода нет в нашем списке дебютов. Это не значит, что он плохой.')+'</p><div class="dgLesson">'+'<div class="dgBoard">'+miniBoard(fen.split(' ')[0],esc(translateOpening(g.op))).split('<small>')[0]+'</div><div><h4>'+t('Lances conhecidos aqui|Jugadas conocidas aquí|Known moves here|Известные ходы здесь')+'</h4><ul>'+book.slice(0,6).map(([s,n])=>'<li><b>'+no+formatMove(s,g.side)+'</b>'+(n?' <small>'+esc(translateOpening(n.replace(/^[A-E]\d\d · /,'')))+'</small>':'')+'</li>').join('')+'</ul><div class="row wrap"><button data-dg="tabuleiro">'+t('Ver no tabuleiro|Ver en el tablero|Open on the board|Открыть на доске')+'</button>'+(fam&&!dg.other?'<button class="main" data-dg="licao">'+t('Treinar esta abertura|Entrenar esta apertura|Practice this opening|Тренировать дебют')+'</button>':'')+'</div></div></div>')}

// ---------- Convite no Início e no Caderno
async function dgCall(){
await dgLoad();let own=['cc','li'].some(s=>ownNicks(s).length)
if(!dg||dg.other)return kept('paw.retratoNao')==='1'?'':'<div id="dgHome"><p>'+(own?t('O que mais aparece nas suas últimas 15 partidas?|¿Qué se repite en tus últimas 15 partidas?|What keeps coming up in your last 15 games?|Что повторяется в ваших последних 15 партиях?'):t('Diga seu usuário e veja o que treinar primeiro.|Di tu usuario y mira qué entrenar primero.|Enter your username and see what to practice first.|Укажите ник и узнайте, с чего начать.'))+'</p><button class="main" data-go="diagnostico">'+t('Fazer o diagnóstico|Hacer el diagnóstico|Run the check-up|Пройти диагностику')+'</button><button class="sublinha" data-dg="nao">'+t('Não mostrar|No mostrar|Hide|Скрыть')+'</button></div>'
if(dg.queue.length)return '<div id="dgHome"><p>'+dgTitle()+': <b>'+dg.games.length+' / '+dgTotal()+'</b></p><button class="main" data-go="diagnostico">'+t('Continuar|Continuar|Continue|Продолжить')+'</button></div>'
let a=dgAreas()[0];return '<div id="dgHome"><p>'+dgTitle()+': '+(a?.w>0?dgAreaName(a.k).toLocaleLowerCase(locale()):'✓')+(dg.next?' · '+t('próximo degrau |próximo escalón |next step |ступень ')+'<b>'+dg.next+'</b>':'')+'</p><button data-go="diagnostico">'+t('Abrir|Abrir|Open|Открыть')+'</button></div>'}

document.addEventListener('submit',e=>{if(e.target.id!=='dgForm')return;e.preventDefault();dgFind(document.querySelector('#dgForm [aria-pressed=true]').dataset.site,$('#dgNick').value)})
document.addEventListener('input',e=>{
if(e.target.id==='dgGoal'){$('#dgGoalN').textContent=e.target.value;document.querySelector('.dg').style.setProperty('--k',Math.max(0,Math.min(1,(e.target.value-600)/2000)))}
if(e.target.id==='dgVowGo'&&+e.target.value>=97){let x=wkPrefs();x.goal={k:'dias',n:5};x.off=false;wkSave(x);dg.vow=true;dgSave();$('#dgVow').outerHTML=dgVow()}})
document.addEventListener('change',e=>{
if(e.target.id==='dgVowGo'&&+e.target.value<97)e.target.value=0
let k=e.target.dataset?.dgtask;if(!k)return;let d=dg.day?.at===dayKey()?dg.day:{at:dayKey(),done:[]};d.done=e.target.checked?[...new Set([...d.done,k])]:d.done.filter(x=>x!==k);dg.day=d;dgSave()})
document.addEventListener('click',e=>{
let b=e.target.closest('[data-dg]');if(!b||b.disabled)return;let d=b.dataset,k=d.dg,v=d.v
let act={site(){dgUser.site=d.site;let x=$('#dgNick').value;dgUser();$('#dgNick').value=x;$('#dgNick').focus()},conta:()=>dgFind(d.site,d.u),famoso:()=>dgFind('cc',d.u,true),nome(){dgStop?.abort();dgUser()},
sou(){changeAccount(accountKey(dgFound.site,dgFound.u),'yes');keep('paw.'+dgFound.site,dgFound.u);dgSpeed()},naosou(){dgFound.other=true;dgSpeed()},ritmo:()=>dgBegin(d.s),
trava(){dg.trava=v;dgSave();dgQuestion()},tempo(){dg.tempo=+v;dgSave();dgQuestion()},meta(){dg.goal=+$('#dgGoal').value;dg.next=dgNext(dg.elo);dgSave();dgQuestion()},meta2(){dg.goal=null;dg.elo=dgElo();dgQuestion()},
pula(){if(dgAsk==='trava')dg.trava='';else if(dgAsk==='tempo')dg.tempo=0;else dg.goal=0;dgSave();dgQuestion()},
parcial(){if(dg.games.length)dgShow();else toast(t('A primeira partida ainda está sendo lida.|La primera partida aún se está leyendo.|The first game is still being read.|Первая партия ещё читается.'))},cancela(){dgStop?.abort();dgUser()},para(){dg.paused=true;dgPause();dg.games.length?dgShow():dgPage('falha','<p>'+t('Parado. O que já foi lido fica guardado.|Detenido. Lo leído queda guardado.|Stopped. What was read is kept.|Остановлено. Прочитанное сохранено.')+'</p><button class="main" data-dg="segue">'+t('Continuar|Continuar|Continue|Продолжить')+'</button>')},segue(){dg.paused=false;delete dg.fail;dgStart();dg.games.length?dgShow():dgBuild()},
volta:()=>dgShow(),tema:()=>dgGallery('tema',v),area:()=>dgGallery('area',v),filtro:()=>dgGallery('tema',dgView.v,v||'todas'),treinaesta:()=>startDrill('weak',dgOwn(dgView.bad).slice(0,WEAK.drill)),treina:()=>startDrill('weak',dgOwn(dgAreas().find(a=>a.k===d.area).list).slice(0,WEAK.drill)),
pos(){let c=dgCards().find(c=>c.id===d.id);if(c&&!dg.other)return startDrill('weak',[c]);closePage();openFree({fen:c?c.fen:d.f,side:(c?c.fen:d.f).split(' ')[1]})},
aula:()=>dgLesson(),tabuleiro(){let g=dgLeft();closePage();openFree({fen:START,line:g.line,at:g.line.length-1,side:g.side})},licao(){let g=dgLeft();$('#details').close();startLesson(g.side,g.op)},
problema(){let q={mate:'mate2'}[v]||v;goRun++;goAfter=['problemas','[data-pztheme='+q+']'];visit('problemas')},atualiza:()=>dgRefresh(),nao(){keep('paw.retratoNao','1');$('#dgHome')?.remove()},
apaga(){if(!confirm(t('Apagar o diagnóstico deste aparelho?|¿Borrar el diagnóstico de este dispositivo?|Delete the check-up from this device?|Удалить диагностику с этого устройства?')))return;dgPause();dg=null;metaStore('readwrite',s=>s.delete('retrato')).catch(()=>{});dgUser()}}[k];if(act)dgSafe(act)})
