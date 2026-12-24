// Casa ideal: posições hipotéticas e caminhos, só com a posição (FEN) e sem tela.
import {Chess} from 'chess.js'
const F='abcdefgh',XY=s=>[F.indexOf(s[0]),+s[1]-1],SQ=(x,y)=>x>=0&&x<8&&y>=0&&y<8?F[x]+(y+1):null,opp=c=>c==='w'?'b':'w',VAL={p:1,n:3,b:3,r:5,q:9,k:99}
const SQS=[...F].flatMap(f=>[1,2,3,4,5,6,7,8].map(n=>f+n)),dark=s=>(XY(s)[0]+XY(s)[1])%2===0
// Tira os direitos de roque que a posição nova não sustenta. O en passant some: a posição não veio do último lance.
function rights(c,old){let has=(s,t,k)=>{let p=c.get(s);return p&&p.type===t&&p.color===k};return [['K','h1','w'],['Q','a1','w'],['k','h8','b'],['q','a8','b']].filter(([r,s,k])=>old.includes(r)&&has(k==='w'?'e1':'e8','k',k)&&has(s,'r',k)).map(x=>x[0]).join('')||'-'}
// A posição com a peça em outra casa vazia. null quando não pode existir como posição de jogo.
export function placed(fen,from,to){
let c=new Chess(fen),p=c.get(from),f=fen.split(' ');if(!p||c.get(to))return null
if(p.type==='p'&&(to[1]==='1'||to[1]==='8'))return null
c.remove(from);if(!c.put(p,to))return null
f[0]=c.fen().split(' ')[0];f[2]=rights(c,f[2]);f[3]='-'
try{let n=new Chess(f.join(' ')),k=n.board().flat().find(x=>x?.type==='k'&&x.color===opp(n.turn())).square
if(n.isAttacked(k,n.turn())||!n.moves().length)return null
return n.fen()}catch{return null}}
// Casas vazias que dá para testar. Bispo: só as da cor dele, porque na outra cor não seria a mesma peça.
export function targets(fen,from){let c=new Chess(fen),p=c.get(from);if(!p)return [];return SQS.filter(s=>s!==from&&!c.get(s)&&(p.type!=='b'||dark(s)===dark(from))).map(to=>({to,fen:placed(fen,from,to)})).filter(x=>x.fen)}
const JUMP=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],D=[[1,1],[1,-1],[-1,1],[-1,-1]],L=[[1,0],[-1,0],[0,1],[0,-1]]
function steps(c,p,from){
let [x,y]=XY(from),out=[],up=p.color==='w'?1:-1
if(p.type==='n'||p.type==='k'){for(let [a,b] of p.type==='n'?JUMP:[...D,...L]){let s=SQ(x+a,y+b);if(s&&!c.get(s))out.push(s)}return out}
if(p.type==='p'){let s=SQ(x,y+up);if(s&&!c.get(s)){out.push(s);let z=SQ(x,y+2*up);if(y===(up>0?1:6)&&z&&!c.get(z))out.push(z)}return out}
for(let [a,b] of p.type==='b'?D:p.type==='r'?L:[...D,...L])for(let i=1;i<8;i++){let s=SQ(x+a*i,y+b*i);if(!s||c.get(s))break;out.push(s)}
return out}
// Caminhos mais curtos com o resto do tabuleiro parado. safe evita casas em que a peça se perde por peça mais barata ou sem defesa.
export function paths(fen,from,{safe=false,max=6}={}){
let c=new Chess(fen),p=c.get(from);if(!p)return {};c.remove(from)
let bad=s=>{let a=c.attackers(s,opp(p.color));return a.length>0&&(p.type==='k'||a.some(q=>VAL[c.get(q).type]<VAL[p.type])||!c.attackers(s,p.color).length)}
let way={[from]:[]},edge=[from];for(let n=0;n<max&&edge.length;n++){let next=[];for(let s of edge)for(let t of steps(c,p,s))if(!(t in way)&&!((safe||p.type==='k')&&bad(t))){way[t]=[...way[s],t];next.push(t)}edge=next}
delete way[from];return way}
// O que dá para dizer da casa sem motor. held: peão próprio defende; kicked: peões que podem vir atacar.
export function squareFacts(fen,from,to){
let h=placed(fen,from,to);if(!h)return null
let c=new Chess(h),p=c.get(to),foe=opp(p.color),[x,y]=XY(to),up=p.color==='w'?1:-1,at=c.attackers(to,foe),own=c.attackers(to,p.color)
let kicked=c.board().flat().filter(q=>{if(!q||q.color!==foe||q.type!=='p')return false;let [a,b]=XY(q.square);return Math.abs(a-x)===1&&(b-y)*up>=1}).map(q=>q.square)
let hits=c.board().flat().filter(q=>q&&q.color===foe&&c.attackers(q.square,p.color).includes(to)),reach=steps(c,p,to).length
return {held:own.some(s=>c.get(s).type==='p'),helpers:own,attackers:at,kicked,outpost:!kicked.length&&own.some(s=>c.get(s).type==='p'),
targets:hits.filter(q=>VAL[q.type]>VAL[p.type]||!c.attackers(q.square,foe).length).map(q=>q.square),reach,centre:x>1&&x<6&&y>1&&y<6}}
// Situação do destino: um lance legal agora, um caminho que existe com o tabuleiro parado, ou só hipótese.
export function standing(fen,from,to){
let c=new Chess(fen),p=c.get(from);if(c.turn()===p?.color&&c.moves({verbose:true}).some(m=>m.from===from&&m.to===to))return {kind:'legal',way:[to]}
let s=paths(fen,from,{safe:true})[to],w=paths(fen,from)[to];return s?{kind:'caminho',way:s,safe:true}:w?{kind:'caminho',way:w,safe:false}:{kind:'hipotese',way:null}}
// Classe do ganho em centipeões, do ponto de vista do dono da peça.
export const gainTier=g=>g>=150?'otima':g>=50?'boa':g>-50?'igual':g>-150?'ruim':'pessima'
