// Contas da análise ativa, da partida real e de "Quem está melhor?". Sem tela, para testar à parte.
// Ideias aceitáveis de uma posição: as de todas as linhas do motor até 0,3 peão da melhor. Nunca se exige uma só quando há equivalentes.
import {Chess} from 'chess.js'
import {motifs} from './temas.js'
export const THINK={round:8,near:30,edges:[-200,-70,70,200],margin:15,stable:40}
export const IDEAS=['atacar','defender','desenvolver','estrutura','combinar','simplificar']
export const FACTORS=['material','rei','estrutura','atividade','espaco','casas']
const V={p:1,n:3,b:3,r:5,q:9,k:99},F='abcdefgh',mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),other=c=>c==='w'?'b':'w'
const JUMP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]],LINE=[[1,0],[-1,0],[0,1],[0,-1]]
const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?F[x]+(y+1):null,xy=s=>[F.indexOf(s[0]),+s[1]-1],pieces=c=>c.board().flat().filter(Boolean)
// Casas que uma peça alcança, contando a primeira peça no caminho.
function sees(c,p){
let [x,y]=xy(p.square),out=[],add=s=>s&&out.push(s)
if(p.type==='p')for(let d of [-1,1])add(at(x+d,y+(p.color==='w'?1:-1)))
else if(p.type==='n')for(let [a,b] of JUMP)add(at(x+a,y+b))
else if(p.type==='k')for(let [a,b] of [...DIAG,...LINE])add(at(x+a,y+b))
else for(let [a,b] of p.type==='b'?DIAG:p.type==='r'?LINE:[...DIAG,...LINE])for(let k=1;k<8;k++){let s=at(x+a*k,y+b*k);if(!s)break;out.push(s);if(c.get(s))break}
return out}
// Peças de uma cor em perigo: atacadas por peça de menor valor ou atacadas sem defesa.
function loose(c,color){
let foe=other(color);return pieces(c).filter(p=>p.color===color&&p.type!=='k').filter(p=>{let a=c.attackers(p.square,foe);return a.length&&(!c.attackers(p.square,color).length||a.some(s=>V[c.get(s).type]<V[p.type]))}).map(p=>p.square)}
export function ideasOf(fen,pv){
let out=new Set(),c=new Chess(fen),me=c.turn(),check=c.inCheck(),before=loose(c,me),pawns=pieces(c).filter(p=>p.type==='p'&&p.color===me).map(p=>p.square),m;try{m=c.move(mv(pv[0]))}catch{return out}
let hit=sees(c,{...c.get(m.to),square:m.to}).filter(s=>{let q=c.get(s);return q&&q.color!==me&&q.type!=='k'&&(V[q.type]>V[m.piece]||!c.attackers(s,q.color).length)&&(q.type!=='p'||m.piece==='p')})
if(c.inCheck()||hit.length)out.add('atacar')
let now=new Set(loose(c,me));if(check||before.some(s=>V[new Chess(fen).get(s).type]>1&&!now.has(s===m.from?m.to:s)))out.add('defender')
let home=me==='w'?'1':'8';if(/[kq]/.test(m.flags)||/[nb]/.test(m.piece)&&m.from[1]===home&&+fen.split(' ')[5]<=15)out.add('desenvolver')
if(m.piece==='p'&&!m.captured){let mates=pieces(c).filter(p=>p.type==='p'&&p.color===me),me1=mates.find(p=>p.square===m.to);if(c.attackers(m.to,me).some(s=>c.get(s).type==='p')||me1&&sees(c,me1).some(s=>pawns.includes(s))||passed(c,m.to,me))out.add('estrutura')}
let s=motifs(fen,pv);if(['mate','garfo','cravada','pendurada'].some(k=>s.has(k)))out.add('combinar')
if(m.captured&&pv[1]&&pv[1].slice(2,4)===m.to&&Math.abs(V[m.captured]-V[m.piece])<1&&m.captured!=='p')out.add('simplificar')
return out}
// lines: linhas do motor, a melhor primeiro.
const worth=x=>x.mate!=null?x.mate>0?2e4-x.mate:-2e4-x.mate:x.cp
export const goodLines=lines=>lines.filter(x=>worth(lines[0])-worth(x)<=THINK.near)
export function ideaSet(fen,lines){let out=new Set();for(let x of goodLines(lines))for(let k of ideasOf(fen,x.pv))out.add(k);return out}
export const moveOk=(best,mine)=>worth(best)-worth(mine)<=THINK.near
function passed(c,sq,color){let [x,y]=xy(sq),up=color==='w'?1:-1;return !pieces(c).some(p=>p.type==='p'&&p.color!==color&&Math.abs(xy(p.square)[0]-x)<2&&(xy(p.square)[1]-y)*up>0)}
// Nível de 0 (pretas muito melhor) a 4 (brancas muito melhor), nota do lado das brancas em centésimos de peão.
export const levelAt=cp=>THINK.edges.filter(x=>cp>x).length
// Só vale posição em que duas profundidades concordam e a nota não está na fronteira de dois níveis.
export function steady(a,b){return a.mate==null&&b.mate==null&&levelAt(a.cp)===levelAt(b.cp)&&Math.abs(a.cp-b.cp)<=THINK.stable&&THINK.edges.every(x=>Math.abs(b.cp-x)>=THINK.margin)}
// Diferença de cada fator, positiva a favor das brancas, e o tamanho que dá certeza.
export function factors(fen){
let c=new Chess(fen),all=pieces(c),of=k=>all.filter(p=>p.color===k),diff=f=>f('w')-f('b')
let files=k=>{let n=Array(8).fill(0);for(let p of of(k))if(p.type==='p')n[F.indexOf(p.square[0])]++;return n}
let value=k=>of(k).reduce((s,p)=>s+(p.type==='k'?0:V[p.type]),0)
let bad=k=>{let n=files(k),s=0;n.forEach((v,i)=>{if(v>1)s+=v-1;if(v&&!n[i-1]&&!n[i+1])s++});return s}
let shield=k=>{let q=of(k).find(p=>p.type==='k'),[x,y]=xy(q.square),up=k==='w'?1:-1,n=0;if(!of(other(k)).some(p=>p.type==='q'))return null;for(let d of [-1,0,1])if(of(k).some(p=>{if(p.type!=='p')return false;let [a,b]=xy(p.square);return a===x+d&&(b-y)*up>0&&(b-y)*up<3}))n++;let edge=x===0||x===7?1:0;return n+edge}
let moves=k=>of(k).filter(p=>!/[pk]/.test(p.type)).reduce((s,p)=>s+sees(c,p).filter(q=>c.get(q)?.color!==k).length,0)
let space=k=>{let s=new Set();for(let p of of(k))if(p.type!=='k')for(let q of sees(c,p))if(k==='w'?q[1]>'4':q[1]<'5')s.add(q);return s.size}
let post=k=>of(k).filter(p=>{if(!/[nb]/.test(p.type))return false;let [x,y]=xy(p.square),r=k==='w'?y:7-y,up=k==='w'?1:-1;return r>=4&&r<=5&&c.attackers(p.square,k).some(s=>c.get(s).type==='p')&&!of(other(k)).some(q=>{if(q.type!=='p')return false;let [a,b]=xy(q.square);return Math.abs(a-x)===1&&(b-y)*up>0})}).length
let a=shield('w'),b=shield('b'),king=a==null||b==null?0:a-b
return {material:[diff(value),2],rei:[king,2],estrutura:[-diff(bad),2],atividade:[diff(moves),10],espaco:[diff(space),8],casas:[diff(post),1]}}
// Motivos certos a favor de quem está melhor. O que pende para o mesmo lado sem certeza sai das opções.
export function reasonsFor(fen,level){
if(level===2)return {right:[],options:[]}
let sign=level>2?1:-1,f=factors(fen),right=[],options=[]
for(let k of FACTORS){let d=f[k][0]*sign;if(d>=f[k][1]){right.push(k);options.push(k)}else if(d<=0)options.push(k)}
return {right,options}}
