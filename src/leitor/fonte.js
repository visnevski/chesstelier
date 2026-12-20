// ---------- Diagramas escritos com fonte de xadrez: cada letra é uma peça sobre casa clara ou escura.
// Lê os glifos das instruções da página, acha as grades de 8 × 8 e aprende o mapa glifo → peça pela imagem do mesmo tabuleiro.
import {problemas} from './livro.js'
export {MAPAS} from './fontes-xadrez.js'
// A página parece ter tabuleiro em letras? Várias linhas curtas da mesma fonte, sem palavra nem lance. (O pdf.js some com casas vazias, então a largura não serve de prova.)
export function suspeita(items){let n=new Map(),s='',w=0,h=1,fonte='',fecha=()=>{if(w>0&&w<h*13&&!/\p{Ll}{3}|\p{Lu}\p{Ll}{2}|\d\.|\d{2}(?!\d{2})|[a-h][1-8]/u.test(s)&&!/^[\d\s.,;:()–-]+$/.test(s.trim()||'x'))n.set(fonte,(n.get(fonte)||0)+1);s='';w=0}
for(let i of items){if(i.fontName!==fonte){fecha();fonte=i.fontName}s+=i.str||'';w+=i.width||0;h=i.height||h;if(i.hasEOL)fecha()}fecha()
return [...n].filter(([,k])=>k>=5).map(([f])=>f)}
// Percorre o texto desenhado e devolve cada glifo com lugar, avanço e código original.
export function glifos(ops,OPS,view){
let out=[],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
let st={m:view.transform,f:'',k:1,cs:0,ws:0,hs:1,ld:0,rise:0},pilha=[],tm=[1,0,0,1,0,0],lm=tm,anda=(x,y)=>{lm=mul(lm,[1,0,0,1,x,y]);tm=lm}
ops.fnArray.forEach((fn,q)=>{let a=ops.argsArray[q]
if(fn===OPS.save)pilha.push({...st});else if(fn===OPS.restore)st=pilha.pop()||st
else if(fn===OPS.transform)st.m=mul(st.m,a.length===1?a[0]:a)
else if(fn===OPS.paintFormXObjectBegin){pilha.push({...st});if(a[0])st.m=mul(st.m,a[0])}else if(fn===OPS.paintFormXObjectEnd)st=pilha.pop()||st
else if(fn===OPS.beginText){tm=lm=[1,0,0,1,0,0]}
else if(fn===OPS.setFont){st.f=a[0];st.k=a[1]}else if(fn===OPS.setCharSpacing)st.cs=a[0];else if(fn===OPS.setWordSpacing)st.ws=a[0];else if(fn===OPS.setHScale)st.hs=a[0]/100;else if(fn===OPS.setLeading)st.ld=-a[0];else if(fn===OPS.setTextRise)st.rise=a[0]
else if(fn===OPS.moveText)anda(a[0],a[1]);else if(fn===OPS.setLeadingMoveText){st.ld=a[1];anda(a[0],a[1])}else if(fn===OPS.nextLine)anda(0,st.ld)
else if(fn===OPS.setTextMatrix){let x=a.length===1?a[0]:a;tm=lm=[...x]}
else if(fn===OPS.showText){for(let g of a[0]){if(typeof g==='number'){tm=mul(tm,[1,0,0,1,-g*st.k*st.hs/1000,0]);continue}if(!g)continue
let w=(g.width*st.k/1000+st.cs+(g.isSpace?st.ws:0))*st.hs,p=mul(st.m,tm);out.push({f:st.f,c:g.originalCharCode??g.fontChar?.codePointAt(0),x:p[4],y:p[5],w:w*Math.hypot(p[0],p[1])});tm=mul(tm,[1,0,0,1,w,0])}}})
return out}
// Oito linhas seguidas com oito casas do mesmo tamanho, uma debaixo da outra.
export function grades(gs){
// Glifo sem largura é o fundo da peça: faz par com o glifo seguinte.
let out=[],fs=new Map(),par='',pf='';for(let g of gs){if(g.f!==pf){par='';pf=g.f}if(g.w<.5){par+=g.c+'+';continue}g.c=par+g.c;par=''
if(!fs.has(g.f))fs.set(g.f,[]);fs.get(g.f).push(g)}
for(let [f,l] of fs){if(l.length<64)continue
let rows=[];for(let g of [...l].sort((a,b)=>a.y-b.y||a.x-b.x)){let r=rows.at(-1);r&&Math.abs(r.y-g.y)<g.w*.3?r.g.push(g):rows.push({y:g.y,g:[g]})}
let runs=rows.map(r=>{r.g.sort((a,b)=>a.x-b.x);let o=[],c=[];for(let g of r.g){let p=c.at(-1);if(p&&(Math.abs(p.x+p.w-g.x)>g.w*.12||Math.abs(p.w-g.w)>g.w*.06)){o.push(c);c=[]}c.push(g)}o.push(c);return {y:r.y,c:o.filter(x=>x.length>=8&&x.length<=10)}})
// Pilha de linhas alinhadas. Dez linhas ou dez colunas iguais trazem a moldura junto: ela sai.
let usado=new Set()
for(let i=0;i+7<runs.length;i++)for(let a of runs[i].c){if(usado.has(a))continue;let w=a[0].w,x=a[0].x,pilha=[{y:runs[i].y,c:a}]
for(let j=i+1;j<runs.length&&pilha.length<10;j++){let d=runs[j].y-pilha.at(-1).y;if(d<w*.7)continue;if(d>w*1.35)break;let c=runs[j].c.find(c=>!usado.has(c)&&Math.abs(c[0].w-w)<w*.06&&Math.abs(c[0].x-x)<w*.2&&c.length===a.length);if(!c)break;pilha.push({y:runs[j].y,c})}
if(pilha.length<8)continue
for(let p of pilha)usado.add(p.c)
let s=a.length>8?1:0,faz=k=>{let l=pilha.slice(k,k+8),h=(l[7].y-l[0].y)/7;return {f,x:l[0].c[s].x,y:l[0].y-h,w:w*8,h:h*8,c:l.flatMap(p=>p.c.slice(s,s+8).map(g=>g.c))}}
// Nove linhas: falta um lado da moldura; o mapa decide qual leitura serve.
out.push(pilha.length===9?{...faz(1),outra:faz(0)}:faz(pilha.length>9?1:0))}}
return out}
// Votos: em cada tabuleiro, o glifo vale a peça que a imagem mostra ali. Ganha a maioria folgada.
export function aprende(votos,placement,c){let p=placement.split('/').flatMap(r=>[...r.replace(/\d/g,n=>'.'.repeat(+n))]);if(p.length!==64)return;c.forEach((k,i)=>{let v=votos[k]||={};v[p[i]]=(v[p[i]]||0)+1})}
export function mapaDe(votos){let m={};for(let [k,v] of Object.entries(votos)){let l=Object.entries(v).sort((a,b)=>b[1]-a[1]),n=l.reduce((s,x)=>s+x[1],0);if(n>1&&l[0][1]/n>.6)m[k]=l[0][0]}return m}
export function decifraGrade(g,mapa){let p=decifra(g.c,mapa);if(p||!g.outra)return p?{...g,placement:p}:null;p=decifra(g.outra.c,mapa);return p?{...g.outra,placement:p}:null}
export function decifra(c,mapa){if(c.some(k=>!(k in mapa)))return null;let s='';for(let r=0;r<8;r++){let v=0,o='';for(let i=0;i<8;i++){let p=mapa[c[r*8+i]];if(p==='.')v++;else{o+=(v||'')+p;v=0}}s+=(r?'/':'')+o+(v||'')}return problemas(s,'w').some(x=>x!=='xeque')?null:s}
// O mapa já cobre, com folga, todos os glifos destas grades?
export const sabe=(votos,gs)=>gs.every(g=>{let v=votos[g.n];return v&&g.c.every(k=>Object.values(v[k]||{}).reduce((s,x)=>s+x,0)>=3)})
