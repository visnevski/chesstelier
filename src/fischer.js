// ---------- Fischer: treinador, treino com partidas reais e bot. Homenagem não oficial; nome e desenho fora da GPL (FISCHER.md).
// Um botão em Ajustes (custom.fischer) desliga tudo: treinador, página de treino e bot.
const FISCHER=/*FISCHER*/null
const fischerOn=()=>custom.fischer!==false,fischerCoach=()=>coachId()==='fischer'
const FI_ELO=2785,FI_ROUND=8,fiTitle=()=>t('Treinar com partidas do Fischer|Entrenar con partidas de Fischer|Practice with Fischer’s games|Тренировка по партиям Фишера')
const fiNotice=()=>'<p class="fiNotice mut"><small>'+t('Homenagem não oficial. Sem vínculo nem endosso de Bobby Fischer, do espólio ou de detentores de direitos. Desenho próprio do Chesstelier; os textos são do site, não dele.|Homenaje no oficial. Sin vínculo ni respaldo de Bobby Fischer, su sucesión o titulares de derechos. Dibujo propio de Chesstelier; los textos son del sitio, no suyos.|Unofficial tribute. Not affiliated with or endorsed by Bobby Fischer, his estate or any rights holder. Original Chesstelier drawing; the texts are the site’s, not his.|Неофициальное посвящение. Не связано с Бобби Фишером, его наследниками или правообладателями и не одобрено ими. Рисунок Chesstelier; тексты принадлежат сайту, а не ему.')+'</small></p>'
// Texto em primeira pessoa é do site: não aparece ao lado do desenho dele.
const fiSpeaks=text=>!/(^|[^\p{L}])(eu|yo|I|я|meus?|minhas?|mis?|my|мои|мой|vamos|bora|let’s)(?=[^\p{L}]|$)/iu.test(String(text).replace(/<[^>]*>/g,' '))
const firstSentence=x=>{let m=String(x).match(/^.*?[\p{L})%»”][.!?](?=\s|$)/u);return m?m[0]:x}
// Comentário curto e objetivo: o que o lance fez com a posição e qual era o melhor. Só números e lances do motor.
// A ideia do lance de abertura: só o que as regras mostram (ocupa o centro, desenvolve, roca).
function fiIdea(m){try{return capital(purposes(m)[0].s)+'.'}catch{return ''}}
function fischerAdvice(g,m,a,b,best,reason,shown){
if(m.san.includes('#'))return t('Xeque-mate.|Jaque mate.|Checkmate.|Мат.')
if(g.k==5)return t('Lance de teoria: |Jugada de teoría: |Theory move: |Теоретический ход: ')+(m.line?openingName(m)+'. ':'')+fiIdea(m)
let sign=m.color==='w'?1:-1,x=a?.lines[0]?.v,y=b?.lines[0]?.v,to=b?.end?null:y,pct=v=>Math.round(100*pe(sign*v,m.color)),say=best?formatMove(best):''
let odds=x!=null&&to!=null?t('Chance de vitória: |Probabilidad de victoria: |Winning chances: |Шансы на победу: ')+pct(x)+'% → '+pct(to)+'%. ':''
// Sem elogio na frente: fica só o que o lance fez.
let why=firstSentence(reason.split(' '+preferWord())[0].split(' '+lineWord())[0])+' ',seq=a?.lines[0]?.seq||[],secretly=!best&&g.rank!==1,fault=null;if(g.k>=6)try{fault=cause(g,m,a,b,secretly)}catch{}
if(g.k>=6&&!fault&&!g.mate)why=t('A diferença é de posição, sem perda imediata de material. |La diferencia es de posición, sin pérdida inmediata de material. |The difference is positional, with no immediate loss of material. |Разница позиционная, без немедленной потери материала. ')
if(fault)why=t('O lance |La jugada |The move |Ход ')+formatMove(m)+' '+fault.s+'. ';if(g.k>0&&g.k<6){let bare=why.replace(/^[^:.\d]{2,45}: /u,'');why=capital(bare)}
if(g.k===0)return why+(to!=null?t('A avaliação se mantém em |La evaluación se mantiene en |The evaluation holds at |Оценка остаётся ')+comma(chatNote(to))+'.':'')
if(g.rank===1||g.k===2)return t('O melhor lance da posição. |La mejor jugada de la posición. |The best move in the position. |Лучший ход в позиции. ')+why+engineLine(m.after,shown||b?.lines[0]?.seq||[],[]).trim()
return why+(g.k>=6?odds:'')+(say?t('O melhor era |Lo mejor era |Best was |Лучше было ')+say+bestDoes(best,seq)+'.':'')}
function bestDoes(best,seq){try{return ', '+t('que |que |which |который ')+joined(purposes(best,seq.slice(1)))}catch{return ''}}

// ---------- Livro: só lances que aparecem nas partidas dele, com o mesmo lado.
let fiBook=null
function fischerBook(){
if(fiBook)return fiBook;fiBook={w:new Map(),b:new Map()}
for(let s of ['w','b'])for(let l of FISCHER.livro[s]){let [line,n=1]=l.split('*'),c=new Chess()
for(let u of line.match(/[a-h][1-8][a-h][1-8]/g)){if(c.turn()===s){let k=c.fen().split(' ').slice(0,4).join(' '),x=fiBook[s].get(k)||{};x[u]=(x[u]||0)+ +n;fiBook[s].set(k,x)}c.move(uciMove(u))}}
return fiBook}
function fischerBookMove(c,random=Math.random){
let x=fischerBook()[c.turn()].get(c.fen().split(' ').slice(0,4).join(' '));if(!x)return null
let l=Object.entries(x),r=random()*l.reduce((s,y)=>s+y[1],0);for(let [u,n] of l)if((r-=n)<0)return u
return l[0][0]}

// ---------- Página de treino
let fi=null
const fiDrop=()=>{fi=null;begDrop()}
function fischerScore(x){let n=x[2]+x[3]+x[4];return n+' · '+Math.round(100*(x[2]+x[3]/2)/n)+'%'}
async function openFischer(){
if(!fischerOn())return arrive('treinar')
fiDrop();sheet('fischer',fiTitle(),pupWait());if(!historyRows.length)await historyList();if(away('fischer'))return
let mine=myOpenings(),games=s=>mine.filter(g=>g.side===s).reduce((n,g)=>n+(g.n||g.paths?.length||0),0),own=(s,f)=>mine.find(g=>g.side===s&&g.fam===f),num=g=>g.w+g.d+g.l||g.n||g.paths?.length||0
let table=s=>'<h4>'+colorWord(s)+'</h4><div class="fiTable">'+FISCHER.aberturas.filter(x=>x[0]===s).map(x=>{let o=own(s,x[1]);return '<div class="fiRow"><b>'+esc(translateOpening(x[1]))+'</b><span>'+fischerScore(x)+'</span><small>'+(o&&num(o)?t('Você: |Tú: |You: |Вы: ')+num(o):'—')+'</small>'+(openingBook().families.get(x[1])?.lines.length?'<button data-open-fam="'+openKey(s,x[1])+'">'+t('Praticar|Practicar|Practice|Тренировать')+'</button>':'<i></i>')+'</div>'}).join('')+'</div>'
sheet('fischer',fiTitle(),'<div class="fiTop">'+(custom.pibble===false?'':dog(13,true,'fischer'))+'<div><p>'+t('Posições e aberturas tiradas de |Posiciones y aperturas sacadas de |Positions and openings taken from |Позиции и дебюты взяты из ')+FISCHER.jogos+t(' partidas reais dele. O motor conferiu cada lance usado no treino.| partidas reales suyas. El motor comprobó cada jugada del entrenamiento.| of his real games. The engine checked every move used in practice.| его реальных партий. Каждый ход в тренировке проверен движком.')+'</p><div class="row"><button class="main big" data-fi="meio">'+t('Ache o lance da partida|Encuentra la jugada de la partida|Find the move played|Найдите ход из партии')+'</button><button data-fi="final">'+t('Só finais|Solo finales|Endgames only|Только эндшпиль')+'</button><button data-fi="bot">'+t('Jogar contra o bot |Jugar contra el bot |Play the bot |Играть с ботом ')+FI_ELO+'</button><button data-hist="lista" data-quem="Bobby Fischer">'+t('Partidas famosas|Partidas famosas|Famous games|Знаменитые партии')+'</button></div></div></div>'+
'<section><h4>'+t('Aberturas que ele mais jogou|Aperturas que más jugó|Openings he played most|Самые частые дебюты')+'</h4><p class="mut">'+t('Partidas e aproveitamento dele; ao lado, quantas vezes você jogou a mesma abertura. |Partidas y rendimiento suyo; al lado, cuántas veces jugaste la misma apertura. |His games and score; beside it, how often you played the same opening. |Его партии и результат; рядом, сколько раз этот дебют играли вы. ')+t('De brancas, 1.e4 em |Con blancas, 1.e4 en |As White, 1.e4 in |Белыми 1.e4 в ')+Math.round(100*FISCHER.e4/FISCHER.brancas)+'%.</p>'+table('w')+table('b')+'</section><p class="mut"><small>'+t('Fonte das partidas: PGN Mentor. Só lances e resultados.|Fuente de las partidas: PGN Mentor. Solo jugadas y resultados.|Game source: PGN Mentor. Moves and results only.|Источник партий: PGN Mentor. Только ходы и результаты.')+'</small></p>'+fiNotice())}
function fiStart(only){
fiDrop();let seen=new Set(JSON.parse(kept('paw.fiSeen')||'[]')),all=FISCHER.lances.map((x,i)=>[...x,i]).filter(x=>!only||x[5]),fresh=all.filter(x=>!seen.has(x[6])),pool=prShuffle(fresh.length>=FI_ROUND?fresh:all).slice(0,FI_ROUND)
fi={pool,at:0,ok:0,only,done:{}};begBoard(fiTitle(),'casa','fischer','fi');fiNext()}
function fiNext(){
let p=fi,x=p.pool[p.at];Object.assign(p,{x,c:new Chess(x[0]),miss:0,over:false,since:window.performance.now()})
begText('#begCount',(p.at+1)+' / '+p.pool.length);begText('#begSay',x[2]+', '+x[3]+' · '+colorWord(p.c.turn())+t(' jogam. Encontre o lance da partida.| juegan. Encuentra la jugada de la partida.| to move. Find the move played.|: ход. Найдите ход из партии.'));begText('#begMsg','')
html('#begActs','<button data-fi="mostra">'+t('Mostrar|Mostrar|Show|Показать')+'</button>');fiDraw();srShow('fischer')}
function fiDraw(o={}){let p=fi;begDraw({c:p.c,me:new Chess(p.x[0]).turn(),free:!p.over,play:fiPlay,...o})}
function fiPlay(a,b){
let p=fi;if(!p||p.over)return;let u=queenIt(p.c,a,b),want=p.x[1].split(' ')[0]
if(u===want||u.slice(0,4)===want)return fiEnd(p.miss===0)
p.miss++;fiDraw();if(p.miss>1)return fiEnd(false)
begText('#begMsg',t('Não foi esse. Restou uma tentativa.|No fue esa. Queda un intento.|Not that one. One try left.|Не этот ход. Осталась одна попытка.'),'no')}
function fiEnd(ok){
let p=fi,line=p.x[1].split(' '),c=new Chess(p.x[0]),m=c.move(uciMove(line[0])),show=formatMove(m),rest=[];for(let u of line.slice(1,5))rest.push(formatMove(c.move(uciMove(u))))
p.over=true;p.c=new Chess(p.x[0]);p.c.move(uciMove(line[0]));if(srFirst(p)&&ok)p.ok++;if(srFirst(p))logTry('fischer',p.x[0],ok,window.performance.now()-p.since,'outro')
let seen=JSON.parse(kept('paw.fiSeen')||'[]').filter(i=>i!==p.x[6]);seen.push(p.x[6]);keep('paw.fiSeen',JSON.stringify(seen.slice(-100)))
html('#begMsg','<b>'+(ok?'✓ ':'')+show+'</b> · '+t('lance da partida e primeira escolha do motor. |jugada de la partida y primera opción del motor. |played in the game and the engine’s first choice. |ход из партии и первый выбор движка. ')+capital(joined(purposes(m)))+'. '+(rest.length?t('Continuação do motor: |Continuación del motor: |Engine continuation: |Продолжение движка: ')+rest.join(' ')+'.':''))
$('#begMsg').className=ok?'ok':'no';fiDraw({last:[line[0].slice(0,2),line[0].slice(2,4)]})
html('#begActs','<button class="main" data-fi="mais">'+(p.at+1<p.pool.length?nextWord():t('Concluir|Terminar|Finish'))+'</button>');srDone('fischer',ok,{fen:p.c.fen(),me:new Chess(p.x[0]).turn()});$('#begActs .main').focus({preventScroll:true})}
function fiFinish(){let {ok,pool,only}=fi;srClear('fischer');fiDrop()
sheet('fischer',fiTitle(),'<div class="drillEnd">'+(custom.pibble===false?'':dog(ok*2>=pool.length?2:6,true,'fischer'))+'<p><b>'+ok+t(' de | de | of | из ')+pool.length+'</b> '+t('na primeira tentativa.|al primer intento.|on the first try.|с первой попытки.')+'</p><button class="main" data-fi="'+(only?'final':'meio')+'">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-fi="casa">'+backWord()+'</button></div>'+fiNotice())}

// ---------- Bot: livro das partidas dele e, fora do livro, Stockfish com força limitada.
function chooseFischer(){
detail(t('Bot inspirado no Fischer|Bot inspirado en Fischer|Fischer-inspired bot|Бот в духе Фишера')+' · '+FI_ELO,'<div class="fiTop">'+(custom.pibble===false?'':dog(13,true,'fischer'))+'<p>'+t('Abre com lances das partidas reais dele. Depois joga o Stockfish com força limitada a |Abre con jugadas de sus partidas reales. Después juega Stockfish con fuerza limitada a |It opens with moves from his real games. Then Stockfish plays, limited to |Начинает ходами из его реальных партий. Затем играет Stockfish с силой ')+FI_ELO+t(', o pico dele na lista FIDE de 1972. Não é o estilo exato nem um rating FIDE.|, su pico en la lista FIDE de 1972. No es su estilo exacto ni un rating FIDE.|, his peak on the 1972 FIDE list. It is not his exact style or a FIDE rating.|, его пик в списке ФИДЕ 1972 года. Это не точный стиль и не рейтинг ФИДЕ.')+'</p></div><p class="row">'+t('Você joga de|Juegas con|You play|Вы играете')+' <select id="playSide"><option value="w">'+colorWord('w')+'</option><option value="b">'+colorWord('b')+'</option></select></p><button id="beginFischer" class="main">'+t('Jogar|Jugar|Play')+'</button>'+fiNotice())}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-fi],#beginFischer');if(!b)return
if(b.id==='beginFischer'){let side=$('#playSide').value;$('#details').close();return fiLaunch(side)}
let d=b.dataset.fi
if(d==='casa')return openFischer()
if(d==='meio')return fiStart(false)
if(d==='final')return fiStart(true)
if(d==='bot')return chooseFischer()
if(d==='mostra'&&fi&&!fi.over)return fiEnd(false)
if(d==='mais'&&fi)return ++fi.at<fi.pool.length?fiNext():fiFinish()})
// A partida fica no tabuleiro livre: ao sair, dá para rever cada lance com o motor.
function fiLaunch(side){
closePage();openFree({side});version++;clearPool();stop();cycle=null
match={base:[],c:new Chess(),level:20,side,thinking:false,moves:[],bot:'fischer'};markMenu();flip=side==='b';tab=0;render()}
