// ---------- Tema de um golpe: dada a posição e a linha do motor, diz qual motivo tático aparece.
// Regras próprias, a partir da definição de cada motivo. Sem certeza, não marca nada.
import {Chess} from 'chess.js'
import {PIN_MODEL,PIN_CUT} from './cravada.js'
const VAL={p:1,n:3,b:3,r:5,q:9,k:99},FILES='abcdefgh'
const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?FILES[x]+(y+1):null,xy=s=>[FILES.indexOf(s[0]),+s[1]-1]
const flip=c=>c==='w'?'b':'w'
const STEP={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};STEP.q=[...STEP.b,...STEP.r]
const JUMP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
// Casas entre duas da mesma linha ou diagonal.
function between(a,b){let [x,y]=xy(a),[u,v]=xy(b),dx=u-x,dy=v-y;if(dx&&dy&&Math.abs(dx)!==Math.abs(dy)||!dx&&!dy)return [];let out=[];for(let k=1,n=Math.max(Math.abs(dx),Math.abs(dy));k<n;k++)out.push(at(x+Math.sign(dx)*k,y+Math.sign(dy)*k));return out}
// Peças inimigas que a peça desta casa alcança.
function reach(c,sq){
let p=c.get(sq),[x,y]=xy(sq),out=[],see=s=>{let q=s&&c.get(s);if(q&&q.color!==p.color)out.push({sq:s,...q})}
if(p.type==='p')for(let d of [-1,1])see(at(x+d,y+(p.color==='w'?1:-1)))
else if(p.type==='n')for(let [a,b] of JUMP)see(at(x+a,y+b))
else if(p.type==='k')for(let [a,b] of STEP.q)see(at(x+a,y+b))
else for(let [a,b] of STEP[p.type])for(let k=1;k<8;k++){let s=at(x+a*k,y+b*k);if(!s)break;if(c.get(s)){see(s);break}}
return out}
const guarded=(c,sq,color)=>c.attackers(sq,color).length>0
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
// Sinais de cravada de uma linha. Cada sinal é uma contagem ou sim/não, juntando todos os pares cravador/presa.
function pinSigns(steps,me){
let foe=flip(me),out=new Array(PIN_SIGNS).fill(0),hit=(i,v=1)=>{if(v>out[i])out[i]=v}
let mine=steps.filter(s=>s.m.color===me)
mine.forEach((s,n)=>{let c=new Chess(s.after),i=steps.indexOf(s),r=steps[i+1]?.m,z=steps[i+2]?.m,y=steps[i+4]?.m
for(let row of c.board())for(let p of row||[]){if(!p||p.color!==me||!STEP[p.type])continue
for(let q of rays(c,p.square)){let f=q.front,abs=q.back.type==='k',b=abs?0:16
if(!abs&&(f.type==='p'||VAL[q.back.type]<VAL[f.type]||VAL[q.back.type]<3||VAL[q.back.type]<=VAL[p.type]&&guarded(c,q.back.sq,foe)))continue
let made=s.m.to===q.from,sees=reach(c,f.sq),legal=c.moves({square:f.sq,verbose:true}).map(m=>m.to),stuck=x=>!abs||!legal.includes(x),onMe=sees.some(x=>x.sq===s.m.to),V1=VAL[f.type],Vp=VAL[p.type],pawn=f.type==='p'
let loose=!guarded(c,f.sq,foe),hits=c.attackers(f.sq,me).length,def=c.attackers(f.sq,foe).length
if(made)hit(b+0,pawn?1:2)
if(onMe&&stuck(s.m.to))hit(b+1,s.m.captured?2:1)
if(onMe&&stuck(s.m.to)&&c.attackers(s.m.to,foe).length===1)hit(b+2)
if(made&&!pawn)hit(b+3,V1>Vp?3:V1===Vp?2:1)
if(made&&!pawn&&hits>def)hit(b+4)
if(z?.captured&&z.to===f.sq&&r?.from!==f.sq)hit(b+5,pawn?1:z.from===p.square?3:2)
if(y?.captured&&y.to===f.sq&&r?.from!==f.sq)hit(b+6,pawn?1:2)
if(!pawn&&!made&&c.get(s.m.to)&&reach(c,s.m.to).some(x=>x.sq===f.sq))hit(b+7,VAL[c.get(s.m.to).type]<V1?2:1)
if(sees.some(x=>x.sq!==s.m.to&&VAL[x.type]>=3&&stuck(x.sq)&&(VAL[x.type]>V1||!guarded(c,x.sq,me))))hit(b+8,made?2:1)
if(z&&stuck(z.to)&&sees.some(x=>x.sq===z.to)||z&&f.type!=='p'&&STEP[f.type]&&r?.from!==f.sq&&stuck(z.to)&&z.captured&&c.attackers(z.to,foe).includes(f.sq))hit(b+9)
if(r?.from===f.sq)hit(b+10,r.to===p.square?2:1)
if(r?.from===f.sq&&z?.to===q.back.sq&&z.captured)hit(b+11)
if(r?.piece==='k')hit(b+12,made?2:1)
if(loose&&!pawn)hit(b+13)
if(!pawn&&!legal.length)hit(b+14)
if(!pawn)hit(b+15,n===0?2:1)}}})
let o=32,f=steps[0];out[o]=mine.length;out[o+1]=f.m.captured?VAL[f.m.captured]:0;out[o+2]=f.m.san.includes('+')?1:0;out[o+3]=VAL[f.m.piece]===99?0:VAL[f.m.piece]
out[o+4]=material(steps.at(-1).after,me)-material(f.before,me)
let c0=new Chess(f.before);for(let row of c0.board())for(let p of row||[])if(p&&p.color===me&&STEP[p.type])for(let q of rays(c0,p.square))if(q.back.type==='k')hit(o+5,q.front.type==='p'?1:2)
out[o+6]=steps[1]?.m.captured?VAL[steps[1].m.captured]:0
// alguma peça presa está num ataque que a linha explora de novo
for(let s of mine.slice(1)){let c=new Chess(s.before);for(let row of c.board())for(let p of row||[])if(p&&p.color===me&&STEP[p.type])for(let q of rays(c,p.square))if(q.back.type==='k'&&(s.m.to===q.front.sq))hit(o+7,q.front.type==='p'?1:s.m.from===p.square?3:2)}
return out}
const PIN_SIGNS=40
const pinScore=x=>PIN_MODEL.trees.reduce((f,t)=>{while(t.length>1)t=x[t[0]]>=t[1]?t[3]:t[2];return f+t[0]},PIN_MODEL.base)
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
if(r&&z&&z.m.captured)for(let q of rays(c,s.m.to))if(q.back.type!=='p'&&VAL[q.front.type]>VAL[q.back.type]&&r.m.from===q.front.sq&&z.m.from===s.m.to&&z.m.to===q.back.sq&&(VAL[q.back.type]>VAL[z.m.piece]||!guarded(new Chess(r.after),q.back.sq,foe)))out.add('espeto')
// Descoberto: um lance tira a peça da frente de outra, e a linha captura (ou dá xeque) com a que ficou aberta.
if(!s.m.san.startsWith('O-O')){let open=(a,b)=>between(a,b).includes(s.m.from),k=c.inCheck()&&c.findPiece({type:'k',color:foe})[0]
if(k&&c.attackers(k,me).some(x=>x!==s.m.to&&open(x,k)))out.add('descoberto')
if(r&&z?.m.captured&&z.m.from!==s.m.to&&z.m.to!==s.m.to&&!(r.m.captured&&r.m.to===z.m.to)&&open(z.m.from,z.m.to))out.add('descoberto')}}
// Atração: uma peça é oferecida, a dama, a torre ou o rei captura, e o lance seguinte ataca quem capturou, com ganho na linha.
for(let i=0;i+2<steps.length;i+=2){let a=steps[i].m,r=steps[i+1].m,b=steps[i+2].m,n=steps[i+4]?.m
if(!r.captured||r.to!==a.to||b.to===r.to||!'kqr'.includes(r.piece))continue
let king=r.piece==='k',hit=king?/[+#]/.test(b.san):new Chess(steps[i+2].after).attackers(r.to,me).includes(b.to)
if(hit&&(b.san.includes('#')||n?.captured&&(king||n.to===r.to)))out.add('atracao')}
// Cravada: muitos sinais fracos somados por um modelo pequeno.
if(pinScore(pinSigns(steps,me))>=PIN_CUT)out.add('cravada')
return out}
// Temas medidos com os problemas do Lichess (CC0), na metade nunca usada no ajuste: acerto de pelo menos 85%. Atração: 96% de acerto, 70% de cobertura. Desvio, defensor eliminado, interferência e peça encurralada foram medidos e ficaram fora (abaixo de 90%).
export const PROVADOS=['mate','garfo','pendurada','cravada','espeto','descoberto','atracao']
