// ---------- Livros: estudos em PGN, leitura com tabuleiro e exercícios. Tudo num banco próprio, só neste aparelho.
const booksTitle=()=>t('Livros|Libros|Books'),shelfStores=['livros','partes','cartoes']
const shelfDb=new Promise(ok=>{try{let r=indexedDB.open('pawchess-livros',1);r.onupgradeneeded=()=>{for(let n of shelfStores)if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=r.onblocked=()=>ok(null)}catch{ok(null)}})
// Uma transação só: ou grava tudo, ou nada.
async function shelfTx(mode,run){
let d=await shelfDb;if(!d)throw Error('db')
return new Promise((ok,no)=>{
let tx=d.transaction(shelfStores,mode),v
tx.oncomplete=()=>ok(v);tx.onabort=tx.onerror=()=>no(tx.error||Error('db'))
try{run(n=>tx.objectStore(n),r=>r.onsuccess=()=>v=r.result)}catch(e){try{tx.abort()}catch{}no(e)}})}
const shelfGet=(store,k)=>shelfTx('readonly',(s,out)=>out(k===undefined?s(store).getAll():s(store).get(k)))
const shelfPut=(store,k,v)=>shelfTx('readwrite',s=>s(store).put(v,k))
const partsOf=id=>IDBKeyRange.bound(id+'/',id+'/\uffff')
const dropBook=id=>shelfTx('readwrite',s=>{s('livros').delete(id);s('cartoes').delete(id);s('partes').delete(IDBKeyRange.bound(id+'#',id+'/\uffff'))})
const BOOK_LIMITS={bytes:30*1024*1024,caps:8000,round:20}

// bk: o que está aberto. view: estante, livro, ler, treino. volta: reabrir ao retornar do tabuleiro livre.
let bk={view:'estante'},bkCg=null,bkSearch=0,bkTyping
const bkOpen=v=>spot==='livros'&&!away('livros')&&(!v||bk.view===v)
const smallDevice=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900
const pawWarn=()=>t('Esta parte exige um computador potente. Se o seu aparelho não for, evite usar aqui: pode travar ou ficar lento.|Esta parte exige un ordenador potente. Si tu dispositivo no lo es, evita usarla aquí: puede bloquearse o ir lento.|This part needs a powerful computer. If your device is not one, avoid using it here: it may freeze or run slowly.')
const backWord=()=>t('Voltar|Volver|Back'),readOn=()=>t('Continuar lendo|Seguir leyendo|Keep reading'),nextWord=()=>t('Próximo|Siguiente|Next')
function showBooks(){
if(smallDevice()&&kept('paw.livros.ok')!=='1')return sheet('livros',booksTitle(),'<div class="bkWarn">'+dog(2,true)+'<div><p>'+pawWarn()+'</p><div class="bkActs"><button class="main" id="bkBack">'+backWord()+'</button><button id="bkGo">'+t('Continuar mesmo assim|Continuar de todos modos|Continue anyway')+'</button></div></div></div>')
if(bk.volta&&bk.ex){let {id,ex,f}=bk;bookSheet(booksTitle(),'');return openCheck(id,ex,f)}
if(bk.volta&&bk.cap!=null)return openChapter(bk.id,bk.cap,bk.no)
shelf()}
function bookSheet(title,body,back){
bkCg?.destroy?.();bkCg=null
sheet('livros',title,body);window.scrollTo(0,0)
if(back)$('#details .pageHead').insertAdjacentHTML('afterbegin','<button class="bkUp" data-bk="'+back+'" title="'+backWord()+'" aria-label="'+backWord()+'">'+ico('left')+'</button>')}
const bookError=()=>toast(t('Não foi possível gravar. Confira o espaço livre do aparelho.|No se pudo guardar. Revisa el espacio libre del dispositivo.|Could not save. Check the free space on this device.'))

// ---------- Estante
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7)
const riskNote=()=>t('Use só material que você pode usar. Tudo fica neste aparelho. Uso por sua conta e risco.|Usa solo material que puedas usar. Todo queda en este dispositivo. Úsalo bajo tu responsabilidad.|Only use material you are allowed to use. Everything stays on this device. Use at your own risk.')
const resumeButton=b=>'<button class="main" data-bk="ler" data-id="'+b.id+'" data-cap="'+b.lido.cap+'" data-no="'+b.lido.no+'">'+ico('play')+readOn()+'</button>'
async function shelf(restore){
closeBookEngine()
bk={view:'estante'};bookSheet(booksTitle(),'<p class="mut">'+t('Abrindo…|Abriendo…|Opening…')+'</p>')
let me=bk,list,cards
try{list=await shelfGet('livros');cards=await shelfGet('cartoes')}
catch{if(bk===me&&bkOpen())bookSheet(booksTitle(),'<p>'+t('Este navegador não deixou guardar livros. Saia da navegação privada e tente de novo.|Este navegador no permitió guardar libros. Sal de la navegación privada e inténtalo de nuevo.|This browser did not allow saving books. Leave private browsing and try again.')+'</p>');return}
if(bk!==me||!bkOpen())return
list.sort((a,b)=>(b.lido?.em||b.data)-(a.lido?.em||a.data))
let due=dueCards(cards).length,adds='<button class="'+(list.length?'':'main')+'" data-bk="pdf">'+ico('book')+t('Adicionar livro (PDF)|Añadir libro (PDF)|Add book (PDF)')+'</button><button data-bk="pgn">'+ico('upload')+t('Importar estudo (PGN)|Importar estudio (PGN)|Import study (PGN)')+'</button><button data-bk="estudo" aria-expanded="false" aria-controls="bkLinkRow">'+ico('upload')+t('Estudo do Lichess por link|Estudio de Lichess por enlace|Lichess study by link|Студия Lichess по ссылке')+'</button>',how='<button data-bk="como">'+ico('bulb')+t('Como funciona|Cómo funciona|How it works')+'</button>'
let input='<div class="bkLink" id="bkLinkRow" hidden><label for="bkLink">'+t('Link de um estudo público do Lichess|Enlace de un estudio público de Lichess|Link to a public Lichess study|Ссылка на открытую студию Lichess')+'</label><div class="row"><input id="bkLink" type="url" inputmode="url" autocomplete="off" placeholder="lichess.org/study/…"><button class="main" data-bk="baixarEstudo">'+t('Trazer|Traer|Get it|Загрузить')+'</button></div><p id="bkLinkMsg" role="status"></p></div>'+libraryBox()+'<input type="file" hidden id="bkFile" accept=".pgn,.txt" multiple><input type="file" hidden id="bkPdf" accept=".pdf,application/pdf">'
if(!list.length)return bookSheet(booksTitle(),'<div class="bkEmpty">'+dog(13,true)+'<h3>'+t('Leia com o tabuleiro do lado|Lee con el tablero al lado|Read with the board beside you')+'</h3><p>'+t('Traga um livro em PDF, um estudo do Lichess ou um curso em PGN. Você lê, clica nos lances e treina achando o lance seguinte.|Trae un libro en PDF, un estudio de Lichess o un curso en PGN. Lees, haces clic en las jugadas y entrenas encontrando la siguiente.|Bring a PDF book, a Lichess study or a PGN course. Read, click the moves and practice by finding the next one.')+'</p><div class="bkActs">'+adds+how+'</div>'+input+'<small>'+riskNote()+'</small></div>')
let last=list.find(b=>b.lido)
let row=b=>{let c=Object.values(cards.find(x=>x.id===b.id)?.c||{}),firm=c.filter(x=>x.box>=4).length
return '<button class="bkBook" data-bk="livro" data-id="'+b.id+'"><i style="--h:'+hue(b.nome)+'" aria-hidden="true">'+esc(initials(b.nome)||'♟')+'</i><span><b>'+esc(b.nome)+'</b><small>'+plural(b.caps.length,'capítulo/capítulos|capítulo/capítulos|chapter/chapters')+(c.length?' · '+plural(c.length,'lance treinado/lances treinados|jugada entrenada/jugadas entrenadas|move practiced/moves practiced')+(firm?', '+plural(firm,'firme/firmes|firme/firmes|solid/solid'):''):'')+(b.estado==='texto'?'<br>'+t('Leitura parada em |Lectura pausada en |Reading paused at ')+Math.round(100*b.feitas/b.paginas.length)+'%':b.lido?'<br>'+t('Parou em: |Te quedaste en: |You stopped at: ')+esc(capName(b,b.lido.cap)):'')+'</small></span></button>'}
bookSheet(booksTitle(),'<div class="bkActs">'+(last?resumeButton(last):'')+(due?'<button class="'+(last?'':'main')+'" data-bk="revisar">'+ico('refresh')+t('Revisar hoje|Repasar hoy|Review today')+' ('+due+')</button>':'')+adds+how+'</div>'+input+'<input type="search" id="shelfQuery" style="width:100%;font-size:16px" aria-label="'+t('Buscar em todos os livros|Buscar en todos los libros|Search all books|Поиск по всем книгам')+'" placeholder="'+t('Buscar em todos os livros|Buscar en todos los libros|Search all books|Поиск по всем книгам')+'"><div id="shelfHits" aria-live="polite"></div><div id="shelfWeak" aria-live="polite"><button class="sublinha" id="weakBooks">'+t('Exercícios ligados aos meus erros|Ejercicios ligados a mis errores|Exercises related to my mistakes|Упражнения по моим ошибкам')+'</button></div><div class="bkShelf">'+list.map(row).join('')+'</div><small>'+riskNote()+'</small>')
let query=$('#shelfQuery'),hits=$('#shelfHits'),books=$('.bkShelf'),timer
// Índice temporário por visita. Reutiliza livros já processados se a consulta mudar.
let index=new Map()
async function indexBook(b){
let rows=[]
for(let [i,p] of await bookParts(b.id)){
if(!query.isConnected)return []
if(b.caps[i])rows.push([i,bookSearchText(p)])
if(rows.length%40===39)await new Promise(resolve=>setTimeout(resolve,0))}
let notes=b.tipo==='pdf'?(await exOf(b.id)).filter(x=>x.noteV1).map(x=>({id:x.id,name:exName(x),text:plainText(x.noteV1)})):[]
return {rows,notes}}
query.oninput=()=>{
clearTimeout(timer)
let run=++bkSearch,q=plainText(query.value.trim())
books.hidden=!!q;books.style.display=q?'none':''
hits.textContent=q?t('Buscando…|Buscando…|Searching…|Поиск…'):''
if(!q)return
timer=setTimeout(async()=>{
let out=[],failed=false,valid=()=>query.isConnected&&run===bkSearch&&bk===me
for(let b of list){
if(!valid())return
let matches=new Set()
if(plainText(b.nome).includes(q))out.push(row(b))
b.caps.forEach((c,i)=>{if(plainText(capName(b,i)).includes(q))matches.add(i)})
try{
if(!index.has(b.id))index.set(b.id,indexBook(b))
let indexed=await index.get(b.id)
if(!valid())return
for(let [i,text] of indexed.rows)if(text.includes(q))matches.add(i)
for(let note of indexed.notes)if(note.text.includes(q))out.push('<button class="bkCap" data-bk="shelfNote" data-id="'+esc(b.id)+'" data-ex="'+esc(note.id)+'"><span>✎ '+esc(b.nome)+' · '+esc(note.name)+'</span></button>')
}catch{index.delete(b.id);failed=true}
for(let i of [...matches].sort((a,b)=>a-b))out.push('<button class="bkCap" data-bk="ler" data-id="'+esc(b.id)+'" data-cap="'+i+'"><span>'+esc(b.nome)+' · '+esc(capName(b,i))+'</span></button>')
}
if(!valid())return
let total=out.length
hits.textContent=failed?t('Busca parcial|Búsqueda parcial|Partial results|Неполные результаты'):out.length?t('Resultados|Resultados|Results|Результаты')+' · '+total:t('Nada encontrado.|Nada encontrado.|Nothing found.|Ничего не найдено.')
let more=document.createElement('button'),offset=0
more.textContent=t('Mostrar mais|Mostrar más|Show more|Показать ещё')
more.onclick=()=>{
more.remove();hits.insertAdjacentHTML('beforeend',out.slice(offset,offset+100).join(''));offset+=100
if(offset<out.length){more.textContent=t('Mostrar mais|Mostrar más|Show more|Показать ещё')+' ('+(total-offset)+')';hits.append(more)}}
more.onclick()
if(restore){
let state=restore;restore=null
while(offset<state.count&&offset<out.length)more.onclick()
requestAnimationFrame(()=>{if(valid()){
let target=hits.querySelectorAll('button')[state.at]
target?.focus({preventScroll:true})
$('#details').scrollTop=state.panel
window.scrollTo(0,state.scroll)}})}
},200)}
if(restore?.query){query.value=restore.query;query.oninput()}
hits.addEventListener('click',e=>{
let button=e.target.closest('button[data-bk]')
if(!button)return
me.shelfReturn={query:query.value,count:hits.querySelectorAll('[data-bk]').length,at:[...hits.querySelectorAll('button')].indexOf(button),panel:$('#details').scrollTop,scroll:window.scrollY}
},true)
}
function booksHow(){
let step=(a,b)=>'<li><b>'+a+'</b> '+b+'</li>'
detail(t('Como funcionam os Livros|Cómo funcionan los Libros|How Books work'),'<div class="bkWarn">'+dog(13,true)+'<ol>'+
step(t('Traga.|Trae.|Bring it.'),t('Um livro em PDF com texto, ou um PGN: no Lichess, baixe o arquivo do estudo ou cole o link dele aqui. O PDF não sai deste aparelho e não fica guardado; só o texto e os lances.|Un libro en PDF con texto, o un PGN: en Lichess, descarga el archivo del estudio o pega aquí su enlace. El PDF no sale de este dispositivo ni queda guardado; solo el texto y las jugadas.|A PDF book with text, or a PGN: on Lichess, download the study file or paste its link here. The PDF never leaves this device and is not stored; only the text and the moves.'))+
step(t('Leia.|Lee.|Read it.'),t('O texto fica de um lado e o tabuleiro do outro. Clique num lance ou use as setas do teclado.|El texto queda a un lado y el tablero al otro. Haz clic en una jugada o usa las flechas del teclado.|Text on one side, board on the other. Click a move or use the arrow keys.'))+
step(t('Saia da linha.|Sal de la línea.|Leave the line.'),t('Mexa as peças para testar a sua ideia e jogue contra o motor dali.|Mueve las piezas para probar tu idea y juega contra el motor desde ahí.|Move the pieces to test your idea and play the engine from there.'))+
step(t('Treine.|Entrena.|Practice.'),t('Ache o próximo lance. O comentário do autor aparece depois, e o lance volta em 1, 3, 7, 16, 35 e 90 dias.|Encuentra la siguiente jugada. El comentario del autor aparece después, y la jugada vuelve en 1, 3, 7, 16, 35 y 90 días.|Find the next move. The author’s comment shows afterwards, and the move returns after 1, 3, 7, 16, 35 and 90 days.'))+step(t('Resolva os diagramas.|Resuelve los diagramas.|Solve the diagrams.'),t('O Chesstelier procura os diagramas do PDF e testa a solução impressa a partir de cada um. O que não fecha fica para você conferir.|Chesstelier busca los diagramas del PDF y prueba la solución impresa desde cada uno. Lo que no encaja queda para que lo compruebes.|Chesstelier looks for the diagrams in the PDF and plays the printed solution from each one. What does not fit is left for you to check.'))+'</ol></div><p class="mut">'+riskNote()+'</p>')}

// ---------- Biblioteca: obras em domínio público, baixadas só quando alguém abre. Licença de cada uma em CREDITOS.md.
const LIBRARY=[['capablanca1','Chess Fundamentals, Part I (Capablanca, 1921)','67 capítulos com os exemplos do livro: mates, finais, meio-jogo e aberturas, com as variantes para jogar no tabuleiro.|67 capítulos con los ejemplos del libro: mates, finales, medio juego y aperturas, con las variantes para jugar en el tablero.|67 chapters with the book’s examples: mates, endings, middlegame and openings, with the variations playable on the board.|67 глав с примерами из книги: маты, окончания, миттельшпиль и дебюты, варианты можно разыграть на доске.'],['capablanca','Chess Fundamentals (Capablanca, 1921)','14 partidas comentadas pelo próprio Capablanca, 6 derrotas e 8 vitórias dele.|14 partidas comentadas por el propio Capablanca: 6 derrotas y 8 victorias suyas.|14 games annotated by Capablanca himself: 6 of his losses and 8 of his wins.|14 партий с комментариями самого Капабланки: 6 его поражений и 8 побед.'],['bluebook','The Blue Book of Chess (Staunton, 1910)','85 partidas dos séculos 18 a 20 com a abertura no título e 280 notas do livro. Morphy, Anderssen e Staunton estão entre os jogadores.|85 partidas de los siglos XVIII al XX con la apertura en el título y 280 notas del libro. Morphy, Anderssen y Staunton están entre los jugadores.|85 games from the 18th to the 20th century with the opening in the title and 280 notes from the book. Players include Morphy, Anderssen and Staunton.|85 партий XVIII–XX веков с названием дебюта в заголовке и 280 примечаниями из книги. Среди игроков Морфи, Андерсен и Стаунтон.',1]]
const libraryBox=()=>'<section id="library"><h4>'+t('Biblioteca|Biblioteca|Library|Библиотека')+'</h4>'+LIBRARY.map(([id,name,what,modern])=>'<div class="openRow"><div class="sp"><b>'+name+'</b><small class="mut">'+t(what)+' '+t(modern?'Em domínio público. Notas no inglês original.|En dominio público. Notas en el inglés original.|Public domain.|Общественное достояние. Примечания на английском.':'Em domínio público. Comentários no inglês original e na notação antiga (P - Q 4 é d4); os lances do tabuleiro estão na moderna.|En dominio público. Comentarios en el inglés original y en notación antigua (P - Q 4 es d4); las jugadas del tablero están en la moderna.|Public domain. Comments use the old notation (P - Q 4 is d4); the moves on the board use the modern one.|Общественное достояние. Комментарии на английском и в старой нотации (P - Q 4 это d4); ходы на доске в современной.')+'</small></div><button data-library="'+id+'">'+t('Ler|Leer|Read|Читать')+'</button></div>').join('')+'<p id="libSay" role="status"></p></section>'
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-library]');if(!b||b.disabled)return
let me=bk,[id,name]=LIBRARY.find(x=>x[0]===b.dataset.library),old=(await shelfGet('livros').catch(()=>[])).find(x=>x.nome===name);if(old)return openBook(old.id)
b.disabled=true;$('#libSay').textContent=t('Baixando…|Descargando…|Downloading…|Загрузка…')
try{let x=await pack(id);if(bk===me&&bkOpen())await importStudy([new File([x.itens.pgn],name+'.pgn')])}
catch{if($('#libSay'))$('#libSay').textContent=t('Não deu para baixar. Confira a internet e tente de novo.|No se pudo descargar. Revisa la conexión e inténtalo de nuevo.|Could not download. Check your connection and try again.|Не удалось загрузить. Проверьте интернет и повторите.')}
b.disabled=false})
// ---------- Importar PGN
async function importStudy(files){
let last=null,made=0
for(let f of files){
if(f.size>BOOK_LIMITS.bytes){toast(t('Arquivo grande demais. O limite é 30 MB.|Archivo demasiado grande. El límite es 30 MB.|File too large. The limit is 30 MB.'));continue}
let caps=capitulos(latinMoves(await f.text())).slice(0,BOOK_LIMITS.caps)
if(!caps.some(c=>c.cab.FEN||/(^|[\s.])([KQRBN][a-h1-8]{0,2}x?[a-h][1-8]|[a-h](x[a-h])?[1-8]|O-O)/.test(c.txt))){toast(t('Este arquivo não tem partidas em PGN.|Este archivo no tiene partidas en PGN.|This file has no PGN games.'));continue}
// Quem exporta todos os estudos recebe um arquivo só: cada estudo vira um livro. Capítulo feito de partida não traz o nome do estudo: esses ficam juntos.
let groups=new Map();for(let c of caps){let k=c.cab.StudyName||'';groups.has(k)?groups.get(k).push(c):groups.set(k,[c])}
let sets=[...groups.keys()].filter(Boolean).length>1&&groups.size<=200?[...groups.values()]:[caps]
for(let caps of sets.reverse()){
let cab=caps[0].cab,ev=cab.Event||'',cut=ev.indexOf(': '),pre=cut>0?ev.slice(0,cut):'',id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)
let nome=cab.StudyName||(pre&&caps.every(c=>(c.cab.Event||'').startsWith(pre+': '))?pre:f.name.replace(/\.(pgn|txt)$/i,'').replace(/_/g,' '))
let b={id,tipo:'pgn',nome:(nome||'PGN').slice(0,120),data:Date.now(),bytes:Math.round(f.size/sets.length),caps:caps.map((c,i)=>{let n=nomeDe(c.cab,i+1);if(pre&&n.startsWith(pre+': '))n=n.slice(pre.length+2);return {nome:(n===''+(i+1)?t('Capítulo |Capítulo |Chapter ')+n:n).slice(0,160),...(/^black$/i.test(c.cab.Orientation||'')?{lado:'b'}:{})}})}
try{await shelfTx('readwrite',s=>{s('livros').put(b,id);caps.forEach((c,i)=>s('partes').put(c,id+'/'+i))});last=id;made++}catch{bookError();break}}}
if(!last||!bkOpen())return
made===1?openBook(last):shelf()}

// Estudo público do Lichess: vai só o código do estudo, sem conta nem permissão.
const studyId=x=>x.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?lichess\.org\/study\/(?:embed\/)?)?([A-Za-z0-9]{8})(?:[\/?#].*)?$/)?.[1]
async function studyByLink(){
let id=studyId($('#bkLink').value),msg=(x,k='')=>{let e=$('#bkLinkMsg');if(e){e.textContent=x;e.className=k}},go=$('[data-bk=baixarEstudo]'),me=bk
if(!id)return msg(t('Cole o link de um estudo, como lichess.org/study/ seguido de 8 letras ou números.|Pega el enlace de un estudio, como lichess.org/study/ seguido de 8 letras o números.|Paste a study link, such as lichess.org/study/ followed by 8 letters or numbers.|Вставьте ссылку на студию: lichess.org/study/ и 8 символов.'),'no')
go.disabled=true;msg(t('Baixando…|Descargando…|Downloading…|Загрузка…'));let off=new AbortController,clock=setTimeout(()=>off.abort(),30000)
try{
let r=await fetch('https://lichess.org/api/study/'+id+'.pgn?clocks=false',{signal:off.signal,credentials:'omit',referrerPolicy:'no-referrer'})
if(!r.ok)return msg(r.status===429?t('O Lichess pediu uma pausa. Tente de novo em um minuto.|Lichess pidió una pausa. Prueba de nuevo en un minuto.|Lichess asked for a pause. Try again in a minute.|Lichess просит подождать. Попробуйте через минуту.'):r.status<500?t('Não achei este estudo. Ele pode ser privado ou não permitir exportação.|No encontré este estudio. Puede ser privado o no permitir exportarlo.|Study not found. It may be private or not allow export.|Студия не найдена. Возможно, она закрыта или экспорт запрещён.'):t('O Lichess não respondeu. Tente mais tarde.|Lichess no respondió. Prueba más tarde.|Lichess did not respond. Try later.|Lichess не ответил. Попробуйте позже.'),'no')
let x=await r.text();if(bk!==me||!bkOpen())return
msg('');await importStudy([{name:'Lichess '+id,size:x.length,text:async()=>x}])
}catch{msg(t('Sem resposta. Confira a internet e tente de novo.|Sin respuesta. Revisa la conexión y prueba de nuevo.|No response. Check your connection and try again.|Нет ответа. Проверьте интернет и попробуйте ещё раз.'),'no')}
finally{clearTimeout(clock);if(go.isConnected)go.disabled=false}}

// ---------- Livro: capítulos e busca
async function openBook(id){
let b=await shelfGet('livros',id).catch(()=>null);if(!b)return shelf()
if(b.estado==='texto')return pausedBook(b)
if(isOld(b)){b=await freshBook(b);if(!bkOpen())return}
let ex=b.tipo==='pdf'?await exOf(id).catch(()=>[]):[],more=b.tipo==='pdf'&&!b.dg&&pdfJob?.livro?.id!==id&&canSeeBoards();if(!bkOpen())return
bk={view:'livro',id,b,shelfReturn:bk.view==='estante'?bk.shelfReturn:null,lista:b.caps.map((_,i)=>i),mostra:200}
bookSheet(esc(b.nome),'<div class="bkActs">'+(b.lido?resumeButton(b):'')+(ex.length?'<button class="'+(b.lido?'':'main')+'" data-bk="exercicios">'+ico('paw')+t('Posições e exercícios|Posiciones y ejercicios|Positions and exercises')+' ('+ex.length+')</button>':'')+(more?'<button data-bk="diagramas">'+ico('upload')+t('Procurar diagramas|Buscar diagramas|Look for diagrams')+'</button><input type="file" hidden id="bkPdf" accept=".pdf,application/pdf">':'')+(b.rel?'<button data-bk="relatorio">'+t('Relatório|Informe|Report')+'</button>':'')+'<button data-bk="exportar">'+t('Exportar PGN|Exportar PGN|Export PGN')+'</button><button data-bk="nome">'+t('Mudar nome|Cambiar nombre|Rename')+'</button><button data-bk="apagar">'+t('Apagar livro|Borrar libro|Delete book')+'</button></div><div id="bkEyes"></div>'+(more?'<p class="mut">'+t('Para procurar diagramas, escolha o mesmo PDF. Ele não fica guardado aqui.|Para buscar diagramas, elige el mismo PDF. No queda guardado aquí.|To look for diagrams, choose the same PDF. It is not stored here.')+'</p>':'')+'<input type="search" id="bkFind" aria-label="'+t('Buscar no livro|Buscar en el libro|Search the book')+'" placeholder="'+t('Buscar capítulo, jogador ou comentário|Buscar capítulo, jugador o comentario|Search chapter, player or comment')+'" autocomplete="off">'+(b.caps.some(c=>c.markV1)?'<details class="chapterMarks"><summary>'+t('Capítulos marcados|Capítulos marcados|Bookmarked chapters|Отмеченные главы')+'</summary>'+b.caps.map((c,i)=>c.markV1?'<button class="bkCap" data-bk="ler" data-id="'+esc(id)+'" data-cap="'+i+'">★ '+esc(capName(b,i))+'</button>':'').join('')+'</details>':'')+'<div id="bkCaps">'+(b.caps.length?capRows():'')+'</div>','estante');diagramProgress()}
const capRows=()=>bk.lista.length?bk.lista.slice(0,bk.mostra).map(i=>'<button class="bkCap" data-bk="ler" data-id="'+bk.id+'" data-cap="'+i+'"'+(bk.b.lido?.cap===i?' aria-current="true"':'')+'><small>'+(bk.b.caps[i].pag||i+1)+'</small><span>'+esc(capName(bk.b,i))+'</span>'+examMark(bk.b.caps[i])+(bk.b.caps[i].tipo==='partida'?'<em class="bkTag'+(bk.b.caps[i].sinal==='verde'?' ok':'')+'">'+(bk.b.caps[i].sinal==='verde'?t('partida|partida|game'):t('partida, em parte|partida, en parte|game, in part'))+'</em>':'')+'</button>').join('')+(bk.lista.length>bk.mostra?'<button data-bk="mais">'+t('Mostrar mais|Mostrar más|Show more')+'</button>':''):'<p class="mut">'+t('Nada encontrado.|Nada encontrado.|Nothing found.')+'</p>'
const plainText=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const bookSearchText=p=>plainText(p.v===2?p.txt.replace(/\s+/g,' '):(p.txt.match(/\{[^}]*\}/g)||[]).join(' ')+' '+Object.values(p.cab).join(' '))
async function searchBook(q){
let run=++bkSearch,me=bk,hit=new Set();q=plainText(q.trim())
if(q){
me.b.caps.forEach((c,i)=>{if(plainText(capName(me.b,i)).includes(q))hit.add(i)})
// O texto dos comentários e cabeçalhos é lido uma vez por visita ao livro.
me.texto??=bookParts(me.id).then(l=>l.map(([i,p])=>[i,bookSearchText(p)])).catch(()=>[])
for(let [i,s] of await me.texto)if(s.includes(q))hit.add(i)}
if(run!==bkSearch||bk!==me||!bkOpen('livro'))return
me.lista=q?[...hit].sort((a,b)=>a-b):me.b.caps.map((_,i)=>i);me.mostra=200;html('#bkCaps',capRows())}
async function bookParts(id){
let keys=await shelfTx('readonly',(s,out)=>out(s('partes').getAllKeys(partsOf(id)))),vals=await shelfTx('readonly',(s,out)=>out(s('partes').getAll(partsOf(id))))
return keys.map((k,i)=>[+k.slice(id.length+1),vals[i]]).sort((a,b)=>a[0]-b[0])}
async function exportBook(){
let b=bk.b,q=s=>s.replace(/\\/g,'\\\\').replace(/"/g,'\\"')
try{download(b.tipo==='pdf'?bookPGN(b,await bookParts(bk.id)):(await bookParts(bk.id)).map(([,p])=>Object.entries(p.cab).map(([k,v])=>'['+k+' "'+q(v)+'"]').join('\n')+'\n\n'+p.txt+'\n').join('\n'),b.nome.replace(/[\\/:*?"<>|]/g,'')+'.pgn')}catch{bookError()}}

// ---------- Ler com tabuleiro
const NAGS={1:'!',2:'?',3:'!!',4:'??',5:'!?',6:'?!',7:'□',10:'=',13:'∞',14:'⩲',15:'⩱',16:'±',17:'∓',18:'+−',19:'−+',22:'⨀',23:'⨀',32:'⟳',33:'⟳',36:'→',37:'→',40:'↑',41:'↑',44:'=∞',132:'⇆',133:'⇆',138:'⊕',139:'⊕',140:'∆',146:'N'}
const nagText=n=>(n.nag||[]).map(g=>NAGS[g]||'').join('')
const beforeFen=(P,k)=>P.nos[k].pai<0?P.nos[k].de||P.fen:P.nos[P.nos[k].pai].fen
// Continuações a partir do lance k, ou da posição inicial em que a leitura está.
const nextOf=(P,k,base)=>(P.f.get(k)||[]).filter(x=>k>=0||beforeFen(P,x)===base)
const moveNo=(fen,force=true)=>{let x=fen.split(' ');return x[1]==='w'?x[5]+'. ':force?x[5]+'… ':''}
function moveChip(P,k,force){
let n=P.nos[k],fen=beforeFen(P,k)
return '<button class="bkM" data-no="'+k+'">'+moveNo(fen,force)+formatMove(n.san,fen.split(' ')[1])+(n.nag?'<em>'+nagText(n)+'</em>':'')+'</button> '}
// Linha do autor em blocos; variantes recuadas, com as subvariantes entre parênteses.
function chapterText(P){
let f=P.f,note=s=>s?'<span class="bkC">'+esc(s)+'</span> ':'',para=s=>s?'<p class="bkP">'+esc(s)+'</p>':''
let one=(k,force)=>{let n=P.nos[k];return note(n.antes)+moveChip(P,k,force||!!n.antes)+note(n.com)}
let tail=(k,force)=>{let o='',l;while(l=f.get(k)){
o+=one(l[0],force);force=!!P.nos[l[0]].com
for(let v of l.slice(1)){o+='<span class="bkSub">('+(one(v,true)+tail(v,!!P.nos[v].com)).trim()+')</span> ';force=true}
k=l[0]}return o}
let o=para(P.intro),line='',k=-1,force=true,l,flush=()=>{if(line)o+='<div class="bkLine">'+line+'</div>';line=''}
while(l=f.get(k)){
let n=P.nos[l[0]];if(n.antes){flush();o+=para(n.antes);force=true}
line+=moveChip(P,l[0],force);force=false
if(n.com||l.length>1){flush();force=true;o+=para(n.com);for(let v of l.slice(1))o+='<div class="bkVar">'+one(v,true)+tail(v,!!P.nos[v].com)+'</div>'}
k=l[0]}
flush()
return o||'<p class="mut">'+t('Este capítulo não tem lances.|Este capítulo no tiene jugadas.|This chapter has no moves.')+'</p>'}
function chapterWarn(P){
let e=P.erros[0];if(!e)return ''
return '<p class="bkAlert">'+(e.variante?t('Este capítulo é de uma variante que o Chesstelier não joga: |Este capítulo es de una variante que Chesstelier no juega: |This chapter uses a variant Chesstelier does not play: ')+esc(e.variante)+'.':e.fen?t('A posição inicial deste capítulo está errada no arquivo.|La posición inicial de este capítulo está mal en el archivo.|The starting position of this chapter is wrong in the file.'):t('Lance impossível no arquivo: |Jugada imposible en el archivo: |Impossible move in the file: ')+esc(e.lance)+(P.erros.length>1?' (+'+(P.erros.length-1)+')':'')+t('. A leitura segue até o lance anterior.|. La lectura sigue hasta la jugada anterior.|. Reading goes up to the move before it.'))+'</p>'}
const boardTools=()=>'<div class="bkNav">'+[['home','first',t('Início|Inicio|Start')],['prev','left',t('Lance anterior|Jugada anterior|Previous move')],['next','right',t('Próximo lance|Siguiente jugada|Next move')],['end','last',t('Fim|Final|End')],['flip','flip',flipTitle()]].map(([k,i,n])=>'<button data-bk="'+k+'" title="'+n+'" aria-label="'+n+'">'+ico(i)+'</button>').join('')+'</div>'
async function loadPart(id,cap){if(typeof cap==='string')return loadEx(id,cap)
let p=await shelfGet('partes',id+'/'+cap).catch(()=>null);if(!p)return null
if(p.v===2){if(p.diags?.length){let l=await exOf(id),lang0=(await shelfGet('livros',id).catch(()=>null))?.opt?.lang,sets=PROSE_LETTERS[lang0]?[PROSE_LETTERS[lang0]]:Object.values(PROSE_LETTERS);p=sets.map(x=>linkProse(p,l,x)).reduce((a,b)=>b.nos.length>a.nos.length?b:a)}
let m=new Set(p.main),f=filhos(p.nos);for(let l of f.values())l.sort((a,b)=>m.has(b)-m.has(a)||a-b);return {...p,erros:[],f}}
let P=lerCapitulo(p);P.f=filhos(P.nos);P.main=linhaMestra(P.nos);return P}
async function openChapter(id,cap,no=-1){
let b=await shelfGet('livros',id).catch(()=>null);if(isOld(b)){b=await freshBook(b);if(!bkOpen())return;cap=b.lido?.cap??0;no=b.lido?.no??-1}
let P=b?.caps[cap]&&await loadPart(id,cap);if(!P)return shelf()
if(P.v===2&&P.diags?.some(d=>!d.tab)){
let index=new Map((await exOf(id)).map(x=>[x.id,x]))
P={...P,diags:P.diags.map(d=>{let x=index.get(d.id);return x?.serie?{...d,seriesPage:x.pag,rot:x.rotulo}:d})}}
bk={view:'ler',id,b,cap,shelfReturn:['estante','ler'].includes(bk.view)?bk.shelfReturn:null,P,no:P.nos[no]?no:-1,fora:[],vira:b.caps[cap].lado==='b'};bk.base=bk.no>=0?null:firstBase(P)
showReading()}
function showReading(ret){
if(ret)bk=ret.state
let {id,b,cap,P}=bk
let nav=(d,l)=>b.caps[cap+d]?'<button data-bk="ler" data-id="'+id+'" data-cap="'+(cap+d)+'">'+l+'</button>':''
bookSheet(esc(capName(b,cap)),'<div class="bkRead"><div class="bkSide"><div class="bkCg"></div>'+boardTools()+'<div id="bkSay" aria-live="polite"></div></div><div class="bkText"><div class="bkTop"><button id="chapterMark" class="bkSmall"></button>'+(P.v===2?(b.tipo==='pdf'?'<button class="bkSmall" data-bk="rawPDF">'+t('Baixar texto original|Descargar texto original|Download original text|Скачать исходный текст')+'</button>':'')+(P.nos.length?notationButton():''):'')+'</div>'+chapterWarn(P)+(P.v===2?pageText(P):chapterText(P))+'<div class="bkActs">'+(P.main.length?'<button class="main" data-bk="treinar">'+ico('paw')+t('Treinar este capítulo|Entrenar este capítulo|Practice this chapter')+'</button>':'')+(P.main.length>=2*EXAM.min?'<button data-bk="prova">'+t('Prova do capítulo|Prueba del capítulo|Chapter test|Проверка по главе')+(b.caps[cap].provaV1?' ('+b.caps[cap].provaV1.ok+'/'+b.caps[cap].provaV1.n+')':'')+'</button>':'')+(P.main.length>9?'<button data-bk="mestre">'+t('Adivinhe os lances|Adivina las jugadas|Guess the moves')+'</button>':'')+(P.v===2?aiButton('iaResumo',t('Resumo com IA|Resumen con IA|Summary with AI'))+(b.tipo==='pdf'?aiButton('iaFoto',photoLabel()):''):'')+nav(-1,ico('left')+t('Anterior|Anterior|Previous'))+nav(1,nextWord()+ico('right'))+'</div></div></div>',bk.shelfReturn?'estante':'livro')
let mark=$('#chapterMark')
function markLabel(){
let on=b.caps[cap].markV1===true
mark.textContent=on?'★ '+t('Desmarcar capítulo|Desmarcar capítulo|Remove bookmark|Снять закладку'):'☆ '+t('Marcar capítulo|Marcar capítulo|Bookmark chapter|Отметить главу')
mark.setAttribute('aria-pressed',String(on))}
markLabel()
mark.onclick=async()=>{
mark.disabled=true
let next=!b.caps[cap].markV1
try{
await updateReadingBook(id,current=>{
if(!current.caps[cap]||current.caps[cap].nome!==b.caps[cap].nome)return false
current.caps[cap].markV1=next})
b.caps[cap].markV1=next;markLabel()
}catch{bookError()}finally{mark.disabled=false}}
seatBook(false,!!ret);fillCrops(id)
if(ret){
let restore=()=>{if(bk!==ret.state)return
let i=0;for(let el=$('.bkText');el;el=el.parentElement)el.scrollTop=ret.offsets[i++]||0
window.scrollTo({top:ret.y,behavior:'instant'})}
restore();requestAnimationFrame(restore)
}}
const firstBase=P=>P.nos.length?beforeFen(P,0):P.fen
const bkFen=()=>bk.fora.length?bk.fora.at(-1).fen:bk.no<0?bk.base||bk.P.fen:bk.P.nos[bk.no].fen
const squaresOfMove=u=>u?[u.slice(0,2),u.slice(2,4)]:undefined
const drawn=x=>[...(x?.setas||[]).map(([orig,dest,brush])=>({orig,dest,brush})),...(x?.casas||[]).map(([orig,brush])=>({orig,brush}))]
function bookBoard(fen,{last,shapes=[],play}){
let c=new Chess(fen),dests=new Map(),turn=side(c.turn());if(play)for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
let set={fen,orientation:bk.vira?'black':'white',turnColor:turn,check:c.inCheck(),lastMove:last,movable:{free:false,rookCastle:false,color:play?turn:undefined,dests,events:{after:play}},drawable:{enabled:true,visible:true,shapes:[]},premovable:{enabled:false},disableContextMenu:true,animation:{enabled:!calm(),duration:210}}
if(bk.view==='treino'&&bk.P?.ex&&!bk.feito&&bk.k===bk.P.main[0])set.animation.enabled=false
if(bkCg)bkCg.set(set);else bkCg=Chessground($('.bkCg'),set)
bkCg.setAutoShapes(shapes)}
function seatBook(sound,resuming){
if(!bkOpen('ler'))return
let n=bk.fora.at(-1)||bk.P.nos[bk.no],out=bk.fora.length
bookBoard(bkFen(),{last:squaresOfMove(n?.uci),shapes:drawn(out?null:n||bk.P),play:bookPlay})
document.querySelector('.bkM.on')?.classList.remove('on')
let chip=bk.no>=0&&document.querySelector('.bkM[data-no="'+bk.no+'"]')
if(chip){chip.classList.add('on');let box=$('.bkText')
if(!resuming&&getComputedStyle(box).overflowY==='auto'){let r=chip.getBoundingClientRect(),q=box.getBoundingClientRect();if(r.top<q.top+40||r.bottom>q.bottom-60)box.scrollTo({top:box.scrollTop+r.top-q.top-q.height/3,behavior:calm()?'auto':'smooth'})}}
let c=new Chess(bkFen()),end=c.isCheckmate()?t('Xeque-mate.|Jaque mate.|Checkmate.'):c.isDraw()?t('Empate.|Tablas.|Draw.'):''
html('#bkSay',(out?'<p><b>'+t('Fora do livro: |Fuera del libro: |Outside the book: ')+'</b>'+bk.fora.map((x,i)=>moveNo(x.antes,!i)+formatMove(x.san,x.antes.split(' ')[1])).join(' ')+'</p>':'')+(end?'<p>'+end+'</p>':'')+'<div class="bkActs">'+(out?'<button class="main" data-bk="livroLinha">'+t('Voltar ao livro|Volver al libro|Back to the book')+'</button>':'')+'<button data-bk="motor">'+ico('graph')+t('Ver com o motor|Ver con el motor|Check with the engine')+'</button>'+(c.isGameOver()?'':'<button data-bk="jogar">'+ico('play')+t('Jogar daqui|Jugar desde aquí|Play from here')+'</button>')+(!out&&bk.no>=0?aiButton('iaLance')+'<button data-bk="iaConversa">'+t('Perguntar|Preguntar|Ask')+'</button>':'')+'</div>')
if(sound&&n)bookSound(n.san)
let me=bk;clearTimeout(bk.grava);bk.grava=setTimeout(()=>savePlace(me),500)}
function bookSound(san){let k=san.includes('#')?'end':san.includes('+')?'check':san[0]==='O'?'castle':san.includes('=')?'promotion':san.includes('x')?'capture':'move';if(prefs.volume&&prefs[k])playSound(k,true)}
// A gravação atrasada da leitura preserva alterações feitas em outras abas.
async function updateReadingBook(id,change){
let wrote=false
await shelfTx('readwrite',s=>{
let books=s('livros'),request=books.get(id)
request.onsuccess=()=>{
let current=request.result
if(!current||change(current)===false)return
books.put(current,id);wrote=true}})
if(!wrote)throw Error('book')}
async function savePlace(x){try{await updateReadingBook(x.id,b=>{
if(!b.caps[x.cap])return false
b.lido={cap:x.cap,no:x.no,em:Date.now()}})}catch{}}
function bookGo(n){if(n<-1||n>=bk.P.nos.length)return;let sound=n>bk.no&&!bk.fora.length;if(n<0)bk.base=bk.no>=0?beforeFen(bk.P,rootOf(bk.no)):bk.base||firstBase(bk.P);bk.fora=[];bk.no=n;seatBook(sound)}
const rootOf=k=>{while(bk.P.nos[k].pai>=0)k=bk.P.nos[k].pai;return k}
function bookStep(d){
if(d<0){if(bk.fora.length){bk.fora.pop();return seatBook()}if(bk.no>=0)bookGo(bk.P.nos[bk.no].pai);return}
let l=bk.fora.length?[]:nextOf(bk.P,bk.no,bk.base);if(l.length)bookGo(l[0])}
function bookEnd(){let k=bk.no,l;while((l=nextOf(bk.P,k,bk.base)).length)k=l[0];bookGo(k)}
// Muda entre as alternativas do mesmo lance.
function bookSibling(d){if(bk.fora.length||bk.no<0)return;let l=nextOf(bk.P,bk.P.nos[bk.no].pai,beforeFen(bk.P,bk.no)),to=l[l.indexOf(bk.no)+d];if(to!=null)bookGo(to)}
// Promoção: as quatro peças aparecem no lugar do texto.
function promoting(fen,a,b,run){
let c=new Chess(fen);if(c.get(a)?.type!=='p'||!/[18]/.test(b))return run(a+b)
bk.promo=run;bk.promoU=a+b
html('#bkSay','<p>'+t('Promover a|Promover a|Promote to')+'</p><div class="bkActs">'+[['q','queen','Dama|Dama|Queen'],['r','rook','Torre|Torre|Rook'],['b','bishop','Bispo|Alfil|Bishop'],['n','knight','Cavalo|Caballo|Knight']].map(([p,k,n])=>'<button data-bk="promo" data-p="'+p+'"><span class="cg-wrap mini"><piece class="'+side(c.turn())+' '+k+'"></piece></span>'+t(n)+'</button>').join('')+'</div>')}
const bookPlay=(a,b)=>promoting(bkFen(),a,b,u=>{
let fen=bkFen(),c=new Chess(fen),m=c.move(u),k=bk.fora.length?undefined:nextOf(bk.P,bk.no,bk.base).find(i=>bk.P.nos[i].uci===u)
if(k!==undefined)return bookGo(k)
bk.fora.push({uci:u,san:m.san,fen:c.fen(),antes:fen});seatBook(true)})
// Do livro para o tabuleiro livre, que já tem motor e partida. Ao voltar para Livros, a leitura reabre no mesmo lance.
function bookEngine(play){
let line=bk.fora.map(x=>x.uci),me=bk;for(let k=bk.no;k>=0;k=bk.P.nos[k].pai)line.unshift(bk.P.nos[k].uci)
clearTimeout(me.grava);savePlace(me);me.volta=true;closePage();openFree({fen:me.no>=0?beforeFen(me.P,rootOf(me.no)):me.base||me.P.fen,line,side:me.vira?'b':'w'});if(play)chooseMatch()}

// ---------- Exercícios: ache o próximo lance, com revisão em dias
const cardKey=(cap,fen)=>cap+'|'+place(fen)
const capOf=key=>{let c=key.split('|')[0];return /^\d+$/.test(c)?+c:c}
const dueCards=list=>{let today=dayKey();return list.flatMap(x=>Object.entries(x.c).filter(([,c])=>c.due<=today).map(([key,c])=>({id:x.id,key,due:c.due,cap:capOf(key)})))}
async function markCard(id,key,ok){
try{let x=await shelfGet('cartoes',id)||{id,c:{}},today=dayKey(),c=x.c[key]??={box:0,first:today,seen:0,ok:0}
c.seen++;if(ok)c.ok++;c.box=ok?Math.min(YARD.steps.length,c.box+1):0;c.last=today;c.due=addDays(today,ok?YARD.steps[c.box-1]:1);await shelfPut('cartoes',id,x)}catch{bookError()}}
// Um capítulo pode ter várias partidas: treina a que está sendo lida, do primeiro lance até o fim dela.
function gameAt(P,no){
if(P.v!==2||!(no>=0)||!P.nos[no]||P.main.includes(no))return P
let fundo=P.nos.map(()=>0);for(let k=P.nos.length-1;k>=0;k--){fundo[k]++;let p=P.nos[k].pai;if(p>=0)fundo[p]=Math.max(fundo[p],fundo[k])}
let main=[];for(let k=no;k>=0;k=P.nos[k].pai)main.unshift(k)
for(let k=no;;){let f=-1;P.nos.forEach((n,j)=>{if(n.pai===k&&(f<0||fundo[j]>fundo[f]))f=j});if(f<0)break;main.push(f);k=f}
return {...P,main}}
// Prova do capítulo: até 10 posições espalhadas pela linha principal, uma tentativa, sem dica nem texto do autor.
const EXAM={max:10,min:4}
function examPick(l,max=EXAM.max){return l.length<=max?l:Array.from({length:max},(_,i)=>l[Math.floor((i+.5)*l.length/max)])}
const examMark=c=>c.provaV1?'<em class="bkTag'+(c.provaV1.ok*10>=c.provaV1.n*8?' ok':'')+'">'+t('prova |prueba |test |проверка ')+c.provaV1.ok+'/'+c.provaV1.n+'</em>':''
async function examSave(me){
let v={ok:me.certos,n:me.feitos,day:dayKey()};await updateReadingBook(me.id,b=>{let c=b.caps[me.cap];if(!c)return false;let o=c.provaV1;if(!o||v.ok/v.n>=o.ok/o.n)c.provaV1=v})}
// Começa no lance que está sendo lido, do lado que está embaixo.
function drillBook({id,cap,P,no,nome},lado,tipo='capitulo'){
P=gameAt(P,no)
let main=P.main,of=c=>main.filter(k=>beforeFen(P,k).split(' ')[1]===c);if(!of(lado).length)lado=lado==='w'?'b':'w'
let all=of(lado),at=main.indexOf(no),fila=all.filter(k=>main.indexOf(k)>at);if(!fila.length)fila=all
if(tipo==='prova')fila=examPick(all)
startBookDrill({tipo,id,cap,no,lado,nome,P0:P,fila:fila.map(k=>({id,cap,k}))})}
async function reviewBooks(){
let comTreino=new Set(dueCards(await shelfGet('cartoes').catch(()=>[])).map(x=>x.id));for(let b of await shelfGet('livros').catch(()=>[]))if(comTreino.has(b.id)&&isOld(b)){await freshBook(b);if(!bkOpen())return}
let due=dueCards(await shelfGet('cartoes').catch(()=>[])).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,BOOK_LIMITS.round)
due.length?startBookDrill({tipo:'revisao',fila:due,nome:t('Revisão de hoje|Repaso de hoy|Today’s review')}):shelf()}
function startBookDrill(x){
bk={view:'treino',...x,at:0,certos:0,feitos:0,pontos:0,parts:new Map(),vira:x.lado==='b'};if(x.P0)bk.parts.set(x.id+'/'+x.cap,x.P0)
bookSheet(esc(x.nome),'<div class="bkRead"><div class="bkSide"><div class="bkCg"></div></div><div class="bkText"><div id="bkSay" aria-live="polite"></div></div></div>',/capitulo|mestre|prova/.test(x.tipo)?'lerVolta':x.tipo==='revisao'?'estante':'exercicios');nextBookDrill()}
async function nextBookDrill(){
let me=bk,it=me.fila[me.at];me.feito=false;if(!it)return endBookDrill()
let pk=it.id+'/'+it.cap;if(!me.parts.has(pk)){me.parts.set(pk,await loadPart(it.id,it.cap));if(bk!==me||!bkOpen('treino'))return}
let P=me.parts.get(pk)
if(me.tipo==='exercicios'&&me.f&&(!P?.ex||!selectionReady(P.ex,me.f))){me.at++;return nextBookDrill()}
if(P?.card){Object.assign(me,{P,k:-1,fen:P.fen,vez:P.fen.split(' ')[1]});return drawCard()}
if(P?.ex)it.k=P.main[0];else if(P&&it.k==null){let e=k=>cardKey(it.cap,beforeFen(P,k))===it.key;it.k=P.main.find(e)??[...P.nos.keys()].find(e)}
// O livro foi trocado: o cartão sai da fila sem contar.
if(!P||it.k==null){if(typeof it.cap==='string'){me.at++;return nextBookDrill()}try{let x=await shelfGet('cartoes',it.id);if(x){delete x.c[it.key];await shelfPut('cartoes',it.id,x)}}catch{}if(bk!==me)return;me.at++;return nextBookDrill()}
let fen=beforeFen(P,it.k),prev=P.nos[P.nos[it.k].pai];Object.assign(me,{P,k:it.k,fen,vez:fen.split(' ')[1],erros:0,dica:false,visto:false,aviso:'',inicio:Date.now()});me.vira=me.vez==='b';me.trava=me.trocou=false
if(prev&&!calm()){bookBoard(beforeFen(P,P.nos[it.k].pai),{});await new Promise(r=>setTimeout(r,320));if(bk!==me||me.k!==it.k||!bkOpen('treino'))return}
drawBookDrill();if(prev)bookSound(prev.san)}
function drawBookDrill(){
let me=bk,n=me.P.nos[me.k],prev=me.P.nos[n.pai],done=me.feito,chapterDrill=/capitulo|mestre|prova/.test(me.tipo),ex=me.P.ex,guess=me.tipo==='mestre'
bookBoard(done?n.fen:me.fen,{last:squaresOfMove(done?n.uci:prev?.uci),play:done?undefined:(a,b)=>promoting(me.fen,a,b,answerBook),shapes:done?drawn(n):me.dica?[{orig:n.uci.slice(0,2),brush:'green'}]:[]})
let alt=me.P.nos.filter((x,i)=>x.pai===n.pai&&i!==me.k),before=prev?prev.com:me.P.intro,para=s=>s?'<p class="bkP">'+esc(s)+'</p>':''
html('#bkSay','<p class="mut">'+(me.at+1)+' / '+me.fila.length+(ex?' · '+esc(exName(ex)):'')+(guess?' · '+plural(me.pontos,'ponto/pontos|punto/puntos|point/points'):'')+'</p>'+(done
?'<h3>'+(me.visto||(guess||me.tipo==='prova')&&me.erros||me.trocou?t('O lance era |La jugada era |The move was '):t('Isso: |Eso es: |Yes: '))+moveNo(me.fen)+formatMove(n.san,me.vez)+nagText(n)+'</h3>'+(me.aviso?'<p>'+me.aviso+'</p>':'')+(ex?solutionBox(me.P):para(n.com))+(alt.length?'<p class="mut">'+t('O livro também comenta: |El libro también comenta: |The book also covers: ')+alt.map(x=>formatMove(x.san,me.vez)).join(', ')+'</p>':'')+'<div class="bkActs"><button class="main" data-bk="prox">'+nextWord()+ico('right')+'</button>'+(ex?'<button data-bk="errado">'+t('Isto parece errado?|¿Esto parece incorrecto?|Does this look wrong?')+'</button>'+aiButton('iaEx'):'')+'</div><div id="bkAi" aria-live="polite"></div>'
:'<h3>'+(me.vez==='w'?t('Brancas jogam|Juegan blancas|White to move'):t('Pretas jogam|Juegan negras|Black to move'))+'</h3>'+(ex?'<p>'+(ex.mate?t('O livro anuncia mate em |El libro anuncia mate en |The book announces mate in ')+ +ex.mate+'.':ex.serie?t('Encontre o lance do exercício.|Encuentra la jugada del ejercicio.|Find the exercise move.|Найдите ход из упражнения.'):t('Ache o melhor lance.|Encuentra la mejor jugada.|Find the best move.'))+'</p>':guess?para(before)+'<p>'+t('Uma tentativa por lance. Igual ao do mestre vale 2 pontos; outro que o motor avalia igual, com até 0,2 peão de diferença, vale 1.|Un intento por jugada. Igual a la del maestro vale 2 puntos; otra que el motor evalúa igual, con hasta 0,2 peones de diferencia, vale 1.|One try per move. The same move as the master is worth 2 points; another one the engine rates the same, within 0.2 pawns, is worth 1.')+'</p>':me.tipo==='prova'?'<p>'+t('Prova: uma tentativa, sem dica. Outro lance que o motor avalia igual também vale.|Prueba: un intento, sin pista. Otra jugada que el motor valora igual también sirve.|Test: one try, no hints. Another move the engine rates the same also counts.|Проверка: одна попытка, без подсказок. Другой ход с той же оценкой движка тоже засчитывается.')+'</p>':para(before)||'<p>'+t('Ache o próximo lance do livro.|Encuentra la siguiente jugada del libro.|Find the next move in the book.')+'</p>')+(me.aviso?'<p class="bkAlert">'+me.aviso+'</p>':'')+'<div class="bkActs">'+(me.tipo==='prova'?'':'<button data-bk="dica">'+ico('bulb')+t('Dica|Pista|Hint')+'</button>')+'<button data-bk="mostra">'+t('Ver o lance|Ver la jugada|Show the move')+'</button>'+(chapterDrill?'<button data-bk="troca">'+ico('flip')+t('Treinar o outro lado|Entrenar el otro lado|Practice the other side')+'</button>':'')+'</div>'))
if(ex&&!me.P.motor&&me.fila[me.at]?.id){
let box=$('#bkSay')
box.insertAdjacentHTML('beforeend','<details class="bkSource"><summary>'+t('Comparar com o diagrama original|Comparar con el diagrama original|Compare with original diagram|Сравнить с исходной диаграммой')+'</summary>'+(ex.fonte?miniBoard(ex.placement):'<img data-crop="'+esc(ex.id)+'" alt="'+esc(exName(ex))+'">')+'</details>')
if(!ex.fonte)fillCrops(me.fila[me.at].id)}
if(done)$('[data-bk=prox]').focus({preventScroll:true})}
function answerBook(u){
let me=bk,n=me.P.nos[me.k];if(me.feito||me.trava)return
if(u===n.uci){if(me.tipo==='mestre')me.pontos+=2;me.aviso='';return doneBook(false)}
let m=formatMove(new Chess(me.fen).move(u).san,me.vez)
if(me.P.ex||/mestre|prova/.test(me.tipo))return tryOther(u,m)
if(me.P.nos.some(x=>x.pai===n.pai&&x.uci===u))me.aviso=m+t(' aparece no livro como variante. Procure o lance principal.| aparece en el libro como variante. Busca la jugada principal.| is in the book as a side line. Look for the main move.')
else{me.erros++;me.aviso=t('O autor não jogou |El autor no jugó |The author did not play ')+m+t('. Tente outro.|. Prueba otra.|. Try another.')}
drawBookDrill()}
// Outro lance: o motor compara com o do livro antes de dizer que está errado.
async function tryOther(u,m){
let me=bk,k=me.k,n=me.P.nos[k],guess=me.tipo==='mestre',once=guess||me.tipo==='prova',same=null;me.trava=true
html('#bkSay','<p>'+t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…')+'</p>')
try{same=await sameValue(me.fen,u,n.uci)}catch{}
if(bk!==me||me.k!==k||!bkOpen('treino'))return
me.trava=false
if(same){me.trocou=true;if(guess)me.pontos++;me.aviso=m+t(' também serve, segundo o motor.| también sirve, según el motor.| also works, says the engine.');return doneBook(false)}
me.erros++
if(once){me.aviso=t('Você jogou |Jugaste |You played ')+m+'.';return doneBook(false)}
me.aviso=m+(same===null?t(' não é o lance do livro, e o motor não respondeu.| no es la jugada del libro, y el motor no respondió.| is not the book move, and the engine did not answer.'):t(' não resolve tão bem. Tente outro.| no resuelve igual de bien. Prueba otra.| does not work as well. Try another.'));drawBookDrill()}
function doneBook(visto){
let me=bk,it=me.fila[me.at],ok=!visto&&!me.erros&&!me.dica;if(me.feito||me.trava)return
if(me.P.ex&&!visto&&!me.trocou){if(me.dica)me.erros++;if(nextStep())return}
me.feito=true;me.visto=visto;me.feitos++;if(ok)me.certos++
let chave=cardKey(it.cap,me.P.ex?me.P.fen:me.fen),tempo=Date.now()-me.inicio;logTry(me.tipo==='ciclo'?'ciclo':'livro',it.id+'|'+chave,ok,tempo,'outro',me.P.ex?me.P.fen:me.fen);bookSound(me.P.nos[me.k].san);me.salva=(me.salva||Promise.resolve()).then(()=>me.tipo==='mestre'?0:markCard(it.id,chave,ok)).then(()=>me.tipo==='ciclo'?cycleDone(it.id,it.cap,ok,tempo,me.total):0);drawBookDrill()}
async function endBookDrill(){
let me=bk;await me.salva;if(bk!==me||!bkOpen('treino'))return
if(!me.feitos)return shelf()
if(me.tipo==='prova'){await examSave(me).catch(bookError);if(bk!==me||!bkOpen('treino'))return}
let chapter=/capitulo|mestre|prova/.test(me.tipo),guess=me.tipo==='mestre',back=chapter||me.tipo==='revisao'?'estante':'exercicios'
bookSheet(esc(me.nome),'<div class="bkEmpty">'+dog(me.certos===me.feitos?13:1,true)+'<h3>'+(guess?me.pontos+' / '+me.feitos*2+t(' pontos| puntos| points'):me.certos+' / '+me.feitos+t(' de primeira| a la primera| first try'))+'</h3><p>'+(guess?me.certos+t(' lances iguais aos do mestre.| jugadas iguales a las del maestro.| moves matched the master.'):t('O que falhou volta amanhã. O resto volta em dias cada vez mais espaçados.|Lo que falló vuelve mañana. El resto vuelve en días cada vez más espaciados.|What you missed returns tomorrow. The rest returns at growing intervals.'))+'</p><div class="bkActs">'+(chapter?'<button class="main" data-bk="lerVolta">'+t('Voltar ao texto|Volver al texto|Back to the text')+'</button>':'')+'<button class="'+(chapter?'':'main')+'" data-bk="'+back+'">'+(back==='estante'?booksTitle():t('Posições do livro|Posiciones del libro|Positions from the book'))+'</button></div></div>',back)}

// ---------- Cliques, teclas, arquivos
const BOOK_ACTS={
estante:()=>shelf(bk.shelfReturn),livro:d=>openBook(d.id||bk.id),pgn:()=>pressIt($('#bkFile')),estudo:()=>{let r=$('#bkLinkRow');r.hidden=!r.hidden;$('[data-bk=estudo]').setAttribute('aria-expanded',!r.hidden);if(!r.hidden)$('#bkLink').focus()},baixarEstudo:studyByLink,como:booksHow,ler:d=>openChapter(d.id,+d.cap,d.no===undefined?-1:+d.no),
lerVolta:()=>openChapter(bk.id,bk.cap,bk.no),revisar:reviewBooks,mais(){bk.mostra+=400;html('#bkCaps',capRows())},exportar:exportBook,
nome(){let s=prompt(t('Nome do livro|Nombre del libro|Book name'),bk.b.nome)?.trim();if(s){bk.b.nome=s.slice(0,120);shelfPut('livros',bk.id,bk.b).then(()=>openBook(bk.id),bookError)}},
apagar(){if(confirm(t('Apagar este livro e os treinos dele? Não dá para desfazer.|¿Borrar este libro y sus entrenamientos? Es irreversible.|Delete this book and its practice? This cannot be undone.'))){if(pdfJob?.livro?.id===bk.id)endPdf();dropBook(bk.id).then(shelf,bookError)}},
home:()=>bookGo(-1),prev:()=>bookStep(-1),next:()=>bookStep(1),end:bookEnd,flip(){bk.vira=!bk.vira;bk.view==='ler'?seatBook():bk.P.card?drawCard():drawBookDrill()},livroLinha(){bk.fora=[];seatBook()},
motor:()=>bookEngine(false),jogar:()=>bookEngine(true),treinar:()=>drillBook({id:bk.id,cap:bk.cap,P:bk.P,no:bk.no,nome:capName(bk.b,bk.cap)},bk.vira?'b':'w'),mestre:()=>drillBook({id:bk.id,cap:bk.cap,P:bk.P,no:bk.no,nome:capName(bk.b,bk.cap)},bk.vira?'b':'w','mestre'),prova:()=>drillBook({id:bk.id,cap:bk.cap,P:bk.P,no:bk.no,nome:capName(bk.b,bk.cap)},bk.vira?'b':'w','prova'),
troca:()=>drillBook({id:bk.id,cap:bk.cap,P:bk.P0,no:bk.no,nome:bk.nome},bk.lado==='w'?'b':'w',bk.tipo),promo(d){let run=bk.promo;bk.promo=null;run?.(bk.promoU+d.p)},
dica(){if(!bk.feito&&!bk.trava&&bk.tipo!=='prova'){bk.dica=true;drawBookDrill()}},mostra:()=>doneBook(true),prox(){if(bk.feito&&!bk.P.card){bk.at++;nextBookDrill()}}}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.id==='bkBack')return arrive('inicio')
if(b.id==='bkGo'){keep('paw.livros.ok','1');return showBooks()}
if(spot!=='livros')return
if(b.dataset.bk)return BOOK_ACTS[b.dataset.bk]?.(b.dataset)
if(b.classList.contains('bkM')&&bk.view==='ler')bookGo(+b.dataset.no)})
$('#details').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='bkLink'){e.preventDefault();studyByLink()}})
$('#details').addEventListener('change',e=>{if(e.target.id==='bkFile'){let f=[...e.target.files];e.target.value='';importStudy(f)}})
$('#details').addEventListener('input',e=>{if(e.target.id==='bkFind'){clearTimeout(bkTyping);bkSearch++;let input=e.target;bkTyping=setTimeout(()=>{if(input.isConnected)searchBook(input.value)},180)}})
addEventListener('keydown',e=>{
if(!bkOpen()||guide||document.querySelector('dialog[open]:not(.asPage)')||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return
let k=e.key.length===1?e.key.toLowerCase():e.key,act
if(bk.view==='ler')act={ArrowLeft:()=>bookStep(-1),ArrowRight:()=>bookStep(1),ArrowUp:()=>bookSibling(-1),ArrowDown:()=>bookSibling(1),Home:()=>bookGo(-1),End:bookEnd,f:BOOK_ACTS.flip}[k]
if(bk.view==='confere'){let go=d=>{let x=bk.fila[bk.fila.indexOf(bk.x)+d];if(x)openCheck(bk.id,x.id,bk.f)};act={ArrowLeft:()=>go(-1),ArrowRight:()=>go(1),f:BOOK_ACTS.flipEx}[k]}
if(bk.view==='treino'&&bk.P&&bkCg)act={' ':()=>bk.P.card?BOOK_ACTS.virar():bk.feito?BOOK_ACTS.prox():BOOK_ACTS.dica(),ArrowRight:BOOK_ACTS.prox,f:BOOK_ACTS.flip}[k]
if(act){e.preventDefault();e.stopPropagation();if(!(e.repeat&&k===' '))act()}},true)
for(let ev of ['dragover','drop'])addEventListener(ev,e=>{
if(!bkOpen('estante')&&!bkOpen('livro')||![...e.dataTransfer?.types||[]].includes('Files'))return
e.preventDefault();if(ev!=='drop')return
let f=[...e.dataTransfer.files],pdf=f.find(x=>/\.pdf$/i.test(x.name));pdf?pickPdf(pdf):importStudy(f)})

// ---------- Backup: os livros só entram se a pessoa quiser
async function offerBooks(){
let l=await shelfGet('livros').catch(()=>[]),row=$('#backupBooksRow');if(!row||!l.length)return
row.hidden=false;row.querySelector('span').textContent=t('Incluir livros|Incluir libros|Include books')+' ('+l.length+', '+Math.max(.1,l.reduce((s,b)=>s+(b.bytes||0),0)/1048576).toLocaleString(locale(),{maximumFractionDigits:1})+' MB)'}
async function booksDump(){
let o={};await shelfTx('readonly',s=>{for(let n of shelfStores){let keys=s(n).getAllKeys(),vals=s(n).getAll();vals.onsuccess=()=>o[n]=keys.result.map((k,i)=>[k,vals.result[i]])}});return o}
// Capítulo de PDF: cada lance precisa ser legal a partir do anterior.
function validPart(p){
let pair=x=>Array.isArray(x)&&x.length===2&&x.every(Number.isInteger)
requireData(typeof p.txt==='string'&&Array.isArray(p.nos)&&['bad','tits','marcas'].every(k=>Array.isArray(p[k])&&p[k].every(pair))&&['main','pars'].every(k=>Array.isArray(p[k])&&p[k].every(Number.isInteger))&&p.main.every(k=>p.nos[k])&&validateFen(p.fen).ok)
p.nos.forEach((n,k)=>{requireData(Number.isInteger(n.pai)&&n.pai<k&&[n.i,n.f,n.ply].every(Number.isInteger)&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(n.uci)&&(n.com===undefined||typeof n.com==='string')&&(n.ecos===undefined||Array.isArray(n.ecos)&&n.ecos.every(pair))&&(n.pai>=0||!n.de||validateFen(n.de).ok))
let m=new Chess(n.pai<0?n.de||p.fen:p.nos[n.pai].fen).move(n.uci);requireData(m.san===n.san&&m.after===n.fen)})}
const boardText=s=>typeof s==='string'&&s.length<90&&/^([pnbrqk1-8]{1,8}\/){7}[pnbrqk1-8]{1,8}$/i.test(s)
function validEx(x,k){
requireData(x.noteV1===undefined||typeof x.noteV1==='string'&&x.noteV1.length<=4000)
requireData(x.favoriteV1===undefined||typeof x.favoriteV1==='boolean')
requireData(x.colV1===undefined||colOk(x.colV1))
let opt=(v,f)=>v===undefined||v===null||f(v),str=v=>typeof v==='string',num=Number.isFinite,squares=v=>Array.isArray(v)&&v.every(s=>/^[a-h][1-8]$/.test(s)),words=v=>Array.isArray(v)&&v.every(s=>/^\w{1,20}$/.test(s)),obj=v=>typeof v==='object'
requireData(/^d\d+\.\d+$/.test(x.id)&&k.endsWith('*'+x.id)&&['exercicio','posicao'].includes(x.tipo)&&[x.pag,x.i,x.cap].every(Number.isInteger)&&opt(x.placement,boardText)&&opt(x.lido,boardText)&&opt(x.fen,str)&&opt(x.vez,v=>/^[wb]$/.test(v))&&opt(x.texto,str)&&opt(x.sol,str)&&opt(x.antes,str)&&opt(x.duvidosas,squares)&&opt(x.motivos,words)&&[x.rotulo,x.mate,x.pagSol,x.no].every(v=>opt(v,num))&&opt(x.user,obj)&&opt(x.motor,m=>obj(m)&&Array.isArray(m.pv)&&m.pv.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&[m.cp,m.mate].every(v=>opt(v,num))))
if(x.fen&&!positionProblem(x.fen)){let nos=x.nos||[];requireData(Array.isArray(nos)&&(x.main===undefined||Array.isArray(x.main)&&x.main.every(i=>nos[i])));nos.forEach((n,i)=>{requireData(Number.isInteger(n.pai)&&n.pai<i);let m=new Chess(n.pai<0?x.fen:nos[n.pai].fen).move(n.uci);requireData(m.san===n.san&&m.after===n.fen)})}
else requireData(!x.nos?.length&&!x.user?.ok)}
const validGrid=g=>!!g&&typeof g==='object'&&typeof g.n==='string'&&[g.x,g.y,g.w,g.h].every(Number.isFinite)&&Array.isArray(g.c)&&g.c.length===64&&g.c.every(c=>/^[\d+]{1,40}$/.test(c))
function validBooks(x){
let obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),ids=new Set()
requireData(obj(x)&&shelfStores.every(n=>Array.isArray(x[n])))
for(let [k,b] of x.livros){
requireData(typeof k==='string'&&/^b[a-z0-9]{4,24}$/.test(k)&&!ids.has(k)&&obj(b)&&b.id===k&&['pgn','pdf'].includes(b.tipo)&&typeof b.nome==='string'&&Number.isFinite(b.data)&&Array.isArray(b.caps)&&b.caps.every(c=>obj(c)&&typeof c.nome==='string'&&(c.markV1===undefined||typeof c.markV1==='boolean')&&(c.provaV1===undefined||obj(c.provaV1)&&Number.isInteger(c.provaV1.ok)&&Number.isInteger(c.provaV1.n)&&c.provaV1.n>0&&c.provaV1.ok>=0&&c.provaV1.ok<=c.provaV1.n)));ids.add(k)
if(b.lido)requireData(Number.isInteger(b.lido.cap)&&Number.isInteger(b.lido.no))
if(b.tipo==='pdf')requireData(Array.isArray(b.paginas)&&b.paginas.length&&b.paginas.every(Number.isInteger)&&Number.isInteger(b.feitas)&&['texto','pronto'].includes(b.estado)&&obj(b.opt)&&Array.isArray(b.sumario)&&(b.estado==='texto'||obj(b.rel)&&obj(b.rel.partidas)))}
for(let [k,p] of x.partes){
requireData(typeof k==='string'&&ids.has(k.split(/[#\/*+]/)[0])&&/^\w+(?:[#\/]\d+|[*+]d\d+\.\d+)$/.test(k))
if(k.includes('+')){requireData(isCrop(p));continue}
requireData(obj(p));if(k.includes('*')){validEx(p,k);continue}
if(k.includes('#')){requireData([p.n,p.w,p.h].every(Number.isFinite)&&Array.isArray(p.linhas)&&Array.isArray(p.diags)&&p.diags.every(d=>obj(d)&&(d.placement===null||boardText(d.placement))&&[d.x,d.y,d.w,d.h].every(Number.isFinite))&&(p.grades===undefined||Array.isArray(p.grades)&&p.grades.every(g=>validGrid(g)&&(!g.outra||validGrid(g.outra))))&&p.linhas.every(l=>obj(l)&&typeof l.s==='string'&&[l.x,l.y,l.x2,l.h].every(Number.isFinite)));continue}
if(p.v===2){validPart(p);continue}
requireData(typeof p.txt==='string'&&obj(p.cab)&&Object.entries(p.cab).every(([a,v])=>/^\w+$/.test(a)&&typeof v==='string'))}
for(let [k,c] of x.cartoes)requireData(ids.has(k)&&obj(c)&&c.id===k&&obj(c.c)&&Object.values(c.c).every(v=>[v.box,v.seen,v.ok].every(Number.isInteger)&&/^\d{4}-\d\d-\d\d$/.test(v.due)))}
const booksRestore=x=>shelfTx('readwrite',s=>{for(let n of shelfStores){s(n).clear();for(let [k,v] of x[n])s(n).put(v,k)}})
