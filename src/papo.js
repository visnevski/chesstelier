// ---------- Conversa geral com o treinador e dica do dia no Início.
// A IA recebe só um resumo curto e sem nomes, montado aqui. A dica comum é do próprio site; a da IA só sai ao tocar, uma vez por dia.
const TIP={erros:5}
const talkTitle=()=>t('Conversar com o treinador|Conversar con el entrenador|Chat with the coach|Поговорить с тренером')
const talkTips=()=>[t('O que devo treinar esta semana?|¿Qué debo entrenar esta semana?|What should I practice this week?|Что мне тренировать на этой неделе?'),t('Qual é o meu erro mais comum e como evito?|¿Cuál es mi error más común y cómo lo evito?|What is my most common mistake and how do I avoid it?|Какая моя самая частая ошибка и как её избежать?'),t('Como penso antes de cada lance?|¿Cómo pienso antes de cada jugada?|How should I think before each move?|Как думать перед каждым ходом?')]
async function tipGames(){
if(!historyRows.length)await historyList()
let games=myGames().slice(-WEAK.games),at=Date.now()
for(let g of games){cardsOf(g);for(let c of g.cards)if(c.k>=7)weakOf(c);if(Date.now()-at>25){await new Promise(r=>setTimeout(r));at=Date.now()}}
return games}
// Fatos em inglês, como nas outras tarefas da IA. Nada de nome, data ou endereço de partida.
async function talkFacts(){
let games=await tipGames(),out=[];if(!games.length)return ['The user has no analyzed games in the app yet']
let {all,list}=weakRows(games),rates=await tryRates().catch(()=>({})),names={pendurada:'hanging piece',garfo:'fork or double attack',cravada:'pin',espeto:'skewer',descoberto:'discovered attack',mate:'checkmate'},acc=games.reduce((s,g)=>s+g.acc,0)/games.length
out.push('Analyzed games of the user: '+games.length+', estimated accuracy '+Math.round(acc)+'%, serious mistakes '+all)
for(let r of list)out.push('Theme "'+names[r.k]+'" in serious mistakes: '+r.list.length+' (allowed '+r.fell+', missed '+r.missed+')'+(r.trend==null?'':r.trend<0?', going down':r.trend>0?', going up':', steady'))
for(let k in rates)if(names[k])out.push('Puzzles on '+names[k]+' in 30 days: '+rates[k][0]+' solved of '+rates[k][1])
let bad=games.flatMap(g=>g.cards.filter(c=>c.k>=7)).slice(-TIP.erros)
for(let c of bad){let best=c.lines?.[0]?.seq?.[0],to='';try{to=best?new Chess(c.fen).move(uciMove(best)).san:''}catch{}out.push('Recent mistake: move '+c.fen.split(' ')[5]+', played '+c.san+(to?', engine preferred '+to:''))}
return out.map(x=>x.slice(0,160)).slice(0,IA_LIMITES.fatos)}
async function openTalk(){
let cfg=await aiSettings();if(cfg.modo!=='minha')return openAI()
let facts=await talkFacts();await openChat({k:'geral',geral:true,rotulo:'',f:{linhas:[],fatos:facts}})}
// Dica pronta do site: muda por dia entre os temas que mais aparecem nos erros.
const tipAdvice=k=>({
pendurada:t('Antes de soltar a peça, veja se tudo o que é seu está defendido, inclusive o que ela defendia.|Antes de soltar la pieza, mira si todo lo tuyo está defendido, incluso lo que ella defendía.|Before you let go of a piece, check that everything of yours is defended, including what it was guarding.|Прежде чем отпустить фигуру, проверьте, всё ли ваше защищено, в том числе то, что защищала она.'),
garfo:t('Procure casas de onde uma peça só ataca duas. Olhe primeiro os saltos do cavalo.|Busca casillas desde donde una sola pieza ataca dos. Mira primero los saltos del caballo.|Look for squares where one piece hits two. Check knight jumps first.|Ищите поля, откуда одна фигура бьёт две. Сначала смотрите прыжки коня.'),
cravada:t('Veja o que está na mesma linha do seu rei e da sua dama antes de mover.|Mira qué está en la misma línea que tu rey y tu dama antes de mover.|Before moving, look at what stands on the same line as your king and queen.|Перед ходом посмотрите, что стоит на одной линии с вашим королём и ферзём.'),
espeto:t('Quando seu rei ou sua dama for atacado, veja o que fica atrás na mesma linha.|Cuando ataquen a tu rey o a tu dama, mira qué queda detrás en la misma línea.|When your king or queen is attacked, look at what stands behind it on the same line.|Когда атакуют короля или ферзя, посмотрите, что стоит за ним на той же линии.'),
descoberto:t('Quando uma peça sai, veja qual linha ela abriu para a que estava atrás.|Cuando una pieza se aparta, mira qué línea abrió para la que estaba detrás.|When a piece moves, check which line it opened for the one behind it.|Когда фигура уходит, посмотрите, какую линию она открыла для стоящей сзади.'),
mate:t('Em todo lance, olhe os xeques possíveis dos dois lados antes de escolher.|En cada jugada, mira los jaques posibles de ambos lados antes de elegir.|On every move, look at the checks available to both sides before you choose.|На каждом ходу просматривайте шахи обеих сторон, прежде чем выбрать.')})[k]
function tipOf(games){
let {games:n,list}=weakRows(games),top=list.filter(r=>r.list.length>=Math.max(1,list[0].list.length/2)).slice(0,3);if(!top.length)return null
let r=top[Math.floor(Date.parse(dayKey())/864e5)%top.length],c=r.list.length
return {k:r.k,text:'<b>'+weakName(r.k)+'</b>: '+c+' '+(c===1?t('erro grave|error grave|serious mistake|серьёзная ошибка'):t('erros graves|errores graves|serious mistakes|серьёзных ошибок'))+t(' nas suas últimas | en tus últimas | in your last | за последние партии: ')+n+(lang===3?'':n===1?t(' partida| partida| game'):t(' partidas| partidas| games'))+'. '+tipAdvice(r.k)}}
let tipRun=0
async function drawTip(){
let run=++tipRun;if(!$('#dica'))return
let games=await tipGames();if(run!==tipRun||!$('#dica'))return
let tip=games.length?tipOf(games):null,cfg=await aiSettings(),own=cfg.modo==='minha'&&!!cfg.chave,saved=own?await aiStore('respostas','dica').catch(()=>null):null,today=saved?.dia===dayKey()&&saved.idioma===lang?saved:null
if(run!==tipRun||!$('#dica'))return
let p=$('#dica .margem p');if(!p)return
if(tip)p.innerHTML='<small class="tipTag">'+t('Dica do dia|Consejo del día|Tip of the day|Совет дня')+'</small>'+(today?.texto?aiMoves(today.texto)+aiLabel():tip.text)
$('#dicaActs').innerHTML=(tip?'<button class="main" data-tip="'+tip.k+'">'+t('Treinar isto|Entrenar esto|Practice this|Тренировать')+'</button>':'')+'<button data-talk>'+talkTitle()+'</button>'+(tip&&own&&saved?.dia!==dayKey()?'<button class="sublinha" id="tipAi">'+t('Dica de hoje com IA|Consejo de hoy con IA|Today’s tip with AI|Совет дня с ИИ')+'</button>':'')}
async function tipByAI(b){
b.disabled=true;let save=x=>aiStore('respostas','dica',{dia:dayKey(),idioma:lang,...x})
aiCut=false;b.insertAdjacentHTML('afterend',aiWait())
try{let facts=await talkFacts();let r=await askAI('geral',{fatos:facts,pergunta:t('Dê uma dica curta de hoje, em até 3 frases, a partir dos meus erros.|Dame un consejo corto para hoy, en hasta 3 frases, a partir de mis errores.|Give me one short tip for today, in up to 3 sentences, based on my mistakes.|Дай короткий совет на сегодня, до 3 предложений, по моим ошибкам.')});await save({texto:r.texto});drawTip()}
catch(e){$('#dicaActs .aiWait')?.remove();b.disabled=false;$('#dicaActs .bkAlert')?.remove();$('#dicaActs')?.insertAdjacentHTML('beforeend','<p class="bkAlert" role="alert">'+aiTrouble(e)+'</p>')}}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return
if('talk' in b.dataset)openTalk()
if(b.id==='tipAi')tipByAI(b)
if(b.dataset.tip){let q={mate:'mate2'}[b.dataset.tip]||b.dataset.tip;goRun++;goAfter=['problemas','[data-pztheme='+q+']'];visit('problemas')}})
