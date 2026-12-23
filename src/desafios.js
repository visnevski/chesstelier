// Desafios contra o Stockfish: a pessoa joga de brancas com o exército completo; o motor joga na força máxima, com menos peças ou com uma regra.
// sim = vezes em que um jogador simulado de força 1400 (motor limitado) cumpriu o objetivo, em 9 partidas: work/engine/desafios.cjs. hold = lances para aguentar.
const DS_MS=900,DS_EVENT='Chesstelier Stockfish challenge',DS=[
{id:'peoes',fen:'4k3/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',sim:9,n:'Só rei e peões|Solo rey y peones|King and pawns only|Только король и пешки'},
{id:'dama',fen:'3qk3/8/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',sim:8,n:'Só rei e dama|Solo rey y dama|King and queen only|Только король и ферзь'},
{id:'leves',fen:'1nb1kbn1/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',sim:8,n:'Sem dama e sem torres|Sin dama ni torres|No queen and no rooks|Без ферзя и ладей'},
{id:'damaPeoes',fen:'3qk3/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',sim:7,n:'Rei, dama e peões|Rey, dama y peones|King, queen and pawns|Король, ферзь и пешки'},
{id:'damaTorre',fen:'1nb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1',sim:4,n:'Sem dama e sem uma torre|Sin dama y sin una torre|No queen and one rook fewer|Без ферзя и одной ладьи'},
{id:'mateLeve',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',sim:7,hold:40,n:'Mate só com bispo, cavalo ou peão|Mate solo con alfil, caballo o peón|Mates only with bishop, knight or pawn|Мат только слоном, конём или пешкой'},
{id:'semTorres',fen:'1nbqkbn1/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1',sim:1,n:'Sem as duas torres|Sin las dos torres|Without both rooks|Без двух ладей'},
{id:'semDama',fen:'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',sim:1,n:'Sem a dama|Sin la dama|Without the queen|Без ферзя'},
{id:'umaTorre',fen:'1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1',sim:0,n:'Sem uma torre|Sin una torre|One rook fewer|Без одной ладьи'},
{id:'umCavalo',fen:'r1bqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',sim:0,n:'Sem um cavalo|Sin un caballo|One knight fewer|Без одного коня'},
{id:'tudo',fen:START,sim:0,last:true,n:'Partida normal, força máxima|Partida normal, fuerza máxima|Normal game, full strength|Обычная партия, полная сила'}]
const dsTitle=()=>t('Desafios contra o Stockfish|Desafíos contra Stockfish|Stockfish challenges|Испытания со Stockfish'),dsBy=id=>DS.find(x=>x.id===id)
const dsDone=()=>{try{return JSON.parse(kept('paw.desafios')||'{}')||{}}catch{return {}}}
const dsLevel=x=>x.last?t('Impossível|Imposible|Impossible|Невозможно'):x.sim>=7?x.hold?t('Médio|Medio|Medium|Средне'):t('Fácil|Fácil|Easy|Легко'):x.sim>=2?t('Médio|Medio|Medium|Средне'):x.sim===1?t('Difícil|Difícil|Hard|Трудно'):t('Muito difícil|Muy difícil|Very hard|Очень трудно')
const dsGoal=x=>x.hold?t('Vença, empate ou aguente |Gana, empata o aguanta |Win, draw or last |Победите, сделайте ничью или продержитесь ')+x.hold+t(' lances. O motor só pode dar mate com bispo, cavalo ou peão.| jugadas. El motor solo puede dar mate con alfil, caballo o peón.| moves. The engine may only mate with a bishop, knight or pawn.| ходов. Движок может дать мат только слоном, конём или пешкой.'):x.last?t('Empatar já é um feito enorme.|Empatar ya es una hazaña enorme.|Even a draw is a huge feat.|Даже ничья — огромное достижение.'):t('Dê mate.|Da mate.|Checkmate it.|Поставьте мат.')
function openChallenges(){
if(needsEngine())prepareEngine().catch(()=>{})
let done=dsDone(),n=DS.filter(x=>done[x.id]).length,next=DS.find(x=>!done[x.id])||DS.at(-1)
sheet('desafios',dsTitle(),'<p>'+t('Você joga de brancas, com todas as peças. O Stockfish joga na força máxima, mas com menos peças ou com uma regra.|Juegas con blancas y todas las piezas. Stockfish juega a máxima fuerza, pero con menos piezas o con una regla.|You play White with every piece. Stockfish plays at full strength, but with fewer pieces or a rule.|Вы играете белыми со всеми фигурами. Stockfish играет в полную силу, но с меньшим числом фигур или с ограничением.')+'</p><p><b>'+n+' / '+DS.length+'</b> '+t('cumpridos|cumplidos|completed|пройдено')+'</p><div class="dsList">'+DS.map((x,i)=>'<div class="dsRow"><b class="dsNo">'+(i+1)+'</b><div><strong>'+t(x.n)+'</strong><p class="mut">'+dsLevel(x)+' · '+dsGoal(x)+'</p>'+(done[x.id]?'<small>✓ '+t('Cumprido em |Cumplido en |Completed in |Пройдено за ')+done[x.id]+t(' lances| jugadas| moves| ходов')+'</small>':'')+'</div><button data-ds="'+x.id+'" '+(x===next?'class="main"':'')+' aria-label="'+t('Jogar|Jugar|Play|Играть')+': '+t(x.n)+'">'+t('Jogar|Jugar|Play|Играть')+'</button></div>').join('')+'</div><details class="how"><summary>'+t('Como a dificuldade foi medida|Cómo se midió la dificultad|How difficulty was measured|Как измерена сложность')+'</summary><p>'+t('Um jogador simulado, o próprio motor limitado a 1400, jogou 9 partidas em cada nível contra o motor pleno. A dificuldade vem de quantas vezes ele cumpriu o objetivo. Com o motor pleno dos dois lados, todos foram cumpridos, menos a partida normal, que terminou em derrota ou empate.|Un jugador simulado, el propio motor limitado a 1400, jugó 9 partidas en cada nivel contra el motor pleno. La dificultad sale de cuántas veces cumplió el objetivo. Con el motor pleno en ambos lados, todos se cumplieron, salvo la partida normal, que acabó en derrota o tablas.|A simulated player, the engine itself limited to 1400, played 9 games at each level against the full engine. Difficulty comes from how often it reached the goal. With the full engine on both sides, every level was completed except the normal game, which ended in losses or draws.|Условный игрок, тот же движок с ограничением до 1400, сыграл по 9 партий на каждом уровне против полной силы. Сложность зависит от того, как часто он достигал цели. При полной силе с обеих сторон пройдены все уровни, кроме обычной партии: она кончалась поражением или ничьей.')+'</p></details>')}
function dsStart(id){
let x=dsBy(id);if(!x)return
closePage();openFree({fen:x.fen,side:'w'});startMatch({level:C.skillMax,side:'w',bot:'desafios',solta:true,alvo:id})}
// Lances do motor que respeitam a regra: ele não pode dar mate com rei, dama ou torre.
function dsAllowed(c){
let all=c.moves({verbose:true}),ok=all.filter(m=>{let d=new Chess(m.after);return !d.isCheckmate()||!m.promotion&&'pnb'.includes(m.piece)||'nb'.includes(m.promotion||'-')})
return ok.length===all.length?null:ok.map(m=>m.from+m.to+(m.promotion||''))}
const dsMoves=a=>a.moves.filter(m=>m.color===a.side).length
function dsClose(a){a.held=true;a.thinking=false;a.c.isGameOver=()=>true}
// Cumprido? Mate sempre vale; no de aguentar, empate ou o número de lances também. Na partida normal, empate conta.
const dsWon=a=>{let x=dsBy(a.alvo),c=a.c;return !a.resigned&&(a.held||c.isGameOver()&&(c.isCheckmate()?c.turn()!==a.side:!!(x.hold||x.last)))}
function dsCheck(a){
let x=dsBy(a.alvo);if(x.hold&&!a.c.isGameOver()&&a.c.turn()===a.side&&dsMoves(a)>=x.hold)dsClose(a)
if(dsWon(a)&&!a.saved){a.saved=true;let all=dsDone(),n=dsMoves(a);all[x.id]=Math.min(n,all[x.id]||n);keep('paw.desafios',JSON.stringify(all))}}
async function dsReply(a,token){
let only=a.alvo==='mateLeve'?dsAllowed(a.c):null
if(only&&!only.length){dsClose(a);dsCheck(a);render();return null}
let w=pool[0]||createWorker();await w.ready;if(match!==a)return null
w.postMessage('setoption name UCI_LimitStrength value false');w.postMessage('setoption name Skill Level value '+C.skillMax)
let r=await compute(w,{...cur(),only},0,1,full?threads:1,token,null,DS_MS);return match===a?r.lines[0].seq[0]:null}
// O motor completo baixa já na lista, e a espera aparece como download, não como "pensando".
const dsWait=()=>needsEngine()&&!!transfer&&transfer.loaded>0&&transfer.loaded<transfer.total
function dsTick(){let e=$('#coach strong');if(match?.alvo&&!match.problem&&!match.c.isGameOver()&&match.c.turn()!==match.side&&e){let s=dsMessage(match);if(e.textContent!==s)e.textContent=s}}
function dsMessage(a){
let x=dsBy(a.alvo),n=dsMoves(a)
if(dsWon(a))return '✓ '+t('Desafio cumprido!|¡Desafío cumplido!|Challenge completed!|Испытание пройдено!')
if(a.c.isGameOver())return a.resigned?t('Você desistiu.|Te rendiste.|You resigned.|Вы сдались.'):a.c.isCheckmate()?t('Xeque-mate. Tente de novo.|Jaque mate. Inténtalo otra vez.|Checkmate. Try again.|Мат. Попробуйте ещё раз.'):t('Empate. Aqui é preciso dar mate.|Tablas. Aquí hay que dar mate.|A draw. This one needs checkmate.|Ничья. Здесь нужен мат.')
return (a.side===a.c.turn()?t('Sua vez|Tu turno|Your turn|Ваш ход'):dsWait()?downloadText():t('Stockfish está pensando…|Stockfish está pensando…|Stockfish is thinking…|Stockfish думает…'))+(x.hold?' · '+n+' / '+x.hold:'')}
const dsNext=a=>{let i=DS.findIndex(x=>x.id===a.alvo);return dsWon(a)&&DS[i+1]?'<button class="main" data-ds="'+DS[i+1].id+'">'+t('Próximo desafio|Siguiente desafío|Next challenge|Следующее испытание')+'</button>':''}
document.addEventListener('click',e=>{let b=e.target.closest('[data-ds]');if(b)dsStart(b.dataset.ds)})
