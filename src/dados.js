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
return '<section class="localData"><h3>'+t('Meus dados|Mis datos|My data')+'</h3><p>'+t('Partidas, contas, treinos e preferências ficam só neste navegador, neste aparelho. Limpar os dados do site apaga tudo. Guarde o arquivo em local seguro. O backup não é enviado ao servidor.|Partidas, cuentas, entrenamientos y preferencias solo se guardan en este navegador y dispositivo. Borrar los datos del sitio elimina todo. Guarda el archivo en un lugar seguro. La copia no se envía al servidor.|Games, accounts, practice and preferences stay in this browser on this device. Clearing site data erases everything. Keep the file safe. Backups are never uploaded.')+'</p><div class="row"><button id="saveData">'+t('Exportar backup JSON|Exportar copia JSON|Export JSON backup')+'</button><button id="loadData">'+t('Restaurar backup|Restaurar copia|Restore backup')+'</button><input type="file" hidden id="backupFile" accept=".json,application/json"><button id="mergeData">'+t('Juntar ou escolher o que restaurar|Unir o elegir qué restaurar|Merge or choose what to restore|Объединить или выбрать, что восстановить')+'</button><input type="file" hidden id="mergeFile" accept=".json,application/json"></div><label class="row"><input type="checkbox" id="copyLock"> <span>'+t('Proteger o arquivo com senha|Proteger el archivo con contraseña|Protect the file with a password|Защитить файл паролем')+'</span></label><div id="copyNew" hidden><label>'+t('Senha do arquivo|Contraseña del archivo|File password|Пароль файла')+' <input type="password" autocomplete="new-password" minlength="8" maxlength="200"></label><p class="mut">'+t('Sem a senha não há como recuperar o arquivo. Ela não fica guardada no site.|Sin la contraseña no hay forma de recuperar el archivo. El sitio no la guarda.|Without the password the file cannot be recovered. The site does not store it.|Без пароля файл не восстановить. Сайт его не хранит.')+'</p></div><label class="row" id="backupBooksRow" hidden><input type="checkbox" id="backupBooks"><span></span></label><p id="backupStatus" aria-live="polite"></p><div id="backupInfo"></div><button id="eraseData">'+eraseTitle()+'</button>'+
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
const oldAddress=()=>MUDOU,NEW_ADDRESS='https://chesstelier.pages.dev'
// Sem manifesto o navegador também não oferece instalar por conta própria.
if(oldAddress())for(let x of document.querySelectorAll('link[rel=manifest],meta[name=apple-mobile-web-app-capable]'))x.remove()
function moveNotice(){
if(!oldAddress())return
$('#moved')?.remove();document.title='PawChess → Chesstelier'
let link='<a href="'+NEW_ADDRESS+'">chesstelier.pages.dev</a>'
document.body.insertAdjacentHTML('afterbegin','<section id="moved"><h1>'+t('O PawChess mudou de endereço|PawChess cambió de dirección|PawChess has moved|PawChess переехал')+'</h1><p>'+t('Agora ele se chama Chesstelier e fica em:|Ahora se llama Chesstelier y está en:|It is now called Chesstelier and lives at:|Теперь он называется Chesstelier и находится здесь:')+'</p><p class="movedLink">'+link+'</p><h2>'+t('Leve os seus dados|Llévate tus datos|Take your data with you|Заберите свои данные')+'</h2><p>'+t('Suas partidas, treinos, preferências e livros continuam guardados neste navegador. Nada foi apagado, mas eles não mudam sozinhos.|Tus partidas, entrenamientos, preferencias y libros siguen guardados en este navegador. No se borró nada, pero no se mueven solos.|Your games, practice, preferences and books are still stored in this browser. Nothing was deleted, but they do not move by themselves.|Ваши партии, тренировки, настройки и книги по-прежнему хранятся в этом браузере. Ничего не удалено, но сами они не переносятся.')+'</p><button id="movedSave">'+t('Exportar meus dados e livros|Exportar mis datos y libros|Export my data and books|Сохранить мои данные и книги')+'</button><p id="movedState" role="status"></p><ol><li>'+t('Toque no botão acima e guarde o arquivo.|Toca el botón de arriba y guarda el archivo.|Press the button above and keep the file.|Нажмите кнопку выше и сохраните файл.')+'</li><li>'+t('Abra |Abre |Open |Откройте ')+link+'.</li><li>'+t('Lá, vá em Ajustes, Meus dados, Restaurar backup, e escolha o arquivo.|Allí, ve a Ajustes, Mis datos, Restaurar copia, y elige el archivo.|There, go to Settings, My data, Restore backup, and choose the file.|Там откройте «Настройки», «Мои данные», «Восстановить копию» и выберите файл.')+'</li></ol><p class="mut">'+t('A chave de IA não vai no arquivo; cadastre de novo se usar.|La clave de IA no va en el archivo; regístrala de nuevo si la usas.|The AI key is not in the file; add it again if you use one.|Ключ ИИ в файл не входит; добавьте его заново, если пользуетесь.')+'</p><p class="row" id="movedLang">'+LANGS.map((l,i)=>'<button data-lang="'+i+'" lang="'+l+'" aria-pressed="'+(i===lang)+'">'+LANG_NAMES[i]+'</button>').join('')+'</p></section>')
$('#movedSave').onclick=async e=>{
let b=e.currentTarget,say=x=>{$('#movedState').textContent=x};b.disabled=true;say(t('Preparando o arquivo…|Preparando el archivo…|Preparing the file…|Готовим файл…'))
try{await exportBackup(true);say('')}
catch{try{await exportBackup(false);say(t('Os livros não couberam no arquivo; o resto foi exportado.|Los libros no cupieron en el archivo; el resto se exportó.|The books did not fit in the file; everything else was exported.|Книги не поместились в файл; остальное сохранено.'))}
catch{say(t('Não consegui gerar o arquivo. Seus dados continuam aqui; tente de novo.|No pude crear el archivo. Tus datos siguen aquí; inténtalo de nuevo.|Could not create the file. Your data is still here; try again.|Не удалось создать файл. Данные на месте, попробуйте ещё раз.'))}}
b.disabled=false}}
// Com `since`, leva só partidas e tentativas daquele dia em diante; o progresso e os ajustes vão inteiros. Os cálculos do motor ficam de fora.
function backupSince(stores,since){
let from=new Date(since+'T00:00:00').getTime();stores.history=stores.history.filter(([,v])=>v.time>=from||Object.values(v.analyses||{}).some(a=>a?.time>=from));stores.attempts=stores.attempts.filter(([,v])=>v.at>=from)
let keys=new Set(stores.history.map(([,v])=>v.gameKey));stores.games=stores.games.filter(([k])=>keys.has(k));stores.positions=[]}
async function backupText(books,images,since){
let d=await db
let payload=await new Promise((ok,no)=>{
let tx=d.transaction(backupStores,'readonly'),stores={}
for(let name of backupStores){
let s=tx.objectStore(name),keys=s.getAllKeys(),values=s.getAll()
values.onsuccess=()=>{stores[name]=keys.result.map((k,i)=>[k,values.result[i]])}}
tx.onabort=()=>no(tx.error)
tx.oncomplete=()=>ok({local:localPrefs(),stores})})
for(let [k,v] of payload.stores.meta)if(k.startsWith('sound:'))v.data=audioBase64(v.data)
if(since){backupSince(payload.stores,since);payload.parcial=since}
if(books===true)payload.livros=await booksDump()
if(images)payload.imagens=await imgDump()
let file={type:'pawchess-backup',format:1,version:C.version,date:new Date().toISOString(),payload,sha256:await backupHash(payload)}
return {text:JSON.stringify(file),payload}}
async function exportBackup(books=!!$('#backupBooks')?.checked){
let lock=$('#copyLock')?.checked,pass=lock?$('#copyNew input').value:''
if(lock&&pass.length<8){let e=Error('curta');e.say=t('A senha precisa de pelo menos 8 caracteres.|La contraseña necesita al menos 8 caracteres.|The password needs at least 8 characters.|Пароль должен быть не короче 8 символов.');throw e}
let {text:text_,payload}=await backupText(books===true,!!$('#backupImgs')?.checked,$('#backupNew')?.checked?kept('paw.copia'):null)
download(lock?await copySeal(text_,pass):text_,APP_NAME+'-backup-'+(payload.parcial?'parcial-':'')+(lock?'cifrado-':'')+dayKey()+'.json');if(!oldAddress())copyMark();if($('#copyNew input'))$('#copyNew input').value=''
let n=payload.stores.history?.length||0,books_=payload.livros,m=!books_?0:Array.isArray(books_)?books_.length:(books_.livros||books_.books||Object.values(books_)[0]||[]).length||0
let text=t('Backup gerado: |Copia creada: |Backup created: |Копия создана: ')+new Date().toLocaleString(locale(),{dateStyle:'short',timeStyle:'short'})+' · '+n+' '+(n===1?t('partida|partida|game|партия'):t('partidas|partidas|games|партий'))+' · '+(books===true?m+' '+(m===1?t('livro incluído|libro incluido|book included|книга включена'):t('livros incluídos|libros incluidos|books included|книг включено')):t('livros não incluídos|libros no incluidos|books not included|без книг'))
for(let x of document.querySelectorAll('.backupDone'))x.remove()
for(let id of ['saveData','movedSave'])$('#'+id)?.insertAdjacentHTML('afterend','<p class="backupDone" role="status">✓ '+text+'</p>')
backupInfo()}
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
if(store==='meta'&&key==='meurep')requireData(mrOk(v))
if(store==='meta'&&key==='meuscursos')requireData(mcOk(v))
if(store==='meta'&&key==='ciclos')requireData(cyOk(v))
if(store==='meta'&&key==='finais')requireData(endsOk(v))
if(store==='meta'&&key==='calculo')requireData(labOk(v))
if(store==='meta'&&key==='minhas')requireData(mineOk(v))
if(store==='meta'&&key==='lichess')requireData(Array.isArray(v?.rows)&&v.rows.length<=50000&&v.rows.every(x=>typeof x==='string'&&x.length<200000))
if(store==='meta'&&key==='retrato')requireData(dgOk(v))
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
if(p.imagens!==undefined)validImages(p.imagens)
for(let name of backupStores){
// backup anterior à 7.29.0 não tem o registro de tentativas
let entries=p.stores[name]??(name==='attempts'?[]:undefined),seen=new Set()
requireData(Array.isArray(entries))
for(let [key,v] of entries){requireData(!seen.has(key));seen.add(key);validateEntry(name,key,v)}}
requireData(p.parcial===undefined||/^\d{4}-\d\d-\d\d$/.test(p.parcial))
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
// Arquivo com senha abre pelo outro caminho, que pede a senha.
if(file.size<COPY.max&&/^\{"type":"chesstelier-backup-cifrado"/.test(await file.slice(0,60).text()))return copyChoose(file)
let p=await parseBackup(file)
// Cópia parcial nunca substitui: abre o painel, que só deixa juntar.
if(p.parcial)return copyChoose(file)
if(!confirm(t('Substituir todos os dados do Chesstelier neste navegador? A sessão atual será fechada. Partidas no backup: |¿Reemplazar todos los datos de Chesstelier de este navegador? Se cerrará la sesión actual. Partidas en la copia: |Replace all Chesstelier data in this browser? This closes the current session. Games in backup: ')+p.stores.history.length))return
entrance()
await replaceData(p)
if(p.livros)await booksRestore(p.livros)
if(p.imagens)await imgRestore(p.imagens)
location.replace(location.pathname)}
let managingData=false
async function manageData(run){
if(managingData)return
managingData=true
let status=$('#backupStatus')
status.textContent=t('Preparando…|Preparando…|Preparing…')
for(let e of document.querySelectorAll('.localData button'))e.disabled=true
try{await run();status.textContent=''}
catch(e){status.textContent=e?.say||t('Operação não concluída. Confira o arquivo e o espaço livre.|Operación incompleta. Revisa el archivo y el espacio disponible.|Operation failed. Check the file and available space.')}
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
