// ---------- Lances impressos em livros → lances conferidos pelas regras. Sem rede e sem IA.
// Algébrica (EN, PT, ES, FR, DE, RU, figurinos) e descritiva (P-K4, Kt-KB3). Nada é aceito sem ser legal na posição.
import {Chess} from 'chess.js'

export const LETRAS={en:{K:'k',Q:'q',R:'r',B:'b',N:'n'},pt:{R:'k',D:'q',T:'r',B:'b',C:'n'},es:{R:'k',D:'q',T:'r',A:'b',C:'n'},fr:{R:'k',D:'q',T:'r',F:'b',C:'n'},de:{K:'k',D:'q',T:'r',L:'b',S:'n'},ru:{'Кр':'k','Ф':'q','Л':'r','С':'b','К':'n'}}
const FIG={'♔':'k','♚':'k','♕':'q','♛':'q','♖':'r','♜':'r','♗':'b','♝':'b','♘':'n','♞':'n','♙':'p','♟':'p'}
// Fontes de figurinos comuns, que o PDF entrega como símbolos soltos.
const FONTE={'¢':'k','£':'q','¤':'n','¥':'b','¦':'r','§':'p'}
export const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

// Hífens, sinais de vezes, espaços especiais e casas em cirílico viram uma forma só, sem mudar o tamanho do texto.
const CIR={'а':'a','в':'b','с':'c','е':'e','д':'d','ф':'f','г':'g','х':'x'}
export function limpa(s){return s.replace(/[\u2010-\u2015\u2212\u00ad]/g,'-').replace(/([-x×])\n/g,'$1 ').replace(/[×✕✖]/g,'x').replace(/[\u00a0\u2000-\u200a\u202f]/g,' ').replace(/[\u200b\ufeff]/g,' ').replace(/[авсе](?=[1-8])/g,c=>CIR[c])}

const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
function algebrica(lang,extra){
let map={...LETRAS[lang]||LETRAS.en,...FIG,...FONTE,...extra},keys=Object.keys(map).sort((a,b)=>b.length-a.length).map(esc).join('|')
return {map,re:new RegExp('(?:(0-0-0|O-O-O|0 ?- ?0 ?- ?0|O ?- ?O ?- ?O)|(0 ?- ?0|O ?- ?O))(?![-\\w])|(?:('+keys+') ?)?([a-h])?([1-8])?( ?[-x:] ?)?([a-h])([1-8])(?: ?[=(/]? ?('+keys+')(?![a-z])\\)?)?( ?e\\.? ?p\\.?)?','gu')}}

// Descritiva: peça (com lado ou casa de origem), hífen ou captura, casa contada do lado de quem joga.
const DP='(?:Kt|[KQRBNSP])',DSIDE='(?:[KQ] ?)?'
const DESC=new RegExp('(?:(O ?- ?O ?- ?O|0 ?- ?0 ?- ?0|[Cc]astles,? Q(?:R|ueen\\S*)?(?! ?x))|(O ?- ?O|0 ?- ?0|[Cc]astles(?:,? K(?:R|ing\\S*)?(?! ?x))?))(?![-\\w])|(?<![A-Za-z])(?:([KQ]) ?)?(?:(R|B|Kt|N|Q|K) ?)?('+DP+')(?: ?\\(([^)]{2,9})\\))? ?(?:(-) ?('+DSIDE+')(Kt|[KQRBN]) ?(sq\\.?|[1-8lIrS])|x ?((?:[KQ] ?(?=(?:(?:Kt|[RBNKQ]) ?)?'+DP+'(?! ?[-x]|[a-z])))?)((?:Kt|[RBNKQ]) ?(?=P(?! ?[-x]|[a-z])))?('+DP+')(?![a-z])(?: ?\\(([^)]{2,9})\\))?)(?: ?[=(] ?(Q|R|B|Kt|N)\\)?)?','gu')
const DPIECE={Kt:'n',N:'n',S:'n',K:'k',Q:'q',R:'r',B:'b',P:'p'},FILES={k:{R:'h',Kt:'g',N:'g',B:'f',K:'e',Q:'e'},q:{R:'a',Kt:'b',N:'b',B:'c',Q:'d',K:'d'}}
const filesOf=(side,p)=>p==='K'?['e']:p==='Q'?['d']:side?[FILES[side][p]]:[FILES.k[p],FILES.q[p]]

// Descritiva em português e espanhol (P4R, C3BR, PDxP; em espanhol o bispo é A): a fila vem antes da coluna.
// O OCR troca 5 por S, 1 por l, I ou t, D por O, B por 8 e C por e; a troca fica anotada em “remendo”.
const IBERICA=Object.fromEntries(['pt','es'].map(l=>{let b=l==='es'?'A':'B',col='(?:[TC'+b+(b==='B'?'8':'')+'][RDO0]?|[RDO0])',casa='[1-8SltI] ?'+col+'|[1-8SltI][ec]',fim='(?=mate|desc|a\\.? ?p|[^\\p{L}\\d]|j(?!\\p{L})|$)'
return [l,{b,num:new RegExp('(?<![\\p{L}\\d])([\\dSlIOB]{1,3})(?= ?\\.[\\s.,…]*(?:[RDTCPO'+b+'] ?[1-8SltI(]|[RDTCPO'+b+']['+b+'TCRD]{0,2} ?[xX]|[0O] ?-))','gu'),
re:new RegExp('(?<![\\p{L}\\d])(?:([O0] ?- ?[O0] ?- ?[O0])|([O0] ?- ?[O0])(?! ?-)|([RDTCPO'+b+'])(?:('+col+')(?= ?[xX]|[1-8SltI(] ?[RDTCO0'+b+'])|(?= ?[\\dSltIxX(]))(?: ?\\(('+casa+')\\)|('+casa+')(?= ?(?:[xX]|[1-8SltI] ?[RDTC'+b+'])))?(?: ?('+casa+')(?! ?- ?[O0])| ?[xX] ?([RDTCPOp'+b+'])('+col+')?(?:\\(('+casa+')\\)|('+casa+'))?)(?: ?[=(/] ?([DTC'+b+'])\\)?)?)'+fim,'gu')}]}))
// Forma longa impressa ao lado (Pe2-e4, Cg1-f3): confere a descritiva.
const LONGA=/(?<![\p{L}\d])([RDTBACP]?)([a-h]) ?([1-8lIStJ]) ?([-xX]) ?[RDTBACP]?([a-hD]) ?([1-8lISt]|d ?[1l])(?![\p{L}\d])/gu
const DIG={S:'5',l:'1',I:'1',t:'1',J:'1'},digito=c=>DIG[c]||c
function iberica(s,{b,num,re},push){
s=s.replace(num,x=>/^\d+$/.test(x)?x:x.replace(/S/g,'5').replace(/[lI]/g,'1').replace(/O/g,'0').replace(/B/g,'8'));re.lastIndex=0
let col=c=>{let p=c[0].replace('8','B').replace(/[O0]/,'D').replace(/[ec]/,'C'),l=c[1]?.replace(/[O0]/,'D');return filesOf(l?l==='R'?'k':'q':'',{T:'R',C:'Kt',B:'B',A:'B',R:'K',D:'Q'}[p])},onde=c=>{c=c.replace(' ','');return {cols:col(c.slice(1)),fila:+digito(c[0])}},peca=c=>({R:'k',D:'q',O:'q',T:'r',C:'n',P:'p',p:'p',[b]:'b'})[c],m
while(m=re.exec(s)){let [raw,ooo,oo,p,spec,o1,o2,alvo,cp,cspec,c1,c2,vira]=m
if(ooo||oo){push(m.index,m.index+raw.length,{t:'lance',roque:ooo?'q':'k'});continue}
// “o C3BR”, “da P4R”, “casa”: o livro fala da peça, não joga o lance.
if(/(?:^|[\s("“])(?:[oaO0°]s?|[dn][oa]s?|aos?|à|pel[oa]s?|um|uma|seu|sua|el|la|los|las|del|al|su)\s$/.test(s.slice(Math.max(0,m.index-7),m.index)))continue
let x={peca:peca(p),origem:o1||o2?onde(o1||o2):null}
if(spec){if(x.peca==='p')x.cols=col(spec);else if(/^[RDO0]$/.test(spec))x.lado=spec==='R'?'k':'q';else continue}
if(alvo)x.alvo=onde(alvo);else{x.captura=peca(cp);if(cspec){if(x.captura==='p')x.capCols=col(cspec);else if(/^[RDO0]$/.test(cspec))x.capLado=cspec==='R'?'k':'q'}if(c1||c2)x.capCasa={...onde(c1||c2),dois:true}}
if(vira)x.vira=peca(vira)
if(/[SltIO0ecp]|\d ?8/.test(raw))x.remendo=true
push(m.index,m.index+raw.length,{t:'lance',...x})}
return s}
// Liga cada lance descritivo à forma longa do mesmo número, quando o livro traz as duas.
function poeLongas(s,out){
let L=[...s.matchAll(LONGA)].map(m=>({i:m.index,de:m[2]+digito(m[3]),para:(m[5]==='D'?'d':m[5])+digito(m[6].slice(-1))}));if(L.length<4)return
let nums=out.filter(o=>o.t==='num')
for(let [k,u] of nums.entries()){let z=nums[k+1]?.i??s.length,l=L.filter(x=>x.i>u.f&&x.i<z);if(!l.length)continue;let mv=out.filter(o=>o.t==='lance'&&o.i>=u.f&&o.f<=l[0].i);if(l.length===mv.length&&l.length<3)mv.forEach((o,q)=>o.longa=l[q])}}

// Linha que é só placar: “19. PxC R2R”, “20. …”, “PxC”.
const LANCE=/^(?:[\dSlIB]{1,3} ?\.[ .…,]*)?(?:(?=\S*[\dxX×SlI-])[\p{Lu}0\u2654-\u265f](?:(?!\p{Ll}{3}|\p{Lu}{4})[^\s.;,]){1,8}|[a-h](?:x[a-h])?[1-8]\S{0,3})[!?+#.]*$/u,SO=/^[\dSlIB]{1,3} ?\.[ .…]*$/
export const celula=s=>{s=s.replace(/ ?\([^)]{1,30}\)\.?$/,'').replace(/ mate\.?$/,'').trim();if(SO.test(s)||LANCE.test(s))return true;let m=s.match(/^((?:[\dSlIB]{1,3} ?\.[ .…]*)?\S+) (\S+)$/);return !!m&&LANCE.test(m[1])&&LANCE.test(m[2])}

// Transforma o texto em fichas: número de lance, lance, parêntese, resultado. Guarda a posição no texto original.
export function fichas(texto,opts={}){
let s=limpa(texto),velha=opts.notacao==='desc'&&IBERICA[opts.lang],out=[],usado=new Uint8Array(s.length+1),push=(i,f,x)=>{out.push({i,f,...x});usado.fill(1,i,f)},m
if(velha)s=iberica(s,velha,push)
else if(opts.notacao==='desc'){
DESC.lastIndex=0
while(m=DESC.exec(s)){
let [raw,ooo,oo,side,part,piece,from,dash,dside,dfile,drank,cside,cpart,cpiece,cfrom,promo]=m,x
if(ooo||oo)x={roque:ooo?'q':'k'}
else{
x={peca:DPIECE[piece],origem:null}
// “QR-Q1”, “KKt-K2”, “KBPxP”: o prefixo diz de que lado a peça veio ou a coluna do peão
let pre=(side||'')+(part||'');if(pre){if(piece==='P'){let f=part?filesOf(side?.toLowerCase(),part):side?filesOf('',side):null;x.cols=f}else if(pre.length===1&&'KQ'.includes(pre))x.lado=pre.toLowerCase();else continue}
if(from)x.origem=casaDesc(from)
if(dash){x.alvo={cols:filesOf(dside.trim().toLowerCase(),dfile),fila:/sq/.test(drank)?1:'lIr'.includes(drank)?1:drank==='S'?5:+drank};if(/[lIrS]/.test(drank)&&!/sq/.test(drank))x.remendo=true}
else{x.captura=DPIECE[cpiece];let cs=cside.trim(),cp=(cpart||'').trim();if(cpiece==='P'&&(cs||cp))x.capCols=cp?filesOf(cs.toLowerCase(),cp):filesOf('',cs);else if(cs&&!cp)x.capLado=cs.toLowerCase();if(cfrom)x.capCasa=casaDesc(cfrom)}
if(promo)x.vira=DPIECE[promo]}
push(m.index,m.index+raw.length,{t:'lance',...x})}
}else{
let {map,re}=algebrica(opts.lang||'en',opts.glifos)
while(m=re.exec(s)){
let [raw,ooo,oo,p,f1,r1,mid,f2,r2,vira]=m,before=s[m.index-1]||' '
if(!raw){re.lastIndex++;continue}
if(/[\p{L}\p{N}]/u.test(before)&&!(ooo||oo&&!/\d/.test(before))&&!/\d/.test(before)||/[\p{L}\p{N}]/u.test(s[m.index+raw.length]||' ')&&!/[xch]/.test(s[m.index+raw.length]))continue
if(ooo||oo){push(m.index,m.index+raw.length,{t:'lance',roque:ooo?'q':'k'});continue}
push(m.index,m.index+raw.length,{t:'lance',peca:p?map[p]:'p',alg:{f:f1,r:r1},para:f2+r2,toma:/[x:]/.test(mid||'')||undefined,vira:vira?map[vira]:undefined})}}
// números: “12.”, “12...”, “12…”, “12 ” antes de lance
let taken=(a,b)=>{for(let i=a;i<b;i++)if(usado[i])return true;return false},nums=[],prox=0,re=/(?<![\p{L}\d\-+=])(\d{1,3}) ?(\.{2,4}|…|\. ?\.\.+|[.,)](?!\d))? ?/gu
out.sort((a,b)=>a.i-b.i);if(velha)re=/(?<![\p{Lu}\d\-+=])(\d{1,3})((?:\s?\.){2,5}|\s?…|\s?[.,)](?!\d(?! ?-)))?[\s,]*/gu
while(m=re.exec(s)){let a=m.index,b=a+m[0].length;if(taken(a,a+m[1].length))continue
while(prox<out.length&&out[prox].i<b)prox++;let next=out[prox];if(!next)break
let gap=s.slice(b,next.i);if((velha?/^[\s.,…]*$/:/^[\s.…]*$/).test(gap)&&gap.length<9){nums.push({i:a,f:b,t:'num',n:+m[1],negras:/\.\s?\.|…/.test((m[2]||'')+gap)||undefined})}}
out.push(...nums);if(velha)poeLongas(s,out)
for(let x of s.matchAll(/[()[\]]/g))if(!taken(x.index,x.index+1))out.push({i:x.index,f:x.index+1,t:x[0]==='('||x[0]==='['?'abre':'fecha'})
for(let x of s.matchAll(/(?<![\d-])(1 ?- ?0|0 ?- ?1|½ ?- ?½|1\/2 ?- ?1\/2)(?![\d-])/g))if(!taken(x.index,x.index+x[0].length)&&!(velha&&/^ ?\p{L}/u.test(s.slice(x.index+x[0].length))))out.push({i:x.index,f:x.index+x[0].length,t:'fim',r:x[0].replace(/ /g,'').replace(/½/g,'1/2')})
out.sort((a,b)=>a.i-b.i)
for(let [k,o] of out.entries())if(o.t==='lance'){let tail=s.slice(o.f,out[k+1]?.i??o.f+14).slice(0,14);o.xeque=/^ ?(\+|†|ch\b|dis\.? ?ch|dbl)/.test(tail)||undefined;o.mate=/^ ?(#|‡|\+\+|mate\b|checkmate\b|mat\b)/.test(tail)||undefined;o.sinal=tail.match(/^[^\w(]{0,4}?([!?]{1,2})/)?.[1]}
return out}
function casaDesc(x){let m=x.replace(/ /g,'').match(/^([KQ])?(Kt|[KQRBN])([1-8])$/);return m?{cols:filesOf(m[1]?.toLowerCase(),m[2]),fila:+m[3]}:null}

// Quais lances legais combinam com o que está escrito?
export function combina(chess,x,legais){
let turn=chess.turn(),rank=r=>turn==='w'?r:9-r
legais||=chess.moves({verbose:true})
let r=legais.filter(m=>{
if(x.roque)return m.san.startsWith(x.roque==='q'?'O-O-O':'O-O')&&(x.roque==='q'||!m.san.startsWith('O-O-O'))
if(m.piece!==x.peca)return false
if(x.para){if(m.to!==x.para||x.alg.f&&m.from[0]!==x.alg.f||x.alg.r&&m.from[1]!==x.alg.r)return false;if(m.promotion)return m.promotion===(x.vira||'q');return !x.vira}
if(x.cols&&!x.cols.includes(m.from[0]))return false
if(x.origem&&!(x.origem.cols.includes(m.from[0])&&+m.from[1]===rank(x.origem.fila)))return false
if(x.alvo){if(m.captured||!x.alvo.cols.includes(m.to[0])||+m.to[1]!==rank(x.alvo.fila))return false}
else{if(m.captured!==x.captura)return false;let to=m.flags.includes('e')?m.to[0]+m.from[1]:m.to;if(x.capCols&&!x.capCols.includes(to[0]))return false;if(x.capCasa&&!(x.capCasa.cols.includes(m.to[0])&&(+m.to[1]===rank(x.capCasa.fila)||x.capCasa.dois&&+m.to[1]===x.capCasa.fila)))return false}
if(m.promotion)return m.promotion===(x.vira||'q')
return !x.vira})
// “QR”, “KB”: peça do lado da dama ou do rei; só decide quando há dúvida
if(r.length>1&&x.lado){let side=r.filter(m=>x.lado==='q'?m.from[0]<='d':m.from[0]>='e');if(side.length)r=side}
if(r.length>1&&x.xeque!==undefined){let ch=r.filter(m=>/[+#]/.test(m.san));if(ch.length)r=ch}
return r}
// Erro comum de OCR num único caractere: só aceita se sobrar um lance legal, e fica marcado para conferir.
const PERTO={'1':'lIr|','3':'8s','8':'3B','5':'S6','6':'5b','4':'A'}

// Lê uma sequência a partir de uma posição. Devolve árvore {san,uci,pai,ply,i,f} e o que não encaixou.
// Regras: o número manda. “3...” ou número já jogado abre variante naquele ponto; parêntese volta ao fim.
export function lerLinhas(texto,fen=START,opts={}){
let toks=opts.fichas||fichas(texto,opts),root;try{root=new Chess(fen)}catch{return {nos:[],erros:[],duvidas:0}}
let velha=opts.notacao==='desc'&&!!IBERICA[opts.lang],nova=!velha&&!!opts.umaPartida,nos=[],erros=[],cur=-1,stack=[],first=opts.primeiro??null,base=null,expected=null,duvidas=0,lastEnd=0,cache=new Map(),quebrou=false,ultimo=0,outra=false,linha=-1,abriu=false,pulados=0,salto=0,alvo=0
// Conta só o que continua a partida de onde ela parou, não os testes do fim do livro.
let pula=(ply,negras)=>{alvo=Math.max(alvo,ponta);if(!outra&&!stack.length&&ply>=alvo-1&&ply-alvo<4){salto=negras?1:2;alvo=ply+1}}
let fenOf=k=>k<0?root.fen():nos[k].fen,plyOf=k=>k<0?0:nos[k].ply,legal=f=>{if(!cache.has(f)){let c=new Chess(f);cache.set(f,{c,m:legaisDe(f)})}return cache.get(f)}
let startBlack=root.turn()==='b'
// ply absoluto a partir do número impresso; o primeiro número do texto fixa a conta (livros recomeçam do 1 em diagramas)
let plyFor=(n,black)=>{if(base===null)base=n*2+(black?1:0)-(startBlack?1:0);return n*2+(black?1:0)-base-(startBlack?1:0)}
let add=(k,m,o,q)=>{let dup=nos.findIndex(x=>x.pai===k&&x.uci===m.lan);if(dup>=0){let d=nos[dup],e=d.i!==o.i&&!d.ecos?.some(x=>x[0]===o.i);if(e){if(velha&&!d.solo&&so(o)){(d.ecos||=[]).push([d.i,d.f]);d.i=o.i;d.f=o.f;d.solo=1}else(d.ecos||=[]).push([o.i,o.f])}return dup}nos.push({san:m.san,uci:m.lan,pai:k,ply:plyOf(k)+1,fen:m.after,i:o.i,f:o.f,...(o.sinal?{sinal:o.sinal}:{}),...(velha&&so(o)?{solo:1}:{}),...(q?{duvida:q}:{})});if(q)duvidas++;return nos.length-1}
// Lance impresso sozinho na linha é o da partida; no meio da frase é explicação.
let so=o=>{let a=texto.lastIndexOf('\n',o.i)+1,z=texto.indexOf('\n',o.f);return celula(texto.slice(a,z<0?undefined:z).trim())}
let up=(k,ply)=>{while(k>=0&&nos[k].ply>ply)k=nos[k].pai;return k}
let maxErr=opts.maxErros??4,bad=0,ponta=0,fio=-1
for(let t=0;t<toks.length;t++){let o=toks[t]
if(o.t==='abre'){stack.push({cur,expected});continue}
if(o.t==='fecha'){let s=stack.pop();if(s)({cur,expected}=s);continue}
if(o.t==='fim'){if(!stack.length){if(opts.umaPartida)return {nos,erros,duvidas,pulados,fim:o.r,ate:o.f,t};expected=null}continue}
if(o.t==='num'){
if(velha&&opts.umaPartida&&t&&o.n===1&&!o.negras&&nos.length&&toks[t+1]?.t==='lance'&&so(toks[t+1]))return {nos,erros,duvidas,pulados,ate:o.i,t}
if(opts.umaPartida&&o.n===1&&!o.negras&&!stack.length&&nos.length>3&&(velha?ponta>3:plyOf(cur)>3)&&!(velha&&retoma(toks,t,nos,ponta)))return {nos,erros,duvidas,pulados,ate:o.i,t}
if(nova&&o.n===1&&(ponta>3||/(?:teste?|dia?gr?ama?)\s*\d+[^\n]{0,70}$/i.test(texto.slice(Math.max(0,o.i-90),o.i))))outra=true
let ply=plyFor(o.n,o.negras);if(outra&&ply>2&&ply>=ponta-1)outra=false
// Número impresso errado (“3.Be2” depois do 7): se a linha segue legal de onde estava e não encaixa no número, segue.
if(nova&&!stack.length&&nos.length&&ply!==plyOf(cur)&&(fenOf(cur).split(' ')[1]==='b')===!!o.negras&&adiante(fenOf(cur),toks,t+1,4)>2&&![-1,...nos.keys()].some(k=>plyOf(k)===ply&&adiante(fenOf(k),toks,t+1,1))){abriu=/(^|\n)\s*$/.test(texto.slice(Math.max(0,o.i-6),o.i));expected=2-(o.negras?1:0);lastEnd=o.f;ultimo=o.n;continue}
// O número não bate, mas o seguinte bate com a linha da partida (“5.Bxf7+ / 6...Rxf7”, “10...Bh3! / 17.Bf3”): errado é o número.
if(nova&&!stack.length&&nos.length){let s=seguinte(toks,t),depois=s&&s.n*2+(s.negras?1:0)-(base??0)-(startBlack?1:0),preta=!!o.negras
if(s&&ply+s.m!==depois){let e=[cur,linha].find(k=>k>=0&&plyOf(k)!==ply&&plyOf(k)+s.m===depois&&(fenOf(k).split(' ')[1]==='b')===preta&&adiante(fenOf(k),toks,t+1,s.m)>=s.m)
if(e!==undefined){abriu=/(^|\n)\s*$/.test(texto.slice(Math.max(0,o.i-6),o.i));cur=e;expected=2-(preta?1:0);lastEnd=o.f;ultimo=o.n;salto=0;continue}}}
salto=0
if(ply===-1&&startBlack&&!nos.length){expected=null;continue}
if(ply<0||ply>plyOf(cur)+(bad?99:0)&&!nos.some(n=>n.ply===ply&&adiante(n.fen,toks,t+1,3)>1)){// número adiante do esperado: não dá para confirmar
expected=null;if(ply>plyOf(cur)&&ply-plyOf(cur)<40){quebrou=true;pula(ply,o.negras)}continue}
let at=up(cur,ply),novaLinha=/(^|\n)\s*$/.test(texto.slice(Math.max(0,o.i-6),o.i))
// Vários pontos da árvore têm esse número: vale aquele em que os próximos lances escritos são legais.
if(ply===0)at=-1;else{let alt=[...nos.keys()].filter(k=>nos[k].ply===ply);if(!alt.length){expected=null;pula(ply,o.negras);continue}
if(alt.length>1||plyOf(at)!==ply){let main=tronco(nos),nota=k=>adiante(nos[k].fen,toks,t+1,8)*4+(k===at?1:0)+(novaLinha&&!stack.length&&main.has(k)?2:0)+(nova&&novaLinha&&!stack.length&&linha>=0&&up(linha,ply)===k?5:0);at=alt.map(k=>[k,nota(k)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0]}}
// Número impresso sozinho na linha continua a partida, não a última explicação.
if(velha&&fio>=0&&toks[t+1]?.t==='lance'&&so(toks[t+1])){let k=up(fio,ply);if(plyOf(k)===ply&&combina(legal(fenOf(k)).c,toks[t+1],legal(fenOf(k)).m).length)at=k}
abriu=!stack.length&&(novaLinha||abriu&&at===linha&&o.i-lastEnd<5);cur=at;expected=2-(o.negras?1:0);lastEnd=o.f;ultimo=o.n;continue}
// lance
if(expected===null||expected<=0){if(salto>0){salto--;pulados++}continue}
// “8. Dg3 / Bg4 seria melhor … 8… Bxf3”: o lance solto depois da quebra é comentário, não a resposta.
if(expected===1&&!toks[t-1]?.negras&&/\n/.test(texto.slice(lastEnd,o.i))&&adianteTem(toks,t,ultimo)){expected=null;continue}
let gap=limpa(texto.slice(lastEnd,o.i)).replace(/\b(ch|best|dis|dbl|mate|e\.?p)\b/g,'');if(velha)gap=gap.replace(/\([^)]*\)/g,'');if(expected===1&&(gap.match(/\p{L}/gu)||[]).length>(velha?3:12)||gap.length>120){expected=null;continue}
let {c,m:lm}=legal(fenOf(cur)),r=combina(c,o,lm),q=o.remendo?'leitura':''
if(o.longa){let l=lm.filter(m=>m.from===o.longa.de&&m.to===o.longa.para);if(l.length){if(r.some(m=>m.lan===l[0].lan)){r=[l[0]];q='dupla'}else{q=r.length?'difere':'leitura';if(!r.length)r=[l[0]]}}}
if(r.length>1){// duas peças servem: vale a que deixa os próximos lances legais
let best=r.map(m=>[m,adiante(m.after,toks,t+1,6,m.color)]).sort((a,b)=>b[1]-a[1]);r=[best[0][0]];if(best[0][1]===best[1][1])q='duas peças'}
if(!r.length&&nova&&!outra){let g=galho(nos,cur,o,toks,t);if(g){cur=add(g.pai,g.m,{i:nos[cur].i,f:nos[cur].f});r=[g.r]}
else{let x=trocada(o,lm,toks,t);if(x){r=[x];q='leitura'}}}
if(!r.length){erros.push({i:o.i,f:o.f,txt:texto.slice(o.i,o.f),fen:fenOf(cur),ply:plyOf(cur),...(outra?{outra}:{})});expected=null;bad++;if(!stack.length&&opts.umaPartida&&bad>=maxErr)return {nos,erros,duvidas,pulados,quebrou:true,ate:o.f,t};continue}
cur=add(cur,r[0],o,q==='dupla'?'':q);if(q==='dupla'){nos[cur].dupla=true;delete nos[cur].duvida}if(nos[cur].solo&&plyOf(cur)>plyOf(fio))fio=cur;if(abriu&&!stack.length){if(/^[!?]*,/.test(texto.slice(o.f,o.f+4)))abriu=false;else linha=cur}if(!outra&&plyOf(cur)>ponta){ponta=plyOf(cur);if(velha)bad=0}expected--;lastEnd=o.f}
if(velha)certeza(nos)
return {nos,erros,duvidas:nos.filter(n=>n.duvida).length,quebrou,pulados}}
// Quantos lances até o próximo número impresso, e qual é ele.
function seguinte(toks,t){let m=0;for(let k=t+1;k<toks.length&&m<3;k++){let o=toks[k];if(o.t==='lance')m++;else if(o.t==='num')return m&&m<3?{m,n:o.n,negras:o.negras}:null;else return null}return null}
// O lance anterior serve em dois galhos da árvore e este só continua em um: era o outro galho.
function galho(nos,cur,o,toks,t){
let p=cur<0?-1:nos[cur].pai;if(p<0)return null;let l=[]
for(let [k,n] of nos.entries()){if(k===p||n.ply!==nos[p].ply)continue;let m=legaisDe(n.fen).find(m=>m.san.replace(/[+#]/,'')===nos[cur].san.replace(/[+#]/,''));if(!m)continue;let r=combina(new Chess(m.after),o,legaisDe(m.after));if(r.length===1)l.push({pai:k,m,r:r[0],n:adiante(r[0].after,toks,t+1,4,r[0].color)})}
l.sort((a,b)=>b.n-a.n);return l.length&&(l.length===1||l[0].n>l[1].n)?l[0]:null}
// Letra ou número trocado na impressão (b por h, c por e, 3 por 8 ou 5, “Cfg6” por “Cgf6”): vale só um lance legal que
// deixe os quatro lances seguintes legais (dois, se não há outra troca possível), e mais do que qualquer outra troca. Fica em dúvida para a pessoa conferir.
const TROCA={b:'h',h:'b',c:'e',e:'c','3':'85','8':'3','5':'36','6':'5'}
function trocada(o,lm,toks,t){
if(!o.para||!o.alg)return null
let perto=(a,b)=>a===b?0:TROCA[a]?.includes(b)?1:9,l=[]
for(let m of lm){if(m.piece!==o.peca||m.promotion)continue
let d=perto(o.para[0],m.to[0])+perto(o.para[1],m.to[1])+(o.alg.f?perto(o.alg.f,m.from[0]):0)+(o.alg.r?perto(o.alg.r,m.from[1]):0);if(o.alg.f&&o.alg.f===m.to[0]&&o.para[0]===m.from[0]&&o.para[1]===m.to[1])d=1
if(d&&d<3)l.push([m,adiante(m.after,toks,t+1,10,m.color),d])}
l.sort((a,b)=>b[1]-a[1]);return l.length&&l[0][1]>(l.length===1&&l[0][2]===1?1:3)&&(!l[1]||l[0][1]>l[1][1])?l[0][0]:null}
// Letra trocada pelo OCR só fica em dúvida se a linha não seguir: quatro lances legais depois dela confirmam a leitura.
function certeza(nos){let fundo=nos.map(()=>0);for(let k=nos.length-1;k>=0;k--){if(nos[k].duvida==='leitura'&&fundo[k]>=4)delete nos[k].duvida;let p=nos[k].pai;if(p>=0)fundo[p]=Math.max(fundo[p],fundo[k]+1)}}
// “1. P4R, P4R; 2. B4B…” no meio da explicação é exemplo: a partida volta depois, no número em que parou.
function retoma(toks,t,nos,ponta){let k=nos.findIndex(n=>n.ply===ponta);let main=tronco(nos),fim=[...main].find(k=>nos[k].ply===ponta)??k,alvo=Math.floor(ponta/2)+1,pretas=ponta%2===1,ant=1,negr=false
for(let j=t+1;j<toks.length&&j<t+260;j++){let o=toks[j];if(o.t!=='num')continue
if(o.n===alvo&&!!o.negras===pretas&&!(ant===alvo-1||ant===alvo&&!negr&&pretas)&&adiante(nos[fim].fen,toks,j+1,3)>0)return true
ant=o.n;negr=!!o.negras}
return false}
// O mesmo número volta com reticências antes do número seguinte?
function adianteTem(toks,t,n){let depth=0;for(let k=t+1;k<toks.length&&k<t+60;k++){let o=toks[k];if(o.t==='abre')depth++;else if(o.t==='fecha')depth--;else if(o.t==='num'&&depth<=0){if(o.n===n&&o.negras)return true;if(o.n===n+1&&!o.negras&&o.n>1)return false}}return false}
// Caminho mais comprido a partir da raiz: é a linha principal.
export function tronco(nos){let fundo=nos.map(()=>0);for(let k=nos.length-1;k>=0;k--){fundo[k]+=nos[k].solo?40:1;let p=nos[k].pai;if(p>=0)fundo[p]=Math.max(fundo[p],fundo[k])}
let out=new Set(),k=-1;for(;;){let f=-1;for(let j=0;j<nos.length;j++)if(nos[j].pai===k&&(f<0||fundo[j]>fundo[f]))f=j;if(f<0)return out;out.add(f);k=f}}
// Lances legais por posição, guardados: o mesmo ponto do livro é testado muitas vezes.
const LEGAIS=new Map()
function legaisDe(fen){let m=LEGAIS.get(fen);if(!m){if(LEGAIS.size>6000)LEGAIS.clear();LEGAIS.set(fen,m=new Chess(fen).moves({verbose:true}))}return m}
// Quantos dos próximos lances escritos continuam legais?
function adiante(fen,toks,t,max,last){let f=fen,vez=()=>f.split(' ')[1],c={turn:vez},n=0,depth=0
for(;t<toks.length&&n<max;t++){let o=toks[t];if(o.t==='abre'){depth++;continue}if(o.t==='fecha'){if(!depth)break;depth--;continue}if(depth)continue
if(o.t==='num'){if(o.negras&&c.turn()!=='b'||!o.negras&&c.turn()!=='w')break;continue}if(o.t!=='lance')break
let r=combina(c,o,legaisDe(f));if(!r.length)break;n++;f=r[0].after}return n}

// Qual notação o texto usa? Ganha a que deixa mais lances legais nas partidas que começam do lance 1.
export function detecta(paginas){
let txt=paginas.join('\n').slice(0,400000),res=[]
for(let [notacao,lang] of [['desc','en'],['desc','pt'],['desc','es'],...Object.keys(LETRAS).map(l=>['alg',l])]){
let f=fichas(txt,{notacao,lang}),mv=f.filter(x=>x.t==='lance'),num=f.filter(x=>x.t==='num').length,com=mv.filter(x=>x.peca&&x.peca!=='p').length
res.push({notacao,lang,lances:mv.length,num,com})}
let best=res.map(r=>({...r,nota:Math.min(r.num,r.lances)+r.com*.6})).sort((a,b)=>b.nota-a.nota)
// PT, ES e FR dividem letras; o empate se resolve testando partidas de verdade
let top=best.filter(r=>r.nota>best[0].nota*.55).slice(0,4).map(r=>{let g=partidas(txt,r,{limite:12}),ok=g.reduce((s,x)=>s+x.nos.length,0),no=g.reduce((s,x)=>s+Math.min(4,x.erros.length),0);return {...r,ok,no}}).sort((a,b)=>(b.ok-b.no*4)-(a.ok-a.no*4)||b.nota-a.nota)
return top[0]?.lances?top[0]:null}
// Partidas completas: começam no lance 1 a partir da posição inicial.
export function partidas(txt,opts,{limite=1e9,min=8}={}){
let toks=fichas(txt,opts),out=[],t=0
while(t<toks.length&&out.length<limite){let o=toks[t]
if(o.t==='num'&&o.n===1&&!o.negras&&toks[t+1]?.t==='lance'&&combina(new Chess(),toks[t+1]).length){
let r=lerLinhas(txt,START,{...opts,fichas:toks.slice(t),umaPartida:true}),plies=r.nos.reduce((m,x)=>Math.max(m,x.ply),0)
if(plies>=min){if(opts.notacao==='desc'&&IBERICA[opts.lang])certeza(r.nos);out.push({...r,i:o.i,plies});t+=Math.max(1,r.t??toks.length);continue}}
t++}
return out}
