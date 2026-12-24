// ---------- Pensar primeiro: partida real, quem está melhor? e a minha análise. O motor só fala depois da resposta.
const thTitle=()=>t('Pensar primeiro|Pensar primero|Think first|Сначала подумать')
const ideaName=k=>({atacar:t('Atacar|Atacar|Attack|Атаковать'),defender:t('Defender|Defender|Defend|Защититься'),desenvolver:t('Desenvolver|Desarrollar|Develop|Развиваться'),estrutura:t('Melhorar os peões|Mejorar los peones|Improve the pawns|Улучшить пешки'),combinar:t('Combinar|Combinar|Combine|Провести комбинацию'),simplificar:t('Simplificar|Simplificar|Simplify|Упростить')})[k]
const factorName=k=>({material:t('Material|Material|Material|Материал'),rei:t('Segurança do rei|Seguridad del rey|King safety|Безопасность короля'),estrutura:t('Estrutura de peões|Estructura de peones|Pawn structure|Пешечная структура'),atividade:t('Atividade das peças|Actividad de las piezas|Piece activity|Активность фигур'),espaco:t('Espaço|Espacio|Space|Пространство'),casas:t('Casas fracas|Casillas débiles|Weak squares|Слабые поля')})[k]
const factorWhy=k=>({material:t('Conte as peças: há mais força de um lado.|Cuenta las piezas: hay más fuerza en un lado.|Count the pieces: one side has more.|Посчитайте фигуры: у одной стороны их больше.'),rei:t('Um rei tem peões na frente; o outro está mais aberto, com a dama inimiga em jogo.|Un rey tiene peones delante; el otro está más abierto, con la dama rival en juego.|One king has pawns in front; the other is more open with the enemy queen around.|Один король прикрыт пешками, другой открыт, и ферзь соперника на доске.'),estrutura:t('Um lado tem mais peões dobrados ou isolados, que precisam de defesa.|Un lado tiene más peones doblados o aislados, que necesitan defensa.|One side has more doubled or isolated pawns to look after.|У одной стороны больше сдвоенных или изолированных пешек, их надо защищать.'),atividade:t('As peças de um lado alcançam muito mais casas.|Las piezas de un lado alcanzan muchas más casillas.|One side’s pieces reach many more squares.|Фигуры одной стороны держат гораздо больше полей.'),espaco:t('Um lado controla mais casas no campo do outro.|Un lado controla más casillas en el campo del otro.|One side controls more squares in the other’s half.|Одна сторона контролирует больше полей в чужом лагере.'),casas:t('Há uma peça apoiada numa casa de onde nenhum peão pode expulsá-la.|Hay una pieza apoyada en una casilla de donde ningún peón puede echarla.|A piece sits supported on a square no pawn can chase it from.|Фигура стоит под защитой на поле, откуда её не прогонит ни одна пешка.')})[k]
const lvNames=()=>[t('Pretas muito melhor|Negras mucho mejor|Black much better|У чёрных намного лучше'),t('Pretas melhor|Negras mejor|Black better|У чёрных лучше'),t('Igual|Igualado|Equal|Равно'),t('Brancas melhor|Blancas mejor|White better|У белых лучше'),t('Brancas muito melhor|Blancas mucho mejor|White much better|У белых намного лучше')]
let th=null,mine=null
const mineOk=v=>Object.entries(v).length<=200&&Object.values(v).every(g=>Number.isFinite(g.at)&&Object.entries(g.p).every(([k,x])=>/^\d{1,3}$/.test(k)&&Number.isInteger(x.lv)&&x.lv>=0&&x.lv<5&&Array.isArray(x.c)&&x.c.length<4&&x.c.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&Number.isInteger(x.pick)&&typeof x.threat==='string'&&x.threat.length<=160&&typeof x.why==='string'&&x.why.length<=300))
async function mineLoad(){if(!mine){let x=null;try{x=await metaStore('readonly',s=>s.get('minhas'))}catch{}mine=x&&mineOk(x)?x:{}}return mine}
const mineSave=()=>{let k=Object.keys(mine).sort((a,b)=>mine[b].at-mine[a].at);for(let x of k.slice(200))delete mine[x];return metaStore('readwrite',s=>s.put(mine,'minhas')).catch(()=>{})}
const rowKey=r=>String(r.gameKey||histID(r.pgn)).slice(0,200)
function thDrop(){th=null;prDrop()}
const rowFens=r=>{let c=new Chess();c.loadPgn(r.pgn);let h=c.history({verbose:true});return {h,fens:[...h.map(m=>m.before),...(h.length?[h.at(-1).after]:[])]}}
async function openThink(){
thDrop();let run=prRun;sheet('pensar',thTitle(),pupWait());if(!historyRows.length)await historyList();await mineLoad();await pzLoad();if(away('pensar')||run!==prRun)return
let card=(k,title,text)=>'<div class="step plain"><span><b>'+title+'</b><small>'+text+'</small></span><button class="main" data-th="'+k+'">'+pzStartWord()+'</button></div>',rows=historyRows.slice(0,12)
sheet('pensar',thTitle(),'<div class="pzHome">'+pupSays(13,t('Aqui você decide primeiro. O motor fica calado até a sua resposta.|Aquí decides tú primero. El motor calla hasta tu respuesta.|Here you decide first. The engine stays quiet until you answer.|Здесь сначала решаете вы. Движок молчит до вашего ответа.'))+
card('real',t('Partida real|Partida real|Real game|Как в партии'),t('Uma posição sem aviso de tática. Escolha a ideia e jogue o lance.|Una posición sin aviso de táctica. Elige la idea y juega.|A position with no hint of tactics. Pick the idea and play the move.|Позиция без намёка на тактику. Выберите идею и сделайте ход.'))+
card('nota',t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'),t('Julgue a posição e diga o motivo, sem número nenhum.|Juzga la posición y di el motivo, sin números.|Judge the position and say why, no numbers needed.|Оцените позицию и назовите причину, без чисел.'))+
card('lab',labTitle(),t('Calcule sem mexer as peças e escreva as variantes. O motor confere.|Calcula sin mover las piezas y escribe las variantes. El motor comprueba.|Calculate without moving the pieces and type your lines. The engine checks them.|Считайте, не двигая фигуры, и запишите варианты. Движок проверит.'))+
'<h4 id="thMine">'+t('Minha análise de uma partida|Mi análisis de una partida|My own analysis of a game|Мой разбор партии')+'</h4>'+(rows.length?'<div class="begList">'+rows.map((r,i)=>{let g=tagsOf(r.pgn),n=Object.keys(mine[rowKey(r)]?.p||{}).length;return '<button data-thgame="'+i+'"><span>'+esc(g.White||'?')+' × '+esc(g.Black||'?')+'<small>'+esc(localDate(g,r.time))+(n?' · '+t('respostas: |respuestas: |answers: |ответов: ')+n:'')+'</small></span></button>'}).join('')+'</div>':'<p class="mut">'+t('Analise uma partida primeiro. Depois ela aparece aqui.|Analiza una partida primero. Luego aparece aquí.|Analyze a game first. Then it shows up here.|Сначала разберите партию. Потом она появится здесь.')+'</p>')+'</div>')}

// ---------- Rodadas de posições
// Posição: metade das partidas do usuário, metade do banco. No banco, antes do golpe ou depois dele resolvido.
async function thSpot(p){
if(historyRows.length&&Math.random()<.5){let {fens}=rowFens(historyRows[Math.floor(Math.random()*historyRows.length)]),i=8+Math.floor(Math.random()*Math.max(1,fens.length-10)),fen=fens[i];if(fen&&!p.used.has(fen)){p.used.add(fen);return {id:'jogo:'+fen.split(' ')[0].slice(0,80),fen,mine:true}}return null}
let q=await prPack(p,['garfo','pendurada','cravada','peoes','torres','final'][Math.floor(Math.random()*6)]);if(!q)return null
p.used.add(q.id);let c=new Chess(q.fen),r=Math.random();if(r>.35){c.move(uciMove(q.line[0]));if(r>.65)for(let u of q.line.slice(1))c.move(uciMove(u))}
return {id:q.id,fen:c.fen()}}
async function thMake(p){
for(let n=0;n<20&&th===p;n++){
let x=await thSpot(p);if(!x)continue
let c=new Chess(x.fen);if(c.isGameOver()||c.moves().length<4)continue
if(p.mode==='real'){
let lines=await askEngine(x.fen,{depth:14,multi:4});if(!lines.length||th!==p||goodLines(lines).length>3||lines[0].mate<0||lines[0].cp<-500)continue
let set=ideaSet(x.fen,lines);if(!set.size||set.size>4)continue
return {...x,lines,set}}
if(c.inCheck())continue
let sign=c.turn()==='w'?1:-1,white=e=>e.mate!=null?e:{cp:e.cp*sign},[a]=await askEngine(x.fen,{depth:10});if(!a||a.mate!=null||th!==p)continue
let [b]=await askEngine(x.fen,{depth:15});if(!b||!steady(white(a),white(b)))continue
let lv=levelAt(white(b).cp);if(p.last===lv&&Math.random()<.6)continue
p.last=lv;return {...x,lv,...reasonsFor(x.fen,lv),best:b}}
return null}
function thStart(mode){
thDrop();let p=th={mode,at:0,ok:0,used:new Set(),log:[],done:{}};thBoard(mode);thNext()}
const thBoard=mode=>begBoard(mode==='real'?t('Partida real|Partida real|Real game|Как в партии'):t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'),'casa','pensar','th')
async function thNext(){
let p=th,x=null,bad=false,at=p.at;p.x=null;srBar('pensar');begText('#begCount',(p.at+1)+' / '+THINK.round);begText('#begSay',t('Procurando uma posição…|Buscando una posición…|Finding a position…|Ищем позицию…'));begText('#begMsg','');html('#begActs','')
try{x=await srGet(p,()=>thMake(p))}catch{bad=true}
if(th!==p||p.at!==at||away('pensar'))return
if(!x){thDrop();return sheet('pensar',thTitle(),pupSays(4,bad?t('Sem internet e sem posições guardadas. Conecte uma vez e elas ficam no aparelho.|Sin internet y sin posiciones guardadas. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved positions. Connect once and they stay on your device.|Нет интернета и сохранённых позиций. Подключитесь один раз, и они останутся на устройстве.'):t('Não achei posições novas agora. Tente outra rodada.|No encontré posiciones nuevas ahora. Prueba otra ronda.|No new positions right now. Try another round.|Новых позиций сейчас нет. Попробуйте ещё раунд.'))+'<button data-th="casa">'+backWord()+'</button>')}
if(p.at+1<THINK.round)srGet(p,()=>thMake(p),at+1).catch(()=>{})
let c=new Chess(x.fen);Object.assign(p,{x,arrows:undefined,step:'a',since:window.performance.now(),c,me:c.turn()});begDraw({fen:x.fen,me:p.mode==='nota'?'w':p.me})
let who=(x.mine?t('De uma partida sua. |De una partida tuya. |From one of your games. |Из вашей партии. '):'')+colorWord(c.turn())+t(' jogam. | juegan. | to move. | ходят. ')
if(srShow('pensar'))return begText('#begSay',who)
if(p.mode==='real'){begText('#begSay',who+t('Qual é a ideia do seu lance?|¿Cuál es la idea de tu jugada?|What is the idea of your move?|Какова идея вашего хода?'));return html('#begActs',IDEAS.map(k=>'<button data-thidea="'+k+'">'+ideaName(k)+'</button>').join(''))}
begText('#begSay',who+t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?'));html('#begActs',lvNames().map((n,i)=>'<button data-thlv="'+i+'">'+n+'</button>').reverse().join(''))}
function thIdea(k){let p=th;if(p.step!=='a')return;p.idea=k;p.step='b';begText('#begSay',ideaName(k)+'. '+t('Agora jogue o lance.|Ahora juega.|Now play the move.|Теперь сделайте ход.'));html('#begActs','');begDraw({c:p.c,me:p.me,free:true,play:thMove})}
const thLine=(fen,pv,n=5)=>{let c=new Chess(fen),out=[];for(let u of pv.slice(0,n))try{out.push(formatMove(c.move(uciMove(u))))}catch{break}return out.join(' ')}
async function thMove(a,b){
let p=th,x=p.x,u=queenIt(p.c,a,b),fen=x.fen;if(p.step!=='b')return;p.step='c';p.c.move(uciMove(u));begDraw({fen:p.c.fen(),me:p.me,last:[a,b]});begText('#begMsg',t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…|Проверяем движком…'))
let hit=x.lines.find(l=>l.pv[0]===u),got=hit;if(!got)try{[got]=await askEngine(fen,{depth:14,moves:[u]})}catch{}
if(th!==p||p.x!==x)return
let good=!!got&&moveOk(x.lines[0],got),idea=x.set.has(p.idea),best=goodLines(x.lines),s=motifs(fen,x.lines[0].pv),theme=PROVADOS.find(k=>k!=='mate'&&s.has(k))||(s.has('mate')?'matePerdido':x.set.has('desenvolver')?'desenvolvimento':'outro')
p.arrows=best.map(l=>l.pv[0]);begDraw({fen,me:p.me,arrows:p.arrows})
thOver(good&&idea,theme,'<b>'+(good&&idea?'✓ '+t('Boa ideia e bom lance!|¡Buena idea y buena jugada!|Good idea and good move!|Хорошая идея и хороший ход!'):good?t('O lance serve, mas a ideia era outra.|La jugada vale, pero la idea era otra.|The move works, but the idea was different.|Ход годится, но идея в другом.'):idea?t('A ideia servia, mas o lance não.|La idea valía, pero la jugada no.|The idea was fine, the move was not.|Идея верная, но ход не тот.'):t('Aqui pedia outra coisa.|Aquí pedía otra cosa.|This position needed something else.|Здесь требовалось другое.'))+'</b> '+t('Ideias aceitas: |Ideas aceptadas: |Accepted ideas: |Подходящие идеи: ')+[...x.set].map(ideaName).join(', ')+'. '+t('Lances do motor: |Jugadas del motor: |Engine moves: |Ходы движка: ')+best.map(l=>thLine(fen,l.pv,3)).join(' · ')+'.')}
function thLevel(i){
let p=th,x=p.x;if(p.step!=='a')return;p.lvOk=i===x.lv;p.near=Math.abs(i-x.lv)===1;p.step='b'
if(x.right.length&&(p.lvOk||p.near&&Math.sign(i-2)===Math.sign(x.lv-2))){begText('#begMsg',t('E qual é o motivo principal?|¿Y cuál es el motivo principal?|And what is the main reason?|А какова главная причина?'));return html('#begActs',x.options.map(k=>'<button data-thwhy="'+k+'">'+factorName(k)+'</button>').join(''))}
thJudge(null)}
function thJudge(why){
let p=th,x=p.x,whyOk=why===null||x.right.includes(why),ok=p.lvOk&&whyOk
thOver(ok,x.right.includes('rei')?'reiExposto':'outro','<b>'+(ok?'✓ '+t('Isso!|¡Eso es!|Yes!|Верно!'):p.lvOk?t('A avaliação está certa; o motivo é outro.|La evaluación es correcta; el motivo es otro.|Right evaluation, different reason.|Оценка верная, но причина другая.'):p.near?t('Passou perto.|Estuviste cerca.|Close.|Почти.'):t('Ainda não.|Todavía no.|Not quite.|Пока нет.'))+'</b> '+lvNames()[x.lv]+'. '+x.right.map(k=>'<b>'+factorName(k)+'.</b> '+factorWhy(k)).join(' '))}
function thOver(ok,theme,text){
let p=th;p.step='fim';if(srFirst(p)){if(ok)p.ok++;p.log.push(ok);logTry('pensar',p.mode+':'+p.x.id,ok,window.performance.now()-p.since,theme,p.x.fen)}
html('#begMsg',text);$('#begMsg').className=ok?'ok':'no';html('#begActs','<button class="main" data-th="mais">'+(p.at+1<THINK.round?nextWord():t('Concluir|Terminar|Finish'))+'</button>');srDone('pensar',ok,{fen:p.x.fen,me:p.me,arrows:p.arrows});let go=$('#begActs .main');go.focus({preventScroll:true});go.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
function thEnd(){srClear('pensar');let {ok,log,mode}=th,n=log.length;thDrop();sheet('pensar',thTitle(),'<div class="drillEnd">'+(custom.pibble===false?'':dog(ok*2>=n?1:4,true))+'<p><b>'+ok+t(' de | de | of | из ')+n+'</b></p><button class="main" data-th="'+mode+'">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-th="casa">'+backWord()+'</button></div>')}

// ---------- Minha análise: a partida lance a lance, em tabuleiro próprio, sem barra, seta, cor nem som do motor
async function openMine(i,ply){
thDrop();if(!historyRows.length)await historyList();await mineLoad();let r=historyRows[i];if(!r)return openThink()
let {h,fens}=rowFens(r),key=rowKey(r),saved=mine[key]?.p||{},p=th={mode:'mine',r,i,key,h,fens,at:0}
p.at=ply??Math.min(fens.length-1,Math.max(0,...Object.keys(saved).map(Number)));begBoard(t('Minha análise|Mi análisis|My analysis|Мой разбор'),'casa','pensar','th');mineShow()}
function mineShow(){
let p=th,fen=p.fens[p.at],saved=mine[p.key]?.p[p.at],c=p.c=new Chess(fen),last=p.at&&p.h[p.at-1];p.me=ownedSide(p.r)||'w';p.edit=saved?structuredClone(saved):{lv:null,c:[],pick:0,threat:'',why:''};p.seen=!!saved;p.fresh=false
$('#begCount').textContent=p.at+' / '+(p.fens.length-1);begText('#begSay',(last?Math.ceil(p.at/2)+(p.at%2?'. ':'… '):'')+(last?last.san+' · ':'')+(c.isGameOver()?t('Fim da partida.|Fin de la partida.|End of the game.|Конец партии.'):colorWord(c.turn())+t(' jogam| juegan| to move| ходят')));if(last)$('#begSay').innerHTML=$('#begSay').innerHTML.replace(last.san,formatMove(last))
begText('#begMsg','');mineBoard();mineForm();if(p.seen)mineCompare()}
function mineBoard(){let p=th,last=p.at?p.h[p.at-1]:null;begDraw({c:p.c,me:p.me,free:!p.seen&&!p.c.isGameOver(),last:last?[last.from,last.to]:undefined,arrows:p.edit.c,play:(a,b)=>{mineKeep();let u=queenIt(p.c,a,b),e=p.edit;if(!e.c.includes(u)){if(e.c.length>2)e.c.shift();e.c.push(u);e.pick=Math.min(e.pick,e.c.length-1)}mineBoard();mineForm()}})}
function mineForm(){
let p=th,e=p.edit,nav='<div class="row mineNav"><button data-th="ini" aria-label="'+t('Primeiro lance|Primera jugada|First move|Первый ход')+'">«</button><button data-th="ant" aria-label="'+t('Lance anterior|Jugada anterior|Previous move|Предыдущий ход')+'">‹</button><button data-th="prox" aria-label="'+t('Próximo lance|Jugada siguiente|Next move|Следующий ход')+'">›</button></div>'
if(p.seen||p.c.isGameOver())return html('#begActs',nav)
html('#begActs',nav+'<div class="mineForm"><b>'+t('Quem está melhor?|¿Quién está mejor?|Who is better?|У кого лучше?')+'</b><div class="pzThemes">'+lvNames().map((n,i)=>'<button data-thset="'+i+'" aria-pressed="'+(e.lv===i)+'">'+n+'</button>').reverse().join('')+'</div>'+
'<label>'+t('Qual é a ameaça?|¿Cuál es la amenaza?|What is the threat?|В чём угроза?')+'<input id="thThreat" maxlength="160" value="'+esc(e.threat)+'"></label>'+
'<b>'+t('Lances candidatos: jogue até 3 no tabuleiro e toque no que você escolheria|Jugadas candidatas: juega hasta 3 en el tablero y toca la que elegirías|Candidate moves: play up to 3 on the board and tap the one you would choose|Ходы-кандидаты: сделайте до 3 на доске и нажмите тот, что выбрали бы')+'</b><div class="pzThemes">'+e.c.map((u,i)=>'<button data-thpick="'+i+'" aria-pressed="'+(e.pick===i)+'">'+(e.pick===i?'★ ':'')+formatMove(new Chess(p.c.fen()).move(uciMove(u)))+'</button>').join('')+'</div>'+
'<label>'+t('Por quê?|¿Por qué?|Why?|Почему?')+'<input id="thWhy" maxlength="300" value="'+esc(e.why)+'"></label><button class="main" data-th="comparar"'+(e.lv===null||!e.c.length?' disabled':'')+'>'+t('Comparar com o motor|Comparar con el motor|Compare with the engine|Сравнить с движком')+'</button></div>')}
const mineKeep=()=>{let a=$('#thThreat'),b=$('#thWhy');if(a)th.edit.threat=a.value.trim().slice(0,160);if(b)th.edit.why=b.value.trim().slice(0,300)}
async function mineCompare(){
let p=th,at=p.at,e=p.edit,fen=p.fens[at],sign=p.c.turn()==='w'?1:-1;begText('#begMsg',t('O motor está olhando…|El motor está mirando…|The engine is looking…|Движок смотрит…'))
let lines=[],mineL=[],threat=null;try{lines=await askEngine(fen,{depth:15,multi:3});for(let u of e.c)if(!lines.some(l=>l.pv[0]===u)){if(th!==p||p.at!==at)return;let [x]=await askEngine(fen,{depth:15,moves:[u]});if(x)mineL.push(x)}
if(!p.c.inCheck()){let f=fen.split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';let free;try{free=new Chess(f.join(' '))}catch{}if(free&&!free.isGameOver()){[threat]=await askEngine(f.join(' '),{depth:12});p.pass=f.join(' ')}}}catch{}
if(th!==p||p.at!==at)return
if(!lines.length)return begText('#begMsg',t('O motor não respondeu. A sua resposta ficou guardada.|El motor no respondió. Tu respuesta quedó guardada.|The engine did not answer. Your answer is saved.|Движок не ответил. Ваш ответ сохранён.'))
let best=lines[0],of=u=>[...lines,...mineL].find(l=>l.pv[0]===u),good=u=>of(u)&&moveOk(best,of(u)),lv=best.mate!=null?best.mate*sign>0?4:0:levelAt(best.cp*sign),n=e.c.filter(good).length,played=p.h[at],name=u=>formatMove(new Chess(fen).move(uciMove(u)))
html('#begMsg','<div class="mineRes"><p><b>'+t('Avaliação: |Evaluación: |Evaluation: |Оценка: ')+'</b>'+lvNames()[lv]+(lv===e.lv?' ✓':' · '+t('você: |tú: |you: |вы: ')+lvNames()[e.lv])+'</p><p><b>'+t('Candidatos certos: |Candidatas correctas: |Good candidates: |Верные кандидаты: ')+n+' / '+e.c.length+'.</b> '+e.c.map((u,i)=>(i===e.pick?'★ ':'')+name(u)+(good(u)?' ✓':' ✗')).join(' · ')+'</p><p><b>'+t('Motor: |Motor: |Engine: |Движок: ')+'</b>'+lines.map(l=>thLine(fen,l.pv,4)).join(' · ')+'</p>'+(played?'<p><b>'+t('Na partida: |En la partida: |In the game: |В партии: ')+'</b>'+formatMove(played)+'</p>':'')+(threat?.pv?.length?'<p><b>'+t('Se a vez passasse, a ameaça seria: |Si pasara el turno, la amenaza sería: |If the turn were passed, the threat would be: |Если пропустить ход, угроза такая: ')+'</b>'+thLine(p.pass,threat.pv,1)+(e.threat?' · '+t('você: |tú: |you: |вы: ')+esc(e.threat):'')+'</p>':'')+(e.why?'<p><b>'+t('Seu porquê: |Tu porqué: |Your reason: |Ваша причина: ')+'</b>'+esc(e.why)+'</p>':'')+'<button data-th="refazer">'+t('Responder de novo|Responder otra vez|Answer again|Ответить заново')+'</button></div>')
if(p.fresh){p.fresh=false;logTry('pensar','minha:'+p.key.slice(0,200)+':'+at,good(e.c[e.pick])&&lv===e.lv,null,'outro',fen)}
begDraw({fen,me:p.me,arrows:[best.pv[0]]})}
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-th],[data-thgame],[data-thidea],[data-thlv],[data-thwhy],[data-thset],[data-thpick]');if(!b)return
let d=b.dataset,k=d.th
if(k==='casa')return openThink()
if(k==='real'||k==='nota')return thStart(k)
if(d.thgame)return openMine(+d.thgame)
if(!th)return
if(th.mode==='mine'){mineKeep()
if(d.thset){th.edit.lv=+d.thset;return mineForm()}
if(d.thpick){th.edit.pick=+d.thpick;return mineForm()}
if(['ini','ant','prox'].includes(k)){let to=k==='ini'?0:Math.max(0,Math.min(th.fens.length-1,th.at+(k==='ant'?-1:1)));if(to===th.at)return;th.at=to;closeBookEngine();return mineShow()}
if(k==='refazer'){let x=mine[th.key];delete x.p[th.at];if(!Object.keys(x.p).length)delete mine[th.key];mineSave();return mineShow()}
if(k==='comparar'&&th.edit.lv!==null&&th.edit.c.length){let g=mine[th.key]??={at:0,p:{}};g.at=Date.now();g.p[th.at]=structuredClone(th.edit);mineSave();th.fresh=th.seen=true;mineBoard();mineForm();return mineCompare()}
return}
if(!th.x)return
if(d.thidea)return thIdea(d.thidea)
if(d.thlv)return thLevel(+d.thlv)
if(d.thwhy&&th.step==='b')return thJudge(d.thwhy)
if(k==='mais'&&th.step==='fim'){th.at++;return th.at<THINK.round?thNext():thEnd()}})
