// ---------- Defesa e conversão: posições das suas partidas, jogadas contra o motor com objetivo medido.
// Chance = win() do site, do seu lado. converta: vez sua com 80% ou mais e a partida não foi ganha. sobreviva: de 35 a 65%, o seu lance caiu para 20% ou menos e você perdeu.
// resista: entre 10 e 30%, sem voltar a passar de 35%, e você perdeu. Objetivo: passar tantos lances sem cair do piso (ou dar mate / empatar, conforme o modo).
const DEF={games:60,shown:6,depth:14,converta:{hold:10,floor:65},sobreviva:{hold:8,floor:30},resista:{hold:8}}
const defTitle=()=>t('Defesa e conversão|Defensa y conversión|Defense and conversion|Защита и реализация')
const defModes=()=>({converta:[t('Converta|Convierte|Convert|Реализуйте'),t('Você estava ganhando e não ganhou|Ibas ganando y no ganaste|You were winning and did not win|Вы выигрывали, но не победили')],sobreviva:[t('Sobreviva|Sobrevive|Survive|Выживите'),t('A posição era defensável e um lance custou a partida|La posición era defendible y una jugada costó la partida|The position was defensible and one move cost the game|Позицию можно было защитить, но один ход стоил партии')],resista:[t('Resista|Resiste|Resist|Сопротивляйтесь'),t('Você estava pior: dificulte ao máximo|Estabas peor: ponlo lo más difícil posible|You were worse: make it as hard as you can|Вы стояли хуже: создайте максимум трудностей')]})
let df=null,dfRun=0,defSpots=[]
const defDone=()=>{try{return JSON.parse(kept('paw.defesa')||'{}')}catch{return {}}}
function defPick(rows,side,res){
let sign=side==='w'?1:-1,pct=x=>{let s=scoreOf(x);return s==null?null:win(sign*s)},mine=rows.map((m,i)=>({i,a:pct((m.scoring||m).before),b:pct((m.scoring||m).after),mine:m.color===side})).filter(x=>x.mine&&x.a!=null&&x.b!=null),out=[]
if(res!=='w'){let x=mine.filter(x=>x.a>=80).at(-1);if(x)out.push(['converta',x])}
if(res==='l'){
let y=mine.filter(x=>x.a>=35&&x.a<=65&&x.b<=20).sort((p,q)=>(q.a-q.b)-(p.a-p.b))[0];if(y)out.push(['sobreviva',y])
let k=mine.findIndex((x,i)=>x.i>=14&&x.a>=10&&x.a<=30&&mine.slice(i).every(z=>z.a<=35));if(k>=0&&mine[k]!==y)out.push(['resista',mine[k]])}
return out}
function defFind(){
let out=[];for(let g of myGames().slice(-DEF.games)){let r=historyRows[g.row],best=Object.keys(r.analyses||{}).map(Number).sort((a,b)=>b-a)[0],rows=r.analyses?.[best]?.moves;if(!rows||!g.side)continue
let picks=defPick(rows,g.side,g.res);if(!picks.length)continue
let c=new Chess(tagsOf(r.pgn).FEN||undefined),want=new Map(picks.map(([k,x])=>[x.i,[k,x]]));try{rows.forEach((m,i)=>{let w=want.get(i);if(w&&c.moves().length>1)out.push({id:g.key+':'+w[0]+i,mode:w[0],fen:c.fen(),side:g.side,p:w[1].a,ply:i+1,foe:g.foe||'—',when:g.when,row:g.row,san:m.san});c.move(m.san)})}catch{}}
return out.sort((a,b)=>b.when-a.when)}
function defDrop(){dfRun++;df=null;thDrop()}
async function openDefense(){
defDrop();let run=dfRun;sheet('defesa',defTitle(),pupWait());if(!historyRows.length)await historyList();if(away('defesa')||run!==dfRun)return
defSpots=defFind();let done=defDone(),M=defModes()
sheet('defesa',defTitle(),'<p>'+t('Posições das suas partidas, jogadas contra o Stockfish até cumprir o objetivo.|Posiciones de tus partidas, jugadas contra Stockfish hasta cumplir el objetivo.|Positions from your games, played against Stockfish until you reach the goal.|Позиции из ваших партий: играйте против Stockfish до выполнения цели.')+'</p>'+(defSpots.length?'':'<p>'+t('Ainda não há posições. Elas aparecem quando você analisa partidas suas que perdeu ou deixou escapar.|Aún no hay posiciones. Aparecen cuando analizas partidas tuyas que perdiste o dejaste escapar.|No positions yet. They appear once you analyze games you lost or let slip.|Пока позиций нет. Они появятся после анализа партий, которые вы проиграли или упустили.')+'</p><button class="main" data-go="partidas">'+t('Trazer uma partida|Traer una partida|Bring a game|Добавить партию')+'</button>')+
Object.entries(M).map(([k,[n,what]])=>{let l=defSpots.filter(x=>x.mode===k),ok=l.filter(x=>done[x.id]?.ok).length,next=l.find(x=>!done[x.id]?.ok)||l[0];return !l.length?'':'<section class="defM"><h4>'+n+' · '+ok+' / '+l.length+'</h4><p class="mut">'+what+'. '+defGoal(k,next.p)+'</p><button class="main" data-def="'+esc(next.id)+'">'+(ok===l.length?t('Jogar de novo|Jugar otra vez|Play again|Сыграть ещё'):t('Jogar a próxima|Jugar la siguiente|Play the next one|Играть следующую'))+'</button><div class="endList">'+l.slice(0,DEF.shown).map(x=>'<button data-def="'+esc(x.id)+'">'+miniBoard(x.fen.split(' ')[0],n).split('<small>')[0]+'<b>'+(done[x.id]?.ok?'✓ ':'')+esc(x.foe)+'</b><small>'+colorWord(x.side)+' · '+Math.round(x.p)+'%</small></button>').join('')+'</div></section>'}).join('')+
'<details class="how"><summary>'+t('Como as posições são escolhidas|Cómo se eligen las posiciones|How positions are chosen|Как выбираются позиции')+'</summary><p>'+t('Converta: na sua vez você tinha 80% de chance ou mais e não ganhou. Sobreviva: você tinha entre 35% e 65%, o seu lance levou a 20% ou menos e você perdeu. Resista: você tinha entre 10% e 30%, não voltou a passar de 35% e perdeu.|Convierte: en tu turno tenías un 80% o más y no ganaste. Sobrevive: tenías entre 35% y 65%, tu jugada llevó a 20% o menos y perdiste. Resiste: tenías entre 10% y 30%, no volviste a pasar del 35% y perdiste.|Convert: on your turn you had 80% or more and did not win. Survive: you had 35% to 65%, your move dropped it to 20% or less and you lost. Resist: you had 10% to 30%, never got back above 35% and lost.|Реализуйте: на своём ходу у вас было 80% и более, но вы не победили. Выживите: было от 35% до 65%, ваш ход опустил шансы до 20% и ниже, партия проиграна. Сопротивляйтесь: было от 10% до 30%, выше 35% шансы не поднимались, партия проиграна.')+'</p></details>')}
const defFloor=(k,p)=>k==='resista'?Math.max(4,Math.round(p/2)):DEF[k].floor
function defGoal(k,p){let n=DEF[k].hold,f=defFloor(k,p);return k==='converta'?t('Objetivo: dar mate, ou fazer |Objetivo: dar mate, o hacer |Goal: checkmate, or make |Цель: мат или ')+n+t(' lances sem cair abaixo de | jugadas sin bajar del | moves without dropping below | ходов, не опускаясь ниже ')+f+'%.':t('Objetivo: fazer |Objetivo: hacer |Goal: make |Цель: ')+n+t(' lances sem cair abaixo de | jugadas sin bajar del | moves without dropping below | ходов, не опускаясь ниже ')+f+t('%, ou empatar.|%, o hacer tablas.|%, or draw.|%, или ничья.')}
function defPlay(id){
let x=defSpots.find(y=>y.id===id);if(!x)return;defDrop()
let c=new Chess(x.fen);df={x,c,me:x.side,moves:0,slips:0,busy:false,over:false,now:x.p,floor:defFloor(x.mode,x.p),since:window.performance.now()}
begBoard(defModes()[x.mode][0],'casa','defesa','df');begText('#begSay',colorWord(x.side)+'. '+defGoal(x.mode,x.p));html('#begActs','<button data-df="melhor">'+t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход')+'</button><button data-df="zerar">'+t('Recomeçar|Reiniciar|Restart|Заново')+'</button>');dfDraw()}
function dfDraw(last,arrows){let p=df;begDraw({c:p.c,me:p.me,free:!p.busy&&!p.over&&p.c.turn()===p.me,last,play:dfMove,arrows});begText('#begCount',p.moves+' / '+DEF[p.x.mode].hold+' · '+Math.round(p.now)+'%')}
async function dfMove(a,b){
let p=df,c=p.c,before=c.fen(),alive=()=>df===p&&!away('defesa'),m=c.move(uciMove(queenIt(c,a,b)));p.busy=true;dfDraw([a,b]);begText('#begMsg','')
if(c.isCheckmate())return dfFinish()
if(c.isGameOver())return p.x.mode==='converta'?dfSlip(before,t('Isso é empate.|Eso es tablas.|That is a draw.|Это ничья.')):dfFinish()
let e=null;try{[e]=await askEngine(c.fen(),{depth:DEF.depth})}catch{}
if(!alive())return
if(!e){p.c=new Chess(before);p.busy=false;dfDraw();return begText('#begMsg',t('O motor não respondeu. Tente o lance de novo.|El motor no respondió. Repite la jugada.|The engine did not respond. Try the move again.|Движок не ответил. Повторите ход.'),'no')}
let now=e.mate!=null?(e.mate>0?0:100):win(-e.cp)
if(now<p.floor)return dfSlip(before,formatMove(m)+': '+Math.round(p.now)+'% → '+Math.round(now)+'%.')
p.now=now;p.moves++;await new Promise(r=>setTimeout(r,calm()?0:260));if(!alive())return
let r=c.move(uciMove(e.pv[0])),last=[r.from,r.to];p.busy=false
if(c.isGameOver()){if(c.isCheckmate()||p.x.mode==='converta'){p.over=true;dfDraw(last);return begText('#begMsg',(c.isCheckmate()?t('Mate.|Mate.|Checkmate.|Мат.'):t('Empate.|Tablas.|A draw.|Ничья.'))+' '+t('Recomece e tente outro caminho.|Reinicia y prueba otro camino.|Restart and try another way.|Начните заново и попробуйте иначе.'),'no')}return dfFinish(last)}
if(p.moves>=DEF[p.x.mode].hold)return dfFinish(last)
dfDraw(last);begText('#begMsg',t('Segue firme.|Sigue firme.|Still holding.|Держитесь.'),'ok')}
function dfSlip(before,text){let p=df;p.slips++;p.c=new Chess(before);p.busy=false;dfDraw();html('#begMsg',text+' '+t('Voltei o lance: tente outro.|Volví atrás: prueba otra.|I took it back: try another.|Я вернул ход: попробуйте другой.'));$('#begMsg').className='no'}
async function dfBest(){
let p=df;if(!p||p.busy||p.over)return;p.slips++;let was=p.c.fen(),u;try{u=(await askEngine(was,{depth:DEF.depth}))[0]?.pv[0]}catch{}
if(df===p&&!away('defesa')&&u&&!p.busy&&p.c.fen()===was)dfDraw(undefined,[u])}
function dfFinish(last){
let p=df,clean=p.slips===0,all=defDone(),x=all[p.x.id]||{n:0,ok:false};p.over=true;p.busy=false;dfDraw(last)
all[p.x.id]={n:x.n+1,ok:true,clean:x.clean||clean};let ids=Object.keys(all);for(let k of ids.slice(0,Math.max(0,ids.length-400)))delete all[k];keep('paw.defesa',JSON.stringify(all));logTry('defesa',p.x.id,clean,window.performance.now()-p.since,'outro',p.x.fen)
let l=defSpots.filter(y=>y.mode===p.x.mode),next=l.find(y=>!all[y.id]?.ok)
html('#begMsg','<b>✓ '+t('Objetivo cumprido!|¡Objetivo cumplido!|Goal reached!|Цель достигнута!')+'</b> '+(clean?t('Sem nenhum tropeço.|Sin ningún tropiezo.|Without a single slip.|Без единой ошибки.'):t('Tropeços: |Tropiezos: |Slips: |Ошибок: ')+p.slips+'.')+' '+t('Na partida você jogou |En la partida jugaste |In the game you played |В партии вы сыграли ')+formatMove(p.x.san,p.x.side)+'.');$('#begMsg').className='ok'
html('#begActs',(next?'<button class="main" data-def="'+esc(next.id)+'">'+nextWord()+'</button>':'')+'<button data-df="zerar">'+t('Jogar de novo|Jugar otra vez|Play again|Сыграть ещё')+'</button><button data-history="'+p.x.row+'" data-ply="'+p.x.ply+'">'+t('Ver na partida|Ver en la partida|See it in the game|Открыть в партии')+'</button>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-def],[data-df]');if(!b)return
if(b.dataset.def)return defPlay(b.dataset.def)
let k=b.dataset.df;if(k==='casa')return openDefense()
if(!df)return
if(k==='zerar')return defPlay(df.x.id)
if(k==='melhor')return dfBest()})
