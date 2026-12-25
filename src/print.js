// ---------- Criar posição a partir de um print: enviar, colar ou arrastar. A imagem é lida neste aparelho e não sai dele.
let shotRun=0,shotEye=null
const shotSay=(x,k='')=>{let e=$('#printSay');if(e){e.textContent=x;e.className=k}}
const shotBox=()=>'<section id="printBox"><div class="row wrap">'+(canSeeBoards()?'<label class="fileBtn">'+t('Montar por um print|Montar desde una captura|Set up from a screenshot|Расставить по скриншоту')+'<input type="file" id="printFile" accept="image/*"></label>':'')+(editing.print?'<button id="printTurn">'+t('Virar 180°|Girar 180°|Rotate 180°|Повернуть на 180°')+'</button>':'')+'</div><p class="mut">'+(canSeeBoards()?t('Também dá para colar com Ctrl+V ou arrastar a imagem. Ela é lida neste aparelho e não é enviada.|También puedes pegar con Ctrl+V o arrastrar la imagen. Se lee en este dispositivo y no se envía.|You can also paste with Ctrl+V or drag the image. It is read on this device and is not uploaded.|Можно вставить через Ctrl+V или перетащить. Картинка читается на устройстве и никуда не отправляется.'):t('Este navegador não consegue ler prints. Atualize-o ou monte as peças à mão.|Este navegador no puede leer capturas. Actualízalo o coloca las piezas a mano.|This browser cannot read screenshots. Update it or place the pieces by hand.|Этот браузер не читает скриншоты. Обновите его или расставьте фигуры вручную.'))+'</p><p id="printSay" role="status"'+(editing.print?.k?' class="'+editing.print.k+'"':'')+'>'+(editing.print?.say||'')+'</p>'+(editing.print?.img?'<figure class="bkCrop"><img src="'+editing.print.img+'" alt="'+t('Tabuleiro encontrado no print|Tablero encontrado en la captura|Board found in the screenshot|Доска, найденная на скриншоте')+'"></figure>':'')+'</section>'
const shotShapes=()=>(editing?.print?.doubt||[]).map(q=>({orig:q,brush:'yellow'}))
async function shotRead(file){
if(!editing||editing.livro||!file)return
if(!canSeeBoards())return
let me=editing,run=++shotRun,stale=()=>run!==shotRun||editing!==me
shotSay(t('Lendo a imagem…|Leyendo la imagen…|Reading the image…|Читаем картинку…'))
let bmp;try{if(file.size>40e6)throw 0;bmp=await createImageBitmap(file);let k=1800/Math.max(bmp.width,bmp.height);if(k<1){let b=await createImageBitmap(bmp,{resizeWidth:Math.round(bmp.width*k),resizeHeight:Math.round(bmp.height*k),resizeQuality:'high'});bmp.close();bmp=b}}catch{if(!stale())shotSay(t('Não consegui abrir esta imagem. Use PNG ou JPG.|No pude abrir esta imagen. Usa PNG o JPG.|Could not open this image. Use PNG or JPG.|Не удалось открыть картинку. Используйте PNG или JPG.'),'no');return}
if(stale())return bmp.close()
shotEye?.terminate();let w=shotEye=new Worker(READER+'diagramas.js'),clock,l=null
try{l=await new Promise((ok,no)=>{w.onmessage=({data})=>data.ok?ok(data.v):no(Error(data.v));w.onerror=no;clock=setTimeout(no,45000);w.postMessage({id:1,bmp,caixas:[],escala:1},[bmp])})}catch{}
clearTimeout(clock);w.terminate();if(shotEye===w)shotEye=null;if(stale())return
if(!l)return shotSay(t('A leitura falhou. Confira a conexão e tente de novo.|La lectura falló. Revisa la conexión e inténtalo de nuevo.|Reading failed. Check your connection and try again.|Ошибка чтения. Проверьте соединение и попробуйте снова.'),'no')
let d=l.filter(x=>x.placement).sort((a,b)=>b.w*b.h-a.w*a.h)[0]
if(!d)return shotSay(t('Não achei um tabuleiro nesta imagem. Recorte só o tabuleiro, de frente e inteiro, e tente de novo.|No encontré un tablero en esta imagen. Recorta solo el tablero, de frente y completo, e inténtalo de nuevo.|No board found in this image. Crop just the board, straight and complete, and try again.|Доска не найдена. Обрежьте картинку по доске, прямо и целиком, и попробуйте снова.'),'no')
let n=d.duvidosas?.length||0;flip=d.or==='black';me.rows=d.placement;me.castle='-';me.tool=''
me.print={img:isCrop(d.img)?d.img:'',doubt:d.duvidosas||[],k:n?'no':'ok',say:t('Posição montada. Compare com o print e confira de quem é a vez e os roques.|Posición montada. Compárala con la captura y revisa el turno y los enroques.|Position set up. Compare it with the screenshot and check whose turn it is and castling.|Позиция расставлена. Сверьте её со скриншотом и проверьте, чей ход, и рокировки.')+(n?' '+t('Casas em dúvida, em amarelo: |Casillas dudosas, en amarillo: |Unsure squares, in yellow: |Сомнительные поля, жёлтым: ')+d.duvidosas.join(', ')+'.':'')}
render()}
document.addEventListener('change',e=>{if(e.target.id==='printFile'){let f=e.target.files[0];e.target.value='';shotRead(f)}})
document.addEventListener('click',e=>{if(!e.target.closest('#printTurn')||!editing?.print)return
let q=s=>'abcdefgh'[7-'abcdefgh'.indexOf(s[0])]+(9-s[1]);editing.rows=[...editing.rows].reverse().join('');editing.castle='-';editing.print.doubt=editing.print.doubt.map(q);let old=editing.print.say.lastIndexOf(': ');if(editing.print.doubt.length)editing.print.say=editing.print.say.slice(0,old+2)+editing.print.doubt.join(', ')+'.';flip=!flip;render()})
const shotImage=l=>[...l||[]].find(f=>/^image\//.test(f.type))
document.addEventListener('paste',e=>{let f=editing&&!editing.livro&&shotImage(e.clipboardData?.files);if(f){e.preventDefault();shotRead(f)}})
document.addEventListener('dragover',e=>{if(editing&&[...e.dataTransfer?.types||[]].includes('Files'))e.preventDefault()})
document.addEventListener('drop',e=>{if(!editing||!e.dataTransfer?.files.length)return;e.preventDefault();shotRead(shotImage(e.dataTransfer.files))})
