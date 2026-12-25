// ---------- Iniciante: lições curtas no tabuleiro, revisão em dias e diagnóstico de nível. Tudo neste aparelho.
const begTitle=()=>t('Iniciante|Principiante|Beginner|Новичок')
const begCall=()=>t('Sou iniciante|Soy principiante|I’m a beginner|Я новичок')
const levelNames=()=>['0–600','600–1000','1000–1400','1400–1800','1800–2200','2200+']
const areaName=k=>({tatica:t('Tática|Táctica|Tactics|Тактика'),prevencao:t('Prevenção|Prevención|Prevention|Предупреждение угроз'),avaliacao:t('Avaliação|Evaluación|Evaluation|Оценка позиции'),final:t('Finais|Finales|Endings|Эндшпиль')})[k]||''
let beg=null,begAt=null,begCg=null,begRun=0,diag=null,diagTick
const testOk=v=>v===undefined||!!v&&/^\d{4}-\d\d-\d\d$/.test(v.day)&&Array.isArray(v.log)&&v.log.length<=20&&v.log.every(x=>/^[tdfpa]$/.test(x?.k)&&typeof x.ok==='boolean'&&typeof x.fen==='string'&&/^[\w\/ -]{15,90}$/.test(x.fen)&&[x.mine,x.right].every(y=>y===null||/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(y)||Number.isInteger(y)&&y>=0&&y<3)&&(x.u===undefined||/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x.u)))
const begOk=v=>v.v===1&&!!v.done&&typeof v.done==='object'&&Object.values(v.done).every(x=>Number.isInteger(x.box)&&Number.isInteger(x.n)&&/^\d{4}-\d\d-\d\d$/.test(x.due))&&(v.level===null||Number.isInteger(v.level)&&v.level>=0&&v.level<6)&&(v.diag===null||Number.isFinite(v.diag?.r)&&/^\d{4}-\d\d-\d\d$/.test(v.diag.day)&&Object.entries(v.diag.areas).every(([k,x])=>/^\w{4,10}$/.test(k)&&x.length===2&&x.every(Number.isInteger))&&/^\w{0,10}$/.test(v.diag.weak))&&testOk(v.test)
async function begLoad(){if(!beg){let x=null;try{x=await metaStore('readonly',s=>s.get('iniciante'))}catch{}beg=x&&begOk(x)?x:{v:1,done:{},level:null,diag:null};begMove2()}return beg}
const begSave=()=>metaStore('readwrite',s=>s.put(beg,'iniciante')).catch(()=>{})
function begDrop(){begRun++;clearInterval(diagTick);begCg?.destroy?.();begCg=null;begAt=null;diag=null;closeBookEngine()}
// Escolher o nível só ajusta o ponto de partida dos problemas de quem ainda não tem nota firme.
async function setLevel(k){
beg.level=k;begSave();await pzLoad();if(pz.n<10||pz.rd>200){pz.r=beg.diag&&tierOf(beg.diag.r)===k?beg.diag.r:LEVEL_START[k];pz.rd=Math.max(pz.rd,200);pzSave()}}
// As lições importadas (licoes-lila.js, AGPL) entram na ordem da trilha.
{let all=[...LESSONS,...LILA];LESSONS.splice(0,LESSONS.length,...TRAIL.flatMap(x=>x[1]).map(id=>all.find(l=>l[0]===id)))}
const LILA_IDS=new Set(LILA.map(l=>l[0])),TRAIL_SKIP='9999-12-31',begSkipped=id=>beg.done[id]?.due===TRAIL_SKIP
// Quem já tinha feito as lições antigas de peças não volta ao começo.
function begMove2(){for(let [old,ids] of [['linhas',['torre','bispo','dama']],['saltos',['cavalo','peao','rei']]])if(beg.done[old]){for(let id of ids)beg.done[id]??={...beg.done[old]};delete beg.done[old];begSave()}}
const starRow=n=>'<span class="estrelas" role="img" aria-label="'+n+' / 3 '+t('estrelas|estrellas|stars|звезды')+'">'+[1,2,3].map(i=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="'+(i<=n?'cheia':'')+'"><path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.2 1.2-6.6L2.5 9.6l6.6-.9z"/></svg>').join('')+'</span>'
const begNext=()=>LESSONS.find(l=>!beg.done[l[0]]&&!LILA_IDS.has(l[0]))||LESSONS.find(l=>!beg.done[l[0]])
const begDue=()=>LESSONS.filter(l=>beg.done[l[0]]?.due<=dayKey())
// Um capítulo por vez: abre o atual, os outros ficam a um toque.
const begTrail=(next,due)=>'<div class="trilha">'+TRAIL.map(([name,ids],i)=>{let n=ids.filter(id=>beg.done[id]).length,sum=ids.reduce((s,id)=>s+(beg.done[id]?.s||0),0)
return '<details '+(ids.includes(next?.[0])||due.some(l=>ids.includes(l[0]))?'open':'')+'><summary><i aria-hidden="true">'+(n===ids.length?'✓':i+1)+'</i><b>'+t(name)+'</b><small>'+n+' / '+ids.length+(sum?' · '+sum+' / '+ids.length*3+' ★':'')+'</small></summary><div class="begList">'+ids.map(id=>{let l=LESSONS.find(l=>l[0]===id),d=beg.done[id];return '<button data-beg="'+id+'"><i aria-hidden="true">'+(d?'✓':'·')+'</i><span>'+t(l[1])+(begSkipped(id)?'<small>'+t('Você já sabia|Ya lo sabías|You already knew it|Вы это уже знали')+'</small>':due.some(x=>x[0]===id)?'<small>'+t('Rever hoje|Repasar hoy|Review today|Повторить сегодня')+'</small>':'')+'</span>'+(d?.s?starRow(d.s):'')+'</button>'}).join('')+'</div>'+(n<ids.length?'<button class="quieto" data-begskip="'+i+'">'+t('Já sei isto, pular|Ya lo sé, saltar|I know this, skip|Я это знаю, пропустить')+'</button>':'')+'</details>'}).join('')+'</div>'
async function openBeginner(){
begDrop();sheet('iniciante',begTitle(),pupWait());let run=begRun;await begLoad();if(!historyRows.length)await historyList();if(away('iniciante')||run!==begRun)return
let n=LESSONS.filter(l=>beg.done[l[0]]).length,next=begNext(),due=begDue(),d=beg.diag,high=beg.level!=null&&beg.level>1
let path=high?'<div class="step plain"><span><b>'+t('Seu ponto de partida: Problemas|Tu punto de partida: Problemas|Your starting point: Puzzles|Ваша отправная точка: Задачи')+'</b><small>'+t('Pelo nível escolhido, as lições abaixo são revisão.|Por el nivel elegido, las lecciones de abajo son repaso.|At the level you chose, the lessons below are review.|Для выбранного уровня уроки ниже это повторение.')+'</small></span><button class="main" data-go="problemas">'+pzStartWord()+'</button></div>':''
sheet('iniciante',begTitle(),'<div class="begHome">'+pupSays(13,n===LESSONS.length?t('Caminho completo! Agora analise a sua primeira partida e treine no Quintal com os seus próprios erros.|¡Camino completo! Ahora analiza tu primera partida y entrena en el Patio con tus propios errores.|Path complete! Now analyze your first game and practice your own mistakes in the Yard.|Путь пройден! Теперь разберите первую партию и тренируйтесь на своих ошибках во Дворике.'):t('Lições de poucos minutos, no tabuleiro. Errar aqui faz parte e não tira nada.|Lecciones de pocos minutos, en el tablero. Fallar aquí es parte y no resta nada.|Lessons of a few minutes, on the board. Mistakes are part of it and cost nothing.|Уроки по несколько минут, прямо на доске. Ошибаться здесь нормально, ничего не отнимается.'))+
(n===LESSONS.length?'<div class="row"><button class="main" data-go="partidas">'+t('Analisar uma partida|Analizar una partida|Analyze a game|Разобрать партию')+'</button><button data-go="quintal">'+yardName()+'</button></div>':'')+path+
'<h4>'+t('Lições|Lecciones|Lessons|Уроки')+' · '+n+' / '+LESSONS.length+'</h4>'+(next?'<button class="big '+(high?'':'main')+'" data-beg="'+next[0]+'">'+(n?t('Continuar: |Continuar: |Continue: |Продолжить: '):t('Começar: |Empezar: |Start: |Начать: '))+t(next[1])+'</button>':'')+
begTrail(next,due)+
'<h4>'+t('Descobrir o meu nível|Descubrir mi nivel|Find my level|Узнать свой уровень')+'</h4><div class="step plain"><span><b>'+(d?t('Resultado: cerca de |Resultado: cerca de |Result: about |Результат: около ')+d.r+(d.weak?' · '+t('comece por |empieza por |start with |начните с: ')+areaName(d.weak):''):t('Teste de 12 questões|Prueba de 12 preguntas|12-question test|Тест из 12 заданий'))+'</b><small>'+t('Até 12 minutos. É uma estimativa, e dá para refazer.|Hasta 12 minutos. Es una estimación y puedes repetirla.|Up to 12 minutes. It is an estimate, and you can retake it.|До 12 минут. Это лишь оценка, тест можно пройти снова.')+'</small></span><button data-beg="diag">'+(d?t('Refazer|Repetir|Retake|Пройти снова'):pzStartWord())+'</button>'+(beg.test?'<button data-beg="rever">'+t('Revisar respostas|Revisar respuestas|Review answers|Посмотреть ответы')+'</button>':'')+'</div>'+
'<p class="mut">'+t('Ou escolha o nível você mesmo:|O elige tú el nivel:|Or pick your level yourself:|Или выберите уровень сами:')+(kept('paw.nivel')==='conta'?' '+t('Hoje ele vem do rating da sua conta.|Hoy viene del rating de tu cuenta.|It currently comes from your account rating.|Сейчас он взят из рейтинга вашего аккаунта.'):'')+'</p><div class="pzThemes niveis" id="begLevels">'+levelNames().map((x,i)=>'<button data-beglevel="'+i+'" aria-pressed="'+(beg.level===i)+'">'+x+'</button>').join('')+'</div></div>')}

// ---------- Tabuleiro comum às lições e ao teste
function begBoard(title,back='casa',place='iniciante',attr='beg'){
begCg?.destroy?.();begCg=null
sheet(place,title,'<div class="pzPlay"><div class="pzCg"></div><div class="pzSide"><div class="pzBar"><button data-'+attr+'="'+back+'">'+exitWord()+'</button><b id="begCount"></b></div><div id="begFig" aria-hidden="true"></div><p id="begSay"></p><p id="begMsg" role="status"></p><div id="begActs" class="row"></div></div></div>')
begCg=Chessground($('.pzCg'),{animation:{enabled:!calm(),duration:210}})}
function begDraw(o){
let c=o.c,turn=side(c?c.turn():'w'),dests=new Map();if(o.free&&c)for(let m of c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
begCg.set({fen:c?c.fen():o.fen,orientation:side(o.me||'w'),turnColor:turn,check:c?c.inCheck():false,lastMove:o.last,movable:{free:false,rookCastle:false,color:o.free&&c?turn:undefined,dests,events:{after:o.play}},selectable:{enabled:!!c},draggable:{enabled:!!c},events:{select:o.tap},blockTouchScroll:!!o.tap,premovable:{enabled:false},disableContextMenu:true})
begCg.setAutoShapes((o.arrows||[]).map(u=>({orig:u.slice(0,2),dest:u.slice(2,4)||undefined,brush:'green'})))}
const begText=(id,x,k='')=>{let e=$(id);if(e){e.textContent=x;e.className=k}}
const queenIt=(c,a,b)=>a+b+(c.get(a)?.type==='p'&&/[18]$/.test(b)?'q':'')

// ---------- Lições
async function begLesson(id){
begDrop();await begLoad();let l=LESSONS.find(x=>x[0]===id);if(!l||away('iniciante'))return
begAt={l,i:0,slips:0,bad:0,got:[],since:window.performance.now()};begBoard(t(l[1]));begStep()}
const begDone=(text,stars)=>{let a=begAt;a.over=true;if(a.l[2][a.i][0]!=='t')a.got[a.i]=Math.max(a.got[a.i]||0,stars||starsFor(0,a.bad));begText('#begMsg',text||'','ok');html('#begActs','<button class="main" data-beg="mais">'+(a.i+1<a.l[2].length?nextWord():t('Concluir lição|Terminar lección|Finish lesson|Завершить урок'))+'</button>');if(/^[mp]$/.test(a.l[2][a.i][0]))playOn(begCg,a.c.fen());let go=$('#begActs .main');go.focus({preventScroll:true});go.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
const begNo=text=>{begAt.slips++;begAt.bad++;begText('#begMsg',text||t('Ainda não. Tente de novo.|Todavía no. Prueba otra vez.|Not yet. Try again.|Пока нет. Попробуйте ещё раз.'),'no')}
// Os textos guardam os lances em letras inglesas; na tela saem nas letras do idioma, como no resto do site.
const lesNote=x=>begAt?.mine?x:t(x).replace(/(^|[^A-Za-zА-я])([RNBQK])(?=x?[a-h][1-8]|[a-h1-8]x?[a-h][1-8])/g,(_,a,p)=>a+pieceLetters()['RNBQK'.indexOf(p)])
function begStep(){
let a=begAt,run=++begRun,s=a.l[2][a.i],[k,fen]=s,own=a.l[5]?.side;a.over=false;a.help=0;a.bad=0;a.star=null;begFigure(k==='t'&&s[4]||'');begCg.set({highlight:{custom:new Map()}});$('#begCount').textContent=(a.i+1)+' / '+a.l[2].length;begText('#begMsg','');html('#begActs','')
if(k==='t'){begText('#begSay',lesNote(s[2]));begDraw({fen,me:own,arrows:s[3]?s[3].split(' '):[]});return begDone('')}
if(k==='e')return begStars()
if(k==='g'){begText('#begSay',t(s[2]));begDraw({fen});return html('#begActs','<button class="main" data-beg="jogar">'+t('Jogar contra o |Jugar contra |Play |Играть: ')+clbName(100)+'</button><button data-beg="pular">'+t('Pular|Saltar|Skip|Пропустить')+'</button>')}
if(k==='s'){begText('#begSay',lesNote(s[3]));return begDraw({fen,me:own,tap:q=>{if(a.over||run!==begRun)return;if(q!==s[2])return begNo(t('Essa é |Esa es |That is |Это ')+q+'. '+t('Tente de novo.|Prueba otra vez.|Try again.|Попробуйте ещё раз.'));begDraw({fen,me:own,arrows:[q]});begDone(lesNote(s[4]))}})}
if(k==='q'){begText('#begSay',lesNote(s[2]));begDraw({fen,me:own||fen.split(' ')[1]});return html('#begActs',s[3].map((x,i)=>'<button data-begpick="'+i+'">'+lesNote(x)+'</button>').join(''))}
let c=a.c=new Chess(fen);a.me=c.turn();begText('#begSay',lesNote(k==='m'?s[3]:s[2]));begHelp()
begDraw({c,me:a.me,free:true,play:k==='m'?begMove:begPlay})}
const begHelp=()=>html('#begActs','<button data-beg="dica">'+t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход')+'</button>'+(begAt.l[2][begAt.i][0]==='p'?'<button data-beg="zerar">'+t('Recomeçar|Reiniciar|Restart|Заново')+'</button><button data-beg="pular">'+t('Pular|Saltar|Skip|Пропустить')+'</button>':''))
const PROMO_NAMES=()=>({q:t('Dama|Dama|Queen|Ферзь'),r:t('Torre|Torre|Rook|Ладья'),b:t('Bispo|Alfil|Bishop|Слон'),n:t('Cavalo|Caballo|Knight|Конь')})
function begMove(x,y,piece){
let a=begAt,s=a.l[2][a.i],u=typeof piece==='string'?x+y+piece:queenIt(a.c,x,y)
if(s[5]&&u.length===5&&typeof piece!=='string'){begDraw({c:a.c,me:a.me});html('#begActs',['q','r','b','n'].map(k=>'<button data-begpromo="'+x+y+k+'" aria-label="'+PROMO_NAMES()[k]+'"><span class="cg-wrap pzPiece"><piece class="'+side(a.me)+' '+MINI_PIECES[k]+'"></piece></span></button>').join(''));return $('#begActs button').scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
let m=a.c.move(uciMove(u)),ok=s[2]==='*'||(s[2]==='#'?a.c.isCheckmate():s[2].split(' ').includes(u))
if(ok){begDraw({c:a.c,me:a.me,last:[x,y]});return begDone(lesNote(s[4]))}
a.c.undo();begDraw({c:a.c,me:a.me,free:true,play:begMove});if(s[5])begHelp();if(s[6]&&s[6].split(' ').includes(u))return begText('#begMsg',t('Também se joga. Este curso segue outro lance: tente achar.|También se juega. Este curso sigue otra jugada: intenta encontrarla.|Also playable. This course follows another move: try to find it.|Так тоже играют. В этом курсе другой ход: попробуйте найти.'),'ok');begNo()}
// Mate contra o motor: ele foge do melhor jeito que consegue.
async function begPlay(x,y){
let a=begAt,run=begRun,s=a.l[2][a.i],c=a.c;c.move(uciMove(queenIt(c,x,y)));begDraw({c,me:a.me,last:[x,y]})
let ended=()=>{if(c.isCheckmate()){begDone(t(s[3]));return true}if(c.isGameOver()){begNo(c.isStalemate()?t('Afogado: empate. Recomece e deixe um lance para o rei.|Ahogado: tablas. Reinicia y deja una jugada al rey.|Stalemate: a draw. Restart and leave the king a move.|Пат, ничья. Начните заново и оставьте королю ход.'):t('Empate. Recomece e proteja as suas peças.|Tablas. Reinicia y protege tus piezas.|A draw. Restart and guard your pieces.|Ничья. Начните заново и берегите фигуры.'));return true}return false}
if(ended())return
let u;try{u=(await askEngine(c.fen(),{depth:8}))[0]?.pv[0]}catch{}
if(run!==begRun||a!==begAt)return
let m=c.move(u?uciMove(u):c.moves()[0]);if(ended())return begDraw({c,me:a.me,last:[m.from,m.to]})
begText('#begMsg','');begDraw({c,me:a.me,free:true,last:[m.from,m.to],play:begPlay})}
async function begHint(){
if(begAt.star)return
let a=begAt,run=begRun,s=a.l[2][a.i],c=a.c,u;if(a.over||c.turn()!==a.me||c.isGameOver())return;a.slips++;a.bad++
if(s[0]==='m')u=s[2]==='#'?c.moves({verbose:true}).find(m=>m.san.endsWith('#'))?.lan:s[2]==='*'?c.moves({verbose:true})[0].lan:s[2].split(' ')[0]
else try{u=(await askEngine(c.fen(),{depth:14}))[0]?.pv[0]}catch{}
if(u&&run===begRun&&a===begAt&&c.turn()===a.me)begCg.setAutoShapes([{orig:u.slice(0,2),dest:u.slice(2,4),brush:'green'}])}
function begFinish(){
if(begAt.course)return csFinish()
let a=begAt,id=a.l[0],ok=a.slips<=1,x=beg.done[id]??={box:0,n:0,due:''},got=a.got.filter(Boolean),stars=got.length?Math.max(1,Math.floor(got.reduce((s,y)=>s+y,0)/got.length)):3;x.n++;x.s=Math.max(x.s||0,stars);x.box=ok?Math.min(YARD.steps.length,x.box+1):Math.max(1,x.box);x.due=addDays(dayKey(),YARD.steps[x.box-1]);begSave()
logTry('iniciante',id,ok,window.performance.now()-a.since,id==='final'||id==='mates'?'final':id==='abertura'||id==='brancas'||id==='pretas'?'desenvolvimento':id==='habitos'?'pendurada':'outro')
let train=a.l[3],next=begNext();begDrop();sheet('iniciante',begTitle(),'<div class="drillEnd">'+(custom.pibble===false?'':dog(1,true))+'<p><b>'+t('Lição concluída: |Lección terminada: |Lesson complete: |Урок пройден: ')+t(a.l[1])+'</b></p><p class="notaLicao">'+starRow(stars)+(x.s>stars?' <small>'+t('Sua melhor nota: |Tu mejor nota: |Your best: |Ваш лучший результат: ')+x.s+' ★</small>':'')+'</p>'+(stars<3?'<button data-beg="'+id+'">'+t('Repetir para ganhar 3 estrelas|Repetir para ganar 3 estrellas|Repeat to earn 3 stars|Повторить и получить 3 звезды')+'</button>':'')+'<p>'+t('Ela volta para revisão em |Vuelve para repaso en |It comes back for review in |Повторение через (дней): ')+YARD.steps[x.box-1]+(lang===3?'':YARD.steps[x.box-1]===1?t(' dia.| día.| day.'):t(' dias.| días.| days.'))+'</p>'+(train?'<button data-begtrain="'+train.join('|')+'">'+t('Treinar as linhas desta abertura|Entrenar las líneas de esta apertura|Practice this opening’s lines|Тренировать варианты этого дебюта')+'</button>':'')+(next?'<button class="main" data-beg="'+next[0]+'">'+t('Próxima: |Siguiente: |Next: |Далее: ')+t(next[1])+'</button>':'')+'<button data-beg="casa">'+backWord()+'</button></div>')}

// ---------- Exercícios de estrelas: só o jogador anda. As regras e a contagem ficam em starGame (licoes.js).
const PIECE_ROLE={R:'rook',B:'bishop',Q:'queen',K:'king',N:'knight',P:'pawn'}
function begFigure(p){html('#begFig',p?'<span class="cg-wrap mini"><piece class="white '+PIECE_ROLE[p]+'"></piece></span>':'')}
function begStars(){
let a=begAt,s=a.l[2][a.i],l=s[2];a.star=starGame(l,s[1],Chess);a.over=false;begText('#begSay',t(s[3]));begText('#begMsg','');begStarActs();begStarDraw(l.h&&!a.bad?l.h.split(' '):[])}
const begCount=()=>{let g=begAt.star;return t('Lances: |Jugadas: |Moves: |Ходы: ')+g.n+' / '+g.need}
function begStarActs(){let a=begAt;html('#begActs','<b class="conta">'+begCount()+'</b><button data-beg="zerar">'+t('Recomeçar|Reiniciar|Restart|Заново')+'</button>'+(a.bad>1||a.star.n>a.star.need?'<button data-beg="pular">'+t('Pular|Saltar|Skip|Пропустить')+'</button>':''))}
function begStarDraw(arrows,last,lock,brush='green'){
let g=begAt.star,dests=new Map();if(!lock)for(let m of g.c.moves({verbose:true}))dests.set(m.from,[...dests.get(m.from)||[],m.to])
begCg.set({fen:g.show(),orientation:side(g.me),turnColor:side(g.me),check:lock==='xeque'?side(g.me==='w'?'b':'w'):g.c.isCheck()?side(g.c.turn()):false,lastMove:last,highlight:{custom:new Map([...g.stars].map(q=>[q,'estrela']))},movable:{free:false,rookCastle:false,color:lock?undefined:side(g.me),dests,events:{after:begStarMove}},selectable:{enabled:true},draggable:{enabled:true},events:{select:undefined},premovable:{enabled:false},disableContextMenu:true})
begCg.setAutoShapes((arrows||[]).map(u=>({orig:u.slice(0,2),dest:u.slice(2,4)||undefined,brush})))}
function begStarMove(x,y){
let a=begAt,g=a.star,run=begRun,s=a.l[2][a.i],l=s[2];if(a.over)return
let r=g.play(queenIt(g.c,x,y));if(!r)return begStarDraw()
playSound(r.took?'capture':'move')
if(r.state==='ok'){let stars=starsFor(g.n-g.need,a.bad,g.need);begStarDraw([],[x,y],true);begDone('',stars);html('#begMsg',starRow(Math.max(stars,a.got[a.i]))+' <span>'+(stars===3?t('Perfeito.|Perfecto.|Perfect.|Отлично.'):g.n>g.need?t('Conseguiu. Dá para fazer em |Conseguido. Se puede hacer en |Done. It can be solved in |Готово. Можно решить за ')+g.need+(lang===3?' ход.':'.'):t('Conseguiu.|Conseguido.|Done.|Готово.'))+'</span>')
if(stars<3)$('#begActs').insertAdjacentHTML('beforeend','<button data-beg="denovo">'+t('Tentar 3 estrelas|Intentar 3 estrellas|Try for 3 stars|Попробовать на 3 звезды')+'</button>');return}
if(r.state==='fail'){a.over=true;begStarDraw(r.bad?[r.bad]:[],[x,y],true,'red');begNo(r.bad?t('Essa peça seria capturada de graça. Tente de novo.|Esa pieza se perdería gratis. Prueba otra vez.|That piece would be lost for nothing. Try again.|Эту фигуру взяли бы даром. Попробуйте ещё раз.'):l.k==='r'||l.k==='R'?t('Assim o roque deixa de ser possível. Tente de novo.|Así el enroque deja de ser posible. Prueba otra vez.|That gives up the right to castle. Try again.|После этого рокировка невозможна. Попробуйте ещё раз.'):'')
html('#begActs','<button class="main" data-beg="zerar">'+t('Tentar de novo|Probar otra vez|Try again|Ещё раз')+'</button>'+(a.bad>1?'<button data-beg="pular">'+t('Pular|Saltar|Skip|Пропустить')+'</button>':''));return $('#begActs .main').focus({preventScroll:true})}
begStarDraw([],r.reply?[r.reply.slice(0,2),r.reply.slice(2,4)]:[x,y]);begStarActs();begText('#begMsg','')}
// A primeira partida da trilha termina a lição quando acaba, com qualquer resultado.
function begGame(){$('#details').close();closePage();openFree({side:'w'});startMatch({level:100,side:'w',bot:'clube',solta:true,treino:false,trilha:true})}
async function begGameOver(){await begLoad();let x=beg.done.primeira??={box:0,n:0,due:''};x.n++;x.s=3;x.box=1;x.due=TRAIL_SKIP;await begSave();logTry('iniciante','primeira',true,0,'outro')}

// ---------- Diagnóstico: 12 questões, até 12 minutos, uma resposta por questão
async function startDiag(){
begDrop();let run=begRun;await begLoad();diag={i:0,s:{r:DIAG.r,rd:DIAG.rd},log:[],used:new Set(),end:Date.now()+DIAG.ms,judge:[...JUDGE].sort(()=>Math.random()-.5),run}
begBoard(t('Teste de nível|Prueba de nivel|Level test|Тест уровня'));diagTick=setInterval(()=>{if(!diag||away('iniciante'))return clearInterval(diagTick);if(Date.now()>=diag.end)return diagEnd();diagClock()},100);diagNext()}
const diagClock=()=>{let e=$('#begCount');if(e&&diag)e.textContent=Math.min(diag.i+1,DIAG.plan.length)+' / '+DIAG.plan.length+' · '+clockText(Math.max(0,(diag.end-Date.now())/1000),600);if(e&&diag)e.classList.toggle('clockRed',diag.end-Date.now()<1e4)}
async function diagNext(){
let d=diag,k=DIAG.plan[d.i];if(!k)return diagEnd()
diagClock();html('#begActs','');begText('#begMsg','')
if(k==='a'){let [fen,right]=d.judge.pop();d.q={k,right,fen};begText('#begSay',t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'));begDraw({fen,me:'w'});return html('#begActs',[t('Brancas|Blancas|White'),t('Igual|Igualado|Equal|Равно'),t('Pretas|Negras|Black')].map((x,i)=>'<button data-diag="'+i+'">'+x+'</button>').join('')+diagSkip())}
let list=DIAG.packs[k],theme=list[Math.floor(Math.random()*list.length)],q=null,at=bandOf(d.s.r)
for(let b of [at,at-1,at+1])if(!q&&b>=0&&b<5)try{q=await pzFrom(theme,b,d.s.r,d.used)}catch{}
if(diag!==d||away('iniciante'))return
if(!q){begDrop();return sheet('iniciante',begTitle(),pupSays(4,t('O teste precisa de internet na primeira vez. Você pode escolher o nível na página anterior.|La prueba necesita internet la primera vez. Puedes elegir el nivel en la página anterior.|The test needs internet the first time. You can pick your level on the previous page.|Для первого теста нужен интернет. Уровень можно выбрать на предыдущей странице.'))+'<button data-beg="casa">'+backWord()+'</button>')}
d.used.add(q.id);let c=new Chess(q.fen)
if(k==='p'){
// Perigoso: o lance que perdeu de verdade no banco. Seguro: a própria solução.
let risky=Math.random()<.5,u=q.line[0];if(!risky){c.move(uciMove(u));u=q.line[1]}
d.q={k,right:risky?1:0,rt:q.rt};begText('#begSay',colorWord(c.turn())+t(' querem jogar o lance da seta. É seguro?| quieren jugar la jugada de la flecha. ¿Es segura?| wants to play the arrow move. Is it safe?|: ход по стрелке. Он безопасен?'))
d.q.fen=c.fen();d.q.u=u;begDraw({c,me:c.turn(),arrows:[u]});return html('#begActs','<button data-diag="0">'+t('Seguro|Segura|Safe|Безопасен')+'</button><button data-diag="1">'+t('Perigoso|Peligrosa|Dangerous|Опасен')+'</button>'+diagSkip())}
let m=c.move(uciMove(q.line[0]));d.q={k,rt:q.rt,line:q.line,i:1,c,me:c.turn(),fen:c.fen()};begText('#begSay',colorWord(c.turn())+t(' jogam. Ache o melhor lance.| juegan. Encuentra la mejor jugada.| to move. Find the best move.|: ваш ход. Найдите лучший.'))
html('#begActs',diagSkip());begDraw({c,me:c.turn(),free:true,last:[m.from,m.to],play:diagMove})}
const diagSkip=()=>'<button data-diag="x">'+t('Não sei|No lo sé|I don’t know|Не знаю')+'</button>'
async function diagMove(a,b){
let d=diag,q=d.q,c=q.c,want=q.line[q.i],u=a+b+(c.get(a)?.type==='p'&&/[18]$/.test(b)?want[4]||'q':''),fen=c.fen();c.move(uciMove(u));begDraw({c,me:q.me,last:[a,b]})
if(u!==want){let fine=c.isCheckmate();if(!fine)try{fine=await pzEqual(fen,want,u)}catch{}if(diag===d&&d.q===q)diagAnswer(fine,{fen,mine:u,right:want});return}
if(++q.i>=q.line.length)return diagAnswer(true,{fen:q.fen,mine:q.line[1],right:q.line[1]})
setTimeout(()=>{if(diag!==d||d.q!==q)return;let m=c.move(uciMove(q.line[q.i++]));begDraw({c,me:q.me,free:true,last:[m.from,m.to],play:diagMove})},calm()?0:350)}
// O que fica guardado de cada questão: posição, a resposta dada e a certa.
function diagShot(q,pick){
if(!q.line)return {fen:q.fen,mine:pick??null,right:q.right,...(q.u?{u:q.u}:{})}
let c=new Chess(q.c.fen()),i=q.i;if(c.turn()!==q.me)c.move(uciMove(q.line[i++]))
return {fen:c.fen(),mine:null,right:q.line[i]}}
function diagAnswer(ok,shot){
let d=diag,q=d?.q;if(!q||q.done)return
q.done=true;d.log.push({k:q.k,ok,...(shot||diagShot(q))});if(q.line)d.s=rate(d.s,q.rt,ok)
d.i++;html('#begActs','');begText('#begMsg',t('Anotado.|Anotado.|Noted.|Записано.'));setTimeout(()=>{if(diag===d)diagNext()},calm()?0:400)}
function diagEnd(){
let d=diag,x=diagResult(d.s.r,d.log),few=d.log.length<6;begDrop()
if(!few){beg.diag={...x,day:dayKey()};beg.test={day:dayKey(),log:d.log};begSave()}
diagShow(few)}
function diagShow(few=false){
begDrop();let x=beg.diag,k=x?tierOf(x.r):0
sheet('iniciante',t('Resultado do teste|Resultado de la prueba|Test result|Результат теста'),few?pupSays(4,t('Poucas respostas para estimar o seu nível. Tente de novo ou escolha você mesmo.|Pocas respuestas para estimar tu nivel. Inténtalo de nuevo o elígelo tú.|Too few answers to estimate your level. Try again or pick it yourself.|Слишком мало ответов для оценки. Попробуйте снова или выберите уровень сами.'))+'<button data-beg="casa">'+backWord()+'</button>':
'<div class="pzHome"><p><b>'+t('Seu ponto de partida: cerca de |Tu punto de partida: cerca de |Your starting point: about |Ваша отправная точка: около ')+x.r+'</b></p><p class="mut">'+t('É uma estimativa com poucas questões. A nota se ajusta nos Problemas.|Es una estimación con pocas preguntas. La nota se ajusta en Problemas.|This is an estimate from a few questions. Puzzles will fine-tune it.|Это оценка по нескольким заданиям. Она уточнится в Задачах.')+'</p><div class="tiles">'+Object.entries(x.areas).map(([a,[o,n]])=>beg.test?'<button data-begarea="'+a+'"><small>'+areaName(a)+'</small><b>'+o+' / '+n+'</b><small>'+t('Rever|Revisar|Review|Разобрать')+'</small></button>':'<div><small>'+areaName(a)+'</small><b>'+o+' / '+n+'</b></div>').join('')+'</div>'+(beg.test?'<button data-beg="rever">'+t('Revisar respostas|Revisar respuestas|Review answers|Посмотреть ответы')+'</button>':'')+(x.weak?'<p>'+t('Área para começar: |Área para empezar: |Area to start with: |С чего начать: ')+'<b>'+areaName(x.weak)+'</b></p>':'')+'<p>'+t('Usar este nível ou escolher outro:|Usar este nivel o elegir otro:|Use this level or pick another:|Использовать этот уровень или выбрать другой:')+'</p><div class="pzThemes niveis">'+levelNames().map((n,i)=>'<button data-beglevel="'+i+'"'+(i===k?' class="main"':'')+'>'+n+'</button>').join('')+'</div></div>')}
// ---------- Rever o teste: uma questão por vez, com a resposta dada e a certa. Sem motor.
let tv=null
const tvList=()=>beg.test.log.filter(x=>(!tv.area||diagArea(x.k)===tv.area)&&(!tv.bad||!x.ok))
function tvOpen(area=''){
begDrop();tv={area,bad:false,i:0};begBoard(area?areaName(area):t('Revisar respostas|Revisar respuestas|Review answers|Посмотреть ответы'),'resultado');tvDraw()}
const tvSan=(fen,u)=>{try{return formatMove(new Chess(fen).move(uciMove(u)))}catch{return u}}
function tvDraw(){
let l=tvList(),x=l[tv.i=Math.max(0,Math.min(tv.i,l.length-1))],head='<label class="switch"><input type="checkbox" id="rvBad" '+(tv.bad?'checked':'')+'> '+t('Só os erros|Solo los errores|Mistakes only|Только ошибки')+'</label>'
$('#begCount').textContent=l.length?(tv.i+1)+' / '+l.length+(x.ok?' ✓':' ✗'):'0'
if(!x){begText('#begSay','');begText('#begMsg',t('Nenhum erro aqui.|Ningún error aquí.|No mistakes here.|Здесь ошибок нет.'),'ok');begCg.set({fen:'8/8/8/8/8/8/8/8',movable:{color:undefined}});begCg.setAutoShapes([]);return html('#begActs',head)}
let c=new Chess(x.fen),turn=c.turn(),none=t('sem resposta|sin respuesta|no answer|нет ответа'),pick=x.k==='a'?[t('Brancas|Blancas|White'),t('Igual|Igualado|Equal|Равно'),t('Pretas|Negras|Black')]:[t('Seguro|Segura|Safe|Безопасен'),t('Perigoso|Peligrosa|Dangerous|Опасен')]
let word=y=>y===null?none:typeof y==='number'?pick[y]:tvSan(x.fen,y),line=typeof x.right==='string'
begText('#begSay',x.k==='a'?t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'):x.k==='p'?t('O lance da seta era seguro? |¿Era segura la jugada de la flecha? |Was the arrow move safe? |Был ли ход по стрелке безопасен? ')+tvSan(x.fen,x.u):colorWord(turn)+t(' jogam. Qual é o melhor lance?| juegan. ¿Cuál es la mejor jugada?| to move. What is the best move?|: ход. Какой лучший?'))
html('#begMsg','<span class="rvMine '+(x.ok?'ok':'no')+'"><i aria-hidden="true"></i>'+t('Sua resposta: |Tu respuesta: |Your answer: |Ваш ответ: ')+'<b>'+esc(word(x.mine))+(x.ok?' ✓':' ✗')+'</b></span>'+(x.mine===x.right?'':'<span class="rvRight"><i aria-hidden="true"></i>'+(x.ok?t('Também servia: |También valía: |Also good: |Тоже подходило: '):t('Resposta certa: |Respuesta correcta: |Correct answer: |Верный ответ: '))+'<b>'+esc(word(x.right))+'</b></span>'));$('#begMsg').className='rv'
let arrow=(u,brush)=>({orig:u.slice(0,2),dest:u.slice(2,4),brush}),show=()=>begCg.setAutoShapes(x.k==='a'?[]:x.k==='p'?[arrow(x.u,'green')]:[...(x.mine&&x.mine!==x.right?[arrow(x.mine,'red')]:[]),arrow(x.right,'green')])
begDraw({c,me:x.k==='a'?'w':turn});show()
html('#begActs','<button data-beg="rvAntes" '+(tv.i?'':'disabled')+'>'+ico('left')+' '+t('Anterior|Anterior|Previous|Назад')+'</button><button class="main" data-beg="rvDepois" '+(tv.i+1<l.length?'':'disabled')+'>'+nextWord()+' '+ico('right')+'</button><button data-beg="rvAnalisa">'+t('Analisar|Analizar|Analyze|Анализ')+'</button>'+head)
playOn(begCg,x.fen);$('#begActs .playOn button')?.addEventListener('click',show)}
document.addEventListener('change',e=>{if(e.target.id==='rvBad'&&tv){tv.bad=e.target.checked;tv.i=0;tvDraw();$('#rvBad')?.focus({preventScroll:true})}})
document.addEventListener('click',async e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset
if(d.beglevel){keep('paw.nivel','eu');await begLoad();await setLevel(+d.beglevel);return openBeginner()}
if(d.begtrain){let [a,f]=d.begtrain.split('|');return startLesson(a,f)}
if(d.diag&&diag){let q=diag.q,pick=d.diag==='x'?null:+d.diag;return q&&diagAnswer(pick!==null&&pick===q.right,diagShot(q,pick))}
if(d.begpromo){if(begAt&&!begAt.over)begMove(d.begpromo.slice(0,2),d.begpromo.slice(2,4),d.begpromo[4]);return}
if(d.begpick&&begAt&&!begAt.over){let s=begAt.l[2][begAt.i];return +d.begpick===s[4]?begDone(lesNote(s[5])):begNo(lesNote(s[5]))}
if(b.id==='begHide'){keep('paw.beg','1');return $('#begCall')?.remove()}
if(d.begarea)return tvOpen(d.begarea)
if(d.begskip!==undefined){await begLoad();for(let id of TRAIL[d.begskip][1])beg.done[id]??={box:1,n:0,due:TRAIL_SKIP};await begSave();return openBeginner()}
if(!d.beg)return
if(d.beg==='rever'){await begLoad();if(beg.test)tvOpen();return}
if(d.beg==='resultado')return beg.diag?diagShow():openBeginner()
if(/^rv/.test(d.beg)&&tv){if(d.beg==='rvAnalisa'){let x=tvList()[tv.i],c=new Chess(x.fen);closePage();return openFree({fen:x.fen,side:x.k==='a'?'w':c.turn()})}tv.i+=d.beg==='rvAntes'?-1:1;return tvDraw()}
if(d.beg==='casa')return begAt?.course?openCourse():openBeginner()
if(d.beg==='diag')return startDiag()
if(d.beg==='mais'&&begAt){if(!begAt.over)return;if(++begAt.i<begAt.l[2].length)return begStep();return begFinish()}
if(d.beg==='dica'&&begAt)return begHint()
if(d.beg==='zerar'&&begAt)return begAt.star?begStars():begStep()
if(d.beg==='denovo'&&begAt)return begStep()
if(d.beg==='jogar')return begGame()
if(d.beg==='voltar'){leaveForHome();return arrive('iniciante')}
if(d.beg==='pular'&&begAt){begAt.slips++;if(begAt.star)begStarDraw([],undefined,true);return begDone('',1)}
begLesson(d.beg)})
// Convite no início para quem ainda não tem partidas; dá para dispensar para sempre. O menu continua com a aba.
// Só sugere com dado de sobra: rating até 600 e precisão média abaixo de 65% nas últimas 5 partidas ou mais.
function begLow(){
if(!historyRows.length)return false
let l=myGames().filter(g=>g.elo&&g.acc!=null).slice(-10);return l.length>=5&&l.at(-1).elo<=600&&l.reduce((a,g)=>a+g.acc,0)/l.length<65}
function begInvite(){
$('#begCall')?.remove();if(homeTab==='plano'||kept('paw.beg')||!$('#homeTabs'))return
let low=accounts.size?begLow():false;if(accounts.size&&!low)return
$('#homeTabs').insertAdjacentHTML('afterend','<aside id="begCall" class="row"><span>'+(low?t('Quer firmar a base? As lições são curtas.|¿Quieres afianzar la base? Las lecciones son cortas.|Want firmer basics? The lessons are short.|Хотите укрепить основы? Уроки короткие.'):t('Começando no xadrez?|¿Empiezas en el ajedrez?|New to chess?|Только начинаете?'))+'</span><button data-go="iniciante">'+(low?PLACES().iniciante[1]:begCall())+'</button><button id="begHide" aria-label="'+t('Não mostrar mais|No mostrar más|Don’t show again|Больше не показывать')+'">×</button></aside>')}
