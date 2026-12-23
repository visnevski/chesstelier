// ---------- Armadilhas de abertura: cada uma em par, aplicar e defender. Lances conferidos pelo Stockfish 19 em profundidade 18.
// err = lance que cai na armadilha; def = respostas até 6 pontos de chance abaixo da melhor. Textos próprios.
const TRAPS=/*TRAPS*/[]
const trapTitle=()=>t('Armadilhas de abertura|Trampas de apertura|Opening traps|Дебютные ловушки')
let tr=null,trRun=0
const trapDone=()=>{try{return JSON.parse(kept('paw.armadilhas')||'{}')}catch{return {}}}
const trapOpening=x=>{let seq='',name='';x.line.split(' ').forEach((m,i)=>{seq+=(i?' ':'')+m;if(eco[seq])name=eco[seq]});return translateOpening(name.replace(/^[A-E]\d\d\s*(·\s*)?/,'').split(/[:,]/)[0])}
const trapWords=()=>({a:t('Aplicar|Aplicar|Set it|Поставить'),d:t('Defender|Defender|Avoid it|Избежать')})
function trDrop(){trRun++;tr=null;begDrop()}
function openTraps(){
trDrop();let done=trapDone(),W=trapWords(),n=TRAPS.reduce((s,x)=>s+['a','d'].filter(k=>done[x.id+k]).length,0)
sheet('armadilhas',trapTitle(),'<p>'+t('Cada armadilha tem dois lados: aplicar e defender. Contra a melhor resposta, várias não dão vantagem: use para reconhecer o perigo.|Cada trampa tiene dos lados: aplicar y defender. Contra la mejor respuesta, varias no dan ventaja: úsalas para reconocer el peligro.|Every trap has two sides: setting it and avoiding it. Against the best reply, several give no advantage, so use them to spot the danger.|У каждой ловушки две стороны: поставить и избежать. При лучшем ответе многие не дают перевеса: учитесь видеть опасность.')+'</p><p class="mut">'+n+' / '+TRAPS.length*2+'</p><div class="trapL">'+TRAPS.map(x=>{let c=new Chess();for(let m of x.line.split(' ').slice(0,x.err+1))c.move(m);return '<article>'+miniBoard(c.fen().split(' ')[0],t(x.nome)).split('<small>')[0]+'<div><b>'+t(x.nome)+'</b><small>'+esc(trapOpening(x))+' · '+colorWord(x.side)+'</small><p>'+['a','d'].map(k=>'<button data-trap="'+k+x.id+'">'+(done[x.id+k]?'✓ ':'')+W[k]+'</button>').join('')+'</p></div></article>'}).join('')+'</div>')}
function trapStart(k,id){
let x=TRAPS.find(y=>y.id===id);if(!x)return;trDrop()
let S=x.line.split(' '),c=new Chess(),last=null;for(let m of S.slice(0,x.err))last=c.move(m)
tr={k,x,S,c,at:x.err,me:k==='a'?x.side:x.side==='w'?'b':'w',miss:0,over:false,busy:false,run:trRun,since:window.performance.now(),last:[last.from,last.to]}
begBoard(t(x.nome),'casa','armadilhas','tr');begText('#begCount',trapWords()[k])
html('#begActs','<button data-tr="mostra">'+t('Mostrar o lance|Mostrar la jugada|Show the move|Показать ход')+'</button>')
if(k==='d'){begText('#begSay',colorWord(tr.me)+t(' jogam. Há uma armadilha por perto: escolha um lance seguro.| juegan. Hay una trampa cerca: elige una jugada segura.| to move. There is a trap nearby: pick a safe move.|: ход. Рядом ловушка: выберите надёжный ход.'));return trDraw()}
begText('#begSay',t('O adversário acabou de errar. Aproveite.|El rival acaba de equivocarse. Aprovecha.|Your opponent just slipped. Take advantage.|Соперник только что ошибся. Воспользуйтесь этим.'));trReply()}
function trDraw(o={}){let p=tr;begDraw({c:p.c,me:p.me,free:!p.over&&!p.busy&&p.c.turn()===p.me,play:trPlay,last:p.last,...o})}
// O adversário segue a linha da armadilha.
function trReply(){let p=tr;p.busy=true;trDraw();setTimeout(()=>{if(tr!==p||away('armadilhas'))return;let m=p.c.move(p.S[p.at++]);p.last=[m.from,m.to];p.busy=false;trDraw();if(p.at>=p.S.length)trEnd()},calm()?0:420)}
function trPlay(a,b){
let p=tr,fen=p.c.fen(),promo=p.c.get(a)?.type==='p'&&/[18]$/.test(b)
if(p.k==='d'){let u=queenIt(p.c,a,b),m=p.c.move(uciMove(u)),fell=m.san===p.S[p.at];p.last=[a,b]
if(p.x.def.includes(u))return trEnd(formatMove(m)+'. ')
p.miss++;p.c=new Chess(fen);p.last=null;trDraw()
return begTell(formatMove(m)+': '+(fell?t('é exatamente o que a armadilha espera. |es justo lo que la trampa espera. |that is exactly what the trap wants. |именно этого ждёт ловушка. '):t('evita a linha, mas deixa a posição pior. |evita la línea, pero empeora la posición. |avoids the line but worsens the position. |избегает варианта, но ухудшает позицию. '))+t('Tente outro.|Prueba otra.|Try another.|Попробуйте другой.'),'no')}
// Na promoção da armadilha de Lasker a peça certa faz parte da lição: a casa certa basta, e o texto explica o cavalo.
let want=new Chess(fen).move(p.S[p.at]),ok=want.from===a&&want.to===b,m=null;if(!ok&&!promo){let c=new Chess(fen);m=c.move(uciMove(a+b));ok=c.isCheckmate()&&(p.at=p.S.length-1)>0}
if(!ok){p.miss++;trDraw();return begTell(t('Não é esse. Procure xeques, capturas e ameaças.|No es esa. Busca jaques, capturas y amenazas.|Not that one. Look for checks, captures and threats.|Не этот ход. Ищите шахи, взятия и угрозы.'),'no')}
m=p.c.move(m?m.san:p.S[p.at]);p.at++;p.last=[m.from,m.to];begTell('✓ '+formatMove(m),'ok')
if(p.at>=p.S.length)return trEnd()
trReply()}
const begTell=(s,k)=>{html('#begMsg',s);$('#begMsg').className=k}
function trShow(){let p=tr;if(!p||p.over||p.busy)return;p.miss++;let u=p.k==='d'?p.x.def[0]:(m=>m.from+m.to)(new Chess(p.c.fen()).move(p.S[p.at]));trDraw({arrows:[u]})}
function trEnd(head=''){
let p=tr,clean=!p.miss,all=trapDone();p.over=true;trDraw();all[p.x.id+p.k]=1;keep('paw.armadilhas',JSON.stringify(all));logTry('armadilhas',p.k+p.x.id,clean,window.performance.now()-p.since,'outro')
let c=new Chess();for(let m of p.S.slice(0,p.x.err))c.move(m);let fen=c.fen(),bad=formatMove(c.move(p.S[p.x.err])),good=formatMove(new Chess(fen).move(uciMove(p.x.def[0])))
begTell('<b>✓ '+head+'</b>'+t(p.x.txt)+' '+t('O erro foi |El error fue |The mistake was |Ошибка: ')+bad+t('; o melhor era |; lo mejor era |; best was |; лучше было ')+good+'.','ok')
let other=p.k==='a'?'d':'a',next=TRAPS[TRAPS.indexOf(p.x)+1]
html('#begActs','<button class="main" data-trap="'+other+p.x.id+'">'+(other==='d'?t('Agora defender|Ahora defender|Now avoid it|Теперь избежать'):t('Agora aplicar|Ahora aplicar|Now set it|Теперь поставить'))+'</button>'+(next?'<button data-trap="a'+next.id+'">'+nextWord()+'</button>':''));$('#begActs .main').focus({preventScroll:true})}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-trap],[data-tr]');if(!b)return
if(b.dataset.trap)return trapStart(b.dataset.trap[0],b.dataset.trap.slice(1))
if(b.dataset.tr==='casa')return openTraps()
if(b.dataset.tr==='mostra')return trShow()})
