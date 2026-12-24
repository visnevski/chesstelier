// ---------- Laboratório de cálculo: posição parada, variantes escritas, motor com profundidade fixa.
const labTitle=()=>t('Laboratório de cálculo|Laboratorio de cálculo|Calculation lab|Лаборатория расчёта')
const labOk=v=>typeof v.id==='string'&&v.id.length<=100&&/^[\w\/ -]{15,90}$/.test(v.fen)&&Array.isArray(v.lines)&&v.lines.length<=CALC.lines&&v.lines.every(l=>l.length<=CALC.plies&&l.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)))&&typeof v.text==='string'&&v.text.length<=300&&typeof v.done==='boolean'&&['view','view2','sure','illegal','secs','left'].every(k=>v[k]==null||Number.isInteger(v[k])&&v[k]>=0&&v[k]<1e4)&&(v.kind==null||LAB_KINDS.includes(v.kind))&&(v.saw==null||typeof v.saw==='string'&&v.saw.length<=20)
const labSave=()=>metaStore('readwrite',s=>s.put(th.lab,'calculo')).catch(()=>{})
const labExample=()=>{let c=new Chess(th.lab.fen),m=c.moves({verbose:true})[0],a=c.move(m.san),r=c.moves({verbose:true})[0];return formatMove(a)+(r?' '+formatMove(r):'')}
const LAB_KINDS=['tatica','defesa','calma'],LAB_SECS=[0,60,180]
const labKind=()=>LAB_KINDS.includes(kept('paw.labTipo'))?kept('paw.labTipo'):'tatica',labSecs=()=>LAB_SECS.includes(+kept('paw.labTempo'))?+kept('paw.labTempo'):0
const labKindName=()=>({tatica:t('Ataque e tática|Ataque y táctica|Attack and tactics|Атака и тактика'),defesa:t('Defesa|Defensa|Defence|Защита'),calma:t('Posição calma|Posición tranquila|Quiet position|Спокойная позиция')})
// Defesa e posição calma são conferidas pelo motor antes de aparecer. null: não achou a tempo, e o treino usa a de tática.
function labHist(){let l=histList(),g=l[Math.floor(Math.random()*l.length)],m=g.m.split(' '),k=16+Math.floor(Math.random()*Math.max(1,Math.min(44,m.length-20))),c=new Chess();if(k>=m.length)return null;for(let x of m.slice(0,k))c.move(x);return {id:'hist:'+g.id+':'+k,fen:c.fen()}}
async function labSpot(p,kind){
for(let n=0;n<14&&th===p;n++){let s=kind==='calma'&&n%4!==3?labHist():await thSpot(p);if(!s)continue
let c=new Chess(s.fen);if(c.isGameOver()||c.inCheck()||c.moves().length<6)continue
let q=await askEngine(s.fen,{depth:10,multi:3});if(!q.length||th!==p)continue
if(kind==='calma'){let d=await askEngine(s.fen,{depth:14,multi:4});if(calmSpot(s.fen,q,d))return s}
else{let f=s.fen.split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';let g=f.join(' ');if(!new Chess(g).moves().length)continue;let [z]=await askEngine(g,{depth:10});if(defendSpot(q[0],z)){[z]=await askEngine(g,{depth:14});let [y]=await askEngine(s.fen,{depth:14});if(defendSpot(y,z))return s}}}
return null}
async function openLab(fresh=false){
thDrop();labStop();let p=th={mode:'lab',used:new Set()};begBoard(labTitle(),'casa','pensar','th');begText('#begSay',t('Procurando uma posição…|Buscando una posición…|Finding a position…|Ищем позицию…'))
let old=null;try{old=await metaStore('readonly',s=>s.get('calculo'))}catch{}
if(!fresh&&old&&labOk(old)&&!old.done)p.lab=old
else{let q=null,c,kind=labKind(),spot=null;await pzLoad();if(kind!=='tatica')try{begText('#begSay',t('Escolhendo uma posição com o motor. Pode levar alguns segundos…|Eligiendo una posición con el motor. Puede tardar unos segundos…|Choosing a position with the engine. It may take a few seconds…|Выбираем позицию движком. Это займёт несколько секунд…'));spot=await labSpot(p,kind);p.miss=!spot}catch{p.miss=true}if(th!==p||away('pensar'))return
if(old)p.used.add(old.id)
for(let n=0;n<6&&!q&&!spot;n++)try{q=await prPack(p,['mate2','mate3','garfo','cravada','pendurada'][Math.floor(Math.random()*5)])}catch{break}
if(th!==p||away('pensar'))return
if(!q&&!spot){thDrop();return sheet('pensar',labTitle(),pupSays(4,t('Sem internet e sem posições guardadas. Conecte uma vez e elas ficam no aparelho.|Sin internet y sin posiciones guardadas. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved positions. Connect once and they stay on your device.|Нет интернета и сохранённых позиций. Подключитесь один раз, и они останутся на устройстве.'))+'<button data-th="casa">'+backWord()+'</button>')}
if(q){c=new Chess(q.fen);c.move(uciMove(q.line[0]))}p.lab={id:String(q?q.id:spot.id).slice(0,100),fen:q?c.fen():spot.fen,lines:[],text:'',done:false,kind:q?'tatica':kind,secs:labSecs(),left:labSecs()}}
if(th!==p||away('pensar'))return
p.since=window.performance.now();labSave();labDraw();labRun();if(!p.lab.done&&p.miss)$('.labTop')?.insertAdjacentHTML('beforeend','<p class="mut" role="status">'+t('Não achei uma posição desse tipo a tempo. Esta é de tática.|No encontré a tiempo una posición de ese tipo. Esta es de táctica.|I could not find that kind of position in time. This one is tactical.|Не удалось вовремя найти такую позицию. Эта тактическая.')+'</p>')}
function labDraw(){
let p=th,x=p.lab,c=new Chess(x.fen);begDraw({fen:x.fen,me:c.turn()})
begText('#begSay',colorWord(c.turn())+t(' jogam. As peças não se mexem: calcule e escreva a variante.| juegan. Las piezas no se mueven: calcula y escribe la variante.| to move. The pieces stay put: calculate and type your line.| ходят. Фигуры стоят на месте: считайте и запишите вариант.'));html('#begMsg',x.done?'':labTop())
html('#begActs',x.done?'':'<div class="mineForm">'+x.lines.map((l,i)=>'<div class="row"><span class="sp">'+thLine(x.fen,l,CALC.plies)+'</span><button data-labdel="'+i+'" aria-label="'+t('Apagar variante|Borrar variante|Delete line|Удалить вариант')+'">×</button></div>').join('')+(x.lines.length<CALC.lines?'<label>'+t('Variante|Variante|Line|Вариант')+'<input id="labText" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(x.text)+'" placeholder="'+labExample().replace(/<[^>]+>/g,'')+'"></label><p id="labErr" role="status"></p><button data-th="soma">'+t('Guardar variante|Guardar variante|Add line|Добавить вариант')+'</button>':'')+labSteps()+'<button class="main" data-th="confere"'+(x.lines.length?'':' disabled')+'>'+t('Conferir com o motor|Comprobar con el motor|Check with the engine|Проверить движком')+'</button></div>')}
function labRead(){
let p=th,x=p.lab,raw=$('#labText')?.value||'';x.text=raw.slice(0,300);let r=readLine(x.fen,raw,pieceLetters());$('#labErr').textContent=r.error?t('Lance ilegal ou não reconhecido: |Jugada ilegal o no reconocida: |Illegal or unknown move: |Недопустимый или непонятный ход: ')+r.error.token+' ('+t('número |número |number |номер ')+r.error.at+')':'';return r}
function labAdd(){let r=labRead(),x=th.lab;if(r.error){x.illegal=Math.min(99,(x.illegal||0)+1);labSave();return false}if(!r.moves.length)return false;if(!x.lines.some(l=>l.join()===r.moves.join()))x.lines.push(r.moves);x.text='';labSave();labDraw();$('#labText')?.focus({preventScroll:true});return true}
// Tempo por posição: conta só com a tela aberta e continua de onde parou.
let labClock=null
function labStop(){clearInterval(labClock);labClock=null}
function labRun(){
labStop();let p=th,x=p?.lab;if(!x||x.done||!x.secs||!x.left)return
labClock=setInterval(()=>{if(th!==p||p.lab!==x||away('pensar')||x.done)return labStop();if(document.hidden||$('dialog[open]:not(.asPage)'))return
x.left--;let e=$('#labLeft');if(e)e.textContent=labLeft(x);if(x.left%5===0||!x.left)labSave()
if(!x.left){labStop();if($('#labText')?.value.trim())labAdd();if(x.lines.length)labCheck();else begText('#labLeft',t('Tempo esgotado. Escreva a sua variante com calma.|Tiempo agotado. Escribe tu variante con calma.|Time is up. Take your time to type your line.|Время вышло. Спокойно запишите вариант.'))}},1000)}
const labLeft=x=>x.left?Math.floor(x.left/60)+':'+String(x.left%60).padStart(2,'0'):t('Tempo esgotado|Tiempo agotado|Time is up|Время вышло')
const labChip=(k,v,on,n)=>'<button data-lab'+k+'="'+v+'" aria-pressed="'+on+'">'+n+'</button>'
function labTop(){
let x=th.lab,K=labKindName();return '<div class="labTop"><div class="mapPick" role="group" aria-label="'+t('Tipo de posição|Tipo de posición|Kind of position|Тип позиции')+'">'+LAB_KINDS.map(k=>labChip('kind',k,k===(x.kind||'tatica'),K[k])).join('')+'</div><div class="mapPick" role="group" aria-label="'+t('Tempo|Tiempo|Time|Время')+'">'+LAB_SECS.map(s=>labChip('secs',s,s===(x.secs||0),s?s/60+' min':t('Sem tempo|Sin tiempo|No clock|Без часов'))).join('')+'</div>'+(x.secs?'<p id="labLeft" class="tabular">'+labLeft(x)+'</p>':'')+'</div>'}
// Passos opcionais: cada um que a pessoa responde é conferido; o que ficar em branco não conta contra.
function labSteps(){
let x=th.lab,lv=k=>'<div class="mapPick">'+lvNames().map((n,i)=>labChip(k,i,x[k]===i,n)).join('')+'</div>',S=[t('Com dúvida|Con dudas|Unsure|Сомневаюсь'),t('Quase certo|Casi seguro|Fairly sure|Почти уверен'),t('Certeza|Seguro|Certain|Уверен')],any=[x.view,x.view2,x.sure,x.saw].some(v=>v!=null&&v!=='')
return '<details class="helpFold labSteps"'+(any||th.steps?' open':'')+'><summary>'+t('Mais passos do pensamento (opcional)|Más pasos del pensamiento (opcional)|More thinking steps (optional)|Другие шаги размышления (по желанию)')+'</summary><p><b>'+t('1. Quem está melhor agora?|1. ¿Quién está mejor ahora?|1. Who is better now?|1. У кого лучше сейчас?')+'</b></p>'+lv('view')+'<p><label><b>'+t('2. Se você passasse a vez, o que o adversário jogaria?|2. Si pasaras el turno, ¿qué jugaría el rival?|2. If you passed, what would the opponent play?|2. Если бы вы пропустили ход, что сыграл бы соперник?')+'</b><input id="labSaw" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(x.saw||'')+'"></label></p><p><b>'+t('3. E no fim da sua melhor variante?|3. ¿Y al final de tu mejor variante?|3. And at the end of your best line?|3. А в конце вашего лучшего варианта?')+'</b></p>'+lv('view2')+'<p><b>'+t('4. Quanta certeza você tem?|4. ¿Qué tan seguro estás?|4. How sure are you?|4. Насколько вы уверены?')+'</b></p><div class="mapPick">'+S.map((n,i)=>labChip('sure',i,x.sure===i,n)).join('')+'</div></details>'}
const labPass=fen=>{let f=fen.split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';return f.join(' ')}
const labGap=()=>({resposta:[t('Resposta do adversário|Respuesta del rival|Opponent’s reply|Ответ соперника'),t('A variante para numa defesa que você não viu. Em cada lance seu, procure primeiro xeques, capturas e ameaças dele.|La variante se rompe con una defensa que no viste. En cada jugada tuya, busca primero sus jaques, capturas y amenazas.|The line breaks on a defence you did not see. After each of your moves, look for their checks, captures and threats first.|Вариант ломается о защиту, которую вы не увидели. После каждого своего хода ищите его шахи, взятия и угрозы.')],
ordem:[t('Ordem dos lances|Orden de las jugadas|Move order|Порядок ходов'),t('O lance certo está na sua variante, mas depois. Teste começar por ele.|La jugada correcta está en tu variante, pero más tarde. Prueba empezar por ella.|The right move is in your line, but later. Try starting with it.|Верный ход есть в варианте, но позже. Попробуйте начать с него.')],
candidato:[t('Lances candidatos|Jugadas candidatas|Candidate moves|Ходы-кандидаты'),t('O lance mais forte não entrou na sua lista. Antes de calcular, anote três opções.|La jugada más fuerte no entró en tu lista. Antes de calcular, anota tres opciones.|The strongest move was not on your list. Before calculating, note three options.|Сильнейшего хода не было в списке. Прежде чем считать, наметьте три варианта.')],
cedo:[t('Parou cedo|Paraste pronto|Stopped too early|Остановились рано'),t('Ainda havia lances forçados depois do fim da sua linha.|Aún había jugadas forzadas tras el final de tu línea.|There were still forcing moves after your line ended.|После конца варианта ещё были форсированные ходы.')],
final:[t('Avaliação do resultado|Evaluación del resultado|Judging the result|Оценка итога'),t('A conta estava certa, mas a posição final vale outra coisa.|El cálculo era correcto, pero la posición final vale otra cosa.|The moves were right, but the final position is worth something else.|Ходы верны, но итоговая позиция оценивается иначе.')],
ameaca:[t('Ameaça do adversário|Amenaza del rival|Opponent’s threat|Угроза соперника'),t('A ameaça dele era outra.|Su amenaza era otra.|Their threat was a different one.|Его угроза была другой.')],
avaliacao:[t('Avaliação inicial|Evaluación inicial|First assessment|Начальная оценка'),t('O equilíbrio da posição era diferente do que você marcou.|El equilibrio de la posición era distinto al que marcaste.|The balance was not what you marked.|Соотношение сил было другим.')],
confianca:[t('Confiança|Confianza|Confidence|Уверенность'),t('A sua certeza não combinou com o resultado. Quando a linha for forçada, confira uma vez mais o último lance.|Tu certeza no coincidió con el resultado. Si la línea es forzada, revisa una vez más la última jugada.|Your confidence did not match the result. When the line is forced, check the last move once more.|Уверенность не совпала с результатом. В форсированном варианте ещё раз проверьте последний ход.')],
ilegal:[t('Visualização|Visualización|Visualisation|Видение доски'),t('Você escreveu lance ilegal. Refaça a posição na cabeça a cada lance.|Escribiste una jugada ilegal. Rehaz la posición en la cabeza en cada jugada.|You typed an illegal move. Rebuild the position in your head after each move.|Вы записали недопустимый ход. После каждого хода заново представляйте позицию.')]})
function labDiag(x,d,o){
let G=labGap(),L=lvNames(),li=[]
if(x.view!=null&&o.lv!=null)li.push(t('Agora: você disse |Ahora: dijiste |Now: you said |Сейчас: вы сказали ')+L[x.view]+' · '+t('motor: |motor: |engine: |движок: ')+L[o.lv])
if(o.threat)li.push(t('Ameaça dele se você passasse: |Su amenaza si pasaras: |Their threat if you passed: |Его угроза при пропуске хода: ')+thLine(labPass(x.fen),[o.threat],1))
if(x.view2!=null&&o.end!=null)li.push(t('No fim da linha: você disse |Al final de la línea: dijiste |At the end: you said |В конце: вы сказали ')+L[x.view2]+' · '+t('motor: |motor: |engine: |движок: ')+L[o.end])
return '<section class="labDiag" data-gaps="'+d.gaps.join(' ')+'"><h4>'+(d.gaps.length?t('Onde o pensamento falhou: |Dónde falló el pensamiento: |Where the thinking slipped: |Где подвело мышление: ')+G[d.gaps[0]][0].toLocaleLowerCase(locale()):t('O processo inteiro bateu com o motor.|Todo el proceso coincidió con el motor.|Your whole process matched the engine.|Весь ход мысли совпал с движком.'))+'</h4><ul>'+d.gaps.map(g=>'<li><b>'+G[g][0]+'.</b> '+G[g][1]+'</li>').join('')+li.map(y=>'<li>'+y+'</li>').join('')+'</ul></section>'}
async function labCheck(){
let p=th,x=p.lab;if($('#labText')?.value.trim()&&!labAdd())return
let ms=window.performance.now()-p.since,alive=()=>th===p&&p.lab===x&&!away('pensar');html('#begActs','');begText('#begMsg',t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…|Проверяем движком…'))
let out=[],root,ok=false,threat=null,saw=null;labStop()
try{root=await askEngine(x.fen,{depth:CALC.depth,multi:3});if(!root.length)throw Error('motor')
for(let l of x.lines){
let first=root.find(z=>z.pv[0]===l[0])||(await askEngine(x.fen,{depth:CALC.depth,moves:[l[0]]}))[0];if(!alive())return
let grade=rateFirst(root[0],first),c=new Chess(x.fen),miss=null,end='',endLv=null
for(let i=0;i<l.length;i++){
if(i%2){let f=c.fen(),[b]=await askEngine(f,{depth:CALC.depth});if(!alive())return
if(b&&b.pv[0]!==l[i]){let [g]=await askEngine(f,{depth:CALC.depth,moves:[l[i]]});if(!alive())return;if(g&&missedReply(b,g)){miss={at:i,fen:f,pv:b.pv,mine:l[i]};break}}}
c.move(uciMove(l[i]))}
if(!miss){if(c.isCheckmate()){endLv=c.turn()==='w'?0:4;end=t('Termina em mate.|Termina en mate.|It ends in mate.|Вариант кончается матом.')}else if(c.isGameOver()){endLv=2;end=t('Termina em empate.|Termina en tablas.|It ends in a draw.|Вариант кончается ничьей.')}else{let [e]=await askEngine(c.fen(),{depth:CALC.depth});if(!alive())return;if(e){let sg=c.turn()==='w'?1:-1,lv=e.mate!=null?e.mate*sg>0?4:0:levelAt(e.cp*sg);endLv=lv;end=t('No fim da linha: |Al final de la línea: |At the end of the line: |В конце варианта: ')+lvNames()[lv]+'.'}}}
if(grade==='forte')ok=true
out.push({l,grade,first,miss,end,endLv})}
if(x.saw!=null&&x.saw!==''&&!new Chess(x.fen).inCheck()){let g=labPass(x.fen);if(new Chess(g).moves().length){let [z]=await askEngine(g,{depth:12});if(!alive())return;if(z&&(z.mate>0||(z.cp??-9999)+(root[0].cp??0)>=150))threat=z.pv[0];let m;try{m=new Chess(g).move(toEnglish(x.saw.trim(),pieceLetters()))}catch{}saw=m?.lan||''}}}catch{if(alive()){labDraw();begText('#begMsg',t('O motor não respondeu. As suas variantes estão guardadas.|El motor no respondió. Tus variantes están guardadas.|The engine did not answer. Your lines are saved.|Движок не ответил. Ваши варианты сохранены.'))}return}
if(!alive())return
let c=new Chess(x.fen),other=!x.lines.some(l=>goodLines(root).some(r=>r.pv[0]===l[0]))
html('#begMsg','<div class="mineRes">'+out.map(o=>'<p><b>'+thLine(x.fen,o.l,CALC.plies)+'</b><br>'+(o.grade==='forte'?'✓ '+t('O primeiro lance é o mais forte, ou igual a ele.|La primera jugada es la más fuerte, o igual a ella.|The first move is the strongest, or as good.|Первый ход сильнейший или не хуже.'):o.grade==='boa'?t('Boa, mas há mais forte.|Buena, pero hay algo más fuerte.|Good, but there is something stronger.|Хорошо, но есть сильнее.'):t('O motor responde e fica melhor: |El motor responde y queda mejor: |The engine answers and comes out better: |Движок отвечает и получает лучшую позицию: ')+thLine(x.fen,o.first.pv,5))+(o.miss?' '+t('Defesa esquecida, no lugar de |Defensa olvidada, en lugar de |Missed defense, instead of |Упущенная защита вместо ')+thLine(o.miss.fen,[o.miss.mine],1)+': '+thLine(o.miss.fen,o.miss.pv,3)+'.':'')+(o.end?' '+o.end:'')+'</p>').join('')+(other?'<p><b>'+t('Você não considerou: |No consideraste: |You did not consider: |Вы не рассмотрели: ')+'</b>'+thLine(x.fen,root[0].pv,6)+'</p>':'<p><b>'+t('Linha do motor: |Línea del motor: |Engine line: |Вариант движка: ')+'</b>'+thLine(x.fen,root[0].pv,6)+'</p>')+'</div>')
let sg0=c.turn()==='w'?1:-1,lv=root[0].mate!=null?root[0].mate*sg0>0?4:0:levelAt(root[0].cp*sg0),d=thoughtGaps({lines:out.map(o=>({uci:o.l,grade:o.grade,miss:o.miss,endLv:o.endLv})),goodFirst:goodLines(root).map(r=>r.pv[0]),best:root[0].pv,lv,view:x.view,view2:x.view2,sure:x.sure,threat,saw,illegal:x.illegal||0})
$('#begMsg').insertAdjacentHTML('afterbegin',labDiag(x,d,{lv,threat,end:(out.find(o=>o.grade==='forte')||out[0])?.endLv}))
let s=motifs(x.fen,root[0].pv),k=PROVADOS.find(k=>s.has(k));logTry('pensar','calc:'+x.id,ok&&!out.some(o=>o.miss&&o.grade==='forte'),ms,k==='mate'?'matePerdido':k||'outro',x.fen)
x.done=true;labSave();begDraw({fen:x.fen,me:c.turn(),arrows:[root[0].pv[0]]});html('#begActs','<button class="main" data-th="labnovo">'+t('Outra posição|Otra posición|Another position|Другая позиция')+'</button><button data-allfen="'+x.fen+'">'+allTitle()+'</button>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-th],[data-labdel],[data-labkind],[data-labsecs],[data-labview],[data-labview2],[data-labsure]');if(!b)return
let k=b.dataset.th
if(k==='lab')return openLab()
if(k==='labnovo')return openLab(true)
if(th?.mode!=='lab'||!th.lab)return
let q=b.dataset,x=th.lab;if(q.labkind){if(q.labkind===(x.kind||'tatica'))return;keep('paw.labTipo',q.labkind);return openLab(true)}
if(q.labsecs){keep('paw.labTempo',q.labsecs);x.secs=x.left=+q.labsecs;x.text=$('#labText')?.value||'';labSave();labDraw();return labRun()}
for(let k of ['view','view2','sure'])if(q['lab'+k]!=null){let v=+q['lab'+k];x[k]=x[k]===v?null:v;x.text=$('#labText')?.value||'';th.steps=true;labSave();labDraw();return document.querySelector('[data-lab'+k+'="'+v+'"]')?.focus({preventScroll:true})}
if(b.dataset.labdel){th.lab.text=$('#labText')?.value||'';th.lab.lines.splice(+b.dataset.labdel,1);labSave();return labDraw()}
if(k==='soma')return labAdd()
if(k==='confere')return labCheck()})
document.addEventListener('input',e=>{if(e.target.id==='labText'&&th?.lab){labRead();labSave()}if(e.target.id==='labSaw'&&th?.lab){th.lab.saw=e.target.value.slice(0,12);labSave()}})
document.addEventListener('keydown',e=>{if(e.target.id==='labText'&&e.key==='Enter'){e.preventDefault();labAdd()}})
