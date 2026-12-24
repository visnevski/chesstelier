// ---------- Laboratório de cálculo: posição parada, variantes escritas, motor com profundidade fixa.
const labTitle=()=>t('Laboratório de cálculo|Laboratorio de cálculo|Calculation lab|Лаборатория расчёта')
const labOk=v=>typeof v.id==='string'&&v.id.length<=100&&/^[\w\/ -]{15,90}$/.test(v.fen)&&Array.isArray(v.lines)&&v.lines.length<=CALC.lines&&v.lines.every(l=>l.length<=CALC.plies&&l.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)))&&typeof v.text==='string'&&v.text.length<=300&&typeof v.done==='boolean'
const labSave=()=>metaStore('readwrite',s=>s.put(th.lab,'calculo')).catch(()=>{})
const labExample=()=>{let c=new Chess(th.lab.fen),m=c.moves({verbose:true})[0],a=c.move(m.san),r=c.moves({verbose:true})[0];return formatMove(a)+(r?' '+formatMove(r):'')}
async function openLab(fresh=false){
thDrop();let p=th={mode:'lab',used:new Set()};begBoard(labTitle(),'casa','pensar','th');begText('#begSay',t('Procurando uma posição…|Buscando una posición…|Finding a position…|Ищем позицию…'))
let old=null;try{old=await metaStore('readonly',s=>s.get('calculo'))}catch{}
if(!fresh&&old&&labOk(old)&&!old.done)p.lab=old
else{let q=null,c;await pzLoad();if(old)p.used.add(old.id)
for(let n=0;n<6&&!q;n++)try{q=await prPack(p,['mate2','mate3','garfo','cravada','pendurada'][Math.floor(Math.random()*5)])}catch{break}
if(th!==p||away('pensar'))return
if(!q){thDrop();return sheet('pensar',labTitle(),pupSays(4,t('Sem internet e sem posições guardadas. Conecte uma vez e elas ficam no aparelho.|Sin internet y sin posiciones guardadas. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved positions. Connect once and they stay on your device.|Нет интернета и сохранённых позиций. Подключитесь один раз, и они останутся на устройстве.'))+'<button data-th="casa">'+backWord()+'</button>')}
c=new Chess(q.fen);c.move(uciMove(q.line[0]));p.lab={id:q.id,fen:c.fen(),lines:[],text:'',done:false}}
if(th!==p||away('pensar'))return
p.since=window.performance.now();labSave();labDraw()}
function labDraw(){
let p=th,x=p.lab,c=new Chess(x.fen);begDraw({fen:x.fen,me:c.turn()})
begText('#begSay',colorWord(c.turn())+t(' jogam. As peças não se mexem: calcule e escreva a variante.| juegan. Las piezas no se mueven: calcula y escribe la variante.| to move. The pieces stay put: calculate and type your line.| ходят. Фигуры стоят на месте: считайте и запишите вариант.'));begText('#begMsg','')
html('#begActs',x.done?'':'<div class="mineForm">'+x.lines.map((l,i)=>'<div class="row"><span class="sp">'+thLine(x.fen,l,CALC.plies)+'</span><button data-labdel="'+i+'" aria-label="'+t('Apagar variante|Borrar variante|Delete line|Удалить вариант')+'">×</button></div>').join('')+(x.lines.length<CALC.lines?'<label>'+t('Variante|Variante|Line|Вариант')+'<input id="labText" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(x.text)+'" placeholder="'+labExample().replace(/<[^>]+>/g,'')+'"></label><p id="labErr" role="status"></p><button data-th="soma">'+t('Guardar variante|Guardar variante|Add line|Добавить вариант')+'</button>':'')+'<button class="main" data-th="confere"'+(x.lines.length?'':' disabled')+'>'+t('Conferir com o motor|Comprobar con el motor|Check with the engine|Проверить движком')+'</button></div>')}
function labRead(){
let p=th,x=p.lab,raw=$('#labText')?.value||'';x.text=raw.slice(0,300);let r=readLine(x.fen,raw,pieceLetters());$('#labErr').textContent=r.error?t('Lance ilegal ou não reconhecido: |Jugada ilegal o no reconocida: |Illegal or unknown move: |Недопустимый или непонятный ход: ')+r.error.token+' ('+t('número |número |number |номер ')+r.error.at+')':'';return r}
function labAdd(){let r=labRead(),x=th.lab;if(r.error||!r.moves.length)return false;if(!x.lines.some(l=>l.join()===r.moves.join()))x.lines.push(r.moves);x.text='';labSave();labDraw();$('#labText')?.focus({preventScroll:true});return true}
async function labCheck(){
let p=th,x=p.lab;if($('#labText')?.value.trim()&&!labAdd())return
let ms=window.performance.now()-p.since,alive=()=>th===p&&p.lab===x&&!away('pensar');html('#begActs','');begText('#begMsg',t('Conferindo com o motor…|Comprobando con el motor…|Checking with the engine…|Проверяем движком…'))
let out=[],root,ok=false
try{root=await askEngine(x.fen,{depth:CALC.depth,multi:3});if(!root.length)throw Error('motor')
for(let l of x.lines){
let first=root.find(z=>z.pv[0]===l[0])||(await askEngine(x.fen,{depth:CALC.depth,moves:[l[0]]}))[0];if(!alive())return
let grade=rateFirst(root[0],first),c=new Chess(x.fen),miss=null,end=''
for(let i=0;i<l.length;i++){
if(i%2){let f=c.fen(),[b]=await askEngine(f,{depth:CALC.depth});if(!alive())return
if(b&&b.pv[0]!==l[i]){let [g]=await askEngine(f,{depth:CALC.depth,moves:[l[i]]});if(!alive())return;if(g&&missedReply(b,g)){miss={at:i,fen:f,pv:b.pv,mine:l[i]};break}}}
c.move(uciMove(l[i]))}
if(!miss){if(c.isCheckmate())end=t('Termina em mate.|Termina en mate.|It ends in mate.|Вариант кончается матом.');else if(c.isGameOver())end=t('Termina em empate.|Termina en tablas.|It ends in a draw.|Вариант кончается ничьей.');else{let [e]=await askEngine(c.fen(),{depth:CALC.depth});if(!alive())return;if(e){let sg=c.turn()==='w'?1:-1,lv=e.mate!=null?e.mate*sg>0?4:0:levelAt(e.cp*sg);end=t('No fim da linha: |Al final de la línea: |At the end of the line: |В конце варианта: ')+lvNames()[lv]+'.'}}}
if(grade==='forte')ok=true
out.push({l,grade,first,miss,end})}}catch{if(alive()){labDraw();begText('#begMsg',t('O motor não respondeu. As suas variantes estão guardadas.|El motor no respondió. Tus variantes están guardadas.|The engine did not answer. Your lines are saved.|Движок не ответил. Ваши варианты сохранены.'))}return}
if(!alive())return
let c=new Chess(x.fen),other=!x.lines.some(l=>goodLines(root).some(r=>r.pv[0]===l[0]))
html('#begMsg','<div class="mineRes">'+out.map(o=>'<p><b>'+thLine(x.fen,o.l,CALC.plies)+'</b><br>'+(o.grade==='forte'?'✓ '+t('O primeiro lance é o mais forte, ou igual a ele.|La primera jugada es la más fuerte, o igual a ella.|The first move is the strongest, or as good.|Первый ход сильнейший или не хуже.'):o.grade==='boa'?t('Boa, mas há mais forte.|Buena, pero hay algo más fuerte.|Good, but there is something stronger.|Хорошо, но есть сильнее.'):t('O motor responde e fica melhor: |El motor responde y queda mejor: |The engine answers and comes out better: |Движок отвечает и получает лучшую позицию: ')+thLine(x.fen,o.first.pv,5))+(o.miss?' '+t('Defesa esquecida, no lugar de |Defensa olvidada, en lugar de |Missed defense, instead of |Упущенная защита вместо ')+thLine(o.miss.fen,[o.miss.mine],1)+': '+thLine(o.miss.fen,o.miss.pv,3)+'.':'')+(o.end?' '+o.end:'')+'</p>').join('')+(other?'<p><b>'+t('Você não considerou: |No consideraste: |You did not consider: |Вы не рассмотрели: ')+'</b>'+thLine(x.fen,root[0].pv,6)+'</p>':'<p><b>'+t('Linha do motor: |Línea del motor: |Engine line: |Вариант движка: ')+'</b>'+thLine(x.fen,root[0].pv,6)+'</p>')+'</div>')
let s=motifs(x.fen,root[0].pv),k=PROVADOS.find(k=>s.has(k));logTry('pensar','calc:'+x.id,ok&&!out.some(o=>o.miss&&o.grade==='forte'),ms,k==='mate'?'matePerdido':k||'outro',x.fen)
x.done=true;labSave();begDraw({fen:x.fen,me:c.turn(),arrows:[root[0].pv[0]]});html('#begActs','<button class="main" data-th="labnovo">'+t('Outra posição|Otra posición|Another position|Другая позиция')+'</button><button data-allfen="'+x.fen+'">'+allTitle()+'</button>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-th],[data-labdel]');if(!b)return
let k=b.dataset.th
if(k==='lab')return openLab()
if(k==='labnovo')return openLab(true)
if(th?.mode!=='lab'||!th.lab)return
if(b.dataset.labdel){th.lab.text=$('#labText')?.value||'';th.lab.lines.splice(+b.dataset.labdel,1);labSave();return labDraw()}
if(k==='soma')return labAdd()
if(k==='confere')return labCheck()})
document.addEventListener('input',e=>{if(e.target.id==='labText'&&th?.lab){labRead();labSave()}})
document.addEventListener('keydown',e=>{if(e.target.id==='labText'&&e.key==='Enter'){e.preventDefault();labAdd()}})
