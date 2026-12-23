// ---------- Entrar com Lichess: só para identificar a conta e trazer as partidas. OAuth 2 com PKCE, direto do navegador, sem pedir nenhuma permissão.
// O token fica fora do prefixo “paw.” de propósito: assim nunca entra no backup.
const LI={token:'lichess-token',base:'https://lichess.org',cap:2000,lote:25,quieto:9e5,espera:60}
const liQuery=location.search
let liRows=null,liStop=null,liBusy=false,liOn=false,liSay=''
const liSaved=()=>{try{let x=JSON.parse(localStorage.getItem(LI.token));return x&&typeof x.t==='string'&&/^[\w-]{1,40}$/.test(x.u)?x:null}catch{return null}}
const liBack=()=>location.origin+'/',liId=()=>location.host
const liCode=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const liRandom=()=>liCode(crypto.getRandomValues(new Uint8Array(32)))
const liCan=()=>/^https?:$/.test(location.protocol)&&!MUDOU
const liKey=pgn=>histID(pgn)
async function liLoad(){if(liRows)return liRows;let x=null;try{x=await metaStore('readonly',s=>s.get('lichess'))}catch{}return liRows=Array.isArray(x?.rows)?x.rows.filter(p=>typeof p==='string'):[]}
const liKeep=()=>metaStore('readwrite',s=>s.put({rows:liRows},'lichess'))
const liWhen=pgn=>{let h=tagsOf(pgn);return Date.parse((h.UTCDate||'').replaceAll('.','-')+'T'+(h.UTCTime||'00:00:00')+'Z')||0}
// ---------- Conectar e voltar
async function liGo(){
let v=liRandom(),state=liRandom(),hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))
sessionStorage.setItem('lichess-ida',JSON.stringify({v,state}))
location.assign(LI.base+'/oauth?'+new URLSearchParams({response_type:'code',client_id:liId(),redirect_uri:liBack(),code_challenge_method:'S256',code_challenge:liCode(hash),state}))}
async function liReturn(){
let q=new URLSearchParams(liQuery),ida=null;try{ida=JSON.parse(sessionStorage.getItem('lichess-ida'))}catch{}
if(!ida||!q.get('state')||!(q.get('code')||q.get('error')))return
sessionStorage.removeItem('lichess-ida')
if(q.get('state')!==ida.state)return liOpen(t('A volta do Lichess não conferiu. Tente conectar de novo.|La vuelta de Lichess no coincidió. Intenta conectar de nuevo.|The response from Lichess did not match. Try connecting again.|Ответ Lichess не совпал. Попробуйте подключиться снова.'))
if(q.get('error'))return liOpen(t('Conexão cancelada. Nada mudou.|Conexión cancelada. Nada cambió.|Connection cancelled. Nothing changed.|Подключение отменено. Ничего не изменилось.'))
try{
let r=await fetch(LI.base+'/api/token',{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',code:q.get('code'),code_verifier:ida.v,redirect_uri:liBack(),client_id:liId()})}),j=await r.json();if(!r.ok||!j.access_token)throw Error('token')
let a=await fetch(LI.base+'/api/account',{headers:{Authorization:'Bearer '+j.access_token}}),u=(await a.json()).username;if(!a.ok||!/^[\w-]{1,40}$/.test(u||''))throw Error('conta')
localStorage.setItem(LI.token,JSON.stringify({t:j.access_token,u,fim:Date.now()+1000*(+j.expires_in||0)}))
changeAccount(accountKey('li',u),'yes');keep('paw.li',u.toLowerCase());liOpen();liImport()}
catch{liOpen(t('Não consegui concluir a conexão. Confira a internet e tente de novo.|No pude completar la conexión. Revisa internet e inténtalo de nuevo.|Could not finish connecting. Check your internet and try again.|Не удалось завершить подключение. Проверьте интернет и попробуйте снова.'))}}
async function liDrop(){
liStop?.abort();let x=liSaved();localStorage.removeItem(LI.token);if(!x)return true
try{return (await fetch(LI.base+'/api/token',{method:'DELETE',headers:{Authorization:'Bearer '+x.t}})).ok}catch{return false}}
// ---------- Importar: um pedido por vez, em fluxo, do mais novo para o mais antigo. Parar guarda o que já veio.
async function liImport(quiet=false){
let who=liSaved();if(!who||liBusy)return
liBusy=true;liSay='';await liLoad();let ids=new Set(liRows.map(liKey)),stop=liStop=new AbortController(),before=liRows.length,left=quiet?50:LI.cap,run=liRun()
// Uma busca parada no meio continua do ponto mais antigo já guardado.
let until=run?.until||0,since=run?run.since:liRows.reduce((m,p)=>Math.max(m,liWhen(p)),0)
let low=until,fresh=[],flush=async()=>{if(!fresh.length)return;liRows.push(...fresh);liRows.sort((a,b)=>liWhen(b)-liWhen(a));fresh=[];await liKeep();if(low)keep('paw.liBusca',JSON.stringify({since,until:low}))}
let state=n=>{liSay=n;liDraw()}
if(quiet&&run){liBusy=false;return}
try{
for(;;){
let q=new URLSearchParams({clocks:'true',max:left,...(since?{since}:{}),...(until?{until}:{})}),r
r=await fetch(LI.base+'/api/games/user/'+who.u+'?'+q,{signal:stop.signal,headers:{Accept:'application/x-chess-pgn',Authorization:'Bearer '+who.t}})
if(r.status===429){if(quiet)break;for(let i=LI.espera;i>0;i--){state(t('O Lichess pediu uma pausa. Continuo em |Lichess pidió una pausa. Sigo en |Lichess asked for a pause. Continuing in |Lichess просит паузу. Продолжу через ')+i+' s.');await new Promise((ok,no)=>{let z=setTimeout(ok,1000);stop.signal.addEventListener('abort',()=>{clearTimeout(z);no(new DOMException('','AbortError'))},{once:true})})}until=low;continue}
if(r.status===401){localStorage.removeItem(LI.token);throw Error('401')}
if(!r.ok)throw Error(r.status)
let read=r.body.pipeThrough(new TextDecoderStream()).getReader(),text='',take=async part=>{
let pgn=part.trim();if(!pgn)return;let h=tagsOf(pgn),at=liWhen(pgn);if(at)low=low?Math.min(low,at+999):at+999
if(!h.White||!h.Black||h.Variant&&!/standard/i.test(h.Variant)||ids.has(liKey(pgn)))return
ids.add(liKey(pgn));fresh.push(pgn);if(fresh.length>=LI.lote){await flush();state('')}}
for(;;){let {done,value}=await read.read();if(done)break;text+=value.replace(/\r/g,'');let parts=text.split(/(?=^\[Event ")/m);text=parts.pop();for(let x of parts)await take(x)}
await take(text);break}
await flush();localStorage.removeItem('paw.liBusca');keep('paw.liVisto',String(Date.now()))
let n=liRows.length-before;state(n?n+' '+(n===1?t('partida nova.|partida nueva.|new game.|новая партия.'):t('partidas novas.|partidas nuevas.|new games.|новых партий.')):liRows.length?t('Tudo em dia.|Todo al día.|Up to date.|Всё обновлено.'):t('Esta conta ainda não tem partidas.|Esta cuenta aún no tiene partidas.|This account has no games yet.|На этом аккаунте пока нет партий.'))
}catch(e){await flush().catch(()=>{})
state(e.name==='AbortError'?t('Parado. O que já veio está guardado.|Detenido. Lo que ya llegó está guardado.|Stopped. What arrived is saved.|Остановлено. Загруженное сохранено.'):e.message==='401'?t('A conexão expirou. Conecte de novo; as partidas continuam aqui.|La conexión caducó. Conecta de nuevo; las partidas siguen aquí.|The connection expired. Connect again; your games are still here.|Подключение истекло. Подключитесь снова; партии на месте.'):!navigator.onLine||e instanceof TypeError?t('Sem internet. Toque em continuar quando voltar.|Sin internet. Toca continuar cuando vuelva.|No internet. Tap continue when it is back.|Нет интернета. Продолжите, когда он появится.'):t('O Lichess não respondeu. Tente daqui a pouco.|Lichess no respondió. Inténtalo en un rato.|Lichess did not respond. Try again shortly.|Lichess не ответил. Попробуйте позже.'))}
finally{liBusy=false;liStop=null;liDraw();if(home){pickList(listTab);if(liOn)liShow()}}}
const liRun=()=>{try{let x=JSON.parse(kept('paw.liBusca'));return Number.isFinite(x?.since)&&x.until>0?x:null}catch{return null}}
// ---------- Tela
const liTitle=()=>t('Entrar com Lichess|Entrar con Lichess|Sign in with Lichess|Войти через Lichess')
async function liOpen(msg=''){await liLoad();if(msg)liSay=msg;detail(liTitle(),'<div id="liBox"></div>');liDraw()}
function liDraw(){
let box=$('#liBox');if(!box)return
let x=liSaved(),n=liRows?.length||0
html('#liBox',(x?'<p>'+t('Conectado como |Conectado como |Connected as |Подключено как ')+'<b>'+esc(x.u)+'</b></p>':'<p>'+t('O Chesstelier pede ao Lichess só para saber qual é a sua conta. Ele não pede permissão para jogar, ler mensagens, ver o seu e-mail ou mudar algo. Suas partidas vêm direto para este navegador, sem passar por nós.|Chesstelier solo le pide a Lichess saber cuál es tu cuenta. No pide permiso para jugar, leer mensajes, ver tu correo ni cambiar nada. Tus partidas llegan directo a este navegador, sin pasar por nosotros.|Chesstelier only asks Lichess which account is yours. It does not ask to play, read messages, see your email or change anything. Your games come straight to this browser, not through us.|Chesstelier узнаёт у Lichess только, какой аккаунт ваш. Он не просит права играть, читать сообщения, видеть почту или что-то менять. Партии приходят прямо в этот браузер, минуя нас.')+'</p>')+
(n||liBusy?'<p><b>'+n+'</b> '+t('partidas guardadas neste aparelho.|partidas guardadas en este dispositivo.|games stored on this device.|партий на этом устройстве.')+'</p>':'')+
(liBusy?'<progress aria-label="'+t('Importando|Importando|Importing|Загрузка')+'"></progress>':'')+'<p role="status" class="mut">'+(liSay||(liBusy?t('Importando…|Importando…|Importing…|Загрузка…'):''))+'</p>'+
'<div class="row wrap">'+(!x?'<button class="main" id="liGo">'+t('Conectar|Conectar|Connect|Подключить')+'</button>':liBusy?'<button id="liStop">'+t('Parar|Detener|Stop|Остановить')+'</button>':'<button class="main" id="liMore">'+(liRun()?t('Continuar|Continuar|Continue|Продолжить'):t('Buscar partidas novas|Buscar partidas nuevas|Get new games|Загрузить новые'))+'</button>')+(n&&!liBusy?'<button id="liSee">'+t('Ver partidas|Ver partidas|See games|Смотреть партии')+'</button>':'')+(x&&!liBusy?'<button id="liOut">'+t('Desconectar|Desconectar|Disconnect|Отключить')+'</button>':'')+'</div>'+
'<p><small>'+t('A chave da conexão fica só neste navegador e não vai no backup. Traz até |La clave de la conexión queda solo en este navegador y no va en la copia. Trae hasta |The connection key stays in this browser only and is not in the backup. Brings up to |Ключ подключения остаётся только в этом браузере и не попадает в копию. Загружает до ')+LI.cap+t(' partidas por vez.| partidas por vez.| games at a time.| партий за раз.')+'</small></p>')}
function liShow(){
let u=(liSaved()?.u||ownNicks('li')[0]||'').toLowerCase();liOn=true;recentAt=0
remote=liRows.map(pgn=>{let h=tagsOf(pgn),side=h.White.toLowerCase()===u;return {...remoteRow(pgn,h,side||h.Black.toLowerCase()!==u),site:'li',user:u}})
listHeader();drawLists();listTab='lichess';pickList('lichess')}
// Atualização sozinha: ao abrir o site, no máximo a cada 15 minutos.
async function liAuto(){await liLoad();if(home)pickList(listTab);if(liSaved()&&liRows.length&&navigator.onLine&&!navigator.connection?.saveData&&Date.now()-(+kept('paw.liVisto')||0)>LI.quieto)liImport(true)}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return
if(b.id==='liOpen')liOpen()
if(b.id==='liGo'){b.disabled=true;liGo().catch(()=>{b.disabled=false})}
if(b.id==='liMore')liImport()
if(b.id==='liStop')liStop?.abort()
if(b.id==='liSee'){$('#details').close();if(spot)arrive('partidas');if(homeTab!=='partidas')setHomeTab('partidas');liShow()}
if(b.id==='liOut')liDrop().then(ok=>{liSay=ok?t('Desconectado, e a permissão foi cancelada no Lichess. As partidas continuam aqui.|Desconectado, y el permiso se canceló en Lichess. Las partidas siguen aquí.|Disconnected, and access was revoked on Lichess. Your games are still here.|Отключено, доступ в Lichess отозван. Партии остались здесь.'):t('Desconectado aqui. Sem resposta do Lichess: confira em lichess.org/account/oauth/token.|Desconectado aquí. Lichess no respondió: revisa en lichess.org/account/oauth/token.|Disconnected here. Lichess did not answer: check lichess.org/account/oauth/token.|Отключено здесь. Lichess не ответил: проверьте lichess.org/account/oauth/token.');liDraw()})
if(b.dataset.list==='lichess')liShow()
else if(b.dataset.list&&liOn){liOn=false;storedRecent();listHeader();drawLists()}
else if(b.dataset.source||b.dataset.nick)liOn=false})
if(liCan()){let ready=()=>{if(!home||!$('#homeTabs'))return setTimeout(ready,200);liReturn().catch(()=>{});liAuto().catch(()=>{})};setTimeout(ready,600)}
