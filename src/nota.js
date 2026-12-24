// Contas da aba Problemas: nota, vidas, escolha e sequência de dias. Sem tela, para testar à parte.
export const PZ={start:900,rd:350,floor:55,itemRd:80,min:400,max:3000,hearts:5,regain:3,bands:[0,1000,1300,1600,2000]}
const Q=Math.LN10/400,G=rd=>1/Math.sqrt(1+3*Q*Q*rd*rd/Math.PI**2)
// Fórmula pública do Glicko-1, uma tentativa por vez. A incerteza começa alta e cai até o piso.
export function rate({r,rd},item,ok){
let g=G(PZ.itemRd),e=1/(1+10**(-g*(r-item)/400)),d=1/(Q*Q*g*g*e*(1-e)),v=1/(1/(rd*rd)+1/d)
return {r:Math.max(PZ.min,Math.min(PZ.max,r+Q*v*g*((ok?1:0)-e))),rd:Math.max(PZ.floor,Math.sqrt(v))}}
export const bandOf=r=>PZ.bands.findLastIndex(x=>r>=x)
// Vidas: 5 por dia. Errar tira uma; 3 acertos seguidos devolvem uma.
export function hearts(s,today){if(s.day!==today){s.day=today;s.h=PZ.hearts;s.run=0}return s.h}
export function beat(s,ok){if(ok){s.run++;if(s.run%PZ.regain===0&&s.h<PZ.hearts){s.h++;return 1}return 0}s.run=0;if(!s.h)return 0;s.h--;return -1}
// O mesmo problema para todos no mesmo dia do calendário.
export const dayItem=(key,n)=>Math.round(Date.parse(key+'T00:00:00Z')/864e5)%n
// Entre os mais próximos da nota, um ao acaso; nunca um já visto.
export function choose(list,r,seen,rnd=Math.random){
let fresh=list.filter(x=>!seen.has(x.id)),aim=r+(rnd()-.5)*160
return fresh.sort((a,b)=>Math.abs(a.rt-aim)-Math.abs(b.rt-aim))[Math.floor(rnd()*Math.min(8,fresh.length))]||null}
// Uma linha por problema: "id,fen,lances colados,nota". Promoção em maiúscula, para não confundir com a coluna b.
export function readPack(text){return text.split('\n').filter(Boolean).map(l=>{let [id,fen,mv,rt,th]=l.trim().split(',');return {id,fen:fen+' 0 1',line:mv.match(/[a-h][1-8][a-h][1-8][QRBN]?/g).map(u=>u.toLowerCase()),rt:+rt,...(th?{th}:{})}})}
// Sequência: dias cumpridos seguidos. Uma falha de um dia a cada 7 fica congelada: não apaga nem conta.
export function daysRun(on,today,shift){
let day=today,n=0,ice=[];if(!on(day))day=shift(day,-1)
for(;;){if(on(day)){n++;day=shift(day,-1);continue}
let before=shift(day,-1);if(!on(before)||ice.length&&shift(ice.at(-1),-7)<day)break
ice.push(day);day=before}
return {n,ice}}
