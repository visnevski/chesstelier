// ---------- Foto da página para a IA: só no modo “Minha chave”, uma página por vez, depois de a pessoa ver e confirmar.
// A IA propõe; a posição só entra se for possível, a solução só se for legal, e só vira exercício se o Stockfish concordar.
let photoPdf=null
const photoLabel=()=>t('Ler a página com IA|Leer la página con IA|Read the page with AI|Прочитать страницу с ИИ')
const photoDoc=id=>pdfJob?.livro?.id===id&&pdfJob.doc?pdfJob.doc:photoPdf?.id===id?photoPdf.doc:null
function dropPhotoDoc(){photoPdf?.doc.loadingTask.destroy();photoPdf=null}
async function openPhotoPdf(f,b){
let doc=await (await pdfReady()).getDocument({data:new Uint8Array(await f.arrayBuffer()),verbosity:0,isEvalSupported:false,wasmUrl:READER+'wasm/',standardFontDataUrl:READER+'fontes/'}).promise
if(b.print!==[doc.fingerprints?.[0]||'',doc.numPages,f.size].join(':')){doc.loadingTask.destroy();throw Error('outro')}
dropPhotoDoc();photoPdf={id:b.id,doc};return doc}
async function pagePhoto(doc,n){
let p=await doc.getPage(n),v=p.getViewport({scale:1});v=p.getViewport({scale:1500/Math.max(v.width,v.height)});let cv=document.createElement('canvas');cv.width=Math.round(v.width);cv.height=Math.round(v.height);let cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height)
await p.render({canvasContext:cx,viewport:v,canvas:null}).promise;p.cleanup();let url='';for(let k of [.82,.65,.45]){url=cv.toDataURL('image/jpeg',k);if(url.length<1800000)break}
let o={url,kb:Math.round(url.length*.75/1024),tokens:Math.ceil(cv.width/768)*Math.ceil(cv.height/768)*258+900};cv.width=cv.height=0;return o}
// Confere o que veio: devolve só o que é possível, e o primeiro problema para a segunda tentativa.
function checkPhoto(r){
let ruim='',diagramas=[]
for(let d of r.diagramas){
let vez=d.vez||'w',fen=boardText(d.posicao)?tidyFen(d.posicao+' '+vez+' KQkq - 0 1'):'',n='diagram '+(d.numero||'')
if(!fen||positionProblem(fen)){ruim||=n+': impossible position '+d.posicao;continue}
let c=new Chess(fen),nos=[];for(let s of d.solucao){try{let m=c.move(s);nos.push({san:m.san,uci:m.lan,pai:nos.length-1,ply:nos.length+1,fen:c.fen()})}catch{ruim||=n+': move '+s+' is illegal in '+c.fen();nos=[];break}}
diagramas.push({...d,vez,fen,nos})}
let c=new Chess(),lances=[];for(let s of r.lances){try{lances.push(c.move(s).san)}catch{ruim||='game move '+s+' is illegal after '+(lances.at(-1)||'the start');break}}
return {diagramas,lances,lidos:r.lances.length,ideias:r.ideias,ruim}}
async function savePhoto(b,n,r){
let l=await exOf(b.id),cap=Math.max(0,b.caps.findLastIndex(c=>(c.pag||0)<=n)),prontos=0,k=900;for(let x of l)if(x.pag===n&&x.ia)k=Math.max(k,+x.id.split('.')[1]+1)
for(let d of r.diagramas){
let pos=d.fen.split(' ')[0],velho=l.find(x=>x.pag===n&&x.placement===pos&&(x.main?.length||!d.nos.length));if(velho){d.x=velho;if(exState(velho)==='pronto')prontos++;continue}
let x={id:'d'+n+'.'+k++,tipo:'exercicio',ia:1,pag:n,i:0,cap,placement:pos,fen:d.fen,vez:d.vez,rotulo:d.numero||0,duvidosas:[],nos:d.nos,main:d.nos.map((_,i)=>i),motivos:d.nos.length?[]:['semSolucao'],sinal:d.nos.length?'verde':'amarelo',...(d.nos.length?{prova:'solucao'}:{}),texto:d.ideia,sol:d.solucao.join(' ')}
await shelfPut('partes',exKey(b.id,x.id),x);await engineLook(b.id,x).catch(()=>{});if(exState(x)==='pronto')prontos++;d.x=x}
return prontos}
const aiUses=()=>aiCfg?.usos?.dia===dayKey()?aiCfg.usos.n:0
async function photoBox(n,msg=''){
let me=bk,b=me.b;await aiSettings();if(aiCfg.modo!=='minha'||!aiCfg.chave)return openAI(t('A foto da página só pode ser enviada no modo “Minha chave”.|La foto de la página solo se puede enviar en el modo “Mi clave”.|A page photo can only be sent in “My key” mode.|Фото страницы можно отправить только в режиме «Мой ключ».'))
let el=me.view==='ler'?aiPlace(true):$('#bkAi'),doc=photoDoc(b.id);if(!el)return
let total=doc?.numPages||+(b.print||'').split(':').at(-2)||9999
el.innerHTML='<div class="aiBox" id="aiPhoto"><h4>'+photoLabel()+'</h4><p>'+t('Use quando o texto ou o diagrama saiu errado. Serve para transcrever lances, montar diagramas e tirar as ideias da página.|Úsalo cuando el texto o el diagrama salió mal. Sirve para transcribir jugadas, montar diagramas y sacar las ideas de la página.|Use it when the text or diagram came out wrong. It transcribes moves, sets up diagrams and picks out the ideas of the page.|Пригодится, если текст или диаграмма распознаны неверно: ИИ перепишет ходы, расставит диаграммы и выделит идеи страницы.')+'</p>'+
'<label>'+t('Página do PDF|Página del PDF|PDF page|Страница PDF')+' <input type="number" id="aiPage" min="1" max="'+total+'" value="'+n+'"></label>'+
(doc?'<div class="bkActs"><button data-bk="fotoVer">'+t('Ver a página antes de enviar|Ver la página antes de enviar|See the page before sending|Посмотреть страницу перед отправкой')+'</button></div>':'<p>'+t('O PDF não fica guardado. Escolha o mesmo arquivo para eu tirar a foto da página. Ele continua no aparelho.|El PDF no se guarda. Elige el mismo archivo para sacar la foto de la página. Sigue en tu dispositivo.|The PDF is not stored. Choose the same file so the page photo can be taken. It stays on your device.|PDF не хранится. Выберите тот же файл, чтобы сделать фото страницы. Он остаётся на устройстве.')+'</p><label>'+t('Escolher o PDF|Elegir el PDF|Choose the PDF|Выбрать PDF')+' <input type="file" id="aiPdf" accept="application/pdf,.pdf"></label>')+
'<p id="aiPhotoSay" role="status">'+msg+'</p></div>'}
async function photoPreview(){
let me=bk,doc=photoDoc(me.b.id),n=Math.round(+$('#aiPage')?.value),box=$('#aiPhoto');if(!doc||!box)return
if(!(n>=1&&n<=doc.numPages)){$('#aiPhotoSay').textContent=t('Página fora do livro.|Página fuera del libro.|That page is not in the book.|Такой страницы в книге нет.');return}
let f;try{f=await pagePhoto(doc,n)}catch{if($('#aiPhotoSay'))$('#aiPhotoSay').textContent=t('Não consegui tirar a foto desta página.|No pude sacar la foto de esta página.|Could not take a photo of this page.|Не удалось сделать фото страницы.');return}
if(smallDevice())dropPhotoDoc()
if(bk!==me||!box.isConnected)return;me.foto={n,f}
box.innerHTML='<h4>'+t('Enviar esta página?|¿Enviar esta página?|Send this page?|Отправить эту страницу?')+'</h4><img class="aiShot" alt="'+t('Página |Página |Page |Страница ')+n+'" src="'+f.url+'"><p class="bkAlert">'+t('A foto da página inteira sai do seu aparelho e vai para o Google, com a sua chave. O Google pode usar e revisar o que recebe no plano grátis. Só esta página é enviada, e o Chesstelier não guarda a foto.|La foto de la página completa sale de tu dispositivo y va a Google, con tu clave. En el plan gratuito, Google puede usar y revisar lo que recibe. Solo se envía esta página y Chesstelier no guarda la foto.|The photo of the whole page leaves your device and goes to Google, with your key. On the free plan Google may use and review what it receives. Only this page is sent, and Chesstelier does not keep the photo.|Фото всей страницы покинет устройство и уйдёт в Google с вашим ключом. На бесплатном тарифе Google может использовать и просматривать полученное. Отправляется только эта страница, Chesstelier фото не хранит.')+'</p><p>'+
t('Estimativa: |Estimación: |Estimate: |Оценка: ')+f.kb+' KB, '+t('cerca de |unos |about |около ')+(Math.round(f.tokens/100)*100).toLocaleString(locale())+' tokens, '+t('1 pedido da sua cota grátis (2 se a resposta vier com erro). Se você ativou cobrança no Google, ele cobra pela tabela dele.|1 consulta de tu cuota gratuita (2 si la respuesta trae errores). Si activaste la facturación en Google, cobra según su tarifa.|1 request from your free quota (2 if the answer has errors). If you turned on billing at Google, it charges its own rates.|1 запрос бесплатной квоты (2, если в ответе ошибка). Если в Google включена оплата, действует его тариф.')+' '+t('Pedidos feitos hoje neste aparelho: |Consultas hechas hoy en este dispositivo: |Requests made today on this device: |Запросов сегодня с этого устройства: ')+aiUses()+'.</p><div class="bkActs"><button class="main" data-bk="fotoEnvia">'+t('Enviar ao Google|Enviar a Google|Send to Google|Отправить в Google')+'</button><button data-bk="fotoNao">'+t('Não enviar|No enviar|Do not send|Не отправлять')+'</button></div>'
box.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
function photoResult(r,n,prontos){
let l=r.diagramas,o='<h4>'+t('Página |Página |Page |Страница ')+n+'</h4>'
if(l.length)o+=l.map(d=>{let k=exState(d.x);return '<button class="bkDiag bkTab" data-bk="exercicio" data-ex="'+d.x.id+'">'+miniBoard(d.fen.split(' ')[0],diagWord({rot:d.numero,vez:d.vez}))+'<em class="bkTag '+k+'">'+exWord(k)+'</em></button>'+(d.nos.length?'<p class="bkP">'+lineText(d.fen,d.nos.map(m=>m.uci),40)+'</p>':'')+(d.ideia?'<p>'+esc(d.ideia)+'</p>':'')}).join('')+'<p class="mut">'+t('Viraram exercício (solução legal e motor de acordo): |Convertidos en ejercicio (solución legal y motor de acuerdo): |Became exercises (legal solution, engine agrees): |Стали упражнениями (решение по правилам, движок согласен): ')+prontos+' / '+l.length+'</p>'
if(r.lances.length){let c=new Chess(),f=c.fen();o+='<h4>'+t('Lances da página|Jugadas de la página|Moves on the page|Ходы на странице')+'</h4><p class="bkP">'+lineText(f,r.lances.map(s=>c.move(s).lan),240)+'</p>'+(r.lances.length<r.lidos?'<p class="mut">'+t('Parei no primeiro lance que não é legal: |Me detuve en la primera jugada que no es legal: |Stopped at the first illegal move: |Остановка на первом невозможном ходе: ')+r.lances.length+' / '+r.lidos+'</p>':'')+'<button data-bk="fotoPgn" data-l="'+esc(r.lances.join(' '))+'">PGN</button>'}
if(r.ideias.length)o+='<h4>'+t('Ideias da página|Ideas de la página|Ideas on the page|Идеи страницы')+'</h4><ul>'+r.ideias.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'
if(!l.length&&!r.lances.length&&!r.ideias.length)o+='<p>'+t('A IA não achou nada que passasse na conferência.|La IA no encontró nada que pasara la comprobación.|The AI found nothing that passed the checks.|ИИ не нашёл ничего, что прошло бы проверку.')+'</p>'
return o+aiLabel()}
document.addEventListener('change',async e=>{if(e.target.id!=='aiPdf'||!e.target.files[0])return
let me=bk,f=e.target.files[0],say=$('#aiPhotoSay'),n=+$('#aiPage').value||1;say.textContent=t('Abrindo o PDF…|Abriendo el PDF…|Opening the PDF…|Открываю PDF…')
try{if(f.size>PDF_LIMITS.bytes)throw Error('grande');await openPhotoPdf(f,me.b)}catch(x){if(say.isConnected)say.textContent=x.message==='outro'?t('Este não é o mesmo arquivo deste livro.|Este no es el mismo archivo de este libro.|This is not the same file as this book.|Это не файл этой книги.'):pdfTrouble(x);return}
if(bk===me&&bkOpen()){await photoBox(n);photoPreview()}})
Object.assign(BOOK_ACTS,{
iaFoto(){let me=bk,m=me.x?me.x.pag:(me.P?.marcas||[]).findLast(([i])=>i<=(me.P.nos[me.no]?.i||0))?.[1]||me.b.caps[me.cap]?.pag||1;return photoBox(+m)},
fotoVer:photoPreview,fotoNao(){let n=bk.foto?.n||1;bk.foto=null;return photoBox(n,t('Nada foi enviado.|No se envió nada.|Nothing was sent.|Ничего не отправлено.'))},
fotoEnvia(){let me=bk,{n,f}=me.foto||{};if(!f)return;me.foto=null
return aiRun($('#bkAi'),async()=>{let r=await askAI('foto',{pagina:n,foto:f.url.split(',')[1]});return photoResult(r,n,await savePhoto(me.b,n,r))})},
fotoPgn(d){let c=new Chess(),fen=c.fen();download(paraPGN({cab:{Event:bk.b.nome,White:'?',Black:'?'},fen,nos:d.l.split(' ').map((s,i)=>{let m=c.move(s);return {san:m.san,uci:m.lan,pai:i-1,fen:c.fen()}})}),bk.b.nome.replace(/[\\/:*?"<>|]/g,'')+'.pgn')}})
