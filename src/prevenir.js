// ---------- Lance seguro?: decidir se um lance perde algo antes de jogar. Posições dos erros do usuário e do banco de problemas.
const prTitle=()=>t('Lance seguro?|¿Jugada segura?|Is it safe?|Безопасен ли ход?')
const prReason=k=>k==='mate'?t('Leva mate|Recibe mate|Gets mated|Получает мат'):weakName(k)
const PR_PACKS=['pendurada','garfo','cravada','mate1','mate2']
let pr=null,prRun=0
function prDrop(){prRun++;pr=null;begDrop()}
async function openPrevent(){
prDrop();let run=prRun;sheet('prevenir',prTitle(),pupWait());await loadYard();await pzLoad();if(away('prevenir')||run!==prRun)return
let own=serious().length
sheet('prevenir',prTitle(),'<div class="pzHome">'+pupSays(13,t('Eu mostro um lance. Você diz se ele é seguro ou se perde alguma coisa.|Yo muestro una jugada. Tú dices si es segura o si pierde algo.|I show you a move. You tell me if it is safe or loses something.|Я показываю ход. Вы решаете, безопасен он или что-то теряет.'))+
'<p>'+(own?t('Parte das posições vem dos seus próprios erros: |Parte de las posiciones viene de tus propios errores: |Some positions come from your own mistakes: |Часть позиций взята из ваших ошибок: ')+own:t('Sem erros seus guardados ainda, as posições vêm do banco de problemas.|Aún sin errores tuyos guardados, las posiciones vienen de la base de problemas.|With no mistakes of yours saved yet, positions come from the puzzle set.|Ваших ошибок пока нет, поэтому позиции берутся из базы задач.'))+'</p>'+
'<button class="main big" data-pr="ir">'+pzStartWord()+' · '+SAFE.round+t(' posições| posiciones| positions| позиций')+'</button><p class="mut">'+t('Pergunte sempre: que xeque, captura ou ameaça o adversário ganha depois deste lance? O motor confere cada posição antes de ela aparecer.|Pregunta siempre: ¿qué jaque, captura o amenaza gana el rival después de esta jugada? El motor comprueba cada posición antes de mostrarla.|Always ask: what check, capture or threat does this move give the opponent? The engine verifies every position before you see it.|Всегда спрашивайте: какой шах, взятие или угрозу получит соперник после этого хода? Движок проверяет каждую позицию до показа.')+'</p></div>')}
const prShuffle=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
async function prPack(p,theme){
let b=bandOf(pz.r),lost
for(let k of [b,b-1,b+1].filter(x=>x>=0&&x<5))try{let q=choose(await pzPack(theme+'-'+k),pz.r,p.used);if(q)return q}catch(e){lost=e}
for(let k of await pzCached(theme)){let q=choose(await pzPack(k),pz.r,p.used);if(q)return q}
if(lost)throw lost
return null}
// Uma candidata. Metade das vezes tenta os erros do próprio usuário.
async function prCandidate(p,safe){
if(p.own.length&&Math.random()<.5){let c=p.own.pop();if(p.used.has(c.id))return null;p.used.add(c.id);return {id:c.id,fen:c.fen,u:safe?c.lines[0].seq[0]:new Chess(c.fen).move(c.san).lan,mine:true}}
let q=await prPack(p,PR_PACKS[Math.floor(Math.random()*PR_PACKS.length)]);if(!q)return null
p.used.add(q.id);let th=q.th.startsWith('mate')?'mate':q.th
// Segura: na mesma posição do golpe, o lance que o motor prefere; ou a própria solução.
if(!safe)return {id:q.id,fen:q.fen,u:q.line[0],th,want:q.line[1]}
if(Math.random()<.6)return {id:q.id,fen:q.fen,u:null}
let c=new Chess(q.fen);c.move(uciMove(q.line[0]));return {id:q.id,fen:c.fen(),u:q.line[1]}}
async function prMake(p,safe){
for(let n=0;n<14&&pr===p;n++){
let x=await prCandidate(p,safe);if(!x)continue
let [best]=await askEngine(x.fen,{depth:SAFE.depth});if(!best||pr!==p)continue
x.u||=best.pv[0];let c=new Chess(x.fen),m=c.move(uciMove(x.u)),over=c.isGameOver();if(over)continue // mate ou empate: a partida acabou, não há o que perguntar
let [reply]=await askEngine(c.fen(),{depth:SAFE.depth}),v=verdict(x.fen,x.u,best,reply)
if(!v||v.safe!==safe)continue
let why=[];if(!safe){let s=motifs(c.fen(),reply.pv,m);why=v.mate?['mate']:PROVADOS.filter(k=>k!=='mate'&&(s.has(k)||k===x.th&&v.line[0]===x.want))}
return {...x,...v,why,top:best.pv.slice(0,5),answer:reply?.pv[0],after:c.fen(),san:m.san}}
return null}
function prStart(){
prDrop();pr={at:0,ok:0,plan:mixRound(),used:new Set(),own:prShuffle(serious()),log:[],done:{}}
begBoard(prTitle(),'casa','prevenir','pr');prNext()}
async function prNext(){
let p=pr,x=null,bad=false,at=p.at;p.x=null;srBar('prevenir');begText('#begCount',(p.at+1)+' / '+SAFE.round);begText('#begSay',t('Procurando uma posição…|Buscando una posición…|Finding a position…|Ищем позицию…'));begText('#begMsg','');html('#begActs','')
try{x=await srGet(p,()=>prMake(p,p.plan[at]))}catch{bad=true}
if(pr!==p||p.at!==at||away('prevenir'))return
if(!x){prDrop();return sheet('prevenir',prTitle(),pupSays(4,bad?t('Sem internet e sem posições guardadas. Conecte uma vez e elas ficam no aparelho.|Sin internet y sin posiciones guardadas. Conéctate una vez y quedarán en el dispositivo.|No internet and no saved positions. Connect once and they stay on your device.|Нет интернета и сохранённых позиций. Подключитесь один раз, и они останутся на устройстве.'):t('Não achei posições novas agora. Tente outra rodada.|No encontré posiciones nuevas ahora. Prueba otra ronda.|No new positions right now. Try another round.|Новых позиций сейчас нет. Попробуйте ещё раунд.'))+'<button data-pr="casa">'+backWord()+'</button>')}
// A próxima é preparada enquanto a pessoa pensa.
if(p.at+1<SAFE.round)srGet(p,()=>prMake(p,p.plan[at+1]),at+1).catch(()=>{})
Object.assign(p,{x,step:'verdict',since:window.performance.now()});let c=new Chess(x.fen)
begText('#begSay',(x.mine?t('De uma partida sua. |De una partida tuya. |From one of your games. |Из вашей партии. '):'')+colorWord(c.turn())+t(' querem jogar | quieren jugar | wants to play |: ход ')+formatMove(new Chess(x.fen).move(uciMove(x.u)))+t('. Esse lance é seguro?|. ¿Esa jugada es segura?|. Is that move safe?|. Он безопасен?'))
begDraw({fen:x.fen,me:c.turn(),arrows:[x.u]})
html('#begActs','<button data-prsafe="1">'+t('Seguro|Segura|Safe|Безопасен')+'</button><button data-prsafe="0">'+t('Perigoso|Peligrosa|Dangerous|Опасен')+'</button>');srShow('prevenir')}
function prAnswer(safe){
let p=pr,x=p.x;if(p.step!=='verdict')return
p.right=safe===x.safe;p.whyRight=null
if(!x.safe&&!safe&&x.why.length){p.step='why';begText('#begMsg',t('Certo, é perigoso. Por quê?|Bien, es peligrosa. ¿Por qué?|Right, it is dangerous. Why?|Верно, ход опасен. Почему?'),'ok');return html('#begActs',PROVADOS.map(k=>'<button data-prwhy="'+k+'">'+prReason(k)+'</button>').join(''))}
prReveal()}
const prPunish=()=>{let c=new Chess(pr.x.after),out=[];for(let u of pr.x.line)out.push(formatMove(c.move(uciMove(u))));return out.join(' ')}
function prReveal(){
let p=pr,x=p.x,ok=p.right&&p.whyRight!==false;p.step='over';let first=srFirst(p);if(ok&&first)p.ok++
let theme=x.why[0]==='mate'?'mateIgnorado':x.why[0]||'outro';if(first){p.log.push({ok,theme:x.why[0]||''});logTry('prevenir',x.id,ok,window.performance.now()-p.since,theme)}
let cost=x.safe?'':x.mate?t('A punição é mate: |El castigo es mate: |The punishment is mate: |Наказание: мат: '):t('A punição: |El castigo: |The punishment: |Наказание: ')
html('#begMsg','<b>'+(ok?'✓ '+t('Isso!|¡Eso es!|Yes!|Верно!'):p.right?t('Perigoso, sim, mas por outro motivo.|Peligrosa, sí, pero por otro motivo.|Dangerous, yes, but for another reason.|Опасен, да, но по другой причине.'):x.safe?t('Era seguro.|Era segura.|It was safe.|Ход был безопасен.'):t('Era perigoso.|Era peligrosa.|It was dangerous.|Ход был опасен.'))+'</b> '+(x.safe?t('Depois dele, o adversário não ganha nada importante.|Después de ella, el rival no gana nada importante.|After it, the opponent wins nothing important.|После него соперник не выигрывает ничего важного.'):cost+prPunish()+(x.mate?'':'. '+t('Perda em pontos de peça: |Pérdida en puntos de pieza: |Loss in piece points: |Потеря в очках фигур: ')+x.gain)+(x.why.length?'. '+x.why.map(prReason).join(', '):'')+'.'))
$('#begMsg').className=ok?'ok':'no'
html('#begActs','<button class="main" data-pr="mais">'+(p.at+1<SAFE.round?nextWord():t('Concluir|Terminar|Finish'))+'</button>'+(x.safe?'':'<button data-pr="ver">'+t('Ver de novo|Ver otra vez|Again|Ещё раз')+'</button>'+(x.top?'<button data-pr="sol">'+t('Ver solução|Ver solución|Show solution|Показать решение')+'</button>':'')));srDone('prevenir',ok,{fen:x.after,me:new Chess(x.fen).turn()},false);let go=$('#begActs .main');go.focus({preventScroll:true});go.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'});prPlay()}
// Mostra no tabuleiro o lance e a punição inteira.
async function prPlay(){
let p=pr,x=p.x,play=p.play=(p.play||0)+1,c=new Chess(x.fen),me=c.turn(),wait=()=>new Promise(r=>setTimeout(r,calm()?0:750))
for(let u of [x.u,...x.line]){c.move(uciMove(u));begDraw({fen:c.fen(),me,last:[u.slice(0,2),u.slice(2,4)]});await wait();if(pr!==p||p.x!==x||p.play!==play)return}
playOn(begCg,c.fen())}
// O que deveria ser jogado no lugar do lance perigoso, e por quê.
function prSolution(){
let p=pr,x=p.x,m=new Chess(x.fen).move(uciMove(x.top[0]));p.play=(p.play||0)+1
html('#begMsg','<b>'+t('Um lance seguro: |Una jugada segura: |A safe move: |Безопасный ход: ')+formatMove(m)+'.</b> '+capital(joined(purposes(m)))+'. '+t('Continuação: |Continuación: |Continuation: |Продолжение: ')+thLine(x.fen,x.top)+'. '+t('O lance mostrado perdia assim: |La jugada mostrada perdía así: |The move shown loses this way: |Показанный ход проигрывал так: ')+prPunish()+'.');$('#begMsg').className=''
begDraw({fen:x.fen,me:new Chess(x.fen).turn(),arrows:[x.top[0]]});playOn(begCg,x.fen)}
function prEnd(){
srClear('prevenir')
let {ok,log}=pr,n=log.length,miss=[...new Set(log.filter(x=>!x.ok&&x.theme).map(x=>x.theme))];prDrop()
sheet('prevenir',prTitle(),'<div class="drillEnd">'+(custom.pibble===false?'':dog(ok*2>=n?1:4,true))+'<p><b>'+ok+t(' de | de | of | из ')+n+'</b></p>'+(miss.length?'<p>'+t('Vale rever: |Conviene repasar: |Worth reviewing: |Стоит повторить: ')+miss.map(prReason).join(', ')+'</p><div class="pzThemes">'+miss.map(k=>'<button data-pztheme="'+(k==='mate'?'mate1':k)+'" data-prpz="1">'+prReason(k)+'</button>').join('')+'</div>':'')+'<button class="main" data-pr="ir">'+t('Outra rodada|Otra ronda|Another round|Ещё раунд')+'</button><button data-pr="casa">'+backWord()+'</button></div>')}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-pr],[data-prsafe],[data-prwhy]');if(!b)return
let d=b.dataset
if(d.pr==='casa')return openPrevent()
if(d.pr==='ir')return prStart()
if(!pr?.x)return
if(d.prsafe)return prAnswer(d.prsafe==='1')
if(d.prwhy&&pr.step==='why'){pr.whyRight=pr.x.why.includes(d.prwhy);return prReveal()}
if(d.pr==='ver'&&pr.step==='over')return prPlay()
if(d.pr==='sol'&&pr.step==='over')return prSolution()
if(d.pr==='mais'&&pr.step==='over'){pr.at++;if(pr.at<SAFE.round)return prNext();return prEnd()}})
// Fraquezas: acerto nos treinos dos últimos 30 dias, por tema.
async function tryRates(){
let since=dayKey(Date.now()-30*864e5),out={};let d=await db;if(!d)return out
let all=await new Promise(ok=>{let r=d.transaction('attempts').objectStore('attempts').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>ok([])})
for(let x of all){if(x.day<since)continue;let k=/^mate/.test(x.theme)?'mate':x.theme,r=out[k]??=[0,0];r[1]++;if(x.ok)r[0]++}
return out}
