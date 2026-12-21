// ---------- Páginas lidas (texto com posição + diagramas) → partidas e exercícios com a cor da conferência.
import {Chess} from 'chess.js'
import {limpaOCR,ocrSujo} from './limpeza.js'
import {LETRAS,START,celula,fichas,lerLinhas,partidas,detecta,tronco} from './notacao.js'

// Itens do pdf.js → linhas na ordem do arquivo.
export function linhasDe(items,view){
let out=[],cur=null
for(let it of items){if(typeof it.str!=='string')continue
let x=it.transform[4],y=view.height-it.transform[5],h=it.height||Math.abs(it.transform[3])||8
if(cur&&it.str&&Math.abs(y-cur.y)>Math.max(h,cur.h)*.6){out.push(cur);cur=null}
if(it.str){if(!cur)cur={s:'',x,y,h,x2:x};else if(x-cur.x2>h*.18&&!/\s$/.test(cur.s)&&!/^\s/.test(it.str))cur.s+=' ';cur.s+=it.str;cur.x2=Math.max(cur.x2,x+(it.width||0));cur.x=Math.min(cur.x,x);if(it.str.trim())cur.h=Math.max(cur.h,h)}
if(it.hasEOL&&cur){out.push(cur);cur=null}}
if(cur)out.push(cur)
return out.filter(l=>l.s.trim()).map(l=>({s:l.s.trim().replace(/\s+/g,' '),x:r1(l.x),y:r1(l.y),x2:r1(l.x2),h:r1(l.h)}))}
const r1=x=>Math.round(x*10)/10
// Há PDF com a camada de texto gravada fora do lugar: metade das letras cai fora da página. Mede o desvio em várias páginas.
export function desvio(pgs){
let xs=[],ys=[],fora=0,n=0,w=0,h=0
for(let p of pgs){w=Math.max(w,p.w);h=Math.max(h,p.h);for(let l of p.linhas){let k=l.s.length;n+=k;if(l.x<-2||l.x2>p.w+2||l.y<-2||l.y>p.h+2)fora+=k;xs.push(l.x,l.x2);ys.push(l.y-l.h,l.y)}}
if(n<300||fora<n*.15)return null
let faixa=a=>{a.sort((x,y)=>x-y);return [a[a.length*.02|0],a[a.length*.98|0]]},[a,b]=faixa(xs),[c,d]=faixa(ys)
if(b-a>w*1.05||d-c>h*1.05)return null
// Página recortada do meio de um A4 ou Carta: usa o recuo exato quando ele bate com o texto.
let dx=(a+b-w)/2,dy=(c+d-h)/2
for(let [W,H] of [[595,842],[612,792]]){let x=(W-w)/2,y=-(H-h)/2;if(Math.abs(x-dx)<14&&Math.abs(y-dy)<24){dx=x;dy=y;break}}
return [r1(dx),r1(dy)]}
// Põe as linhas no lugar; sem desvio, descarta o que está fora da página, como sempre foi.
export const encaixa=(p,d)=>({...p,linhas:d?p.linhas.map(l=>({...l,x:r1(l.x-d[0]),x2:r1(l.x2-d[0]),y:r1(l.y-d[1])})):p.linhas.filter(l=>l.x2>=0&&l.x<=p.w&&l.y>=0&&l.y<=p.h)})
// Partida impressa em duas colunas: “19. …” e “PxC” estão na mesma altura, mas chegam separados. Junta por altura.
// Duas partidas impressas lado a lado, com o mesmo número em cada metade da linha: primeiro a da esquerda, depois a da direita.
const DUAS=/^(\d{1,3}|[SlI]S?|\dS|\d[lI]|II|B) ?\. ?(\S.*?) (\d{1,3}|[SlI]S?|\dS|\d[lI]|II|B) ?\. ?(\S.*)$/
const mesmoN=s=>s.replace(/S/g,'5').replace(/[lI]/g,'1').replace(/B/g,'8')
function ladoALado(L){
let out=[];for(let i=0;i<L.length;){let e=[],d=[],j=i;for(;j<L.length;j++){let m=L[j].s.match(DUAS);if(!m||mesmoN(m[1])!==mesmoN(m[3])||/^[RDTBACP]?[a-h]\d? ?[-x]/.test(m[4])||!celula('1. '+m[2])&&!/ /.test(m[2])||(L[j].s.match(/\p{Ll}{4}/gu)||[]).length)break;e.push({...L[j],s:m[1]+'. '+m[2]});d.push({...L[j],s:m[3]+'. '+m[4]})}
if(e.length>3){// o fim de uma das colunas continua sozinho
out.push(...e);let k=j;for(;k<L.length&&celula(L[k].s);k++)(L[k].x>d[0].x+60?d:out).push(L[k]);out.push(...d);i=k}else{out.push(...L.slice(i,Math.max(j,i+1)));i=Math.max(j,i+1)}}
return out}
function porAltura(L){
let tira=new Set(),junta=new Map(),num=L.filter(l=>/^[\dSlIB]{1,3} ?\./.test(l.s)&&celula(l.s)&&!/ [\p{Lu}0]\S* [\p{Lu}0]/u.test(l.s.replace(/ ?\(.*/,'')))
if(num.length)for(let l of L){if(/^[\dSlIB]{1,3} ?\./.test(l.s)||!celula(l.s)||/^\S+ \S+$/.test(l.s))continue
let n=num.filter(n=>n!==l&&!junta.has(n)&&n.x2<=l.x+2&&Math.abs(n.y-l.y)<Math.min(n.h,l.h)*.6).sort((a,b)=>b.x-a.x)[0];if(n){junta.set(n,l);tira.add(l)}}
return L.filter(l=>!tira.has(l)).map(l=>junta.has(l)?{...l,s:l.s+' '+junta.get(l).s,x2:junta.get(l).x2}:l)}
// Enfeite de página que o OCR leu como letras: quase nada ali é palavra.
const enfeite=s=>{let l=(s.match(/[\p{L}\d]/gu)||[]).length,k=s.replace(/\s/g,'').length;return k>3&&l<k*.45&&!/\d ?\./.test(s)&&!/[♔-♟+#]/.test(s)}

const ROT=/(?:exercise|example|problem|diagram|diag\.?|position|no\.|nº|n\.º|ejercicio|ejemplo|problema|dia?gr?ama|exerc[ií]cio|exemplo|testes?|tests?|aufgabe|задача|диаграмма|пример|№)\s*(\d{1,4})/i
// Cabeçalho, rodapé e número de página se repetem; tiramos do texto corrido.
function repetidas(pgs,sujo){let n=new Map(),key=s=>{let k=s.toLowerCase().replace(/\d+/g,'#').replace(/[^\p{L}#]+/gu,' ').trim();return /[~_"^]{2}|[~_]/.test(s)?(k.match(/\p{L}{3,}/gu)||[]).join(' ')||k:k}
for(let p of pgs)for(let l of pontas(p)){let k=key(l.s);n.set(k,(n.get(k)||0)+1)}
let min=Math.max(3,pgs.length*.08);return l=>{let k=key(l.s);return /^[{[(]?#[)\]}]?$/.test(l.s.replace(/\d+/g,'#'))||/^#?$/.test(k)||k&&n.get(k)>=(sujo&&k.includes('#')&&/\p{L}{4}/u.test(k)&&!/[.!?]/.test(l.s)?4:min)&&!ROT.test(l.s)&&!celula(l.s)}}
const pontas=p=>[...p.linhas].sort((a,b)=>a.y-b.y).filter((l,i,a)=>i<2||i>a.length-3)

// Texto corrido do livro, com a página de cada trecho e o lugar de cada diagrama.
// Letra de fonte especial que o PDF não traduz: nunca aparece na leitura.
const ILEGIVEL=/[\u0000-\u0008\u000b-\u001f\u007f\ue000-\uf8ff\ufffd]/g
const semLixo=l=>{let n=(l.s.match(ILEGIVEL)||[]).length;if(!n)return l;let s=l.s.replace(ILEGIVEL,' ').replace(/ {2,}/g,' ').trim();return n>1&&n>s.length*.1||!/\p{L}{2}/u.test(s)?null:{...l,s}}
// “l.Bd4”, “1.Tdl”, “Dhl+”: a letra l impressa no lugar do 1, só onde há lance.
const numeroSujo=s=>s.replace(/(^|[^\p{L}\d])([l\d]?[lB\d])(?= ?\.{1,3} ?(?:[KQRBNDTCSLF][a-h1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8](?!\d)|O-O))/gu,(m,a,n)=>/\d/.test(n)&&/[lB]/.test(n)?a+n.replace(/l/g,'1').replace('B','8'):m)
const umPorEle=s=>numeroSujo(s).replace(/(^|[^\p{L}\d])l(?=\.{1,3} ?(?:[KQRBNDTCSLF][a-h]?[1-8]?x?)?[a-h]x?[1-8l])/gu,'$11').replace(/(\d\.{1,3} ?(?:[KQRBNDTCSLF][a-h]?x?|[a-h]x)?[a-h])l(?!\p{L})/gu,'$11').replace(/((?:^|[\s(])[KQRBNDTCSLF][a-h]?x?[a-h])l(?=[+#!?])/g,'$11')
// Tabuleiro em fonte de xadrez que entrou como texto (livro lido por versão antiga): pilha de linhas iguais sem palavra nem lance.
const semPalavra=s=>!/\p{Ll}{3}|\p{Lu}\p{Ll}{2}|\p{Lu}{4}|^\d{1,4}$/u.test(s)&&!celula(s)&&!/\d ?\.{1,3} ?\S/.test(s.replace(/[\u0000-\u001f]/g,'x').replace(/^[+,\-./\d]+$/,''))
function semGlifos(linhas){
let fora=new Set(),grupo=[],fecha=()=>{if(grupo.length>6&&grupo.some(k=>/[\u0001-\u0008\u000b-\u001f\ue000-\uf8ff]|[+*&%"!#]{2}|[à-ÿ]{4}/.test(linhas[k].s)))for(let k of grupo)fora.add(k);grupo=[]}
linhas.forEach((l,k)=>{if(semPalavra(l.s)&&(!grupo.length||Math.abs(linhas[grupo[0]].h-l.h)<1))grupo.push(k);else{fecha();if(semPalavra(l.s))grupo.push(k)}});fecha()
// A última fileira pode vir colada na legenda: “/èéêëìíîï)Diagrama 23”.
return linhas.filter((l,k)=>!fora.has(k)&&!/^[^\p{L}\d\s]?[à-ÿ]{5,}\S{0,2}$/u.test(l.s)).map(l=>{let m=l.s.match(/^([^\s]*[^\p{L}\d\s(“"«[¿¡][^\s]*?) ?((?:teste?|dia?gr?ama|diagram|диаграмма)\s*\d.*)$/iu);return m&&m[1].length>5?{...l,s:m[2]}:l})}
export function montaTexto(pgs,sujo){
if(!sujo)pgs=pgs.map(p=>({...p,linhas:semGlifos(p.linhas)}))
pgs=pgs.map(p=>({...p,linhas:p.linhas.map(semLixo).filter(Boolean).map(l=>/l|\dB/.test(l.s)?{...l,s:umPorEle(l.s)}:l)}))
if(sujo)pgs=pgs.map(p=>({...p,linhas:p.linhas.filter(l=>!enfeite(l.s)).map(l=>({...l,s:limpaOCR(l.s)}))}))
let rep=repetidas(pgs,sujo),s='',marcas=[],diags=[],pars=[],tits=[],med=mediana(pgs.flatMap(p=>p.linhas.map(l=>l.h)))
for(let p of pgs){marcas.push({i:s.length,n:p.n});let ends=new Set(pontas(p)),L=ladoALado(porAltura(p.linhas.filter(l=>!(ends.has(l)&&rep(l)))))
let D=(p.diags||[]).map((d,k)=>({...d,pag:p.n,k,acima:'',abaixo:'',leg:''})),put=new Map()
// legenda: linha junto da borda de cima ou de baixo, na mesma coluna, dada ao diagrama mais próximo
for(let l of p.linhas){let best=null;for(let d of D){if(l.x>d.x+d.w||l.x2<d.x)continue;let up=d.y-l.y,down=l.y-l.h*.6-(d.y+d.h),g=up>-4?up:down>-l.h*.8?down:99;if(g<60&&(!best||g<best.g))best={d,g,up:up>-4}}if(best){best.d[best.up?'acima':'abaixo']+=l.s+'\n';if(l.x2-l.x<best.d.w*1.7)best.d.leg+=l.s+'\n'}}
for(let d of D){let mid=d.x+d.w/2,j=L.findIndex(l=>l.y>d.y+d.h*.5&&l.x<d.x+d.w&&l.x2>d.x);if(j<0)j=L.findIndex(l=>l.y>d.y+d.h*.5&&Math.abs((l.x+l.x2)/2-mid)<d.w*2);if(j<0)j=L.length;put.set(j,[...put.get(j)||[],d])}
let junto=false;for(let j=0;j<=L.length;j++){for(let d of (put.get(j)||[]).sort((a,b)=>a.y-b.y||a.x-b.x)){d.i=s.length;diags.push(d)}
if(L[j]){
let ln=L[j],near=D.filter(d=>!d.fonte&&ln.y>=d.y&&ln.y<=d.y+d.h*1.65)
if(near.some(d=>ln.y<=d.y+d.h))near=near.filter(d=>ln.y<=d.y+d.h)
if(near.length>1)near=near.filter(d=>ln.x<d.x+d.w&&ln.x2>d.x)
if(near.length===1)(near[0].prose??=[]).push({i:s.length,f:s.length+ln.s.length})
let line=L[j],owners=D.filter(d=>line.y>=d.y+d.h-2&&line.y<=d.y+d.h+Math.max(60,d.h)&&line.x<d.x+d.w&&line.x2>d.x)
for(let d of D)if(d.i!=null&&d.stop==null&&(owners.length!==1||owners[0]!==d))d.stop=s.length
let x=L[j].s;if(!junto&&novoParagrafo(L,j))pars.push(s.length);junto=/[a-zà-ÿа-я]-$/.test(x)&&/^[a-zà-ÿа-я]/.test(L[j+1]?.s||'');if(!junto&&!(sujo&&/\p{Ll}/u.test(x)&&(/(?:\S+\s+){6}/.test(x)||/^(?:O|A|As|Os|Um|Uma|Este|Esta|É|E)\s.+\s(?:deve[m]?|permite|e|é|foi|com|para|que)\s/i.test(x)))&&(!/^\p{Ll}/u.test(L[j+1]?.s||'')||!sujo&&L[j].h>med*1.2&&Math.abs(L[j+1].h-L[j].h)<.6)&&!(sujo&&(/^\p{Ll}/u.test(x)||/[~_]/.test(x)||/,/.test(x)&&/(?:\S+ ){7}/.test(x)))&&!(/[.,;]$/.test(x)&&/(?:\S+ ){4}/.test(x))&&x.length<90&&/\p{L}{3}/u.test(x)&&(L[j].h>med*1.2||!/\p{Ll}/u.test(x)&&(x.match(/\p{Lu}/gu)||[]).length>7))tits.push([s.length,s.length+x.length]);s+=junto?x.slice(0,-1):x+'\n'}}}
return {s,marcas,diags,pars,tits}}
const mediana=a=>a.sort((x,y)=>x-y)[a.length>>1]||10
// Recuo, espaço maior, letra de outro tamanho ou linha anterior curta terminada em ponto.
function novoParagrafo(L,j){let b=L[j],a=L[j-1];if(!a)return /^[\p{Lu}\d“"«¿¡]/u.test(b.s);let h=Math.max(a.h,b.h),fim=/[.!?:…»”")]$/.test(a.s)
if(b.y<a.y-h)return fim&&/^[^\p{Ll}]/u.test(b.s)
if(b.y-a.y>h*2.1||Math.abs(a.h-b.h)>h*.18)return true
let dir=a.x2;for(let l of L)if(Math.abs(l.x-a.x)<a.h*4)dir=Math.max(dir,l.x2)
return b.x-a.x>b.h*.7&&b.x-a.x<b.h*6&&fim||fim&&a.x2<dir-a.h*4}
export const paginaDe=(marcas,i)=>{let n=marcas[0]?.n||1;for(let m of marcas){if(m.i>i)break;n=m.n}return n}

const VEZ={w:/juega(?:n)? (?:(?:el|las) )?blanc[oa]s?\b|(?:joga|jogam) (?:o |as )?branc[oa]s?\b|(?:o )?branco joga\b|white (?:plays|moves|to play|to move)|белые (?:играют|ходят)|играют белые|white to (?:move|play)|white (?:moves|plays)|(?:juegan?|mueven) (?:las )?blancas|blancas juegan|(?:as )?brancas (?:jogam|a jogar)|jogam (?:as )?brancas|weiß am zug|weiss am zug|les blancs jouent|trait aux blancs|ход белых|белые начинают/i,b:/juega(?:n)? (?:(?:el|las) )?negr[oa]s?\b|(?:joga|jogam) (?:o |as )?pret[oa]s?\b|(?:o )?preto joga\b|ч[её]рные (?:играют|ходят)|играют ч[её]рные|black to (?:move|play)|black (?:moves|plays)\b|(?:juegan?|mueven) (?:las )?negras|negras juegan|(?:as )?pretas (?:jogam|a jogar)|jogam (?:as )?pretas|schwarz am zug|les noirs jouent|trait aux noirs|ход ч[её]рных|ч[её]рные начинают/i}
const MATE=/mates? in (\w+)|mate en (\w+)|mate em (\w+)|matt in (\w+)|mat en (\w+)|мат в (\w+)|mates in (\w+) moves/i,NUM={one:1,two:2,three:3,four:4,five:5,un:1,una:1,um:1,dos:2,dois:2,tres:3,'três':3,quatro:4,cuatro:4,cinco:5,zwei:2,drei:3,vier:4,deux:2,trois:3,quatre:4}
export function mateEm(s){let m=s.match(MATE);if(!m)return 0;let x=m.slice(1).find(Boolean).toLowerCase();return +x||NUM[x]||0}

// Posição possível? Devolve os motivos quando não é.
export function problemas(placement,turn='w'){
let out=[],g=placement.split('/').map(r=>r.replace(/\d/g,n=>'.'.repeat(+n))),all=g.join(''),n=c=>all.split(c).length-1
if(g.length!==8||g.some(r=>r.length!==8))return ['tabuleiro']
if(n('K')!==1||n('k')!==1)out.push('reis')
if(/[pP]/.test(g[0]+g[7]))out.push('peao')
for(let [p,o] of [['P','NBRQ'],['p','nbrq']]){let extra=[...o].reduce((s,c)=>s+Math.max(0,n(c)-(/q/i.test(c)?1:2)),0);if(n(p)>8||extra>8-n(p))out.push('muitas')}
if(!out.length){try{let c=new Chess(placement+' '+turn+' - - 0 1');let o=turn==='w'?'b':'w',k=c.findPiece({type:'k',color:o})[0];if(c.isAttacked(k,turn))out.push('xeque')}catch{out.push('posicao')}}
return out}
// O diagrama não traz o roque: vale quando rei e torre estão na casa inicial.
export function fenDe(placement,turn){let g=placement.split('/').map(r=>r.replace(/\d/g,n=>'.'.repeat(+n))),c='';if(g[7][4]==='K'){if(g[7][7]==='R')c+='K';if(g[7][0]==='R')c+='Q'}if(g[0][4]==='k'){if(g[0][7]==='r')c+='k';if(g[0][0]==='r')c+='q'}return placement+' '+turn+' '+(c||'-')+' - 0 1'}

const linhaDe=nos=>[...tronco(nos)].sort((a,b)=>nos[a].ply-nos[b].ply)
const principal=nos=>[...tronco(nos)].sort((a,b)=>nos[a].ply-nos[b].ply).map(k=>nos[k])
// Entre vários primeiros lances citados, vale o que o autor elogia; o marcado com “?” só se não houver outro.
const valor=n=>/^\?/.test(n.sinal||'')?0:/^!/.test(n.sinal||'')?2:1
function linhaEx(nos){let top=Math.max(...nos.filter(n=>n.pai<0).map(valor));return linhaDe(nos.map(n=>n.pai<0&&valor(n)<top?{...n,pai:-9}:n))}
// Tenta rodar a solução impressa a partir do diagrama, com cada lado a jogar.
export function resolve(placement,texto,opts,turn,certa){
let best=null,toks=fichas(texto,opts);if(!toks.some(t=>t.t==='lance'))return null
for(let v of turn?[turn]:['w','b']){if(problemas(placement,v).length)continue
// Tabuleiro certo (veio da fonte): procura o primeiro “1.” do lado que joga, mesmo depois de outro lance citado.
let k=toks.findIndex(t=>t.t==='num'&&(!certa||t.n===1&&!!t.negras===(v==='b')));if(k<0)continue
// “1...” com as pretas; “1.” com as brancas. Sem número que sirva, não há prova.
let f=toks[k];if(v==='b'&&!f.negras||v==='w'&&f.negras)continue
let r=lerLinhas(texto,fenDe(placement,v),{...opts,fichas:toks.slice(k)}),linha=certa?linhaEx(r.nos).map(k=>r.nos[k]):principal(r.nos),cedo=r.erros.filter(e=>e.ply<linha.length&&e.ply<6).length;if(certa&&linha.length>=cedo)cedo=0
let nota=linha.length*2+r.nos.length-r.erros.length*2-cedo*3
if(!best||nota>best.nota)best={...r,vez:v,linha,cedo,nota}}
return best?.linha.length?best:null}

// Posição corrigida pela pessoa: a solução impressa é testada de novo a partir dela.
export function confere({placement,vez,sol,opt,serie,idioma}){
if(serie){
let line=printedLine(placement,vez,sol,idioma)
return line?{...line,motivos:['motorPendente']}:null}
let r=resolve(placement,sol,{notacao:opt.notacao,lang:opt.lang},vez);if(!r)return null
return {nos:comenta(r.nos,sol).map(({i,f,ecos,...n})=>n),main:linhaDe(r.nos),motivos:[...r.cedo?['ilegal']:[],...r.duvidas?['leitura']:[],...r.linha.length<2&&!/#/.test(r.linha[0].san)?['curta']:[]]}}

// Erro num comentário não invalida a partida; erro na ponta da linha principal, sim.
function juizo(g){let m=principal(g.nos),e=g.erros.find(x=>!x.outra&&x.ply>=m.length),d=m.some(x=>x.duvida);return {linha:m.length,sinal:e||d?'amarelo':'verde',motivos:[...e?['ilegal']:[],...d?['leitura']:[]],falha:e?.txt}}
// Diagrama borrado: compara com as posições das partidas impressas por perto. Casa cega só combina com peça preta.
// Aceita até 4 casas diferentes, só as duvidosas (ou até 2 lidas com certeza, se a imagem tem casas cegas), e só se nenhuma outra posição empatar.
// Diagrama de variante não é borrão: se a posição depois de um lance legal combina igual ou melhor, não mexe.
const abre=p=>p.split(' ')[0].replace(/\d/g,n=>'.'.repeat(+n)).replace(/\//g,''),casaN=s=>(8-s[1])*8+s.charCodeAt(0)-97
function quaseIgual(d,jogos){
let lido=abre(d.placement),cega=new Set((d.cegas||[]).map(casaN)),duvida=new Set((d.duvidosas||[]).map(casaN)),lista=new Map()
if((lido.match(/[a-z]/gi)||[]).length<8)return null
let erros=fen=>{let a=abre(fen),e=0,f=0;for(let i=0;i<64;i++)if(cega.has(i)?!/[a-z]/.test(a[i]):a[i]!==lido[i]){e++;if(cega.has(i)||!duvida.has(i))f++}return [e,f]}
for(let g of jogos)for(let [j,n] of g.nos.entries()){if(Math.abs(n.i-d.i)>7000)continue
let p=n.fen.split(' ')[0],[e,f]=erros(p);if(e<=4&&(!lista.has(p)||lista.get(p).e>e))lista.set(p,{g,j,e,f})}
let o=[...lista.values()].sort((a,b)=>a.e-b.e),v=o[0];if(!v||v.f>(cega.size>1?2:0)||o[1]?.e===v.e)return null
// A mesma peça some de uma casa e aparece em outra: ela andou, não borrou.
let a=abre(v.g.nos[v.j].fen),some=[],surge=[];for(let i=0;i<64;i++)if(!cega.has(i)&&a[i]!==lido[i]){some.push(a[i]);surge.push(lido[i])}
if(some.some(c=>c!=='.'&&surge.includes(c)&&some.includes('.')))return null
if(v.e)for(let m of new Chess(v.g.nos[v.j].fen).moves({verbose:true}))if(erros(m.after)[0]<=v.e)return null
return v}
// Monta tudo. ctx.anterior evita refazer quando só uma página nova chegou.
export function sideText(s){
let a=VEZ.w.test(s),b=VEZ.b.test(s)
return a===b?null:a?'w':'b'
}
function blockTurns(pgs){
let turn=null,byPage=new Map()
for(let p of pgs){
let s=p.linhas.map(l=>l.s).join(' ').replace(/\s+/g,' ')
if(!p.diags?.length||/(?:soluciones|soluções|solutions|решения|ejercicios|exercises|exercícios|упражнения)\s*[:.]/iu.test(s))turn=null
let m=s.match(/(?:en todos los casos|em todos os casos|in (?:all|every) (?:cases?|positions?|diagrams?)|во всех (?:случаях|позициях|диаграммах))[^.!?]{0,110}/iu)
if(m)turn=sideText(m[0])
else if(p.linhas.some(l=>/^\d+(?:\s+\d+)+$/.test(l.s))&&sideText(s))turn=sideText(s)
else if(!p.linhas.some(l=>/^\d+(?:\s+\d+)+$/.test(l.s)))turn=null
if(turn)byPage.set(p.n,turn)}
return byPage}
export function uniqueSide(board,turn,read){
let legal=[]
for(let c of turn?[turn]:['w','b']){
if(problemas(board,c).length)continue
let r=read(fenDe(board,c),c)
if(r)legal.push({...r,vez:c})}
return legal.length===1?legal[0]:legal.length?{ambigua:true}:null}
// Os números da grade são linhas de texto separadas das imagens no PDF.
function numberedKeys(pgs){
let pending=new Map(),keys=new Map(),active=null,last=0
for(let p of pgs){
let rows=[]
for(let [k,d] of (p.diags||[]).entries()){
let row=rows.find(r=>Math.abs(r.y-d.y)<d.h*.28)
if(!row)rows.push(row={y:d.y,h:d.h,items:[]})
row.items.push({...d,id:'d'+p.n+'.'+k})}
let labels=p.linhas.filter(l=>/^\s*\d{1,4}(?:\s+\d{1,4})*\s*$/.test(l.s))
for(let row of rows.sort((a,b)=>a.y-b.y)){
let items=row.items.sort((a,b)=>a.x-b.x)
let lines=labels.filter(l=>l.y>=row.y-row.h*.22&&l.y<=row.y+row.h*1.18&&l.x<=items.at(-1).x+items.at(-1).w&&l.x2>=items[0].x-row.h*.2)
let best=lines.filter(l=>l.s.trim().split(/\s+/).length===items.length).sort((a,b)=>Math.min(Math.abs(a.y-row.y),Math.abs(a.y-row.y-row.h))-Math.min(Math.abs(b.y-row.y),Math.abs(b.y-row.y-row.h)))[0]
let chosen=best?[best]:lines.length===items.length?lines.sort((a,b)=>a.x-b.x):[]
if(!chosen.length)continue
let nums=chosen.flatMap(l=>l.s.trim().split(/\s+/).map(Number))
if(nums.some((n,i)=>!n||i&&n!==nums[i-1]+1))continue
labels=labels.filter(l=>!chosen.includes(l))
active=null
if(nums[0]<=last)pending=new Map()
items.forEach((d,i)=>pending.set(nums[i],d.id));last=nums.at(-1)}
for(let l of p.linhas){
let s=l.s.trim()
if(/^(?:soluciones|soluções|solutions|решения)\s*[:.]?$/iu.test(s)){
active=pending;pending=new Map();last=0;continue}
if(!active)continue
let m=s.match(/^(\d{1,4})[.)]\s*(.+)$/)
if(!m){if(/^[^\d]{2,}:$/.test(s))active=null;continue}
let n=+m[1],id=active.get(n)
if(id){keys.set(id,{n,txt:m[2],pag:p.n});active.delete(n)}
}}
return keys}
export function printedLine(board,turn,txt,lang,issue={}){
let pieces=LETRAS[lang]||LETRAS.en
let tokens=txt.replace(/\([^()]*\)/g,' ').replace(/\d+\s*(?:…|\.(?:\.\.)?)/g,' ').trim().split(/[\s,;]+/).filter(Boolean)
if(!tokens.length)return null
return uniqueSide(board,turn,(fen,c)=>{
let game=new Chess(fen),nos=[]
for(let raw of tokens){
let key=Object.keys(pieces).find(k=>raw.startsWith(k))
raw=raw.replace('×','x')
let san=(key?pieces[key].toUpperCase()+raw.slice(key.length):raw).replace(/\+\+$/,'#')
let options=game.moves({verbose:true}).filter(m=>{
let code=m.san
if(!/[+#]$/.test(san))code=code.replace(/[+#]$/,'')
return code===san||code.replace(/^([RNBQ])[a-h1-8](?=x?[a-h][1-8])/,'$1')===san})
if(options.length!==1){
if(!issue.at||issue.at<nos.length+1)Object.assign(issue,{at:nos.length+1,raw,reason:options.length?'origem':'impossivel'})
return null}
let move=options[0]
game.move(move.san)
nos.push({san:move.san,uci:move.lan,fen:game.fen(),pai:nos.length-1,ply:(c==='b'?1:0)+nos.length})}
return {fen,nos,main:nos.map((_,i)=>i)}
})}
// Uma sequência contínua pertence somente ao tabuleiro vizinho. Mantém índices no texto.
const moveWord=/(?:Кр|[A-ZКФЛС])?[a-h1-8]?[x×]?[a-h][1-8](?:=[A-Z])?[+#]{0,2}(?![\p{L}\d])/gu
export function readProse(board,turn,s,lang){
let clean=s.replace(/\([^()]*\)/g,m=>' '.repeat(m.length))
let words=[...clean.matchAll(moveWord)]
let groups=[]
for(let m of words){
let g=groups.at(-1),prev=g?.at(-1)
if(!prev||!/^[\s,;:.!?]*(?:(?:y|e|and|и)\s+|(?:\d+\s*\.{1,3}\s*))?$/.test(clean.slice(prev.index+prev[0].length,m.index)))groups.push(g=[])
g.push(m)}
let found=[]
for(let g of groups){
if(g.length<2)continue
let first=g[0].index,end=g.at(-1).index+g.at(-1)[0].length
let prior=clean.slice(0,first),n=prior.match(/(\d+)\s*\.\s*$/)
if(!n&&!/\d+\s*(?:…|\.\.\.)\s*$/.test(prior)&&!/\d+\s*\./.test(clean.slice(first,end)))continue
if(/(?:\bsi|\bse|\bif|если)\s*(?:\d+\.)?\s*$/iu.test(prior))continue
let prefix=[]
if(n&&+n[1]>1){
let prev=groups[groups.indexOf(g)-1]
if(prev?.length===2&&first-prev.at(-1).index<180)prefix=prev}
let black=/\d+\s*(?:…|\.\.\.)\s*$/.test(prior)
if(black&&turn==='w')continue
let all=prefix.concat(g),r=printedLine(board,black?'b':turn,all.map(m=>m[0]).join(' '),lang)
if(!r||r.ambigua)continue
r.nos.forEach((node,k)=>Object.assign(node,{i:all[k].index,f:all[k].index+all[k][0].length}))
for(let m of s.slice(first,end).matchAll(/\((?:[^()]*?\s)?(?:si|se|if|если)\s+([^()]+)\)/giu)){
let pos=first+m.index,at=r.nos.slice(0,all.length).findLastIndex(node=>node.f<=pos)
if(at<0)continue
let base=at?r.nos[at-1].fen:r.fen,body=m[1],offset=pos+m[0].indexOf(body)
let branch=printedLine(base.split(' ')[0],base.split(' ')[1],body,lang),tokens=[...body.matchAll(moveWord)]
if(!branch||tokens.length!==branch.nos.length)continue
let game=new Chess(base),parent=at-1,extra=[]
for(let [i,node] of branch.nos.entries()){
let move=game.moves({verbose:true}).find(a=>a.lan===node.uci)
if(!move)break
game.move(move.san)
let start=offset+tokens[i].index
extra.push({...node,fen:game.fen(),pai:parent,i:start,f:start+tokens[i][0].length,ply:r.nos[at].ply+i})
parent=r.nos.length+extra.length-1}
if(extra.length===tokens.length)r.nos.push(...extra)}
found.push({...r,sol:s.slice(all[0].index,end)})}
return found.length===1?found[0]:null}
export function estrutura(pgs,opt={}){
let keys=numberedKeys(pgs)
let turns=blockTurns(pgs)
let cru=pgs.slice(0,400).map(p=>p.linhas.map(l=>l.s).join('\n')).join('\n'),sujo=(!opt.lang||opt.lang==='pt')&&ocrSujo(cru),T=montaTexto(pgs,sujo),not=opt.notacao?{notacao:opt.notacao,lang:opt.lang}:detecta(amostra(T.s))||{notacao:'alg',lang:'en'},opts={notacao:not.notacao,lang:not.lang,glifos:opt.glifos}
let jogos=partidas(T.s,opts).map((g,k)=>{let pag=paginaDe(T.marcas,g.i),before=T.s.slice(Math.max(0,g.i-260),g.i).split('\n').map(x=>x.trim()).filter(Boolean).slice(-3)
return {id:'p'+g.i,tipo:'partida',pag,i:g.i,ate:g.ate??g.nos.at(-1).f,fen:START,nos:comenta(g.nos,T.s,g.ate),titulo:titulo(before),ruins:g.erros.map(({i,f,outra})=>({i,f,...(outra?{outra}:{})})),erros:g.erros.filter(e=>!e.outra).length,outras:g.erros.filter(e=>e.outra).length,pulados:g.pulados||0,fim:g.fim,...juizo(g)}})
let porPos=new Map();for(let g of jogos)for(let [j,n] of g.nos.entries()){let k=n.fen.split(' ')[0];if(!porPos.has(k))porPos.set(k,{g,j})}
let testes=enunciados(T.s),sols=solucoes(T.s),out=[]
let answers=[...T.s.matchAll(/(?:^|\n)[ \t]*(?:soluciones|soluções|solutions|answers|respuestas|respostas|решения|ответы)[ \t]*[:.]?[ \t]*(?=\n)/giu)].map(m=>m.index)
for(let [q,d] of T.diags.entries()){
let next=T.diags[q+1]?.i??T.s.length,prev=T.diags[q-1]?.i??0,ate=Math.min(next,d.i+5000),antes=T.s.slice(Math.max(prev,d.i-260),d.i),depois=T.s.slice(d.i,ate),perto=(d.acima+d.abaixo).trim()||antes.slice(-160)+'\n'+depois.slice(0,220)
let it={id:'d'+d.pag+'.'+d.k,tipo:'exercicio',pag:d.pag,i:d.i,placement:d.placement,caixa:[d.x,d.y,d.w,d.h],conf:d.conf,...(d.fonte?{fonte:1}:{}),duvidosas:d.duvidosas||[],motivos:[]}
let w=VEZ.w.exec(perto),b=VEZ.b.exec(perto),dito=w&&!b?'w':b&&!w?'b':w&&b?(w.index<b.index?'w':'b'):null
it.rotulo=rotulo(d.leg,'')||rotulo(d.acima,d.abaixo)||(d.acima||d.abaixo?0:rotulo(antes,depois))
let eh=w=>!!it.rotulo&&new RegExp(w+'\\s*'+it.rotulo+'(?!\\d)','i').test(d.leg||d.acima+d.abaixo),eTeste=eh('teste?s?'),eDiag=eh('dia?gr?ama?'),ditos=eTeste?testes.t.get(it.rotulo)||[]:eDiag?testes.d.get(it.rotulo)||[]:[];if(eTeste)it.teste=1
let vl=d.leg&&[VEZ.w.test(d.leg),VEZ.b.test(d.leg)];if(vl&&vl[0]!==vl[1])dito=vl[0]?'w':'b';else if(eTeste){dito=null;for(let x of ditos.slice(0,1)){let c=x.txt.slice(0,220),a=VEZ.w.exec(c),e=VEZ.b.exec(c);if(a||e){dito=a&&(!e||a.index<e.index)?'w':'b';break}}}
if(!eTeste)dito=sideText(d.leg)||turns.get(d.pag)||sideText(perto)
let key=keys.get(it.id)
if(key&&d.placement){
let issue={},color=sideText(d.leg)||turns.get(d.pag),result=printedLine(d.placement,color,key.txt,opts.lang,issue)
Object.assign(it,{rotulo:key.n,serie:1,idioma:opts.lang,teste:1,sol:key.txt,pagSol:key.pag,sinal:'amarelo',contexto:2})
if(result&&!result.ambigua){
Object.assign(it,result);it.motivos.push(it.duvidosas.length?'casas':'motorPendente')
}else{
it.vez=result?.ambigua?null:color||'w';it.fen=fenDe(d.placement,it.vez||"w")
it.falha=issue.raw;it.motivos.push(result?.ambigua?'ambigua':issue.reason||'ilegal')}
out.push(it);continue}
if(!d.fonte&&d.prose?.length&&d.placement&&!eTeste&&opts.notacao==='alg'){
let start=d.prose[0].i,end=d.prose.at(-1).f,excerpt=T.s.slice(start,end)
if(!d.prose.some((a,i)=>i&&a.i>d.prose[i-1].f+2)&&!/(?:soluciones|soluções|solutions|решения|testes?|ejercicios)\s*:/iu.test(excerpt)){
let line=readProse(d.placement,sideText(d.leg)||turns.get(d.pag)||sideText(excerpt),excerpt,opts.lang)
if(line&&!it.duvidosas.length){
Object.assign(it,line,{contexto:2,de:start,linha:line.main.length,pagSol:d.pag,sinal:'verde',prova:'solucao',prosa:1})
out.push(it);continue}
if(/\d+\s*\.\s*\p{L}/u.test(excerpt))d.noLoose=true}}
let vistos=d.placement&&porPos.get(d.placement)
if(!vistos&&d.placement&&!d.fonte&&(d.cegas?.length||d.duvidosas?.length)){vistos=quaseIgual(d,jogos);if(vistos){it.lido=d.placement;it.placement=vistos.g.nos[vistos.j].fen.split(' ')[0];it.duvidosas=[]}}
if(vistos){// o diagrama é a posição de uma partida do livro: leitura provada
let {g,j}=vistos;Object.assign(it,{tipo:'posicao',fen:g.nos[j].fen,partida:g.id,no:j,sinal:'verde',prova:'partida'});out.push(it);continue}
let ruim=d.placement?problemas(d.placement,dito||'w'):['tabuleiro'];if(ruim.includes('xeque')&&!dito&&!problemas(d.placement,'b').length)ruim=[],dito='b'
it.mate=mateEm(perto)
if(ruim.length){it.sinal='vermelho';it.motivos=ruim;it.fen=d.placement?d.placement+' '+(dito||'w')+' - - 0 1':null;it.texto=trecho(depois);out.push(it);continue}
// No teste, a resposta é o trecho do fim do livro; o enunciado só entra se for o único.
if(eTeste&&ditos.length>1)ditos=ditos.slice(1)
// O gabarito numerado pode estar em outra página. O enunciado nunca é gabarito.
let local=T.s.slice(d.i,Math.min(ate,d.stop??Infinity,T.marcas.find(m=>m.n>d.pag)?.i??Infinity)).split(/\b(?:testes?|tests?|ejercicios?|exercises?|задачи)\b/iu)[0]
let cand=eTeste?ditos.filter(s=>s.i>d.i&&testes.t.get(it.rotulo)?.length>1):[]
// “Exercise 5” no diagrama e “5. 1. Kd4” sob o próximo título de soluções. O lance ainda tem de ser legal.
if(it.rotulo&&!eTeste&&!eDiag){let k=answers.findIndex(i=>i>d.i);if(k>=0)for(let s of sols.get(it.rotulo)||[])if(s.i>answers[k]&&s.i<(answers[k+1]??Infinity))cand.push(s)}
cand.sort((a,b)=>(a.i<d.i)-(b.i<d.i)||Math.abs(a.i-d.i)-Math.abs(b.i-d.i))
let r=null,onde=null;for(let s of cand.slice(0,eTeste||eDiag?6:4)){let x=resolve(d.placement,s.txt,opts,dito,eTeste&&d.fonte);if(x&&!x.cedo&&(!r||x.nota>r.nota)){r=x;onde=s}}
if(!r){r=eTeste||d.noLoose?null:resolve(d.placement,local,opts,dito);onde={i:d.i,txt:local}}
if(r){
let end=onde.i+r.nos.at(-1).f,ctx=T.s.slice(Math.max(0,onde.i-20),end)
let refs=[...ctx.matchAll(/\b(diagrama?|teste?|диаграмма)\s+(\d+)/giu)]
if(refs.some(m=>+m[2]!==it.rotulo||/^t/i.test(m[1])!==eTeste)||r.nos.some(n=>/[x×]/i.test(onde.txt.slice(n.i,n.f))&&!n.san.includes('x')))r=null
else it.contexto=2
}
if(r){it.vez=r.vez;it.fen=fenDe(d.placement,r.vez);it.de=onde.i;it.nos=comenta(r.nos,onde.txt);it.main=eTeste&&d.fonte?linhaEx(r.nos):linhaDe(r.nos);it.linha=r.linha.length;it.pagSol=paginaDe(T.marcas,onde.i+r.nos[0].i);it.erros=r.erros.length;it.falha=r.erros[0]?.txt
if(r.cedo)it.motivos.push('ilegal');if(r.duvidas)it.motivos.push('leitura');if(eTeste&&valor(r.linha[0])===0)it.motivos.push('pergunta');else if(r.linha.length<2&&!/#/.test(r.linha[0].san)&&!(eTeste&&d.fonte&&onde.i>d.i))it.motivos.push('curta')}
else{it.vez=dito||'w';it.fen=fenDe(d.placement,it.vez);it.motivos.push('semSolucao');if(!dito)it.motivos.push('vez')}
if(it.duvidosas.length)it.motivos.push('casas');it.sinal=it.motivos.length?'amarelo':'verde';if(!it.motivos.length)it.prova='solucao'
it.sol=(onde?.txt||depois).slice(0,2500);it.texto=trecho(depois);it.antes=trecho(antes.split('\n').slice(-3).join('\n'));out.push(it)}
return {notacao:opts.notacao,lang:opts.lang,detectada:not,partidas:jogos,exercicios:out,texto:T}}
const amostra=s=>s.length<400000?[s]:[s.slice(0,130000),s.slice(s.length/2|0,(s.length/2|0)+130000),s.slice(-130000)]
const trecho=s=>s.trim().replace(/\n{2,}/g,'\n').slice(0,1200)
const titulo=l=>{let t=l.filter(x=>x.length<90&&/\p{L}{3}/u.test(x)).slice(-2).join(' · ');return t.slice(0,120)}
function rotulo(a,b){let re=/(?:exercise|example|problem|diagram|diag\.?|position|no\.?|nº|n\.º|ejercicio|ejemplo|problema|dia?gr?ama|exerc[ií]cio|exemplo|teste?|aufgabe|задача|диаграмма|пример|№)\s*(\d{1,4})|^\s*(\d{1,4})\s*[.)]?\s*$/gim,m=[...a.matchAll(re)].at(-1)||[...b.slice(0,120).matchAll(re)][0];return m?+(m[1]||m[2]):0}
// “33. 1. Cf3 …” numa seção de respostas: número do exercício seguido do lance 1.
function solucoes(s){let out=new Map(),re=/(?:^|\n)[^\n\d]{0,14}(\d{1,4})\s*[.):\-–—]?\s*(?=(?:[^\n\d]{0,24})1\s*(?:\.|…|\s)\s*\S)/g,m,all=[];while(m=re.exec(s)){all.push({n:+m[1],i:m.index+m[0].length});re.lastIndex=m.index+m[0].length}
all.forEach((x,k)=>{x.txt=s.slice(x.i,Math.min(all[k+1]?all[k+1].i-String(all[k+1].n).length-2:s.length,x.i+2500));out.set(x.n,[...out.get(x.n)||[],x])});return out}
// “TESTE 17. …” no enunciado e nas soluções; e cada trecho que comenta o “Diagrama 28”.
function enunciados(s){let t=new Map(),d=new Map(),poe=(m,n,x)=>m.set(n,[...m.get(n)||[],x]),all=[...s.matchAll(/(?:^|\n)[ \t]*(?:teste|test)\s*(\d{1,4})\s*[.:]/gi)]
all.forEach((m,k)=>{let i=m.index+m[0].length;poe(t,+m[1],{i,txt:s.slice(i,Math.min(all[k+1]?.index??s.length,i+2600))})})
for(let m of s.matchAll(/(?<!\n)(?:diagrama?|диаграмм\p{Ll}*)\s+(\d{1,4})(?!\d)/giu)){let i=m.index+m[0].length;poe(d,+m[1],{i,txt:s.slice(i,i+1800)})}
return {t,d}}
// Texto do autor entre um lance e o próximo vira o comentário daquele lance.
function comenta(nos,s,ate){let ord=[...nos.keys()].sort((a,b)=>nos[a].i-nos[b].i);ord.forEach((k,j)=>{let fim=nos[ord[j+1]]?.i??Math.min(ate??1e9,nos[k].f+400),t=s.slice(nos[k].f,fim).replace(/\s+/g,' ').replace(/\(?\s*\d{1,3}\s*(\.+|…)?\s*$/,'').replace(/^[\s,;.:)!?+#†‡]+|[\s(]+$/g,'').replace(/^(ch|mate|best|e\.p\.)[.;, ]*$/,'').trim();if(/\p{L}{3}/u.test(t))nos[k].com=t.slice(0,700)});return nos}

const JOGO=/(?:^|\s)(?:primeira|segunda|terceira|quarta|quinta|sexta|s[eé]tima|oitava|nona|d[eé]cima|\d{1,3}[ªa.]?) partida$|(?:white|black|brancas|pretas|blancas|negras|weiß|weiss|schwarz|белые|ч[её]рные)\s*[:—–(-]|\b1[5-9]\d\d\b|\b20[0-2]\d\b|\svs?\.?\s|\p{L}{3}[^\p{L}\d]* [–—-] \p{Lu}\p{L}{2}/iu
// ---------- Títulos: sem letra de fonte especial, e só o que é título mesmo.
export const limpaTitulo=s=>{s=s.replace(ILEGIVEL,' ').replace(/\s+/g,' ').trim();let m=s.match(/^(\S{5,}?) ?((?:teste?|dia?gr?ama|diagram)\s*\d.*)$/iu);if(m&&!/^[\p{L}\d-]+$/u.test(m[1]))return m[2]
return s.replace(/(^|\s)(?:[^\p{L}\d\s(“"«¿¡–—-]{2,}|[^\p{L}\d\s]?[à-ÿ]{5,}\S{0,2})(?=\s|$)/gu,' ').replace(/\s+/g,' ').replace(/^[^\p{L}\d(“"«¿¡№]+/u,'').trim()}
const CAPA=/^(?:capa|cover|portada|cubierta|обложка|folha de rosto|title page)$/i,INDICE=/^(?:sum[aá]rio|[ií]ndice(?: general)?|conte[uú]do|contenido|contents|table of contents|содержание|оглавление|inhalt(?:sverzeichnis)?)$/i
const FICHA=/\b(?:impress[oa]|printed|impreso|isbn|copyright|direitos|derechos|rights reserved|editora?|publish\w*|tradu[cç]\w+|translated)\b|©/i
function tituloReal(s){
if(s.length<4||s.length>90||FICHA.test(s)||INDICE.test(s)||!/\p{L}{3}/u.test(s))return false
if(/^(?:teste?|dia?gr?ama|diagram|exerc[ií]cio|ejercicio|exercise|figura|problema?|диаграмма)\s*\d/i.test(s)||/[;<>~{}|\\=]/.test(s)||/(?:^|\s)\d{1,3}\. ?\S*[a-h1-8]/.test(s))return false
let w=s.split(' '),let1=(s.match(/\p{L}/gu)||[]).length;if(let1<s.replace(/\s/g,'').length*.6)return false
if(/\p{Ll}/u.test(s)&&(w.length>8||/[.,]$/.test(s)||/\s(?:a|o|as|os|e|de|da|do|em|no|na|entre|com|por|que|après|após|the|of|and|to|el|la|los|y|en|del)$/i.test(s)))return false
return true}
// ---------- Do livro lido para capítulos: cada partida é um; o texto entre elas segue o sumário ou blocos de algumas páginas.
export function montaLivro(pgs,{sumario=[],...opt}={}){
let r=estrutura(pgs,opt),T=r.texto,S=T.s,ini=i=>S.lastIndexOf('\n',i-1)+1,fim=i=>{let k=S.indexOf('\n',i);return k<0?S.length:k+1},nexo=s=>s.toLowerCase().replace(/[^\p{L}\d]+/gu,'')
// Só o sumário ou um título de verdade abre capítulo; página sem título segue no capítulo anterior.
// Evita títulos da capa e do sumário, preservando as páginas extraídas originais.
let front=0
for(let [idx,p] of pgs.slice(0,Math.min(12,Math.ceil(pgs.length*.2))).entries()){
if(p.diags?.length)break
let lines=p.linhas.map(l=>l.s.trim()).filter(Boolean)
let nums=lines.filter(s=>/^\d{1,4}$/.test(s)).map(Number)
let inline=lines.filter(s=>/^\p{L}[^.!?]{2,75}(?:\.{2,}|\s+)\d{1,4}$/u.test(s))
let toc=lines.some(s=>INDICE.test(s.replace(/[:.]$/,'')))||inline.length>=3||nums.length>=3&&nums.every((n,i)=>!i||n>=nums[i-1])&&lines.filter(s=>/^\p{L}.{2,65}$/u.test(s)).length>=nums.length
if(toc||idx===0&&lines.length<=6&&lines.every(s=>s.length<=85&&!/[.!?]$/.test(s))&&pgs.length>2)front=T.marcas[idx+1]?.i||front
else if(idx>0)break}
let cortes=[],T0=S.length,poe1=(i,nome)=>{let u=cortes.at(-1);if(u&&S.slice(u.ult,i).trim().length<3){u.nome=(u.nome+(/^\p{Ll}/u.test(nome)?' ':' · ')+nome).slice(0,160);u.ult=fim(i)}else cortes.push({i,nome,ult:fim(i)})}
for(let x of sumario){let k=T.marcas.findIndex(m=>m.n>=x.pag);if(k<0||T.marcas[k].i<front||INDICE.test(x.nome.trim())||CAPA.test(x.nome.trim()))continue;let a=T.marcas[k].i,z=T.marcas[k+1]?.i??S.length,q=nexo(x.nome),at=a
for(let i=a;i<z&&q;i=fim(i))if(nexo(S.slice(i,fim(i))).startsWith(q.slice(0,24))){at=i;break}
let u=cortes.at(-1),nome=limpaTitulo(x.nome).slice(0,120);if(u&&at>=u.i&&S.slice(u.ult,at).trim().length<60){u.nome+=' · '+nome;u.ult=fim(at)}else cortes.push({i:at,nome,ult:fim(at)})}
if(!cortes.length){// as páginas antes do sumário impresso são capa e ficha do livro
let lista=T.tits.map(([a,z])=>({i:a,nome:limpaTitulo(S.slice(a,z))})),ind=lista.findLastIndex(x=>INDICE.test(x.nome)&&x.i<S.length*.2);for(let x of lista.slice(ind+1))if(x.i>=front&&!CAPA.test(x.nome)&&tituloReal(x.nome))poe1(x.i,x.nome)}
let comTitulo=cortes.length>0,dono=i=>{let k=-1;cortes.forEach((c,j)=>{if(c.i<=i&&(k<0||c.i>=cortes[k].i))k=j});return k},usados=new Set(),meio=g=>g.nos.reduce((m,n)=>Math.max(m,n.ply),0)
for(let g of [...r.partidas].sort((a,b)=>a.i-b.i)){// a partida com cabeçalho próprio abre capítulo; a outra fica no capítulo onde está impressa
let i=ini(g.i),linhas=[],at=i;for(let q=0;q<4&&i>0;q++){let p=ini(i-1),l=S.slice(p,i).trim();if(l&&(l.length>=72||/[a-zà-ÿ,;]$/.test(l)&&l.length>50))break;i=p;if(l&&JOGO.test(l)&&!/^\p{Ll}/u.test(l)&&!/\p{Ll}{3,} \p{Ll}{3,}/u.test(l)&&tituloReal(limpaTitulo(l))){linhas.unshift(limpaTitulo(l));at=p}}
let k=dono(g.i),perto=k>=0&&cortes[k].i>=i-400&&!usados.has(k)
if(linhas.length&&!perto)cortes.push({i:at,nome:linhas.join(' · ').slice(0,160),ult:at})
else if(!comTitulo&&meio(g)>=20)cortes.push({i:ini(g.i),nome:'',ult:g.i})
if(meio(g)>=20||linhas.length){k=dono(g.i);usados.add(k)}}
cortes.sort((a,b)=>a.i-b.i);cortes=cortes.filter((c,k)=>!k||c.i-cortes[k-1].i>2)
if(!cortes.length||!front&&S.slice(0,cortes[0].i).trim())cortes.unshift({i:0,nome:''})
let soltos=r.exercicios.filter(x=>x.contexto&&x.sinal==="verde"&&x.nos&&x.de!==undefined),segs=[]
// Capítulo comprido demais para a tela vira “(2)”, “(3)”, sem cortar partida nem solução no meio.
cortes.forEach((c,k)=>{let a=k?c.i:Math.min(front,c.i),z=cortes[k+1]?.i??S.length,n=1;while(z-a>45000){let alvo=a+30000,p=T.pars.findLast(x=>x>a+15000&&x<=alvo)??fim(alvo);for(let q=0;q<9;q++){let b=[...r.partidas.map(g=>[g.i,g.ate]),...soltos.map(x=>[x.de+x.nos[0].i,x.de+x.nos.at(-1).f])].find(([A,Z])=>p>A&&p<=Z&&Z-A<30000&&Z<z);if(!b)break;p=fim(b[1])}
if(p>=z)break;segs.push({a,z:p,nome:c.nome,n:n++});a=p}if(S.slice(a,z).trim())segs.push({a,z,nome:c.nome,n})})
for(let s of segs){if(s.n>1&&s.nome)s.nome+=' ('+s.n+')';s.jogos=r.partidas.filter(g=>g.i>=s.a&&g.i<s.z);let g=[...s.jogos].sort((a,b)=>meio(b)-meio(a))[0];s.maior=g;if(g&&(meio(g)>=20||JOGO.test(s.nome)))s.jogo=g}
let partes=segs.map(({a,z,nome,jogo,jogos,maior})=>{
let dentro=i=>i>=a&&i<z,pag=paginaDe(T.marcas,a),nos=[],main=[],bad=[]
let poe=(lista,de,desloca)=>{let novo=new Map();lista.forEach((n,k)=>{let {i,f,pai,duvida,sinal,solo,dupla,ecos,...x}=n;if(i+desloca<a||f+desloca>z||pai>=0&&!novo.has(pai))return;novo.set(k,nos.length);nos.push({...x,pai:pai<0?-1:novo.get(pai),i:i+desloca-a,f:f+desloca-a,...(ecos?{ecos:ecos.map(e=>[e[0]+desloca-a,e[1]+desloca-a]).filter(e=>e[0]>=0&&e[1]<=z-a)}:{}),...(pai<0&&de!==START?{de}:{}),...(duvida?{duvida}:{})})});return novo}
for(let g of jogos){let novo=poe(g.nos,START,0);if(g===maior)main=[...tronco(g.nos)].sort((x,y)=>x-y).filter(k=>novo.has(k)).map(k=>novo.get(k));bad.push(...g.ruins.filter(e=>!e.outra&&dentro(e.i)).map(e=>[e.i-a,e.f-a]))}
for(let x of soltos)if(dentro(x.de+x.nos[0].i)&&!nos.some(n=>n.i<x.de+x.nos.at(-1).f-a&&n.f>x.de+x.nos[0].i-a))poe(x.nos,x.fen,x.de)
return {nome,pag,tipo:jogo?'partida':'texto',...(jogo?{sinal:jogo.sinal,motivos:jogo.motivos,falha:jogo.falha}:{}),parte:{v:2,contexto:2,txt:S.slice(a,z),fen:START,nos,main,bad,pars:T.pars.filter(dentro).map(x=>x-a),tits:T.tits.filter(x=>dentro(x[0])).map(x=>[x[0]-a,x[1]-a]),marcas:T.marcas.filter(m=>dentro(m.i)&&m.i>a).map(m=>[m.i-a,m.n]),diags:r.exercicios.filter(x=>dentro(x.i)).sort((x,y)=>x.i-y.i||(x.serie&&y.serie?x.rotulo-y.rotulo:0)).map(x=>({i:x.i-a,id:x.id,...(x.serie?{rot:x.rotulo,vez:x.vez,tipo:"teste"}:{}),...(x.fonte||x.lido?{tab:x.placement,rot:x.rotulo||0,vez:x.vez||x.fen?.split(' ')[1]||'',...(x.teste?{tipo:'teste'}:{})}:{})}))}}})
let cont=(l,k)=>l.reduce((o,x)=>(o[x[k]]=(o[x[k]]||0)+1,o),{})
return {notacao:r.notacao,lang:r.lang,partes,exercicios:r.exercicios.map(({nos,...x})=>({...x,nos:nos?.map(({i,f,ecos,...n})=>n)})),relatorio:{paginas:pgs.length,vazias:pgs.filter(p=>p.linhas.reduce((n,l)=>n+l.s.length,0)<40).length,partidas:cont(r.partidas,'sinal'),lances:r.partidas.reduce((n,g)=>n+g.nos.length,0)+r.exercicios.reduce((n,x)=>n+(x.prosa?x.nos.length:0),0),falhas:r.partidas.reduce((n,g)=>n+g.erros,0),outras:r.partidas.reduce((n,g)=>n+g.outras,0),pulados:r.partidas.reduce((n,g)=>n+g.pulados,0),...(pgs.some(p=>p.linhas.filter(l=>/[\u0001-\u0008\u000b-\u001f]/.test(l.s)).length>6)?{antigo:1}:{}),exercicios:cont(r.exercicios,'sinal')}}}
// Amostra de até 12 páginas: dá para ler? em que notação?
export function diagnostico(pgs){
let chars=pgs.map(p=>p.linhas.reduce((n,l)=>n+l.s.length,0)),com=chars.filter(n=>n>150).length,txt=pgs.map(p=>p.linhas.map(l=>l.s).join('\n')),d=com?detecta(txt):null
let letras=(txt.join('').match(/\p{L}/gu)||[]).length,estranho=(txt.join('').match(/[\ufffd\ue000-\uf8ff]/g)||[]).length
return {texto:com/Math.max(1,pgs.length),notacao:d&&d.lances>=4?d.notacao:null,lang:d?.lang,encaixe:d&&d.ok+d.no?d.ok/(d.ok+d.no):null,estranho:estranho/Math.max(1,letras)}}
