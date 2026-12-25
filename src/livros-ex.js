// ---------- Livros: situação de cada posição lida, conferência, exercícios, cartões e finais.
const exState=x=>x.user?.fora?'fora':x.exemplo?'exemplo':x.serie&&(!x.motor?.livro||x.sinal!=='verde'||!validDrill(x))?'conferir':x.de!=null&&x.contexto!==2&&!x.user?.editado?'conferir':x.user?.ok?'pronto':x.tipo==='posicao'?'partida':x.teste&&x.motor?.livro===false||x.ia&&!x.motor?.livro?'conferir':x.sinal==='verde'?'pronto':x.sinal==='vermelho'?'impossivel':'conferir'
const exWord=k=>({exemplo:t('exemplo|ejemplo|example|пример'),pronto:t('pronto|listo|ready'),conferir:t('conferir|comprobar|check'),impossivel:t('posição impossível|posición imposible|impossible position'),partida:t('de uma partida|de una partida|from a game'),fora:t('ignorado|ignorado|ignored')})[k]
const pageWord=()=>t('página |página |page '),exName=x=>(x.exemplo?t('Exemplo |Ejemplo |Example |Пример ')+(Number(x.id.split('.')[1])+1)+' · ':x.rotulo?(x.serie?t('Exercício |Ejercicio |Exercise |Упражнение '):x.teste?t('Teste |Test |Test |Тест '):x.fonte?t('Diagrama |Diagrama |Diagram |Диаграмма '):t('Exercício |Ejercicio |Exercise '))+x.rotulo+' · ':'')+pageWord()+x.pag
const pieceCount=f=>(f.split(' ')[0].match(/[a-z]/gi)||[]).length
const EX_VIEWS={todos:()=>true,notas:x=>!!x.noteV1,favoritos:x=>x.favoriteV1===true,exemplo:x=>exState(x)==='exemplo',pronto:x=>exState(x)==='pronto',conferir:x=>/conferir|impossivel/.test(exState(x)),finais:x=>!!x.fen&&pieceCount(x.fen)<=8&&/pronto|partida/.test(exState(x)),fora:x=>exState(x)==='fora',...Object.fromEntries(PROVADOS.map(k=>[k,x=>exTheme(x)===k]))}
// Tema do exercício: só dos prontos, pela solução do livro, com a mesma regra usada nas partidas.
const exThemes=new Map()
function exTheme(x){
let key=x.id+'|'+x.fen+'|'+(x.main||[]).join()+'|'+exState(x);if(exThemes.has(key))return exThemes.get(key)
let k='';try{if(exState(x)==='pronto'&&x.fen&&x.main?.length){let s=motifs(x.fen,x.main.map(i=>x.nos[i].uci));k=PROVADOS.find(p=>s.has(p))||''}}catch{}
if(exThemes.size>6000)exThemes.clear();exThemes.set(key,k);return k}
async function themeAll(l){let at=Date.now();for(let x of l){exTheme(x);if(Date.now()-at>25){await new Promise(r=>setTimeout(r));at=Date.now()}}}
// Livros ligados aos erros: o tema que mais aparece nas partidas da pessoa, procurado só ao tocar.
async function weakBooks(){
let box=$('#shelfWeak'),me=bk;if(!box)return
box.innerHTML='<p role="status">'+t('Procurando nos seus livros…|Buscando en tus libros…|Searching your books…|Ищем в ваших книгах…')+'</p>'
let games=await tipGames(),rows=games.length?weakRows(games).list.map(r=>r.k):[],books=await shelfGet('livros'),found=[]
for(let k of rows){for(let b of books){let l=await exOf(b.id);await themeAll(l);if(bk!==me||!$('#shelfWeak'))return;let n=l.filter(EX_VIEWS[k]).length;if(n)found.push([b,k,n])}if(found.length)break}
if(bk!==me||!$('#shelfWeak'))return
$('#shelfWeak').innerHTML='<p>'+(!rows.length?t('Ainda não há erros com tema reconhecido nas suas partidas. Analise algumas primeiro.|Aún no hay errores con tema reconocido en tus partidas. Analiza algunas primero.|There are no mistakes with a recognized theme in your games yet. Analyze a few first.|В ваших партиях пока нет ошибок с распознанной темой. Сначала разберите несколько.'):found.length?t('Seu tema mais frequente com exercícios prontos: |Tu tema más frecuente con ejercicios listos: |Your most frequent theme with ready exercises: |Ваша самая частая тема с готовыми упражнениями: ')+'<b>'+weakName(found[0][1])+'</b>':t('Nenhum livro tem exercícios prontos dos seus temas fracos.|Ningún libro tiene ejercicios listos de tus temas débiles.|No book has ready exercises on your weak themes.|Ни в одной книге нет готовых упражнений на ваши слабые темы.'))+'</p>'+(found.length?'<div class="bkActs">'+found.sort((a,b)=>b[2]-a[2]).map(([b,k,n])=>'<button data-weakbook="'+b.id+'" data-f="'+k+'">'+esc(b.nome)+' ('+n+')</button>').join('')+'</div>':'')}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.id==='weakBooks')weakBooks().catch(bookError);if(b.dataset.weakbook)openExercises(b.dataset.weakbook,b.dataset.f)})
const exViewName=k=>k.startsWith('c:')?'▪ '+k.slice(2):k.startsWith('a:')?translateOpening(k.slice(2)):PROVADOS.includes(k)?weakName(k):({notas:t('Com notas|Con notas|With notes|С заметками'),favoritos:t('Favoritos|Favoritos|Favorites|Избранное'),exemplo:t('Exemplos|Ejemplos|Examples|Примеры'),todos:t('Todos|Todos|All'),pronto:t('Prontos|Listos|Ready'),conferir:t('A conferir|Por comprobar|To check'),finais:t('Finais|Finales|Endgames'),fora:t('Ignorados|Ignorados|Ignored')})[k]
const whyWords=()=>({
motorPendente:t('Aguardando Stockfish.|Esperando a Stockfish.|Waiting for Stockfish.|Ожидается проверка Stockfish.'),
discorda:t('O Stockfish discorda da linha impressa.|Stockfish discrepa de la línea impresa.|Stockfish disagrees with the printed line.|Stockfish не согласен с напечатанным вариантом.'),
origem:t('Mais de uma peça pode fazer o lance.|Más de una pieza puede hacer la jugada.|More than one piece can make the move.|Так могут пойти несколько фигур.'),
impossivel:t('Lance impresso incompatível com o tabuleiro.|Jugada impresa incompatible con el tablero.|Printed move does not fit the board.|Печатный ход не соответствует позиции.'),ambigua:t('As duas cores podem jogar a solução. Quem joga?|Ambos colores pueden jugar la solución. ¿Quién juega?|Both sides can play the solution. Who moves?|Решение возможно за обе стороны. Чей ход?'),pergunta:t('A resposta do livro é em texto: o lance citado é um erro.|La respuesta del libro está en el texto: la jugada citada es un error.|The book answers in words: the move it quotes is a mistake.|Книга отвечает словами: указанный ход — ошибка.'),semSolucao:t('Não achei a solução impressa.|No encontré la solución impresa.|The printed solution was not found.'),vez:t('O livro não diz quem joga.|El libro no dice quién juega.|The book does not say who moves.'),casas:t('Há casas lidas com dúvida. Elas estão marcadas no tabuleiro.|Hay casillas leídas con duda. Están marcadas en el tablero.|Some squares were read with doubt. They are marked on the board.'),curta:t('A solução lida tem um lance só.|La solución leída tiene una sola jugada.|The solution found has a single move.'),ilegal:t('A solução do livro não roda inteira a partir desta posição.|La solución del libro no funciona completa desde esta posición.|The book’s solution does not play out fully from this position.'),leitura:t('Um lance da solução foi lido com dúvida.|Una jugada de la solución se leyó con duda.|One move of the solution was read with doubt.'),reis:t('Falta um rei, ou há reis demais.|Falta un rey, o sobran reyes.|A king is missing, or there are too many.'),peao:t('Há peão na primeira ou na última fileira.|Hay un peón en la primera o la última fila.|There is a pawn on the first or last rank.'),muitas:t('Há peças demais de uma cor.|Hay demasiadas piezas de un color.|One side has too many pieces.'),xeque:t('Quem não joga está em xeque.|El bando que no juega está en jaque.|The side not to move is in check.')})
const isCard=x=>(x.texto?.match(/\p{L}{3,}/gu)||[]).length>=15&&!!x.fen&&/pronto|partida/.test(exState(x))
const isCrop=s=>typeof s==='string'&&s.length<400000&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+\/]+=*$/.test(s)
async function fillCrops(id){
let list=document.querySelector('.bkDiag img[data-crop]')?new Map((await exOf(id)).map(x=>[x.id,x])):null
if(bk?.id!==id&&bk?.fila?.[bk.at]?.id!==id)return
for(let el of document.querySelectorAll('img[data-crop]:not([src])')){let cap=el.closest('.bkDiag')?.querySelector('.bkImageCaption'),ex=list?.get(el.dataset.crop)
if(cap&&ex){let status=exState(ex)
cap.innerHTML=esc(ex.serie?String(ex.rotulo):exName(ex))+' · <em class="bkTag '+status+'">'+esc(exWord(status))+'</em> '+ico('right')}
let s=await shelfGet('partes',cropKey(id,el.dataset.crop)).catch(()=>null);if(isCrop(s))el.src=s;else if(el.closest('.bkDiag'))el.replaceWith(Object.assign(document.createElement('span'),{className:'mut',textContent:t('Diagrama não lido: veja a página no seu PDF|Diagrama no leído: mira la página en tu PDF|Diagram not read: see the page in your PDF|Диаграмма не прочитана: смотрите страницу в вашем PDF')}));else el.hidden=true}}
async function openExercises(id,f='todos'){
let b=await shelfGet('livros',id).catch(()=>null);if(!b)return shelf()
let l=await exOf(id);await themeAll(l);await openAll(id,l);let n=k=>l.filter(EX_VIEWS[k]).length,ready=n('pronto'),check=n('conferir');f=EX_VIEWS[f]&&n(f)?f:'todos'
bk={view:'exercicios',id,b,l,f,mostra:60}
let act=(k,s,on,main)=>on?'<button '+(main?'class="main" ':'')+'data-bk="'+k+'">'+s+'</button>':'',src='<a href="leitor/codigo-fonte.zip" download>'+t('Código-fonte deste site|Código fuente de este sitio|Source code of this site')+'</a>'
bookSheet(t('Posições do livro|Posiciones del libro|Positions from the book'),'<div class="bkActs">'+act('treinarEx',ico('paw')+t('Treinar|Entrenar|Practice')+' ('+ready+')',ready,true)+act('ciclo',t('Ciclos|Ciclos|Cycles'),ready)+act('conferir',t('Conferir|Comprobar|Check')+' ('+check+')',check,!ready)+act('cartoes',t('Cartões de ideias|Tarjetas de ideas|Idea cards'),l.some(isCard))+act('motorTodos',ico('graph')+'<span id="bkEngAll">'+t('Conferir com o motor|Comprobar con el motor|Check with the engine')+'</span>',l.some(exToEngine))+act('exPgn','PGN',ready)+act('exFen','FEN',ready)+'</div>'+
(b.ciclos?.hist?.length?'<p class="mut">'+b.ciclos.hist.slice(-4).map(c=>t('Ciclo |Ciclo |Cycle ')+ +c.n+': '+ +c.ok+'/'+ +c.total+', '+Math.max(1,Math.round(c.ms/60000))+' min').join(' · ')+'</p>':'')+
'<p class="mut">'+t('Os exemplos explicam o texto. Só os exercícios prontos entram no treino.|Los ejemplos ilustran el texto. Solo los ejercicios listos entran en el entrenamiento.|Examples illustrate the text. Only ready exercises enter practice.|Примеры поясняют текст. Для тренировки доступны только готовые упражнения.')+'</p><div class="bkTabs" role="group">'+Object.keys(EX_VIEWS).filter(k=>k==='todos'||n(k)).map(k=>'<button data-bk="filtro" data-f="'+esc(k)+'" aria-pressed="'+(k===f)+'" class="'+(k===f?'on':'')+'">'+esc(exViewName(k))+' '+n(k)+'</button>').join('')+'</div><div id="bkSelection" class="bkActs"></div><div id="bkGrid"></div><p class="mut">'+t('Leitor de diagramas: |Lector de diagramas: |Diagram reader: ')+'chess-diagram-net, AGPL-3.0. '+src+'</p>','livro');drawGrid()}
const selectionReady=(x,f)=>EX_VIEWS[f](x)&&EX_VIEWS.pronto(x)&&(['todos','pronto',...PROVADOS].includes(f)||validDrill(x))
function drawGrid(){
let l=bk.l.filter(EX_VIEWS[bk.f])
let practice=$('[data-bk=treinarEx]'),cycle=$('[data-bk=ciclo]')
if(practice){
let count=l.filter(x=>selectionReady(x,bk.f)).length
practice.hidden=!count
practice.textContent=t('Treinar|Entrenar|Practice|Тренировать')+' · '+exViewName(bk.f)+' ('+Math.min(count,BOOK_LIMITS.round)+')'}
if(cycle)cycle.hidden=!['todos','pronto'].includes(bk.f)
let verified=l.filter(x=>exState(x)==='pronto'&&validDrill(x))
html('#bkSelection',verified.length?'<button id="exportSelection">'+t('PGN com soluções conferidas|PGN con soluciones verificadas|PGN with verified solutions|PGN с проверенными решениями')+' ('+verified.length+')</button>':'')
if(verified.length)$('#exportSelection').onclick=()=>{
let lines=verified.map(x=>{
let c=new Chess(x.fen)
c.header('Event',exName(x),'Site','?','Date','????.??.??','Round','?','White','?','Black','?','Result','*')
for(let k of x.main)c.move(x.nos[k].uci)
if(c.isCheckmate())c.header('Result',c.turn()==='w'?'0-1':'1-0')
return c.pgn()})
download(lines.join('\n\n')+'\n','Chesstelier-'+verified.length+'.pgn')}
html('#bkGrid',l.slice(0,bk.mostra).map(x=>{let k=exState(x);return '<button class="bkEx" data-bk="exercicio" data-ex="'+x.id+'">'+((x.fonte||x.ia||x.lido)&&boardText(x.placement)?miniBoard(x.placement):'<img alt="" data-crop="'+x.id+'">')+'<span>'+(x.favoriteV1?'★ ':'')+(x.noteV1?'✎ ':'')+exName(x)+'</span><em class="bkTag '+k+'">'+exWord(k)+'</em>'+(x.motor?.ok||x.motor?.livro?'<small>'+t('o motor confirma|el motor confirma|engine agrees')+'</small>':'')+'</button>'}).join('')+(l.length>bk.mostra?'<button data-bk="maisEx">'+t('Mostrar mais|Mostrar más|Show more')+'</button>':''));fillCrops(bk.id)}
const patchEx=(id,ex,d)=>shelfTx('readwrite',s=>{let r=s('partes').get(exKey(id,ex));r.onsuccess=()=>{if(r.result)s('partes').put({...r.result,...d},exKey(id,ex))}})
// A resposta impressa serve quando é a do motor, dá mate, ganha com folga ou fica a até 0,6 peão da melhor.
async function goodAnswer(x,l){let u=x.nos[x.main[0]].uci;if(l.pv[0]===u)return true;let [b]=await askEngine(x.fen,{moves:[u]});return !!b&&(b.mate!=null?b.mate>0:l.mate>0?b.cp>=300:b.cp>=300||l.mate<0||b.cp>=l.cp-60)}
async function engineLook(id,x){
if(!x.fen||positionProblem(x.fen))return null
if(!x.motor){let [l]=await askEngine(x.fen);if(!l)return null;x.motor={...l,ok:!!x.mate&&l.mate>0&&l.mate<=x.mate};if((x.teste||x.ia)&&x.main?.length)x.motor.livro=await goodAnswer(x,l);await patchEx(id,x.id,{motor:x.motor})}
return x.motor}
const exToEngine=x=>!x.motor&&!!x.fen&&(exState(x)==='conferir'||!!x.teste&&exState(x)==='pronto')
async function checkAllEngine(){
let me=bk,l=me.l.filter(exToEngine),i=0;if(me.roda)return;me.roda=true
for(let x of l){if(bk!==me||!bkOpen('exercicios'))return;let el=$('#bkEngAll');if(el)el.textContent=t('Motor: |Motor: |Engine: ')+(++i)+' / '+l.length;try{await engineLook(me.id,x)}catch{break}}
if(bk!==me||!bkOpen('exercicios'))return
let ok=me.l.filter(x=>x.motor?.ok).length,ts=me.l.filter(x=>x.motor&&x.motor.livro!==undefined),tb=ts.filter(x=>x.motor.livro).length;await openExercises(me.id,'conferir');toast(ts.length?t('Testes em que o motor concorda com o livro: |Tests en los que el motor coincide con el libro: |Tests where the engine agrees with the book: |Тесты, где движок согласен с книгой: ')+tb+' / '+ts.length:t('Mates anunciados no livro e confirmados pelo motor: |Mates anunciados en el libro y confirmados por el motor: |Mates announced in the book and confirmed by the engine: ')+ok)}

// ---------- Conferência: o recorte da página ao lado do tabuleiro
function readerReturn(){
if(bk?.view!=='ler')return bk?.view==='confere'?bk.reader:null
let offsets=[]
for(let el=$('.bkText');el;el=el.parentElement)offsets.push(el.scrollTop)
return {state:bk,offsets,y:window.scrollY}
}
// Usa a legenda da mesma coluna, ou o parágrafo ao lado da figura na página.
function exampleText(page,x){
if(!page||!x.caixa)return ''
let [a,b,w,h]=x.caixa,rows=page.linhas.filter(l=>l.y<page.h*.95&&l.y>page.h*.06&&!/^\s*\d+(?:\s+\d+)*\s*$/.test(l.s))
let beside=rows.filter(l=>l.y>=b&&l.y<b+h&& (l.x>=a+w-6||l.x2<=a+6))
let above=rows.filter(l=>l.y<b&&l.y>=b-h*.6&&Math.min(l.x2,a+w)-Math.max(l.x,a)>0&&l.x2-l.x<w*1.8)
let other=page.diags.some(d=>Math.abs(d.y-b)<h*.35&&Math.abs(d.x-a)>w*.6)
let selected=other&&above.length?above:beside.length?beside:rows.filter(l=>l.y>=b-h*.75&&l.y<b||l.y>b+h&&l.y<b+h*1.55)
return selected.map(l=>l.s).join(' ').replace(/(\p{Ll})-\s+(\p{Ll})/gu,'$1$2').trim()}
function exampleStep(x,list){
let peers=list.filter(y=>y.pag===x.pag&&y.exemplo),idx=peers.indexOf(x)
for(let [first,last] of [[x,peers[idx+1]],[peers[idx-1],x]]){
if(!first||!last)continue
for(let color of ['w','b'])try{
let c=new Chess(first.placement+' '+color+' - - 0 1')
let move=c.moves({verbose:true}).find(m=>m.after.split(' ')[0]===last.placement)
if(move)return (first===x?t('Antes de |Antes de |Before |До хода '):t('Depois de |Después de |After |После хода '))+formatMove(move.san,color)
}catch{}}
return ''}
const favText=x=>x.favoriteV1?'★ '+t('Remover dos favoritos|Quitar de favoritos|Remove from favorites|Убрать из избранного'):'☆ '+t('Favoritar|Añadir a favoritos|Add to favorites|В избранное')
async function openCheck(id,ex,f){
let reader=readerReturn(),shelfReturn=['estante','confere'].includes(bk.view)?bk.shelfReturn:null
let b=await shelfGet('livros',id).catch(()=>null),l=b?await exOf(id):[],x=l.find(i=>i.id===ex);if(!x)return openExercises(id)
await openAll(id,l)
let k=exState(x),img=await shelfGet('partes',cropKey(id,ex)).catch(()=>null);f=f&&EX_VIEWS[f]?.(x)?f:EX_VIEWS.conferir(x)?'conferir':'todos'
let illustrative=k==='exemplo',caption=illustrative?exampleText(await shelfGet('partes',pageKey(id,x.pag)),x):'',step=illustrative?exampleStep(x,l):''
if(!bkOpen())return
let fila=l.filter(EX_VIEWS[f]),at=fila.indexOf(x),me=bk={view:'confere',reader,shelfReturn,id,b,l,x,ex,f,fila,vira:false},good=!!x.fen&&!positionProblem(x.fen)
let w=whyWords(),why=[...new Set(x.motivos||[])].map(m=>w[m]||t('A posição não é possível.|La posición no es posible.|The position is not possible.')),sol=x.main?.length?x.main:null,tab=(a,on,s)=>'<button '+a+' aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+s+'</button>'
let state=illustrative?(step?'<h4>'+esc(step)+'</h4>':'')+(caption?'<p class="bkP">'+esc(caption)+'</p>':'')+'<p class="mut">'+t('Exemplo do texto. Não exige correção nem entra no treino.|Ejemplo del texto. No requiere corrección ni entra en el entrenamiento.|Illustration from the text. No correction needed. Excluded from practice.|Пример из текста. Исправлять не нужно. В тренировку не входит.')+'</p>':x.user?.ok?'<p>'+t('Você confirmou esta posição.|Confirmaste esta posición.|You confirmed this position.')+'</p>':x.prova==='solucao'?'<p>'+t('A solução impressa roda inteira a partir daqui.|La solución impresa funciona completa desde aquí.|The printed solution plays out fully from here.')+'</p>':x.prova==='partida'?'<p>'+t('É uma posição de uma partida deste livro.|Es una posición de una partida de este libro.|This position is from a game in this book.')+'</p>':'<ul class="bkWhy">'+why.map(s=>'<li>'+s+'</li>').join('')+'</ul>'
state+=famousButton(x)
let acts=illustrative?'':x.tipo==='posicao'?(x.no>=0?'<div class="bkActs"><button class="main" data-bk="ler" data-id="'+id+'" data-cap="'+ +x.cap+'" data-no="'+ +x.no+'">'+ico('book')+t('Ver na partida|Ver en la partida|See it in the game')+'</button></div>':''):
'<div class="bkTabs" role="group" aria-label="'+t('Quem joga|Quién juega|Side to move')+'">'+['w','b'].map(c=>tab('data-bk="vezEx" data-c="'+c+'"',c===x.vez,c==='w'?t('Brancas jogam|Juegan blancas|White to move'):t('Pretas jogam|Juegan negras|Black to move'))).join('')+'</div><div class="bkActs">'+(good&&!x.serie&&k!=='pronto'&&k!=='fora'?'<button class="main" data-bk="certo">'+t('Está certo|Está bien|It is right')+'</button>':'')+'<button data-bk="corrige">'+t('Corrigir|Corregir|Fix')+'</button>'+(k==='fora'?'<button data-bk="volta">'+t('Usar de novo|Usar de nuevo|Use again')+'</button>':'<button data-bk="ignora">'+t('Ignorar este exercício|Ignorar este ejercicio|Ignore this exercise')+'</button>')+'</div>'
bookSheet(esc(exName(x)),'<div class="bkRead bkCheck"><div class="bkSide"><div class="bkCg"></div><div class="bkActs"><button data-bk="favoriteEx" aria-pressed="'+!!x.favoriteV1+'">'+favText(x)+'</button><button data-bk="flipEx">'+ico('flip')+flipTitle()+'</button>'+(good&&!illustrative?'<button data-bk="jogarEx">'+ico('play')+t('Jogar contra o motor|Jugar contra el motor|Play the engine')+'</button>':'')+'</div></div><div class="bkText">'+
(isCrop(img)?'<figure class="bkCrop"><img src="'+img+'" alt="'+t('Diagrama na página do livro|Diagrama en la página del libro|Diagram on the book page')+'"><figcaption>'+t('Como está no livro|Como está en el libro|As printed in the book')+'</figcaption></figure>':'')+'<p><em class="bkTag '+k+'">'+exWord(k)+'</em></p>'+(x.ia?aiLabel():'')+(x.lido?'<p class="mut">'+t('A imagem do livro tem casas borradas. A posição foi completada com a partida impressa ao lado.|La imagen del libro tiene casillas borrosas. La posición se completó con la partida impresa al lado.|The book image has blurred squares. The position was completed from the game printed beside it.|На изображении есть нечитаемые поля. Позиция восстановлена по партии рядом.')+'</p>':'')+state+(x.conflito?'<p>Stockfish · '+lineText(x.conflito.fen,x.conflito.best.pv,3)+' ('+engineNote(x.conflito.best,x.conflito.fen)+')</p>':'')+(x.serie?'<p>'+esc(x.sol)+(x.falha&&x.falha!==x.sol?' · <b>'+esc(x.falha)+'</b>':'')+'</p>':'')+acts+(!illustrative&&k!=='pronto'&&x.tipo!=='posicao'?'<div class="bkActs">'+aiButton('iaFoto',photoLabel())+'</div>':'')+'<div id="bkAi" aria-live="polite"></div><div id="bkEng" aria-live="polite"></div>'+
(sol?'<h4>'+(illustrative?t('Linha do exemplo|Línea del ejemplo|Example line|Вариант из примера'):t('Solução lida|Solución leída|Solution found'))+(x.pagSol&&x.pagSol!==x.pag?' ('+pageWord()+ +x.pagSol+')':'')+'</h4><p class="bkP">'+lineText(beforeFen(x,sol[0]),sol.map(i=>x.nos[i].uci),40)+'</p>':'')+(!illustrative&&x.texto?'<details class="bkPick"><summary>'+t('Texto do livro perto do diagrama|Texto del libro cerca del diagrama|Book text near the diagram')+'</summary><p class="bkP">'+esc(x.texto)+'</p></details>':'')+
colBox(x)+'<details class="exMemo"><summary>✎ '+t('Minha anotação|Mi nota|My note|Моя заметка')+'</summary><textarea rows="4" maxlength="4000" aria-label="'+t('Minha anotação|Mi nota|My note|Моя заметка')+'"></textarea><button data-bk="saveMemo">'+t('Salvar anotação|Guardar nota|Save note|Сохранить заметку')+'</button><small role="status"></small></details>'+
'<div class="bkActs">'+[[-1,ico('left')+t('Anterior|Anterior|Previous')],[1,nextWord()+ico('right')]].map(([d,s])=>fila[at+d]?'<button data-bk="exercicio" data-ex="'+fila[at+d].id+'" data-f="'+esc(f)+'">'+s+'</button>':'').join('')+'</div></div></div>',reader?'retomarTexto':shelfReturn?'estante':'exercicios')
let memo=$('.exMemo textarea')
memo.value=x.noteV1||''
if(shelfReturn)$('.exMemo').open=true
memo.oninput=()=>{$('.exMemo small').textContent=memo.value===(x.noteV1||'')?'':t('Alterações não salvas|Cambios sin guardar|Unsaved changes|Изменения не сохранены')}
seatCheck();if(illustrative||x.serie&&!x.nos?.length)return
let m=null;try{m=await engineLook(id,x)}catch{}
if(bk!==me||!m||!bkOpen('confere'))return
let livro=sol&&x.nos[sol[0]].uci,o='<b>'+t('Motor: |Motor: |Engine: ')+'</b>'+lineText(x.fen,m.pv)+' ('+engineNote(m,x.fen)+')'
if(livro&&!x.conflito)o+=' '+(m.pv[0]===livro?t('Concorda com o livro.|Coincide con el libro.|It agrees with the book.'):t('O livro começa com outro lance. Compare os dois.|El libro empieza con otra jugada. Compara ambas.|The book starts with another move. Compare both.'))
if(x.mate)o+=' '+(m.ok?t('O motor confirma o mate em |El motor confirma el mate en |The engine confirms mate in ')+ +x.mate+'.':t('O livro anuncia mate em |El libro anuncia mate en |The book announces mate in ')+ +x.mate+t(', e o motor não achou. A leitura pode estar errada.|, y el motor no lo encontró. La lectura puede estar mal.|, and the engine did not find it. The reading may be wrong.'))
html('#bkEng','<p class="bkEngine">'+o+'</p>')}
function seatCheck(){
let x=bk.x,f=x.fen||(x.placement||'8/8/8/8/8/8/8/8')+' w - - 0 1',set={fen:f,orientation:bk.vira?'black':'white',movable:{free:false,color:undefined},draggable:{enabled:false},selectable:{enabled:false},premovable:{enabled:false},drawable:{enabled:false,visible:true}}
if(bkCg)bkCg.set(set);else bkCg=Chessground($('.bkCg'),set)
bkCg.setAutoShapes(x.user?.fen?[]:(x.duvidosas||[]).map(s=>({orig:s,brush:'yellow'})))}
async function decide(d){
let me=bk,x=me.x,nx=me.fila[me.fila.indexOf(x)+1]?.id;try{await patchEx(me.id,x.id,{user:{...x.user,...d}})}catch{return bookError()}
// Na fila de conferência segue para a próxima; fora dela, fica na mesma posição.
if(bk===me)me.f!=='conferir'?openCheck(me.id,x.id,me.f):nx?openCheck(me.id,nx,me.f):openExercises(me.id,me.f)}
// Posição nova (outro lado a jogar, ou corrigida no editor): a solução impressa é testada de novo.
async function setExFen(id,ex,fen,mudou){
let b=await shelfGet('livros',id),x=await shelfGet('partes',exKey(id,ex));if(!b||!x)return
let [placement,vez]=fen.split(' '),r=null;try{r=await askReader('confere',{placement,vez,sol:x.sol||x.texto||'',opt:b.opt,serie:x.serie,idioma:x.idioma})}catch{}
let motivos=r?r.motivos:['semSolucao'];if(!mudou&&!x.user?.fen&&x.duvidosas?.length)motivos=[...motivos,'casas']
let {motor,prova,...resto}=x,novo={...resto,tipo:'exercicio',fen,vez,nos:r?.nos||[],main:r?.main||[],motivos,sinal:motivos.length?'amarelo':'verde',user:{...x.user,ok:undefined,...(mudou||x.user?.fen?{fen:true}:{})}};if(!motivos.length)novo.prova='solucao'
if(x.serie){delete novo.falha;delete novo.conflito;await verifySeries({exercicios:[novo]},b,true)}
await shelfPut('partes',exKey(id,ex),novo)}
function fixExercise(){
let me=bk,x=me.x,f=x.fen||(/k/.test(x.placement)&&/K/.test(x.placement)?x.placement:'4k3/8/8/8/8/8/8/4K3')+' w - - 0 1',img=$('.bkCrop img')?.src
me.volta=true;closePage();openFree({side:me.vira?'b':'w'});openEditor(f,!!me.vira);editing.livro={id:me.id,ex:x.id,img:isCrop(img)?img:''};render()}
async function doneEditor(fen){
let {id,ex}=editing.livro;closeEditor();if(fen)try{await setExFen(id,ex,fen,true)}catch{bookError()}
leaveForHome();arrive('livros')}
// Final jogado contra o motor: no fim, compara com o que o livro diz.
const bookSays=s=>/(?:white|brancas|blancas)[^.]{0,40}(?:\bwins?\b|winning|ganham|vencem|ganan)/i.test(s)?'1-0':/(?:black|pretas|negras)[^.]{0,40}(?:\bwins?\b|winning|ganham|vencem|ganan)/i.test(s)?'0-1':/\bdraws?\b|\bdrawn\b|empat|tablas/i.test(s)?'1/2-1/2':''
function playExercise(){let me=bk,x=me.x;me.volta=true;closePage();openFree({fen:x.fen,side:x.vez||'w'});free.livro={diz:bookSays((x.antes||'')+' '+(x.texto||''))};chooseMatch()}
function bookVerdict(c){
let d=free?.livro;if(!d)return ''
let r=c.isCheckmate()?c.turn()==='w'?'0-1':'1-0':'1/2-1/2'
return '<p>'+(d.diz?t('O texto do livro fala em |El texto del libro habla de |The book text mentions ')+d.diz+'. '+t('Aqui terminou |Aquí terminó |Here it ended ')+r+'.':t('Resultado: |Resultado: |Result: ')+r+'.')+'</p>'}
const bookReturn=()=>free?.livro?'<button id="bkReturn">'+ico('book')+t('Voltar ao livro|Volver al libro|Back to the book')+'</button>':''

// ---------- Treinar posições, ciclos e cartões
function validDrill(x){
if(!x.main?.length)return false
if(!x.motor?.livro||x.motivos?.length||x.duvidosas?.length)return false
if(!x.fen||!x.user?.fen&&x.placement&&x.placement!==x.fen.split(' ')[0])return false
try{
let game=new Chess(x.fen),parent=-1
if(x.vez&&game.turn()!==x.vez)return false
for(let k of x.main){
let node=x.nos[k]
if(node.pai!==parent||game.move(node.uci).san!==node.san||game.fen()!==node.fen)return false
parent=k}
return true
}catch{return false}}
async function loadEx(id,key){
let card=key[0]==='c',x=await shelfGet('partes',exKey(id,card?key.slice(1):key)).catch(()=>null);if(!x?.fen)return null
if(card)return {card:true,x,fen:x.fen,nos:[],main:[],f:new Map()}
if(!x.serie&&!x.fonte&&!x.ia&&x.tipo==='exercicio')x=(await exOf(id)).find(a=>a.id===x.id)
if(!x||exState(x)!=='pronto')return null
let P={ex:x,fen:x.fen,nos:x.nos||[],main:x.main||[],vez:x.vez||'w'}
if(!P.main.length){// confirmada pela pessoa, sem solução impressa: o motor responde, e a tela diz isso
let [l]=await askEngine(x.fen,{depth:16}).catch(()=>[]);if(!l)return null
let c=new Chess(x.fen);P.motor=true;P.nos=l.pv.slice(0,l.mate>0?l.mate*2-1:1).map((u,i)=>{let m=c.move(u);return {uci:m.lan,san:m.san,fen:c.fen(),pai:i-1}});P.main=P.nos.map((_,i)=>i)}
P.f=filhos(P.nos);return P}
async function practiceEx(ciclo){
let me=bk,b=me.b,cards=(await shelfGet('cartoes',me.id).catch(()=>null))?.c||{},today=dayKey(),l=me.l.filter(x=>selectionReady(x,me.f)),due=x=>cards[cardKey(x.id,x.fen)]?.due||''
if(bk!==me||!l.length)return
if(ciclo){let c=b.ciclos||={n:1,feitos:[],ok:0,ms:0,hist:[]},resta=l.filter(x=>!c.feitos.includes(x.id));if(!resta.length){closeCycle(b,l.length);resta=l}
try{await shelfPut('livros',b.id,b)}catch{return bookError()}
return startBookDrill({tipo:'ciclo',id:me.id,nome:t('Ciclo |Ciclo |Cycle ')+c.n,total:l.length,fila:resta.map(x=>({id:me.id,cap:x.id}))})}
// primeiro o que vence hoje, depois o que ainda não foi visto, por fim o que está em dia
let rank=x=>{let d=due(x);return d?d<=today?'0'+d:'2'+d:'1'};l.sort((a,b)=>rank(a).localeCompare(rank(b)))
startBookDrill({tipo:'exercicios',id:me.id,f:me.f,nome:exViewName(me.f),fila:l.slice(0,BOOK_LIMITS.round).map(x=>({id:me.id,cap:x.id}))})}
function closeCycle(b,total){let c=b.ciclos;c.hist.push({n:c.n,ok:c.ok,ms:c.ms,total});c.hist=c.hist.slice(-12);c.n++;c.feitos=[];c.ok=c.ms=0}
async function cycleDone(id,ex,ok,ms,total){try{let b=await shelfGet('livros',id),c=b?.ciclos;if(!c)return;c.feitos.push(ex);if(ok)c.ok++;c.ms+=Math.min(ms,300000);if(c.feitos.length>=total)closeCycle(b,total);await shelfPut('livros',id,b)}catch{bookError()}}
async function practiceCards(){
let me=bk,cards=(await shelfGet('cartoes',me.id).catch(()=>null))?.c||{},today=dayKey(),due=x=>cards[cardKey('c'+x.id,x.fen)]?.due||today
let l=me.l.filter(isCard).sort((a,b)=>due(a).localeCompare(due(b))).slice(0,BOOK_LIMITS.round);if(bk===me&&l.length)startBookDrill({tipo:'ideias',id:me.id,nome:t('Cartões de ideias|Tarjetas de ideas|Idea cards'),fila:l.map(x=>({id:me.id,cap:'c'+x.id}))})}
function drawCard(){
let me=bk,x=me.P.x;bookBoard(me.P.fen,{})
html('#bkSay','<p class="mut">'+(me.at+1)+' / '+me.fila.length+'</p>'+(me.feito?'<h3>'+(x.ia?t('A ideia, segundo a IA|La idea, según la IA|The idea, as told by AI|Идея в пересказе ИИ'):t('O que o autor diz|Lo que dice el autor|What the author says'))+'</h3><p class="bkP">'+esc(x.texto)+'</p><p class="mut">'+t('Página |Página |Page ')+ +x.pag+'</p><div class="bkActs"><button class="main" data-bk="lembrei">'+t('Lembrei|Lo recordé|I remembered')+'</button><button data-bk="esqueci">'+t('Não lembrei|No lo recordé|I did not')+'</button>'+aiButton('iaCartao',t('Em outras palavras|En otras palabras|In other words'))+'</div><div id="bkAi" aria-live="polite"></div>':'<h3>'+t('Qual é a ideia desta posição?|¿Cuál es la idea de esta posición?|What is the idea of this position?')+'</h3><p>'+t('Responda de cabeça. Depois veja o texto do autor.|Responde mentalmente. Después mira el texto del autor.|Answer in your head. Then see the author’s text.')+'</p><div class="bkActs"><button class="main" data-bk="virar">'+t('Ver o texto|Ver el texto|Show the text')+'</button></div>'))}
function cardAnswer(ok){let me=bk,it=me.fila[me.at],fen=me.P.fen;if(!me.feito||!me.P.card)return;me.feitos++;if(ok)me.certos++;logTry('livro',it.id+'|'+cardKey(it.cap,fen),ok,null,'outro',fen);me.salva=(me.salva||Promise.resolve()).then(()=>markCard(it.id,cardKey(it.cap,fen),ok));me.at++;nextBookDrill()}
// Próximo lance da mesma solução, com a resposta do adversário no meio. Falso quando acabou.
function nextStep(){
let me=bk,i=me.P.main.indexOf(me.k),nx=me.P.main[i+2];if(nx==null||i>=8)return false
let n=me.P.nos[me.k];bookSound(n.san);me.trava=true;bookBoard(n.fen,{last:squaresOfMove(n.uci)});html('#bkSay','<h3>'+formatMove(n.san,me.vez)+'</h3><p>'+t('Isso. A solução continua.|Eso es. La solución continúa.|Yes. The solution goes on.')+'</p>')
setTimeout(()=>{if(bk!==me||!bkOpen('treino'))return;me.trava=false;me.k=nx;me.fen=beforeFen(me.P,nx);me.aviso='';me.dica=false;drawBookDrill()},800);return true}
const solutionBox=P=>{let x=P.ex;return '<p class="bkP"><b>'+(P.motor?t('Linha do motor: |Línea del motor: |Engine line: '):t('Solução do livro: |Solución del libro: |Book solution: '))+'</b>'+lineText(P.fen,P.main.map(k=>P.nos[k].uci),40)+'</p>'+(P.motor?'<p class="mut">'+t('Não consegui ler a solução deste exercício no livro.|No pude leer la solución de este ejercicio en el libro.|The solution of this exercise could not be read from the book.')+'</p>':'')+(x.texto?'<details class="bkPick"><summary>'+t('Texto do autor|Texto del autor|Author’s text')+' · '+pageWord()+ +x.pag+'</summary><p class="bkP">'+esc(x.texto)+'</p></details>':'')}
function exportEx(tipo){
let l=bk.l.filter(x=>EX_VIEWS.pronto(x)||tipo!=='fen'&&x.noteV1&&x.fen&&!positionProblem(x.fen)),nome=bk.b.nome.replace(/[\\/:*?"<>|]/g,'')
if(tipo==='fen')return download(l.map(x=>x.fen).join('\n')+'\n',nome+'-FEN.txt')
download(l.map(x=>paraPGN({cab:{Event:bk.b.nome,White:exName(x),Black:'?'},fen:x.fen,nos:EX_VIEWS.pronto(x)?x.nos||[]:[],intro:x.noteV1||''})).join('\n'),nome+'-'+t('exercicios|ejercicios|exercises')+'.pgn')}
Object.assign(BOOK_ACTS,{
async saveMemo(){
let me=bk,x=me.x,field=$('.exMemo textarea'),status=$('.exMemo small'),button=$('[data-bk=saveMemo]'),value=field.value
button.disabled=true
try{
let written=false
await shelfTx('readwrite',s=>{
let parts=s('partes'),k=exKey(me.id,x.id),req=parts.get(k)
req.onsuccess=()=>{
let saved=req.result
if(!saved||saved.noteV1!==x.noteV1)return
parts.put({...saved,noteV1:value},k);written=true}})
if(!written){status.textContent=t('Anotação alterada em outra aba. Reabra a posição.|Nota modificada en otra pestaña. Abre la posición de nuevo.|Note changed in another tab. Reopen the position.|Заметка изменена в другой вкладке. Откройте позицию заново.');return}
x.noteV1=value
if(field.value===value)status.textContent=t('Anotação salva|Nota guardada|Note saved|Заметка сохранена')
}catch{status.textContent=t('Erro ao salvar|Error al guardar|Could not save|Ошибка сохранения')}
finally{button.disabled=false}},
async favoriteEx(){
let me=bk,x=me.x,button=$('[data-bk=favoriteEx]'),value=!x.favoriteV1
button.disabled=true
try{
await patchEx(me.id,x.id,{favoriteV1:value})
x.favoriteV1=value
button.textContent=favText(x);button.setAttribute('aria-pressed',String(value))
}catch{button.textContent=t('Falha ao salvar. Tentar de novo|Error al guardar. Reintentar|Save failed. Retry|Ошибка записи. Повторить')}
finally{button.disabled=false}},
shelfNote:d=>openCheck(d.id,d.ex,'notas'),retomarTexto:()=>showReading(bk.reader),exercicios:d=>openExercises(d.id||bk.id,d.f||bk.f),maisEx(){bk.mostra+=120;drawGrid()},exercicio:d=>openCheck(bk.id,d.ex,d.f||bk.f),
filtro(d){bk.mostra=60;bk.f=d.f;for(let b of document.querySelectorAll('[data-bk=filtro]')){let on=b.dataset.f===d.f;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}drawGrid()},
conferir(){let x=bk.l.find(EX_VIEWS.conferir);if(x)openCheck(bk.id,x.id,'conferir')},motorTodos:checkAllEngine,treinarEx:()=>practiceEx(false),ciclo:()=>practiceEx(true),cartoes:practiceCards,exPgn:()=>exportEx('pgn'),exFen:()=>exportEx('fen'),
flipEx(){bk.vira=!bk.vira;seatCheck()},jogarEx:playExercise,certo:()=>decide({ok:true,fora:undefined}),ignora:()=>decide({fora:true,ok:undefined}),volta:()=>decide({fora:undefined}),corrige:fixExercise,
async vezEx(d){let me=bk,x=me.x;if(d.c===x.vez)return;let f=tidyFen([(x.fen||x.placement||'8/8/8/8/8/8/8/8').split(' ')[0],d.c,'KQkq','-','0','1'].join(' ')),e=positionProblem(f);if(e)return toast(e);try{await setExFen(me.id,x.id,f,false)}catch{return bookError()}if(bk===me)openCheck(me.id,x.id,me.f)},
virar(){if(bk.P?.card&&!bk.feito){bk.feito=true;drawCard()}},lembrei:()=>cardAnswer(true),esqueci:()=>cardAnswer(false),errado(){let it=bk.fila[bk.at];openCheck(it.id,bk.P.ex.id)}})
document.addEventListener('click',e=>{if(e.target.closest('#bkReturn')){closeMatch();leaveForHome();arrive('livros')}})
