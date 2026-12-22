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
