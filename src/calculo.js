// Contas do laboratório de cálculo. Sem tela, para testar à parte.
import {Chess} from 'chess.js'
export const CALC={depth:15,near:30,good:100,proof:150,slip:100,lines:4,plies:16}
const worth=x=>x.mate!=null?x.mate>0?2e4-x.mate:-2e4-x.mate:x.cp
// Letras das peças no idioma da tela, na ordem T C B D R do app (RNBQK em inglês).
export function toEnglish(token,letters){
let s=token.replace(/[!?.]+$/,'').replace(/0/g,'O').replace(/×/g,'x'),i=letters.reduce((b,l,k)=>s.startsWith(l)&&(b<0||l.length>letters[b].length)?k:b,-1)
if(i>=0)s='RNBQK'[i]+s.slice(letters[i].length)
let p=s.match(/=(.+?)([+#]?)$/);if(p){let k=letters.indexOf(p[1]);if(k>=0)s=s.slice(0,p.index)+'='+'RNBQK'[k]+p[2]}
return s}
// Lê uma variante. Para no primeiro lance ilegal e diz qual é e em que posição está.
export function readLine(fen,text,letters){
let c=new Chess(fen),moves=[],tokens=text.replace(/(^|\s)\d+\s*\.+/g,' ').replace(/…/g,' ').split(/[\s,;]+/).filter(Boolean)
for(let i=0;i<tokens.length;i++){
if(moves.length>=CALC.plies)return {moves,error:null,cut:true}
let m=null;try{m=c.move(toEnglish(tokens[i],letters))}catch{}
if(!m)return {moves,error:{at:i+1,token:tokens[i]}}
moves.push(m.lan)}
return {moves,error:null}}
// root: linhas do motor na posição. first: nota do 1º lance da variante. Só diz que perde com prova.
export function rateFirst(root,first){
let gap=worth(root)-worth(first)
if(gap<=CALC.near)return 'forte'
if(gap<=CALC.good||worth(first)>=300&&!(root.mate>0))return 'boa'
return gap>=CALC.proof?'perde':'boa'}
// Defesa esquecida: a resposta escrita vale bem menos, para o adversário, que a melhor.
export const missedReply=(best,given)=>worth(best)-worth(given)>=CALC.slip
// ---------- Etapa do pensamento que falhou. lines: [{uci:[lances],grade,miss,endLv}]; endLv e níveis vão de 0 (pretas muito melhor) a 4.
export const STAGES=['resposta','ordem','candidato','cedo','final','ameaca','avaliacao','confianca','ilegal']
export function thoughtGaps({lines,goodFirst,best=[],lv=null,view=null,view2=null,sure=null,threat=null,saw=null,illegal=0}){
let out=[],ok=lines.some(l=>l.grade==='forte'&&!l.miss),main=lines.find(l=>l.grade==='forte')||lines[0]
if(lines.some(l=>l.miss))out.push('resposta')
if(lines.length&&!lines.some(l=>goodFirst.includes(l.uci[0]))){
// Mesma ideia, ordem trocada: o melhor lance aparece mais adiante na própria variante.
if(lines.some(l=>l.uci.some((u,i)=>i>0&&i%2===0&&goodFirst.includes(u))))out.push('ordem');else out.push('candidato')}
if(main&&!main.miss&&main.grade==='perde'&&main.uci.length<3&&best.length>=3)out.push('cedo')
if(view2!=null&&main?.endLv!=null&&!main.miss&&Math.abs(view2-main.endLv)>=2)out.push(main.uci.length<3&&!out.includes('cedo')?'cedo':'final')
if(threat&&saw!=null&&saw!==threat)out.push('ameaca')
if(view!=null&&lv!=null&&Math.abs(view-lv)>=2)out.push('avaliacao')
if(sure===2&&!ok||sure===0&&ok)out.push('confianca')
if(illegal>0)out.push('ilegal')
return {ok,gaps:STAGES.filter(s=>out.includes(s))}}
// Posição calma: vários lances equivalentes, nenhum deles captura, xeque nem promoção, e as duas buscas concordam.
export function calmSpot(fen,shallow,deep){
if(deep.length<3||deep.some(x=>x.mate!=null)||!shallow.length)return false
let near=deep.filter(x=>worth(deep[0])-worth(x)<=60),c=new Chess(fen);if(near.length<3||Math.abs(worth(deep[0]))>200)return false
if(!deep.some(x=>x.pv[0]===shallow[0].pv[0]&&worth(deep[0])-worth(x)<=CALC.near))return false
return !c.inCheck()&&near.every(x=>{let m=c.moves({verbose:true}).find(m=>m.lan===x.pv[0]);return m&&!m.captured&&!m.promotion&&!/[+#]/.test(m.san)})}
// Posição de defesa: passar a vez custaria caro, e ainda existe lance que segura.
export const defendSpot=(now,pass)=>!!now&&!!pass&&worth(now)+worth(pass)>=200&&worth(now)>=-150&&worth(now)<=250
