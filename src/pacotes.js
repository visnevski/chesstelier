// ---------- Pacotes de conteúdo: JSON à parte, baixado só quando alguém abre. O index não cresce com conteúdo novo.
// Formato único: {id,versao,idioma,licenca,autor,itens}. O nome do arquivo leva o resumo do conteúdo: versão nova nunca lê pacote velho do cache.
const CONTENT=/*PACOTES*/{}
const packBox=new Map()
function pack(id){
if(!packBox.has(id)){let job=packLoad(id);packBox.set(id,job);job.catch(()=>packBox.delete(id))}
return packBox.get(id)}
async function packLoad(id){
let url='leitor/pacotes/'+CONTENT[id],box=null;if(!CONTENT[id])throw Error('pacote '+id)
try{box=await caches.open('paw-pacotes')}catch{}
let r=await box?.match(url).catch(()=>null),kept=!!r
if(!r)r=await fetch(url)
if(!r.ok||/html/.test(r.headers.get('content-type')))throw Error('pacote')
let copy=r.clone(),x=await r.json()
if(x.id!==id||!x.itens)throw Error('pacote')
if(!kept&&box)box.put(url,copy).then(async()=>{for(let k of await box.keys()){let f=k.url.split('/').pop();if(f.startsWith(id+'-')&&f!==CONTENT[id])await box.delete(k)}}).catch(()=>{})
return x}
// Mostra que está baixando; se falhar, diz e oferece tentar de novo. Só segue se a pessoa ainda estiver na mesma tela.
async function packInto(id,sel,go){
let el=$(sel);if(!el)return
if(!packBox.has(id))html(sel,'<p class="mut packWait" role="status">'+t('Baixando o conteúdo…|Descargando el contenido…|Downloading the content…|Загружаем материал…')+'</p>')
try{let x=await pack(id);if(el.isConnected)go(x)}
catch{if(!el.isConnected)return
html(sel,'<p class="mut packWait" role="alert">'+t('Não deu para baixar este conteúdo. Confira a internet. Se o site acabou de ser atualizado, recarregue a página.|No se pudo descargar este contenido. Revisa la conexión. Si el sitio acaba de actualizarse, recarga la página.|Could not download this content. Check your connection. If the site was just updated, reload the page.|Не удалось загрузить материал. Проверьте интернет. Если сайт только что обновился, перезагрузите страницу.')+'</p><button class="packAgain">'+t('Tentar de novo|Intentar de nuevo|Try again|Повторить')+'</button>')
el.querySelector('.packAgain').onclick=()=>packInto(id,sel,go)}}
