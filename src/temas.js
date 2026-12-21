// ---------- Tema de um golpe: dada a posição e a linha do motor, diz qual motivo tático aparece.
// Regras próprias, a partir da definição de cada motivo. Sem certeza, não marca nada.
import {Chess} from 'chess.js'
const VAL={p:1,n:3,b:3,r:5,q:9,k:99},FILES='abcdefgh'
const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?FILES[x]+(y+1):null,xy=s=>[FILES.indexOf(s[0]),+s[1]-1]
const flip=c=>c==='w'?'b':'w'
const STEP={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};STEP.q=[...STEP.b,...STEP.r]
const JUMP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
// Peças inimigas que a peça desta casa alcança.
function reach(c,sq){
let p=c.get(sq),[x,y]=xy(sq),out=[],see=s=>{let q=s&&c.get(s);if(q&&q.color!==p.color)out.push({sq:s,...q})}
if(p.type==='p')for(let d of [-1,1])see(at(x+d,y+(p.color==='w'?1:-1)))
else if(p.type==='n')for(let [a,b] of JUMP)see(at(x+a,y+b))
else if(p.type==='k')for(let [a,b] of STEP.q)see(at(x+a,y+b))
else for(let [a,b] of STEP[p.type])for(let k=1;k<8;k++){let s=at(x+a*k,y+b*k);if(!s)break;if(c.get(s)){see(s);break}}
return out}
const guarded=(c,sq,color)=>c.attackers(sq,color).length>0
// Peça da casa sem defesa, ou atacada por outra de valor menor.
function weak(c,p){let foe=flip(p.color);return !guarded(c,p.sq,p.color)||c.attackers(p.sq,foe).some(s=>VAL[c.get(s).type]<VAL[p.type])}
// Raio x: a peça de longo alcance em sq vê uma inimiga e, atrás dela na mesma linha, outra inimiga.
function rays(c,sq){
let p=c.get(sq),out=[];if(!STEP[p.type])return out
let [x,y]=xy(sq)
for(let [a,b] of STEP[p.type]){let front=null
for(let k=1;k<8;k++){let s=at(x+a*k,y+b*k);if(!s)break;let q=c.get(s);if(!q)continue
if(q.color===p.color)break
if(!front){front={sq:s,...q};continue}
out.push({from:sq,front,back:{sq:s,...q}});break}}
return out}
function replay(fen,line){let c=new Chess(fen),steps=[];for(let u of line){let before=c.fen(),m;try{m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{break}steps.push({m,before,after:c.fen()})}return {steps,mate:c.isCheckmate()}}
function material(fen,color){let n=0;for(let ch of fen.split(' ')[0]){let v=VAL[ch.toLowerCase()];if(v&&v<99)n+=(ch<'a')===(color==='w')?v:-v}return n}
// fen: quem joga é quem dá o golpe. line: lances em uci. prev: lance que chegou aqui, se houver.
export function motifs(fen,line,prev){
let {steps,mate}=replay(fen,line),out=new Set();if(!steps.length)return out
let me=steps[0].m.color,mine=steps.filter(s=>s.m.color===me),foe=flip(me)
// Mate decide sozinho: os outros motivos da linha são só o caminho.
if(mate&&steps.at(-1).m.color===me)return out.add('mate')
let first=steps[0],gain=material(steps.at(-1).after,me)-material(fen,me)
// Pendurada: o primeiro lance captura uma peça sem defesa, e não é só a recaptura de uma troca.
if(first.m.captured&&first.m.captured!=='p'&&gain>=2){let c=new Chess(fen),swap=prev&&prev.to===first.m.to&&prev.captured&&VAL[prev.captured]>=VAL[first.m.captured],early=steps[2]?material(steps[2].after,me)-material(fen,me):gain
if(!swap&&early>=2&&!(first.m.captured==='q'&&steps[1]?.m.captured==='q')&&!guarded(c,first.m.to,foe))out.add('pendurada')}
for(let [i,s] of steps.entries()){if(s.m.color!==me)continue
let c=new Chess(s.after),later=steps.slice(i+1).filter(x=>x.m.color===me)
// Garfo: a peça que jogou ataca dois alvos e a linha captura um deles com ela.
if(s.m.piece!=='k'&&later.length){let kind=c.get(s.m.to).type,t=reach(c,s.m.to).filter(q=>q.type==='k'||VAL[q.type]>VAL[kind]||q.type!=='p'&&!guarded(c,q.sq,foe))
let where=s.m.to,won=false;for(let x of later.slice(0,2)){if(x.m.captured&&(t.some(q=>q.sq===x.m.to)||x.m.from===where))won=true;if(x.m.from===where)where=x.m.to}
// Se a peça que ataca é capturada na resposta, o ataque duplo não valeu.
// A não ser que quem capturou fosse um dos alvos e valha mais.
let took=steps[i+1]?.m.to===s.m.to&&steps[i+1].m,sold=took&&later[0].m.to===took.to&&t.some(q=>q.sq===took.from)&&(took.piece==='k'?0:VAL[took.piece])>VAL[kind]
if(t.length>1&&(took?sold:won))out.add('garfo')}
// Espeto: a peça da frente vale mais e sai; a de trás cai para a mesma peça.
let r=steps[i+1],z=steps[i+2]
if(r&&z&&z.m.captured)for(let q of rays(c,s.m.to))if(q.back.type!=='p'&&VAL[q.front.type]>VAL[q.back.type]&&r.m.from===q.front.sq&&z.m.from===s.m.to&&z.m.to===q.back.sq)out.add('espeto')}
// Cravada: peça inimiga presa ao rei, e isso conta no golpe.
for(let s of mine){let c=new Chess(s.after),i=steps.indexOf(s),next=steps.slice(i+1).find(x=>x.m.color===me)
for(let row of c.board())for(let p of row||[]){if(!p||p.color!==me||!STEP[p.type])continue
for(let q of rays(c,p.square)){let f=q.front,sees=reach(c,f.sq).some(x=>x.sq===s.m.to),r=steps[i+1]?.m
if(q.back.type!=='k')continue
let frozen=!c.moves({square:f.sq,verbose:true}).some(m=>m.to===s.m.to)
// 1) a presa não pode capturar quem acabou de jogar; 2) o lance criou a cravada numa peça que vale mais ou não tem para onde ir; 3) a presa cai em seguida
if(sees&&frozen||f.type!=='p'&&s.m.to===q.from&&VAL[f.type]>VAL[p.type]||f.type!=='p'&&next?.m.captured&&next.m.to===f.sq&&r?.from!==f.sq&&r?.piece!=='k'&&!c.moves({square:f.sq,verbose:true}).some(m=>m.to===p.square))out.add('cravada')}}}
return out}
// Temas medidos com os problemas do Lichess (CC0), na metade nunca usada no ajuste: só entra na tela quem passou de 85% nos dois sentidos.
export const PROVADOS=['mate','garfo','pendurada']
