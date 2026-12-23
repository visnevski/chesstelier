// ---------- Livros: achar os diagramas do PDF em segundo plano, com o livro já aberto.
const eyes=[],exKey=(id,x)=>id+'*'+x,cropKey=(id,x)=>id+'+'+x
const rawExercises=async id=>(await shelfTx('readonly',(s,out)=>out(s('partes').getAll(IDBKeyRange.bound(id+'*',id+'*\uffff'))))).sort((a,b)=>a.pag-b.pag||(a.serie&&b.serie?a.rotulo-b.rotulo:a.i-b.i))
// Classificação de apresentação. As correções e os registros originais ficam intactos.
function bookExamples(list){
let numbered=new Set(list.filter(x=>x.serie).map(x=>x.pag))
return list.map(x=>{
if(x.tipo!=='exercicio'||x.serie||x.teste||x.ia||x.fonte||x.user?.fen||x.user?.ok||!x.placement)return x
if(x.prosa||numbered.size&&!numbered.has(x.pag)&&!x.rotulo&&!x.mate&&x.motivos?.includes('semSolucao')&&!x.duvidosas?.length)return {...x,exemplo:true}
return x})
}
const exOf=async id=>bookExamples(await rawExercises(id))
const canSeeBoards=()=>typeof OffscreenCanvas==='function'&&!!OffscreenCanvas.prototype.convertToBlob
function newEye(){
let w=new Worker(READER+'diagramas.js'),calls=new Map(),seq=0;w.onmessage=({data:{id,ok,v}})=>{let c=calls.get(id);calls.delete(id);w.busy--;c?.[ok?0:1](ok?v:Error(v))}
w.close=()=>{w.terminate();for(let c of calls.values())c[1](Error('cancel'));calls.clear()};w.onerror=w.close;w.busy=0
w.ask=(d,move)=>new Promise((ok,no)=>{w.busy++;calls.set(++seq,[ok,no]);w.postMessage({id:seq,...d},move)});eyes.push(w)}
function closeEyes(){for(let w of eyes.splice(0))w.close()}
const times=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
// Imagens quadradas da página, pela lista de desenho do PDF. É onde quase todo diagrama está.
async function imageBoxes(p,v,W){
let ops=await p.getOperatorList(),O=pdfLib.OPS,st=[],m=[1,0,0,1,0,0],out=[]
ops.fnArray.forEach((f,i)=>{let a=ops.argsArray[i]
if(f===O.save)st.push(m);else if(f===O.restore)m=st.pop()||m;else if(f===O.transform)m=times(m,a);else if(f===O.paintFormXObjectBegin){st.push(m);if(a[0])m=times(m,a[0])}else if(f===O.paintFormXObjectEnd)m=st.pop()||m
else if(f===O.paintImageXObject||f===O.paintInlineImageXObject||f===O.paintImageMaskXObject){let k=times(v.transform,m),xs=[k[4],k[4]+k[0],k[4]+k[2],k[4]+k[0]+k[2]],ys=[k[5],k[5]+k[1],k[5]+k[3],k[5]+k[1]+k[3]],x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;if(w/h>.75&&w/h<1.33&&w>W*.15&&w<W*.9)out.push({x:x-w*.04,y:y-h*.04,w:w*1.08,h:h*1.08})}})
// A imagem da grade inteira não pode tomar a vaga de um dos tabuleiros.
return out.filter(a=>out.filter(b=>b.w<a.w*.55&&b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w+3&&b.y+b.h<=a.y+a.h+3).length<2).slice(0,32)}
async function seePage(doc,n,gs){
let W=1240,p=await doc.getPage(n),escala=W/p.getViewport({scale:1}).width,v=p.getViewport({scale:escala}),H=Math.min(2600,Math.round(v.height)),cv=new OffscreenCanvas(W,H),cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H)
await p.render({canvasContext:cx,viewport:v,canvas:null}).promise;let caixas=gs?.length?gs.map(g=>({x:(g.x-g.w*.05)*escala,y:(g.y-g.w*.05)*escala,w:g.w*1.1*escala,h:(g.h+g.w*.1)*escala,certa:1})):await imageBoxes(p,v,W).catch(()=>[]);p.cleanup();if(!eyes.length)throw Error('cancel')
let bmp=cv.transferToImageBitmap(),w=eyes.reduce((a,b)=>b.busy<a.busy?b:a);return w.ask({bmp,caixas,escala},[bmp])}
const sameSpot=(d,g)=>Math.abs(d.x-g.x)<g.w*.3&&Math.abs(d.y-g.y)<g.w*.3
function learnPage(votos,gs,l){for(let g of gs){let d=l.find(d=>sameSpot(d,g));if(d?.placement&&!g.outra)aprende(votos[g.n]||={},d.placement,g.c)}}
const mapsOf=v=>Object.fromEntries(Object.entries(v).map(([n,x])=>[n,mapaDe(x)]))
// Com o mapa aprendido, a posição sai dos glifos; a imagem fica só para o que o mapa não resolve.
async function gridMaps(b,votos){
let mapas={...mapsOf(votos),...MAPAS}
for(let p of await savedPages(b.id)){if(!p.grades)continue
let diags=p.grades.map(g=>{let d=fromGrid(g,mapas);return d.placement?d:p.diags.find(x=>sameSpot(x,g))||d});await shelfPut('partes',pageKey(b.id,p.n),{...p,dg:1,diags})}}
// Cada página fica salva; parar no meio não perde nada.
async function findDiagrams(j){
let b=j.livro;j.diagramas=true;j.visto=j.achados=0;let todas=await savedPages(b.id),G=new Map(todas.filter(p=>p.grades).map(p=>[p.n,p.grades])),votos={},faltam=todas.filter(p=>!p.dg).map(p=>p.n);for(let p of todas)if(p.grades&&p.dg)learnPage(votos,p.grades,p.diags.filter(d=>!d.fonte));todas=null;j.faltam=faltam.length;diagramProgress()
for(let i=smallDevice()?1:Math.max(1,Math.min(3,(navigator.hardwareConcurrency||4)>>1));i>eyes.length;)newEye()
let curso=new Set(),erro=0,limite=eyes.length+1
for(let n of faltam){
while(j.pausado&&!j.fim)await new Promise(r=>setTimeout(r,300))
if(j.fim)return
// Fonte de xadrez já aprendida: não precisa mais desenhar a página.
let gs=G.get(n);if(gs&&sabe(votos,gs)&&gs.every(g=>fromGrid(g,mapsOf(votos)).placement)){j.visto++;j.achados+=gs.length;diagramProgress();continue}
let one=seePage(j.doc,n,gs).catch(e=>{if(j.fim||!eyes.length)throw e;erro++;return []}).then(async l=>{if(j.fim)return
if(gs)learnPage(votos,gs,l)
await shelfTx('readwrite',s=>{let r=s('partes').get(pageKey(b.id,n));r.onsuccess=()=>{if(!r.result||j.fim)return;s('partes').put({...r.result,dg:1,diags:l.map(({img,...d})=>d)},pageKey(b.id,n));l.forEach((d,k)=>s('partes').put(d.img,cropKey(b.id,'d'+n+'.'+k)))}})
j.visto++;j.achados+=l.length;diagramProgress()})
curso.add(one);one.then(()=>curso.delete(one),()=>curso.delete(one));if(curso.size>=limite)await Promise.race(curso)
// Deixa a tela respirar entre as páginas.
await new Promise(r=>setTimeout(r,0))}
await Promise.all(curso);if(j.fim)return
if(erro&&erro===faltam.length)throw Error('diagramas')
if(G.size)await gridMaps(b,votos)
b.dg=1;j.montando=true;diagramProgress();await buildBook(b);j.diagramas=false}
function diagramProgress(){
let j=pdfJob,el=$('#bkEyes');if(!el||!j?.diagramas||bk.id!==j.livro.id)return
html('#bkEyes',j.montando?'<p>'+t('Ligando os diagramas às soluções…|Uniendo los diagramas con las soluciones…|Linking diagrams to solutions…')+'</p>':'<p>'+t('Procurando diagramas: |Buscando diagramas: |Looking for diagrams: ')+j.visto+' / '+j.faltam+t(' páginas, | páginas, | pages, ')+plural(j.achados,'achado/achados|encontrado/encontrados|found/found')+(j.pausado?' · '+t('pausado|en pausa|paused'):'')+'</p><progress max="1" value="'+(j.visto/Math.max(1,j.faltam)).toFixed(3)+'"></progress><div class="bkActs"><button data-bk="pausaEyes">'+(j.pausado?t('Continuar|Continuar|Resume'):t('Pausar|Pausar|Pause'))+'</button><button data-bk="paraEyes">'+t('Parar por aqui|Parar aquí|Stop here')+'</button></div>')}
// Junta o que o leitor montou com o que a pessoa já decidiu em cada posição.
// A linha legal só entra no treino após a conferência do motor.
async function verifySeries(r,b,manual=false){
let job=pdfJob
for(let x of r.exercicios){
if(!x.serie||!x.motivos.includes('motorPendente'))continue
if(!manual&&(!job||job.livro?.id!==b.id||job.fim))break
try{
let ok=true
for(let i=0;i<x.main.length;i+=2){
let fen=i?x.nos[x.main[i-1]].fen:x.fen,n=x.nos[x.main[i]],u=n.uci
let [best]=await askEngine(fen,{depth:14})
if(!best||job?.fim)throw Error('motor')
if(!i)x.motor={...best}
if(best.pv[0]!==u){
let [alt]=await askEngine(fen,{depth:14,moves:[u]})
if(!alt||alt.pv[0]!==u)throw Error('motor')
if(!(alt.mate>0||best.cp!=null&&alt.cp!=null&&alt.cp>=best.cp-60)){
ok=false;x.falha=n.san;x.conflito={fen,best,alt};break}}
}
x.motor.livro=ok;x.motivos=ok?[]:['discorda']
if(ok){x.sinal='verde';x.prova='solucao';if(manual)return;r.relatorio.exercicios.amarelo--;r.relatorio.exercicios.verde=(r.relatorio.exercicios.verde||0)+1;r.relatorio.lances+=x.main.length}
}catch{delete x.motor;break}
}}
function saveExercises(s,b,r,velhos){
let onde=new Map();r.partes.forEach((p,c)=>p.parte.diags.forEach(d=>onde.set(d.id,c)))
for(let x of r.exercicios){
let o=velhos.get(x.id),cap=onde.get(x.id)??0,y={...x,cap};if(x.tipo==='posicao')y.no=r.partes[cap]?.parte.nos.findIndex(n=>n.fen===x.fen)??-1
if(o?.placement===x.placement)for(let k of ['user','motor'])if(o[k]&&!(x.serie&&k==='motor'))y[k]=o[k]
// O que a pessoa escreveu ou marcou não se perde quando o livro é lido de novo.
for(let k of ['noteV1','favoriteV1','colV1'])if(o?.[k]!==undefined)y[k]=o[k]
if(y.user?.fen)for(let k of ['tipo','fen','vez','nos','main','motivos','sinal','prova'])y[k]=o[k]
s('partes').put(y,exKey(b.id,x.id));velhos.delete(x.id)}
for(let [k,x] of velhos)if(!x.ia)s('partes').delete(exKey(b.id,k));else s('partes').put({...x,cap:Math.max(0,r.partes.findLastIndex(p=>(p.pag||1)<=x.pag))},exKey(b.id,k))}

// ---------- Motor dos livros: um Stockfish leve só daqui, fechado ao voltar para a estante
let bkSf=null,bkSfLine=Promise.resolve()
// Fechar no meio de uma busca avisa quem esperava; sem isso, o próximo pedido ficava preso até o limite de 30 s.
let bkSfStop=null
function closeBookEngine(){bkSf?.terminate();bkSf=null;let stop=bkSfStop;bkSfStop=null;stop?.()}
function askEngine(fen,{depth=15,multi=1,moves}={}){
let run=()=>new Promise((ok,no)=>{
let first=!bkSf,w=bkSf||=new Worker(workerURL(true)),out=[],clock=setTimeout(()=>{closeBookEngine();no(Error('motor'))},30000)
bkSfStop=()=>{clearTimeout(clock);no(Error('motor'))}
let go=()=>{w.postMessage('ucinewgame');w.postMessage('setoption name MultiPV value '+multi);w.postMessage('position fen '+fen);w.postMessage('go depth '+depth+(moves?' searchmoves '+moves.join(' '):''))}
w.onerror=()=>{clearTimeout(clock);closeBookEngine();no(Error('motor'))}
w.onmessage=({data:s})=>{if(typeof s!=='string')return
if(s==='uciok')return go()
let m=/ depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)/.exec(s);if(m)out[m[2]-1]={[m[3]]:+m[4],d:+m[1],pv:m[5].trim().split(' ').slice(0,10)}
if(s.startsWith('bestmove')){clearTimeout(clock);bkSfStop=null;ok(out.filter(Boolean))}}
first?w.postMessage('uci'):go()})
let p=bkSfLine.then(run);bkSfLine=p.catch(()=>{});return p}
// A nota do motor, sempre do ponto de vista das brancas.
const engineNote=(l,fen)=>{let w=fen.split(' ')[1]==='w'?1:-1;return l.mate!=null?(l.mate*w>0?t('brancas dão mate em |blancas dan mate en |White mates in '):t('pretas dão mate em |negras dan mate en |Black mates in '))+Math.abs(l.mate):(l.cp*w>=0?'+':'−')+Math.abs(l.cp/100).toFixed(2)}
function lineText(fen,pv,n=6){let c=new Chess(fen),o=[];for(let u of pv.slice(0,n)){let f=c.fen();try{o.push(moveNo(f,!o.length)+formatMove(c.move(u).san,f.split(' ')[1]))}catch{break}}return o.join(' ')}
// Dois lances valem o mesmo quando os dois dão mate, ou quando a diferença não passa de 0,2 peão.
async function sameValue(fen,a,b){
let l=await askEngine(fen,{depth:14,multi:2,moves:[a,b]}),x=l.find(i=>i.pv[0]===a),y=l.find(i=>i.pv[0]===b);if(!x||!y)return false
if(x.mate!=null||y.mate!=null)return x.mate>0||!(y.mate>0)&&!(x.mate<0)||x.mate<0&&y.mate<0
return x.cp>=y.cp-20}
Object.assign(BOOK_ACTS,{
pausaEyes(){let j=pdfJob;if(j){j.pausado=!j.pausado;diagramProgress()}},
async paraEyes(){let b=pdfJob?.livro;if(!b)return;endPdf();try{await buildBook(b)}catch{}if(bkOpen('livro')&&bk.id===b.id)openBook(b.id)},
diagramas(){pressIt($('#bkPdf'))}})
