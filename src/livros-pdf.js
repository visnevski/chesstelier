// ---------- Livros em PDF: abrir, conferir uma amostra, ler página por página e montar os capítulos.
// O PDF nunca sai do aparelho e não é guardado: ficam só o texto, os lances e os recortes pequenos.
const PDF_LIMITS={bytes:250*1024*1024,pages:2000}
const READER='/leitor/'
let pdfLib,readerWorker,readerCalls=new Map(),readerSeq=0,pdfJob=null
const pdfAllowed=()=>location.protocol.startsWith('http')
async function pdfReady(){
if(!pdfLib){pdfLib=await import(location.origin+READER+'pdf.min.mjs');pdfLib.GlobalWorkerOptions.workerSrc=READER+'pdf.worker.min.mjs'}
return pdfLib}
// O leitor de lances roda fora da tela, para nada travar.
function askReader(tipo,dados){
if(!readerWorker){
readerWorker=new Worker(READER+'leitor.js')
readerWorker.onmessage=({data:{id,ok,v}})=>{let c=readerCalls.get(id);readerCalls.delete(id);c?.[ok?0:1](ok?v:Error(v))}
readerWorker.onerror=()=>{for(let c of readerCalls.values())c[1](Error('leitor'));readerCalls.clear();readerWorker?.terminate();readerWorker=null}}
return new Promise((ok,no)=>{let id=++readerSeq;readerCalls.set(id,[ok,no]);readerWorker.postMessage({id,tipo,...dados})})}
function closeReader(){readerWorker?.terminate();readerWorker=null;for(let c of readerCalls.values())c[1](Error('cancel'));readerCalls.clear()}

const pageKey=(id,n)=>id+'#'+String(n).padStart(5,'0')
const savedPages=id=>shelfTx('readonly',(s,out)=>out(s('partes').getAll(IDBKeyRange.bound(id+'#',id+'#\uffff'))))
// Diagramas escritos com fonte de xadrez: guarda a grade de glifos e tira esse “texto” da leitura.
const fontName=(p,f)=>{try{return p.commonObjs.get(f)?.name||f}catch{return f}}
const fromGrid=(g,mapas)=>{let d=decifraGrade(g,mapas[g.n]||{});return {x:r2(g.x),y:r2(g.y),w:r2(g.w),h:r2(g.h),...(d?{x:r2(d.x),y:r2(d.y),placement:d.placement,conf:1,fonte:1,duvidosas:[]}:{placement:null})}},r2=x=>Math.round(x*10)/10
async function readPage(doc,n,desl){
let p=await doc.getPage(n),v=p.getViewport({scale:1}),c=await p.getTextContent(),gs=[],itens=c.items,fs=doc.xadrez||=new Set()
if(suspeita(itens).length)try{gs=grades(glifos(await p.getOperatorList(),pdfLib.OPS,v)).map(g=>{fs.add(g.f);let nome=fontName(p,g.f);return {...g,n:nome,...(g.outra?{outra:{...g.outra,n:nome}}:{})}})}catch{}
if(fs.size)itens=itens.filter(i=>!fs.has(i.fontName))
let linhas=linhasDe(itens,v);p.cleanup()
let pg={n,w:Math.round(v.width),h:Math.round(v.height),linhas,diags:gs.map(g=>fromGrid(g,MAPAS))};if(gs.length){pg.grades=gs;if(pg.diags.every(d=>d.placement))pg.dg=1}return desl===undefined?pg:encaixa(pg,desl)}
async function outlineOf(doc){
let out=[];try{for(let x of await doc.getOutline()||[]){
let d=typeof x.dest==='string'?await doc.getDestination(x.dest):x.dest;if(!d||!x.title?.trim())continue
let pag=(typeof d[0]==='object'?await doc.getPageIndex(d[0]):d[0])+1;if(Number.isInteger(pag))out.push({nome:x.title.trim().slice(0,160),pag})
if(out.length>=400)break}}catch{}
return out.sort((a,b)=>a.pag-b.pag)}

// ---------- Abrir e conferir a amostra
const pdfTrouble=e=>/password/i.test(e?.name||'')?t('Este PDF tem senha. Tire a senha e tente de novo.|Este PDF tiene contraseña. Quítala e inténtalo de nuevo.|This PDF has a password. Remove it and try again.'):/invalid|format|missing/i.test(e?.name+' '+e?.message)?t('Este PDF está danificado ou não é um PDF.|Este PDF está dañado o no es un PDF.|This PDF is damaged or is not a PDF.'):t('Não foi possível abrir este PDF neste aparelho.|No se pudo abrir este PDF en este dispositivo.|Could not open this PDF on this device.')
async function pickPdf(f,continua){
if(!pdfAllowed())return toast(t('Para ler PDF, abra o site ou use o Iniciar.cmd.|Para leer PDF, abre el sitio o usa Iniciar.cmd.|To read PDFs, open the website or use Iniciar.cmd.'))
if(f.size>PDF_LIMITS.bytes)return toast(t('Arquivo grande demais. O limite é 250 MB.|Archivo demasiado grande. El límite es 250 MB.|File too large. The limit is 250 MB.'))
if(pdfJob?.ativo)return toast(t('Outro livro ainda está sendo lido. Espere ou cancele.|Otro libro aún se está leyendo. Espera o cancela.|Another book is still being read. Wait or cancel it.'))
endPdf();let me=bk={view:'novo'},nome=f.name.replace(/\.pdf$/i,'').replace(/[_]+/g,' ').trim().slice(0,120)||'PDF'
bookSheet(esc(nome),'<p aria-live="polite">'+t('Olhando uma amostra do livro…|Mirando una muestra del libro…|Looking at a sample of the book…')+'</p>','estante')
let doc;try{doc=await (await pdfReady()).getDocument({data:new Uint8Array(await f.arrayBuffer()),verbosity:0,fontExtraProperties:true,isEvalSupported:false,wasmUrl:READER+'wasm/',standardFontDataUrl:READER+'fontes/'}).promise}
catch(e){if(bk===me&&bkOpen()){shelf();toast(pdfTrouble(e))}return}
if(bk!==me||!bkOpen()){doc.loadingTask.destroy();return}
let total=Math.min(doc.numPages,PDF_LIMITS.pages),print=[doc.fingerprints?.[0]||'',doc.numPages,f.size].join(':')
pdfJob={doc,nome,total,print,tam:f.size}
if(continua){
if(continua.print!==print){endPdf();shelf();return toast(t('Este não é o mesmo arquivo do livro parado.|Este no es el mismo archivo del libro pausado.|This is not the same file as the paused book.'))}
pdfJob.livro=continua;return runPdf()}
let picks=[...new Set(Array.from({length:12},(_,i)=>Math.min(total,1+Math.floor((i+.5)*total/12))))],amostra=[]
try{for(let n of picks){amostra.push(await readPage(doc,n));if(bk!==me)return}
pdfJob.desl=desvio(amostra);amostra=amostra.map(p=>encaixa(p,pdfJob.desl));pdfJob.sumario=await outlineOf(doc);pdfJob.d=await askReader('diagnostico',{pgs:amostra})}catch(e){if(bk===me&&bkOpen()){endPdf();shelf();toast(pdfTrouble(e))}return}
if(bk===me&&bkOpen())pdfForm()}
const NOTATIONS=()=>({'alg/en':t('Inglês (K Q R B N)|Inglés (K Q R B N)|English (K Q R B N)'),'alg/pt':t('Português (R D T B C)|Portugués (R D T B C)|Portuguese (R D T B C)'),'alg/es':t('Espanhol (R D T A C)|Español (R D T A C)|Spanish (R D T A C)'),'alg/fr':t('Francês (R D T F C)|Francés (R D T F C)|French (R D T F C)'),'alg/de':t('Alemão (K D T L S)|Alemán (K D T L S)|German (K D T L S)'),'alg/ru':t('Russo (Кр Ф Л С К)|Ruso (Кр Ф Л С К)|Russian (Кр Ф Л С К)'),'desc/pt':t('Descritiva em português (P4R, C3BR)|Descriptiva en portugués (P4R, C3BR)|Portuguese descriptive (P4R, C3BR)|Описательная португальская (P4R, C3BR)'),'desc/es':t('Descritiva em espanhol (P4R, C3AR)|Descriptiva en español (P4R, C3AR)|Spanish descriptive (P4R, C3AR)|Описательная испанская (P4R, C3AR)'),'desc/en':t('Descritiva em inglês (P-K4)|Descriptiva en inglés (P-K4)|English descriptive (P-K4)')})
function pdfForm(){
let {d,total,nome,sumario}=pdfJob,scan=d.texto<.25,at=d.notacao?d.notacao+'/'+d.lang:'',fact=(a,b)=>'<div class="stat"><span>'+a+'</span><b>'+b+'</b></div>',range='<label>'+t('Da página|De la página|From page')+'<input type="number" id="pdfFrom" min="1" max="'+total+'" value="1"></label><label>'+t('até|hasta|to')+'<input type="number" id="pdfTo" min="1" max="'+total+'" value="'+total+'"></label>'
bookSheet(esc(nome),'<div class="bkFacts">'+fact(t('Páginas|Páginas|Pages'),total)+fact(t('Texto que dá para ler|Texto legible|Readable text'),scan?t('não|no|no'):d.texto<.8?t('em parte|en parte|partly'):t('sim|sí|yes'))+fact(t('Notação encontrada|Notación encontrada|Notation found'),at?esc(NOTATIONS()[at]):t('nenhuma|ninguna|none'))+(sumario.length?fact(t('Capítulos no sumário|Capítulos en el índice|Chapters in the outline'),sumario.length):'')+'</div>'+
(scan?'<p class="bkAlert">'+t('As páginas deste PDF são fotos, sem texto. O Chesstelier pode procurar os diagramas e montar as posições, mas ainda não lê o texto.|Las páginas de este PDF son fotos, sin texto. Chesstelier puede buscar los diagramas y convertirlos en posiciones, pero todavía no lee el texto.|The pages of this PDF are photos, without text. Chesstelier can look for the diagrams and turn them into positions, but it does not read the text yet.')+'</p>'+(canSeeBoards()?'<div class="bkForm">'+range+'</div><div class="bkActs"><button class="main" data-bk="lerPdf">'+ico('play')+t('Procurar diagramas|Buscar diagramas|Look for diagrams')+'</button></div>':''):
(at?'':'<p class="bkAlert">'+t('Não achei lances na amostra. O texto abre, mas pode não haver lances para clicar.|No encontré jugadas en la muestra. El texto se abre, pero puede no haber jugadas para hacer clic.|No moves found in the sample. The text will open, but there may be no moves to click.')+'</p>')+(d.estranho>.04?'<p class="bkAlert">'+t('As letras deste PDF vêm trocadas em parte. A leitura pode falhar.|Las letras de este PDF vienen cambiadas en parte. La lectura puede fallar.|Some letters in this PDF come out scrambled. Reading may fail.')+'</p>':'')+
'<div class="bkForm">'+range+'<label>'+t('Notação|Notación|Notation')+'<select id="pdfNotation">'+Object.entries(NOTATIONS()).map(([k,n])=>'<option value="'+k+'"'+(k===(at||'alg/en')?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label></div>'+
(sumario.length>1?'<details class="bkPick"><summary>'+t('Escolher capítulos|Elegir capítulos|Choose chapters')+'</summary>'+sumario.map((x,i)=>'<label><input type="checkbox" data-pdfcap="'+i+'" checked><span>'+esc(x.nome)+' <small>'+x.pag+'</small></span></label>').join('')+'</details>':'')+
(canSeeBoards()?'<label class="bkOpt"><input type="checkbox" id="pdfDiag" checked><span>'+t('Procurar diagramas e montar exercícios|Buscar diagramas y crear ejercicios|Look for diagrams and build exercises')+'</span></label>':'')+'<div class="bkActs"><button class="main" data-bk="lerPdf">'+ico('play')+t('Ler o livro|Leer el libro|Read the book')+'</button></div>')+'<small>'+riskNote()+'</small>','estante')}
async function startPdf(){
let j=pdfJob;if(!j||j.ativo)return
let num=(id,v)=>Math.max(1,Math.min(j.total,Math.round(+$(id).value)||v)),a=num('#pdfFrom',1),z=num('#pdfTo',j.total),[notacao,idioma]=($('#pdfNotation')?.value||'alg/en').split('/');if(a>z)[a,z]=[z,a]
let fora=new Set([...document.querySelectorAll('[data-pdfcap]:not(:checked)')].map(x=>+x.dataset.pdfcap)),pular=n=>{let k=j.sumario.findLastIndex(x=>x.pag<=n);return k>=0&&fora.has(k)}
let paginas=[];for(let n=a;n<=z;n++)if(!pular(n))paginas.push(n)
if(!paginas.length)return toast(t('Escolha pelo menos uma página.|Elige al menos una página.|Choose at least one page.'))
let id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)
j.livro={id,tipo:'pdf',nome:j.nome,data:Date.now(),bytes:0,caps:[],print:j.print,paginas,feitas:0,estado:'texto',opt:{notacao,lang:idioma},desl:j.desl||null,sumario:j.sumario,diag:canSeeBoards()&&($('#pdfDiag')?.checked??true)}
try{await shelfPut('livros',id,j.livro)}catch{return bookError()}
runPdf()}
function pdfProgress(){
let j=pdfJob;if(!j?.livro||!bkOpen('lendo'))return
let b=j.livro,n=b.paginas.length,p=b.feitas/n
html('#pdfNow','<p>'+(j.montando?t('Conferindo os lances do livro…|Comprobando las jugadas del libro…|Checking the moves in the book…'):j.pausado?t('Parado na página |Pausado en la página |Paused at page ')+b.paginas[Math.max(0,b.feitas-1)]+'.':t('Lendo a página |Leyendo la página |Reading page ')+(b.paginas[b.feitas]||'')+' ('+b.feitas+' / '+n+')')+'</p><progress max="1" value="'+p.toFixed(3)+'"></progress><div class="bkActs">'+(j.montando?'':'<button data-bk="pausaPdf">'+(j.pausado?ico('play')+t('Continuar|Continuar|Resume'):t('Pausar|Pausar|Pause'))+'</button>')+'<button data-bk="cancelaPdf">'+t('Cancelar|Cancelar|Cancel')+'</button></div>')}
async function runPdf(){
let j=pdfJob,b=j.livro;j.ativo=true;j.pausado=false;if(bkOpen()){bk={view:'lendo',id:b.id};bookSheet(esc(b.nome),'<div id="pdfNow" aria-live="off"></div>','estante');pdfProgress()}
try{
if(b.feitas<b.paginas.length||b.estado!=='pronto'){
while(b.feitas<b.paginas.length){
let lote=[];for(;b.feitas+lote.length<b.paginas.length&&lote.length<12;){lote.push(await readPage(j.doc,b.paginas[b.feitas+lote.length],b.desl||null));if(j.fim)return}
let feitas=b.feitas+lote.length;await shelfTx('readwrite',s=>{for(let p of lote)s('partes').put(p,pageKey(b.id,p.n));s('livros').put({...b,feitas},b.id)});b.feitas=feitas;pdfProgress()
if(j.fim)return;if(j.pausado){j.ativo=false;return}}
j.montando=true;pdfProgress();await buildBook(b);if(j.fim)return;j.montando=false}
if(b.diag&&!b.dg&&canSeeBoards()){j.diagramas=true;if(bkOpen('lendo'))await openBook(b.id);await findDiagrams(j);if(j.fim)return}
endPdf();if(bkOpen('lendo')||bkOpen('livro')&&bk.id===b.id)openBook(b.id);else toast(t('Livro pronto: |Libro listo: |Book ready: ')+b.nome)}
catch(e){if(j.fim)return;endPdf();if(bkOpen('lendo'))shelf();else if(bkOpen('livro')&&bk.id===b.id)openBook(b.id);e?.name==='QuotaExceededError'?bookError():toast(t('A leitura parou por um erro. O que foi lido ficou salvo.|La lectura se detuvo por un error. Lo leído quedó guardado.|Reading stopped because of an error. What was read is saved.'))}}
// Livro lido por um leitor antigo: refaz com o atual, a partir das páginas salvas, antes de abrir.
const READER_V=3,isOld=b=>b?.tipo==='pdf'&&b.estado==='pronto'&&(b.leitor||0)<READER_V&&pdfJob?.livro?.id!==b.id
async function freshBook(b){
if(!isOld(b))return b
bookSheet(esc(b.nome),'<p role="status">'+t('Atualizando a leitura deste livro com as melhorias novas. Só acontece uma vez.|Actualizando la lectura de este libro con las mejoras nuevas. Solo ocurre una vez.|Updating this book with the new reading improvements. This happens only once.|Обновляю чтение этой книги с учётом улучшений. Это нужно один раз.')+'</p>','estante')
try{await buildBook(b);if(!pdfJob)closeReader();return await shelfGet('livros',b.id)||b}catch{if(!pdfJob)closeReader();return await shelfGet('livros',b.id).catch(()=>null)||b}}
// Refaz os capítulos a partir das páginas salvas. Não precisa do PDF.
async function buildBook(b){
let pgs=await savedPages(b.id),velhos=new Map((await rawExercises(b.id)).map(x=>[x.id,x])),r=await askReader('monta',{pgs,opt:{...b.opt,sumario:b.sumario}}),capsAntes=b.caps||[],pagAntes=k=>capsAntes[k]?.pag||1
await verifySeries(r,b)
b.leitor=READER_V;b.caps=r.partes.map(({nome,pag,tipo,sinal,falha})=>({nome,pag,tipo,...(sinal?{sinal}:{}),...(falha?{falha:String(falha).trim().slice(0,30)}:{})}));b.rel=r.relatorio;b.estado='pronto';b.bytes=JSON.stringify(r.partes).length+JSON.stringify(pgs).length+r.exercicios.length*9000
let novo={...(await shelfGet('livros',b.id)||b),caps:b.caps,rel:b.rel,estado:b.estado,bytes:b.bytes,feitas:b.feitas,dg:b.dg,leitor:READER_V},lido=novo.lido,antes=lido&&(await shelfGet('partes',b.id+'/'+lido.cap))?.nos?.[lido.no]
// Capítulo e lance mudam de número: o lugar da leitura segue o lance, e cada treino segue a posição dele.
let perto=(pag,serve)=>{let m=null;r.partes.forEach((p,c)=>{let k=serve(p.parte);if(k>=0){let d=Math.abs((p.pag||1)-pag);if(!m||d<m.d)m={c,k,d}}});return m}
if(lido){let pag=pagAntes(lido.cap),m=antes&&perto(pag,P=>P.nos.findIndex(n=>n.fen===antes.fen&&n.uci===antes.uci));novo.lido={...lido,cap:m?m.c:Math.max(0,r.partes.findLastIndex(p=>(p.pag||1)<=pag)),no:m?m.k:-1}}
let treino=await shelfGet('cartoes',b.id);if(treino){let c={};for(let [key,v] of Object.entries(treino.c)){let [cap,pos]=key.split('|'),m=/^\d+$/.test(cap)&&perto(pagAntes(+cap),P=>P.main.find(k=>place(beforeFen(P,k))===pos)??P.nos.findIndex((_,k)=>place(beforeFen(P,k))===pos));c[m?m.c+'|'+pos:key]=v}treino={...treino,c}}
if(pdfJob?.livro?.id===b.id&&pdfJob.fim)return
await shelfTx('readwrite',s=>{s('partes').delete(partsOf(b.id));r.partes.forEach((p,i)=>s('partes').put(p.parte,b.id+'/'+i));saveExercises(s,b,r,velhos);if(treino)s('cartoes').put(treino,b.id);s('livros').put(novo,b.id)})
return r}
function endPdf(){let j=pdfJob;pdfJob=null;if(!j)return;j.fim=true;j.ativo=false;try{j.doc?.loadingTask.destroy()}catch{}closeEyes();if(j.montando||readerCalls.size)closeReader()}

// ---------- Mostrar o livro lido
const capName=(b,i)=>{let c=b.caps[i];if(!c)return '';if(b.tipo==='pdf'){c={...c,nome:limpaTitulo(c.nome)};if(!c.nome&&!i&&c.tipo!=='partida')return t('Início do livro|Comienzo del libro|Start of the book|Начало книги')}let pg=c.pag?t('página |página |page ')+c.pag:'';return c.nome||(c.tipo==='partida'?t('Partida|Partida|Game')+', '+pg:pg[0].toUpperCase()+pg.slice(1))}
async function reportBox(b){
let list=await exOf(b.id),examples=list.filter(EX_VIEWS.exemplo).length
if(!bkOpen('livro')||bk.id!==b.id)return
if(examples)b={...b,rel:{...b.rel,exercicios:{verde:list.filter(EX_VIEWS.pronto).length,amarelo:list.filter(EX_VIEWS.conferir).length}}}
let r=b.rel,s=r.partidas,ok=s.verde||0,half=s.amarelo||0,line=(a,c)=>'<div class="stat"><span>'+a+'</span><b>'+c+'</b></div>'
bk={...bk,view:'relatorio'}
bookSheet(t('Relatório do livro|Informe del libro|Book report'),'<p>'+esc(b.nome)+'</p><div class="bkFacts">'+line(t('Páginas lidas|Páginas leídas|Pages read'),r.paginas)+(r.vazias?line(t('Páginas sem texto|Páginas sin texto|Pages without text'),r.vazias):'')+line(t('Partidas inteiras|Partidas completas|Complete games'),ok)+line(t('Partidas lidas em parte|Partidas leídas en parte|Games read in part'),half)+line(t('Lances conferidos pelas regras|Jugadas comprobadas con las reglas|Moves checked against the rules'),r.lances)+line(t('Lances que não encaixaram|Jugadas que no encajaron|Moves that did not fit'),r.falhas)+(r.pulados?line(t('Lances pulados, sem leitura segura|Jugadas omitidas, sin lectura segura|Moves skipped, no safe reading|Пропущенные ходы, без надёжного чтения'),r.pulados):'')+(r.outras?line(t('Lances de testes e exemplos, fora das partidas|Jugadas de pruebas y ejemplos, fuera de las partidas|Moves from tests and examples, outside the games|Ходы из тестов и примеров вне партий'),r.outras):'')+(examples?line(exViewName('exemplo'),examples):'')+(r.exercicios?.verde||r.exercicios?.amarelo||r.exercicios?.vermelho?line(t('Diagramas comprovados|Diagramas comprobados|Diagrams confirmed'),r.exercicios.verde||0)+line(t('Diagramas a conferir|Diagramas por comprobar|Diagrams to check'),(r.exercicios.amarelo||0)+(r.exercicios.vermelho||0)):'')+'</div><p class="mut">'+t('Um lance conferido é legal naquele ponto da partida. Ainda assim, confira com o livro se algo parecer estranho.|Una jugada comprobada es legal en ese punto de la partida. Aun así, compárala con el libro si algo parece raro.|A checked move is legal at that point of the game. Still, compare it with the book if something looks odd.')+'</p>'+(r.antigo?'<p class="mut">'+t('Este livro foi importado numa versão antiga, que não lia os diagramas em fonte de xadrez. Para ter os diagramas, importe o mesmo PDF de novo.|Este libro se importó en una versión antigua, que no leía los diagramas en fuente de ajedrez. Para tener los diagramas, importa el mismo PDF otra vez.|This book was imported by an old version that could not read chess-font diagrams. To get the diagrams, import the same PDF again.|Книга импортирована старой версией, которая не читала диаграммы в шахматном шрифте. Чтобы получить диаграммы, импортируйте тот же PDF снова.')+'</p>':'')+'<div class="bkActs"><button class="main" data-bk="livro">'+t('Voltar ao livro|Volver al libro|Back to the book|Назад к книге')+'</button></div>','livro')}
// Tabuleiro pequeno, só para ver: as peças e o fundo são os do tema da pessoa.
const MINI_PIECES={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
function miniBoard(placement,cap=''){
let o='';placement.split('/').forEach((r,y)=>{let x=0;for(let c of r)if(+c)x+=+c;else{o+='<piece class="'+(c<'a'?'white ':'black ')+MINI_PIECES[c.toLowerCase()]+'" style="left:'+x*12.5+'%;top:'+y*12.5+'%"></piece>';x++}})
return '<span class="cg-wrap bkMini" role="img" aria-label="'+esc(cap||t('Diagrama do livro|Diagrama del libro|Diagram from the book'))+'"><cg-board>'+o+'</cg-board></span>'+(cap?'<small>'+esc(cap)+'</small>':'')}
const diagWord=d=>d.rot?(d.tipo==='teste'?t('Teste |Test |Test |Тест '):t('Diagrama |Diagrama |Diagram |Диаграмма '))+d.rot+(d.vez?' ('+(d.vez==='w'?t('jogam as brancas|juegan blancas|White to move|ход белых'):t('jogam as pretas|juegan negras|Black to move|ход чёрных'))+')':''):''
// Texto do livro com os lances clicáveis no lugar em que foram impressos.
function rootPDF(P,k){while(P.nos[k].pai>=0)k=P.nos[k].pai;return k}
function pageText(P){
let s=P.txt,asBook=kept('paw.livros.nota')==='1',marks=[]
P.nos.forEach((n,k)=>{if(P.contexto!==2&&P.nos[rootPDF(P,k)].de&&!n.solto)return;if(n.i>=0)marks.push({i:n.i,f:n.f,k});for(let [i,f] of n.ecos||[])marks.push({i,f,k})});for(let [i,f] of P.bad||[])marks.push({i,f,bad:true});for(let [i,n] of P.marcas||[])marks.push({i,f:i,pag:n});let grids=new Map(),display=s,busy=marks.filter(m=>m.f>m.i).map(m=>[m.i,m.f])
for(let d of P.diags||[]){
if(d.seriesPage){if(!grids.has(d.seriesPage))grids.set(d.seriesPage,[])
grids.get(d.seriesPage).push(d);continue}
let i=sentenceEnd(s,Math.max(0,Math.min(d.i,s.length-1)),P.pars||[],busy);i=Math.min(i,s.length-1);marks.push({i,f:i,dg:d.id,tab:boardText(d.tab)?d.tab:'',cap:diagWord(d)})}
for(let [pag,group] of grids){
group.sort((a,b)=>a.rot-b.rot)
let start=P.marcas?.find(m=>m[1]===pag)?.[0]??0,end=P.marcas?.find(m=>m[1]>pag)?.[0]??s.length
let i=Math.min(...group.map(d=>d.i)),block=s.slice(start,end)
let clean=block.replace(/^\d+(?:[ \t]+\d+){1,}\s*$/gm,(line,offset)=>{
let nums=line.trim().split(/\s+/).map(Number)
if(!nums.every((n,k)=>group.some(d=>d.rot===n)&&n===nums[0]+k))return line
i=Math.min(i,start+offset)
return line.replace(/[^\n]/g,' ')})
display=display.slice(0,start)+clean+display.slice(end)
if(clean.slice(0,i-start).trim()===''&&clean.trim().endsWith('?'))i=end
i=Math.max(0,Math.min(s.length-1,i))
marks.push({i,f:i,grid:group,pg:pag})}
s=display
marks.sort((a,b)=>a.i-b.i||a.f-b.f||((a.pg||Number(a.dg?.slice(1).split('.')[0])||a.pag||0)-(b.pg||Number(b.dg?.slice(1).split('.')[0])||b.pag||0)));let end=0;marks=marks.filter(m=>m.i>=end&&(end=m.f,true))
let inside=i=>marks.some(m=>i>m.i&&i<m.f),heads=new Map((P.tits||[]).filter(([a,z])=>!inside(a)&&!inside(z))),cuts=[...new Set([0,...(P.pars||[]),...[...heads].flat(),s.length])].filter(i=>!inside(i)).sort((a,b)=>a-b)
let plain=x=>esc(x.replace(/\s*\n\s*/g,' ')),at=0,out=''
for(let c=0;c+1<cuts.length;c++){
let a=cuts[c],z=cuts[c+1],o='',i=a
for(;at<marks.length&&(marks[at].i<z||marks[at].i===z&&marks[at].f>z);at++){let m=marks[at];o+=plain(s.slice(i,m.i));i=m.f
if(m.grid)o+='<span class="bkExerciseGrid">'+m.grid.map(d=>'<button type="button" class="bkDiag" data-bk="exercicio" data-ex="'+esc(d.id)+'"><img data-crop="'+esc(d.id)+'" alt=""><span class="bkImageCaption">'+esc(String(d.rot))+'</span></button>').join('')+'</span>'
else if(m.dg)o+='<button class="bkDiag'+(m.tab?' bkTab':'')+'" data-bk="exercicio" data-ex="'+esc(m.dg)+'" title="'+t('Abrir esta posição|Abrir esta posición|Open this position')+'">'+(m.tab?miniBoard(m.tab,m.cap):'<img data-crop="'+esc(m.dg)+'" alt="'+t('Diagrama do livro|Diagrama del libro|Diagram from the book|Диаграмма из книги')+'"><span class="bkImageCaption">'+esc(m.cap||t('Abrir no tabuleiro|Abrir en el tablero|Open on board|Открыть на доске'))+' '+ico('right')+'</span>')+'</button>'
else if(m.pag)o+='<small class="bkPg" title="'+t('Página|Página|Page')+'">'+m.pag+'</small>'
else if(m.bad)o+='<span class="bkBad" title="'+t('Este lance não encaixou na posição.|Esta jugada no encajó en la posición.|This move did not fit the position.')+'">'+plain(s.slice(m.i,m.f))+'</span>'
else{let n=P.nos[m.k],raw=plain(s.slice(m.i,m.f)),own=formatMove(n.san,beforeFen(P,m.k).split(' ')[1]);if(!asBook&&/[+#]/.test(n.san))i+=/^\s?(?:\+\+?|†|‡|#)(?![=\/\d])|^\s*(?:(?:dis|dbl)\.? ?)?(?:ch|check(?:mate)?|mate|xeque(?:[- ]*\n?mate)?|jaque(?:[- ]*\n?mate)?)\b\.?/i.exec(s.slice(i,z))?.[0].length||0;o+='<button class="bkM'+(n.duvida?' duvida':'')+'" data-no="'+m.k+'" title="'+(asBook?esc(n.san):raw)+'">'+(asBook?raw:own)+'</button>'}}
o+=plain(s.slice(i,z));if(o.trim())out+=heads.get(a)===z?'<h4>'+o+'</h4>':'<p class="bkP">'+o+'</p>'}
return out}
const notationButton=()=>'<button class="bkSmall" data-bk="nota">'+(kept('paw.livros.nota')==='1'?t('Mostrar lances na sua notação|Mostrar jugadas en tu notación|Show moves in your notation'):t('Mostrar lances como no livro|Mostrar jugadas como en el libro|Show moves as printed'))+'</button>'
// Um PGN por árvore, para abrir em outro programa.
function bookPGN(b,parts){
let out=[];for(let [i,p] of parts){let roots=p.nos.map((n,k)=>n.pai<0?k:-1).filter(k=>k>=0),bases=[...new Set(roots.map(k=>p.nos[k].de||p.fen))]
for(let fen of bases){let novo=new Map(),nos=[];p.nos.forEach((n,k)=>{if(n.pai<0?(n.de||p.fen)===fen:novo.has(n.pai)){novo.set(k,nos.length);nos.push({...n,pai:n.pai<0?-1:novo.get(n.pai)})}})
out.push(paraPGN({cab:{Event:b.nome,White:capName(b,i).slice(0,90),Black:t('Livro|Libro|Book')},fen,nos}))}}
return out.join('\n')}
Object.assign(BOOK_ACTS,{
pdf:()=>pdfAllowed()?pressIt($('#bkPdf')):pickPdf(),lerPdf:startPdf,relatorio:()=>reportBox(bk.b),
async rawPDF(){let b=bk.b,pgs=await savedPages(b.id);download(pgs.sort((a,b)=>a.n-b.n).map(p=>p.n+'\n'+p.linhas.map(l=>l.s).join('\n')).join('\n\n'),b.nome+'.txt')},
nota(){keep('paw.livros.nota',kept('paw.livros.nota')==='1'?'0':'1');openChapter(bk.id,bk.cap,bk.no)},
pausaPdf(){let j=pdfJob;if(!j)return;if(j.pausado&&!j.ativo)return runPdf();j.pausado=!j.pausado;pdfProgress()},
cancelaPdf(){let id=pdfJob?.livro?.id||bk.id;if(!confirm(t('Cancelar a leitura e apagar o que já foi lido?|¿Cancelar la lectura y borrar lo ya leído?|Cancel reading and delete what was read?')))return;endPdf();dropBook(id).then(shelf,bookError)},
retomar:()=>pressIt($('#bkPdf'))})
$('#details').addEventListener('change',e=>{if(e.target.id==='bkPdf'){let f=e.target.files[0];e.target.value='';if(f)bk.view==='livro'?pickPdf(f,{...bk.b,diag:true}):pickPdf(f,bk.view==='parado'?bk.b:null)}})
// Livro com a leitura pela metade: pede o mesmo arquivo, porque o PDF não fica guardado.
function pausedBook(b){
bk={view:'parado',id:b.id,b}
if(pdfJob?.livro?.id===b.id&&(pdfJob.ativo||pdfJob.pausado)){bk.view='lendo';bookSheet(esc(b.nome),'<div id="pdfNow"></div>','estante');return pdfProgress()}
bookSheet(esc(b.nome),'<p>'+t('A leitura parou na página |La lectura se detuvo en la página |Reading stopped at page ')+(b.paginas[Math.max(0,b.feitas-1)])+' ('+b.feitas+' / '+b.paginas.length+'). '+t('Escolha o mesmo arquivo para continuar dali.|Elige el mismo archivo para continuar desde ahí.|Choose the same file to continue from there.')+'</p><input type="file" hidden id="bkPdf" accept=".pdf,application/pdf"><div class="bkActs"><button class="main" data-bk="retomar">'+ico('upload')+t('Escolher o arquivo|Elegir el archivo|Choose the file')+'</button><button data-bk="cancelaPdf">'+t('Apagar livro|Borrar libro|Delete book')+'</button></div>','estante')}
