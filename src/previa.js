// ---------- Prévia automática da última partida. Só com conta salva como sua, só na tela inicial, um processo leve do motor.
// Não classifica lances, não dá nota e não entra no histórico nem no Caderno. Abrir a partida refaz a análise completa.
const PREVIA={depth:8,wait:3000,again:6e5,drop:150,cap:600}
let pvNow=null,pvBusy=false,pvAsked=0
const pvOn=()=>kept('paw.previa')!=='0',pvMine=()=>[...accounts].find(([,v])=>v==='yes')?.[0]
const pvHere=()=>home&&homeTab==='plano'&&pvOn()&&!!pvMine()
const pvReady=()=>pvHere()&&!document.hidden&&!document.querySelector('dialog[open]')
const pvSleep=ms=>new Promise(ok=>setTimeout(ok,ms))
// Espera a aba voltar; sair da tela inicial encerra a prévia.
async function pvPause(){while(!pvReady()){if(!pvHere())return false;await pvSleep(400)}return true}
async function pvLatest(key){
let [site,u]=key.split(':'),get=async(local,url,type)=>{let r=await fetch(location.protocol==='file:'?url:(WEB_RELEASE?'/api':'')+local,{headers:{Accept:type}});if(r.headers.has('X-Game-Error')||!r.ok)throw Error('busca');return r},list
if(site==='cc'){let d=(await (await get('/archives/'+u,'https://api.chess.com/pub/player/'+u+'/games/archives','application/json')).json()).archives.at(-1);if(!d)return null
let day=d.slice(-7).replace('/','-');list=(await (await get('/games/cc/'+u+'/'+day,'https://api.chess.com/pub/player/'+u+'/games/'+day.replace('-','/'),'application/json')).json()).games.filter(g=>g.pgn&&(!g.rules||g.rules==='chess')).sort((a,b)=>b.end_time-a.end_time).map(g=>g.pgn)}
else list=(await (await get('/latest/'+u,'https://lichess.org/api/games/user/'+u+'?clocks=true&max=10','application/x-chess-pgn')).text()).replace(/\r/g,'').split(/(?=^\[Event ")/m)
for(let pgn of list){if(!pgn.trim())continue;let h=tagsOf(pgn);if(!h.White||!h.Black||h.Variant&&!/standard|normal/i.test(h.Variant))continue
let side=h.White.toLowerCase()===u?'w':h.Black.toLowerCase()===u?'b':'';if(side)return {pgn,site,user:u,side,rival:h[side==='w'?'Black':'White'],result:h.Result}}
return null}
async function pvThink(x){
let c=new Chess();c.loadPgn(x.pgn);let moves=c.history({verbose:true}),first=null,worst=null,last=null
if(!moves.length)return false
for(let i=0;i<=moves.length;i++){
if(!await pvPause())return false
let fen=i?moves[i-1].after:moves[0].before,turn=fen.split(' ')[1],end=new Chess(fen),v
if(end.isCheckmate())v=turn==='w'?-PREVIA.cap:PREVIA.cap
else if(end.isGameOver())v=0
else{let [l]=await askEngine(fen,{depth:PREVIA.depth});if(!l)return false;v=l.mate!=null?(l.mate>0?PREVIA.cap:-PREVIA.cap):clamp(l.cp,-PREVIA.cap,PREVIA.cap);if(turn==='b')v=-v}
if(x.side==='b')v=-v
if(i&&moves[i-1].color===x.side&&last-v>=PREVIA.drop&&last-v>(worst?.drop||0))worst={drop:last-v,ply:i,fen:moves[i-1].before,san:moves[i-1].san}
last=v}
x.worst=worst;x.done=true;return true}
function pvDraw(){
$('#previa')?.remove();let x=pvNow;if(!x?.done||!pvHere()||historyRows.some(r=>histID(r.pgn)===histID(x.pgn)))return
let at=$('#plan #umLance');if(!at)return
let won=x.result==='1/2-1/2'?t('empate|tablas|draw|ничья'):(x.result==='1-0')===(x.side==='w')?t('vitória|victoria|win|победа'):t('derrota|derrota|loss|поражение')
at.insertAdjacentHTML('beforebegin','<section id="previa"><h2>'+t('Prévia da última partida|Vista previa de la última partida|Preview of your latest game|Предпросмотр последней партии')+'</h2><p><b>'+esc(x.rival)+'</b> · '+won+'. '+(x.worst?t('O lance que mais custou parece ser |La jugada que más costó parece ser |The costliest move looks like |Дороже всего, похоже, обошёлся ход ')+'<b>'+moveNo(x.worst.fen,true)+formatMove(x.worst.san,x.side)+'</b>.':t('Nenhum lance custou caro nesta leitura rápida.|Ninguna jugada costó caro en esta lectura rápida.|No costly move in this quick look.|При быстром просмотре дорогих ошибок не видно.'))+'</p><p class="mut">'+t('Leitura rápida, sem notas. Abrir faz a análise completa.|Lectura rápida, sin notas. Al abrirla se hace el análisis completo.|A quick look, no scores. Opening it runs the full analysis.|Быстрый просмотр без оценок. При открытии выполняется полный анализ.')+'</p><div class="row wrap"><button class="main" data-previa="open">'+t('Abrir e analisar|Abrir y analizar|Open and analyze|Открыть и разобрать')+'</button><button data-previa="off">'+t('Desligar prévia|Desactivar vista previa|Turn preview off|Отключить предпросмотр')+'</button></div></section>')}
async function autoPreview(){
pvDraw();if(pvBusy||!pvHere()||!navigator.onLine||navigator.connection?.saveData)return
if(pvNow?.done&&Date.now()-pvAsked<PREVIA.again||pvAsked&&!pvNow&&Date.now()-pvAsked<PREVIA.again)return
pvBusy=true
try{await pvSleep(PREVIA.wait);if(!await pvPause())return
if(!pvNow||Date.now()-pvAsked>=PREVIA.again){pvAsked=Date.now();let x=await pvLatest(pvMine());if(!x||x.pgn!==pvNow?.pgn)pvNow=x}
if(!pvNow||historyRows.some(r=>histID(r.pgn)===histID(pvNow.pgn)))return
if(pvNow.done||await pvThink(pvNow))pvDraw()}
catch{}finally{pvBusy=false;if(!bkSfStop&&!bkOpen())closeBookEngine()}}
document.addEventListener('click',e=>{let k=e.target.closest('[data-previa]')?.dataset.previa;if(!k)return
if(k==='off'){keep('paw.previa','0');$('#previa')?.remove();return toast(t('Prévia desligada. Ligue de novo em Minhas contas.|Vista previa desactivada. Actívala de nuevo en Mis cuentas.|Preview is off. Turn it back on in My accounts.|Предпросмотр отключён. Включить можно в «Мои аккаунты».'))}
let x=pvNow;$('#previa')?.remove();closeBookEngine();importNow(x.pgn,null,{pgn:x.pgn,site:x.site,user:x.user})})
document.addEventListener('change',e=>{if(e.target.id!=='autoPrev')return;keep('paw.previa',e.target.checked?'1':'0');if(e.target.checked){pvAsked=0;autoPreview()}else $('#previa')?.remove()})
