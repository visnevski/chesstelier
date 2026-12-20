// ---------- Páginas lidas (texto com posição + diagramas) → partidas e exercícios com a cor da conferência.
import {Chess} from 'chess.js'
import {START,fichas,lerLinhas,partidas,detecta,tronco} from './notacao.js'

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

const ROT=/(?:exercise|example|problem|diagram|diag\.?|position|no\.|nº|n\.º|ejercicio|ejemplo|problema|diagrama|exerc[ií]cio|exemplo|aufgabe|задача|диаграмма|пример|№)\s*(\d{1,4})/i
// Cabeçalho, rodapé e número de página se repetem; tiramos do texto corrido.
function repetidas(pgs){let n=new Map(),key=s=>s.toLowerCase().replace(/\d+/g,'#').replace(/[^\p{L}#]+/gu,' ').trim()
for(let p of pgs)for(let l of pontas(p)){let k=key(l.s);n.set(k,(n.get(k)||0)+1)}
let min=Math.max(3,pgs.length*.08);return l=>{let k=key(l.s);return /^[{[(]?#[)\]}]?$/.test(l.s.replace(/\d+/g,'#'))||/^#?$/.test(k)||k&&n.get(k)>=min&&!ROT.test(l.s)}}
const pontas=p=>[...p.linhas].sort((a,b)=>a.y-b.y).filter((l,i,a)=>i<2||i>a.length-3)

// Texto corrido do livro, com a página de cada trecho e o lugar de cada diagrama.
export function montaTexto(pgs){
let rep=repetidas(pgs),s='',marcas=[],diags=[]
for(let p of pgs){marcas.push({i:s.length,n:p.n});let ends=new Set(pontas(p)),L=p.linhas.filter(l=>!(ends.has(l)&&rep(l)))
let D=(p.diags||[]).map((d,k)=>({...d,pag:p.n,k,acima:'',abaixo:''})),put=new Map()
// legenda: linha junto da borda de cima ou de baixo, na mesma coluna, dada ao diagrama mais próximo
for(let l of p.linhas){let best=null;for(let d of D){if(l.x>d.x+d.w||l.x2<d.x)continue;let up=d.y-l.y,down=l.y-l.h*.6-(d.y+d.h),g=up>-4?up:down>-l.h*.8?down:99;if(g<60&&(!best||g<best.g))best={d,g,up:up>-4}}if(best)best.d[best.up?'acima':'abaixo']+=l.s+'\n'}
for(let d of D){let mid=d.x+d.w/2,j=L.findIndex(l=>l.y>d.y+d.h*.5&&l.x<d.x+d.w&&l.x2>d.x);if(j<0)j=L.findIndex(l=>l.y>d.y+d.h*.5&&Math.abs((l.x+l.x2)/2-mid)<d.w*2);if(j<0)j=L.length;put.set(j,[...put.get(j)||[],d])}
for(let j=0;j<=L.length;j++){for(let d of (put.get(j)||[]).sort((a,b)=>a.y-b.y||a.x-b.x)){d.i=s.length;diags.push(d)}
if(L[j]){let x=L[j].s;s+=/[a-zà-ÿа-я]-$/.test(x)&&/^[a-zà-ÿа-я]/.test(L[j+1]?.s||'')?x.slice(0,-1):x+'\n'}}}
return {s,marcas,diags}}
export const paginaDe=(marcas,i)=>{let n=marcas[0]?.n||1;for(let m of marcas){if(m.i>i)break;n=m.n}return n}

const VEZ={w:/white to (?:move|play)|white (?:moves|plays)|(?:juegan?|mueven) (?:las )?blancas|blancas juegan|(?:as )?brancas (?:jogam|a jogar)|jogam (?:as )?brancas|weiß am zug|weiss am zug|les blancs jouent|trait aux blancs|ход белых|белые начинают/i,b:/black to (?:move|play)|black (?:moves|plays)\b|(?:juegan?|mueven) (?:las )?negras|negras juegan|(?:as )?pretas (?:jogam|a jogar)|jogam (?:as )?pretas|schwarz am zug|les noirs jouent|trait aux noirs|ход ч[её]рных|ч[её]рные начинают/i}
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

const principal=nos=>[...tronco(nos)].sort((a,b)=>nos[a].ply-nos[b].ply).map(k=>nos[k])
// Tenta rodar a solução impressa a partir do diagrama, com cada lado a jogar.
export function resolve(placement,texto,opts,turn){
let best=null,toks=fichas(texto,opts);if(!toks.some(t=>t.t==='lance'))return null
for(let v of turn?[turn]:['w','b']){if(problemas(placement,v).length)continue
let k=toks.findIndex(t=>t.t==='num');if(k<0)continue
// “1...” com as pretas; “1.” com as brancas. Sem número que sirva, não há prova.
let f=toks[k];if(v==='b'&&!f.negras&&!/^1$/.test(String(f.n))||v==='w'&&f.negras)continue
let r=lerLinhas(texto,fenDe(placement,v),{...opts,fichas:toks.slice(k)}),linha=principal(r.nos),cedo=r.erros.filter(e=>e.ply<linha.length&&e.ply<6).length,nota=linha.length*2+r.nos.length-r.erros.length*2-cedo*3
if(!best||nota>best.nota)best={...r,vez:v,linha,cedo,nota}}
return best?.linha.length?best:null}

// Erro num comentário não invalida a partida; erro na ponta da linha principal, sim.
function juizo(g){let m=principal(g.nos),e=g.erros.find(x=>x.ply>=m.length),d=m.some(x=>x.duvida);return {linha:m.length,sinal:e||d?'amarelo':'verde',motivos:[...e?['ilegal']:[],...d?['leitura']:[]],falha:e?.txt}}
// Monta tudo. ctx.anterior evita refazer quando só uma página nova chegou.
export function estrutura(pgs,opt={}){
let T=montaTexto(pgs),not=opt.notacao?{notacao:opt.notacao,lang:opt.lang}:detecta(amostra(T.s))||{notacao:'alg',lang:'en'},opts={notacao:not.notacao,lang:not.lang,glifos:opt.glifos}
let jogos=partidas(T.s,opts).map((g,k)=>{let pag=paginaDe(T.marcas,g.i),before=T.s.slice(Math.max(0,g.i-260),g.i).split('\n').map(x=>x.trim()).filter(Boolean).slice(-3)
return {id:'p'+g.i,tipo:'partida',pag,i:g.i,ate:g.ate??g.nos.at(-1).f,fen:START,nos:comenta(g.nos,T.s,g.ate),titulo:titulo(before),erros:g.erros.length,fim:g.fim,...juizo(g)}})
let porPos=new Map();for(let g of jogos)for(let [j,n] of g.nos.entries()){let k=n.fen.split(' ')[0];if(!porPos.has(k))porPos.set(k,{g,j})}
let sols=solucoes(T.s),out=[]
for(let [q,d] of T.diags.entries()){
let next=T.diags[q+1]?.i??T.s.length,prev=T.diags[q-1]?.i??0,ate=Math.min(next,d.i+5000),antes=T.s.slice(Math.max(prev,d.i-260),d.i),depois=T.s.slice(d.i,ate),perto=(d.acima+d.abaixo).trim()||antes.slice(-160)+'\n'+depois.slice(0,220)
let it={id:'d'+d.pag+'.'+d.k,tipo:'exercicio',pag:d.pag,i:d.i,placement:d.placement,caixa:[d.x,d.y,d.w,d.h],conf:d.conf,duvidosas:d.duvidosas||[],motivos:[]}
let w=VEZ.w.exec(perto),b=VEZ.b.exec(perto),dito=w&&!b?'w':b&&!w?'b':w&&b?(w.index<b.index?'w':'b'):null
let vistos=d.placement&&porPos.get(d.placement)
if(vistos){// o diagrama é a posição de uma partida do livro: leitura provada
let {g,j}=vistos;Object.assign(it,{tipo:'posicao',fen:g.nos[j].fen,partida:g.id,no:j,sinal:'verde',prova:'partida'});out.push(it);continue}
let ruim=d.placement?problemas(d.placement,dito||'w'):['tabuleiro'];if(ruim.includes('xeque')&&!dito&&!problemas(d.placement,'b').length)ruim=[],dito='b'
it.rotulo=rotulo(d.acima,d.abaixo)||(d.acima||d.abaixo?0:rotulo(antes,depois));it.mate=mateEm(perto)
if(ruim.length){it.sinal='vermelho';it.motivos=ruim;it.fen=d.placement?d.placement+' '+(dito||'w')+' - - 0 1':null;it.texto=trecho(depois);out.push(it);continue}
let cand=[];if(it.rotulo)for(let s of sols.get(it.rotulo)||[])cand.push(s)
cand.sort((a,b)=>(a.i<d.i)-(b.i<d.i)||Math.abs(a.i-d.i)-Math.abs(b.i-d.i))
let r=null,onde=null;for(let s of cand.slice(0,4)){let x=resolve(d.placement,s.txt,opts,dito);if(x&&!x.cedo&&(!r||x.nota>r.nota)){r=x;onde=s}}
if(!r){r=resolve(d.placement,depois,opts,dito);onde={i:d.i,txt:depois}}
if(r){it.vez=r.vez;it.fen=fenDe(d.placement,r.vez);it.nos=comenta(r.nos,onde.txt);it.linha=r.linha.length;it.pagSol=paginaDe(T.marcas,onde.i+r.nos[0].i);it.erros=r.erros.length;it.falha=r.erros[0]?.txt
if(r.cedo)it.motivos.push('ilegal');if(r.duvidas)it.motivos.push('leitura');if(r.linha.length<2&&!/#/.test(r.linha[0].san))it.motivos.push('curta')}
else{it.vez=dito||'w';it.fen=fenDe(d.placement,it.vez);it.motivos.push('semSolucao');if(!dito)it.motivos.push('vez')}
if(it.duvidosas.length)it.motivos.push('casas');it.sinal=it.motivos.length?'amarelo':'verde';if(!it.motivos.length)it.prova='solucao'
it.texto=trecho((onde?.i===d.i||!onde?'':'')+depois);it.antes=trecho(antes.split('\n').slice(-3).join('\n'));out.push(it)}
return {notacao:opts.notacao,lang:opts.lang,detectada:not,partidas:jogos,exercicios:out,texto:T}}
const amostra=s=>s.length<400000?[s]:[s.slice(0,130000),s.slice(s.length/2|0,(s.length/2|0)+130000),s.slice(-130000)]
const trecho=s=>s.trim().replace(/\n{2,}/g,'\n').slice(0,1200)
const titulo=l=>{let t=l.filter(x=>x.length<90&&/\p{L}{3}/u.test(x)).slice(-2).join(' · ');return t.slice(0,120)}
function rotulo(a,b){let re=/(?:exercise|example|problem|diagram|diag\.?|position|no\.?|nº|n\.º|ejercicio|ejemplo|problema|diagrama|exerc[ií]cio|exemplo|aufgabe|задача|диаграмма|пример|№)\s*(\d{1,4})|^\s*(\d{1,4})\s*[.)]?\s*$/gim,m=[...a.matchAll(re)].at(-1)||[...b.slice(0,120).matchAll(re)][0];return m?+(m[1]||m[2]):0}
// “33. 1. Cf3 …” numa seção de respostas: número do exercício seguido do lance 1.
function solucoes(s){let out=new Map(),re=/(?:^|\n)[^\n\d]{0,14}(\d{1,4})\s*[.):\-–—]?\s*(?=(?:[^\n\d]{0,24})1\s*(?:\.|…|\s)\s*\S)/g,m,all=[];while(m=re.exec(s)){all.push({n:+m[1],i:m.index+m[0].length});re.lastIndex=m.index+m[0].length}
all.forEach((x,k)=>{x.txt=s.slice(x.i,Math.min(all[k+1]?all[k+1].i-String(all[k+1].n).length-2:s.length,x.i+2500));out.set(x.n,[...out.get(x.n)||[],x])});return out}
// Texto do autor entre um lance e o próximo vira o comentário daquele lance.
function comenta(nos,s,ate){let ord=[...nos.keys()].sort((a,b)=>nos[a].i-nos[b].i);ord.forEach((k,j)=>{let fim=nos[ord[j+1]]?.i??Math.min(ate??1e9,nos[k].f+400),t=s.slice(nos[k].f,fim).replace(/\s+/g,' ').replace(/\(?\s*\d{1,3}\s*(\.+|…)?\s*$/,'').replace(/^[\s,;.:)!?+#†‡]+|[\s(]+$/g,'').replace(/^(ch|mate|best|e\.p\.)[.;, ]*$/,'').trim();if(/\p{L}{3}/u.test(t))nos[k].com=t.slice(0,700)});return nos.map(({i,f,...x})=>x)}
