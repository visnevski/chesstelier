// Ciclos: o mesmo conjunto de problemas várias vezes, e uma prova que separa memória de padrão aprendido. Sem tela, para testar à parte.
import {Chess} from 'chess.js'
export const CY={sets:20,stored:200,max:100,sizes:[20,50,100],cycles:[3,5,7],cap:300000,min:10,similar:6,mirror:3,mixed:3,review:14}
const swap=s=>s.replace(/[a-z]/gi,x=>x===x.toLowerCase()?x.toUpperCase():x.toLowerCase())
// Cores trocadas: o tabuleiro vira de cima para baixo e as peças mudam de cor. A posição equivale à original, com roques e en passant.
export function cyMirror(q){
let [b,turn,castle,ep,half='0',full='1']=q.fen.split(' '),flip=u=>u.replace(/[1-8]/g,d=>9-d)
let c=castle==='-'?'-':[...'KQkq'].filter(x=>swap(castle).includes(x)).join('')
return {...q,fen:[swap(b.split('/').reverse().join('/')),turn==='w'?'b':'w',c,ep==='-'?'-':flip(ep),half,full].join(' '),line:q.line.map(flip)}}
export const cyMen=fen=>fen.split(' ')[0].replace(/[^a-z]/gi,'').length
// Entre candidatos do mesmo tema e nota, o que tem mais ou menos o mesmo material.
export const cyNear=(list,men)=>[...list].sort((a,b)=>Math.abs(cyMen(a.fen)-men)-Math.abs(cyMen(b.fen)-men))[0]||null
export function cyShuffle(l,rnd=Math.random){l=[...l];for(let i=l.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
export const cyLegal=q=>{try{let c=new Chess(q.fen);for(let u of q.line)c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return q.line.length>1}catch{return false}}
export const cyNew=(id,name,theme,goal,items)=>({id,name,theme,goal,items,hist:[],run:null,proofs:[]})
// kind: ciclo (todos), erros (só os errados do último ciclo), prova (posições fora do conjunto).
export function cyStart(s,kind,rnd=Math.random,proof){
let last=s.hist.at(-1),ids=kind==='erros'?(last?.miss||[]):s.items.map((_,i)=>i)
s.run={kind,order:cyShuffle(kind==='prova'?proof.map((_,i)=>i):ids,rnd),res:[],...(kind==='prova'?{proof}:{})};return s.run}
export const cyNext=s=>{let r=s.run;if(!r||r.res.length>=r.order.length)return null;let i=r.order[r.res.length];return r.kind==='prova'?r.proof[i].q:s.items[i]}
export function cyAnswer(s,ok,ms){s.run.res.push([ok?1:0,Math.round(Math.max(0,Math.min(CY.cap,ms)))]);return s.run.res.length>=s.run.order.length}
// Fecha a rodada. Refazer os errados não conta como ciclo.
export function cyClose(s,today,shift){
let r=s.run,ok=r.res.filter(x=>x[0]).length,ms=r.res.reduce((a,x)=>a+x[1],0),miss=r.order.filter((_,i)=>!r.res[i][0]).sort((a,b)=>a-b),out={kind:r.kind,ok,n:r.order.length,ms,day:today}
if(r.kind==='ciclo'){s.hist.push({ok,n:out.n,ms,day:today,miss});s.hist=s.hist.slice(-30);if(s.hist.length>=s.goal)s.due=shift(today,CY.review)}
if(r.kind==='prova'){let part={};r.order.forEach((k,i)=>{let p=part[r.proof[k].part]??=[0,0];p[1]++;p[0]+=r.res[i][0]});out.part=part;s.proofs.push({day:today,part});s.proofs=s.proofs.slice(-10)}
s.run=null;return out}
const item=q=>!!q&&/^\w{5}$/.test(q.id)&&/^[\w\/ -]{15,90}$/.test(q.fen)&&Array.isArray(q.line)&&q.line.length>1&&q.line.length<40&&q.line.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))&&Number.isFinite(q.rt)&&/^\w{3,12}$/.test(q.th)
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,day=x=>/^\d{4}-\d\d-\d\d$/.test(x),PARTS=['iguais','cores','outros']
const partOk=p=>!!p&&typeof p==='object'&&Object.entries(p).every(([k,x])=>PARTS.includes(k)&&Array.isArray(x)&&x.length===2&&int(x[1],0,CY.max)&&int(x[0],0,x[1]))
export const cyOk=v=>!!v&&v.v===1&&Array.isArray(v.sets)&&v.sets.length<=CY.stored&&v.sets.every(s=>!!s&&/^[\w-]{1,40}$/.test(s.id)&&typeof s.name==='string'&&s.name.length<=80&&/^\w{3,12}$/.test(s.theme)&&int(s.goal,1,20)&&Array.isArray(s.items)&&s.items.length>0&&s.items.length<=CY.max&&s.items.every(item)&&(s.due===undefined||day(s.due))
&&Array.isArray(s.hist)&&s.hist.every(h=>int(h?.n,1,CY.max)&&int(h.ok,0,h.n)&&int(h.ms,0,CY.cap*CY.max)&&day(h.day)&&Array.isArray(h.miss)&&h.miss.every(i=>int(i,0,s.items.length-1)))&&Array.isArray(s.proofs)&&s.proofs.every(p=>day(p?.day)&&partOk(p.part))
&&(s.run===null||['ciclo','erros','prova'].includes(s.run?.kind)&&Array.isArray(s.run.order)&&s.run.order.length>0&&(s.run.kind!=='prova'||Array.isArray(s.run.proof)&&s.run.proof.length<=CY.max&&s.run.proof.every(x=>PARTS.includes(x?.part)&&item(x.q)))&&s.run.order.every(i=>int(i,0,(s.run.kind==='prova'?s.run.proof:s.items).length-1))&&Array.isArray(s.run.res)&&s.run.res.length<=s.run.order.length&&s.run.res.every(x=>Array.isArray(x)&&(x[0]===0||x[0]===1)&&int(x[1],0,CY.cap))))
export function cyUnique(v){let seen=new Set();for(let s of v.sets){let id=s.id,n=2;while(seen.has(id))id=s.id.slice(0,34)+'-'+n++;s.id=id;seen.add(id)}return v}
