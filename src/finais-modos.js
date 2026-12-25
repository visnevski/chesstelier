// ---------- Academia de finais, modos: ajuda, tipo de defesa, reconhecer, único lance, prova, posição espelhada e finais das próprias partidas.
const EN_MANY=14,EN_QUIZ=10,EN_EXAM=5
let endCfg={help:true,def:'perfeita'},endMine=new Map(),endTest=null
try{let x=JSON.parse(kept('paw.finais')||'{}');endCfg={help:x.help!==false,def:['perfeita','solta','humana'].includes(x.def)?x.def:'perfeita'}}catch{}
const endFind=id=>ENDS.find(x=>x[0]===id)||endMine.get(id)?.e
const endMen=fen=>fen.split(' ')[0].replace(/[\d/]/g,'')
// Tipo de final pelo material, na mesma ordem dos grupos da academia.
function endKind(fen){
let m=endMen(fen).replace(/[kK]/g,''),low=m.replace(/[pP]/g,'').toLowerCase()
if(!low)return m.length===1?1:3
if(!/[pP]/.test(m)&&(m===m.toLowerCase()||m===m.toUpperCase()))return low==='bn'||low==='nb'?6:0
if(/^r+$/.test(low))return 5;if(/^b+$/.test(low))return 7;if(/^n+$/.test(low))return 8;if(low.length===2&&low.includes('b')&&low.includes('n'))return 9;if(/^q+$/.test(low))return 10;return 11}
const endFlipFile=s=>'abcdefgh'[7-'abcdefgh'.indexOf(s)]
// Espelhada da esquerda para a direita, a posição tem sempre o mesmo resultado. O conselho troca as colunas junto.
function endMirror(e){
let p=e[2].split(' ');p[0]=p[0].split('/').map(r=>[...r].reverse().join('')).join('/')
return [e[0],e[1],p.join(' '),e[3],e[4].replace(/\b([a-h])([1-8])\b/g,(_,a,b)=>endFlipFile(a)+b)]}
const endHash=s=>{let h=5381;for(let c of s)h=(h*33^c.charCodeAt(0))>>>0;return 'meu'+h.toString(36)}
// Erros em finais das próprias partidas: até 14 peças, sem posição já perdida.
function endOwn(){
endMine=new Map();let out=[]
for(let g of myGames()){cardsOf(g);for(let c of g.cards){
let n=endMen(c.fen).length;if(n>EN_MANY)continue
let x=(c.color==='w'?1:-1)*c.lines[0].v,goal=x>=200?'w':x>-200?'d':'';if(!goal)continue
if(goal==='w'&&/[pP]/.test(endMen(c.fen)))goal='q'
let fen=c.fen.split(' ').slice(0,4).join(' ')+' 0 1',id=endHash(fen),kind=endKind(fen);if(endMine.has(id))continue
let tip=ENDS.find(e=>e[1]===kind)?.[4]||ENDS[0][4],o={e:[id,kind,fen,goal,tip],c,g,kind};endMine.set(id,o);out.push(o)}}
return out.sort((a,b)=>b.c.when-a.c.when)}
// A lição do mesmo tipo: a primeira ainda não vencida; senão, a de revisão mais antiga.
const endTeach=k=>{let l=ENDS.filter(e=>e[1]===k);return l.find(e=>!ends.done[e[0]]?.ok)||l.sort((a,b)=>(ends.done[a[0]]?.due||'')<(ends.done[b[0]]?.due||'')?-1:1)[0]}
// Partidas jogadas depois da primeira lição do tipo: em quantas o final apareceu e em quantas houve erro.
function endAfter(kind,own){
let since=ENDS.filter(e=>e[1]===kind).map(e=>ends.done[e[0]]?.at).filter(Boolean).sort()[0];if(!since)return ''
let later=myGames().filter(g=>dayKey(g.when)>since&&g.mine.some(x=>endMen(x.before).length<=EN_MANY&&endKind(x.before)===kind)),bad=new Set(own.filter(o=>o.kind===kind&&dayKey(o.c.when)>since).map(o=>o.g.key)).size
return later.length?t('Depois da lição: # partidas com este final, % com erro.|Después de la lección: # partidas con este final, % con error.|After the lesson: # games with this ending, % with a mistake.|После урока: партий с таким окончанием #, с ошибкой %.').replace('#',later.length).replace('%',bad):t('Ainda não apareceu em partidas depois da lição.|Aún no apareció en partidas después de la lección.|It has not come up in games since the lesson.|После урока в партиях ещё не встречалось.')}
function endModes(){
let b=(k,v,on,n)=>'<button data-en="'+k+'" data-v="'+v+'" aria-pressed="'+on+'">'+n+'</button>'
let defs=[['perfeita',t('Perfeita|Perfecta|Perfect|Идеальная')],['solta',t('Com falhas|Con fallos|With slips|С ошибками')],['humana',t('Humana (1500)|Humana (1500)|Human (1500)|Человек (1500)')]],due=ENDS.filter(e=>ends.done[e[0]]&&(!ends.done[e[0]].ok||ends.done[e[0]].box<2)).length
return '<section class="endModes"><h4>'+t('Como treinar|Cómo entrenar|How to practice|Как тренироваться')+'</h4><div class="row wrap" role="group" aria-label="'+t('Ajuda|Ayuda|Help|Помощь')+'">'+b('ajuda',1,endCfg.help,t('Com ajuda|Con ayuda|With help|С помощью'))+b('ajuda',0,!endCfg.help,t('Sem ajuda|Sin ayuda|No help|Без помощи'))+'</div><p class="mut">'+(endCfg.help?t('Conselho à vista e lance ruim volta.|Consejo disponible y la mala jugada vuelve atrás.|Advice on hand, and a bad move is taken back.|Есть советы, плохой ход возвращается.'):t('Sem conselho. Um lance que perde o resultado encerra o final.|Sin consejo. Una jugada que pierde el resultado termina el final.|No advice. A move that spoils the result ends the attempt.|Без советов. Ход, меняющий результат, завершает попытку.'))+'</p><div class="row wrap" role="group" aria-label="'+t('Defesa|Defensa|Defense|Защита')+'"><span>'+t('Defesa|Defensa|Defense|Защита')+'</span>'+defs.map(([k,n])=>b('defesa',k,endCfg.def===k,n)).join('')+'</div><div class="row wrap"><button data-en="reconhecer">'+t('Ganha ou empata?|¿Gana o empata?|Win or draw?|Выигрыш или ничья?')+'</button><button data-en="unico">'+t('Único lance|Única jugada|Only move|Единственный ход')+'</button><button data-en="prova">'+t('Prova: 5 finais|Prueba: 5 finales|Exam: 5 endgames|Экзамен: 5 окончаний')+'</button>'+(due?'<button data-en="fracos">'+t('Ainda não dominados|Aún no dominados|Not mastered yet|Ещё не освоенные')+' ('+due+')</button>':'')+'</div></section>'}
function endOwnHtml(){
let own=endOwn();if(!own.length)return '<section class="endOwn"><h4>'+t('Dos seus jogos|De tus partidas|From your games|Из ваших партий')+'</h4><p class="mut">'+t('Nenhum erro em final com até 14 peças nas partidas analisadas.|Ningún error en finales de hasta 14 piezas en las partidas analizadas.|No mistakes in endings with up to 14 pieces in your analyzed games.|В проанализированных партиях нет ошибок в окончаниях до 14 фигур.')+'</p></section>'
let names=endLevels(),kinds=[...new Set(own.map(o=>o.kind))]
return '<section class="endOwn"><h4>'+t('Dos seus jogos|De tus partidas|From your games|Из ваших партий')+' · '+own.length+'</h4>'+kinds.map(k=>{let l=own.filter(o=>o.kind===k),les=endTeach(k)
return '<details'+(k===kinds[0]?' open':'')+'><summary><b>'+names[k]+'</b> · '+l.length+'</summary><p>'+(les?'<button data-end="'+les[0]+'">'+t('Lição para isto|Lección para esto|Lesson for this|Урок по теме')+': '+endGoal(les)+'</button> ':'')+'<small>'+endAfter(k,own)+'</small></p><div class="endList">'+l.slice(0,8).map(o=>{let x=ends.done[o.e[0]];return '<button data-end="'+o.e[0]+'">'+miniBoard(o.e[2].split(' ')[0],endGoal(o.e)).split('<small>')[0]+'<b>'+(x?.ok?'✓ ':'')+endGoal(o.e)+'</b><small>'+esc((o.c.color==='w'?o.c.black:o.c.white)||'?')+' · '+t('lance |jugada |move |ход ')+o.c.fen.split(' ')[5]+(x&&x.due<=dayKey()?' · '+t('rever|repasar|review|повторить'):'')+'</small></button>'}).join('')+'</div></details>'}).join('')+'</section>'}
// Defesa: perfeita é a primeira da tablebase; com falhas sorteia, puxando para as melhores; humana usa a rede Maia 1500.
async function endReply(p,list,best){
if(endCfg.def==='solta'&&list.length>1)return list[Math.floor(Math.random()**2*list.length)].uci
if(endCfg.def==='humana')try{
let x=CLB.find(x=>x.n===1500&&x.net)||CLB.filter(x=>x.net).at(-1),c=p.c,legal=c.moves({verbose:true}).map(m=>m.lan),net=await clbLoad(x.net),l=clbMoves(net,[...c.history({verbose:true}).map(m=>m.before),c.fen()].slice(-9),legal);return clbTemper(l,x)}catch{p.plain=true}
return best}
const endMix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
// Reconhecer o resultado e achar o único lance: séries curtas, com a resposta explicada.
function endQuiz(kind){
enDrop();let pool=kind==='unico'?ENDS.filter(e=>ENDS_ONLY[e[0]]):[...endMix(ENDS.filter(e=>e[3]==='d')).slice(0,EN_QUIZ/2),...endMix(ENDS.filter(e=>e[3]!=='d'&&e[1]>0)).slice(0,EN_QUIZ/2)]
endTest={kind,list:endMix(pool).slice(0,EN_QUIZ).map(e=>Math.random()<.5?endMirror(e):e),at:0,ok:0};endAsk()}
function endAsk(){
let q=endTest,e=q.list[q.at];if(!e)return endSum()
let c=new Chess(e[2]);en={e,c,me:c.turn(),quiz:true,moves:0,slips:0,over:false,busy:q.kind!=='unico'}
begBoard(q.kind==='unico'?t('Único lance|Única jugada|Only move|Единственный ход'):t('Ganha ou empata?|¿Gana o empata?|Win or draw?|Выигрыш или ничья?'),'casa','finais','en')
begDraw({c,me:en.me,free:q.kind==='unico',play:endOne});$('#begCount').textContent=(q.at+1)+' / '+q.list.length
begText('#begSay',colorWord(en.me)+': '+(q.kind==='unico'?(e[3]==='d'?t('só um lance empata.|solo una jugada empata.|only one move draws.|ничью даёт один ход.'):t('só um lance ganha.|solo una jugada gana.|only one move wins.|выигрывает один ход.')):t('é a sua vez. Com jogo perfeito, qual é o resultado?|te toca. Con juego perfecto, ¿cuál es el resultado?|you are to move. With perfect play, what is the result?|ваш ход. Какой результат при идеальной игре?')))
html('#begActs',q.kind==='unico'?'':'<button class="main" data-en="palpite" data-v="w">'+t('Ganho|Gano|I win|Выигрыш')+'</button><button data-en="palpite" data-v="d">'+t('Empate|Tablas|Draw|Ничья')+'</button>')}
function endOne(a,b){
let p=en;if(!p?.quiz||p.over)return;let u=queenIt(p.c,a,b),x=ENDS_ONLY[p.e[0]],mir=p.e[2]!==ENDS.find(e=>e[0]===p.e[0])[2],want=mir?endFlipFile(x[0])+x[1]+endFlipFile(x[2])+x.slice(3):x
endTold(u.slice(0,4)===want.slice(0,4),want)}
function endTold(ok,arrow){
let q=endTest,p=en;p.over=true;if(ok)q.ok++
begDraw({c:p.c,me:p.me,free:false,arrows:arrow?[arrow]:undefined})
html('#begMsg','<b>'+(ok?'✓ '+t('Certo.|Bien.|Correct.|Верно.'):'✗ '+t('Não.|No.|No.|Нет.'))+'</b> '+(q.kind==='unico'?'':(p.e[3]==='d'?t('É empate. |Son tablas. |It is a draw. |Это ничья. '):t('Está ganho. |Está ganado. |It is winning. |Это выигрыш. ')))+esc(t(p.e[4])));$('#begMsg').className=ok?'ok':'no'
html('#begActs','<button class="main" data-en="seguir">'+nextWord()+'</button><button data-end="'+p.e[0]+'">'+t('Jogar este final|Jugar este final|Play this ending|Сыграть это окончание')+'</button>');$('#begActs button').focus({preventScroll:true})}
function endSum(){
let q=endTest;en=null;endTest=null
sheet('finais',endTitle(),'<div class="begHome"><h4>'+(q.kind==='prova'?t('Resultado da prova|Resultado de la prueba|Exam result|Результат экзамена'):t('Resultado|Resultado|Result|Результат'))+'</h4><p class="begBig"><b>'+q.ok+' / '+q.list.length+'</b></p>'+(q.miss?.length?'<ul>'+q.miss.map(id=>{let e=endFind(id);return '<li><button data-end="'+id+'">'+endLevels()[e[1]]+' · '+endGoal(e)+'</button></li>'}).join('')+'</ul>':'')+'<div class="row wrap"><button class="main" data-en="'+(q.kind==='unico'?'unico':q.kind==='prova'?'prova':'reconhecer')+'">'+t('Outra série|Otra serie|Another set|Ещё серия')+'</button><button data-en="casa">'+endTitle()+'</button></div></div>')}
function endExam(){
enDrop();let l=endMix(ENDS.filter(e=>e[1]>0)),by=new Set(),pick=[];for(let e of l)if(!by.has(e[1])&&pick.length<EN_EXAM){by.add(e[1]);pick.push(e)}
endTest={kind:'prova',list:pick,at:0,ok:0,miss:[]};endPlay(pick[0][0],{exam:true})}
function endStep(ok){
let q=endTest;if(q?.kind!=='prova')return false;if(ok)q.ok++;else q.miss.push(en.e[0]);q.at++
html('#begActs','<button class="main" data-en="seguir">'+(q.at<q.list.length?nextWord()+' ('+(q.at+1)+' / '+q.list.length+')':t('Ver resultado|Ver resultado|See result|Результат'))+'</button>');return true}
function endMode(k,v){
if(k==='ajuda'||k==='defesa'){if(k==='ajuda')endCfg.help=v==='1';else endCfg.def=v;try{localStorage.setItem('paw.finais',JSON.stringify(endCfg))}catch{};let box=document.querySelector('.endModes');box.outerHTML=endModes();document.querySelector('.endModes [data-en="'+k+'"][data-v="'+v+'"]')?.focus();return true}
if(k==='reconhecer'||k==='unico'){endQuiz(k);return true}
if(k==='prova'){endExam();return true}
if(k==='fracos'){let l=ENDS.filter(e=>ends.done[e[0]]&&(!ends.done[e[0]].ok||ends.done[e[0]].box<2));if(l.length)endPlay(endMix(l)[0][0]);return true}
if(k==='palpite'){if(en?.quiz&&!en.over)endTold((en.e[3]==='d')===(v==='d'));return true}
if(k==='seguir'&&endTest){if(endTest.kind==='prova'){let e=endTest.list[endTest.at];e?endPlay(e[0],{exam:true}):endSum()}else{endTest.at++;endAsk()}return true}
if(k==='espelho'&&en){endPlay(en.e[0],{mirror:!en.mirror});return true}
return false}
