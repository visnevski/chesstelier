// ---------- Memória de posições: olhar, esconder e remontar no tabuleiro vazio. Fica dentro da Visão tática.
const MEM={round:5,men:[6,10,16,32],look:[5,10,20],packs:['final','peoes','torres','promocao','garfo','cravada','defesa','desvio']}
const memTitle=()=>t('Remontar a posição|Rearmar la posición|Rebuild the position|Восстановить позицию')
let mem=null,memTick=0
function memPrefs(){let x={};try{x=JSON.parse(kept('paw.memoria'))||{}}catch{}return {men:MEM.men.includes(x.men)?x.men:10,look:MEM.look.includes(x.look)?x.look:10,best:x.best&&typeof x.best==='object'?x.best:{}}}
const memSave=x=>keep('paw.memoria',JSON.stringify(x)),memGone=m=>mem!==m||away('visao')
const memPiece={k:'Rei|Rey|King|Король',q:'Dama|Dama|Queen|Ферзь',r:'Torre|Torre|Rook|Ладья',b:'Bispo|Alfil|Bishop|Слон',n:'Cavalo|Caballo|Knight|Конь',p:'Peão|Peón|Pawn|Пешка'}
function openMemory(){
visDrop();let x=memPrefs(),best=x.best[x.men+'|'+x.look],pick=(k,list,f)=>'<div class="modes" role="group">'+list.map(n=>'<button data-mem="'+k+'" data-n="'+n+'" aria-pressed="'+(x[k]===n)+'">'+f(n)+'</button>').join('')+'</div>'
sheet('visao',memTitle(),'<div class="visHome"><div class="row"><button data-vis="casa">← '+visTitle()+'</button></div><p>'+t('Olhe a posição, espere ela sumir e ponha as peças de volta. Posições de partidas reais.|Mira la posición, espera a que desaparezca y vuelve a poner las piezas. Posiciones de partidas reales.|Look at the position, wait until it disappears, and put the pieces back. Positions come from real games.|Посмотрите на позицию, дождитесь, пока она исчезнет, и расставьте фигуры снова. Позиции из реальных партий.')+'</p><h4>'+t('Quantas peças|Cuántas piezas|How many pieces|Сколько фигур')+'</h4>'+pick('men',MEM.men,n=>n===32?t('qualquer número|cualquier número|any number|любое число'):t('até |hasta |up to |до ')+n)+'<h4>'+t('Tempo para olhar|Tiempo para mirar|Time to look|Время на просмотр')+'</h4>'+pick('look',MEM.look,n=>n+' s')+'<div class="row"><button class="main big" data-mem="ir">'+pzStartWord()+' · '+MEM.round+t(' posições| posiciones| positions| позиций')+'</button><span class="mut">'+(best!=null?t('Recorde: |Récord: |Best: |Рекорд: ')+best+'%':'')+'</span></div></div>')}
async function memFind(m){
for(let n=0;n<40&&mem===m;n++){let q=await prPack(m,MEM.packs[Math.floor(Math.random()*(m.men<=10?4:MEM.packs.length))]);if(!q)return null
m.used.add(q.id);let c=new Chess(q.fen);c.move(uciMove(q.line[0]));let want=memMap(c.fen());if(want.size<=m.men&&want.size>=Math.min(5,m.men))return {fen:c.fen(),want,me:c.turn()}}
return null}
async function memStart(){
let x=memPrefs();visDrop();let run=visRun;sheet('visao',memTitle(),pupWait());await pzLoad();if(away('visao')||run!==visRun)return
mem={men:x.men,look:x.look,at:0,got:0,all:0,used:new Set(),done:{}};begBoard(memTitle(),'memoria','visao','vis');$('.pzBar').insertAdjacentHTML('beforeend','<b id="visClock" class="clockRed" role="timer"></b>');memNext()}
async function memNext(){
let m=mem,q=null;clearInterval(memTick);m.phase='espera';begText('#begCount',(m.at+1)+' / '+MEM.round);begText('#begMsg','');html('#begActs','')
try{q=await memFind(m)}catch{}
if(memGone(m))return
if(!q){mem=null;return sheet('visao',memTitle(),'<p>'+t('Não achei posições agora. Confira a internet e tente de novo.|No encontré posiciones ahora. Revisa la conexión e inténtalo de nuevo.|No positions found right now. Check your connection and try again.|Позиций сейчас не найдено. Проверьте интернет и попробуйте ещё раз.')+'</p><button data-vis="memoria">'+backWord()+'</button>')}
Object.assign(m,{q,put:new Map(),hand:'P',phase:'olha'});let left=m.look
begText('#begSay',t('Memorize a posição: |Memoriza la posición: |Memorize the position: |Запомните позицию: ')+q.want.size+t(' peças.| piezas.| pieces.| фигур.'))
begDraw({fen:q.fen,me:q.me});begText('#visClock',left+' s','clockRed');memTick=setInterval(()=>{if(memGone(m)||m.phase!=='olha')return clearInterval(memTick);if(--left<=0)return memHide();begText('#visClock',left+' s','clockRed')},1000)
html('#begActs','<button class="main" data-mem="pronto">'+t('Já memorizei|Ya la memoricé|Got it|Запомнил')+'</button>')}
function memHide(){
let m=mem;clearInterval(memTick);m.phase='monta';m.since=window.performance.now();begText('#visClock','','clockRed');begText('#begSay',t('Escolha uma peça e toque na casa. Toque de novo para tirar.|Elige una pieza y toca la casilla. Toca de nuevo para quitarla.|Choose a piece and tap its square. Tap again to remove it.|Выберите фигуру и коснитесь поля. Коснитесь ещё раз, чтобы убрать.'))
html('#begActs','<div class="memHand" role="group" aria-label="'+t('Peças|Piezas|Pieces|Фигуры')+'">'+[...'KQRBNPkqrbnp'].map(p=>'<button data-mem="peca" data-n="'+p+'" aria-pressed="'+(p===m.hand)+'" aria-label="'+t(memPiece[p.toLowerCase()])+', '+colorWord(p===p.toUpperCase()?'w':'b')+'"><span class="cg-wrap mini"><piece class="'+side(p===p.toUpperCase()?'w':'b')+' '+{k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}[p.toLowerCase()]+'"></piece></span></button>').join('')+'</div><form id="memForm" class="row"><label>'+t('Ou digite a casa|O escribe la casilla|Or type the square|Или введите поле')+' <input id="memIn" maxlength="2" size="3" autocomplete="off" autocapitalize="none" spellcheck="false"></label></form><button class="main" data-mem="confere">'+t('Conferir|Comprobar|Check|Проверить')+'</button>');memDraw()}
const memCount=()=>begText('#begMsg',mem.put.size+' / '+mem.q.want.size)
function memDraw(){let m=mem;begDraw({fen:memFen(m.put),me:m.q.me});begCg.set({selected:undefined,selectable:{enabled:true},events:{select:memTap},blockTouchScroll:true});memCount()}
function memTap(k){let m=mem;if(!m||m.phase!=='monta')return;if(m.put.get(k)===m.hand)m.put.delete(k);else m.put.set(k,m.hand);setTimeout(()=>{if(mem===m&&m.phase==='monta')memDraw()})}
function memCheck(){
let m=mem,{right,wrong,miss,ok}=memScore(m.q.want,m.put);m.phase='fim';m.got+=Math.max(0,right.length-wrong.length);m.all+=m.q.want.size
logTry('visao','montar:'+m.q.fen,ok,window.performance.now()-m.since,'outro');begDraw({fen:m.q.fen,me:m.q.me});begCg.setAutoShapes([...right.map(s=>({orig:s,brush:'green'})),...wrong.map(s=>({orig:s,brush:'red'})),...miss.map(s=>({orig:s,brush:'yellow'}))])
begText('#begSay',t('A posição era esta.|La posición era esta.|This was the position.|Позиция была такой.'));begText('#begMsg',(ok?'✓ ':'')+t('Certas: |Correctas: |Right: |Верно: ')+right.length+' / '+m.q.want.size+(wrong.length?t('. Erradas, em vermelho: |. Mal puestas, en rojo: |. Wrong, in red: |. Неверно, красным: ')+wrong.length:'')+(miss.length?t('. Esquecidas, em amarelo: |. Olvidadas, en amarillo: |. Missing, in yellow: |. Забыто, жёлтым: ')+miss.length:'')+'.',ok?'ok':'no')
html('#begActs','<button class="main" data-mem="mais">'+(m.at+1<MEM.round?nextWord():t('Concluir|Terminar|Finish|Готово'))+'</button>');$('#begActs .main').focus({preventScroll:true})}
function memFinish(){
let m=mem,x=memPrefs(),key=m.men+'|'+m.look,pct=Math.round(100*m.got/m.all),record=pct>(x.best[key]??-1);if(record){x.best[key]=pct;memSave(x)}
visDrop();sheet('visao',memTitle(),'<div class="drillEnd"><p class="visScore"><b>'+m.got+' / '+m.all+'</b></p><p>'+t('Peças no lugar certo, menos as erradas: |Piezas en su sitio, menos las mal puestas: |Pieces in the right place, minus wrong ones: |Фигуры на своих местах минус неверные: ')+pct+'%'+(record&&pct?' · '+t('novo recorde|nuevo récord|new best|новый рекорд'):'')+'</p><button class="main" data-mem="ir">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-vis="memoria">'+backWord()+'</button></div>')}
document.addEventListener('submit',e=>{if(e.target.id!=='memForm')return;e.preventDefault();let k=$('#memIn').value.trim().toLowerCase();if(/^[a-h][1-8]$/.test(k)){$('#memIn').value='';memTap(k)}})
document.addEventListener('click',e=>{
let b=e.target.closest('[data-mem]');if(!b)return
let a=b.dataset.mem,n=b.dataset.n
if(a==='men'||a==='look'){memSave({...memPrefs(),[a]:+n});openMemory();return $('[data-mem="'+a+'"][data-n="'+n+'"]').focus({preventScroll:true})}
if(a==='ir')return memStart()
if(!mem)return
if(a==='pronto'&&mem.phase==='olha')return memHide()
if(a==='peca'){mem.hand=n;return document.querySelectorAll('[data-mem=peca]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
if(a==='confere'&&mem.phase==='monta')return memCheck()
if(a==='mais'&&mem.phase==='fim')return ++mem.at<MEM.round?memNext():memFinish()})
