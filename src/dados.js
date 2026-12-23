// Dados pessoais e caches de análise. O binário do motor não faz parte do backup.
const backupStores=['history','meta','games','positions','attempts']
const installTitle=()=>t('Adicionar à tela inicial|Añadir a la pantalla de inicio|Add to Home Screen')
let installRequest
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installRequest=e;refreshInstall()})
window.addEventListener('appinstalled',()=>{installRequest=null;appInstalled=true;refreshInstall()})
let appInstalled=false
function installPanel(){
let install=WEB_RELEASE&&!oldAddress()&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches
return install&&!appInstalled?'<section class="installPanel">'+'<h3>'+installTitle()+'</h3><p>'+t('iPhone no Safari → Compartilhar → Adicionar à Tela de Início. Android no Chrome → ⋮ → Adicionar à tela inicial → Instalar. Abra com internet. Se o histórico não aparecer no app, restaure seu backup.|En Safari para iPhone → Compartir → Añadir a pantalla de inicio. En Chrome para Android → ⋮ → Añadir a pantalla de inicio → Instalar. Abre con conexión. Si falta el historial, restaura la copia.|iPhone Safari → Share → Add to Home Screen. Android Chrome → ⋮ → Add to Home screen → Install. Open while online. If your history is missing in the app, restore your backup.')+'</p>'+(installRequest?'<button class="installApp">'+t('Instalar|Instalar|Install')+'</button>':'')+'</section>':''
}
let seenInstallVisit
function installInvite(){
if(!WEB_RELEASE||oldAddress()||!$('#homeTabs'))return
let key='paw.install.v1',state=kept(key)
if(seenInstallVisit===undefined){
seenInstallVisit=!!state
if(!state)keep(key,'seen')}
$('#installInvite')?.remove()
if(!seenInstallVisit||state==='never'||Number(state)>Date.now()||appInstalled||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return
let ua=navigator.userAgent,ios=(/iPad|iPhone|iPod/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)&&/Safari|CriOS/.test(ua)&&!/FxiOS|EdgiOS|OPiOS/.test(ua)
if(!installRequest&&!ios)return
let later=t('Agora não|Ahora no|Not now|Не сейчас'),never=t('Não perguntar mais|No volver a preguntar|Don’t ask again|Больше не спрашивать')
let offer=ios?'<span><svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15V2m-5 5 5-5 5 5M7 10H3v12h18V10h-4"/></svg> '+t('Compartilhar|Compartir|Share|Поделиться')+' → ⊞ '+installTitle()+'</span>':'<button class="installApp">'+t('Instalar Chesstelier|Instalar Chesstelier|Install Chesstelier|Установить Chesstelier')+'</button>'
$('#homeTabs').insertAdjacentHTML('afterend','<aside id="installInvite" class="row">'+offer+'<button id="inviteLater">'+later+'</button><button id="inviteNever">'+never+'</button></aside>')
$('#inviteLater').onclick=()=>{keep(key,String(Date.now()+14*86400000));$('#installInvite')?.remove()}
$('#inviteNever').onclick=()=>{keep(key,'never');$('#installInvite')?.remove()}}
function refreshInstall(){
installInvite()
for(let panel of document.querySelectorAll('.installPanel'))panel.outerHTML=installPanel()
}
function dataPanel(){
return '<section class="localData"><h3>'+t('Meus dados|Mis datos|My data')+'</h3><p>'+t('Partidas, contas, treinos e preferências ficam só neste navegador, neste aparelho. Limpar os dados do site apaga tudo. Guarde o arquivo em local seguro. O backup não é enviado ao servidor.|Partidas, cuentas, entrenamientos y preferencias solo se guardan en este navegador y dispositivo. Borrar los datos del sitio elimina todo. Guarda el archivo en un lugar seguro. La copia no se envía al servidor.|Games, accounts, practice and preferences stay in this browser on this device. Clearing site data erases everything. Keep the file safe. Backups are never uploaded.')+'</p><div class="row"><button id="saveData">'+t('Exportar backup JSON|Exportar copia JSON|Export JSON backup')+'</button><button id="loadData">'+t('Restaurar backup|Restaurar copia|Restore backup')+'</button><input type="file" hidden id="backupFile" accept=".json,application/json"></div><label class="row" id="backupBooksRow" hidden><input type="checkbox" id="backupBooks"><span></span></label><p id="backupStatus" aria-live="polite"></p><button id="eraseData">'+eraseTitle()+'</button>'+
installPanel()+'</section>'}
function audioBase64(buffer){
let bytes=new Uint8Array(buffer),parts=[]
for(let i=0;i<bytes.length;i+=16384)parts.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
return btoa(parts.join(''))}
const localPrefs=()=>Object.fromEntries(localKeys().map(k=>[k,localStorage.getItem(k)]))
function setLocalPrefs(values){
for(let k of localKeys())localStorage.removeItem(k)
for(let [k,v] of Object.entries(values))localStorage.setItem(k,v)}
async function backupHash(payload){
let bytes=new TextEncoder().encode(JSON.stringify(payload))
return audioBase64(await crypto.subtle.digest('SHA-256',bytes))}
// Só aparece no endereço antigo. Não redireciona: os dados ficam presos ao endereço e precisam do backup.
const oldAddress=()=>/(^|\.)pawchess\.pages\.dev$/.test(location.hostname),NEW_ADDRESS='https://chesstelier.pages.dev'
// Sem manifesto o navegador também não oferece instalar por conta própria.
if(oldAddress())for(let x of document.querySelectorAll('link[rel=manifest],meta[name=apple-mobile-web-app-capable]'))x.remove()
function moveNotice(){
$('#moved')?.remove();if(!oldAddress())return
$('#banner').insertAdjacentHTML('beforebegin','<section id="moved"><h2>'+t('PawChess agora é Chesstelier|PawChess ahora es Chesstelier|PawChess is now Chesstelier|PawChess теперь называется Chesstelier')+'</h2><p>'+t('É a evolução do mesmo projeto, do mesmo criador, Eduardo Visnevski. Este é o novo endereço oficial:|Es la evolución del mismo proyecto, del mismo creador, Eduardo Visnevski. Esta es la nueva dirección oficial:|It is the next step of the same project, by the same creator, Eduardo Visnevski. This is the new official address:|Это развитие того же проекта от того же автора, Eduardo Visnevski. Новый официальный адрес:')+' <a href="'+NEW_ADDRESS+'">chesstelier.pages.dev</a></p><p>'+t('As suas partidas e preferências não vão sozinhas. Para levar tudo:|Tus partidas y preferencias no se mueven solas. Para llevarte todo:|Your games and preferences do not move by themselves. To take everything with you:|Ваши партии и настройки сами не переносятся. Чтобы забрать всё:')+'</p><ol><li><button class="main" id="movedSave">'+t('Exportar backup|Exportar copia|Export backup|Сохранить копию')+'</button> <label><input type="checkbox" id="movedBooks"> '+t('Incluir os meus livros|Incluir mis libros|Include my books|Включить мои книги')+'</label></li><li>'+t('Abra|Abre|Open|Откройте')+' <a href="'+NEW_ADDRESS+'">chesstelier.pages.dev</a></li><li>'+t('Lá, vá em Ajustes, Meus dados, Restaurar backup, e escolha o arquivo.|Allí, ve a Ajustes, Mis datos, Restaurar copia, y elige el archivo.|There, go to Settings, My data, Restore backup, and choose the file.|Там откройте «Настройки», «Мои данные», «Восстановить копию» и выберите файл.')+'</li></ol><p class="mut">'+t('Sua chave de IA não vai no backup; cadastre de novo se usar. Este endereço continua funcionando.|Tu clave de IA no va en la copia; regístrala de nuevo si la usas. Esta dirección sigue funcionando.|Your AI key is not in the backup; add it again if you use one. This address keeps working.|Ключ ИИ в копию не входит, добавьте его заново, если пользуетесь. Этот адрес продолжает работать.')+'</p></section>')
$('#movedSave').onclick=async e=>{let b=e.currentTarget;b.disabled=true;try{await exportBackup($('#movedBooks').checked)}catch{toast(t('Não consegui gerar o backup.|No pude crear la copia.|Could not create the backup.|Не удалось создать копию.'))}b.disabled=false}}
async function exportBackup(books=!!$('#backupBooks')?.checked){
let d=await db
let payload=await new Promise((ok,no)=>{
let tx=d.transaction(backupStores,'readonly'),stores={}
for(let name of backupStores){
let s=tx.objectStore(name),keys=s.getAllKeys(),values=s.getAll()
values.onsuccess=()=>{stores[name]=keys.result.map((k,i)=>[k,values.result[i]])}}
tx.onabort=()=>no(tx.error)
tx.oncomplete=()=>ok({local:localPrefs(),stores})})
for(let [k,v] of payload.stores.meta)if(k.startsWith('sound:'))v.data=audioBase64(v.data)
if(books===true)payload.livros=await booksDump()
let file={type:'pawchess-backup',format:1,version:C.version,date:new Date().toISOString(),payload,sha256:await backupHash(payload)}
download(JSON.stringify(file),APP_NAME+'-backup-'+dayKey()+'.json')
let n=payload.stores.history?.length||0,books_=payload.livros,m=!books_?0:Array.isArray(books_)?books_.length:(books_.livros||books_.books||Object.values(books_)[0]||[]).length||0
let text=t('Backup gerado: |Copia creada: |Backup created: |Копия создана: ')+new Date().toLocaleString(locale(),{dateStyle:'short',timeStyle:'short'})+' · '+n+' '+(n===1?t('partida|partida|game|партия'):t('partidas|partidas|games|партий'))+' · '+(books===true?m+' '+(m===1?t('livro incluído|libro incluido|book included|книга включена'):t('livros incluídos|libros incluidos|books included|книг включено')):t('livros não incluídos|libros no incluidos|books not included|без книг'))
for(let x of document.querySelectorAll('.backupDone'))x.remove()
for(let id of ['saveData','movedSave'])$('#'+id)?.insertAdjacentHTML('afterend','<p class="backupDone" role="status">✓ '+text+'</p>')}
function requireData(ok){if(!ok)throw Error('backup')}
function validateEntry(store,key,v){
requireData(typeof key==='string'&&v&&typeof v==='object'&&!Array.isArray(v))
if(store==='history'){
requireData(typeof v.pgn==='string'&&v.pgn.trim()&&Number.isFinite(v.time))
for(let a of Object.values(v.analyses||{})){
requireData(Array.isArray(a.moves)&&a.moves.every(m=>typeof m.san==='string'&&/^[wb]$/.test(m.color)&&!/[<>]/.test(m.san)))
for(let c of ['white','black']){let x=a.appSummary?.[c]?.accuracy;requireData(x==null||Number.isFinite(x))}}}
if(store==='games')requireData(Array.isArray(v.base)&&Array.isArray(v.ids)&&v.deep&&typeof v.deep==='object')
if(store==='positions')requireData(Array.isArray(v.lines))
if(store==='attempts')requireData(tryOk(v))
if(store==='meta'&&key==='aberturas')requireData(linesOk(v))
if(store==='meta'&&key==='finais')requireData(endsOk(v))
if(store==='meta'&&key==='calculo')requireData(labOk(v))
if(store==='meta'&&key==='minhas')requireData(mineOk(v))
if(store==='meta'&&key==='iniciante')requireData(begOk(v))
if(store==='meta'&&key==='problemas')requireData(pzOk(v))
if(store==='meta'&&key==='motivos')requireData(Object.values(v).every(x=>typeof x?.txt==='string'&&x.txt.length<=200&&Number.isFinite(x.at)))
if(store==='meta'&&key==='treino'){
requireData(v.cards&&typeof v.cards==='object'&&(!v.lap||Array.isArray(v.lap.ids)&&Array.isArray(v.lap.rounds)))
for(let r of v.lap?.rounds||[])requireData([r.ok,r.n,r.ms].every(Number.isFinite))}
if(store==='meta'&&key.startsWith('sound:')){
requireData(soundKinds.includes(key.slice(6))&&typeof v.name==='string'&&typeof v.data==='string')
v.data=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0)).buffer
requireData(v.data.byteLength>0&&v.data.byteLength<=3*1024*1024)}}
async function parseBackup(file){
let doc=JSON.parse(await file.text(),(k,v)=>{
requireData(!['__proto__','constructor','prototype'].includes(k))
return v})
let p=doc?.payload
requireData(doc?.type==='pawchess-backup'&&doc.format===1&&p?.stores&&p.local&&typeof p.local==='object'&&!Array.isArray(p.local)&&doc.sha256===await backupHash(p))
for(let [k,v] of Object.entries(p.local)){
requireData((k==='pawSite'||k.startsWith('paw.'))&&typeof v==='string')
if(k==='paw.accounts')requireData(JSON.parse(v).every(([id,a])=>/^(cc|li):[\w-]{1,40}$/.test(id)&&['yes','no'].includes(a)))
if(k==='paw.days')for(let day of Object.values(JSON.parse(v))){
requireData(!day.answers||Array.isArray(day.answers)&&day.answers.every(a=>typeof a.id==='string'))
requireData(!day.puz||Array.isArray(day.puz)&&day.puz.every(x=>/^\w{5}$/.test(x)))
requireData(!day.plan||Array.isArray(day.plan)&&day.plan.every(x=>['round','opening','loss','theme'].includes(x.k)&&(!x.ids||Array.isArray(x.ids))&&(!x.n||Number.isInteger(x.n))))}
if(k==='paw.me'){let x=JSON.parse(v);requireData(typeof (x.name??'')==='string'&&(!x.photo||photoOk(x.photo)))}
if(k.startsWith('paw.sound')){let x=JSON.parse(v);requireData(Number.isFinite(x.volume)&&x.volume>=0&&x.volume<=100)}
if(k.startsWith('paw.recent.'))requireData(JSON.parse(v).rows.every(x=>typeof x.pgn==='string'&&['w','l','d','*'].includes(x.result)))}
if(p.livros!==undefined)validBooks(p.livros)
for(let name of backupStores){
// backup anterior à 7.29.0 não tem o registro de tentativas
let entries=p.stores[name]??(name==='attempts'?[]:undefined),seen=new Set()
requireData(Array.isArray(entries))
for(let [key,v] of entries){requireData(!seen.has(key));seen.add(key);validateEntry(name,key,v)}}
return p}
// Grava as quatro tabelas na mesma transação. Se faltar espaço, restaura as preferências anteriores.
async function replaceData(p){
let d=await db,previous=localPrefs()
await new Promise((ok,no)=>{
let tx=d.transaction(backupStores,'readwrite')
tx.oncomplete=ok
tx.onabort=()=>{try{setLocalPrefs(previous)}finally{no(tx.error)}}
try{
for(let name of backupStores){
let store=tx.objectStore(name);store.clear()
for(let [k,v] of p.stores[name]||[])store.put(v,k)}
setLocalPrefs(p.local)
}catch{tx.abort()}})}
async function restoreBackup(file){
let p=await parseBackup(file)
if(!confirm(t('Substituir todos os dados do Chesstelier neste navegador? A sessão atual será fechada. Partidas no backup: |¿Reemplazar todos los datos de Chesstelier de este navegador? Se cerrará la sesión actual. Partidas en la copia: |Replace all Chesstelier data in this browser? This closes the current session. Games in backup: ')+p.stores.history.length))return
entrance()
await replaceData(p)
if(p.livros)await booksRestore(p.livros)
location.replace(location.pathname)}
let managingData=false
async function manageData(run){
if(managingData)return
managingData=true
let status=$('#backupStatus')
status.textContent=t('Preparando…|Preparando…|Preparing…')
for(let e of document.querySelectorAll('.localData button'))e.disabled=true
try{await run();status.textContent=''}
catch{status.textContent=t('Operação não concluída. Confira o arquivo e o espaço livre.|Operación incompleta. Revisa el archivo y el espacio disponible.|Operation failed. Check the file and available space.')}
finally{managingData=false;for(let e of document.querySelectorAll('.localData button'))e.disabled=false}}
$('#settings').addEventListener('change',e=>{
if(e.target.id!=='backupFile')return
let file=e.target.files[0];e.target.value=''
if(file)manageData(()=>restoreBackup(file))})
document.addEventListener('click',e=>{
let id=e.target.closest('button')?.id
if(id==='saveData')manageData(exportBackup)
if(id==='loadData')pressIt($('#backupFile'))
if(id==='eraseData')manageData(eraseData)
if(e.target.closest('.installApp')&&installRequest){let request=installRequest;installRequest=null;refreshInstall();Promise.resolve(request.prompt()).catch(()=>{})}})
