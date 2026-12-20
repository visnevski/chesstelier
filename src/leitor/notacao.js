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

// Transforma o texto em fichas: número de lance, lance, parêntese, resultado. Guarda a posição no texto original.
export function fichas(texto,opts={}){
let s=limpa(texto),out=[],push=(i,f,x)=>out.push({i,f,...x}),m
if(opts.notacao==='desc'){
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
let taken=(a,b)=>out.some(o=>a<o.f&&b>o.i),nums=[],re=/(?<![\p{L}\d\-+=])(\d{1,3}) ?(\.{2,4}|…|\. ?\.\.+|[.,)](?!\d))? ?/gu
while(m=re.exec(s)){let a=m.index,b=a+m[0].length;if(taken(a,a+m[1].length))continue
let next=out.find(o=>o.i>=b);if(!next)break
let gap=s.slice(b,next.i);if(/^[\s.…]*$/.test(gap)&&gap.length<9){nums.push({i:a,f:b,t:'num',n:+m[1],negras:/\.\.|…/.test((m[2]||'')+gap)||undefined})}}
out.push(...nums)
for(let x of s.matchAll(/[()[\]]/g))if(!taken(x.index,x.index+1))out.push({i:x.index,f:x.index+1,t:x[0]==='('||x[0]==='['?'abre':'fecha'})
for(let x of s.matchAll(/(?<![\d-])(1 ?- ?0|0 ?- ?1|½ ?- ?½|1\/2 ?- ?1\/2)(?![\d-])/g))if(!taken(x.index,x.index+x[0].length))out.push({i:x.index,f:x.index+x[0].length,t:'fim',r:x[0].replace(/ /g,'').replace(/½/g,'1/2')})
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
else{if(m.captured!==x.captura)return false;let to=m.flags.includes('e')?m.to[0]+m.from[1]:m.to;if(x.capCols&&!x.capCols.includes(to[0]))return false;if(x.capCasa&&!(x.capCasa.cols.includes(m.to[0])&&+m.to[1]===rank(x.capCasa.fila)))return false}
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
let nos=[],erros=[],cur=-1,stack=[],first=opts.primeiro??null,base=null,expected=null,duvidas=0,lastEnd=0,cache=new Map(),quebrou=false,ultimo=0
let fenOf=k=>k<0?root.fen():nos[k].fen,plyOf=k=>k<0?0:nos[k].ply,legal=f=>{if(!cache.has(f)){let c=new Chess(f);cache.set(f,{c,m:c.moves({verbose:true})})}return cache.get(f)}
let startBlack=root.turn()==='b'
// ply absoluto a partir do número impresso; o primeiro número do texto fixa a conta (livros recomeçam do 1 em diagramas)
let plyFor=(n,black)=>{if(base===null)base=n*2+(black?1:0)-(startBlack?1:0);return n*2+(black?1:0)-base-(startBlack?1:0)}
let add=(k,m,o,q)=>{let dup=nos.findIndex(x=>x.pai===k&&x.uci===m.lan);if(dup>=0)return dup;nos.push({san:m.san,uci:m.lan,pai:k,ply:plyOf(k)+1,fen:m.after,i:o.i,f:o.f,...(o.sinal?{sinal:o.sinal}:{}),...(q?{duvida:q}:{})});if(q)duvidas++;return nos.length-1}
let up=(k,ply)=>{while(k>=0&&nos[k].ply>ply)k=nos[k].pai;return k}
let maxErr=opts.maxErros??4,bad=0
for(let t=0;t<toks.length;t++){let o=toks[t]
if(o.t==='abre'){stack.push({cur,expected});continue}
if(o.t==='fecha'){let s=stack.pop();if(s)({cur,expected}=s);continue}
if(o.t==='fim'){if(!stack.length){if(opts.umaPartida)return {nos,erros,duvidas,fim:o.r,ate:o.f,t};expected=null}continue}
if(o.t==='num'){
if(opts.umaPartida&&o.n===1&&!o.negras&&!stack.length&&nos.length>3&&plyOf(cur)>3)return {nos,erros,duvidas,ate:o.i,t}
let ply=plyFor(o.n,o.negras);if(ply===-1&&startBlack&&!nos.length){expected=null;continue}
if(ply<0||ply>plyOf(cur)+(bad?99:0)&&!nos.some(n=>n.ply===ply&&adiante(n.fen,toks,t+1,3)>1)){// número adiante do esperado: não dá para confirmar
expected=null;if(ply>plyOf(cur)&&ply-plyOf(cur)<40)quebrou=true;continue}
let at=up(cur,ply),novaLinha=/(^|\n)\s*$/.test(texto.slice(Math.max(0,o.i-6),o.i))
// Vários pontos da árvore têm esse número: vale aquele em que os próximos lances escritos são legais.
if(ply===0)at=-1;else{let alt=[...nos.keys()].filter(k=>nos[k].ply===ply);if(!alt.length){expected=null;continue}
if(alt.length>1||plyOf(at)!==ply){let main=tronco(nos),nota=k=>adiante(nos[k].fen,toks,t+1,8)*4+(k===at?1:0)+(novaLinha&&!stack.length&&main.has(k)?2:0);at=alt.map(k=>[k,nota(k)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0]}}
cur=at;expected=2-(o.negras?1:0);lastEnd=o.f;ultimo=o.n;continue}
// lance
if(expected===null||expected<=0)continue
// “8. Dg3 / Bg4 seria melhor … 8… Bxf3”: o lance solto depois da quebra é comentário, não a resposta.
if(expected===1&&!toks[t-1]?.negras&&/\n/.test(texto.slice(lastEnd,o.i))&&adianteTem(toks,t,ultimo)){expected=null;continue}
let gap=limpa(texto.slice(lastEnd,o.i)).replace(/\b(ch|best|dis|dbl|mate|e\.?p)\b/g,'');if(expected===1&&(gap.match(/\p{L}/gu)||[]).length>12||gap.length>120){expected=null;continue}
let {c,m:lm}=legal(fenOf(cur)),r=combina(c,o,lm),q=o.remendo?'leitura':''
if(r.length>1){// duas peças servem: vale a que deixa os próximos lances legais
let best=r.map(m=>[m,adiante(m.after,toks,t+1,6,m.color)]).sort((a,b)=>b[1]-a[1]);r=[best[0][0]];if(best[0][1]===best[1][1])q='duas peças'}
if(!r.length){erros.push({i:o.i,f:o.f,txt:texto.slice(o.i,o.f),fen:fenOf(cur),ply:plyOf(cur)});expected=null;bad++;if(!stack.length&&opts.umaPartida&&bad>=maxErr)return {nos,erros,duvidas,quebrou:true,ate:o.f,t};continue}
cur=add(cur,r[0],o,q);expected--;lastEnd=o.f}
return {nos,erros,duvidas,quebrou}}
// O mesmo número volta com reticências antes do número seguinte?
function adianteTem(toks,t,n){let depth=0;for(let k=t+1;k<toks.length&&k<t+60;k++){let o=toks[k];if(o.t==='abre')depth++;else if(o.t==='fecha')depth--;else if(o.t==='num'&&depth<=0){if(o.n===n&&o.negras)return true;if(o.n===n+1&&!o.negras&&o.n>1)return false}}return false}
// Caminho mais comprido a partir da raiz: é a linha principal.
export function tronco(nos){let fundo=nos.map(()=>0);for(let k=nos.length-1;k>=0;k--){fundo[k]++;let p=nos[k].pai;if(p>=0)fundo[p]=Math.max(fundo[p],fundo[k])}
let out=new Set(),k=-1;for(;;){let f=-1;for(let j=0;j<nos.length;j++)if(nos[j].pai===k&&(f<0||fundo[j]>fundo[f]))f=j;if(f<0)return out;out.add(f);k=f}}
// Quantos dos próximos lances escritos continuam legais?
function adiante(fen,toks,t,max,last){let c=new Chess(fen),n=0,depth=0
for(;t<toks.length&&n<max;t++){let o=toks[t];if(o.t==='abre'){depth++;continue}if(o.t==='fecha'){if(!depth)break;depth--;continue}if(depth)continue
if(o.t==='num'){if(o.negras&&c.turn()!=='b'||!o.negras&&c.turn()!=='w')break;continue}if(o.t!=='lance')break
let r=combina(c,o);if(!r.length)break;n++;c.move(r[0])}return n}

// Qual notação o texto usa? Ganha a que deixa mais lances legais nas partidas que começam do lance 1.
export function detecta(paginas){
let txt=paginas.join('\n').slice(0,400000),res=[]
for(let [notacao,lang] of [['desc','en'],...Object.keys(LETRAS).map(l=>['alg',l])]){
let f=fichas(txt,{notacao,lang}),mv=f.filter(x=>x.t==='lance'),num=f.filter(x=>x.t==='num').length,com=mv.filter(x=>x.peca&&x.peca!=='p').length
res.push({notacao,lang,lances:mv.length,num,com})}
let best=res.map(r=>({...r,nota:Math.min(r.num,r.lances)+r.com*.6})).sort((a,b)=>b.nota-a.nota)
// PT, ES e FR dividem letras; o empate se resolve testando partidas de verdade
let top=best.filter(r=>r.nota>best[0].nota*.55).slice(0,4).map(r=>{let g=partidas(txt,r,{limite:12}),ok=g.reduce((s,x)=>s+x.nos.length,0),no=g.reduce((s,x)=>s+x.erros.length,0);return {...r,ok,no}}).sort((a,b)=>(b.ok-b.no*4)-(a.ok-a.no*4)||b.nota-a.nota)
return top[0]?.lances?top[0]:null}
// Partidas completas: começam no lance 1 a partir da posição inicial.
export function partidas(txt,opts,{limite=1e9,min=8}={}){
let toks=fichas(txt,opts),out=[],t=0
while(t<toks.length&&out.length<limite){let o=toks[t]
if(o.t==='num'&&o.n===1&&!o.negras&&toks[t+1]?.t==='lance'&&combina(new Chess(),toks[t+1]).length){
let r=lerLinhas(txt,START,{...opts,fichas:toks.slice(t),umaPartida:true}),plies=r.nos.reduce((m,x)=>Math.max(m,x.ply),0)
if(plies>=min){out.push({...r,i:o.i,plies});t+=Math.max(1,r.t??toks.length);continue}}
t++}
return out}
