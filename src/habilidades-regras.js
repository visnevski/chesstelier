// Habilidades: contas puras, sem tela. Nenhum número daqui entra nas cinco notas do Caderno.
export const HB={min:12,games:3,strong:70,weak:60,high:20,mid:35}
// Intervalo de Wilson (95%): onde a taxa verdadeira provavelmente está, dado o tamanho da amostra.
export function habWilson(ok,n,z=1.96){
if(!n)return [0,100]
let p=ok/n,d=1+z*z/n,m=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
return [Math.max(0,100*(m-h)),Math.min(100,100*(m+h))]}
// list: evidências {ok,day,key}. key: partida ou exercício; sem partidas ou exercícios diferentes suficientes não há número.
export function habRate(list,least=1){
let n=list.length,ok=list.filter(x=>x.ok).length,kinds=new Set(list.map(x=>x.key)).size,[lo,hi]=habWilson(ok,n)
if(n<HB.min||kinds<least)return {n,ok,value:null,lo:null,hi:null,sure:0,kinds}
let w=hi-lo;return {n,ok,kinds,lo:Math.round(lo),hi:Math.round(hi),value:Math.round(100*ok/n),sure:w<=HB.high?3:w<=HB.mid?2:1}}
// Forte ou fraca só quando o intervalo inteiro está de um lado. No meio, não se afirma nada.
export const habSide=r=>r.value===null?'':r.lo>=HB.strong?'forte':r.hi<=HB.weak?'fraca':'meio'
// Mudança só é afirmada quando os dois intervalos não se cruzam.
export function habChange(now,old){
if(now.value===null||old.value===null)return null
return {d:now.value-old.value,real:now.lo>old.hi||now.hi<old.lo}}
export const habBetween=(list,from,to)=>list.filter(x=>x.day>=from&&x.day<=to)
// Retenção: do que foi acertado, quanto continuou certo quando voltou em outro dia.
export function habKept(tries){
let last=new Map(),out=[]
for(let x of [...tries].sort((a,b)=>a.at-b.at)){let k=x.src+'|'+x.item,o=last.get(k);if(o?.ok&&o.day<x.day)out.push({...x,key:k});last.set(k,x)}
return out}
// Reincidência: em quantas das partidas cada tema de erro apareceu.
export function habRecur(games){
let out=new Map()
for(let g of games)for(let [t,list] of Object.entries(g.themes)){let x=out.get(t)||{t,games:0,list:[]};x.games++;x.list.push(...list);out.set(t,x)}
return [...out.values()].filter(x=>x.games>1).sort((a,b)=>b.games-a.games||b.list.length-a.list.length)}
// O treino está ajudando? Só exercícios nunca vistos antes, e o que voltou depois de uma semana parado.
// spans: [início de agora, fim de agora, início de antes, fim de antes], em dias AAAA-MM-DD.
export function habProof(tries,[from,to,old,end]){
let seen=new Set(),last=new Map(),fresh=[],back=[],days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5)
for(let x of [...tries].sort((a,b)=>a.at-b.at)){let k=x.src+'|'+x.item,o=last.get(k)
if(!seen.has(k)){seen.add(k);fresh.push({...x,key:k})}
if(o?.ok&&days(o.day,x.day)>=7)back.push({...x,key:k})
last.set(k,x)}
let two=l=>{let now=habRate(habBetween(l,from,to),3),was=habRate(habBetween(l,old,end),3);return {now,was,diff:habChange(now,was)}}
let mid=(a,b)=>{let l=habBetween(fresh,a,b).filter(x=>x.src==='problemas'&&x.ok&&x.ms>0).map(x=>x.ms).sort((x,y)=>x-y);return {n:l.length,ms:l.length<HB.min?null:l[Math.floor(l.length/2)]}}
return {fresh:two(fresh),back:two(back),time:{now:mid(from,to),was:mid(old,end)}}}
