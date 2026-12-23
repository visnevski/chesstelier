// ---------- Livros: coleções com nome próprio e filtro por abertura.
const COLS={max:12,name:40}
const colWord=()=>t('Coleções|Colecciones|Collections|Подборки')
const colClean=s=>String(s||'').replace(/[\u0000-\u001f<>|]/g,' ').replace(/\s+/g,' ').trim().slice(0,COLS.name)
const colOk=v=>Array.isArray(v)&&v.length<=COLS.max&&v.every(s=>typeof s==='string'&&s&&s===colClean(s))
// Cada coleção e cada abertura vira uma vista, como os temas.
function dynViews(l){for(let k of Object.keys(EX_VIEWS))if(/^[ac]:/.test(k))delete EX_VIEWS[k]
let cols=new Set(),opens=new Map();for(let x of l){for(let c of x.colV1||[])cols.add(c);if(x.abre)opens.set(x.abre,(opens.get(x.abre)||0)+1)}
for(let c of [...cols].sort((a,b)=>a.localeCompare(b)))EX_VIEWS['c:'+c]=x=>!!x.colV1?.includes(c)
for(let [o] of [...opens].sort((a,b)=>b[1]-a[1]).slice(0,12))EX_VIEWS['a:'+o]=x=>x.abre===o}
// Abertura de uma posição: só quando ela pertence a uma partida do livro que começa do início.
async function openAll(id,l){
let parts=new Map(),start=new Chess().fen()
for(let x of l){if(x.tipo!=='posicao'||!(x.no>=0))continue
if(!parts.has(x.cap))parts.set(x.cap,await shelfGet('partes',id+'/'+x.cap).catch(()=>null))
let P=parts.get(x.cap),sans=[],k=x.no;if(!P?.nos?.[k])continue
for(;k>=0;k=P.nos[k].pai){if(P.nos[k].pai<0&&(P.nos[k].de||P.fen)!==start){sans=[];break}sans.unshift(P.nos[k].san)}
let seq='',name='';for(let m of sans.slice(0,C.bookPlies)){seq+=(seq?' ':'')+m;if(eco[seq])name=eco[seq]}
if(name)x.abre=name.replace(/^[A-E]\d\d\s*(·\s*)?/,'').split(/[:,]/)[0]}
dynViews(l)}
const colBox=x=>'<details class="bkCols"'+(x.colV1?.length?' open':'')+'><summary>'+colWord()+'</summary><div id="colList" class="bkActs">'+colChips(x)+'</div><form id="colForm"><input id="colName" maxlength="'+COLS.name+'" list="colNames" autocomplete="off" placeholder="'+t('Nome da coleção|Nombre de la colección|Collection name|Название подборки')+'" aria-label="'+t('Nome da coleção|Nombre de la colección|Collection name|Название подборки')+'"><datalist id="colNames">'+Object.keys(EX_VIEWS).filter(k=>k.startsWith('c:')).map(k=>'<option value="'+esc(k.slice(2))+'">').join('')+'</datalist><button>'+t('Adicionar|Añadir|Add|Добавить')+'</button></form><small role="status" id="colSay"></small></details>'
const colChips=x=>(x.colV1||[]).map((c,i)=>'<button type="button" class="bkSmall" data-coldrop="'+i+'" aria-label="'+t('Tirar da coleção: |Quitar de la colección: |Remove from collection: |Убрать из подборки: ')+esc(c)+'">'+esc(c)+' ×</button>').join('')
async function colSet(list){
let me=bk,x=me?.x;if(me?.view!=='confere'||!x)return
try{await patchEx(me.id,x.id,{colV1:list});x.colV1=list;if(bk===me&&$('#colList')){$('#colList').innerHTML=colChips(x);$('#colSay').textContent=t('Salvo|Guardado|Saved|Сохранено')}}catch{if($('#colSay'))$('#colSay').textContent=t('Erro ao salvar|Error al guardar|Could not save|Ошибка сохранения')}}
document.addEventListener('submit',e=>{if(e.target.id!=='colForm')return;e.preventDefault()
let s=colClean($('#colName').value),l=bk?.x?.colV1||[];if(!s)return;if(l.includes(s)){$('#colName').value='';return}
if(l.length>=COLS.max){$('#colSay').textContent=t('Limite de 12 coleções por exercício.|Límite de 12 colecciones por ejercicio.|Limit of 12 collections per exercise.|Не больше 12 подборок на упражнение.');return}
$('#colName').value='';colSet([...l,s])})
document.addEventListener('click',e=>{let b=e.target.closest('[data-coldrop]');if(b)colSet((bk?.x?.colV1||[]).filter((_,i)=>i!==+b.dataset.coldrop))})
