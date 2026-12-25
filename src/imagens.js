// Meu estilo com imagens: foto de fundo, fotos nas casas e peças próprias.
// Tudo fica só neste aparelho (banco pawchess-imagens). Nunca aceita endereço externo.
const IMG_MAX=15*1048576,LIVE_MAX=50*1048576,IMG_KINDS=['K','Q','R','B','N','P'],IMG_PIECES=['w','b'].flatMap(c=>IMG_KINDS.map(k=>c+k)),IMG_KEYS=['bg','light','dark',...IMG_PIECES]
const IMG_NAMES={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'}
// chave do tema: [mínimo, máximo, padrão]
const IMG_NUM={bgBlur:[0,40,0],bgShade:[-80,80,0],sqZoom:[100,300,100],sqX:[0,100,50],sqY:[0,100,50],sqLight:[50,150,100],sqBlur:[0,20,0]}
const IMG_PICK={bgFit:['cover','contain','center'],sqMode:['texture','whole']},IMG_FLAGS=['bgPhoto','lightPhoto','darkPhoto','ownPieces','bgRaw']
const IMG_STYLE=[...IMG_FLAGS,...Object.keys(IMG_NUM),...Object.keys(IMG_PICK)]
const imgDb=new Promise(ok=>{if(MUDOU)return ok(null);try{let r=indexedDB.open('pawchess-imagens',1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos');r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>ok(null)}catch{ok(null)}})
const imgTx=async(mode,run)=>{let d=await imgDb;if(!d)throw Error('db');return new Promise((ok,no)=>{let tx=d.transaction('fotos',mode),r=run(tx.objectStore('fotos'));tx.oncomplete=()=>ok(r?.result);tx.onabort=tx.onerror=()=>no(tx.error)})}
const imgs=new Map();let imgTurn=0,boardSkin={sig:'',url:'',bad:''},bgFacts=null,imgReady=false
function cleanImages(x,o){
for(let k of IMG_FLAGS)if(x[k]===true)o[k]=true
for(let [k,[a,b,d]] of Object.entries(IMG_NUM))if(x[k]!=null&&x[k]!==''&&Number.isFinite(+x[k])&&+x[k]!==d)o[k]=Math.round(clamp(+x[k],a,b))
// Foto guardada antes da 8.08 sem mexer no desfoque continua com 12, como era. Por isso o 0 também fica gravado.
if(o.bgPhoto)o.bgBlur??=x.bgBlur!=null&&Number.isFinite(+x.bgBlur)?0:12
for(let [k,l] of Object.entries(IMG_PICK))if(l.slice(1).includes(x[k]))o[k]=x[k]
return o}
const imgNum=k=>custom[k]??IMG_NUM[k][2],imgPick=k=>custom[k]??IMG_PICK[k][0]
// Fundo animado: GIF, MP4 ou WebM, guardado como veio. Só no fundo, e fora do backup.
const isLive=x=>/^(image\/gif|video\/(mp4|webm))$/.test(x?.type||''),isVideo=x=>/^video/.test(x?.type||'')
const imgValid=v=>v&&/^image\/(jpeg|png|webp)$/.test(v.type)&&v.data?.byteLength>0&&v.data.byteLength<=IMG_MAX
const liveValid=(k,v)=>k==='bg'&&isLive(v)&&v.data?.byteLength>0&&v.data.byteLength<=LIVE_MAX
// Um quadro parado, para medir as cores e para quando a animação está em pausa.
async function liveStill(url,type){
let src,w,h;if(isVideo({type})){src=document.createElement('video');src.muted=true;src.playsInline=true;src.preload='auto';await new Promise((ok,no)=>{let c=setTimeout(()=>no(Error('type')),15000);src.onloadeddata=()=>{clearTimeout(c);ok()};src.onerror=()=>{clearTimeout(c);no(Error('type'))};src.src=url});w=src.videoWidth;h=src.videoHeight}else{src=await imgOpen(url);w=src.naturalWidth;h=src.naturalHeight}
if(!w||!h)throw Error('type')
let p=Math.min(1,2048/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*p));c.height=Math.max(1,Math.round(h*p));c.getContext('2d').drawImage(src,0,0,c.width,c.height);if(isVideo({type})){src.removeAttribute('src');src.load()}
let still=URL.createObjectURL(await imgBlob(c,'image/jpeg'));c.width=c.height=0;return {still,pic:await imgOpen(still)}}
async function imgOpen(url){let i=new Image();i.src=url;await i.decode();if(!i.naturalWidth)throw Error('type');return i}
const imgFree=x=>{URL.revokeObjectURL(x.url);if(x.still)URL.revokeObjectURL(x.still)}
async function imgKeep(key,v){let url=URL.createObjectURL(new Blob([v.data],{type:v.type})),more;try{more=isLive(v)?await liveStill(url,v.type):{pic:await imgOpen(url)}}catch(e){URL.revokeObjectURL(url);throw e}let old=imgs.get(key);if(old)imgFree(old);imgs.set(key,{url,type:v.type,size:v.data.byteLength,turn:++imgTurn,...more})}
async function imgLoad(){
let rows=[];try{let keys=await imgTx('readonly',s=>s.getAllKeys()),vals=await imgTx('readonly',s=>s.getAll());rows=keys.map((k,i)=>[k,vals[i]])}catch{}
for(let [k,v] of rows)if(IMG_KEYS.includes(k)&&(imgValid(v)||liveValid(k,v)))try{await imgKeep(k,v)}catch{imgs.delete(k)}
imgReady=true;if(rows.length){applyTheme();if(!isOriginal())drawImages()}}
const imgBlob=(c,type)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('canvas')),type,.84))
// Reduz antes de guardar: fundo até 2048 px, casa 512, peça 256.
async function imgShrink(file,key){
if(key==='bg'&&isLive(file)){if(file.size>LIVE_MAX)throw Error('live');return {type:file.type,data:await file.arrayBuffer()}}
if(file.size>IMG_MAX)throw Error('size')
if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('type')
let url=URL.createObjectURL(file);try{let i;try{i=await imgOpen(url)}catch{throw Error('type')}
let max=key==='bg'?2048:IMG_PIECES.includes(key)?256:512,p=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*p));c.height=Math.max(1,Math.round(i.naturalHeight*p))
let g=c.getContext('2d'),piece=IMG_PIECES.includes(key);if(!piece){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height)
let b=await imgBlob(c,piece?'image/png':'image/jpeg');c.width=c.height=0;return {type:b.type,data:await b.arrayBuffer()}}finally{URL.revokeObjectURL(url)}}
const imgFail=e=>toast(e.message==='live'?t('Arquivo acima de 50 MB. Escolha um menor.|Archivo de más de 50 MB. Elige uno menor.|File over 50 MB. Choose a smaller one.|Файл больше 50 МБ. Выберите поменьше.'):e.message==='size'?t('Imagem acima de 15 MB. Escolha uma menor.|Imagen de más de 15 MB. Elige una menor.|Image over 15 MB. Choose a smaller one.|Изображение больше 15 МБ. Выберите поменьше.'):e.message==='type'?t('Não consegui abrir. Use uma imagem JPG, PNG ou WebP; no fundo, também GIF, MP4 ou WebM.|No pude abrirlo. Usa una imagen JPG, PNG o WebP; en el fondo, también GIF, MP4 o WebM.|Could not open it. Use a JPG, PNG or WebP image; for the background, also GIF, MP4 or WebM.|Не удалось открыть. Нужен JPG, PNG или WebP; для фона подойдут и GIF, MP4, WebM.'):t('Não consegui guardar a imagem. Confira o espaço livre.|No pude guardar la imagen. Revisa el espacio libre.|Could not save the image. Check the free space.|Не удалось сохранить. Проверьте свободное место.'))
const imgFlag=k=>k==='bg'?'bgPhoto':k==='light'||k==='dark'?k+'Photo':'ownPieces'
async function imgSet(key,file){let v=await imgShrink(file,key);await imgKeep(key,v);await imgTx('readwrite',s=>s.put(v,key));custom[imgFlag(key)]=true;if(key==='bg')custom.bgBlur??=0}
async function imgDrop(keys){
await imgTx('readwrite',s=>{for(let k of keys)s.delete(k)}).catch(()=>{})
for(let k of keys){let x=imgs.get(k);if(x)imgFree(x);imgs.delete(k)}
for(let k of new Set(keys.map(imgFlag)))if(k!=='ownPieces'||!IMG_PIECES.some(p=>imgs.has(p)))delete custom[k]
applyTheme();saveTheme();drawCustomize();if(!home)cg.redrawAll()}
const imgErase=async()=>{for(let x of imgs.values())imgFree(x);imgs.clear();await imgTx('readwrite',s=>s.clear())}

// ---------- Casas: um desenho só para o tabuleiro inteiro. Mover peça não redesenha nada.
function imgCrop(g,pic,box,part,x,y,size){
let s=Math.min(pic.naturalWidth,pic.naturalHeight)/(imgNum('sqZoom')/100),ox=(pic.naturalWidth-s)*imgNum('sqX')/100,oy=(pic.naturalHeight-s)*imgNum('sqY')/100
g.drawImage(pic,ox+s*part[0]/box,oy+s*part[1]/box,s/box,s/box,x,y,size,size)}
// Desfoque pela redução e ampliação da foto: funciona também onde o canvas não tem filtro.
function softPic(pic){
let b=imgNum('sqBlur');if(!b||!pic)return pic
let k=Math.max(6,512/(1+b*1.6))/Math.max(pic.naturalWidth,pic.naturalHeight),a=document.createElement('canvas'),c=document.createElement('canvas');if(k>=1)k=1
a.width=Math.max(4,Math.round(pic.naturalWidth*k));a.height=Math.max(4,Math.round(pic.naturalHeight*k));let g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(pic,0,0,a.width,a.height)
let q=512/Math.max(a.width,a.height);c.width=Math.round(a.width*q);c.height=Math.round(a.height*q);g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,0,0,c.width,c.height);c.naturalWidth=c.width;c.naturalHeight=c.height;return c}
async function boardBuild(sig,light,dark){
await new Promise(r=>setTimeout(r,60));if(boardSkin.want!==sig)return
let q=128,c=document.createElement('canvas'),g=c.getContext('2d'),whole=imgPick('sqMode')==='whole',lit=imgNum('sqLight')-100;c.width=c.height=q*8;let soft={light:softPic(custom.lightPhoto&&imgs.get('light')?.pic),dark:softPic(custom.darkPhoto&&imgs.get('dark')?.pic)}
for(let r=0;r<8;r++)for(let f=0;f<8;f++){let k=(r+f)%2?'dark':'light',pic=soft[k]
if(!pic){g.fillStyle=k==='light'?light:dark;g.fillRect(f*q,r*q,q,q);continue}
imgCrop(g,pic,whole?8:1,whole?[f,r]:[0,0],f*q,r*q,q);if(lit){g.fillStyle=lit<0?'rgba(0,0,0,'+-lit/70+')':'rgba(255,255,255,'+lit/70+')';g.fillRect(f*q,r*q,q,q)}}
let m=document.createElement('canvas');m.width=m.height=32;let h=m.getContext('2d',{willReadFrequently:true});h.imageSmoothingQuality='high';h.drawImage(c,0,0,32,32)
let d=h.getImageData(0,0,32,32).data,sum={light:[],dark:[]};for(let i=0;i<1024;i++){let x=i%32>>2,y=i>>7;sum[(x+y)%2?'dark':'light'].push(lum(hex([d[i*4],d[i*4+1],d[i*4+2]])))}
let mean=l=>l.reduce((a,b)=>a+b,0)/l.length,a=mean(sum.light),b=mean(sum.dark),spread=l=>{let n=mean(l);return Math.sqrt(mean(l.map(v=>(v-n)**2)))}
let blob=await imgBlob(c,'image/jpeg');c.width=c.height=0;if(boardSkin.want!==sig)return
if(boardSkin.url)URL.revokeObjectURL(boardSkin.url)
boardSkin={sig,want:sig,url:URL.createObjectURL(blob),bad:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)<1.35?'igual':Math.max(spread(sum.light),spread(sum.dark))>.2?'cheia':''}
document.body.style.setProperty('--boardImg','url("'+boardSkin.url+'")');document.body.classList.add('fotoCasa');imgNotes()}

// O texto cinza e pequeno fica sobre a foto: contraste de 6 para 1 e, sob o véu, claro e escuro da foto nunca passam de 1,7 para 1 entre si.
// ---------- Fundo: o véu da cor do tema sobe até o texto ficar legível em qualquer ponto da foto.
function bgSample(){
let x=imgs.get('bg'),blur=imgNum('bgBlur'),key=x.turn+':'+blur;if(bgFacts?.key===key)return bgFacts.list
let c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=c.height=160;g.imageSmoothingQuality='high';g.drawImage(x.pic,0,0,160,160)
let n=Math.max(4,Math.round(160/(1+blur*.475)));if(n<160){g.drawImage(c,0,0,160,160,0,0,n,n)}
let d=g.getImageData(0,0,n,n).data,list=[];for(let i=0;i<d.length;i+=4)list.push(hex([d[i],d[i+1],d[i+2]]))
// Bastam os extremos, sem o meio por cento mais raro de cada lado.
list=[...new Set(list)].map(c=>[lum(c),c]).sort((a,b)=>a[0]-b[0]);let cut=Math.floor(list.length*.005);list=[list[cut][1],list.at(-1-cut)[1]]
bgFacts={key,list};return list}
function bgApply(set){
let on=custom.bgPhoto&&imgs.has('bg'),el=$('#fundo');document.body.classList.toggle('fotoFundo',!!on)
if(!on){el?.remove();return}
if(!el){document.body.insertAdjacentHTML('afterbegin','<div id="fundo" aria-hidden="true"><i></i></div>')}
let shade=imgNum('bgShade'),base=cssColor('--canvas'),ink=cssColor('--ink'),soft=mix(ink,base,.06),ends=bgSample().map(c=>mix(c,shade<0?'#000000':'#ffffff',Math.abs(shade)/100)).sort((a,b)=>lum(a)-lum(b)),ok=a=>[ends[0],ends.at(-1)].every(c=>{let m=mix(c,base,a);return contrast(ink,m)>=7&&contrast(soft,m)>=6})&&contrast(...ends.map(c=>mix(c,base,a)))<=1.7
let veil=0;while(veil<1&&!ok(veil))veil+=.02;veil=Math.min(1,veil);bgFacts.hard=veil>0;if(custom.bgRaw)veil=0;bgFacts.veil=veil
let rgba=(c,a)=>'rgba('+rgb(c).join(',')+','+a.toFixed(2)+')',flat=c=>'linear-gradient('+c+','+c+')'
bgPlay();set('--bgImg',isVideo(imgs.get('bg'))?'none':'url("'+bgSource()+'")');set('--bgBlur',imgNum('bgBlur')+'px');set('--bgFit',{cover:'cover',contain:'contain',center:'auto'}[imgPick('bgFit')])
set('--bgVeil',flat(rgba(base,veil))+','+flat(rgba(shade<0?'#000000':'#ffffff',Math.abs(shade)/100)));set('--mut',soft)}
// A animação só roda com a aba à vista, sem o motor trabalhando e sem pedido de menos movimento.
const bgBusy=()=>scanning||verifying||document.hidden||calm()
const bgSource=()=>{let x=imgs.get('bg');return x.still&&bgBusy()?x.still:x.url}
function bgPlay(){
let x=custom.bgPhoto&&imgs.get('bg'),box=$('#fundo'),v=$('#fundo video');if(!box)return
if(!x||!isVideo(x)){v?.remove();return}
if(!v||v.dataset.turn!=x.turn){v?.remove();v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.tabIndex=-1;v.dataset.turn=x.turn;v.poster=x.still;v.src=x.url;box.querySelector('i').append(v)}
v.style.objectFit={cover:'cover',contain:'contain',center:'none'}[imgPick('bgFit')]
if(bgBusy())v.pause();else if(v.paused)v.play().catch(()=>{})}
let bgWas=''
function bgTick(){let x=custom.bgPhoto&&imgs.get('bg');if(!isLive(x))return;let now=x.turn+':'+bgBusy();if(now===bgWas)return;bgWas=now;bgPlay();if(!isVideo(x))document.body.style.setProperty('--bgImg','url("'+bgSource()+'")')}
setInterval(bgTick,600);document.addEventListener('visibilitychange',bgTick)
function pieceSheet(){
let on=custom.ownPieces&&IMG_PIECES.some(k=>imgs.has(k)),el=$('#pecasMinhas');document.body.toggleAttribute('data-minhas',!!on)
let css=on?IMG_PIECES.filter(k=>imgs.has(k)).map(k=>'body[data-minhas]:not([data-pieces=proprias_]) .cg-wrap piece.'+(k[0]==='w'?'white':'black')+'.'+IMG_NAMES[k[1]]+'{background-image:url("'+imgs.get(k).url+'")}').join('\n'):''
if(!el){if(!css)return;el=document.createElement('style');el.id='pecasMinhas';document.head.append(el)}
if(el.textContent!==css)el.textContent=css}
// Chamado por applyTheme, depois que as cores do tema já foram escritas.
function applyImages(set,light,dark){
if(!imgReady)return
bgApply(set);pieceSheet()
let has=k=>custom[k+'Photo']&&imgs.has(k)
if(!has('light')&&!has('dark')){document.body.classList.remove('fotoCasa');if(boardSkin.url)URL.revokeObjectURL(boardSkin.url);boardSkin={sig:'',url:'',bad:''};return imgNotes()}
let sig=JSON.stringify([has('light')?imgs.get('light').turn:light,has('dark')?imgs.get('dark').turn:dark,imgPick('sqMode'),imgNum('sqZoom'),imgNum('sqX'),imgNum('sqY'),imgNum('sqLight'),imgNum('sqBlur')])
if(boardSkin.url)set('--boardImg','url("'+boardSkin.url+'")')
if(boardSkin.sig!==sig&&boardSkin.want!==sig){boardSkin.want=sig;boardBuild(sig,light,dark).catch(()=>{boardSkin.want=''})}
imgNotes()}

// ---------- Painel em Ajustes, Personalizar
const imgSize=k=>{let n=(Array.isArray(k)?k:[k]).reduce((a,x)=>a+(imgs.get(x)?.size||0),0);return n>=1048576?(n/1048576).toLocaleString(locale(),{maximumFractionDigits:1})+' MB':Math.max(1,Math.round(n/1024))+' KB'}
const imgPresets=()=>[['linhas',t('Linhas|Líneas|Lines|Линии')],['casas',t('Casas|Casillas|Squares|Клетки')],['aurora',t('Aurora|Aurora|Aurora|Сияние')],['noite',t('Noite|Noche|Night|Ночь')]]
// Fundos prontos: desenhados aqui, sem arquivo de ninguém.
async function imgPreset(name){
let c=document.createElement('canvas'),g=c.getContext('2d'),W=c.width=1600,H=c.height=1000,fill=(s)=>{g.fillStyle=s;g.fillRect(0,0,W,H)}
if(name==='linhas'){fill('#d9d2c2');g.strokeStyle='#8d8370';g.lineWidth=3;for(let i=-H;i<W;i+=46){g.beginPath();g.moveTo(i,H);g.lineTo(i+H,0);g.stroke()}}
if(name==='casas'){fill('#cfc7b6');g.fillStyle='#8f8776';for(let y=0;y<5;y++)for(let x=0;x<8;x++)if((x+y)%2)g.fillRect(x*200,y*200,200,200)}
if(name==='aurora'){fill('#23405a');for(let [x,y,r,s] of [[300,250,700,'#3fae93'],[1250,300,650,'#7a5bc7'],[800,950,700,'#d98a5b']]){let k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,s);k.addColorStop(1,s+'00');g.fillStyle=k;g.fillRect(0,0,W,H)}}
if(name==='noite'){let k=g.createLinearGradient(0,0,0,H);k.addColorStop(0,'#0b1026');k.addColorStop(1,'#3b2f5c');fill(k);let s=7;for(let i=0;i<260;i++){s=s*16807%2147483647;let x=s%W;s=s*16807%2147483647;let y=s%H,r=1+s%3;g.fillStyle='rgba(255,255,255,'+(.35+s%60/100)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill()}}
return imgBlob(c,'image/jpeg')}
function imagesPanel(){
let range=(k,name,u='')=>'<label>'+name+'<input type="range" min="'+IMG_NUM[k][0]+'" max="'+IMG_NUM[k][1]+'" value="'+imgNum(k)+'" data-set="'+k+'" aria-label="'+name+'"><output data-out="'+k+'">'+imgNum(k)+u+'</output></label>'
let pick=(k,name,l)=>'<label>'+name+'<select data-set="'+k+'">'+l.map(([v,n])=>'<option value="'+v+'"'+(imgPick(k)===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'
let send=(k,name)=>'<button data-img="'+k+'">'+name+'</button>',drop=(k,name)=>'<button data-imgdrop="'+k+'">'+name+'</button>'
let remove=t('Remover|Quitar|Remove|Убрать'),all=IMG_KEYS.filter(k=>imgs.has(k)),mine=IMG_PIECES.filter(k=>imgs.has(k)),bg=custom.bgPhoto&&imgs.has('bg'),sq=['light','dark'].filter(k=>custom[k+'Photo']&&imgs.has(k))
let names=t('rei,dama,torre,bispo,cavalo,peão|rey,dama,torre,alfil,caballo,peón|king,queen,rook,bishop,knight,pawn|король,ферзь,ладья,слон,конь,пешка').split(','),side={w:t('Brancas|Blancas|White|Белые'),b:t('Pretas|Negras|Black|Чёрные')}
return '<h4>'+t('Suas imagens|Tus imágenes|Your images|Ваши изображения')+'</h4><p class="mut">'+t('Ficam só neste aparelho e nunca são enviadas. JPG, PNG ou WebP, até 15 MB. O fundo também aceita GIF, MP4 e WebM, até 50 MB: sem som, em pausa enquanto o motor analisa e fora do backup.|Se quedan solo en este dispositivo y nunca se envían. JPG, PNG o WebP, hasta 15 MB. El fondo también acepta GIF, MP4 y WebM, hasta 50 MB: sin sonido, en pausa mientras el motor analiza y fuera de la copia de seguridad.|They stay on this device and are never uploaded. JPG, PNG or WebP, up to 15 MB. The background also takes GIF, MP4 and WebM, up to 50 MB: silent, paused while the engine works and not included in backups.|Хранятся только на этом устройстве и никуда не отправляются. JPG, PNG или WebP, до 15 МБ. Для фона подходят и GIF, MP4, WebM до 50 МБ: без звука, на паузе во время анализа и без копии в резервном файле.')+'</p>'+
'<h5>'+t('Fundo do site|Fondo del sitio|Site background|Фон сайта')+'</h5><div class="row wrap">'+send('bg',bg?t('Trocar foto|Cambiar foto|Change photo|Сменить фото'):t('Enviar foto ou vídeo|Subir foto o vídeo|Add photo or video|Добавить фото или видео'))+imgPresets().map(([k,n])=>'<button data-imgready="'+k+'">'+n+'</button>').join('')+(bg?drop('bg',remove):'')+'</div>'+
(bg?range('bgBlur',t('Desfoque|Desenfoque|Blur|Размытие'),' px')+range('bgShade',t('Escurecer ou clarear|Oscurecer o aclarar|Darken or lighten|Темнее или светлее'))+pick('bgFit',t('Ajuste|Ajuste|Fit|Размещение'),[['cover',t('Preencher a tela|Llenar la pantalla|Fill the screen|Заполнить экран')],['contain',t('Mostrar inteira|Mostrar entera|Show all|Показать целиком')],['center',t('Centralizar|Centrar|Center|По центру')]])+'<label class="bgSafe"><span>'+t('Proteger a leitura|Proteger la lectura|Keep text readable|Сохранять читаемость')+'</span><input type="checkbox" id="bgSafe" '+(custom.bgRaw?'':'checked')+'></label><p class="mut" id="bgNote" role="status"></p><div class="row wrap"><button data-imgback="1">'+t('Voltar ao padrão|Volver al estándar|Back to default|Вернуть по умолчанию')+'</button></div>'+(isLive(imgs.get('bg'))&&weak?'<p class="mut">'+t('No celular, o fundo animado gasta bateria e pode engasgar.|En el móvil, el fondo animado gasta batería y puede ir a tirones.|On phones, an animated background uses battery and may stutter.|На телефоне анимированный фон тратит заряд и может подтормаживать.')+'</p>':''):'')+
'<h5>'+t('Casas do tabuleiro|Casillas del tablero|Board squares|Поля доски')+'</h5><div class="row wrap">'+send('light',t('Foto das claras|Foto de las claras|Light squares photo|Фото светлых'))+send('dark',t('Foto das escuras|Foto de las oscuras|Dark squares photo|Фото тёмных'))+(sq.length?drop('casas',remove):'')+'</div>'+
(sq.length?'<div class="fotoPrev">'+miniBoard('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R')+'</div>'+pick('sqMode',t('Aplicar|Aplicar|Apply|Как применить'),[['texture',t('Repetir em cada casa|Repetir en cada casilla|Repeat on each square|Повторять на каждом поле')],['whole',t('Uma foto no tabuleiro todo|Una foto en todo el tablero|One photo across the board|Одно фото на всю доску')]])+range('sqZoom',t('Zoom|Zoom|Zoom|Масштаб'),'%')+range('sqX',t('Posição horizontal|Posición horizontal|Horizontal position|По горизонтали'),'%')+range('sqY',t('Posição vertical|Posición vertical|Vertical position|По вертикали'),'%')+range('sqLight',t('Brilho|Brillo|Brightness|Яркость'),'%')+range('sqBlur',t('Desfoque|Desenfoque|Blur|Размытие'),' px')+'<p id="sqNote" role="status"></p>':'')+
'<h5>'+t('Peças próprias|Piezas propias|Your own pieces|Свои фигуры')+'</h5><p class="mut">'+t('Toque em uma peça para trocar o desenho. As que faltarem usam o conjunto escolhido. Para enviar várias de uma vez, use nomes como wK.png e bQ.png.|Toca una pieza para cambiar el dibujo. Las que falten usan el juego elegido. Para subir varias a la vez, usa nombres como wK.png y bQ.png.|Tap a piece to change its drawing. Missing ones use the chosen set. To add several at once, use names like wK.png and bQ.png.|Нажмите фигуру, чтобы сменить рисунок. Остальные берутся из набора. Для загрузки нескольких сразу назовите файлы wK.png, bQ.png.')+'</p><div class="ownPieces">'+IMG_PIECES.map((k,i)=>'<button data-img="'+k+'" class="'+(k[0]==='w'?'emEscura':'emClara')+'" aria-label="'+side[k[0]]+', '+names[i%6]+'"'+(imgs.has(k)?' data-tem':'')+'><span class="cg-wrap"><piece class="'+(k[0]==='w'?'white':'black')+' '+IMG_NAMES[k[1]]+'"></piece></span></button>').join('')+'</div><div class="row wrap">'+send('muitas',t('Enviar várias|Subir varias|Add several|Загрузить несколько'))+(mine.length?drop('pecas',remove+' ('+mine.length+')'):'')+'</div>'+
(all.length?'<div class="row wrap imgTotal"><span class="mut sp">'+t('Imagens guardadas|Imágenes guardadas|Stored images|Сохранено изображений')+': '+all.length+' · '+imgSize(all)+'</span>'+drop('todas',t('Remover imagens|Quitar imágenes|Remove images|Удалить изображения'))+'</div>':'')}
function drawImages(){let x=$('#imagesPanel');if(x){x.innerHTML=isOriginal()?'':imagesPanel();imgNotes();if($('#backupBooksRow'))offerImages()}}
function imgNotes(){
let n=$('#bgNote'),s=$('#sqNote');if(n&&bgFacts)n.innerHTML=imgSize('bg')+'. '+(custom.bgRaw?t('Sem proteção, o texto pode ficar difícil de ler.|Sin protección, el texto puede costar de leer.|Without protection, text may be hard to read.|Без защиты текст может читаться с трудом.'):bgFacts.veil>.7?t('A foto tem muito contraste, então o site a cobriu mais para o texto continuar legível. Aumente o desfoque para vê-la melhor ou desligue “Proteger a leitura”.|La foto tiene mucho contraste y el sitio la cubrió más para que el texto se lea. Aumenta el desenfoque para verla mejor o desactiva “Proteger la lectura”.|This photo is very contrasty, so the site covers it more to keep text readable. Increase the blur to see more of it, or turn off “Keep text readable”.|Фото очень контрастное, поэтому сайт закрывает его сильнее. Увеличьте размытие, чтобы видеть его лучше, или отключите «Сохранять читаемость».'):t('O texto continua legível sobre a foto.|El texto sigue legible sobre la foto.|Text stays readable over the photo.|Текст остаётся читаемым.'))
if(s){s.className=boardSkin.bad?'imgWarn':'mut';s.textContent=boardSkin.bad==='igual'?t('Casas claras e escuras quase iguais. Mude o brilho ou troque uma das fotos.|Casillas claras y oscuras casi iguales. Cambia el brillo o una de las fotos.|Light and dark squares look almost the same. Change the brightness or one of the photos.|Светлые и тёмные поля почти одинаковы. Измените яркость или одно из фото.'):boardSkin.bad==='cheia'?t('A foto tem muito detalhe e pode esconder as peças. Aumente o zoom ou use uma foto mais lisa.|La foto tiene mucho detalle y puede ocultar las piezas. Aumenta el zoom o usa una más lisa.|The photo is very busy and may hide the pieces. Zoom in or use a plainer one.|На фото много деталей, фигуры могут теряться. Увеличьте масштаб или возьмите фото проще.'):t('Peças legíveis sobre as fotos.|Piezas legibles sobre las fotos.|Pieces stay readable over the photos.|Фигуры хорошо видны.')}
for(let o of document.querySelectorAll('#imagesPanel [data-out]'))o.textContent=imgNum(o.dataset.out)+(o.dataset.out==='bgShade'?'':/Blur$/.test(o.dataset.out)?' px':'%')}
// wK.png, white-king.png, bN.webp…
function pieceOf(name){
let n=name.toLowerCase().replace(/\.\w+$/,''),m=n.match(/(?:^|[^a-z])([wb])[ _-]?([kqrbnp])$/)||n.match(/^([wb])([kqrbnp])$/);if(m)return m[1]+m[2].toUpperCase()
let c=/white|branc|blanc/.test(n)?'w':/black|pret|negr/.test(n)?'b':'',k=[[/king|rei|rey/,'K'],[/queen|dama|rainha|reina/,'Q'],[/rook|torre/,'R'],[/bishop|bispo|alfil/,'B'],[/knight|cavalo|caballo/,'N'],[/pawn|pe[aã]o|pe[oó]n/,'P']].find(x=>x[0].test(n))?.[1];return c&&k?c+k:null}
// Uma troca por vez: cliques seguidos gravam na ordem em que foram feitos.
let imgLine=Promise.resolve()
const imgTake=(key,files)=>imgLine=imgLine.then(()=>imgTakeNow(key,files)).catch(()=>{})
async function imgTakeNow(key,files){
if(typeof files==='function')files=[await files()]
if(!files.length)return
let bad=null,n=0;for(let f of files){let k=key==='muitas'?pieceOf(f.name):key;if(!k){bad??=Error('nome');continue}try{await imgSet(k,f);n++}catch(e){bad=e}}
custom=cleanTheme(custom);applyTheme();saveTheme();drawCustomize();if(!home)cg.redrawAll()
if(bad)bad.message==='nome'?toast(t('Alguns nomes não dizem qual é a peça. Use wK.png, bQ.png.|Algunos nombres no indican la pieza. Usa wK.png, bQ.png.|Some names do not say which piece it is. Use wK.png, bQ.png.|По имени файла непонятно, какая это фигура. Пример: wK.png, bQ.png.')):imgFail(bad)}
$('#settings').addEventListener('click',async e=>{
let b=e.target.closest('#imagesPanel button');if(!b)return
let {img,imgdrop,imgready}=b.dataset
if(img){let i=document.createElement('input');i.type='file';i.accept='image/jpeg,image/png,image/webp'+(img==='bg'?',image/gif,video/mp4,video/webm':'');i.id='imgFile';i.hidden=true;i.multiple=img==='muitas';$('#imgFile')?.remove();$('#settings').append(i);i.onchange=()=>{let l=[...i.files];i.remove();imgTake(img,l)};pressIt(i)}
if(b.dataset.imgback){for(let k of ['bgRaw','bgShade','bgFit'])delete custom[k];custom.bgBlur=0;applyTheme();saveTheme();drawCustomize();$('[data-imgback]')?.focus({preventScroll:true});return}
if(imgready)imgTake('bg',()=>imgPreset(imgready))
if(imgdrop)await imgLine,imgDrop(imgdrop==='casas'?['light','dark']:imgdrop==='pecas'?IMG_PIECES:imgdrop==='todas'?IMG_KEYS:['bg'])})

$('#settings').addEventListener('change',e=>{if(e.target.id!=='bgSafe')return;if(e.target.checked)delete custom.bgRaw;else custom.bgRaw=true;applyTheme();saveTheme();imgNotes()})

// ---------- Backup: só entra se a pessoa marcar. O fundo animado fica de fora: pesa demais.
function offerImages(){
backupInfo();let row=$('#backupBooksRow');$('#backupImgsRow')?.remove();let still=[...imgs.keys()].filter(k=>!isLive(imgs.get(k)));if(!row||!still.length)return
row.insertAdjacentHTML('afterend','<label id="backupImgsRow"><input type="checkbox" id="backupImgs"><span>'+t('Incluir minhas imagens|Incluir mis imágenes|Include my images|Добавить мои изображения')+' ('+imgSize(still)+')</span></label>')}
async function imgDump(){let o={},keys=await imgTx('readonly',s=>s.getAllKeys()),vals=await imgTx('readonly',s=>s.getAll());keys.forEach((k,i)=>{if(!isLive(vals[i]))o[k]={type:vals[i].type,data:audioBase64(vals[i].data)}});return o}
function validImages(o){
requireData(o&&typeof o==='object'&&!Array.isArray(o))
for(let [k,v] of Object.entries(o)){requireData(IMG_KEYS.includes(k)&&typeof v?.data==='string');v.data=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0)).buffer;requireData(imgValid(v))}}
const imgRestore=async o=>{let live=!o.bg&&isLive(imgs.get('bg'));return imgTx('readwrite',s=>{if(live){for(let k of IMG_KEYS)if(k!=='bg')s.delete(k)}else s.clear();for(let [k,v] of Object.entries(o))s.put({type:v.type,data:v.data},k)})}
setTimeout(imgLoad)
