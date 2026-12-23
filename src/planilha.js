// ---------- Foto da planilha: a IA (só na “Minha chave”) lê o papel, a pessoa confere lance por lance, e só então abre a partida.
let sheetNow=null
const sheetTitle=()=>t('Planilha de papel|Planilla de papel|Paper scoresheet|Бумажный бланк')
const sheetMove=m=>formatMove(m).replace(/<[^>]*>/g,'').trim()
// Lê a lista na ordem: para no primeiro lance que não é legal ou que serve para mais de uma peça.
function sheetCheck(rows,eng0=new Set()){
let c=new Chess(),ok=[],bad=-1,near=[]
for(let i=0;i<rows.length;i++){
let legal=c.moves({verbose:true}),raw=String(rows[i]||'').trim(),eng=!eng0.has(i)?[]:legal.filter(m=>m.san.replace(/[+#]/g,'')===raw.replace(/[+#!?]/g,'')),hit=eng.length?eng:raw?readMove(raw,legal,lang,pieceLetters()):[]
if(hit.length!==1){bad=i;near=sheetNear(raw,hit.length?hit:legal);break}
ok.push(c.move(uciMove(hit[0].lan)))}
return {c,ok,bad,near}}
// Sugestões: os lances legais mais parecidos com o que está escrito.
function sheetNear(raw,legal){
let a=raw.replace(/[+#x!?.\s-]/g,'').toLowerCase()
let far=b=>{let d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){let q=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=q}}return d[b.length]}
if(!a)return []
return legal.map(m=>[Math.min(...[m.san,sheetMove(m)].map(s=>far(s.replace(/[+#x-]/g,'').toLowerCase()))),m]).filter(x=>x[0]<=2).sort((x,y)=>x[0]-y[0]).slice(0,4).map(x=>x[1])}
async function sheetPhoto(file,turn=0){
let img=await createImageBitmap(file),k=Math.min(1,1700/Math.max(img.width,img.height)),w=Math.round(img.width*k),hh=Math.round(img.height*k),side=turn%2,cv=document.createElement('canvas')
cv.width=side?hh:w;cv.height=side?w:hh;let x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.translate(cv.width/2,cv.height/2);x.rotate(turn*Math.PI/2);x.drawImage(img,-w/2,-hh/2,w,hh);img.close()
let url='';for(let q of [.85,.7,.5]){url=cv.toDataURL('image/jpeg',q);if(url.length<1800000)break}
let o={url,kb:Math.round(url.length*.75/1024),tokens:Math.ceil(cv.width/768)*Math.ceil(cv.height/768)*258+600};cv.width=cv.height=0;return o}
async function openSheet(msg=''){
await aiSettings();sheetNow={rows:[],eng:new Set(),file:null,turn:0}
let mine=aiCfg.modo==='minha'&&aiCfg.chave
detail(sheetTitle(),'<div id="sheetBox"><p>'+t('Passe para cá uma partida anotada no papel. Você confere cada lance antes de abrir.|Pasa aquí una partida anotada en papel. Compruebas cada jugada antes de abrirla.|Bring in a game written on paper. You check every move before opening it.|Перенесите сюда партию, записанную на бумаге. Вы проверите каждый ход перед открытием.')+'</p>'+
(mine?'<label class="fileBtn">'+t('Escolher ou tirar a foto|Elegir o sacar la foto|Choose or take a photo|Выбрать или сделать фото')+'<input type="file" id="sheetFile" accept="image/*"></label>':'<p class="mut">'+t('Para ler a foto é preciso ligar a IA com a sua chave. Sem ela, dá para digitar os lances aqui.|Para leer la foto hay que activar la IA con tu clave. Sin ella, puedes escribir las jugadas aquí.|Reading the photo needs AI with your own key. Without it, you can type the moves here.|Чтобы прочитать фото, нужен ИИ с вашим ключом. Без него ходы можно ввести здесь.')+'</p>')+
'<div class="bkActs">'+(mine?'':'<button data-sheet="ia">'+t('Ligar a IA|Activar la IA|Turn on AI|Включить ИИ')+'</button>')+'<button data-sheet="digitar"'+(mine?'':' class="main"')+'>'+t('Digitar os lances|Escribir las jugadas|Type the moves|Ввести ходы')+'</button></div><p id="sheetSay" role="status">'+msg+'</p><div id="sheetAi"></div></div>')}
async function sheetPreview(){
let me=sheetNow,box=$('#sheetAi');if(!me?.file||!box)return
try{me.foto=await sheetPhoto(me.file,me.turn)}catch{if(box.isConnected)$('#sheetSay').textContent=t('Não consegui abrir esta imagem. Tente uma foto JPG ou PNG.|No pude abrir esta imagen. Prueba una foto JPG o PNG.|Could not open this image. Try a JPG or PNG photo.|Не удалось открыть изображение. Попробуйте JPG или PNG.');return}
if(sheetNow!==me||!box.isConnected)return
$('#sheetSay').textContent=''
box.innerHTML='<h4>'+t('Enviar esta foto?|¿Enviar esta foto?|Send this photo?|Отправить это фото?')+'</h4><img class="aiShot" alt="'+sheetTitle()+'" src="'+me.foto.url+'"><p class="bkAlert">'+t('A foto sai do seu aparelho e vai para o Google, com a sua chave. No plano grátis, o Google pode usar e revisar o que recebe. Corte ou cubra o que não quiser enviar, como nomes e assinaturas. O Chesstelier não guarda a foto.|La foto sale de tu dispositivo y va a Google, con tu clave. En el plan gratuito, Google puede usar y revisar lo que recibe. Recorta o cubre lo que no quieras enviar, como nombres y firmas. Chesstelier no guarda la foto.|The photo leaves your device and goes to Google with your key. On the free plan, Google may use and review what it receives. Crop or cover anything you do not want to send, such as names and signatures. Chesstelier does not store the photo.|Фото уходит с вашего устройства в Google с вашим ключом. На бесплатном тарифе Google может использовать и просматривать полученное. Обрежьте или закройте лишнее, например имена и подписи. Chesstelier не хранит фото.')+'</p><p class="mut">'+
t('Estimativa: |Estimación: |Estimate: |Оценка: ')+me.foto.kb+' KB, '+t('cerca de |unos |about |около ')+(Math.round(me.foto.tokens/100)*100).toLocaleString(locale())+' tokens. '+t('Pedidos feitos hoje neste aparelho: |Consultas hechas hoy en este dispositivo: |Requests made today on this device: |Запросов сегодня на этом устройстве: ')+aiUses()+'</p><div class="bkActs"><button class="main" data-sheet="enviar">'+t('Enviar e ler|Enviar y leer|Send and read|Отправить и прочитать')+'</button><button data-sheet="girar">'+t('Girar|Girar|Rotate|Повернуть')+'</button><button data-sheet="cancelar">'+t('Cancelar|Cancelar|Cancel')+'</button></div>'}
function sheetSend(){
let me=sheetNow,box=$('#sheetAi');if(!me?.foto||!box)return
let foto=me.foto.url.split(',')[1]
return aiRun(box,async()=>{let r=await askAI('planilha',{foto});if(sheetNow!==me)return '';me.rows=r.lances;me.eng=new Set(r.lances.keys());me.w=r.brancas;me.b=r.pretas;me.res=r.resultado;me.ai=true;setTimeout(()=>sheetNow===me&&$('#sheetBox')&&sheetEdit(),0);return ''})}
function sheetEdit(){
let me=sheetNow;me.foto=null
html('#sheetBox','<div class="sheetWho"><label>'+colorWord('w')+' <input id="sheetW" maxlength="60" value="'+esc(me.w||'')+'"></label><label>'+colorWord('b')+' <input id="sheetB" maxlength="60" value="'+esc(me.b||'')+'"></label><label>'+t('Resultado|Resultado|Result|Результат')+' <select id="sheetR">'+['*','1-0','0-1','1/2-1/2'].map(x=>'<option'+(x===(me.res||'*')?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div>'+(me.ai?'<small class="aiTag">'+t('Lida por IA. Pode errar; confira com o papel.|Leída por IA. Puede fallar; compárala con el papel.|Read by AI. It can be wrong; check it against the paper.|Прочитано ИИ. Возможны ошибки, сверьте с бумагой.')+'</small>':'')+'<p id="sheetSay" role="status"></p><div id="sheetHint" class="bkActs"></div><div id="sheetRows"></div><div class="bkActs"><button data-sheet="mais">'+t('Mais lances|Más jugadas|More moves|Ещё ходы')+'</button><button class="main" id="sheetGo" data-sheet="abrir"></button></div>')
sheetRows();sheetPaint()}
function sheetRows(){
let r=sheetNow.rows,n=Math.max(2,Math.ceil((r.length+1)/2)),cell=i=>'<input data-ply="'+i+'" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12" value="'+esc(r[i]||'')+'" aria-label="'+(Math.floor(i/2)+1)+(i%2?'… ':'. ')+colorWord(i%2?'b':'w')+'">'
html('#sheetRows','<ol>'+Array.from({length:Math.min(n,300)},(_,k)=>'<li>'+cell(2*k)+cell(2*k+1)+'</li>').join('')+'</ol>')}
function sheetPaint(){
let me=sheetNow,last=me.rows.findLastIndex(x=>String(x||'').trim());me.rows.length=last+1
let {ok,bad,near}=me.now=sheetCheck(me.rows,me.eng)
for(let el of document.querySelectorAll('#sheetRows input')){let i=+el.dataset.ply,m=ok[i];if(document.activeElement!==el){if(m)el.value=sheetMove(m);else if(me.eng.has(i)&&me.rows[i])el.value=sheetMove(me.rows[i])}el.classList.toggle('bad',i===bad);el.classList.toggle('ok',!!m);el.setAttribute('aria-invalid',i===bad)}
let place=i=>(Math.floor(i/2)+1)+(i%2?'…':'.')
$('#sheetSay').textContent=bad>=0?t('Confira o lance |Revisa la jugada |Check move |Проверьте ход ')+place(bad)+' '+t('Ele não é possível nesta posição ou está incompleto.|No es posible en esta posición o está incompleta.|It is not possible in this position or is incomplete.|Он невозможен в этой позиции или записан не полностью.'):ok.length?plural(ok.length,'lance conferido/lances conferidos|jugada comprobada/jugadas comprobadas|move checked/moves checked')+'. '+t('Compare com o papel antes de abrir.|Compáralas con el papel antes de abrir.|Compare them with the paper before opening.|Сверьте с бумагой перед открытием.'):t('Digite o primeiro lance.|Escribe la primera jugada.|Type the first move.|Введите первый ход.')
html('#sheetHint',near.map(m=>'<button data-sheet="usar" data-uci="'+m.lan+'">'+esc(sheetMove(m))+'</button>').join(''))
let go=$('#sheetGo');go.disabled=!ok.length;go.textContent=bad>=0&&ok.length?t('Abrir só até o lance |Abrir solo hasta la jugada |Open only up to move |Открыть только до хода ')+place(ok.length-1).replace(/[.…]$/,''):t('Conferi, abrir a partida|Revisado, abrir la partida|Checked, open the game|Проверено, открыть партию')}
function sheetOpenGame(){
let me=sheetNow,{c,ok,bad}=me.now;if(!ok.length)return
let set=(k,v)=>c.setHeader?c.setHeader(k,v):c.header(k,v),clean=s=>String(s||'').replace(/["\\\[\]\n]/g,' ').trim()
set('Event',sheetTitle());set('White',clean($('#sheetW').value)||'?');set('Black',clean($('#sheetB').value)||'?');set('Result',c.isCheckmate()?(c.turn()==='w'?'0-1':'1-0'):c.isDraw()?'1/2-1/2':bad>=0?'*':$('#sheetR').value)
let pgn=c.pgn();sheetNow=null;$('#details').close();importChoice(pgn)}
document.addEventListener('change',e=>{
if(e.target.id==='sheetFile'&&e.target.files[0]&&sheetNow){sheetNow.file=e.target.files[0];sheetNow.turn=0;$('#sheetSay').textContent=t('Abrindo a foto…|Abriendo la foto…|Opening the photo…|Открываю фото…');sheetPreview()}
if(e.target.dataset.ply&&sheetNow){let i=+e.target.dataset.ply;while(sheetNow.rows.length<=i)sheetNow.rows.push('');sheetNow.rows[i]=e.target.value;sheetNow.eng.delete(i);sheetPaint()}})
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.dataset?.ply)return;e.preventDefault();let i=+e.target.dataset.ply;if(!document.querySelector('[data-ply="'+(i+1)+'"]')){e.target.blur();sheetRows();sheetPaint()}document.querySelector('[data-ply="'+(i+1)+'"]')?.focus()})
document.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.id==='sheetOpen')return openSheet()
let me=sheetNow,k=b.dataset.sheet;if(!k||!me)return
if(k==='ia')openAI()
if(k==='digitar')sheetEdit()
if(k==='girar'){me.turn=(me.turn+1)%4;sheetPreview()}
if(k==='cancelar'){me.file=me.foto=null;$('#sheetFile').value='';html('#sheetAi','');$('#sheetSay').textContent=t('Nada foi enviado.|No se envió nada.|Nothing was sent.|Ничего не отправлено.')}
if(k==='enviar')sheetSend()
if(k==='mais'){let n=me.rows.length;while(me.rows.length<n+20)me.rows.push('');sheetRows();me.rows.length=n;sheetPaint();document.querySelector('[data-ply="'+n+'"]')?.focus()}
if(k==='usar'){me.rows[me.now.bad]=b.dataset.uci;me.eng.delete(me.now.bad);sheetPaint()}
if(k==='abrir')sheetOpenGame()})
