const EX_LEVEL=['0','1','2','3']
const exLevels=()=>t('Iniciante,Intermediário,Avançado,Especialista|Principiante,Intermedio,Avanzado,Experto|Beginner,Intermediate,Advanced,Expert|Начинающий,Средний,Сильный,Эксперт').split(',')
const exLevel=()=>{let k=kept('paw.nivelExpl'),r=rating(me||cur().m?.color)||C.ratingBase;return EX_LEVEL.includes(k)?+k:r<C.beginner?0:r<1700?1:2}
const exAsk=(k,bad)=>({que:t('O que aconteceu?|¿Qué pasó?|What happened?|Что произошло?'),porque:bad?t('Por que é ruim?|¿Por qué es mala?|Why is it bad?|Почему это плохо?'):t('Por que é bom?|¿Por qué es buena?|Why is it good?|Почему это хорошо?'),criou:t('Que ameaça criou?|¿Qué amenaza creó?|What threat did it make?|Какую угрозу создал?'),ignorou:t('Que ameaça ignorou?|¿Qué amenaza ignoró?|What threat did it ignore?|Какую угрозу пропустил?'),evitou:t('Que ameaça evitou?|¿Qué amenaza evitó?|What threat did it stop?|Какую угрозу устранил?'),conceito:t('Qual é o conceito?|¿Cuál es el concepto?|What is the concept?|Какая тема?'),alternativa:t('O que considerar no lugar?|¿Qué considerar en su lugar?|What else to consider?|Что рассмотреть вместо?'),resposta:t('Qual é a resposta do rival?|¿Cuál es la respuesta rival?|What is the best reply?|Как ответит соперник?'),muda:t('O que muda na posição?|¿Qué cambia en la posición?|What changes?|Что меняется?'),licao:t('O que levar daqui?|¿Qué aprender de esto?|What to take away?|Какой вывод?'),fundo:t('Quão difícil era a escolha?|¿Qué tan difícil era la elección?|How hard was the choice?|Насколько трудным был выбор?')})[k]
let ex=null
// Ao reabrir uma partida, o motor refina de novo. Até terminar, valem os números já salvos: os mesmos do Início e do Resumo.
function exKept(g,i){
let a=(scanning||verifying)&&savedRecord?.analyses?.[review],m=a&&!a.partial&&a.moves?.[i-1];if(!m||m.san!==game[i]?.m?.san)return g
let x=savedMove(m,a.rating);return x.a==null?g:{...g,before:x.a/100,after:x.b/100}}
function explainNow(g){
let p=cur(),m=p.m,at=branch.length;if(!m||training||drill||hide())return ''
try{let [a,b]=at?[p.parentEval,p]:pair(idx),prev=at>1?branch.at(-2).m:at?game[idx].m:game[idx-1]?.m;if(!a||!b)return ''
if(!at)g=exKept(g,idx)
ex={g,rows:explainMove(g,m,a,b,prev||null),bad:g.k>=6,view:0,step:1,flip:m.color==='b'}}catch{return ''}
return '<div id="exBox">'+exDraw()+'</div>'}
const exShown=()=>ex.rows.filter(x=>x.level<=exLevel())
function exBoard(){
let row=exShown()[ex.view],list=row?.frames||ex.rows[0].frames,i=Math.min(ex.step,list.length-1),f=list[i],xy=s=>{let x='abcdefgh'.indexOf(s[0]),y=8-s[1];return ex.flip?[75-10*x,75-10*y]:[10*x+5,10*y+5]}
let rows=f.fen.split(' ')[0];if(ex.flip)rows=[...rows].reverse().join('')
let arrow='';if(f.from){let [x1,y1]=xy(f.from),[x2,y2]=xy(f.to),d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/d,uy=(y2-y1)/d,bx=x2-ux*4,by=y2-uy*4;arrow='<rect x="'+(x1-5)+'" y="'+(y1-5)+'" width="10" height="10"/><rect x="'+(x2-5)+'" y="'+(y2-5)+'" width="10" height="10"/><path d="M'+x1+' '+y1+'L'+bx+' '+by+'"/><path class="ponta" d="M'+x2+' '+y2+'L'+(bx-uy*2.6)+' '+(by+ux*2.6)+'L'+(bx+uy*2.6)+' '+(by-ux*2.6)+'Z"/>'}
return '<div class="exB"><div class="mapBoard">'+miniBoard(rows,f.cap||formatMove(cur().m)).split('<small>')[0]+'<svg viewBox="0 0 80 80" aria-hidden="true">'+arrow+'</svg></div><div class="row"><button data-expl="menos" aria-label="'+t('Lance anterior|Jugada anterior|Previous move|Предыдущий ход')+'"'+(i<1?' disabled':'')+'>‹</button><b class="sp" aria-live="polite">'+(f.cap||t('Antes|Antes|Before|До'))+'</b><button data-expl="mais" aria-label="'+t('Próximo lance|Jugada siguiente|Next move|Следующий ход')+'"'+(i>=list.length-1?' disabled':'')+'>›</button></div></div>'}
function exDraw(){
let l=exShown(),lv=exLevel();if(ex.view>=l.length){ex.view=0;ex.step=1}
return '<label class="exLv">'+t('Explicar para|Explicar para|Explain for|Объяснить для')+' <select id="exLevel">'+exLevels().map((n,i)=>'<option value="'+i+'"'+(i===lv?' selected':'')+'>'+n+'</option>').join('')+'</select></label><div class="exG">'+exBoard()+'<dl class="exQ">'+l.map((x,i)=>'<div'+(i===ex.view?' class="exOn"':'')+'><dt>'+exAsk(x.k,ex.bad)+'</dt><dd>'+x.text+(x.soft?' <em class="exSoft">'+t('interpretação|interpretación|interpretation|толкование')+'</em>':'')+(x.frames?.length>1?' <button data-expl="ver" data-vez="'+i+'">'+t('Mostrar|Mostrar|Show|Показать')+'</button>':'')+'</dd></div>').join('')+'</dl></div><div class="row wrap">'+(bestVoice()?'<button data-expl="ouvir">'+t('Ouvir|Escuchar|Listen|Слушать')+'</button>':'')+'<button data-expl="ese">'+t('E se fosse outro lance?|¿Y si fuera otra jugada?|What about another move?|А если другой ход?')+'</button></div>'}
function exPaint(focus){let box=$('#exBox');if(!box)return;let y=$('#details').scrollTop;box.innerHTML=exDraw();$('#details').scrollTop=y;let e=focus&&box.querySelector(focus);(e?.disabled?box.querySelector('[data-expl=menos]:not(:disabled),[data-expl=mais]:not(:disabled)'):e)?.focus({preventScroll:true})}
document.addEventListener('change',e=>{if(e.target.id==='exLevel'&&ex){keep('paw.nivelExpl',e.target.value);ex.view=0;ex.step=1;exPaint('#exLevel')}})
document.addEventListener('click',e=>{
let b=e.target.closest('[data-expl]');if(!b||!ex||!$('#exBox'))return
let a=b.dataset.expl,list=exShown()[ex.view]?.frames||ex.rows[0].frames
if(a==='ver'){ex.view=+b.dataset.vez;ex.step=1;exPaint('[data-expl=ver][data-vez="'+ex.view+'"]');if(innerWidth<=700)$('.exB').scrollIntoView({block:'nearest'})}
if(a==='mais'||a==='menos'){ex.step=Math.max(0,Math.min(list.length-1,Math.min(ex.step,list.length-1)+(a==='mais'?1:-1)));exPaint('[data-expl='+a+']')}
if(a==='ouvir'){voiceGesture=true;let d=document.createElement('div');d.innerHTML=exShown().map(x=>x.text).join(' ');say(d.textContent,true)}
// O tabuleiro volta para antes do lance: qualquer lance jogado ali é avaliado e explicado pelo mesmo treinador.
if(a==='ese'){$('#details').close();stop();if(branch.length)branch.pop();else idx=Math.max(0,idx-1);cycle=null;render();toast(t('Jogue o lance que você pensou: o motor avalia e o site explica.|Juega la jugada que pensaste: el motor la evalúa y el sitio la explica.|Play the move you had in mind: the engine rates it and the site explains it.|Сыграйте задуманный ход: движок оценит, а сайт объяснит.'))}})
