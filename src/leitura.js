// ---------- Leitor de livros: lances sem número no meio do texto, frases inteiras e diagramas de partidas conhecidas.
// Letras das peças como o livro imprime, na ordem torre, cavalo, bispo, dama, rei.
const PROSE_LETTERS={es:['T','C','A','D','R'],pt:['T','C','B','D','R'],en:['R','N','B','Q','K'],ru:['Л','К','С','Ф','Кр']}
function proseTokens(P){
let taken=[];P.nos.forEach(n=>{if(n.i>=0)taken.push([n.i,n.f]);for(let e of n.ecos||[])taken.push(e)});for(let e of P.bad||[])taken.push(e)
let out=[],re=/(?<![\p{L}\d.])(?:(?:Кр|[RNBQKTCADЛКСФ])[a-h]?[1-8]?[x:]?[a-h][1-8]|[a-h][x:][a-h][1-8]|[a-h][1-8]|[O0]-[O0](?:-[O0])?)(?:=?[RNBQTCADЛКСФ](?![\p{L}\d]))?[+#]*(?![\p{L}\d])/gu
for(let m of P.txt.matchAll(re)){let i=m.index,f=i+m[0].length;if(taken.some(([a,b])=>i<b&&f>a))continue
// “Caballo en f7”, “el Alfil a g5”: é uma casa, não um lance de peão.
if(/^[a-h][1-8]/.test(m[0])&&/(?:^|[\s(])(?:en|em|a|al|ao|à|na|no|de|do|da|del|desde|hasta|até|para|casa|casilla|columna|on|at|to|from|in|of|square|the|на|в|с|от|до|к|поле)\s+$/iu.test(P.txt.slice(Math.max(0,i-14),i)))continue
out.push({i,f,s:m[0]})}
return out}
// Liga só o que é legal a partir do diagrama da mesma página: três lances seguidos, ou dois com captura ou xeque.
function linkProse(P,list,letters){
if(P.v!==2||!P.txt||!P.diags?.length)return P
let toks=proseTokens(P);if(toks.length<2)return P
// Antes da primeira marca de página, vale qualquer diagrama das páginas anteriores a ela.
let page=(i,n)=>{let m=(P.marcas||[]).findLast(m=>m[0]<=i);return m?m[1]===n:!P.marcas?.length||n<P.marcas[0][1]},mine=new Set(P.diags.map(d=>d.id)),used=new Set(P.nos.filter(n=>n.de).map(n=>n.de.split(' ')[0])),spots=list.filter(x=>mine.has(x.id)&&boardText(x.placement)&&!used.has(x.fen?.split(' ')[0]||x.placement)),nos=[...P.nos]
let run=(x,at,turn)=>{let c;try{c=new Chess((x.fen||x.placement+' '+turn+' KQkq - 0 1').replace(/ [wb] (\S+) \S+ /,' '+turn+' $1 - '))}catch{return []}
let o=[];for(let k=at;k<toks.length;k++){if(k>at&&(toks[k].i-toks[k-1].f>90||/\n\s*\n/.test(P.txt.slice(toks[k-1].f,toks[k].i))))break
let raw=toks[k].s,hit=readMove(raw,c.moves({verbose:true}),2,letters);if(hit.length!==1||/[x:]/.test(raw)&&!hit[0].captured)break
let m=c.move(uciMove(hit[0].lan));if(/[+#]/.test(raw)&&!/[+#]/.test(m.san))break;o.push({t:toks[k],m})}
return o}
for(let at=0;at<toks.length;at++){
let hits=[];for(let x of spots)if(page(toks[at].i,x.pag))for(let turn of ['w','b']){let o=run(x,at,turn);if(o.length>2||o.length===2&&o.every(y=>/[x+#]/.test(y.m.san)))hits.push({x,o})}
hits.sort((a,b)=>b.o.length-a.o.length);if(!hits.length||hits[1]?.o.length===hits[0].o.length)continue
let {o}=hits[0],pai=-1;for(let y of o){nos.push({san:y.m.san,uci:y.m.lan,pai,ply:pai<0?1:nos[pai].ply+1,fen:y.m.after,i:y.t.i,f:y.t.f,solto:true,...(pai<0?{de:y.m.before}:{})});pai=nos.length-1}
at+=o.length-1}
return nos.length===P.nos.length?P:{...P,nos}}
// O diagrama espera a frase acabar, sem entrar no meio dela nem de um lance.
function sentenceEnd(s,i,pars,busy){
let before=s.slice(0,i).trimEnd();if(!before||/[.!?:…]["”»)]?$/.test(before)&&/^\s*(?:$|[\p{Lu}¿¡“"«(\d])/u.test(s.slice(i)))return i
let stop=pars.find(p=>p>i)??s.length,re=/[.!?…]["”»)]?(?=\s+[\p{Lu}¿¡“"«]|\s*$)/gu;re.lastIndex=i;let m
while((m=re.exec(s))&&m.index<stop){let z=m.index+m[0].length;if(!busy.some(([a,b])=>z>a&&z<b))return z}
return stop}
// O mesmo tabuleiro numa das partidas históricas do site: dá para ver como se chegou nele.
let famousSpots
function famousSpot(placement){
if(!famousSpots){famousSpots=new Map();for(let g of HIST){let c=new Chess(),n=0;for(let san of g.m.split(' ')){c.move(san);n++;if(n>9){let k=c.fen().split(' ')[0];if(!famousSpots.has(k))famousSpots.set(k,[g,n])}}}}
return famousSpots.get(placement)}
function famousButton(x){
let hit=boardText(x?.placement)&&famousSpot((x.fen||x.placement).split(' ')[0]);if(!hit)return ''
let [g,n]=hit;return '<div class="bkFamous"><p>'+t('Este tabuleiro é de uma partida real: |Este tablero es de una partida real: |This board comes from a real game: |Эта позиция из реальной партии: ')+'<b>'+esc(histName(g))+'</b>.</p><button data-hist="abre" data-id="'+g.id+'" data-ply="'+n+'">'+t('Ver os lances até aqui|Ver las jugadas hasta aquí|See the moves up to here|Посмотреть ходы до этой позиции')+'</button></div>'}
