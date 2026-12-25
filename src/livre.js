// ---------- Tabuleiro livre e editor de posição. Nada aqui entra no histórico, nas notas ou no treino.
const START=new Chess().fen(),freeKey='paw.free'
let free=null,editing=null
const freeTitle=()=>t('Tabuleiro livre|Tablero libre|Free board')
const editTitle=()=>t('Montar posição|Crear posición|Set up position')

// Motivo pelo qual a posição não pode ser analisada, ou vazio.
function positionProblem(fen){
let check=validateFen(fen),[rows,turn]=fen.split(' '),n={}
for(let x of rows)n[x]=(n[x]||0)+1
if(n.K!==1||n.k!==1)return t('Coloque um rei branco e um rei preto.|Coloca un rey blanco y un rey negro.|Place one white king and one black king.')
let ends=rows.split('/');if(/p/i.test(ends[0]+ends[7]))return t('Peões não podem ficar na primeira nem na última fileira.|Los peones no pueden estar en la primera ni en la última fila.|Pawns cannot stand on the first or last rank.')
for(let c of ['KQRBNP','kqrbnp']){
let has=k=>n[c['KQRBNP'.indexOf(k)]]||0,extra=Math.max(0,has('Q')-1)+Math.max(0,has('R')-2)+Math.max(0,has('B')-2)+Math.max(0,has('N')-2)
if(has('P')>8||extra>8-has('P'))return t('Há peças demais de uma cor para uma partida real.|Hay demasiadas piezas de un color para una partida real.|One side has more pieces than a real game allows.')}
if(!check.ok)return t('A posição não é válida.|La posición no es válida.|The position is not valid.')
let swapped=new Chess(rows+' '+(turn==='w'?'b':'w')+' - - 0 1')
if(swapped.inCheck())return t('Quem não tem a vez está em xeque. Troque a vez ou mova uma peça.|El bando que no mueve está en jaque. Cambia el turno o mueve una pieza.|The side not to move is in check. Change the turn or move a piece.')
return ''}
// Mantém só os roques possíveis com rei e torre nas casas de origem.
function tidyFen(fen){
let [rows,turn='w',castle='-',ep='-',half='0',full='1']=fen.trim().split(/\s+/),at=place=>{let r=rows.split('/')[8-place[1]]?.replace(/\d/g,d=>' '.repeat(d))||'';return r['abcdefgh'.indexOf(place[0])]}
castle=[['K','e1','h1'],['Q','e1','a1'],['k','e8','h8'],['q','e8','a8']].filter(([x,k,r])=>castle.includes(x)&&at(k)===(x<'a'?'K':'k')&&at(r)===(x<'a'?'R':'r')).map(x=>x[0]).join('')||'-'
return [rows,turn==='b'?'b':'w',castle,/^[a-h][36]$/.test(ep)?ep:'-',/^\d+$/.test(half)?half:'0',/^[1-9]\d*$/.test(full)?full:'1'].join(' ')}
function readBoardText(text){
text=text.trim()
if(/^([pnbrqk1-8]{1,8}\/){7}[pnbrqk1-8]{1,8}(\s|$)/i.test(text)){
let fen=tidyFen(text),problem=positionProblem(fen);if(problem)throw Error(problem)
return {fen,line:[]}}
let c=new Chess()
try{c.loadPgn(latinMoves(text).replace(/^\uFEFF/,'').replace(/\r/g,'').replace(/}\s*{/g,' '))}catch{throw Error(t('Não reconheci esse texto como FEN nem como PGN.|No reconocí ese texto como FEN ni como PGN.|That text is neither a FEN nor a PGN.'))}
let hist=c.history({verbose:true});if(!hist.length)throw Error(t('O PGN não tem lances.|El PGN no tiene jugadas.|The PGN has no moves.'))
return {fen:hist[0].before,line:hist.map(m=>m.lan)}}

// Troca a partida aberta por uma posição avulsa, sem varredura.
function blankGame(fen){
markPlace();cancelLookup();if(drill)leaveDrill();silence();closeMatch();endFree();stop();version++;clearPool()
game=[point(new Chess(fen))];moves=[];h={Result:'*'};me=null;identity={};book=0;opening='';original='';timed=example=legacy=false;rawAcc=savedRecord=null;stats=[];errors=[]
home=scanning=verifying=deepDone=failed=unverified=retried=false;plan=new Map();pendingDeep.clear();deepBuffer.clear();verified={};chosen=new Set();known.clear();cycle=null;extra=null
idx=0;tab=0;branch=[];attempt=lastAttempt=null;training=shown=wrong=solved=false
document.body.classList.remove('home','provisional');$('main section').append(graphCard)}
function endFree(){if(editing)closeEditor();endLesson();free=null;document.body.classList.remove('free')}
function openFree({fen=START,line=[],at=line.length,side:view}={}){
blankGame(fen)
let c=new Chess(fen)
free={fen,line:line.map(u=>{let m=c.move(u);return point(c,m)})}
branch=free.line.slice(0,at);flip=(view||'w')==='b';document.body.classList.add('free')
cg.redrawAll();render();window.scrollTo(0,0)}
function resumeFree(){
try{let x=JSON.parse(localStorage.getItem(freeKey));if(x&&!positionProblem(x.fen))return openFree(x)}catch{}
openFree()}
function restartFree(){version++;clearPool();scanning=verifying=failed=false;training=false;setTimeout(()=>{if(free&&!home)render()})}
// Voltar na linha não a apaga; jogar um lance diferente recomeça dali.
function syncFree(){
if(!free||match)return
if(!branch.every((p,i)=>free.line[i]?.m.lan===p.m.lan))free.line=branch.slice()
else branch.forEach((p,i)=>free.line[i]=p)
keep(freeKey,JSON.stringify({fen:free.fen,line:free.line.map(p=>p.m.lan),at:branch.length,side:flip?'b':'w'}))}
function freeGo(n){
raceEnd(false);let old=branch.length;n=Math.max(0,Math.min(free.line.length,n))
stop();branch=free.line.slice(0,n);render();if(old!==n&&n)moveFeedback(cur(),{jump:Math.abs(n-old)>1})}
const freeWaiting=()=>!!transfer&&transfer.loaded>0&&transfer.loaded<transfer.total&&window.performance.now()-transfer.start>700
function freeDownload(){let s=$('#freeStatus');if(s&&!failed){s.hidden=!freeWaiting();if(freeWaiting())s.textContent=downloadText()}}
const freeNav=n=>freeGo([0,branch.length-1,branch.length,branch.length+1,free.line.length][n])
function freeMoves(){
let out=''
free.line.forEach((p,i)=>{let no=p.m.before.split(' ')[5];out+=(p.m.color==='w'?'<small>'+no+'.</small>':i?'':'<small>'+no+'…</small>')+'<button data-free="'+(i+1)+'" class="'+(branch.length===i+1?'on':'')+'">'+formatMove(p.m)+(p.grade?mark(p.grade.k):'')+'</button>'})
return out||'<p class="mut notice">'+t('Jogue pelos dois lados. Os lances aparecem aqui.|Juega con ambos bandos. Las jugadas aparecen aquí.|Play both sides. Moves appear here.')+'</p>'}
function freeView(){
html('.tabs','<b class="sp">'+freeTitle()+'</b>')
let old=$('.freeLine')?.scrollTop||0
html('#content','<div id="coach"></div><div id="engine"><div class="row" style="margin-bottom:6px"><i class="dot"></i><b>Stockfish 19.0.2'+(full?'':' Lite')+'</b><small id="d"></small><div class="sp"></div>'+linePicker()+'</div>'+lineControls()+'<button id="allMoves">'+allTitle()+'</button><button id="mapOpen">'+mapTitle()+'</button><button id="idealOpen">'+idTitle()+'</button><div id="lines"></div></div>'+'<small role="status" class="notice" id="freeStatus" '+(failed||freeWaiting()?'':'hidden')+'>'+(failed?statusText():freeWaiting()?downloadText():'')+'</small>'+'<div class="freeLine">'+freeMoves()+'</div><div class="row freeTools"><button id="freeText">FEN / PGN</button><button id="freeEdit">'+editTitle()+'</button><button id="fen">'+t('Copiar FEN|Copiar FEN|Copy FEN')+'</button><button id="playHere" '+(cur().end?'disabled':'')+'>'+t('Jogar contra o motor|Jugar contra el motor|Play the engine')+'</button><button id="freeClear" '+(free.line.length||free.fen!==START?'':'disabled')+'>'+t('Posição inicial|Posición inicial|Starting position')+'</button></div>')
$('.freeLine').scrollTop=old
coach()
drawNav(['first','left','right','last','flip'].map((n,i)=>'<button data-nav="'+[0,1,3,4,5][i]+'" title="'+t('Ir para o primeiro lance,Lance anterior,Próximo lance,Ir para o último lance,Virar tabuleiro|Ir a la primera jugada,Jugada anterior,Jugada siguiente,Ir a la última jugada,Girar tablero|Go to the first move,Previous move,Next move,Go to the last move,Flip board|К первому ходу,Предыдущий ход,Следующий ход,К последнему ходу,Перевернуть доску').split(',')[i]+'">'+ico(n)+(n==='flip'?'<span>'+t('Virar|Girar|Flip')+'</span>':'')+'</button>'+(i===1?playButtons():i===3?speedButton():'')).join(''))
html('.bottom','<button class="main" id="freeReview" '+(free.line.length?'':'disabled')+'>'+t('Analisar esta linha|Analizar esta línea|Review this line')+'</button>')
html('footer','← → Home End · '+t('Espaço|Espacio|Space|Пробел')+' · F &nbsp; · &nbsp; <button id="about">'+t('Sobre e licenças|Acerca de y licencias|About & licenses')+'</button>')
updateLive();$('.freeLine .on')?.scrollIntoView({block:'nearest'});talk()}
function textDialog(error='',value=''){
if(!$('#freeInput'))detail(t('Abrir FEN ou PGN|Abrir FEN o PGN|Open FEN or PGN'),'<textarea id="freeInput" rows="5" spellcheck="false" aria-label="FEN / PGN"></textarea><p id="freeError" role="alert"></p><button class="main" id="freeOpen">'+t('Abrir|Abrir|Open')+'</button>')
else if(!$('#details').open)showDetail()
$('#freeInput').value=value;$('#freeError').textContent=error;$('#freeInput').focus()}
function reviewFree(){
let c=new Chess(free.fen);for(let p of free.line)c.move(p.m.lan)
c.setHeader('Event','Chesstelier');c.setHeader('White',t('Brancas|Blancas|White'));c.setHeader('Black',t('Pretas|Negras|Black'))
enterGame({pgn:c.pgn(),site:'pgn',pick:'none',checked:true})}

// ---------- Editor
const editPieces=['K','Q','R','B','N','P'],roleOf={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
function openEditor(fen,black=false){
if(home)resumeFree()
flip=black
let [rows,turn,castle]=fen.split(' ');stop();hush();raceEnd(false);version++;clearPool()
editing={rows,turn,castle,tool:''};document.body.classList.add('editing');render()}
function closeEditor(){
editing=null;document.body.classList.remove('editing')
cg.set({movable:{free:false,color:undefined,events:{after:play}},draggable:{deleteOnDropOff:false},events:{select:undefined,change:undefined}})}
const editFen=()=>tidyFen([editing.rows,editing.turn,editing.castle,'-','0','1'].join(' '))
function editorBoard(){
let tool=editing.tool
cg.set({fen:editing.rows,orientation:flip?'black':'white',check:false,lastMove:undefined,selected:undefined,drawable:{shapes:[]},draggable:{deleteOnDropOff:true},
movable:{free:true,color:tool?undefined:'both',dests:undefined,events:{after:editorChanged}},
events:{change:editorChanged,select:sq=>{if(!editing?.tool)return
let now=cg.state.pieces.get(sq),put=editing.tool==='x'?undefined:{color:side(editing.tool<'a'?'w':'b'),role:roleOf[editing.tool.toLowerCase()]}
if(put&&now&&now.role===put.role&&now.color===put.color)put=undefined
cg.setPieces(new Map([[sq,put]]));editorChanged()}}});cg.setAutoShapes(shotShapes())}
function editorChanged(){if(!editing)return;editing.rows=cg.getFen();editorStatus()}
function editorStatus(){
let fen=editFen(),problem=positionProblem(fen);if(!$('#editStatus'))return
$('#editStatus').textContent=problem||t('Posição válida.|Posición válida.|Valid position.');$('#editStatus').classList.toggle('bad',!!problem);$('#editDone').disabled=!!problem;$('#editFen').value=fen
for(let b of document.querySelectorAll('[data-castle]')){let on=fen.split(' ')[2].includes(b.dataset.castle);b.disabled=!tidyFen([editing.rows,'w','KQkq','-','0','1'].join(' ')).split(' ')[2].includes(b.dataset.castle);b.setAttribute('aria-pressed',on);b.classList.toggle('on',on)}}
function editorView(){
let btn=(tool,body,label)=>'<button data-tool="'+tool+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(editing.tool===tool)+'" class="'+(editing.tool===tool?'on':'')+'">'+body+'</button>'
html('.tabs','<b class="sp">'+editTitle()+'</b>')
html('#content','<div id="editor">'+(editing.livro?'':shotBox())+(editing.livro?.img?'<figure class="bkCrop"><img src="'+editing.livro.img+'" alt="'+t('Diagrama na página do livro|Diagrama en la página del libro|Diagram on the book page')+'"></figure>':'')+'<p>'+t('Arraste as peças, ou escolha uma na lista e toque nas casas. Tocar de novo na mesma casa remove. Arrastar para fora também.|Arrastra las piezas, o elige una de la lista y toca las casillas. Tocar otra vez la misma casilla la quita. Arrastrar fuera también.|Drag pieces, or pick one from the list and tap squares. Tap the same square again to remove it. Dragging off the board removes it too.')+'</p>'+
['w','b'].map(c=>'<div class="palette">'+editPieces.map(p=>btn(c==='w'?p:p.toLowerCase(),'<span class="cg-wrap mini"><piece class="'+side(c)+' '+roleOf[p.toLowerCase()]+'"></piece></span>',pieceWord(p.toLowerCase())+' · '+colorWord(c))).join('')+'</div>').join('')+
'<div class="row">'+btn('',t('Mover|Mover|Move'),t('Mover peças|Mover piezas|Move pieces'))+btn('x',t('Borracha|Borrador|Eraser'),t('Remover peças|Quitar piezas|Remove pieces'))+'<button id="editStart">'+t('Posição inicial|Posición inicial|Starting position')+'</button><button id="editEmpty">'+t('Só os reis|Solo los reyes|Kings only')+'</button></div>'+
'<div class="row"><span>'+t('Vez|Turno|To move')+'</span>'+['w','b'].map(c=>'<button data-turn="'+c+'" aria-pressed="'+(editing.turn===c)+'" class="'+(editing.turn===c?'on':'')+'">'+colorWord(c)+'</button>').join('')+'</div><div class="row"><span>'+t('Roque|Enroque|Castling')+'</span>'+[['K','w','O-O'],['Q','w','O-O-O'],['k','b','O-O'],['q','b','O-O-O']].map(([k,c,s])=>'<button data-castle="'+k+'">'+colorWord(c)+' '+s+'</button>').join('')+'</div>'+
'<label>FEN<input id="editFen" spellcheck="false" autocomplete="off"></label><p id="editStatus" role="status"></p></div>')
$('#editor')?.insertAdjacentHTML('beforeend',editing.livro?'':'<div class="editLines">'+linePicker()+'<p class="mut">'+t('0 esconde as linhas e a avaliação ao analisar.|0 oculta las líneas y la evaluación al analizar.|0 hides the lines and the evaluation while analyzing.|0 скрывает линии и оценку при анализе.')+'</p></div>')
drawNav('<button id="editCancel">'+t('Cancelar|Cancelar|Cancel')+'</button><button class="main" id="editDone">'+(editing.livro?t('Usar esta posição|Usar esta posición|Use this position'):t('Analisar posição|Analizar posición|Analyze position'))+'</button><button class="flip" data-nav="5" title="'+flipTitle()+'">'+ico('flip')+'<span>'+t('Virar|Girar|Flip')+'</span></button>')
html('.bottom','');html('footer','');html('#badge','')
$('#editFen').onchange=e=>{let x=e.target.value;if(/^([pnbrqk1-8]{1,8}\/){7}[pnbrqk1-8]{1,8}(\s|$)/i.test(x.trim())){let [rows,turn,castle]=tidyFen(x).split(' ');Object.assign(editing,{rows,turn,castle});render()}else editorStatus()}
editorStatus()}
$('#details').addEventListener('close',()=>{if($('#freeInput'))html('#details','')})
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(b.id==='freeText')textDialog()
if(b.id==='freeOpen'){let text=$('#freeInput').value;try{let x=readBoardText(text);$('#details').close();openFree({...x,at:0})}catch(err){textDialog(err.message,text)}}
if(b.id==='freeEdit')openEditor(cur().fen)
if(b.id==='freeClear'&&free)openFree({side:flip?'b':'w'})
if(b.id==='freeReview'&&free?.line.length)reviewFree()
if(d.free&&free)freeGo(+d.free)
if(!editing)return
if(d.tool!=null){editing.tool=d.tool;render()}
if(d.turn){editing.turn=d.turn;render()}
if(d.castle){let k=d.castle,on=editFen().split(' ')[2].includes(k);editing.castle=on?editing.castle.replace(k,''):editing.castle.replace('-','')+k;editorStatus()}
if(b.id==='editStart'){let [rows,turn,castle]=START.split(' ');Object.assign(editing,{rows,turn,castle,print:null});render()}
if(b.id==='editEmpty'){Object.assign(editing,{rows:'4k3/8/8/8/8/8/8/4K3',castle:'-',print:null});render()}
if(b.id==='editCancel'){if(editing.livro)return doneEditor('');closeEditor();render()}
if(b.id==='editDone'){let fen=editFen(),view=flip?'b':'w';if(editing.livro){if(!positionProblem(fen))doneEditor(fen)}else if(!positionProblem(fen))openFree({fen,side:view})}})
