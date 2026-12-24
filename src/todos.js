// ---------- Todos os lances da posição: cada lance legal avaliado, do melhor ao pior. Motor próprio, que fecha ao sair.
const allTitle=()=>t('Todos os lances|Todas las jugadas|Every move|Все ходы')
const allPace=()=>({curto:.5,longo:3})[localStorage.getItem('paw.todos')]||1
const allTime=()=>(full&&!needsEngine()?[2500,3500,1500]:[4000,5000,2500]).map(x=>x*allPace())
const allKey=fen=>fenId(fen)+'|'+allPace()
// Fatores que o lance muda para quem joga, contados na posição. É estimativa, não avaliação do motor.
function allShift(x){try{let c=new Chess(al.fen),s=c.turn()==='w'?1:-1,a=factors(al.fen);c.move(uciMove(x.uci));let b=factors(c.fen()),up=[],down=[];for(let k of ['rei','estrutura','atividade','espaco','casas']){let d=(b[k][0]-a[k][0])*s;if(Math.abs(d)>=(k==='atividade'?4:k==='espaco'?3:1))(d>0?up:down).push(factorName(k))}return {up,down}}catch{return {up:[],down:[]}}}
const allCache=new Map()
let al=null,allRun=0
function allClose(){allRun++;al?.w?.terminate();if(al)al.w=null;clearTimeout(al?.clock)}
function allEngine(p){
if(p.w)return p.ready
let light=!full||needsEngine();p.light=light;p.w=new Worker(workerURL(light))
return p.ready=new Promise((ok,no)=>{let w=p.w,late=setTimeout(()=>no(Error('motor')),45000);w.onerror=()=>{clearTimeout(late);no(Error('motor'))};w.onmessage=e=>{if(e.data==='uciok'){clearTimeout(late);if(!light)w.postMessage('setoption name Threads value '+Math.max(1,Math.min(4,verifying?1:threads)));w.postMessage('setoption name Hash value '+(light?16:64));ok()}};w.postMessage('uci')})}
// Uma busca com quantas linhas forem pedidas. Devolve o último valor visto de cada lance.
async function allGo(p,fen,ms,moves,onstep){
await allEngine(p);let n=moves?moves.length:new Chess(fen).moves().length,w=p.w;if(!w)throw Error('cancel')
return new Promise((ok,no)=>{let out=new Map();p.clock=setTimeout(()=>no(Error('motor')),ms+30000);w.onerror=()=>no(Error('motor'))
w.onmessage=({data:s})=>{if(typeof s!=='string')return
let m=/ depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)/.exec(s)
if(m){let pv=m[5].trim().split(' ');out.set(pv[0],{uci:pv[0],pv:pv.slice(0,10),d:+m[1],v:cpOf({[m[3]]:+m[4]})});if(+m[2]===n)onstep?.(+m[1])}
if(s.startsWith('bestmove')){clearTimeout(p.clock);ok([...out.values()])}}
for(let c of ['ucinewgame','setoption name MultiPV value '+n,'position fen '+fen,'go movetime '+ms+(moves?' searchmoves '+moves.join(' '):'')])w.postMessage(c)})}
function openMoves(fen){
allClose();let c;try{c=new Chess(fen)}catch{return}
let run=allRun,moves=c.moves({verbose:true}),old=allCache.get(allKey(fen));al={fen,c,moves,run,pick:[],list:old?.list||null,deep:old?.deep||{},cmp:[],open:'',all:false}
detail(allTitle(),'<div id="todos"></div>');$('#details').addEventListener('close',()=>{if(run===allRun)allClose()},{once:true})
if(!moves.length)return html('#todos','<p>'+t('A partida acabou: não há lance legal.|La partida terminó: no hay jugada legal.|The game is over: there is no legal move.|Партия окончена: ходов нет.')+'</p>')
if(al.list)return allDraw()
html('#todos','<p>'+t('Aqui há |Aquí hay |There are |Здесь ')+'<b>'+moves.length+'</b> '+(moves.length===1?t('lance legal.|jugada legal.|legal move.|возможный ход.'):t('lances legais.|jugadas legales.|legal moves here.|возможных ходов.'))+'</p><div class="row"><button class="main" data-all="ver">'+t('Avaliar todos|Evaluar todas|Evaluate them all|Оценить все')+'</button><button data-all="tentar">'+t('Escolher meus candidatos antes|Elegir mis candidatas antes|Pick my candidates first|Сначала выбрать свои ходы')+'</button></div><label class="allPace">'+t('Tempo|Tiempo|Time|Время')+' <select id="allPace">'+[['curto',t('Rápido|Rápido|Quick|Быстро')],['',t('Normal|Normal|Normal|Обычно')],['longo',t('Mais fundo|Más profundo|Deeper|Глубже')]].map(([k,n])=>'<option value="'+k+'" '+((localStorage.getItem('paw.todos')||'')===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p class="mut">'+t('O motor olha cada lance por pouco tempo e depois confere melhor os principais. Leva alguns segundos.|El motor mira cada jugada poco tiempo y luego revisa mejor las principales. Tarda unos segundos.|The engine looks at each move briefly, then checks the main ones more deeply. It takes a few seconds.|Движок коротко смотрит каждый ход, затем глубже проверяет главные. Это займёт несколько секунд.')+'</p>')}
const allName=u=>formatMove(new Chess(al.fen).move(uciMove(u)))
function allPick(){
html('#todos','<p>'+t('Marque até 3 lances que você consideraria aqui. Depois veja como eles ficam entre todos.|Marca hasta 3 jugadas que considerarías aquí. Luego mira cómo quedan entre todas.|Mark up to 3 moves you would consider here. Then see how they rank among all.|Отметьте до 3 ходов, которые вы бы рассмотрели. Потом увидите их место среди всех.')+'</p><div class="allPick">'+al.moves.map(m=>'<button data-allpick="'+m.lan+'" aria-pressed="'+al.pick.includes(m.lan)+'">'+formatMove(m)+'</button>').join('')+'</div><button class="main" data-all="ver" '+(al.pick.length?'':'disabled')+'>'+t('Ver a avaliação|Ver la evaluación|See the evaluation|Показать оценку')+'</button>')}
async function allStart(){
let p=al,run=p.run,[a,b]=allTime(),bar=(k,d)=>{let e=$('#allBar i');if(e){e.style.width=k+'%';$('#allSay').textContent=d}},t0=window.performance.now()
html('#todos','<p id="allSay" role="status">'+t('Preparando o motor…|Preparando el motor…|Starting the engine…|Запускаем движок…')+'</p><div class="wkBar" id="allBar"><i style="width:3%"></i></div><button data-all="parar">'+t('Cancelar|Cancelar|Cancel|Отмена')+'</button>')
try{
if(full&&needsEngine()&&engineLoading)await prepareEngine().catch(()=>{})
if(run!==allRun)return
let first=await allGo(p,p.fen,a,null,d=>bar(Math.min(48,8+d*4),t('Olhando todos os lances · profundidade |Mirando todas las jugadas · profundidad |Looking at every move · depth |Смотрим все ходы · глубина ')+d));if(run!==allRun)return
let r=rankAll(first,win),top=r.filter((x,i)=>i<3||x.loss<ALL.poor).slice(0,8).map(x=>x.uci);for(let u of p.pick)if(!top.includes(u))top.push(u)
let second=top.length>1?await allGo(p,p.fen,b,top,d=>bar(Math.min(96,50+d*2.4),t('Conferindo os principais · profundidade |Revisando las principales · profundidad |Checking the main ones · depth |Проверяем главные · глубина ')+d)):[];if(run!==allRun)return
let by=new Map(second.map(x=>[x.uci,x]));p.list=first.map(x=>by.has(x.uci)?{...by.get(x.uci),v0:x.v}:x);p.secs=Math.round((window.performance.now()-t0)/1000)
if(allCache.size>30)allCache.clear();allCache.set(allKey(p.fen),p)
if(p.pick.length){let l=rankAll(p.list,win);logTry('pensar','cand:'+fenId(p.fen),p.pick.some(u=>l.find(x=>x.uci===u)?.loss<=ALL.equal),null,'outro',p.fen)}
allDraw()
}catch{if(run!==allRun)return;allClose();al.run=allRun;html('#todos','<p role="alert">'+t('O motor não respondeu.|El motor no respondió.|The engine did not answer.|Движок не ответил.')+'</p><button data-all="ver">'+t('Tentar de novo|Intentar de nuevo|Try again|Повторить')+'</button>')}}
const allScore=v=>fmt((al.c.turn()==='w'?1:-1)*(Math.abs(v)>allMate-1000?Math.sign(v)*(C.mateBase-(allMate-Math.abs(v))):v))
const allTags=()=>({melhor:t('melhor|mejor|best|лучший'),unico:t('único bom|única buena|only good move|единственный'),igual:t('equivale ao melhor|equivale a la mejor|as good as the best|не хуже лучшего'),bom:t('jogável|jugable|playable|можно играть'),fraco:t('fraco|floja|weak|слабый'),erro:t('erro|error|mistake|ошибка')})
function allLine(x){let c=new Chess(al.fen),n=[];for(let u of x.pv)try{n.push(formatMove(c.move(uciMove(u))))}catch{break}return n.join(' ')}
function allDraw(){
let p=al,l=rankAll(p.list,win),T=allTags(),show=p.all?l:l.slice(0,12),good=l.filter(x=>['melhor','unico','igual'].includes(x.tag)).length,bad=l.filter(x=>x.tag==='erro').length
html('#todos','<p><b>'+l.length+'</b> '+t('lances|jugadas|moves|ходов')+' · '+good+' '+t('no nível do melhor|al nivel de la mejor|as good as the best|на уровне лучшего')+' · '+bad+' '+(bad===1?t('erro|error|mistake|ошибка'):t('erros|errores|mistakes|ошибок'))+(p.secs?' · '+p.secs+' s':'')+'</p>'+
(p.pick.length?'<p class="allMine">'+t('Seus candidatos: |Tus candidatas: |Your candidates: |Ваши ходы: ')+p.pick.map(u=>{let x=l.find(y=>y.uci===u);return '<b>'+allName(u)+'</b> '+x.rank+'º'.replace('º',['º','º','','-й'][lang])+' ('+T[x.tag]+')'}).join(', ')+'</p>':'')+
'<div class="allList">'+show.map(x=>'<div class="allRow t-'+x.tag+'"><button data-allopen="'+x.uci+'" aria-expanded="'+(p.open===x.uci)+'"><small>'+x.rank+'</small><b>'+allName(x.uci)+'</b><span>'+allScore(x.v)+(x.unstable?' <abbr title="'+t('mudou bastante na conferência|cambió bastante en la revisión|changed a lot when checked|сильно изменилась при проверке')+'">≈</abbr>':'')+'</span><em>'+T[x.tag]+(x.loss>=1?' · −'+Math.round(x.loss):'')+'</em></button>'+(p.open===x.uci?allMore(x,l):'')+'</div>').join('')+'</div>'+
(l.length>show.length?'<button data-all="todos">'+t('Mostrar os |Mostrar las |Show all |Показать все ')+l.length+'</button>':'')+
(p.cmp.length===2?allCompare(l):'')+
'<p class="mut">'+t('Avaliação do lado das brancas. O número com sinal de menos é quanto o lance perde, em pontos de chance de 0 a 100, contra o melhor. ≈ marca avaliação que ainda mudou bastante. Tudo aqui é estimativa do motor|Evaluación desde el lado de las blancas. El número con signo menos es cuánto pierde la jugada, en puntos de probabilidad de 0 a 100, frente a la mejor. ≈ marca una evaluación que aún cambió bastante. Todo aquí es estimación del motor|Evaluation from White’s side. The number with a minus sign is how much the move loses, in winning-chance points from 0 to 100, against the best. ≈ marks an evaluation that still changed a lot. Everything here is an engine estimate|Оценка со стороны белых. Число с минусом показывает, сколько ход теряет в пунктах шансов от 0 до 100 против лучшего. ≈ отмечает оценку, которая ещё сильно менялась. Всё это оценки движка')+(p.light?t(' (versão leve).| (versión ligera).| (light version).| (лёгкая версия).'):'.')+'</p>')}
function allMore(x,l){
let d=al.deep[x.uci],after=new Chess(al.fen);after.move(uciMove(x.uci));let s=motifs(al.fen,x.pv),k=PROVADOS.find(k=>s.has(k)),out='<p class="allPv">'+allLine(x)+'</p>',ideas=[...ideasOf(al.fen,x.pv)].map(ideaName),sh=allShift(x)
if(ideas.length)out+='<p>'+t('Ideia provável: |Idea probable: |Likely idea: |Вероятная идея: ')+ideas.join(', ').toLowerCase()+'</p>'
if(sh.up.length)out+='<p>'+t('Parece melhorar: |Parece mejorar: |Seems to improve: |Похоже, улучшает: ')+sh.up.join(', ').toLowerCase()+'</p>'
if(sh.down.length)out+='<p>'+t('Parece piorar: |Parece empeorar: |Seems to worsen: |Похоже, ухудшает: ')+sh.down.join(', ').toLowerCase()+'</p>'
if(k)out+='<p>'+t('Golpe na linha: |Golpe en la línea: |Tactic in the line: |Приём в варианте: ')+weakName(k)+'</p>'
if(d==='…')out+='<p role="status">'+t('Olhando as respostas…|Mirando las respuestas…|Looking at the replies…|Смотрим ответы…')+'</p>'
else if(d==='x')out+='<p role="alert">'+t('O motor não respondeu.|El motor no respondió.|The engine did not answer.|Движок не ответил.')+'</p>'
else if(d){let c=new Chess(after.fen()),name=formatMove(c.move(uciMove(d.best.uci))),r=motifs(after.fen(),d.best.pv),q=PROVADOS.find(k=>r.has(k)),keep_=Math.round(100-d.best.p)
out+='<ul><li>'+t('Boas respostas do adversário: |Buenas respuestas del rival: |Good replies for the opponent: |Хороших ответов у соперника: ')+'<b>'+d.good+'</b> '+t('de|de|of|из')+' '+d.all+(d.hard===2?t('. Ele precisa achar um lance só: na prática, é difícil.|. Tiene que encontrar una sola jugada: en la práctica es difícil.|. They must find a single move: hard in practice.|. Нужно найти единственный ход: на практике это трудно.'):d.hard?t('. São poucas: é fácil errar.|. Son pocas: es fácil fallar.|. That is few: easy to go wrong.|. Их мало: легко ошибиться.'):t('. Não é difícil responder.|. No es difícil responder.|. It is not hard to answer.|. Ответить нетрудно.'))+'</li><li>'+t('Melhor resposta: |Mejor respuesta: |Best reply: |Лучший ответ: ')+'<b>'+name+'</b>'+(q?' ('+weakName(q)+')':'')+'</li><li>'+t('Sua chance depois dela: |Tu probabilidad después de ella: |Your chances after it: |Ваши шансы после него: ')+'<b>'+keep_+'</b> / 100. '+(d.all>1?t('Na média das 5 melhores respostas: |En la media de las 5 mejores respuestas: |On average over the 5 best replies: |В среднем по 5 лучшим ответам: ')+'<b>'+Math.round(100-d.mean)+'</b>':'')+'</li></ul>'}
return '<div class="allMore">'+out+'<div class="row">'+(d&&d!=='x'||after.isGameOver()?'':'<button data-alldeep="'+x.uci+'">'+t('Ver as respostas dele|Ver sus respuestas|See the replies|Посмотреть ответы')+'</button>')+'<button data-allcmp="'+x.uci+'" aria-pressed="'+al.cmp.includes(x.uci)+'">'+t('Comparar|Comparar|Compare|Сравнить')+'</button></div></div>'}
function allCompare(l){
let [a,b]=al.cmp.map(u=>l.find(x=>x.uci===u)),row=(n,f)=>'<tr><th scope="row">'+n+'</th><td>'+f(a)+'</td><td>'+f(b)+'</td></tr>',d=x=>typeof al.deep[x.uci]==='object'?al.deep[x.uci]:null
return '<table class="allCmp"><caption>'+t('Comparação|Comparación|Comparison|Сравнение')+'</caption><tr><th></th><th scope="col">'+allName(a.uci)+'</th><th scope="col">'+allName(b.uci)+'</th></tr>'+row(t('Avaliação|Evaluación|Evaluation|Оценка'),x=>allScore(x.v))+row(t('Perde|Pierde|Loses|Теряет'),x=>Math.round(x.loss))+row(t('Boas respostas dele|Buenas respuestas del rival|Good replies|Хороших ответов'),x=>d(x)?d(x).good+' / '+d(x).all:'—')+row(t('Linha|Línea|Line|Вариант'),allLine)+'</table>'}
async function allDeep(u){
let p=al,run=p.run,c=new Chess(p.fen);c.move(uciMove(u));if(c.isGameOver())return
if(Object.values(p.deep).includes('…'))return
p.deep[u]='…';allDraw();try{let l=await allGo(p,c.fen(),allTime()[2]);p.deep[u]=replies(l,win)||'x'}catch{p.deep[u]='x'}
if(al===p&&run===allRun)allDraw();else if(p.deep[u]==='…'||p.deep[u]==='x')delete p.deep[u]}
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset;if(b.id==='allMoves')return openMoves(cur().fen)
if(d.allfen)return openMoves(d.allfen)
if(!al||!$('#todos'))return
if(d.all==='ver')return allStart()
if(d.all==='tentar')return allPick()
if(d.all==='parar'){let f=al.fen;return openMoves(f)}
if(d.all==='todos'){al.all=true;return allDraw()}
if(d.allpick){let l=al.pick,i=l.indexOf(d.allpick);if(i>=0)l.splice(i,1);else if(l.length<3)l.push(d.allpick);allPick();return document.querySelector('[data-allpick="'+d.allpick+'"]')?.focus()}
let u=d.allopen||d.alldeep||d.allcmp;if(!u)return
if(d.allopen)al.open=al.open===u?'':u
if(d.allcmp)al.cmp=al.cmp.includes(u)?al.cmp.filter(x=>x!==u):[...al.cmp,u].slice(-2)
if(d.alldeep)return allDeep(u)
allDraw();document.querySelector('[data-'+(d.allopen?'allopen':'allcmp')+'="'+u+'"]')?.focus()})
document.addEventListener('change',e=>{if(e.target.id!=='allPace'||!al)return;if(e.target.value)localStorage.setItem('paw.todos',e.target.value);else localStorage.removeItem('paw.todos');openMoves(al.fen);$('#allPace')?.focus()})
