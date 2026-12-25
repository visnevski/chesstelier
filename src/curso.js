// ---------- Curso de estratégia: módulos com teoria, exemplos, exercícios, prova, partida-modelo, revisão e busca nas próprias partidas. Usa o mesmo tabuleiro das lições.
const csTitle=()=>t('Cursos de estratégia e aberturas|Cursos de estrategia y aperturas|Strategy and opening courses|Курсы стратегии и дебютов')
const csBeta=()=>t('Beta: as posições foram conferidas com o motor; os textos ainda não foram revisados por um jogador titulado.|Beta: las posiciones se comprobaron con el motor; un jugador titulado aún no revisó los textos.|Beta: positions were checked with the engine; the texts have not been reviewed by a titled player yet.|Бета: позиции проверены движком, тексты ещё не проверял титулованный шахматист.')
const csFiles=(fen,col)=>{let f=Array.from({length:8},()=>[]);fen.split(' ')[0].split('/').forEach((r,y)=>{let x=0;for(let q of r)if(/\d/.test(q))x+=+q;else{if(q===(col==='w'?'P':'p'))f[x].push(8-y);x++}});return f}
// O que procurar nas partidas da pessoa, por módulo. Devolve o meio-lance em que aparece, ou 0.
const CS_FIND={
avaliar:(g,p)=>{let i=p.findIndex((x,i)=>i>=20&&i<=70&&x.v!=null&&Math.abs(x.v)<=300&&x.color===g.side);return i<0?0:i},
pior:(g,p)=>{let home=g.side==='w'?['a1','b1','c1','f1','g1','h1']:['a8','b8','c8','f8','g8','h8'],used=new Set(p.slice(0,36).flatMap(x=>[x.from,x.to]));return p.length>=36&&home.some(q=>!used.has(q)&&!/^[ah]/.test(q))?35:0},
peoes:(g,p)=>{let i=p.findIndex((x,i)=>i>=16&&csFiles(x.fen,g.side).some((c,k,a)=>c.length>1&&!(a[k-1]?.length||a[k+1]?.length)));return i<0?0:i},
isolado:(g,p)=>{let i=p.findIndex((x,i)=>i>=16&&(f=>f[3].includes(g.side==='w'?4:5)&&!f[2].length&&!f[4].length)(csFiles(x.fen,g.side)));return i<0?0:i}}
const csFindName=()=>({avaliar:t('Suas posições: avalie de cabeça e toque para conferir|Tus posiciones: evalúa de cabeza y toca para comprobar|Your positions: judge them first, then tap to check|Ваши позиции: оцените сами, затем нажмите для проверки'),pior:t('Partidas em que uma peça sua dormiu até o lance 18|Partidas en que una pieza tuya durmió hasta la jugada 18|Games where one of your pieces slept until move 18|Партии, где ваша фигура спала до 18-го хода'),peoes:t('Partidas suas com peões dobrados e isolados|Partidas tuyas con peones doblados y aislados|Your games with doubled isolated pawns|Ваши партии со сдвоенными изолированными пешками'),isolado:t('Partidas suas com o peão isolado no centro|Partidas tuyas con el peón aislado en el centro|Your games with an isolated center pawn|Ваши партии с изолированной пешкой в центре'),abre:t('Suas partidas nesta abertura: o ponto em que você saiu da linha|Tus partidas en esta apertura: el punto en que saliste de la línea|Your games in this opening: where you left the line|Ваши партии в этом дебюте: где вы ушли от линии')})
async function csOwn(k,o){
let out=[],at=Date.now();for(let g of [...myGames(80)].reverse()){
let r=historyRows[g.row],d=Object.keys(r.analyses).map(Number).sort((a,b)=>b-a)[0],rows=r.analyses[d].moves,c=new Chess(),p=[];try{c.loadPgn(r.pgn);p=c.history({verbose:true}).map((m,i)=>({fen:m.before,from:m.from,to:m.to,color:m.color,v:rows[i]?.bestLines?.[0]?scoreOf(rows[i].bestLines[0]):null}))}catch{continue}
let i=k==='abre'?csLeft(o,g.side,p)?.left||0:CS_FIND[k](g,p);if(i)out.push({g,i,fen:p[i].fen});if(out.length>=6)break;if(Date.now()-at>25){await new Promise(ok=>setTimeout(ok));at=Date.now()}}
return out}
// Cursos de abertura: posições da linha por tabuleiro, para reconhecer transposições, e o ponto em que a pessoa saiu dela.
const csKey=fen=>fen.split(' ').slice(0,2).join(' ')
const csPath=o=>{if(o.keys)return o.keys;let c=new Chess();o.keys=new Map();o.line.split(' ').forEach((m,i)=>{let k=csKey(c.fen());c.move(m);o.keys.set(k,i)});o.end=csKey(c.fen());return o.keys}
function csLeft(o,side,p){
if(side!==o.side)return null
let keys=csPath(o),seen=0,left=0;for(let i=0;i<Math.min(p.length,24);i++){let k=keys.get(csKey(p[i].fen));if(k!=null&&k>=4){seen=Math.max(seen,k);if(p[i].color===o.side)left=i}}
return seen>=4?{seen,left}:null}
const CS_ALL=[...COURSE,...COURSE_OPEN]
const csOf=id=>CS_ALL.find(m=>m[0]===id),csDue=()=>CS_ALL.filter(m=>beg.done[m[0]]?.due<=dayKey())
// Quantas vezes a pessoa chegou a cada abertura: só os primeiros lances de cada partida.
async function csPlayed(){let n={};for(let g of myGames(80)){let r=historyRows[g.row],c=new Chess(),p;try{c.loadPgn(r.pgn);p=c.history({verbose:true}).slice(0,12).map(m=>({fen:m.before,color:m.color}))}catch{continue}for(let m of COURSE_OPEN)if(csLeft(m[5],g.side,p))n[m[0]]=(n[m[0]]||0)+1}return n}
async function openCourse(){
begDrop();let run=begRun;sheet('curso',csTitle(),pupWait());await begLoad();if(away('curso')||run!==begRun)return
let done=COURSE.filter(m=>beg.done[m[0]]).length,due=csDue(),next=due[0]||COURSE.find(m=>!beg.done[m[0]])||COURSE_OPEN.find(m=>!beg.done[m[0]])
let row=(m,i,n)=>{let x=beg.done[m[0]];return '<button class="opRow link" data-curso="abre" data-id="'+m[0]+'"><b>'+(i+1)+'. '+t(m[1])+'</b><span>'+(n?'<em>'+t('nas suas partidas: |en tus partidas: |in your games: |в ваших партиях: ')+n+'</em> · ':'')+(x?starRow(x.s||1)+(x.due<=dayKey()?' · '+t('rever|repasar|review|повторить'):''):m[2].length+t(' passos| pasos| steps| шагов'))+'</span></button>'}
sheet('curso',csTitle(),'<div class="begHome csHome"><p>'+t('Primeiro a ideia, depois você joga. Cada módulo termina com uma partida-modelo e com as suas próprias partidas.|Primero la idea, luego juegas tú. Cada módulo termina con una partida modelo y con tus propias partidas.|First the idea, then you play. Every module ends with a model game and your own games.|Сначала идея, потом играете вы. В конце каждого модуля образцовая партия и ваши собственные.')+'</p>'+(next?'<button class="main big" data-curso="abre" data-id="'+next[0]+'">'+(due.length?t('Rever: |Repasar: |Review: |Повторить: '):t('Continuar: |Continuar: |Continue: |Продолжить: '))+t(next[1])+'</button>':'')+
'<h4>'+t('Módulos|Módulos|Modules|Модули')+' · '+done+' / '+COURSE.length+'</h4>'+COURSE.map((m,i)=>row(m,i)).join('')+'<h4>'+t('Cursos de abertura|Cursos de apertura|Opening courses|Дебютные курсы')+' · '+COURSE_OPEN.filter(m=>beg.done[m[0]]).length+' / '+COURSE_OPEN.length+'</h4><div id="csOpen">'+COURSE_OPEN.map((m,i)=>row(m,i)).join('')+'</div>'+'<p class="mut">'+csBeta()+'</p><div id="mcBox"></div></div>')
mcSection()
if(!historyRows.length)await historyList();let n=await csPlayed();if(run!==begRun||away('curso')||!$('#csOpen')||!Object.keys(n).length)return
let top=[...COURSE_OPEN].sort((a,b)=>(n[b[0]]||0)-(n[a[0]]||0)),had=document.activeElement?.closest?.('#csOpen [data-id]')?.dataset.id;html('#csOpen',top.map((m,i)=>row(m,i,n[m[0]])).join(''));if(had)$('#csOpen [data-id="'+had+'"]').focus({preventScroll:true})}
async function csLesson(id){
begDrop();await begLoad();let l=csOf(id);if(!l||away('curso'))return
begAt={l,i:0,slips:0,bad:0,got:[],since:window.performance.now(),course:true};begBoard(t(l[1]),'casa','curso');begStep()}
async function csFinish(){
if(begAt.mine)return mcStudied()
let a=begAt,id=a.l[0],k=a.l[4],[game,ply,why]=a.l[3]||[],ok=a.slips<=1,x=beg.done[id]??={box:0,n:0,due:''},got=a.got.filter(Boolean),stars=got.length?Math.max(1,Math.floor(got.reduce((s,y)=>s+y,0)/got.length)):3
x.n++;x.s=Math.max(x.s||0,stars);x.box=ok?Math.min(YARD.steps.length,x.box+1):Math.max(1,x.box);x.due=addDays(dayKey(),YARD.steps[x.box-1]);begSave();logTry('curso',id,ok,window.performance.now()-a.since,k==='abre'?'desenvolvimento':'outro')
begDrop();let run=begRun,n=CS_ALL[CS_ALL.indexOf(a.l)+1]
sheet('curso',t(a.l[1]),'<div class="begHome csHome"><p><b>'+(ok?t('Módulo dominado.|Módulo dominado.|Module mastered.|Модуль освоен.'):t('Módulo concluído. Vale repetir amanhã.|Módulo terminado. Conviene repetirlo mañana.|Module finished. Worth repeating tomorrow.|Модуль пройден. Повторите завтра.'))+'</b> '+starRow(stars)+'</p>'+(game?'<h4>'+t('Partida-modelo|Partida modelo|Model game|Образцовая партия')+'</h4><p>'+t(why)+'</p><button data-curso="modelo" data-id="'+game+'" data-lance="'+ply+'">'+esc(histName(histBy(game)))+'</button>':'')+(k==='abre'?'<div class="row wrap"><button data-go="aberturas">'+openingsTitle()+'</button><button data-go="armadilhas">'+trapTitle()+'</button></div>':'')+'<h4>'+csFindName()[k]+'</h4><div id="csOwn">'+pupWait()+'</div><div class="row wrap">'+(n?'<button class="main" data-curso="abre" data-id="'+n[0]+'">'+t('Próximo: |Siguiente: |Next: |Дальше: ')+t(n[1])+'</button>':'')+'<button data-curso="abre" data-id="'+id+'">'+t('Repetir|Repetir|Repeat|Повторить')+'</button><button data-curso="casa">'+csTitle()+'</button></div></div>')
if(!historyRows.length)await historyList();await linesOnce();let l=await csOwn(k,a.l[5]);if(run!==begRun||away('curso')||!$('#csOwn'))return
html('#csOwn',l.length?'<div class="endList">'+l.map(o=>'<button data-history="'+o.g.row+'" data-ply="'+o.i+'">'+miniBoard(o.g.side==='b'?[...o.fen.split(' ')[0]].reverse().join(''):o.fen.split(' ')[0],'').split('<small>')[0]+'<b>'+t('Lance |Jugada |Move |Ход ')+o.fen.split(' ')[5]+'</b></button>').join('')+'</div>':'<p class="mut">'+t('Nada parecido nas partidas analisadas até agora.|Nada parecido en las partidas analizadas hasta ahora.|Nothing similar in your analyzed games so far.|В разобранных партиях пока ничего похожего.')+'</p>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-curso]');if(!b)return;let d=b.dataset
if(d.curso==='casa')openCourse();if(d.curso==='abre')csLesson(d.id);if(d.curso==='modelo')openFamous(d.id,+d.lance)})
