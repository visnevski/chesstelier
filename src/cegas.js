// ---------- Às cegas: partida contra o motor e aberturas de memória, com o lance digitado ou falado.
const blTitle=()=>t('Às cegas|A ciegas|Blindfold chess|Вслепую')
const BL_LEVEL={leve:{depth:4,near:220},medio:{depth:8,near:70},forte:{depth:14,near:0}},BL_PEEK=3
const blLevels=()=>({leve:t('Leve|Suave|Light|Лёгкий'),medio:t('Médio|Medio|Medium|Средний'),forte:t('Forte|Fuerte|Strong|Сильный')})
let bl=null,blRun=0,blEar=null,blPeek=0
function blPrefs(){let x={};try{x=JSON.parse(kept('paw.cegas'))||{}}catch{}return {side:['w','b','s'].includes(x.side)?x.side:'w',level:BL_LEVEL[x.level]?x.level:'leve',aloud:x.aloud!==false,size:x.size==='longa'?'longa':'curta',best:x.best&&typeof x.best==='object'?x.best:{}}}
const blSave=x=>keep('paw.cegas',JSON.stringify(x)),blSide=()=>{let s=blPrefs().side;return s==='s'?Math.random()<.5?'w':'b':s}
function blDrop(){blRun++;clearTimeout(blPeek);try{blEar?.abort()}catch{}blEar=null;if(bl)hush();bl=null;begDrop()}
const blEarType=()=>window.SpeechRecognition||window.webkitSpeechRecognition
function openBlind(){
blDrop();let x=blPrefs(),group=(k,l,name)=>'<div class="blPick"><span>'+name+'</span><div class="modes" role="group" aria-label="'+name+'">'+l.map(([v,n])=>'<button data-blset="'+k+':'+v+'" aria-pressed="'+(String(x[k])===v)+'" class="'+(String(x[k])===v?'on':'')+'">'+n+'</button>').join('')+'</div></div>'
let sides=[['w',colorWord('w')],['b',colorWord('b')],['s',t('Sorteio|Al azar|Random|Случайно')]]
sheet('cegas',blTitle(),'<p>'+t('Você não vê as peças. Digite ou fale o lance, e o app diz a resposta.|No ves las piezas. Escribe o di la jugada, y la app te dice la respuesta.|You cannot see the pieces. Type or say your move, and the app tells you the reply.|Фигур не видно. Введите или произнесите ход, и приложение назовёт ответ.')+'</p>'+
group('side',sides,t('Você joga de|Juegas con|You play|Вы играете за'))+group('aloud',[['true',t('Ler em voz alta|Leer en voz alta|Read aloud|Читать вслух')],['false',t('Só texto|Solo texto|Text only|Только текст')]],t('Lances do adversário|Jugadas del rival|Opponent moves|Ходы соперника'))+
'<h4>'+t('Partida contra o motor|Partida contra el motor|Game against the engine|Партия с движком')+'</h4>'+group('level',Object.entries(blLevels()),t('Força|Fuerza|Strength|Сила'))+'<p class="mut"><small>'+t('São três jeitos de limitar o motor, sem rating medido.|Son tres formas de limitar el motor, sin rating medido.|Three ways of limiting the engine, with no measured rating.|Три способа ограничить движок, рейтинг не измерен.')+'</small></p><button class="main big" data-bl="jogar">'+t('Começar partida|Empezar partida|Start game|Начать партию')+'</button>'+
'<h4>'+t('Aberturas de memória|Aperturas de memoria|Openings from memory|Дебюты по памяти')+'</h4><p>'+t('Leia a linha, esconda as peças e jogue o seu lado de cabeça.|Lee la línea, esconde las piezas y juega tu lado de memoria.|Read the line, hide the pieces and play your side from memory.|Изучите вариант, спрячьте фигуры и сыграйте свою сторону по памяти.')+'</p>'+group('size',[['curta',t('Curta, 4 a 7 lances|Corta, 4 a 7 jugadas|Short, 4 to 7 moves|Короткий, 4–7 ходов')],['longa',t('Longa, 15 a 25 lances|Larga, 15 a 25 jugadas|Long, 15 to 25 moves|Длинный, 15–25 ходов')]],t('Linha|Línea|Line|Вариант'))+'<button class="main big" data-bl="linha">'+t('Sortear uma linha|Sortear una línea|Draw a line|Выбрать вариант')+'</button>'+
(blEarType()?'<p class="mut"><small>'+t('O microfone é opcional. Ao usá-lo, o seu navegador pode enviar o áudio ao serviço de voz dele. O Chesstelier não grava nem recebe nada.|El micrófono es opcional. Al usarlo, tu navegador puede enviar el audio a su servicio de voz. Chesstelier no graba ni recibe nada.|The microphone is optional. When you use it, your browser may send the audio to its own speech service. Chesstelier records and receives nothing.|Микрофон необязателен. Браузер может отправлять звук в свой сервис распознавания. Chesstelier ничего не записывает и не получает.')+'</small></p>':''))}
const blName=m=>formatMove(m).replace(/<[^>]*>/g,'').trim()
function blBoard(title){
begBoard(title,'casa','cegas','bl')
$('#begMsg').insertAdjacentHTML('beforebegin','<form id="blForm" class="row" autocomplete="off"><input id="blIn" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60" placeholder="'+t('Seu lance: |Tu jugada: |Your move: |Ваш ход: ')+pieceLetters()[1]+'f3" aria-label="'+t('Digite o seu lance|Escribe tu jugada|Type your move|Введите ход')+'"><button class="main">'+t('Jogar|Jugar|Play|Ход')+'</button>'+(blEarType()?'<button type="button" data-bl="ouvir" aria-pressed="false">'+t('Falar|Hablar|Speak|Сказать')+'</button>':'')+'</form><p id="blLast" aria-live="polite"></p>')
$('#begActs').insertAdjacentHTML('afterend','<ol id="blMoves"></ol>');$('#blForm').onsubmit=e=>{e.preventDefault();let v=$('#blIn').value;blPlay(v)}}
// Tabuleiro vazio de propósito: nem a página guarda onde as peças estão.
function blDraw(show=false){let b=bl;if(!b||!begCg)return;begDraw(show?{c:b.c,me:b.me,last:b.last}:{fen:'8/8/8/8/8/8/8/8 w - - 0 1',me:b.me});b.shown=show}
function blList(){let h=bl.c.history({verbose:true}),o='';for(let i=0;i<h.length;i+=2)o+='<li>'+esc(blName(h[i]))+(h[i+1]?' '+esc(blName(h[i+1])):'')+'</li>';html('#blMoves',o);let e=$('#blMoves');e.scrollTop=e.scrollHeight}
function blSay(m){let b=bl,x=blName(m);begText('#blLast',colorWord(m.color)+': '+x);if(b.aloud){hush();say(x,true)}}
function blReady(){let i=$('#blIn');if(!i)return;i.value='';for(let e of document.querySelectorAll('#blForm input,#blForm button'))e.disabled=!!bl.over;if(!bl.over&&matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true})}
function blGame(){
let x=blPrefs();blDrop();bl={kind:'jogo',c:new Chess(),me:blSide(),level:x.level,aloud:x.aloud,peeks:0,over:false,busy:false,since:window.performance.now()}
blBoard(t('Partida às cegas|Partida a ciegas|Blindfold game|Партия вслепую'));begText('#begSay',t('Você joga de |Juegas con |You are |Вы играете за ')+colorWord(bl.me).toLowerCase()+'. '+t('As peças estão na posição inicial.|Las piezas están en la posición inicial.|The pieces are in their starting position.|Фигуры стоят в начальной позиции.'))
blDraw();blActs();blReady();if(bl.me==='b')blReply()}
function blActs(){let b=bl;html('#begActs',b.over?'<button class="main" data-bl="analisar">'+t('Analisar a partida|Analizar la partida|Analyze the game|Разобрать партию')+'</button><button data-bl="'+(b.kind==='jogo'?'jogar':'linha')+'">'+t('Outra|Otra|Another|Ещё')+'</button>':'<button data-bl="espiar">'+t('Espiar |Mirar |Peek |Подсмотреть ')+BL_PEEK+' s'+(b.peeks?' · '+b.peeks:'')+'</button><button data-bl="repetir">'+t('Repetir o último|Repetir la última|Repeat last move|Повторить ход')+'</button><button data-bl="'+(b.kind==='jogo'?'desistir':'mostrar')+'">'+(b.kind==='jogo'?t('Desistir|Rendirse|Resign|Сдаться'):t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход'))+'</button>')}
function blPlay(text){
let b=bl;if(!b||b.over||b.busy)return
let hits=readMove(text,b.c.moves({verbose:true}),lang,pieceLetters())
if(!hits.length)return begText('#begMsg',String(text).trim()?t('Não entendi ou o lance não é legal aqui: |No entendí o la jugada no es legal aquí: |Not understood, or not legal here: |Не понял, или ход невозможен: ')+String(text).trim().slice(0,60):t('Digite um lance, como |Escribe una jugada, como |Type a move, such as |Введите ход, например ')+pieceLetters()[1]+'f3.','no')
if(hits.length>1){begText('#begMsg',t('Qual deles?|¿Cuál de ellas?|Which one?|Какой из них?'));return $('#begMsg').insertAdjacentHTML('beforeend',' '+hits.map(m=>'<button data-blmove="'+m.lan+'">'+esc(blName(m))+'</button>').join(' '))}
if(b.kind==='linha')return blLinePlay(hits[0])
blMove(hits[0].lan);if(!blOver())blReply()}
function blMove(u){let b=bl,m=b.c.move(uciMove(u));b.last=[m.from,m.to];if(prefs.volume&&prefs.move)playSound(m.captured&&prefs.capture?'capture':'move',true);begText('#begMsg','');blList();blDraw();blReady();return m}
async function blReply(){
let b=bl,o=BL_LEVEL[b.level],u=null;b.busy=true;begText('#begMsg',t('O motor está pensando…|El motor está pensando…|The engine is thinking…|Движок думает…'))
try{let l=await askEngine(b.c.fen(),{depth:o.depth,multi:o.near?6:1}),top=l[0],ok=top.mate!=null?[top]:l.filter(x=>x.mate==null&&top.cp-x.cp<=o.near);u=ok[Math.floor(Math.random()*ok.length)].pv[0]}catch{}
if(bl!==b||away('cegas'))return
b.busy=false;if(!u){begText('#begMsg',t('O motor não respondeu. |El motor no respondió. |The engine did not answer. |Движок не ответил. '),'no');return $('#begMsg').insertAdjacentHTML('beforeend','<button data-bl="denovo">'+t('Tentar de novo|Reintentar|Try again|Повторить')+'</button>')}
blSay(blMove(u));blOver()}
function blOver(resign){
let b=bl,c=b.c;if(!resign&&!c.isGameOver())return false
b.over=true;b.resign=!!resign;let win=!resign&&c.isCheckmate()&&c.turn()!==b.me,draw=!resign&&!c.isCheckmate(),n=Math.ceil(c.history().length/2)
begText('#begMsg',(resign?t('Você desistiu.|Te rendiste.|You resigned.|Вы сдались.'):win?'✓ '+t('Mate! Você venceu sem ver as peças.|¡Mate! Ganaste sin ver las piezas.|Checkmate! You won without seeing the pieces.|Мат! Вы победили вслепую.'):draw?t('Empate.|Tablas.|Draw.|Ничья.'):t('Mate. O motor venceu.|Mate. Ganó el motor.|Checkmate. The engine won.|Мат. Победил движок.'))+' '+n+' '+t('lances, |jugadas, |moves, |ходов, ')+t('espiadas: |miradas: |peeks: |подсмотрено: ')+b.peeks+'.',win?'ok':'')
if(n>=5)logTry('cegas','partida:'+b.level,win||draw,window.performance.now()-b.since);blDraw(true);blActs();blReady();return true}
function blGo(){let b=bl,c=b.c,win=b.resign?(b.me==='w'?'b':'w'):c.isCheckmate()?(c.turn()==='w'?'b':'w'):null,set=(k,v)=>c.setHeader?c.setHeader(k,v):c.header(k,v),me=myName()||t('Você|Tú|You|Вы')
set('Event','Chesstelier · '+blTitle());set('Date',dayKey().replaceAll('-','.'));set('White',b.me==='w'?me:'Stockfish');set('Black',b.me==='b'?me:'Stockfish');set('Result',win?win==='w'?'1-0':'0-1':c.isGameOver()?'1/2-1/2':'*');let me_=b.me,pgn=c.pgn();blDrop();closePage();enterGame({pgn,site:'pgn',pick:me_,checked:true})}
// ---------- Aberturas de memória: curtas do catálogo de aberturas, longas do começo de partidas históricas.
async function blLine(){
let x=blPrefs();blDrop();let run=blRun;sheet('cegas',blTitle(),pupWait());let name,sans
if(x.size==='curta'){let l=Object.keys(eco).filter(k=>{let n=k.split(' ').length;return n>=8&&n<=14}),k=l[Math.floor(Math.random()*l.length)];name=translateOpening(eco[k].replace(/^[A-E]\d\d · /,''));sans=k.split(' ')}
else{let l=HIST.map(g=>[g,g.m.split(' ')]).filter(y=>y[1].length>=34),[g,m]=l[Math.floor(Math.random()*l.length)],n=Math.min(m.length-2,30+2*Math.floor(Math.random()*11));sans=m.slice(0,n);name=g.w+' × '+g.b+', '+g.y}
let c=new Chess(),line=[];try{for(let s of sans)line.push(c.move(s))}catch{}
if(run!==blRun||away('cegas'))return
bl={kind:'linha',name,line,at:0,see:0,me:blSide(),aloud:x.aloud,peeks:0,miss:0,tries:0,c:new Chess(),study:true};begBoard(name,'casa','cegas','bl')
begText('#begSay',t('Leia a linha com calma. Depois jogue de |Lee la línea con calma. Después juega con |Read the line at your own pace. Then play |Изучите вариант. Затем играйте за ')+colorWord(bl.me).toLowerCase()+t(', de memória.|, de memoria.| from memory.| по памяти.'))
$('#begActs').insertAdjacentHTML('afterend','<ol id="blMoves"></ol>');html('#begActs','<button data-bl="volta" aria-label="'+t('Anterior|Anterior|Previous|Назад')+'">‹</button><button data-bl="vai" aria-label="'+t('Próximo|Siguiente|Next|Вперёд')+'">›</button><button class="main" data-bl="memoria">'+t('Esconder e jogar|Esconder y jugar|Hide and play|Спрятать и играть')+'</button><button data-bl="linha">'+t('Outra linha|Otra línea|Another line|Другой вариант')+'</button>');blStudy(0)}
function blStudy(n){let b=bl,c=new Chess();b.see=Math.max(0,Math.min(b.line.length,n));for(let m of b.line.slice(0,b.see))c.move(uciMove(m.lan));begDraw({c,me:b.me,last:b.see?[b.line[b.see-1].from,b.line[b.see-1].to]:undefined})
let o='';for(let i=0;i<b.line.length;i+=2)o+='<li>'+[i,i+1].filter(j=>b.line[j]).map(j=>'<span class="'+(j===b.see-1?'on':'')+'">'+esc(blName(b.line[j]))+'</span>').join(' ')+'</li>';html('#blMoves',o)}
function blMemory(){let b=bl;b.study=false;b.since=window.performance.now();b.c=new Chess();blBoard(b.name);begText('#begSay',t('Jogue de |Juega con |Play |Играйте за ')+colorWord(b.me).toLowerCase()+t('. O outro lado responde sozinho.|. El otro lado responde solo.|. The other side replies by itself.|. Другая сторона отвечает сама.'));blDraw();blActs();blReady();blLineNext()}
function blLineNext(){
let b=bl,m=b.line[b.at];begText('#begCount',b.at+' / '+b.line.length)
if(!m){b.over=true;let mine=b.line.filter(x=>x.color===b.me).length,ok=mine-b.miss,x=blPrefs();x.best[x.size]=Math.max(x.best[x.size]||0,Math.round(100*ok/mine));blSave(x);logTry('cegas','linha:'+x.size,b.miss===0,window.performance.now()-b.since);begText('#begMsg',(b.miss?'':'✓ ')+t('Linha completa: |Línea completa: |Line complete: |Вариант пройден: ')+ok+' / '+mine+t(' de memória.| de memoria.| from memory.| по памяти.'),b.miss?'':'ok');blDraw(true);return blActs(),blReady()}
if(m.color!==b.me){let y=blMove(m.lan);b.at++;blSay(y);return blLineNext()}}
function blLinePlay(m){
let b=bl,want=b.line[b.at];if(m.lan===want.lan){b.tries=0;b.at++;blMove(m.lan);return blLineNext()}
if(!b.tries++)b.miss++;$('#blIn').select();begText('#begMsg',t('Não é o lance desta linha. |No es la jugada de esta línea. |Not the move in this line. |Это не ход варианта. ')+(b.tries>1?t('O certo é |La correcta es |It is |Правильно: ')+blName(want)+'.':t('Tente de novo.|Inténtalo otra vez.|Try again.|Попробуйте ещё.')),'no')}
// Voz: só escuta depois do toque e para sozinha.
function blListen(){
let R=blEarType(),b=$('[data-bl=ouvir]');if(!R||!bl||bl.over)return;if(blEar){try{blEar.stop()}catch{}return}
hush();let r=blEar=new R(),end=()=>{if(blEar===r)blEar=null;b.setAttribute('aria-pressed','false');b.textContent=t('Falar|Hablar|Speak|Сказать')};r.lang=locale();r.maxAlternatives=5;r.interimResults=false
r.onresult=e=>{let l=[...e.results[0]].map(x=>x.transcript),ok=l.find(x=>readMove(x,bl?.c.moves({verbose:true})||[],lang,pieceLetters()).length)||l[0];if(blEar!==r||!bl)return;$('#blIn').value=ok;blPlay(ok)}
r.onerror=e=>{if(bl&&e.error!=='aborted')begText('#begMsg',e.error==='not-allowed'?t('O microfone está bloqueado para este site. Digite o lance.|El micrófono está bloqueado para este sitio. Escribe la jugada.|The microphone is blocked for this site. Type the move.|Микрофон заблокирован для сайта. Введите ход.'):t('Não ouvi o lance. Tente de novo ou digite.|No oí la jugada. Inténtalo otra vez o escríbela.|I did not catch that. Try again or type it.|Не расслышал. Повторите или введите ход.'),'no');end()}
r.onend=end;b.setAttribute('aria-pressed','true');b.textContent=t('Ouvindo…|Escuchando…|Listening…|Слушаю…');try{r.start()}catch{end()}}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-bl],[data-blset],[data-blmove]');if(!b)return
let d=b.dataset,k=d.bl
if(d.blset){let [n,v]=d.blset.split(':'),x=blPrefs();x[n]=n==='aloud'?v==='true':v;blSave(x);openBlind();return $('[data-blset="'+d.blset+'"]').focus({preventScroll:true})}
if(d.blmove)return blPlay(d.blmove)
if(k==='casa')return openBlind()
if(k==='jogar')return blGame()
if(k==='linha')return blLine()
if(!bl)return
if(k==='volta')return blStudy(bl.see-1)
if(k==='vai')return blStudy(bl.see+1)
if(k==='memoria')return blMemory()
if(k==='ouvir')return blListen()
if(k==='denovo')return blReply()
if(k==='analisar')return blGo()
if(k==='repetir'){let m=bl.c.history({verbose:true}).at(-1);return m&&blSay(m)}
if(k==='desistir')return bl.busy||blOver(true)
if(k==='mostrar'){let w=bl.line[bl.at];if(!bl.tries++)bl.miss++;bl.tries=Math.max(2,bl.tries);return begText('#begMsg',t('O certo é |La correcta es |It is |Правильно: ')+blName(w)+'.','no')}
if(k==='espiar'&&!bl.shown){bl.peeks++;blDraw(true);blActs();clearTimeout(blPeek);let x=bl;blPeek=setTimeout(()=>{if(bl===x&&!x.over)blDraw()},BL_PEEK*1000)}})
