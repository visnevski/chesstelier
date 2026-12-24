// ---------- Pibble treinador: explica o lance com regras simples sobre a linha que o motor já calculou.
// Não altera nota nenhuma: só lê o resultado e escreve o texto.
const other=c=>c==='w'?'b':'w',worth=p=>C.material[p]||0
const turned=(fen,color)=>{let f=fen.split(' ');if(f[1]!==color){f[1]=color;f[3]='-'}return f.join(' ')}
const female=p=>p==='q'||p==='r'
// artigo + peça: '' sujeito, 'de' posse, 'por' troca
function noun(p,mode=''){if(lang===3)return (mode==='por'?'на ':'')+RU_PIECES[p][mode==='de'?1:mode==='com'?2:0]
let i=female(p)?1:0,word=lang===2&&p==='k'?'king':pieceWord(p)
if(lang===2)return (mode==='de'?'of the ':mode==='por'?'for the ':'the ')+word
if(lang===1)return (mode==='de'?['del ','de la ']:mode==='por'?['por el ','por la ']:['el ','la '])[i]+word
return (mode==='de'?['do ','da ']:mode==='por'?['pelo ','pela ']:['o ','a '])[i]+word}
const onSq=sq=>t(' em | en | on ')+sq
const sideOf=(c,mode='')=>{let w=c==='w';if(lang===3)return mode==='de'?w?'белых':'чёрных':mode==='cap'?w?'Белые':'Чёрные':w?'белые':'чёрные';return lang===2?(mode==='cap'?'':'')+(w?'White':'Black'):(mode==='de'?lang?'de las ':'das ':mode==='cap'?lang?'Las ':'As ':lang?'las ':'as ')+(lang?w?'blancas':'negras':w?'brancas':'pretas')}
const many=p=>t('peões,cavalos,bispos,torres,damas|peones,caballos,alfiles,torres,damas|pawns,knights,bishops,rooks,queens').split(',')['pnbrq'.indexOf(p)]
const capital=s=>s[0].toUpperCase()+s.slice(1)
function pick(list,seed){let n=0;for(let x of seed)n=(n*31+x.charCodeAt(0))>>>0;return t(list[n%list.length])}
// saldo de uma série de capturas na mesma casa, sempre com a peça de menor valor
function taking(fen,square,by,depth=0){
let c;try{c=new Chess(turned(fen,by))}catch{return null}
let target=c.get(square);if(!target||target.color===by||target.type==='k')return null
for(let from of c.attackers(square,by).sort((x,y)=>(worth(c.get(x).type)||99)-(worth(c.get(y).type)||99))){
let m;try{m=c.move({from,to:square,promotion:'q'})}catch{continue}
let back=depth<5?taking(m.after,square,other(by),depth+1):null
return {gain:worth(target.type)-Math.max(0,back?.gain||0),m,square,type:target.type}}
return null}
function loose(fen,color){
let c;try{c=new Chess(turned(fen,other(color)))}catch{return []}
let king=c.findPiece({type:'k',color:other(color)})[0];if(king&&c.isAttacked(king,color)&&fen.split(' ')[1]===color)return []
return c.board().flat().filter(p=>p&&p.color===color&&p.type!=='k'&&c.isAttacked(p.square,other(color))).map(p=>taking(fen,p.square,other(color))).filter(x=>x?.gain>0).sort((a,b)=>b.gain-a.gain)}
// alvos que a peça recém-movida ataca com proveito
function forkTargets(m){
let c=new Chess(m.after),mine=m.color
if(taking(m.after,m.to,other(mine))?.gain>0)return []
return c.board().flat().filter(p=>p&&p.color!==mine&&c.attackers(p.square,mine).includes(m.to)&&(p.type==='k'||worth(p.type)>worth(m.promotion||m.piece)||worth(p.type)>1&&!c.isAttacked(p.square,other(mine))))}
function pinned(m){
if(!'brq'.includes(m.piece))return null
let c=new Chess(m.after),x=m.to.charCodeAt(0),y=+m.to[1],enemy=other(m.color)
for(let dx of [-1,0,1])for(let dy of [-1,0,1]){
if(!dx&&!dy||m.piece==='b'&&(!dx||!dy)||m.piece==='r'&&dx&&dy)continue
let first=null
for(let i=1;i<8;i++){let f=x+dx*i,r=y+dy*i;if(f<97||f>104||r<1||r>8)break
let p=c.get(String.fromCharCode(f)+r);if(!p)continue
if(p.color!==enemy)break
if(first){if(p.type==='k')return first;break}
if(p.type==='k'||p.type==='p')break
first={...p,square:String.fromCharCode(f)+r}}}
return null}
function follow(fen,seq,n=8){let c=new Chess(fen),out=[];for(let u of seq.slice(0,n)){try{out.push(c.move(u))}catch{break}}return out}
// material ganho por quem moveu ao longo da linha, sem parar no meio de uma troca
function balance(list,color){let net=0,settled=0;for(let m of list){net+=(m.color===color?1:-1)*(worth(m.captured)+(m.promotion?worth(m.promotion)-1:0));if(!m.captured)settled=net}return list.length<8?net:settled}
// A captura do rival a partir da qual a conta não volta mais ao zero; trocas que se pagam ficam de fora.
function losingTake(list,color){if(list.length>8)while(list.at(-1)?.captured)list=list.slice(0,-1);let net=0,hit=null;for(let [i,m] of list.entries()){let was=net;net+=(m.color===color?1:-1)*(worth(m.captured)+(m.promotion?worth(m.promotion)-1:0));if(m.color!==color&&m.captured&&was>=0&&net<0)hit={m,i};else if(net>=0)hit=null}return hit}
// Lances com número: 10.h3 Ch6 11.Dxh5; quando começa nas pretas, 9…Cg4.
const numbered=list=>list.map((m,i)=>{let n=m.before.split(' ')[5];return (m.color==='w'?n+'.':i?'':n+'…')+formatMove(m)}).join(' ')
const homeSq={n:{w:['b1','g1'],b:['b8','g8']},b:{w:['c1','f1'],b:['c8','f8']}}
const undeveloped=(c,color)=>['n','b'].flatMap(x=>homeSq[x][color].filter(s=>{let p=c.get(s);return p&&p.type===x&&p.color===color}).map(square=>({type:x,square})))
const castled=(m)=>m.isKingsideCastle()||m.isQueensideCastle()
function passed(c,m){let f=m.to.charCodeAt(0),r=+m.to[1],dir=m.color==='w'?1:-1;for(let x of [f-1,f,f+1])for(let y=r+dir;y>0&&y<9;y+=dir){let p=x>96&&x<105&&c.get(String.fromCharCode(x)+y);if(p&&p.type==='p'&&p.color!==m.color)return false}return true}
// o que o lance faz, em ordem de importância, como frases com verbo
function purposes(m,line=[],previous=null){
let out=[],add=(k,s)=>out.push({k,s}),enemy=other(m.color),c=new Chess(m.after),next=follow(m.after,line,7)
if(m.san.includes('#')){add('mate',t('dá xeque-mate|da jaque mate|delivers checkmate'));return out}
let mateAt=next.findIndex(x=>x.san.includes('#'));if(mateAt>=0&&next[mateAt].color===m.color)add('mate',t('leva ao xeque-mate em |lleva al jaque mate en |leads to checkmate in ')+(mateAt+3>>1)+t(' lances| jugadas| moves|'))
let fork=forkTargets(m)
if(m.captured){let back=taking(m.after,m.to,enemy),net=worth(m.captured)-Math.max(0,back?.gain||0),again=previous?.captured&&previous.to===m.to
add(!again&&net>0?'capture':'exchange',again?t('recaptura |recaptura |recaptures ')+noun(m.captured)+onSq(m.to):net>0?t('ganha |gana |wins ')+noun(m.captured)+onSq(m.to):net===0&&back?m.piece===m.captured?t('troca |cambia |trades |идёт на размен ')+many(m.piece)+onSq(m.to):t('troca |cambia |trades ')+noun(m.piece)+' '+noun(m.captured,'por')+onSq(m.to):t('captura |captura |captures ')+noun(m.captured)+onSq(m.to))}
if(m.promotion)add('promotion',t('promove o peão|corona el peón|promotes the pawn'))
if(fork.length>1)add('fork',t('ataca |ataca |attacks ')+fork.slice(0,2).map(p=>noun(p.type)).join(t(' e | y | and '))+t(' ao mesmo tempo| a la vez| at the same time'))
if(castled(m))add('castle',t('protege o rei com o roque e ativa a torre|protege al rey con el enroque y activa la torre|tucks the king away by castling and activates the rook'))
let was=loose(m.before,m.color),now=loose(m.after,m.color)
let saved=was.find(x=>x.square===m.from&&worth(x.type)>1)
if(saved&&!now.some(x=>x.square===m.to)&&!m.captured)add('save',t('tira |saca |moves ')+noun(m.piece)+t(' do ataque| del ataque| out of danger'))
let guard=was.find(x=>x.square!==m.from&&!now.some(y=>y.square===x.square)&&c.get(x.square)?.color===m.color)
if(guard)add('guard',t('defende |defiende |defends ')+noun(guard.type)+onSq(guard.square))
if(!c.inCheck()){let before=loose(m.before,enemy),threat=loose(m.after,enemy).find(x=>!before.some(y=>y.square===x.square&&y.gain>=x.gain))
if(threat&&!fork.some(p=>p.square===threat.square&&fork.length>1))add('threat',t('ameaça |amenaza |threatens ')+noun(threat.type)+onSq(threat.square))}
else if(fork.length<2)add('check',t('dá xeque|da jaque|gives check'))
let pin=pinned(m);if(pin)add('pin',t('crava |clava |pins ')+noun(pin.type)+onSq(pin.square)+t(' contra o rei| contra el rey| to the king'))
if(homeSq[m.piece]?.[m.color].includes(m.from))add('develop',t('desenvolve |desarrolla |develops ')+noun(m.piece))
if(m.piece==='p'&&/^[de][45]$/.test(m.to)&&!endgame(m.before))add('center',t('ocupa o centro|ocupa el centro|takes space in the center'))
if(m.piece==='r'&&!castled(m)&&![1,2,3,4,5,6,7,8].some(r=>{let p=c.get(m.to[0]+r);return p?.type==='p'&&p.color===m.color})&&m.from[0]!==m.to[0])add('file',t('leva a torre para uma coluna aberta|lleva la torre a una columna abierta|puts the rook on an open file'))
if(m.piece==='p'&&!m.promotion&&endgame(m.before)&&passed(c,m))add('passed',t('avança o peão passado|avanza el peón pasado|pushes the passed pawn'))
if(m.piece==='k'&&!castled(m)&&endgame(m.before)&&!new Chess(m.before).inCheck()&&Math.abs(+m.to[1]-4.5)<Math.abs(+m.from[1]-4.5))add('king',t('aproxima o rei do jogo|acerca el rey al juego|brings the king into play'))
if(new Chess(m.before).inCheck()&&!m.captured)add('escape',t('sai do xeque|sale del jaque|gets out of check'))
// Procure uma consequência além do nome da troca ou da casa de destino.
if(out.length<2){
let before=new Chess(m.before),controls=sq=>c.attackers(sq,m.color).includes(m.to)&&!before.attackers(sq,m.color).includes(m.from)
let protects=c.board().flat().find(p=>p&&p.color===m.color&&p.type!=='k'&&controls(p.square)&&c.isAttacked(p.square,enemy))
let center=['d4','e4','d5','e5'].filter(controls),eye=c.board().flat().filter(p=>p&&p.color===enemy&&p.type!=='k'&&controls(p.square)).sort((a,b)=>worth(b.type)-worth(a.type)||!!c.attackers(a.square,enemy).length-!!c.attackers(b.square,enemy).length)[0]
if(protects&&!guard)add('support',t('reforça a defesa |refuerza la defensa |adds protection to ')+noun(protects.type,lang===2?'':'de')+onSq(protects.square))
else if(eye&&!out.some(x=>x.s.includes(onSq(eye.square))))add('eye',t('pressiona |presiona |puts pressure on |давит на ')+noun(eye.type)+onSq(eye.square))
else if(center.length)add('control',t('controla o centro em |controla el centro en |controls the center on ')+center.join(', ').replace(/, (?=[^,]*$)/,t(' e | y | and ')))
else if(m.captured&&next[0]?.captured&&next[0].to===m.to)add('simplify',t('simplifica a posição após |simplifica la posición tras |simplifies the position after ')+formatMove(next[0]))
else if(m.captured&&m.piece==='p'&&m.from[0]!==m.to[0]&&![1,2,3,4,5,6,7,8].some(r=>{let p=c.get(m.from[0]+r);return p?.color===m.color&&p.type==='p'}))add('file',t('libera a coluna |despeja la columna |clears the file ')+m.from[0]+t(' para as torres| para las torres| for the rooks'))
else if((!out.length||out[0].k==='exchange')&&next[1])add('plan',t('permite responder a |permite responder a |allows a reply to ')+formatMove(next[0])+t(' com | con | with ')+formatMove(next[1]))
}
if(out.length)return out
let swap=next.slice(0,3).findIndex((x,i)=>x.captured&&next[i+1]?.captured&&next[i+1].to===x.to&&worth(x.captured)===worth(next[i+1].captured))
if(swap>=0)add('swap',t('prepara a troca de |prepara el cambio de |prepares a trade of ')+many(next[swap].captured)+onSq(next[swap].to))
else if(next[1]?.color===m.color)add('plan',t('prepara |prepara |prepares ')+formatMove(next[1]))
else{let sq=c.board().flatMap((row,i)=>row.map((_,j)=>String.fromCharCode(97+j)+(8-i))).find(s=>c.attackers(s,m.color).includes(m.to))
add('active',sq?t('controla |controla |controls ')+sq+t(' a partir de | desde | from ')+m.to:t('leva |lleva |moves |переводит ')+noun(m.piece)+t(' para | a | to ')+m.to)}
return out}
const joined=list=>list.slice(0,2).map(x=>x.s).join(t(' e | y | and '))
function trainingPurpose(m,line){
let list=purposes(m,line,game[idx]?.m)
return capital(joined(list))+'.'+explained(list.slice(0,2).find(x=>glossary[x.k])?.k,(rating(m.color)||C.ratingBase)<C.beginner)}
const glossary={simplify:'Simplificar é deixar menos peças no tabuleiro.|Simplificar es dejar menos piezas en el tablero.|Simplifying leaves fewer pieces on the board.',control:'Controlar uma casa dificulta a entrada do adversário.|Controlar una casilla dificulta la entrada del rival.|Controlling a square makes it harder for the opponent to enter.',fork:'Garfo é um lance que ataca duas peças ao mesmo tempo.|Un doble ataque es una jugada que ataca dos piezas a la vez.|A fork is one move that attacks two pieces at once.',pin:'Cravada é quando a peça não pode sair porque o rei ficaria em xeque.|Una clavada es cuando la pieza no puede moverse porque el rey quedaría en jaque.|A pin means the piece cannot move because its king would be in check.',passed:'Peão passado é o que não tem peão inimigo pela frente nem nas colunas vizinhas.|Un peón pasado no tiene peones rivales delante ni en las columnas vecinas.|A passed pawn has no enemy pawns ahead of it or on the files beside it.',develop:'Desenvolver é tirar a peça da casa inicial para ela entrar no jogo.|Desarrollar es sacar la pieza de su casilla inicial para que entre en juego.|Developing means moving a piece off its starting square so it joins the game.'}
const explained=()=>'',glossed=(k,simple)=>simple&&glossary[k]?' '+t(glossary[k]):''
const shield=m=>m.piece==='p'&&'fgh'.includes(m.from[0])&&['g','h'].includes(new Chess(m.before).findPiece({type:'k',color:m.color})[0]?.[0])&&(new Chess(m.before).findPiece({type:'k',color:m.color})[0][1]===(m.color==='w'?'1':'8'))
// a causa principal de um lance ruim
function cause(g,m,a,b,secret){
let line=b.lines[0]?.seq||[],replies=follow(m.after,line),r=replies[0],best=follow(m.before,a.lines[0]?.seq||[]),top=best[0],enemy=other(m.color),c0=new Chess(m.before)
if(b.end&&!line.length&&!m.san.includes('#'))return {k:'draw',s:t('termina a partida em empate|termina la partida en tablas|ends the game in a draw')}
if(g.mate){let n=C.mateBase+g.y;return {k:'mate',s:t('permite xeque-mate em |permite jaque mate en |allows checkmate in ')+n+(r?t(', começando com |, empezando con |, starting with ')+formatMove(r):'')}}
if(g.x>=C.mateThreshold&&g.y<C.mateThreshold){let n=C.mateBase-g.x;return {k:'missedMate',s:t('deixa passar um xeque-mate em |deja pasar un jaque mate en |misses checkmate in ')+n+(top&&!secret?t(', que começava com |, que empezaba con |, which started with ')+formatMove(top):'')}}
let hit=g.trade.hit
if(hit&&g.trade.net<0&&worth(hit.captured)>0){
let sq=hit.to,fall=noun(hit.captured)+onSq(sq),by=': '+formatMove(hit)+t(' captura com | captura con | captures with ')+noun(hit.piece,'com')
let already=loose(m.before,m.color).some(x=>x.square===sq),left=new Chess(m.before).attackers(sq,m.color).includes(m.from)
if(m.to===sq&&m.captured)return {k:'trade',s:t('faz uma troca ruim: entrega |hace un mal cambio: entrega |makes a bad trade: it gives up ')+noun(m.piece)+' '+noun(m.captured,'por')+onSq(sq)}
if(m.to===sq)return {k:'hang',s:t('põe |pone |puts ')+noun(m.piece)+t(' em uma casa sem segurança| en una casilla insegura| on an unsafe square')+by}
if(already)return {k:'ignored',s:t('não resolve a ameaça contra |no resuelve la amenaza contra |does not deal with the threat to ')+fall+by}
if(left)return {k:'guardGone',s:t('tira |quita |takes ')+noun(m.piece)+t(' da defesa e deixa sem proteção | de la defensa y deja sin protección | away from defending ')+fall+by}
return {k:'hang',s:t('deixa em risco |deja en peligro |leaves ')+fall+t('|| at risk')+by}}
let forks=r?forkTargets(r):[]
let played=balance([m,...replies],m.color),could=balance(best,m.color)
if(r&&forks.length>1&&(could-played>=1||forks.some(p=>p.type==='k')))return {k:'fork',s:t('permite |permite |allows ')+formatMove(r)+t(', que ataca |, que ataca |, which attacks ')+forks.slice(0,2).map(p=>noun(p.type)).join(t(' e | y | and '))+t(' ao mesmo tempo| a la vez| at the same time')}
if(top&&could-played>=1){
if(top.captured&&!(m.captured&&m.to===top.to)&&balance(best,m.color)>0)return {k:'missed',s:secret?t('deixa passar uma captura com vantagem|deja pasar una captura con ventaja|misses a winning capture'):t('deixa de capturar |deja de capturar |misses the capture of ')+noun(top.captured)+onSq(top.to)}
if(forkTargets(top).length>1)return {k:'fork',s:t('deixa passar um ataque duplo|deja pasar un ataque doble|misses a double attack')}
let lost=played<0?losingTake([m,...replies],m.color):null
if(lost)return {k:'loses',s:lost.i===1?t('perde material: |pierde material: |loses material: |теряет материал: ')+formatMove(lost.m)+t(' captura | captura | takes | берёт: ')+noun(lost.m.captured):t('perde material nesta sequência: |pierde material en esta secuencia: |loses material in this line: |теряет материал в этом варианте: ')+numbered([m,...replies].slice(1,lost.i+1))+t(', que captura |, que captura |, which takes |, взятие: ')+noun(lost.m.captured)}
if(could>0)return {k:'missed',s:t('deixa passar uma sequência que ganhava material|deja pasar una secuencia que ganaba material|misses a sequence that won material')}}
let opening=!endgame(m.before)&&+m.before.split(' ')[5]<=12,rights=f=>f.split(' ')[2].replace(m.color==='w'?/[kq]/g:/[KQ]/g,'')
if('kr'.includes(m.piece)&&!castled(m)&&!endgame(m.before)&&/[kq]/i.test(rights(m.before))&&!/[kq]/i.test(rights(m.after)))return {k:'castle',s:t('perde o direito ao roque e deixa o rei no centro|pierde el derecho al enroque y deja el rey en el centro|gives up castling and leaves the king in the center')}
if(shield(m)&&!endgame(m.before)&&(r?.san.includes('+')||replies.some(x=>x.color===enemy&&/[fgh]/.test(x.to[0]))))return {k:'shield',s:t('avança um peão que protegia o rei|avanza un peón que protegía al rey|pushes a pawn that was shielding the king')}
if(opening){
let loud=purposes(m,line).some(x=>['threat','fork','pin','capture','save'].includes(x.k)),idle=undeveloped(c0,m.color),from=m.from,start=homeSq[m.piece]?.[m.color]
if(m.piece==='q'&&!m.captured&&+m.before.split(' ')[5]<=8&&idle.length>=2)return {k:'queen',s:t('sai com a dama cedo demais, e ela pode ser atacada enquanto as outras peças esperam|saca la dama demasiado pronto, y puede ser atacada mientras las otras piezas esperan|brings the queen out too early, where it can be chased while other pieces wait')}
if(start&&!start.includes(from)&&!loud&&idle.length>=2&&!m.captured&&!loose(m.before,m.color).some(x=>x.square===from))return {k:'twice',s:t('move a mesma peça de novo, com |mueve otra vez la misma pieza, con |moves the same piece again, with ')+idle.length+t(' peças ainda sem desenvolver| piezas aún sin desarrollar| pieces still undeveloped')}
if(m.piece==='p'&&/[abgh]/.test(from[0])&&!loud&&idle.length>=2&&!m.captured)return {k:'edge',s:t('gasta um lance na lateral, sem disputar o centro nem desenvolver peças|gasta una jugada en el flanco, sin disputar el centro ni desarrollar piezas|spends a move on the wing without fighting for the center or developing')}
if(top&&castled(top))return {k:'castle',s:t('atrasa o roque, e o rei continua no centro|retrasa el enroque, y el rey sigue en el centro|delays castling, so the king stays in the center')}}
let effect=r?purposes(r,line.slice(1),m).find(x=>['mate','capture','promotion','fork','threat','pin','check'].includes(x.k)):null
if(effect)return {k:effect.k,s:t('permite |permite |allows ')+formatMove(r)+t(', que |, que |, which ')+effect.s}
return null}
function shiftText(g,m){
let c=m.color,o=other(c),x=g.before,y=g.after,zone=v=>v>=.75?2:v>=.58?1:v>.42?0:v>.25?-1:-2,p=zone(x),q=zone(y),me1=sideOf(c,'de'),cap1=sideOf(c,'cap'),capO=sideOf(o,'cap')
if(lang===2){let poss=sideOf(c)+'’s'
return p===q?p>0?poss+' advantage shrank.':p===0?'The balance tilted a little toward '+sideOf(o)+'.':'A hard position for '+sideOf(c)+' got harder.':q>0?poss+' advantage shrank.':q===0?sideOf(c)+' lost the advantage.':q===-1?capO+' is now better.':capO+' is now winning.'}
if(lang===3){let mine=sideOf(c,'de'),his=sideOf(o,'de')
return p===q?p>0?'Преимущество '+mine+' уменьшилось.':p===0?'Равновесие немного сместилось в пользу '+his+'.':'Трудная позиция '+mine+' стала ещё хуже.':q>0?'Преимущество '+mine+' уменьшилось.':q===0?cap1+' упустили преимущество.':q===-1?'Теперь у '+his+' лучше.':'Теперь у '+his+' выиграно.'}
let pt=!lang
return p===q?p>0?(pt?'A vantagem ':'La ventaja ')+me1+(pt?' diminuiu.':' se redujo.'):p===0?(pt?'O equilíbrio pendeu um pouco para ':'El equilibrio se inclinó un poco hacia ')+sideOf(o)+'.':(pt?'A posição já difícil ':'La posición ya difícil ')+me1+(pt?' piorou.':' empeoró.'):q>0?(pt?'A vantagem ':'La ventaja ')+me1+(pt?' diminuiu.':' se redujo.'):q===0?cap1+(pt?' perderam a vantagem.':' perdieron la ventaja.'):q===-1?capO+(pt?' ficaram melhor.':' quedaron mejor.'):capO+(pt?' passaram a ganhar.':' pasaron a ganar.')}
const goodLeads={2:['Melhor lance: |La mejor jugada: |Best move: ','O motor faria o mesmo: |El motor haría lo mismo: |The engine agrees: ','Escolha certa: |Elección correcta: |Right choice: '],3:['Ótima escolha: |Gran elección: |Great choice: ','Quase igual ao melhor: |Casi igual a la mejor: |Nearly as good as the best: ','Muito bem: |Muy bien: |Very good: '],4:['Lance sólido: |Jugada sólida: |Solid move: ','Dá conta do recado: |Cumple su función: |It does the job: ','Boa ideia: |Buena idea: |Good idea: ']}
const coachCache=new Map()
function teach(g,m,a,b,secret=false,previous=null,shown=null){
let key=[lang,notation,style,rating(me||m.color),previous?.lan,g.k,g.peLoss.toFixed(4),m.before,m.lan,a?.lines[0]?.seq.join(' '),b?.lines[0]?.seq.join(' '),shown?.slice(0,3).join(' '),secret].join('|')
if(coachCache.has(key))return coachCache.get(key)
let text;try{text=compose(g,m,a,b,secret,previous,shown)}catch(e){text=''}
if(coachCache.size>400)coachCache.clear();coachCache.set(key,text);return text}
const preferWord=()=>t('O motor prefere |El motor prefiere |The engine prefers |Движок предпочитает '),lineWord=()=>t('Linha do motor: |Línea del motor: |Engine line: |Линия движка: ')
// Só fatos: o lance preferido do motor, o que ele faz pelas regras e quanto muda a chance.
function betterBy(g,m,a,previous){
let seq=a?.lines[0]?.seq||[],top=follow(m.before,seq)[0];if(!top||g.rank===1||top.lan===m.lan||!(g.k===3||g.k===4))return ''
return ' '+preferWord()+formatMove(top)+', '+t('que |que |which |который ')+joined(purposes(top,seq.slice(1),previous))+'.'}
function engineLine(fen,seq,doing){
if(doing.some(x=>x.k==='mate'||x.k==='plan'))return ''
let l=follow(fen,seq,3);return l.length<2?'':' '+lineWord()+l.map(formatMove).join(' ')+'.'}
// Termo básico só ao tocar: botão com o nome do termo, e a definição numa janela.
const glossName=k=>({develop:t('desenvolver|desarrollar|develop|развитие'),control:t('controlar|controlar|control|контроль'),pin:t('cravada|clavada|pin|связка'),fork:t('garfo|horquilla|fork|вилка'),simplify:t('simplificar|simplificar|simplify|упрощение'),castle:t('roque|enroque|castling|рокировка'),center:t('centro|centro|center|центр'),passed:t('peão passado|peón pasado|passed pawn|проходная пешка')})[k]
function glossButton(m,line){let k;try{k=purposes(m,line||[],null).slice(0,2).find(x=>glossary[x.k]&&glossName(x.k))?.k}catch{}return k?'<button data-gloss="'+k+'">'+t('O que é |¿Qué es |What is |Что такое ')+glossName(k)+'?</button>':''}
document.addEventListener('click',e=>{let b=e.target.closest('[data-gloss]');if(b)detail(capital(glossName(b.dataset.gloss)),'<p>'+t(glossary[b.dataset.gloss])+'</p>')})
function compose(g,m,a,b,secret,previous,shown){
let simple=(rating(me||m.color)||C.ratingBase)<C.beginner,line=b?.lines[0]?.seq||[],doing=purposes(m,line,previous)
if(g.k<6){
let care=loose(m.after,m.color).find(x=>worth(x.type)>1&&line[0]?.slice(0,4)===x.m.from+x.m.to&&!(m.captured&&x.square===m.to)),lead=g.k===0?t('Sacrifício que funciona: |Sacrificio que funciona: |A sacrifice that works: '):g.k===1?(g.unique?t('Só este lance resolvia: |Solo esta jugada servía: |The only move that works: '):t('Aproveita o erro do rival: |Aprovecha el error rival: |Punishes the mistake: ')):g.k===5?t('Lance de teoria: |Jugada de teoría: |Book move: '):pick(goodLeads[g.k],m.before+m.lan)
return lead+joined(doing)+'.'+explained(doing.slice(0,2).find(x=>glossary[x.k])?.k,simple)+(care?t(' Atenção: ainda há ameaça contra | Atención: sigue la amenaza contra | Careful: there is still a threat to ')+noun(care.type)+onSq(care.square)+'.':'')+(secret||g.k===5?'':betterBy(g,m,a,previous))+(secret||g.k===5?'':engineLine(m.after,shown||line,doing))}
let why=cause(g,m,a,b,secret),text=shiftText(g,m),top=follow(m.before,a?.lines[0]?.seq||[])[0]
if(why)text+=' '+t('O lance |La jugada |The move ')+formatMove(m)+' '+why.s+'.'+explained(why.k,simple)
else text+=' '+t('É uma diferença de posição, sem perda imediata de material.|Es una diferencia de posición, sin pérdida inmediata de material.|It is a positional difference, with no immediate loss of material.')
if(!secret&&top&&top.lan!==m.lan){let use=purposes(top,a.lines[0].seq.slice(1),previous);text+=' '+pick(['Melhor era |Mejor era |Better was ','O motor preferia |El motor prefería |The engine preferred '],m.after)+formatMove(top)+', '+t('que |que |which ')+joined(use)+'.'+(use[0].k!==why?.k?explained(use.slice(0,2).find(x=>glossary[x.k])?.k,simple):'')}
return text}
