// ---------- Folha para imprimir: 12 posições, 6 por página, com as respostas em página separada. Dá para salvar em PDF na janela de impressão.
const PAPER={n:12,page:6}
const paperTitle=()=>t('Folha para imprimir|Hoja para imprimir|Printable sheet|Лист для печати')
function paperRow(){
let T=PZ_THEMES(),op=(v,n)=>'<option value="'+v+'">'+esc(n)+'</option>'
return '<section id="paper"><h4>'+paperTitle()+'</h4><p class="mut">'+t('12 posições, 6 por página, com as respostas no fim. Na janela de impressão você também salva em PDF.|12 posiciones, 6 por página, con las respuestas al final. En la ventana de impresión también puedes guardar en PDF.|12 positions, 6 per page, with answers at the end. You can also save as PDF from the print window.|12 позиций, по 6 на странице, ответы в конце. В окне печати можно сохранить в PDF.')+'</p><div class="row wrap"><label for="paperPick">'+t('Posições|Posiciones|Positions|Позиции')+'</label><select id="paperPick">'+(serious().length?op('meus',t('Dos meus erros|De mis errores|From my mistakes|Из моих ошибок')):'')+Object.keys(T).map(k=>op(k,T[k][0])).join('')+'<optgroup label="'+t('Por abertura|Por apertura|By opening|По дебюту')+'">'+PZ_OPEN.map((x,i)=>['ab'+i,translateOpening(x[0])]).sort((a,b)=>a[1].localeCompare(b[1],locale())).map(x=>op(...x)).join('')+'</optgroup></select><button id="paperGo">'+t('Montar a folha|Preparar la hoja|Make the sheet|Составить лист')+'</button></div><p id="paperMsg" role="status"></p></section>'}
async function paperItems(k){
if(k==='meus')return serious().sort((a,b)=>b.when-a.when).slice(0,PAPER.n).map(c=>({fen:c.fen,line:c.lines[0].seq.slice(0,3)}))
let b=bandOf(pz.r),out=[];for(let at of [b,b-1,b+1,b-2,b+2].filter(x=>x>=0&&x<5)){if(out.length>=PAPER.n)break;let l;try{l=await pzPack(k+'-'+at+(opOf(k)?'-1':''))}catch(e){if(at===b)throw e;continue}out.push(...l.map(x=>[Math.abs(x.rt-pz.r)+Math.random()*250,x]).sort((a,b)=>a[0]-b[0]).slice(0,PAPER.n-out.length).map(x=>x[1]))}
return out.map(q=>{let c=new Chess(q.fen);c.move(uciMove(q.line[0]));return {fen:c.fen().replace(/\d+$/,'1'),line:q.line.slice(1)}})}
function paperBoard(x,i){
let black=x.fen.split(' ')[1]==='b',rows=x.fen.split(' ')[0];if(black)rows=[...rows].reverse().join('')
let files=[...'abcdefgh'],ranks=[8,7,6,5,4,3,2,1];if(black){files.reverse();ranks.reverse()}
return '<figure><figcaption><b>'+(i+1)+'</b> '+colorWord(black?'b':'w')+t(' jogam| juegan| to move| ходят')+'</figcaption><div class="paperB"><span class="pr">'+ranks.map(r=>'<i>'+r+'</i>').join('')+'</span>'+miniBoard(rows)+'<span class="pf">'+files.map(f=>'<i>'+f+'</i>').join('')+'</span></div><div class="paperLine"></div></figure>'}
function paperAnswer(x){
let c=new Chess(x.fen),out='';for(let [i,u] of x.line.entries()){let n=c.moveNumber(),w=c.turn()==='w',m;try{m=c.move(uciMove(u))}catch{break}out+=(w?n+'. ':i?'':n+'... ')+formatMove(m)+' '}
return out}
async function paperPrint(){
let k=$('#paperPick').value,name=$('#paperPick').selectedOptions[0].textContent,say=$('#paperMsg'),l
say.textContent=t('Montando…|Preparando…|Preparing…|Готовим…')
try{l=await paperItems(k)}catch{say.textContent=t('Sem internet para baixar estas posições.|Sin internet para descargar estas posiciones.|No internet to download these positions.|Нет интернета, позиции не загрузить.');return}
if(!l.length||!say.isConnected){say.textContent='';return}
say.textContent='';$('#folha')?.remove();let box=document.createElement('div');box.id='folha'
let head='<header><b>Chesstelier</b><span>'+esc(name)+'</span><span>chesstelier.pages.dev</span></header>',pages='';for(let i=0;i<l.length;i+=PAPER.page)pages+='<section>'+head+'<div class="paperG">'+l.slice(i,i+PAPER.page).map((x,j)=>paperBoard(x,i+j)).join('')+'</div></section>'
box.innerHTML=pages+'<section>'+head+'<h2>'+t('Respostas|Respuestas|Answers|Ответы')+'</h2><ol>'+l.map(x=>'<li>'+paperAnswer(x)+'</li>').join('')+'</ol></section>';document.body.append(box)
await new Promise(r=>setTimeout(r,60));window.print()}
// A folha sai no primeiro toque seguinte: alguns celulares avisam que a impressão acabou antes de terminar.
document.addEventListener('click',e=>{if(e.target.closest?.('#paperGo'))return paperPrint();$('#folha')?.remove()})
