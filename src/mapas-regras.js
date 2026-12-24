// Mapas do tabuleiro, só com a posição (FEN) e sem tela. Cada mapa devolve {marks:[[casa,tipo]],lines:[[de,para]],w:[casas],b:[casas]}.
// w e b são o que se lê em texto para cada lado. São regras fixas: descrevem a posição, não dizem quem está melhor.
import {Chess} from 'chess.js'
const F='abcdefgh',XY=s=>[F.indexOf(s[0]),+s[1]-1],SQ=(x,y)=>x>=0&&x<8&&y>=0&&y<8?F[x]+(y+1):null,opp=c=>c==='w'?'b':'w',VAL={p:1,n:3,b:3,r:5,q:9,k:99}
const DIAGS=[[1,1],[1,-1],[-1,1],[-1,-1]],LINES=[[1,0],[-1,0],[0,1],[0,-1]]
export const MAPS=['controle','mobilidade','fracas','rei','indefesas','peoes','linhas','cravadas','ameacas','passivas','postos','espaco']
const all=(c,k)=>c.board().flat().filter(p=>p&&(!k||p.color===k)),kingOf=(c,k)=>all(c,k).find(p=>p.type==='k').square,ALLSQ=[...F].flatMap(f=>[1,2,3,4,5,6,7,8].map(n=>f+n))
// Lances legais de um lado, mesmo sem ser a vez dele. Sem direito a en passant; em xeque do outro lado, devolve null.
export function movesOf(fen,k){let f=fen.split(' ');if(f[1]!==k){f[1]=k;f[3]='-'}try{let c=new Chess(f.join(' '));let o=new Chess(fen);if(o.turn()!==k&&o.inCheck())return null;return c.moves({verbose:true})}catch{return null}}
// Cravada absoluta: a peça não pode sair da linha sem expor o rei.
export function pins(fen){let c=new Chess(fen),out=[];for(let k of 'wb'){let [x,y]=XY(kingOf(c,k));for(let [dirs,types] of [[DIAGS,'bq'],[LINES,'rq']])for(let [a,b] of dirs){let mine=null;for(let i=1;i<8;i++){let s=SQ(x+a*i,y+b*i);if(!s)break;let p=c.get(s);if(!p)continue;if(p.color===k){if(mine)break;mine=s;continue}if(mine&&types.includes(p.type))out.push({side:k,sq:mine,from:s});break}}}return out}
// Atacantes que contam: peça cravada só ataca ao longo da linha da cravada.
function hitters(c,sq,k,pinned){return c.attackers(sq,k).filter(s=>{let p=pinned.find(p=>p.sq===s);if(!p)return true;if(sq===p.from)return true;let [a,b]=XY(kingOf(c,k)),[x,y]=XY(p.from),[u,v]=XY(sq);return (x-a)*(v-b)===(y-b)*(u-a)&&Math.min(a,x)<=u&&u<=Math.max(a,x)&&Math.min(b,y)<=v&&v<=Math.max(b,y)})}
const pawnsOf=(c,k)=>all(c,k).filter(p=>p.type==='p').map(p=>p.square)
// Um peão ainda pode vir a defender a casa?
const pawnCan=(pawns,k,sq)=>{let [x,y]=XY(sq),up=k==='w'?1:-1;return pawns.some(p=>{let [a,b]=XY(p);return Math.abs(a-x)===1&&(y-b)*up>=1})}
export function pawnFacts(fen){let c=new Chess(fen),out={};for(let k of 'wb'){let my=pawnsOf(c,k),his=pawnsOf(c,opp(k)),up=k==='w'?1:-1,file=s=>XY(s)[0]
let o={isolados:[],dobrados:[],passados:[],atrasados:[],rupturas:[]};for(let s of my){let [x,y]=XY(s),near=my.filter(p=>Math.abs(file(p)-x)===1)
if(!near.length)o.isolados.push(s);if(my.filter(p=>file(p)===x).length>1)o.dobrados.push(s)
if(!his.some(p=>Math.abs(file(p)-x)<2&&(XY(p)[1]-y)*up>0)&&!my.some(p=>file(p)===x&&(XY(p)[1]-y)*up>0))o.passados.push(s)
let next=SQ(x,y+up);if(near.length&&near.every(p=>(XY(p)[1]-y)*up>0)&&next&&c.attackers(next,opp(k)).some(q=>c.get(q).type==='p'))o.atrasados.push(s)
if(next&&!c.get(next)&&!o.passados.includes(s)){let [,b]=XY(next);if([-1,1].some(d=>{let q=SQ(x+d,b+up);return q&&c.get(q)?.type==='p'&&c.get(q).color!==k}))o.rupturas.push(next)}}
let wing=(l,a,b)=>l.filter(s=>file(s)>=a&&file(s)<=b).length;o.maioria=[wing(my,0,3)>wing(his,0,3)?'dama':'',wing(my,4,7)>wing(his,4,7)?'rei':''].filter(Boolean);out[k]=o}return out}
export function posMap(name,fen,side='w'){
let c=new Chess(fen),P=pins(fen),out={marks:[],lines:[],w:[],b:[]},add=(k,s,type)=>{if(!out[k].includes(s))out[k].push(s);out.marks.push([s,type||k])}
if(name==='controle')for(let s of ALLSQ){let w=hitters(c,s,'w',P).length,b=hitters(c,s,'b',P).length;if(w>b)add('w',s);else if(b>w)add('b',s);else if(w)out.marks.push([s,'ambos'])}
if(name==='mobilidade')for(let k of 'wb'){let l=movesOf(fen,k);if(!l){out[k+'x']=true;continue}for(let p of all(c,k)){if('pk'.includes(p.type))continue;let n=l.filter(m=>m.from===p.square).length;out.marks.push([p.square,n<3?'baixa':n<7?'media':'alta',n]);if(n<3)out[k].push(p.square)}}
if(name==='fracas')for(let k of 'wb'){let my=pawnsOf(c,k),foe=opp(k);for(let s of ALLSQ){let r=k==='w'?+s[1]:9-+s[1];if(r<3||r>4||c.get(s)?.type==='p'&&c.get(s).color===k)continue;if(!pawnCan(my,k,s)&&hitters(c,s,foe,P).length)add(k,s)}}
if(name==='rei')for(let k of 'wb'){let q=kingOf(c,k),[x,y]=XY(q),foe=opp(k),up=k==='w'?1:-1;for(let a of [-1,0,1])for(let b of [-1,0,1]){let s=SQ(x+a,y+b);if(!s||s===q)continue;let h=hitters(c,s,foe,P);if(!h.length)continue;let d=hitters(c,s,k,P).filter(z=>z!==q).length;add(k,s,h.length>d?'perigo':'tensao');for(let z of h)if(!out.lines.some(l=>l[0]===z&&l[2]===k))out.lines.push([z,s,k])}
for(let a of [-1,0,1]){if(x+a<0||x+a>7)continue;if(!pawnsOf(c,k).some(s=>XY(s)[0]===x+a))(out[k+'f']??=[]).push(F[x+a])}}
if(name==='indefesas')for(let p of all(c)){if(p.type==='k')continue;let h=hitters(c,p.square,opp(p.color),P),d=hitters(c,p.square,p.color,P);if(!h.length&&d.length)continue;if(h.length&&(!d.length||h.some(s=>VAL[c.get(s).type]<VAL[p.type])))add(p.color,p.square,'perigo');else if(!d.length&&p.type!=='p')add(p.color,p.square,'solta')}
if(name==='peoes'){let f=pawnFacts(fen);out.facts=f;for(let k of 'wb'){for(let s of f[k].passados)add(k,s,'forte');for(let s of [...f[k].isolados,...f[k].dobrados,...f[k].atrasados])if(!out[k].includes(s))add(k,s,'perigo');for(let s of f[k].rupturas)out.marks.push([s,'ruptura'])}}
if(name==='linhas'){let w=pawnsOf(c,'w'),b=pawnsOf(c,'b');for(let f of F){let hw=w.some(s=>s[0]===f),hb=b.some(s=>s[0]===f);if(hw&&hb)continue;let t=!hw&&!hb?'aberta':'semi';for(let n=1;n<9;n++)out.marks.push([f+n,t]);if(t==='aberta'){out.w.push(f);out.b.push(f)}else out[hw?'b':'w'].push(f)}
for(let p of all(c))if('bq'.includes(p.type)){let [x,y]=XY(p.square);for(let [a,b] of DIAGS){let n=0,last=null;for(let i=1;i<8;i++){let s=SQ(x+a*i,y+b*i);if(!s)break;last=s;n++;if(c.get(s))break}if(n>=4)out.lines.push([p.square,last,p.color])}}}
if(name==='cravadas')for(let p of P){add(p.side,p.sq,'perigo');out.lines.push([p.from,p.sq,opp(p.side)])}
if(name==='passivas')for(let k of 'wb'){let l=movesOf(fen,k);if(!l){out[k+'x']=true;continue}for(let p of all(c,k)){if('pk'.includes(p.type))continue;let safe=l.filter(m=>m.from===p.square&&!c.attackers(m.to,opp(k)).some(s=>VAL[c.get(s).type]<VAL[p.type])),r=k==='w'?+p.square[1]:9-+p.square[1];if(safe.length<=2&&r<=2)add(k,p.square,'baixa')}}
if(name==='postos')for(let k of 'wb'){let foe=pawnsOf(c,opp(k));for(let s of ALLSQ){let r=k==='w'?+s[1]:9-+s[1];if(r<4||r>6||c.get(s)?.type==='p')continue;if(!pawnCan(foe,opp(k),s)&&c.attackers(s,k).some(z=>c.get(z).type==='p'))add(k,s)}}
if(name==='espaco')for(let k of 'wb'){let foe=opp(k);for(let s of ALLSQ){let r=k==='w'?+s[1]:9-+s[1];if(r<5)continue;if(hitters(c,s,k,P).length&&!c.attackers(s,foe).some(z=>c.get(z).type==='p'))add(k,s)}}
return out}
