// Contas do treino "Lance seguro?". Sem tela, para testar à parte.
import {Chess} from 'chess.js'
export const SAFE={round:10,min:4,max:6,depth:14,gain:2,drop:200,near:60}
const V={p:1,n:3,b:3,r:5,q:9},mv=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
const count=(fen,c)=>{let n=0;for(let ch of fen.split(' ')[0]){let v=V[ch.toLowerCase()];if(v)n+=(ch<'a')===(c==='w')?v:-v}return n}
// Punição provada: a linha do motor dá mate ou ganha pelo menos 2 pontos que continuam ganhos depois da resposta.
export function punish(fen,u,pv){
let c=new Chess(fen),foe=c.turn()==='w'?'b':'w',base=count(fen,foe),line=[],sans=[],gains=[]
try{c.move(mv(u))}catch{return null}
for(let x of pv){let m;try{m=c.move(mv(x))}catch{break}line.push(x);sans.push(m.san);if(c.isCheckmate()&&line.length%2)return {line,sans,mate:true,gain:0};gains.push(count(c.fen(),foe)-base)}
for(let i=0;i+1<gains.length;i+=2)if(gains[i]>=SAFE.gain&&gains[i+1]>=SAFE.gain)return {line:line.slice(0,i+1),sans:sans.slice(0,i+1),mate:false,gain:Math.min(gains[i],gains[i+1])}
return null}
const worth=x=>x.mate!=null?x.mate>0?2e4-x.mate:-2e4-x.mate:x.cp
// best: melhor lance do motor antes; reply: melhor resposta depois do lance. Na dúvida, null: a posição não entra.
export function verdict(fen,u,best,reply){
let c=new Chess(fen);try{c.move(mv(u))}catch{return null}
if(c.isCheckmate())return {safe:true,line:[],sans:[]}
if(!best||!reply)return null
let a=worth(best),b=-worth(reply)
if(a-b<=SAFE.near&&b>-150)return {safe:true,line:[],sans:[]}
if(a-b<SAFE.drop)return null
let p=punish(fen,u,reply.pv)
return p&&(reply.mate>0||!p.mate)?{safe:false,...p}:null}
// Ordem da rodada: de 4 a 6 seguras em 10, embaralhadas. Nunca menos de 40%.
export function mixRound(rnd=Math.random){
let safe=SAFE.min+Math.floor(rnd()*(SAFE.max-SAFE.min+1)),out=Array.from({length:SAFE.round},(_,i)=>i<safe)
for(let i=out.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
return out}
