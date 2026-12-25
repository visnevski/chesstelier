// ---------- Cópia de segurança: juntar com o que já existe, escolher o que restaurar, senha opcional, pasta automática e lembrete.
const COPY={rounds:600000,remind:30,max:4e8}
// Preferências do aparelho (tema, som, idioma) não se misturam; progresso guardado no localStorage, sim.
const PROGRESS=['paw.days','paw.hist','paw.defesa','paw.armadilhas','paw.desafios','paw.semana','paw.estudo','paw.accounts','paw.fiSeen','paw.cegas']
const copyParts=()=>({partidas:t('Partidas e análises|Partidas y análisis|Games and analyses|Партии и анализ'),treinos:t('Treinos e progresso|Entrenamientos y progreso|Practice and progress|Тренировки и прогресс'),ajustes:t('Preferências|Preferencias|Preferences|Настройки'),livros:t('Livros|Libros|Books|Книги'),imagens:t('Imagens|Imágenes|Images|Изображения')})
const bytes64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function copyKey(pass,salt,rounds=COPY.rounds){
let raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass.normalize('NFC')),'PBKDF2',false,['deriveKey'])
return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:rounds},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
// A senha não é guardada em lugar nenhum: sem ela, o arquivo não abre.
async function copySeal(text,pass){
let salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await copyKey(pass,salt),new TextEncoder().encode(text))
return JSON.stringify({type:'chesstelier-backup-cifrado',format:1,version:C.version,date:new Date().toISOString(),rounds:COPY.rounds,salt:audioBase64(salt),iv:audioBase64(iv),data:audioBase64(data)})}
async function copyOpen(doc,pass){
if(doc.format!==1||!(doc.rounds>=1e5&&doc.rounds<=5e6))throw Error('novo')
try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes64(doc.iv)},await copyKey(pass,bytes64(doc.salt),doc.rounds),bytes64(doc.data)))}catch{throw Error('senha')}}
let copyFile=null
const copySay=s=>{let e=$('#backupStatus');if(e)e.textContent=s}
const copyWhy=e=>({novo:t('Este arquivo foi feito por uma versão mais nova do site. Recarregue a página e tente de novo.|Este archivo se hizo con una versión más nueva del sitio. Recarga la página e inténtalo de nuevo.|This file was made by a newer version of the site. Reload the page and try again.|Файл создан более новой версией сайта. Перезагрузите страницу и попробуйте снова.'),senha:t('Senha errada, ou arquivo danificado. Nada foi alterado.|Contraseña incorrecta o archivo dañado. No se cambió nada.|Wrong password, or damaged file. Nothing was changed.|Неверный пароль или повреждённый файл. Ничего не изменено.')})[e.message]||t('O arquivo está incompleto ou danificado. Nada foi alterado.|El archivo está incompleto o dañado. No se cambió nada.|The file is incomplete or damaged. Nothing was changed.|Файл неполный или повреждён. Ничего не изменено.')
async function copyRead(text,pass){
let doc;try{doc=JSON.parse(text)}catch{throw Error('dano')}
if(doc?.type==='chesstelier-backup-cifrado'){if(pass===undefined)return {locked:text};return copyRead(await copyOpen(doc,pass))}
if(doc?.type==='pawchess-backup'&&doc.format>1)throw Error('novo')
return {p:await parseBackup({text:async()=>text}),date:doc.date,version:doc.version}}
async function copyChoose(file){
copyFile=null;copySay(t('Lendo o arquivo…|Leyendo el archivo…|Reading the file…|Читаем файл…'))
try{if(file.size>COPY.max)throw Error('dano');copyFile=await copyRead(await file.text());copySay('');copyPanel()}catch(e){$('#copyPanel')?.remove();copySay(copyWhy(e))}}
function copyPanel(){
$('#copyPanel')?.remove();let x=copyFile;if(!x)return
if(x.locked){$('#backupStatus').insertAdjacentHTML('afterend','<form id="copyPanel" class="copyPanel"><label>'+t('Este arquivo tem senha|Este archivo tiene contraseña|This file has a password|Файл защищён паролем')+' <input type="password" id="copyPass" autocomplete="off" maxlength="200"></label><button>'+t('Abrir|Abrir|Open|Открыть')+'</button></form>');$('#copyPass').focus();return}
let p=x.p,n={partidas:p.stores.history.length,treinos:p.stores.attempts?.length||0,ajustes:Object.keys(p.local).length,livros:p.livros?.livros?.length,imagens:p.imagens&&Object.keys(p.imagens).length},names=copyParts()
let radio=(name,l)=>l.map(([v,s],i)=>'<label><input type="radio" name="'+name+'" value="'+v+'" '+(i?'':'checked')+'> '+s+'</label>').join('')
$('#backupStatus').insertAdjacentHTML('afterend','<form id="copyPanel" class="copyPanel"><h4>'+t('O que fazer com este backup|Qué hacer con esta copia|What to do with this backup|Что сделать с этой копией')+'</h4><p class="mut">'+esc(new Date(x.date).toLocaleString(locale(),{dateStyle:'short',timeStyle:'short'})+' · v'+String(x.version||'').slice(0,20))+'</p>'+
'<fieldset><legend>'+t('Como|Cómo|How|Как')+'</legend>'+(p.parcial?'<p>'+t('Esta cópia é parcial: só dá para juntar. Restaure antes a cópia completa.|Esta copia es parcial: solo se puede unir. Restaura antes la copia completa.|This is a partial copy: it can only be merged. Restore the full copy first.|Это частичная копия: её можно только объединить. Сначала восстановите полную.')+'</p>':'')+radio('copyMode',[['juntar',t('Juntar com o que já tenho aqui|Unir con lo que ya tengo aquí|Merge with what I have here|Объединить с тем, что уже есть')],['trocar',t('Trocar o daqui pelo do arquivo|Reemplazar lo de aquí por lo del archivo|Replace what is here with the file|Заменить данные файлом')]].slice(0,p.parcial?1:2))+'</fieldset>'+
'<fieldset><legend>'+t('O quê|Qué|What|Что')+'</legend>'+Object.entries(names).filter(([k])=>n[k]!==undefined).map(([k,s])=>'<label><input type="checkbox" name="copyPart" value="'+k+'" checked> '+s+' <small>('+n[k]+')</small></label>').join('')+'</fieldset>'+
'<fieldset id="copyWins"><legend>'+t('Se o mesmo item for diferente nos dois|Si el mismo elemento es distinto en ambos|If the same item differs in both|Если запись отличается')+'</legend><p class="mut">'+t('Vale o mais novo. Quando não dá para saber:|Vale el más nuevo. Cuando no se puede saber:|The newer one wins. When that is unknown:|Берётся более новая. Если это неизвестно:')+'</p>'+radio('copyWin',[['meu',t('fica o daqui|queda el de aquí|keep the one here|оставить здешнюю')],['arquivo',t('fica o do arquivo|queda el del archivo|keep the one in the file|взять из файла')]])+'</fieldset>'+
'<div class="row"><button class="main">'+t('Continuar|Continuar|Continue|Продолжить')+'</button><button type="button" id="copyCancel">'+t('Cancelar|Cancelar|Cancel|Отмена')+'</button></div></form>')
$('#copyPanel').scrollIntoView({block:'nearest'})}
async function copyStores(){
let d=await db;return new Promise((ok,no)=>{let tx=d.transaction(backupStores,'readonly'),o={};for(let name of backupStores){let s=tx.objectStore(name),k=s.getAllKeys(),v=s.getAll();v.onsuccess=()=>{o[name]=k.result.map((x,i)=>[x,v.result[i]])}}tx.oncomplete=()=>ok(o);tx.onabort=()=>no(tx.error)})}
// Monta o conjunto final na memória e só então grava, tudo numa transação: se algo falhar, nada muda.
async function copyApply(p,{mode,parts,wins}){
let mine=await copyStores(),local=localPrefs(),out={local:{...local},stores:{}},add=0,join=mode==='juntar'
for(let name of backupStores){
let on=parts.includes(['history','games','positions'].includes(name)?'partidas':'treinos'),from=p.stores[name]||[]
if(!on){out.stores[name]=mine[name];continue}
if(!join){out.stores[name]=from;continue}
let r=mergeStore(name,mine[name],from,wins);if(name==='history'||name==='attempts')add+=r.add
// Mistura inválida nunca é gravada: nesse item, fica o que já estava aqui.
if(name==='meta'){let was=new Map(mine.meta);r.rows=r.rows.map(([k,v])=>{if(k.startsWith('sound:'))return [k,v];try{validateEntry('meta',k,structuredClone(v));return [k,v]}catch{return was.has(k)?[k,was.get(k)]:[k,v]}})}
out.stores[name]=r.rows}
for(let [k,v] of Object.entries(p.local)){
let progress=PROGRESS.includes(k);if(!parts.includes(progress?'treinos':'ajustes'))continue
if(!join||!(k in local)){out.local[k]=v;continue}
if(progress)try{out.local[k]=JSON.stringify(mergeAny(JSON.parse(local[k]),JSON.parse(v),wins))}catch{}
else if(wins==='arquivo')out.local[k]=v}
if(!join)for(let k of Object.keys(local))if(!(k in p.local)&&parts.includes(PROGRESS.includes(k)?'treinos':'ajustes'))delete out.local[k]
await replaceData(out)
if(p.livros&&parts.includes('livros')){if(join){let old=await booksDump(),b={};for(let k of new Set([...Object.keys(old),...Object.keys(p.livros)]))b[k]=mergeStore('livros',old[k]||[],p.livros[k]||[],wins).rows;await booksRestore(b)}else await booksRestore(p.livros)}
if(p.imagens&&parts.includes('imagens')){let old=join?await imgDump():{};if(join)validImages(old);await imgRestore({...p.imagens,...(wins==='arquivo'?{...old,...p.imagens}:old)})}
return add}
document.addEventListener('submit',async e=>{
if(e.target.id!=='copyPanel')return
e.preventDefault()
if(copyFile?.locked){let pass=$('#copyPass').value;if(!pass)return;copySay(t('Abrindo…|Abriendo…|Opening…|Открываем…'));try{copyFile=await copyRead(copyFile.locked,pass);copySay('');copyPanel()}catch(x){copySay(copyWhy(x))}return}
let f=new FormData(e.target),mode=f.get('copyMode'),parts=f.getAll('copyPart');if(!parts.length)return copySay(t('Marque pelo menos um item.|Marca al menos un elemento.|Check at least one item.|Отметьте хотя бы один пункт.'))
if(mode==='trocar'&&!confirm(t('Trocar pelo arquivo: |Reemplazar por el archivo: |Replace with the file: |Заменить данными файла: ')+parts.map(k=>copyParts()[k]).join(', ')+t('. O que existe aqui nesses itens será apagado. Continuar?|. Lo que hay aquí en esos elementos se borrará. ¿Continuar?|. What is here in those items will be erased. Continue?|. Здешние данные этих разделов будут удалены. Продолжить?')))return
manageData(async()=>{let add=await copyApply(copyFile.p,{mode,parts,wins:f.get('copyWin')});try{sessionStorage.setItem('paw.copiou',mode==='juntar'?String(add):'ok')}catch{}location.replace(location.pathname)})})
{let n=null;try{n=sessionStorage.getItem('paw.copiou');sessionStorage.removeItem('paw.copiou')}catch{}
if(n!==null)setTimeout(()=>toast(n==='ok'?t('Backup restaurado.|Copia restaurada.|Backup restored.|Копия восстановлена.'):t('Backup juntado. Partidas e treinos novos: |Copia unida. Partidas y entrenamientos nuevos: |Backup merged. New games and practice: |Копия объединена. Новых партий и тренировок: ')+n),900)}
// ---------- Última cópia, lembrete e pasta automática.
const copyMark=()=>keep('paw.copia',dayKey())
const copyAge=()=>{let d=kept('paw.copia');return d?Math.round((Date.parse(dayKey())-Date.parse(d))/864e5):null}
const folderOk=()=>typeof showDirectoryPicker==='function'&&!oldAddress()
const folderDb=run=>new Promise((ok,no)=>{let r=indexedDB.open('pawchess-copia',1);r.onupgradeneeded=()=>r.result.createObjectStore('pasta');r.onerror=()=>no(r.error);r.onsuccess=()=>{let q=run(r.result.transaction('pasta','readwrite').objectStore('pasta'));q.onsuccess=()=>{r.result.close();ok(q.result)};q.onerror=()=>no(q.error)}})
async function folderSave(ask){
let dir=await folderDb(s=>s.get('dir'));if(!dir)return false
if(await dir.queryPermission({mode:'readwrite'})!=='granted'&&!(ask&&await dir.requestPermission({mode:'readwrite'})==='granted'))return false
let {text}=await backupText(false,false),f=await dir.getFileHandle('Chesstelier-backup-auto.json',{create:true}),w=await f.createWritable()
try{await w.write(text);await w.close()}catch(e){await w.abort?.().catch(()=>{});throw e}
copyMark();return true}
// Uma vez por dia, com o site parado e só se a permissão continua valendo. Nunca pergunta sozinho.
if(folderOk())setTimeout(()=>{if(copyAge()!==0)folderSave(false).catch(()=>{})},45000)
function backupNewRow(){
let row=$('#backupBooksRow'),day=kept('paw.copia');$('#backupNewRow')?.remove();if(!row||!day||oldAddress())return
row.insertAdjacentHTML('afterend','<label id="backupNewRow"><input type="checkbox" id="backupNew"><span>'+t('Só as partidas e os treinos novos desde |Solo las partidas y los entrenamientos nuevos desde |Only games and practice added since |Только новые партии и тренировки с ')+new Date(day+'T12:00:00').toLocaleDateString(locale())+t('. Guarde também a cópia anterior.|. Guarda también la copia anterior.|. Keep the previous copy too.|. Сохраните и предыдущую копию.')+'</span></label>')}
async function backupInfo(){
backupNewRow()
let box=$('#backupInfo');if(!box)return
let age=copyAge(),dir=folderOk()?await folderDb(s=>s.get('dir')).catch(()=>null):null;if(!box.isConnected)return
let last=age===null?t('Você ainda não fez backup neste navegador.|Todavía no hiciste una copia en este navegador.|You have not made a backup in this browser yet.|В этом браузере ещё не было резервной копии.'):t('Último backup: |Última copia: |Last backup: |Последняя копия: ')+new Date(kept('paw.copia')+'T12:00:00').toLocaleDateString(locale())
html('#backupInfo','<p'+(age===null||age>=COPY.remind?' class="copyLate"':'')+'>'+last+(age>=COPY.remind?t(' Vale a pena fazer outro.| Conviene hacer otra.| It is worth making another one.| Стоит сделать новую.'):'')+'</p>'+(folderOk()?'<p class="mut">'+(dir?t('Cópia automática, uma vez por dia, na pasta |Copia automática, una vez al día, en la carpeta |Automatic daily copy in the folder |Автокопия раз в день в папку ')+'<b>'+esc(dir.name)+'</b>'+t('. Livros e imagens ficam de fora.|. Los libros y las imágenes no se incluyen.|. Books and images are left out.|. Книги и изображения не входят.'):t('O site pode guardar uma cópia por dia numa pasta sua. Se for uma pasta de nuvem, ela vai para os seus outros aparelhos.|El sitio puede guardar una copia al día en una carpeta tuya. Si es una carpeta de nube, llega a tus otros dispositivos.|The site can save a daily copy to a folder of yours. If it is a cloud folder, it reaches your other devices.|Сайт может раз в день сохранять копию в вашу папку. Если это папка облака, копия попадёт на другие устройства.'))+'</p><div class="row"><button id="'+(dir?'folderNow':'folderPick')+'">'+(dir?t('Copiar agora|Copiar ahora|Copy now|Скопировать сейчас'):t('Escolher pasta|Elegir carpeta|Choose folder|Выбрать папку'))+'</button>'+(dir?'<button id="folderOff">'+t('Desligar|Desactivar|Turn off|Отключить')+'</button>':'')+'</div>':''))}
document.addEventListener('click',async e=>{
let id=e.target.closest('button')?.id
if(id==='mergeData')pressIt($('#mergeFile'))
if(id==='copyCancel'){copyFile=null;$('#copyPanel')?.remove();copySay('')}
if(!['folderPick','folderNow','folderOff'].includes(id))return
try{if(id==='folderPick'){let dir=await showDirectoryPicker({id:'chesstelier',mode:'readwrite'});await folderDb(s=>s.put(dir,'dir'))}
if(id==='folderOff')await folderDb(s=>s.delete('dir'));else if(await folderSave(true))copySay('✓ '+t('Cópia gravada na pasta.|Copia guardada en la carpeta.|Copy saved to the folder.|Копия сохранена в папку.'))
}catch(x){if(x.name!=='AbortError')copySay(t('Não consegui gravar na pasta. Escolha outra ou use Exportar.|No pude guardar en la carpeta. Elige otra o usa Exportar.|Could not write to the folder. Choose another one or use Export.|Не удалось записать в папку. Выберите другую или используйте экспорт.'))}
backupInfo()})
$('#settings').addEventListener('change',e=>{
if(e.target.id==='mergeFile'){let f=e.target.files[0];e.target.value='';if(f)copyChoose(f)}
if(e.target.id==='copyLock')$('#copyNew').hidden=!e.target.checked
if(e.target.name==='copyMode')$('#copyWins').hidden=e.target.value!=='juntar'})
