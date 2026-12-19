// A busca não identifica o dono. A escolha explícita por partida tem prioridade.
const accountTitle=()=>t('Minhas contas|Mis cuentas|My accounts')
const otherGame=()=>t('Partida de outra pessoa|Partida de otra persona|Someone else’s game')
const accountHelp=()=>'<p>'+t('Adicione seu nick em Configurações → Minhas contas ou indique seu lado em Partidas analisadas.|Añade tu usuario en Configuración → Mis cuentas o indica tu color en Partidas analizadas.|Add your username in Settings → My accounts or choose your side in Analyzed games.')+'</p><button id="manageUsers">'+accountTitle()+'</button>'
const siteName=s=>s==='cc'?'Chess.com':'Lichess'
const accountKey=(site,user)=>site+':'+(user||'').trim().toLowerCase()
const accounts=new Map()
try{for(let [k,v] of JSON.parse(localStorage.getItem('paw.accounts')||'[]'))accounts.set(k,v)}catch{}
let identity={}
function siteOf(pgn){
let key=histID(pgn).split(':')[0]
if(key!=='pgn')return key
let site=tagsOf(pgn).Site||''
return /^(https?:\/\/)?(www\.)?chess\.com(\/|$)/i.test(site)?'cc':/^(https?:\/\/)?lichess\.org(\/|$)/i.test(site)?'li':'pgn'}
function ownership(r){
if(['w','b','none'].includes(r.pick))return r.pick
let site=r.site||siteOf(r.pgn),h=tagsOf(r.pgn)
let [w,b]=[h.White,h.Black].map(n=>accounts.get(accountKey(site,n))==='yes')
return w&&b?'ask':w?'w':b?'b':r.checked?'none':'ask'}
function ownedSide(r){let v=ownership(r);return v==='w'||v==='b'?v:null}
function accountPanel(){
let rows=[...accounts].map(([k,v])=>'<div class="row"><span class="sp">'+siteName(k.split(':')[0])+' · '+esc(k.split(':')[1])+(v==='yes'?'':' · '+t('Só vendo|Solo mirando|Viewing only'))+'</span><button data-forget="'+esc(k)+'">'+t('Remover|Quitar|Remove')+'</button></div>').join('')
return '<h3>'+accountTitle()+'</h3>'+rows+'<div class="row"><select id="accountSite" aria-label="'+t('Plataforma|Plataforma|Platform')+'"><option value="cc">Chess.com</option><option value="li">Lichess</option></select><input id="accountNick" class="sp" maxlength="40" aria-label="Nick" placeholder="Nick"><button id="addAccount">'+t('Adicionar|Añadir|Add')+'</button></div><small>'+t('Só as contas confirmadas e as partidas marcadas como suas entram nas notas e no treino. As alterações são salvas na hora.|Solo las cuentas confirmadas y las partidas marcadas como tuyas cuentan para las notas y el entrenamiento. Los cambios se guardan al instante.|Only confirmed accounts and games marked as yours count for scores and practice. Changes are saved immediately.')+'</small>'}
function changeAccount(k,v){
if(v)accounts.set(k,v);else accounts.delete(k)
keep('paw.accounts',JSON.stringify([...accounts]))
if($('#accounts'))html('#accounts',accountPanel())
if(drill){leaveDrill();entrance()}
else if(home)refreshHistory()
else if(original){me=ownedSide({...identity,pgn:original});paint()}}
function chooseOwner(x){
sidePending=x
let tags=tagsOf(x.pgn)
detail(t('Qual foi o seu lado?|¿Cuál fue tu color?|Which side did you play?'),'<p class="row">'+['w','b','none'].map(c=>'<button data-side="'+c+'">'+(c==='none'?t('Nenhum|Ninguno|Neither'):colorWord(c)+' · '+esc(tags[c==='w'?'White':'Black']||'—'))+'</button>').join('')+'</p>')}
function importChoice(pgn,item=null,source=null){
let prior=item||historyRows.find(r=>histID(r.pgn)===histID(pgn)),site=source?.site||prior?.site||siteOf(pgn)
let x={pgn,item,site,pick:prior?.pick,checked:prior?.checked}
if(item){if(ownership(x)==='ask')return chooseOwner(x);return enterGame(x)}
if(!source)return chooseOwner(x)
let k=source.user&&accountKey(site,source.user)
if(k&&!accounts.has(k)){
sidePending={...x,k}
return detail(t('Esta conta é sua?|¿Esta cuenta es tuya?|Is this your account?'),'<p>'+siteName(site)+' · '+esc(source.user)+'</p><div class="row"><button class="main" data-owner="yes">'+t('Sim|Sí|Yes')+'</button><button data-owner="no">'+t('Não, só estou vendo|No, solo estoy mirando|No, just watching')+'</button><button data-owner="ask">'+t('Perguntar sempre|Preguntar siempre|Always ask')+'</button></div>')}
if(!k&&!ownedSide(x)&&!x.pick)return chooseOwner(x)
enterOnline(x)}
function enterOnline(x){x.checked=true;if(ownership(x)==='ask')return chooseOwner(x);enterGame(x)}
function enterGame(x){
try{identity={site:x.site,pick:x.pick,checked:true};load(x.pgn,false,x.item,ownedSide(x))}
catch{$('#err').textContent=friendly('pgn')}}
async function refreshHistory(){
html('#historyList',await historyList())
html('#continue',historyRows.length?'<button data-history="0">'+t('Continuar a última partida|Continuar la última partida|Continue last game')+' →</button>':'')
$('#report').hidden=$('#yard').hidden=false}
function historyActions(i,r){
let title=ownedSide(r)?t('Minha partida|Mi partida|My game'):ownership(r)==='ask'?t('Você jogou? Indique o lado|¿Jugaste? Elige tu color|Did you play? Choose a side'):otherGame()
return '<div class="row ownership"><button data-edit-owner="'+i+'">'+title+' · '+t('Trocar|Cambiar|Change')+'</button>'+(r.analyses?.[r.review]?.appSummary?'<button data-precision="'+i+'">'+t('Precisão|Precisión|Accuracy')+'</button>':'')+'<button data-remove-game="'+i+'">'+t('Apagar|Borrar|Delete')+'</button></div>'}
function dataError(){alert(t('Não foi possível atualizar os dados locais.|No se pudieron actualizar los datos locales.|Could not update local data.'))}
async function updateHistory(row,pick){
let d=await db,key=histID(row.pgn)
await new Promise((ok,no)=>{
let tx=d.transaction(['history','games'],'readwrite'),cursor=tx.objectStore('history').openCursor()
cursor.onsuccess=()=>{let c=cursor.result;if(!c)return
let r=c.value
if(histID(r.pgn)===key){
if(pick)c.update({...r,pick,me:pick==='none'?null:pick})
else{c.delete();if(r.gameKey)tx.objectStore('games').delete(r.gameKey)}}
c.continue()}
tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})
reportCache.clear()
if(!pick){
recordMeta.delete(key)
let days=diary()
for(let day of Object.values(days)){
if(day.games)day.games=day.games.filter(id=>id!==key)
if(day.answers)day.answers=day.answers.filter(a=>!a.id.startsWith(key+':'))
if(day.plan?.some(x=>x.key===key||x.ids?.some(id=>id.startsWith(key+':')))){delete day.plan;delete day.done}}
keep('paw.days',JSON.stringify(days))
await loadYard()
for(let id of Object.keys(yard.cards))if(id.startsWith(key+':'))delete yard.cards[id]
if(yard.lap?.ids.some(id=>id.startsWith(key+':')))yard.lap=null
await saveYard()}
await refreshHistory()}
const localKeys=()=>Object.keys(localStorage).filter(k=>k.startsWith('paw.')||k==='pawSite')
const eraseTitle=()=>t('Apagar meus dados|Borrar mis datos|Delete my data')
async function eraseData(){
if(!confirm(t('Apagar todas as partidas, contas, treinos, sons e preferências deste navegador? Não dá para desfazer.|¿Borrar todas las partidas, cuentas, entrenamientos, sonidos y preferencias de este navegador? Es irreversible.|Erase all games, accounts, practice, sounds and preferences from this browser? This cannot be undone.')))return
entrance()
let d=await db
await new Promise((ok,no)=>{let tx=d.transaction([...d.objectStoreNames],'readwrite')
for(let name of d.objectStoreNames)tx.objectStore(name).clear()
tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})
for(let k of localKeys())localStorage.removeItem(k)
if(window.caches)await caches.delete('paw-engine')
location.replace(location.pathname)}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(b.id==='manageUsers'||b.id==='homeSettings'){$('#details').close();settings();$('#accountNick').focus()}
if(b.id==='addAccount'){
let u=$('#accountNick').value.trim()
if(!/^[\w-]{1,40}$/.test(u))return $('#accountNick').focus()
changeAccount(accountKey($('#accountSite').value,u),'yes')}
if(d.forget)changeAccount(d.forget,null)
if(b.id==='eraseData')eraseData().catch(dataError)
if(d.precision!=null)precisionInfo(historyRows[+d.precision])
if(d.editOwner!=null)chooseOwner({...historyRows[+d.editOwner],edit:true})
if(d.removeGame!=null&&confirm(t('Apagar esta análise e o treino associado?|¿Borrar este análisis y su entrenamiento?|Delete this analysis and its practice data?')))updateHistory(historyRows[+d.removeGame]).catch(dataError)
if((d.owner||d.side)&&sidePending){
let x=sidePending;sidePending=null;$('#details').close()
if(d.owner==='ask')return chooseOwner(x)
if(d.owner){changeAccount(x.k,d.owner);enterOnline(x)}
else if(x.edit)updateHistory(x,d.side).catch(dataError)
else{if(x.item)updateHistory(x.item,d.side).catch(dataError);enterGame({...x,pick:d.side})}}})
