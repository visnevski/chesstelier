// Repertório próprio: árvore editável com comentários e avaliações, PGN com variantes, posições que se repetem por ordens diferentes, lacunas e desvios. Sem tela.
import {Chess} from 'chess.js'
export const MR={plies:60,nodes:6000,note:600,name:80,reps:40,min:2,game:40}
export const MR_MARKS=['!!','!','!?','?!','?','??','=','+=','=+','±','∓','+-','-+','∞']
const NAGS={1:'!',2:'?',3:'!!',4:'??',5:'!?',6:'?!',10:'=',13:'∞',14:'+=',15:'=+',16:'±',17:'∓',18:'+-',19:'-+'},NAG_OF=Object.fromEntries(Object.entries(NAGS).map(([k,v])=>[v,k]))
export const mrNode=san=>({san,kids:[]})
// Mesma posição, mesma vez, mesmos roques e en passant: os contadores não contam.
export const mrKey=fen=>fen.split(' ').slice(0,4).join(' ')
export const mrAt=(tree,path)=>{let x=tree;for(let s of path){x=x.kids.find(k=>k.san===s);if(!x)return null}return x}
export const mrCount=tree=>{let n=0,st=[...tree.kids];while(st.length){let x=st.pop();n++;st.push(...x.kids)}return n}
export const mrFen=path=>{let c=new Chess();for(let s of path)c.move(s);return c.fen()}
// Percorre a árvore com a posição de cada nó; visit(no, caminho, fenAntes, fenDepois).
export function mrWalk(tree,visit){let c=new Chess(),go=(x,path)=>{for(let k of x.kids){let a=c.fen();c.move(k.san);let p=[...path,k.san];visit(k,p,a,c.fen());go(k,p);c.undo()}};go(tree,[])}
export const mrLines=tree=>{let out=[],go=(x,p)=>{if(!x.kids.length){if(p.length)out.push(p);return}for(let k of x.kids)go(k,[...p,k.san])};go(tree,[]);return out}
export function mrAdd(tree,path,san){let x=mrAt(tree,path);if(!x)return null;let c=new Chess(mrFen(path)),m;try{m=c.move(san)}catch{return null}let k=x.kids.find(y=>y.san===m.san);if(!k&&path.length<MR.plies)x.kids.push(k=mrNode(m.san));return k||null}
export function mrMerge(into,from){for(let k of from.kids){let x=into.kids.find(y=>y.san===k.san);if(!x)into.kids.push(k);else{if(!x.c&&k.c)x.c=k.c;if(!x.g&&k.g)x.g=k.g;if(k.fav)x.fav=true;mrMerge(x,k)}}return into}
export const mrOk=v=>{let n=0,node=(x,d)=>++n<=MR.nodes*MR.reps&&d<=MR.plies+1&&x&&typeof x==='object'&&(d===0||typeof x.san==='string'&&/^[A-Za-z0-9+#=\-]{2,8}$/.test(x.san))&&(x.c===undefined||typeof x.c==='string'&&x.c.length<=MR.note)&&(x.g===undefined||MR_MARKS.includes(x.g))&&(x.fav===undefined||x.fav===true)&&Array.isArray(x.kids)&&x.kids.every(k=>node(k,d+1))
return !!v&&Array.isArray(v.reps)&&v.reps.length<=1000&&v.reps.every(r=>typeof r?.id==='string'&&/^[\w-]{1,40}$/.test(r.id)&&typeof r.name==='string'&&r.name.length<=MR.name&&(r.side==='w'||r.side==='b')&&node(r.tree,0))&&(v.cards===undefined||v.cards&&typeof v.cards==='object'&&Object.entries(v.cards).every(([k,c])=>/^[wb]\|/.test(k)&&k.length<120&&c&&[c.s,c.d,c.n,c.ok,c.lapses].every(Number.isFinite)&&/^\d{4}-\d\d-\d\d$/.test(c.due)&&/^\d{4}-\d\d-\d\d$/.test(c.last)))}
// ---- PGN
// Lê uma ou mais partidas com variantes aninhadas, comentários e avaliações. bad: partidas puladas (posição inicial diferente ou lance ilegal logo no começo).
// Juntar duas cópias pode repetir o código de um repertório editado dos dois lados: ficam os dois.
export function mrUnique(v){let seen=new Set();for(let r of v.reps){let id=r.id,n=2;while(seen.has(id))id=r.id.slice(0,34)+'-'+n++;r.id=id;seen.add(id)}return v}
export function mrRead(text){
let tree=mrNode(''),out={tree,games:0,bad:0,cut:0,names:[]},s=String(text).replace(/^\uFEFF/,''),i=0,tags={},open=false,c=new Chess(),stack=[],node=tree,path=[],count=0,skip=false,dead=0
let start=()=>{open=true;c=new Chess();stack=[];node=tree;path=[];dead=0;skip=!!(tags.FEN&&mrKey(tags.FEN)!==mrKey(new Chess().fen()))||!!(tags.Variant&&!/^(standard|from position)$/i.test(tags.Variant));if(skip)out.bad++;else{out.games++;let n=tags.StudyName||tags.Event;if(n&&n!=='?'&&!out.names.includes(n))out.names.push(n)}}
let end=()=>{open=false;tags={}}
let note=x=>{x=x.replace(/\[%[^\]]*\]/g,'').replace(/\s+/g,' ').trim();if(x&&node!==tree&&!dead&&!skip)node.c=((node.c?node.c+' ':'')+x).slice(0,MR.note)}
while(i<s.length){let ch=s[i]
if(/\s/.test(ch)){i++;continue}
if(ch==='%'&&(i===0||s[i-1]==='\n')){i=(s.indexOf('\n',i)+1)||s.length;continue}
if(ch==='['){let m=/^\[\s*(\w+)\s*"((?:[^"\\]|\\.)*)"\s*\]/.exec(s.slice(i,i+2000));if(m){if(open)end();tags[m[1]]=m[2].replace(/\\(.)/g,'$1');i+=m[0].length;continue}i++;continue}
if(!open)start()
if(ch==='{'){let e=s.indexOf('}',i);if(e<0)e=s.length;note(s.slice(i+1,e));i=e+1;continue}
if(ch===';'){let e=s.indexOf('\n',i);if(e<0)e=s.length;note(s.slice(i+1,e));i=e+1;continue}
if(ch==='('){stack.push([path.slice(),node,dead]);if(!dead&&path.length){path=path.slice(0,-1);node=mrAt(tree,path);c.undo()}else dead++;i++;continue}
if(ch===')'){let b=stack.pop();if(b){path=b[0];node=b[1];dead=b[2];c=new Chess();for(let m of path)c.move(m)}i++;continue}
if(ch==='$'){let m=/^\$(\d+)/.exec(s.slice(i,i+6));if(m&&NAGS[m[1]]&&node!==tree&&!dead&&!skip)node.g=NAGS[m[1]];i+=m?m[0].length:1;continue}
let m=/^(1-0|0-1|1\/2-1\/2|\*)/.exec(s.slice(i,i+8));if(m){end();i+=m[0].length;continue}
m=/^\d+\s*\.(\s*\.)*/.exec(s.slice(i,i+14));if(m){i+=m[0].length;continue}
m=/^([^\s(){};$]+)/.exec(s.slice(i,i+40));let word=m[0];i+=word.length
if(skip||dead)continue
let mark=/[!?]+$/.exec(word)?.[0],san=word.replace(/[!?]+$/,'').replace(/^\.+/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O');if(!san||san==='e.p.')continue
let mv;try{mv=c.move(san)}catch{out.cut++;dead=1;continue}
if(path.length>=MR.plies||count>=MR.nodes){c.undo();out.cut++;dead=1;continue}
let k=node.kids.find(x=>x.san===mv.san);if(!k){node.kids.push(k=mrNode(mv.san));count++}
if(MR_MARKS.includes(mark))k.g=mark
node=k;path.push(mv.san)}
return out}
const esc=s=>s.replace(/[{}]/g,'')
export function mrWrite(rep){
let out=[],num=(ply,force)=>ply%2?Math.ceil(ply/2)+'. ':force?ply/2+'... ':''
let one=(k,ply,force)=>{out.push(num(ply,force)+k.san+(k.g?' $'+NAG_OF[k.g]:'')+(k.c?' {'+esc(k.c)+'}':''))}
let go=(x,ply,force)=>{let [a,...rest]=x.kids;if(!a)return;one(a,ply,force);let broke=!!a.c
for(let v of rest){out.push('(');one(v,ply,true);go(v,ply+1,!!v.c);out.push(')');broke=true}
go(a,ply+1,broke)}
go(rep.tree,1,true)
let body=out.join(' ').replace(/\( /g,'(').replace(/ \)/g,')'),lines=[],line='';for(let w of body.split(' ')){if(line.length+w.length>78){lines.push(line);line=w}else line+=(line?' ':'')+w}lines.push(line)
return '[Event "'+rep.name.replace(/[\\"]/g,'')+'"]\n[Site "?"]\n[Date "????.??.??"]\n[Round "?"]\n[White "?"]\n[Black "?"]\n[Result "*"]\n[Orientation "'+(rep.side==='w'?'white':'black')+'"]\n\n'+lines.join('\n')+' *\n'}
// ---- Posições
// Grafo: posição -> lances preparados nela, por qualquer ordem. Ciclos não prendem: cada posição entra uma vez.
export function mrGraph(tree,side){
let g=new Map(),at=(fen,path)=>{let k=mrKey(fen),x=g.get(k);if(!x)g.set(k,x={fen,mine:fen.split(' ')[1]===side,paths:[],moves:new Map()});return x}
at(new Chess().fen()).paths.push([])
mrWalk(tree,(n,path,a,b)=>{let x=at(a),y=at(b);let m=x.moves.get(n.san);if(!m)x.moves.set(n.san,m={san:n.san,to:mrKey(b),main:false,fav:false,nodes:[]});m.nodes.push(n);if(n.fav)m.fav=true;y.paths.push(path)})
return g}
// Posições alcançadas por caminhos diferentes.
export const mrTranspositions=g=>[...g.values()].filter(x=>x.paths.length>1).map(x=>({fen:x.fen,paths:x.paths}))
// Dois lances seus diferentes na mesma posição, fora das linhas secundárias marcadas: vale avisar.
// Compara o plano com as partidas. games: [{sans,res,...}] só do lado certo.
export function mrCompare(g,games){
let keys=new Map(),mine=new Map(),his=new Map(),end=new Map(),used=0,depth=0,full=0,start=mrKey(new Chess().fen())
if(!g.get(start)?.moves.size)return {games:games.length,used:0,depth:0,full:0,mine:[],his:[],end:[]}
let add=(map,k,v,gm)=>{let x=map.get(k);if(!x)map.set(k,x={...v,n:0,w:0,d:0,l:0,games:[]});x.n++;if(gm.res in {w:1,d:1,l:1})x[gm.res]++;x.games.push(gm)}
for(let gm of games){let c=new Chess(),last=null,i=0,hit=0
for(;i<Math.min(gm.sans.length,MR.game);i++){let k=mrKey(c.fen()),x=g.get(k);if(x)last=x
let fen=c.fen(),m;try{m=c.move(gm.sans[i])}catch{break}
if(!x){
// Fora do plano, mas pode voltar por transposição mais à frente.
continue}
if(!x.moves.size){add(end,k,{fen,path:gm.sans.slice(0,i),next:m.san},gm);hit=i;break}
if(x.moves.has(m.san)){hit=i+1;continue}
// Volta adiante para o repertório?
let z=new Chess(c.fen()),back=false;for(let j=i+1;j<Math.min(gm.sans.length,i+7);j++){try{z.move(gm.sans[j])}catch{break}let y=g.get(mrKey(z.fen()));if(y){back=true;break}}
if(back)continue
add(x.mine?mine:his,k+'|'+m.san,{fen,path:gm.sans.slice(0,i),san:m.san,plan:[...x.moves.keys()]},gm);break}
if(hit){used++;depth+=hit}
if(last&&!last.moves.size)full++}
let sort=m=>[...m.values()].sort((a,b)=>b.n-a.n)
return {games:games.length,used,depth:used?depth/used:0,full,mine:sort(mine),his:sort(his),end:sort(end)}}
// Lacunas: respostas do rival conhecidas na base ou vistas nas partidas que o repertório não cobre. known(path) -> sans da base.
export function mrGaps(g,known,seen){
let out=[];for(let x of g.values()){if(x.mine||!x.moves.size)continue
let path=x.paths[0],book=known(path),his=seen.filter(y=>mrKey(y.fen)===mrKey(x.fen))
for(let y of his)out.push({fen:x.fen,path,san:y.san,n:y.n,book:book.includes(y.san)})
for(let san of book)if(!x.moves.has(san)&&!his.some(y=>y.san===san)){let c=new Chess(x.fen);try{c.move(san)}catch{continue}if(!g.has(mrKey(c.fen())))out.push({fen:x.fen,path,san,n:0,book:true})}}
return out.sort((a,b)=>b.n-a.n||a.path.length-b.path.length)}
// ---- Memória por posição. s: dias até cair de "lembro bem"; d: dificuldade de 1 a 10.
export const MM={first:1,max:180,slow:12000,day:30}
export function mmNext(card,ok,ms,today){
let x=card?{...card}:{s:0,d:5,n:0,ok:0,lapses:0,due:today,last:today},gone=card?Math.max(0,(Date.parse(today)-Date.parse(card.last))/864e5):0,slow=Number.isFinite(ms)&&ms>MM.slow
x.n++;if(ok){x.ok++
// Lembrar depois de esperar mais vale mais; lance difícil ou lento cresce menos. No mesmo dia não cresce de novo.
if(!x.s)x.s=slow?1:MM.first*2;else if(gone>=1)x.s=Math.min(MM.max,x.s*(1+(11-x.d)/6*(slow?.5:1)*Math.min(1.5,gone/x.s)))
x.d=Math.max(1,x.d-(slow?0:.4))}
else{x.lapses++;x.s=Math.max(1,x.s*.35);x.d=Math.min(10,x.d+1.2)}
x.s=Math.round(x.s*100)/100;x.d=Math.round(x.d*10)/10
x.last=today;x.due=new Date(Date.parse(today+'T00:00:00Z')+864e5*(ok?Math.max(1,Math.round(x.s)):1)).toISOString().slice(0,10);return x}
// Fila do dia: vencidas primeiro pelas que aparecem mais nas partidas e atrasaram mais; novas depois; com teto diário.
export function mmQueue(cards,keys,seen,today,cap=MM.day,fresh=10){
let rows=keys.map(k=>{let c=cards[k],n=seen.get(k)||0;return {k,c,n,late:c?Math.max(0,(Date.parse(today)-Date.parse(c.due))/864e5)/Math.max(1,c.s):0}})
let due=rows.filter(x=>x.c&&x.c.due<=today).sort((a,b)=>(b.late+1)*(1+Math.log2(1+b.n))*(1+b.c.lapses/4)-(a.late+1)*(1+Math.log2(1+a.n))*(1+a.c.lapses/4))
return [...due.slice(0,cap),...rows.filter(x=>!x.c).sort((a,b)=>b.n-a.n).slice(0,Math.max(0,Math.min(fresh,cap-due.length)))].map(x=>x.k)}
