// ---------- Ciclos: um conjunto fixo de problemas repetido até sair rápido, e uma prova com posições inéditas. Fica dentro de Modos de tática.
const cyTitle=()=>t('Ciclos|Ciclos|Cycles|Циклы')
let cyData=null,cy=null,cyRun=0,cySince=0,cyBusy=false
async function cyLoad(){if(!cyData){let x=null;try{x=await metaStore('readonly',s=>s.get('ciclos'))}catch{}cyData=x&&cyOk(x)?cyUnique(x):{v:1,sets:[]}}return cyData}
async function cySave(){try{await metaStore('readwrite',s=>s.put(cyData,'ciclos'));return true}catch{toast(t('Não deu para salvar: o espaço do navegador pode estar cheio.|No se pudo guardar: el espacio del navegador puede estar lleno.|Could not save: browser storage may be full.|Не удалось сохранить: возможно, память браузера заполнена.'));return false}}
const cyBtn=(a,n,o='')=>'<button data-cy="'+a+'"'+o+'>'+n+'</button>',cySay=x=>begText('#cyMsg',x),cyGone=run=>run!==cyRun||away('modos')
const cyTime=ms=>{let s=Math.round(ms/1000);return s<60?s+' s':Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'}
const cyTheme=k=>k==='todos'?t('Todos os temas|Todos los temas|All themes|Все темы'):k==='erros'?t('Os que eu errei|Los que fallé|The ones I missed|Мои ошибки'):opOf(k)?translateOpening(opOf(k)):PZ_THEMES()[k]?.[0]||k
const cyWhere=s=>s.run?(s.run.kind==='prova'?t('prova|prueba|test|проверка'):s.run.kind==='erros'?t('refazendo os errados|rehaciendo los fallados|redoing the misses|повтор ошибок'):t('ciclo |ciclo |cycle |цикл ')+(s.hist.length+1))+': '+s.run.res.length+' / '+s.run.order.length:t('ciclos feitos: |ciclos hechos: |cycles done: |циклов пройдено: ')+s.hist.length+' / '+s.goal
async function openCycles(){
mdDrop();let run=++cyRun;sheet('modos',cyTitle(),pupWait());await Promise.all([pzLoad(),cyLoad()]);if(cyGone(run))return
let miss=Object.keys(pz.due).length,opt=(v,n)=>'<option value="'+v+'">'+n+'</option>',themes=['todos',...Object.keys(PZ_THEMES()).filter(k=>k!=='misto'),...pzMyOpenings().map(x=>x[0])]
sheet('modos',cyTitle(),'<div class="begHome cyHome"><div class="row"><button data-md="casa">← '+mdTitle()+'</button></div><p>'+t('Resolva o mesmo conjunto várias vezes, cada vez mais rápido. Depois faça a prova com posições que você nunca viu: ela mostra se ficou o padrão ou só a memória. Não gasta vidas nem muda a sua nota.|Resuelve el mismo conjunto varias veces, cada vez más rápido. Después haz la prueba con posiciones que nunca viste: muestra si quedó el patrón o solo la memoria. No gasta vidas ni cambia tu nota.|Solve the same set several times, faster each time. Then take the test with positions you have never seen: it shows whether you learned the pattern or just the answers. It costs no hearts and does not change your rating.|Решайте один и тот же набор несколько раз, всё быстрее. Затем пройдите проверку на новых позициях: она покажет, усвоен ли приём или только ответы. Жизни не тратятся, рейтинг не меняется.')+'</p>'+
cyData.sets.map(s=>'<div class="openRow"><div class="sp"><b>'+esc(s.name)+'</b><small>'+s.items.length+' '+t('problemas|problemas|puzzles|задач')+' · '+cyWhere(s)+(s.due&&s.due<=dayKey()?' · '+t('hora de rever|toca repasar|time to review|пора повторить'):'')+'</small></div><div class="openActions">'+cyBtn('abre',t('Abrir|Abrir|Open|Открыть'),' class="main" data-id="'+s.id+'"')+'</div></div>').join('')+
'<h4>'+t('Novo conjunto|Nuevo conjunto|New set|Новый набор')+'</h4><div class="mrNew"><label>'+t('Tema|Tema|Theme|Тема')+'<select id="cyTheme">'+themes.map(k=>opt(k,esc(cyTheme(k)))).join('')+(miss>=CY.min?opt('erros',cyTheme('erros')+' ('+Math.min(miss,CY.max)+')'):'')+'</select></label><label>'+t('Dificuldade|Dificultad|Difficulty|Сложность')+'<select id="cyLevel">'+opt(-200,t('Mais fácil que a sua nota|Más fácil que tu nota|Easier than your rating|Легче вашего рейтинга'))+opt(0,t('Na sua nota|En tu nota|At your rating|По вашему рейтингу'))+opt(200,t('Mais difícil|Más difícil|Harder|Сложнее'))+'</select></label><label>'+t('Quantos problemas|Cuántos problemas|How many puzzles|Сколько задач')+'<select id="cySize">'+CY.sizes.map(n=>opt(n,n)).join('')+'</select></label><label>'+t('Quantos ciclos|Cuántos ciclos|How many cycles|Сколько циклов')+'<select id="cyGoal">'+CY.cycles.map(n=>opt(n,n)).join('')+'</select></label></div><div class="row">'+cyBtn('novo',t('Montar conjunto|Armar conjunto|Build set|Собрать набор'),' class="main"')+'</div><p id="cyMsg" role="status"></p></div>')}
// Junta problemas inéditos do tema, perto da nota pedida; se faltarem, aceita o nível vizinho.
async function cyGather(theme,r,n,seen,run,say){
let out=[],themes=theme==='todos'?Object.keys(PZ_THEMES()):[theme],b=bandOf(r),bands=[b,b-1,b+1].filter(x=>x>=0&&x<5),dry=new Set(),lost=null
for(let turn=0;out.length<n&&dry.size<themes.length*bands.length;turn++){
let k=themes[turn%themes.length],at=bands.find(x=>!dry.has(k+x));if(at===undefined)continue
let q=null;try{q=await pzFrom(k,at,r,seen)}catch(e){lost=e}
if(run!==cyRun)return null
if(!q){dry.add(k+at);continue}
seen.add(q.id);if(cyLegal(q))out.push(q);if(say)say(out.length)}
if(!out.length&&lost)throw lost
return out}
const cyClean=q=>({id:q.id,fen:q.fen,line:q.line,rt:q.rt,th:q.th})
async function cyMake(){
if(cyBusy)return;if(cyData.sets.length>=CY.sets)return cySay(t('Limite de 20 conjuntos. Apague um antes.|Límite de 20 conjuntos. Borra uno antes.|Limit of 20 sets. Delete one first.|Не больше 20 наборов. Сначала удалите один.'))
let run=cyRun,theme=$('#cyTheme').value,n=+$('#cySize').value,goal=+$('#cyGoal').value,r=Math.max(PZ.min,Math.min(PZ.max,Math.round(pz.r)+ +$('#cyLevel').value)),items;cyBusy=true;$('[data-cy=novo]').disabled=true
try{items=theme==='erros'?cyShuffle(Object.values(pz.due).map(x=>x.q)).slice(0,n):await cyGather(theme,r,n,new Set(pz.seen),run,k=>cySay(t('Escolhendo problemas: |Eligiendo problemas: |Picking puzzles: |Подбираем задачи: ')+k+' / '+n))}catch{items=[]}
cyBusy=false;if(cyGone(run)||!items)return;$('[data-cy=novo]').disabled=false
if(items.length<CY.min)return cySay(t('Não achei problemas suficientes. Confira a internet ou escolha outro tema.|No encontré suficientes problemas. Revisa la conexión o elige otro tema.|Not enough puzzles found. Check your connection or pick another theme.|Не хватает задач. Проверьте интернет или выберите другую тему.'))
let s=cyNew(Date.now().toString(36)+Math.random().toString(36).slice(2,6),(cyTheme(theme)+' · '+items.length).slice(0,80),theme,goal,items.map(cyClean));cyData.sets.unshift(s);if(!await cySave()){cyData.sets.shift();return}
items.forEach(q=>pzSeen(q.id));pzSave();cyOpen(s.id)}
const cyPart=()=>({iguais:t('Inéditos do mesmo tema|Inéditos del mismo tema|New, same theme|Новые на ту же тему'),cores:t('Do conjunto, com as cores trocadas|Del conjunto, con los colores cambiados|From the set, colors swapped|Из набора, цвета поменяны'),outros:t('Inéditos de outros temas|Inéditos de otros temas|New, other themes|Новые на другие темы')})
function cyProofText(p,s){
let name=cyPart(),last=s.hist.at(-1);return '<table class="cyTable"><tbody>'+(last?'<tr><th scope="row">'+t('Memória: último ciclo|Memoria: último ciclo|Memory: last cycle|Память: последний цикл')+'</th><td>'+last.ok+' / '+last.n+'</td></tr>':'')+['iguais','cores','outros'].filter(k=>p.part[k]).map(k=>'<tr><th scope="row">'+name[k]+'</th><td>'+p.part[k].join(' / ')+'</td></tr>').join('')+'</tbody></table>'}
function cyOpen(id,note=''){
mdDrop();cyRun++;let s=cyData.sets.find(x=>x.id===id);if(!s)return openCycles();cy=s
let last=s.hist.at(-1),first=s.hist[0],proof=s.proofs.at(-1),done=s.hist.length>=s.goal,go=(k,n,main)=>cyBtn('vai',n,(main?' class="main"':'')+' data-kind="'+k+'"')
sheet('modos',esc(s.name),'<div class="begHome cyHome"><div class="row">'+cyBtn('casa','← '+cyTitle())+'</div>'+note+'<p>'+cyWhere(s)+(s.due?' · '+t('próxima revisão: |próximo repaso: |next review: |следующее повторение: ')+dateOf(s.due):'')+'</p><div class="row wrap">'+
(s.run?cyBtn('segue',t('Continuar de onde parei|Continuar donde lo dejé|Continue where I stopped|Продолжить'),' class="main"')+cyBtn('larga',t('Largar esta rodada|Dejar esta ronda|Drop this round|Бросить раунд')):
go('ciclo',done?t('Mais um ciclo|Otro ciclo|One more cycle|Ещё цикл'):t('Começar o ciclo |Empezar el ciclo |Start cycle |Начать цикл ')+(s.hist.length+1),!done)+(last?.miss.length?go('erros',t('Refazer os errados (|Rehacer los fallados (|Redo the misses (|Повторить ошибки (')+last.miss.length+')'):'')+(s.hist.length?go('prova',t('Fazer a prova|Hacer la prueba|Take the test|Пройти проверку'),done):''))+'</div><p id="cyMsg" role="status"></p>'+
(s.hist.length?'<h4>'+t('Ciclo a ciclo|Ciclo a ciclo|Cycle by cycle|По циклам')+'</h4><table class="cyTable"><thead><tr><th>'+t('Ciclo|Ciclo|Cycle|Цикл')+'</th><th>'+t('Certos de primeira|Aciertos a la primera|Right first time|Верно с первого раза')+'</th><th>'+t('Tempo total|Tiempo total|Total time|Общее время')+'</th><th>'+t('Por problema|Por problema|Per puzzle|На задачу')+'</th></tr></thead><tbody>'+s.hist.map((h,i)=>'<tr><td>'+(i+1)+'</td><td>'+h.ok+' / '+h.n+'</td><td>'+cyTime(h.ms)+'</td><td>'+decN(h.ms/h.n/1000,1)+' s</td></tr>').join('')+'</tbody></table>'+(s.hist.length>1?'<p>'+t('Do primeiro ao último ciclo: |Del primer al último ciclo: |From first to last cycle: |От первого к последнему циклу: ')+first.ok+' → '+last.ok+t(' certos, | aciertos, | right, | верно, ')+cyTime(first.ms)+' → '+cyTime(last.ms)+'.</p>':''):'')+
'<h4>'+t('Memória ou padrão?|¿Memoria o patrón?|Memory or pattern?|Память или приём?')+'</h4>'+(proof?cyProofText(proof,s)+'<p class="mut">'+t('A primeira linha é o que você decorou. As outras mostram o que passa para posições novas. São poucas posições: vale como sinal, não como nota.|La primera línea es lo que memorizaste. Las otras muestran lo que pasa a posiciones nuevas. Son pocas posiciones: sirve como señal, no como nota.|The first line is what you memorized. The others show what carries over to new positions. It is a small sample: read it as a sign, not a grade.|Первая строка: то, что вы запомнили. Остальные: что переносится на новые позиции. Позиций мало, это признак, а не оценка.')+'</p>':'<p class="mut">'+t('A prova abre depois do primeiro ciclo. Mistura inéditos do mesmo tema, posições do conjunto com as cores trocadas e outros temas, sem avisar qual é qual.|La prueba se abre después del primer ciclo. Mezcla inéditos del mismo tema, posiciones del conjunto con los colores cambiados y otros temas, sin avisar cuál es cuál.|The test opens after the first cycle. It mixes new puzzles on the theme, positions from the set with colors swapped, and other themes, without telling you which is which.|Проверка открывается после первого цикла. В ней новые задачи по теме, позиции набора с другими цветами и другие темы, без подсказки, где что.')+'</p>')+
'<div class="row">'+cyBtn('apaga',t('Apagar conjunto|Borrar conjunto|Delete set|Удалить набор'))+'</div></div>')}
const dateOf=k=>new Date(k+'T12:00:00').toLocaleDateString(locale(),{day:'numeric',month:'long'})
// Prova: inéditos parecidos em tema, nota e material; do conjunto com cores trocadas; e outros temas para distrair.
async function cyProof(s,run){
let seen=new Set([...pz.seen,...s.items.map(q=>q.id)]),out=[],src=cyShuffle(s.items),i=0
for(;out.length<CY.similar&&i<src.length;i++){let q=src[i],pool=[];for(let k=0;k<3;k++){let x=null;try{x=await pzFrom(q.th,bandOf(q.rt),q.rt,new Set([...seen,...pool.map(y=>y.id)]))}catch{}if(run!==cyRun)return null;if(x&&cyLegal(x))pool.push(x)}
let x=cyNear(pool,cyMen(q.fen));if(x){seen.add(x.id);out.push({part:'iguais',q:cyClean(x)})}}
if(out.length<3)throw Error('prova')
for(let q of cyShuffle(s.items).slice(0,CY.mirror)){let m=cyMirror(q);if(cyLegal(m))out.push({part:'cores',q:cyClean(m)})}
let mine=new Set(s.items.map(q=>q.th)),other=cyShuffle(Object.keys(PZ_THEMES()).filter(k=>!mine.has(k))).slice(0,CY.mixed),mid=s.items.reduce((a,q)=>a+q.rt,0)/s.items.length
for(let k of other){try{let x=await pzFrom(k,bandOf(mid),mid,seen);if(x&&cyLegal(x)){seen.add(x.id);out.push({part:'outros',q:cyClean(x)})}}catch{}if(run!==cyRun)return null}
return out}
async function cyGo(kind){
let s=cy,run=cyRun,proof;if(s.run||cyBusy)return
if(kind==='prova'){cyBusy=true;document.querySelectorAll('[data-cy=vai]').forEach(b=>b.disabled=true);cySay(t('Separando posições inéditas…|Separando posiciones inéditas…|Picking new positions…|Подбираем новые позиции…'));try{proof=await cyProof(s,run)}catch{}cyBusy=false
if(cyGone(run))return;if(!proof){document.querySelectorAll('[data-cy=vai]').forEach(b=>b.disabled=false);return cySay(t('Não deu para separar posições inéditas. Confira a internet.|No se pudieron separar posiciones inéditas. Revisa la conexión.|Could not pick new positions. Check your connection.|Не удалось подобрать новые позиции. Проверьте интернет.'))}
proof.filter(x=>x.part!=='cores').forEach(x=>pzSeen(x.q.id));pzSave()}
cyStart(s,kind,Math.random,proof);if(await cySave())cyBoard();else s.run=null}
function cyBoard(){let s=cy;mdDrop();cyRun++;cy=s;begBoard(s.run.kind==='prova'?t('Prova|Prueba|Test|Проверка'):esc(s.name),'para','modos','cy');cyAsk()}
let cyNow=null
function cyAsk(){
let s=cy;if(!s?.run)return // clique duplo no fim da rodada
let q=cyNext(s);if(!q)return cyEnd()
let c=new Chess(q.fen),m=c.move(uciMove(q.line[0]));cyNow={q,c,me:c.turn(),i:1,over:false,busy:false,last:[m.from,m.to]};cySince=window.performance.now()
begText('#begCount',(s.run.res.length+1)+' / '+s.run.order.length);begText('#begSay',colorWord(cyNow.me)+t(' jogam. Ache o melhor lance.| juegan. Encuentra la mejor jugada.| to move. Find the best move.|: ход. Найдите лучший.'));begText('#begMsg','');html('#begActs','');cyDraw()}
const cyDraw=()=>{let p=cyNow;begDraw({c:p.c,me:p.me,free:!p.over&&!p.busy&&p.c.turn()===p.me,play:cyPlay,last:p.last})}
function cyPlay(a,b){
let p=cyNow,run=cyRun;if(!p||p.over||p.busy)return
let want=p.q.line[p.i],promo=p.c.get(a)?.type==='p'&&/[18]$/.test(b),u=a+b+(promo?want.slice(0,4)===a+b?want[4]||'q':'q':''),m=p.c.move(uciMove(u));p.last=[a,b];if(prefs.volume&&prefs.move)playSound(m.captured&&prefs.capture?'capture':'move',true)
if(u!==want&&!p.c.isCheckmate())return cyDone(false)
p.i++;if(p.c.isCheckmate()||p.i>=p.q.line.length)return cyDone(true)
p.busy=true;cyDraw();setTimeout(()=>{if(cyNow!==p||cyGone(run))return;let r=p.c.move(uciMove(p.q.line[p.i++]));p.last=[r.from,r.to];p.busy=false;cyDraw();begText('#begMsg',t('Isso! Continue.|¡Eso es! Sigue.|Yes! Keep going.|Верно! Продолжайте.'),'ok')},calm()?0:300)}
async function cyDone(ok){
let p=cyNow,s=cy,run=cyRun,ms=window.performance.now()-cySince,kind=s.run.kind,swapped=kind==='prova'&&s.run.proof[s.run.order[s.run.res.length]].part==='cores';p.over=true
cyAnswer(s,ok,ms);cyDraw();logTry('modos','ciclos:'+p.q.id+(swapped?':cores':''),ok,ms,pzTry(p.q.th),p.q.fen);let saved=cySave()
let best=new Chess(p.q.fen),shown=[];p.q.line.forEach((u,i)=>{let m=best.move(uciMove(u));if(i)shown.push(formatMove(m))})
html('#begMsg',(ok?'✓ '+t('Isso. |Eso es. |Yes. |Верно. '):t('A solução é |La solución es |The solution is |Решение: '))+shown.join(' '));$('#begMsg').className=ok?'ok':'no'
await saved;if(cyNow!==p||cyGone(run))return
if(ok&&cyNext(s))return void setTimeout(()=>{if(cyNow===p&&!cyGone(run))cyAsk()},calm()?500:700)
html('#begActs',cyBtn('mais',cyNext(s)?nextWord():t('Ver o resultado|Ver el resultado|See the result|Итог'),' class="main"'));$('#begActs .main').focus({preventScroll:true})}
async function cyEnd(){
let s=cy,out=cyClose(s,dayKey(),addDays);await cySave();cyNow=null
cyOpen(s.id,'<div class="drillEnd"><p class="visScore"><b>'+out.ok+' / '+out.n+'</b></p><p>'+(out.kind==='prova'?t('Prova feita. O resultado por parte está abaixo.|Prueba hecha. El resultado por parte está abajo.|Test done. The breakdown is below.|Проверка пройдена. Разбор ниже.'):out.kind==='erros'?t('Errados refeitos. Isto não conta como ciclo.|Fallados rehechos. Esto no cuenta como ciclo.|Misses redone. This does not count as a cycle.|Ошибки повторены. Это не считается циклом.'):t('Ciclo fechado em |Ciclo cerrado en |Cycle finished in |Цикл пройден за ')+cyTime(out.ms)+'.')+'</p></div>')}
document.addEventListener('click',async e=>{
let b=e.target.closest('[data-cy]');if(!b||b.disabled)return
let a=b.dataset.cy;if(a==='casa')return openCycles()
await cyLoad();if(a==='novo')return cyMake()
if(a==='abre')return cyOpen(b.dataset.id)
if(!cy)return
if(a==='para')return cyOpen(cy.id)
if(a==='vai')return cyGo(b.dataset.kind)
if(a==='segue')return cyBoard()
if(a==='mais')return cyAsk()
if(a==='larga'){let old=cy.run;cy.run=null;if(!await cySave())cy.run=old;return cyOpen(cy.id)}
if(a==='apaga'){if(b.dataset.certeza!=='1'){b.dataset.certeza='1';b.textContent=t('Apagar mesmo? Não dá para desfazer|¿Borrar de verdad? No se puede deshacer|Really delete? This cannot be undone|Точно удалить? Отменить нельзя');return}
let old=cyData.sets;cyData.sets=old.filter(x=>x!==cy);if(!await cySave()){cyData.sets=old;return}openCycles()}})
