// ---------- Modos de tática: sobrevivência, contra o relógio e às cegas. Usam os mesmos pacotes de problemas; não mudam a nota nem as vidas.
const mdTitle=()=>t('Modos de tática|Modos de táctica|Tactics modes|Режимы тактики')
const MODES={sobrevive:{miss:3},r3:{secs:180},r5:{secs:300},cegas:{round:8}},MD_SEE=[20,10,5]
const mdModes=()=>({sobrevive:[t('Sobrevivência|Supervivencia|Survival|Выживание'),t('Fica mais difícil a cada acerto. Três erros encerram.|Se vuelve más difícil con cada acierto. Tres fallos la terminan.|It gets harder with every solve. Three misses end it.|С каждым решением сложнее. Три ошибки завершают серию.')],r3:[t('3 minutos|3 minutos|3 minutes|3 минуты'),t('Resolva o máximo que puder. Errar passa para o próximo.|Resuelve todos los que puedas. Al fallar pasas al siguiente.|Solve as many as you can. A miss moves you on.|Решите как можно больше. После ошибки сразу следующая.')],r5:[t('5 minutos|5 minutos|5 minutes|5 минут'),t('O mesmo, com mais tempo para calcular.|Lo mismo, con más tiempo para calcular.|The same, with more time to calculate.|То же, но времени на расчёт больше.')],cegas:[t('Às cegas|A ciegas|Blindfold|Вслепую'),t('As peças somem depois de alguns segundos. Ache o lance de memória.|Las piezas desaparecen tras unos segundos. Encuentra la jugada de memoria.|The pieces vanish after a few seconds. Find the move from memory.|Через несколько секунд фигуры исчезают. Найдите ход по памяти.')]})
let md=null,mdRun=0,mdTick=0
function mdPrefs(){let x={};try{x=JSON.parse(kept('paw.modos'))||{}}catch{}return {see:MD_SEE.includes(x.see)?x.see:10,best:x.best&&typeof x.best==='object'?x.best:{}}}
const mdSave=x=>keep('paw.modos',JSON.stringify(x)),mdKey=k=>k==='cegas'?k+mdPrefs().see:k
function mdDrop(){mdRun++;clearInterval(mdTick);clearTimeout(md?.hide);md=null;begDrop()}
function openModes(){
mdDrop();let x=mdPrefs(),M=mdModes()
sheet('modos',mdTitle(),'<p>'+t('Não gastam vidas nem mudam a sua nota. O que você errar volta na revisão.|No gastan vidas ni cambian tu nota. Lo que falles vuelve en el repaso.|They cost no hearts and do not change your rating. Misses come back in review.|Не тратят жизни и не меняют рейтинг. Ошибки вернутся на повторение.')+'</p>'+Object.entries(M).map(([k,[n,what]])=>{let best=x.best[mdKey(k)];return '<section class="mdRow"><div><h4>'+n+'</h4><p class="mut">'+what+'</p>'+(k==='cegas'?'<div class="modes" role="group" aria-label="'+t('Tempo para olhar|Tiempo para mirar|Time to look|Время на просмотр')+'">'+MD_SEE.map(s=>'<button data-mdsee="'+s+'" aria-pressed="'+(x.see===s)+'" class="'+(x.see===s?'on':'')+'">'+s+' s</button>').join('')+'</div>':'')+(best!=null?'<small>'+t('Recorde: |Récord: |Best: |Рекорд: ')+best+(k==='cegas'?' / '+MODES.cegas.round:'')+'</small>':'')+'</div><button class="main" data-md="'+k+'">'+pzStartWord()+'</button></section>'}).join(''))}
async function mdPick(p){
let T=Object.keys(PZ_THEMES()).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),r=p.level,b=bandOf(r),lost=null
for(let k of T.slice(0,4))try{let q=choose(await pzPack(k+'-'+b),r,p.used);if(q){p.used.add(q.id);return q}}catch(e){lost=e;break}
for(let k of await pzCached())try{let q=choose(await pzPack(k),r,p.used);if(q){p.used.add(q.id);return q}}catch{}
if(lost)throw lost
return null}
async function mdStart(mode){
mdDrop();let run=mdRun;sheet('modos',mdTitle(),pupWait());await pzLoad();if(away('modos')||run!==mdRun)return
let o=MODES[mode];md={mode,o,ok:0,miss:0,n:0,used:new Set(pz.seen),level:Math.max(PZ.min,Math.round(pz.r)-(mode==='sobrevive'?300:mode==='cegas'?300:150)),see:mdPrefs().see,over:true,end:null,list:[]}
md.next=mdPick(md);md.next.catch(()=>{});begBoard(mdModes()[mode][0],'casa','modos','md');$('.pzBar').insertAdjacentHTML('beforeend','<b id="mdClock" class="clockRed" role="timer"></b>');mdNext()}
async function mdNext(){
let p=md,q=null,lost=false;p.over=true;clearTimeout(p.hide);begText('#begMsg','');html('#begActs','')
try{q=await p.next}catch{lost=true}
if(md!==p||away('modos'))return
if(!q)return p.n?mdFinish():(mdDrop(),sheet('modos',mdTitle(),'<p>'+(lost?t('Sem internet e sem problemas guardados. Conecte uma vez e eles ficam no aparelho.|Sin internet y sin problemas guardados. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved puzzles. Connect once and they stay on your device.|Нет интернета и сохранённых задач. Подключитесь один раз, и они останутся на устройстве.'):t('Acabaram os problemas novos aqui.|No quedan problemas nuevos aquí.|No new puzzles left here.|Новых задач здесь больше нет.'))+'</p><button data-md="casa">'+backWord()+'</button>'))
let c=new Chess(q.fen),m=c.move(uciMove(q.line[0]));Object.assign(p,{q,c,me:c.turn(),i:1,over:false,busy:false,since:window.performance.now(),last:[m.from,m.to]})
// O relógio só começa quando a primeira posição aparece.
if(p.o.secs&&!p.end){p.end=Date.now()+p.o.secs*1000;mdTick=setInterval(()=>mdClock(p),100);mdClock(p)}
if(p.mode==='sobrevive')p.level=Math.min(2800,p.level+25)
p.next=mdPick(p);p.next.catch(()=>{});mdHide(false)
begText('#begSay',colorWord(p.me)+t(' jogam. Ache o melhor lance.| juegan. Encuentra la mejor jugada.| to move. Find the best move.|: ход. Найдите лучший.'));mdHead();mdDraw()
if(p.mode==='cegas'){begText('#mdClock',p.see+' s','clockRed');let left=p.see;clearInterval(mdTick);p.busy=true;mdDraw();mdTick=setInterval(()=>{if(md!==p||p.over||away('modos'))return clearInterval(mdTick);if(--left>0)return begText('#mdClock',left+' s','clockRed');clearInterval(mdTick);mdBlind()},1000);html('#begActs','<button class="main" data-md="pronto">'+t('Já memorizei|Ya la memoricé|Got it|Запомнил')+'</button>')}}
function mdBlind(){let p=md;if(!p||p.over||p.hidden)return;clearInterval(mdTick);begText('#mdClock','','clockRed');mdHide(true);p.busy=false;mdDraw();begText('#begMsg',t('Toque na casa da peça e depois no destino.|Toca la casilla de la pieza y luego el destino.|Tap the piece’s square, then where it goes.|Нажмите поле фигуры, затем поле назначения.'));html('#begActs','<button data-md="desisto">'+t('Mostrar|Mostrar|Show|Показать')+'</button>')}
function mdHide(on){md.hidden=on;$('.pzCg').classList.toggle('sumiu',on)}
const mdHead=()=>{let p=md;begText('#begCount',p.mode==='sobrevive'?'✓ '+p.ok+' · '+'✗ '+p.miss+' / '+p.o.miss:p.mode==='cegas'?(p.n+1)+' / '+p.o.round:'✓ '+p.ok)}
function mdClock(p){
if(md!==p||away('modos'))return clearInterval(mdTick)
let left=(p.end-Date.now())/1000;if(left<=0){clearInterval(mdTick);return mdFinish()}
begText('#mdClock',clockText(left,p.o.secs),'clockRed'+(left<=10?' low':''))}
function mdDraw(o={}){let p=md;begDraw({c:p.c,me:p.me,free:!p.over&&!p.busy&&p.c.turn()===p.me,play:mdPlay,last:p.hidden?undefined:p.last,...o})}
function mdPlay(a,b){
let p=md;if(!p||p.over||p.busy)return
let want=p.q.line[p.i],promo=p.c.get(a)?.type==='p'&&/[18]$/.test(b),u=a+b+(promo?want.slice(0,4)===a+b?want[4]||'q':'q':''),m=p.c.move(uciMove(u));p.last=[a,b];if(prefs.volume&&prefs.move)playSound(m.captured&&prefs.capture?'capture':'move',true)
if(u!==want&&!p.c.isCheckmate())return mdEnd(false)
p.i++;if(p.c.isCheckmate()||p.i>=p.q.line.length)return mdEnd(true)
p.busy=true;mdDraw();setTimeout(()=>{if(md!==p||p.over||away('modos'))return;let r=p.c.move(uciMove(p.q.line[p.i++]));p.last=[r.from,r.to];p.busy=false;mdDraw();begText('#begMsg',t('Isso! Continue.|¡Eso es! Sigue.|Yes! Keep going.|Верно! Продолжайте.'),'ok');if(p.hidden)begText('#begMsg',t('Certo. Resposta: |Bien. Respuesta: |Right. Reply: |Верно. Ответ: ')+formatMove(r).replace(/<[^>]*>/g,'')+'.','ok')},calm()?0:300)}
function mdEnd(ok){
let p=md;p.over=true;p.n++;ok?p.ok++:p.miss++;clearInterval(p.mode==='cegas'?mdTick:0)
let q=p.q,best=new Chess(q.fen),shown=[];pzMark(q,ok);q.line.forEach((u,i)=>{let m=best.move(uciMove(u));if(i)shown.push(formatMove(m))})
if(!ok)pz.due[q.id]??={q,box:0,due:addDays(dayKey(),1)};if(!pz.seen.includes(q.id))pz.seen.push(q.id);pz.seen=pz.seen.slice(-4000);let ids=Object.keys(pz.due);if(ids.length>400)delete pz.due[ids[0]];pzSave()
logTry('modos',p.mode+':'+q.id,ok,window.performance.now()-p.since,pzTry(q.th));logDay(d=>{d.puz=[...new Set([...d.puz||[],q.id])]})
mdHide(false);mdHead();p.list.push([q.id,ok]);mdDraw();html('#begMsg',(ok?'✓ '+t('Isso. |Eso es. |Yes. |Верно. '):t('A solução é |La solución es |The solution is |Решение: '))+shown.join(' '));$('#begMsg').className=ok?'ok':'no'
// Contra o relógio segue sozinho; nos outros, a pessoa lê a solução antes de seguir.
if(p.o.secs){html('#begActs','');return void setTimeout(()=>{if(md===p&&!away('modos'))mdNext()},ok?250:1100)}
let last=p.o.miss?p.miss>=p.o.miss:p.n>=p.o.round
html('#begActs','<button class="main" data-md="'+(last?'fim':'mais')+'">'+(last?t('Ver o resultado|Ver el resultado|See the result|Итог'):nextWord())+'</button>');$('#begActs .main').focus({preventScroll:true})}
function mdFinish(){
let {mode,ok,n}=md,x=mdPrefs(),key=mode==='cegas'?mode+md.see:mode,old=x.best[key]??-1,record=ok>old;if(record){x.best[key]=ok;mdSave(x)}
mdDrop();sheet('modos',mdTitle(),'<div class="drillEnd"><p class="visScore"><b>'+ok+'</b></p><p>'+mdModes()[mode][0]+' · '+ok+t(' de | de | of | из ')+n+(record&&ok?' · '+t('novo recorde|nuevo récord|new best|новый рекорд'):old>0?' · '+t('recorde: |récord: |best: |рекорд: ')+old:'')+'</p><button class="main" data-md="'+mode+'">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-md="casa">'+backWord()+'</button></div>');drawStreak()}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-md],[data-mdsee]');if(!b)return
if(b.dataset.mdsee){mdSave({...mdPrefs(),see:+b.dataset.mdsee});openModes();return $('[data-mdsee="'+b.dataset.mdsee+'"]').focus()}
let k=b.dataset.md;if(k==='casa')return openModes()
if(MODES[k])return mdStart(k)
if(!md)return
if(k==='mais')return mdNext()
if(k==='fim')return mdFinish()
if(k==='pronto')return mdBlind()
if(k==='desisto'&&!md.over)return mdEnd(false)})
