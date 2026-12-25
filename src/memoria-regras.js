// Respostas da Visão tática e da memória de posições, só pelas regras do jogo. Sem tela, para testar à parte.
import {Chess} from 'chess.js'
const other=c=>c==='w'?'b':'w'
// A mesma posição com a vez trocada; null quando isso seria ilegal (quem jogaria já está em xeque ou deixa o rei capturável).
export function passTurn(fen){let f=fen.split(' '),c;if(new Chess(fen).inCheck())return null;f[1]=other(f[1]);f[3]='-';try{c=new Chess(f.join(' '))}catch{return null}return c}
export function seeAnswers(fen,mode){
let out=new Set(),c=new Chess(fen)
// Peças adversárias sem nenhum defensor. O rei fica de fora; um defensor cravado ainda conta como defensor.
if(mode==='soltas'){let foe=other(c.turn());for(let row of c.board())for(let p of row)if(p&&p.color===foe&&p.type!=='k'&&!c.attackers(p.square,foe).length)out.add(p.square);return out}
if(mode==='ameacas'){let x=passTurn(fen);if(!x)return out;for(let m of x.moves({verbose:true}))if(m.captured)out.add(m.to);return out}
for(let m of c.moves({verbose:true})){if(mode==='xeques'){if(/[+#]/.test(m.san))out.add(m.from)}else if(m.captured)out.add(m.isEnPassant()?m.to[0]+m.from[1]:m.to)}
return out}
export const memMap=fen=>{let m=new Map(),r=8;for(let row of fen.split(' ')[0].split('/')){let f=0;for(let ch of row){if(/\d/.test(ch))f+=+ch;else m.set('abcdefgh'[f++]+r,ch)}r--}return m}
export const memFen=m=>Array.from({length:8},(_,r)=>{let s='',n=0;for(let f of 'abcdefgh'){let p=m.get(f+(8-r));if(p){s+=(n||'')+p;n=0}else n++}return s+(n||'')}).join('/')
// Certas, trocadas ou a mais, e esquecidas.
export function memScore(want,got){let right=[],wrong=[],miss=[];for(let [k,p] of got)(want.get(k)===p?right:wrong).push(k);for(let k of want.keys())if(!got.has(k))miss.push(k);return {right,wrong,miss,ok:!wrong.length&&!miss.length}}
