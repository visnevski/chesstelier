// ---------- Sons novos, voz do Pibble e sons do usuário. Nada é baixado: tudo é sintetizado aqui ou vem do aparelho.
const soundKinds=['move','capture','check','castle','promotion','end','brilliant','blunder','bark']
const soundTitles=()=>t('Lance,Captura,Xeque,Roque,Promoção,Fim da partida,Brilhante,Capivarada,Som de vitória|Jugada,Captura,Jaque,Enroque,Coronación,Fin de la partida,Brillante,Error grave,Sonido de victoria|Move,Capture,Check,Castling,Promotion,Game over,Brilliant,Blunder,Victory sound|Ход,Взятие,Шах,Рокировка,Превращение,Конец партии,Блестящий,Зевок,Звук победы').split(',')
let ownSounds={},ownNames={},blocked=false,blockedTold=false,voiceReady=false,voiceGesture=false,speechPlace='',utterance=null,celebrated=''
// batida curta de madeira: modos de vibração fixos, sem deslizar a frequência
function knock(delay=0,weight=1,pitch=1){
let size=ctx.sampleRate,buf=ctx.createBuffer(1,Math.ceil(size*.12),size),x=buf.getChannelData(0),shift=pitch*(.94+.12*Math.random()),soft=0
for(let i=0;i<x.length;i++){let s=i/size,y=0
for(let [f,a,d] of [[188,.5,.021],[412,.5,.015],[905,.34,.009],[1720,.15,.005]])y+=a*Math.sin(2*Math.PI*f*shift*s)*Math.exp(-s/d)
soft+=.45*(Math.random()*2-1-soft);x[i]=(y+soft*1.1*Math.exp(-s/.0032))*Math.min(1,s/.0005)}
let s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;g.gain.value=.62*weight*(.93+.14*Math.random());g.connect(output);source(s,g,ctx.currentTime+delay,.12)}
// sino: parciais com decaimento próprio, uma nota depois da outra
function chime(delay,notes,step,amp,length){
let size=ctx.sampleRate,total=step*(notes.length-1)+length,buf=ctx.createBuffer(1,Math.ceil(size*total),size),x=buf.getChannelData(0)
notes.forEach((f,n)=>{let start=Math.floor(n*step*size),last=n===notes.length-1,tail=length*(last?.3:.16)
for(let i=start;i<x.length;i++){let s=(i-start)/size,y=0
for(let [k,a,d] of [[1,1,1],[2,.32,.6],[3.01,.16,.4],[4.2,.07,.25]])if(f*k<size/2.2)y+=a*Math.sin(2*Math.PI*f*k*s)*Math.exp(-s/(tail*d))
x[i]+=y*Math.min(1,s/.003)*(last?1:.8)*Math.min(1,(x.length-i)/(size*.02))}})
let s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;g.gain.value=amp;g.connect(output);source(s,g,ctx.currentTime+delay,total)}
function happyBark(){
for(let j=0;j<2;j++){let size=ctx.sampleRate,len=.13-j*.015,buf=ctx.createBuffer(1,Math.ceil(size*len),size),x=buf.getChannelData(0),phase=0,breath=0
for(let i=0;i<x.length;i++){let u=i/x.length,f=(300+45*j)*(1+.55*Math.sin(Math.PI*Math.min(1,u*1.5)));phase+=2*Math.PI*f/size
let y=0;for(let k=1;k<7;k++){let hz=f*k,body=Math.exp(-(((hz-720)/420)**2))+.5*Math.exp(-(((hz-1500)/480)**2))+.12;y+=Math.sin(k*phase)*body/Math.sqrt(k)}
breath+=.3*(Math.random()*2-1-breath);x[i]=(y*.5+breath*.35)*Math.sin(Math.PI*Math.min(1,u*5)/2)*Math.pow(1-u,1.3)}
let s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;g.gain.value=.2;g.connect(output);source(s,g,ctx.currentTime+j*.19,len)}}
// ---------- Conjuntos de arquivo (src/sons), baixados só quando escolhidos ou ouvidos. Origem e licença em CREDITOS.md.
const PACKS=['wood','classic','standard','sfx','futuristic','nes','piano'],FILE_PACKS=PACKS.slice(2),packBank={},PACK_KEYS=['move','capture','castle','check','promotion','end']
const packName=k=>({wood:t('Madeira (padrão)|Madera (predeterminado)|Wood (default)|Дерево (по умолчанию)'),classic:t('Clássico|Clásico|Classic|Классика'),standard:t('Lichess padrão|Lichess estándar|Lichess standard|Lichess, стандартный'),sfx:t('Efeitos|Efectos|Effects|Эффекты'),futuristic:t('Futurista|Futurista|Futuristic|Футуристика'),nes:t('Videogame antigo|Videojuego retro|Retro game|Ретроигра'),piano:t('Piano|Piano|Piano|Пианино')})[k]
// O roque usa o som de lance duas vezes; o conjunto standard não tem som próprio de xeque.
const packFile=(pack,key)=>key==='castle'||key==='check'&&pack==='standard'?'move':key
function loadPack(pack){if(!ctx||!FILE_PACKS.includes(pack))return Promise.resolve();return packBank[pack]??=(async()=>{let out={};await Promise.all(['move','capture','check','promotion','end'].filter(k=>packFile(pack,k)===k).map(async k=>{let r=await fetch('leitor/sons/'+pack+'/'+k+'.mp3');if(!r.ok)throw Error('som');out[k]=await ctx.decodeAudioData(await r.arrayBuffer())}));packBank[pack].ready=out})().catch(e=>{delete packBank[pack];throw e})}
function playPack(pack,key){
let out=packBank[pack]?.ready,file=out?.[packFile(pack,key)];if(!PACK_KEYS.includes(key))return false
if(!file){loadPack(pack)?.catch(()=>{});return false}
for(let at of key==='castle'?[0,.13]:[0]){let s=ctx.createBufferSource();s.buffer=file;source(s,output,ctx.currentTime+at,Math.min(file.duration,3))}return true}
const packRows=()=>'<details class="packs"><summary>'+t('Ouvir e comparar os pacotes|Escuchar y comparar los paquetes|Listen and compare the packs|Послушать и сравнить наборы')+'</summary>'+PACKS.map(k=>'<div class="packRow"><b>'+packName(k)+'</b><span>'+PACK_KEYS.map(x=>'<button type="button" data-pack="'+k+'" data-packkey="'+x+'">'+soundTitles()[soundKinds.indexOf(x)]+'</button>').join('')+'</span><button type="button" data-packuse="'+k+'" aria-pressed="'+(prefs.pack===k)+'">'+(prefs.pack===k?t('Em uso|En uso|In use|Используется'):t('Usar|Usar|Use|Выбрать'))+'</button></div>').join('')+'<p class="mut">'+t('Brilhante e capivarada são sempre os do Chesstelier.|Brillante y error grave son siempre los de Chesstelier.|Brilliant and blunder always use the Chesstelier sounds.|Блестящий ход и зевок всегда звучат по-своему, как в Chesstelier.')+'</p></details>'
async function hearPack(pack,key){
if(!ctx||!output)return;silence()
if(FILE_PACKS.includes(pack)){try{await loadPack(pack)}catch{return toast(t('Não deu para baixar o som. Confira a internet.|No se pudo descargar el sonido. Revisa la conexión.|The sound could not be downloaded. Check your connection.|Не удалось загрузить звук. Проверьте интернет.'))}return playPack(pack,key)}
if(pack==='wood')newSound(key);else classicSound(key)}
$('#settings').addEventListener('click',e=>{let b=e.target.closest('[data-pack],[data-packuse]');if(!b)return
if(b.dataset.pack)return hearPack(b.dataset.pack,b.dataset.packkey)
$('#soundPack').value=b.dataset.packuse;saveSounds();markPacks();hearPack(b.dataset.packuse,'move')})
function markPacks(){for(let x of document.querySelectorAll('[data-packuse]')){let on=x.dataset.packuse===prefs.pack;x.setAttribute('aria-pressed',on);x.textContent=on?t('Em uso|En uso|In use|Используется'):t('Usar|Usar|Use|Выбрать')}}
function newSound(key){
switch(key){
case 'move':knock();break
case 'capture':knock(0,.85,1.18);knock(.032,1.12,.84);break
case 'castle':knock(0,.9);knock(.13,1,.92);break
case 'check':knock();knock(.075,.55,1.5);break
case 'promotion':knock();chime(.07,[784,1175],.09,.13,.45);break
case 'end':knock(0,1,.76);knock(.17,.72,.68);break
case 'brilliant':chime(0,[1047,1319,1568,2093],.075,.17,.95);chime(.3,[3136,4186],.06,.03,.5);break
case 'bark':happyBark();break
default:return false}
return true}
function playOwn(key){let file=ownSounds[key];if(!file)return false;let s=ctx.createBufferSource();s.buffer=file;source(s,output,ctx.currentTime,Math.min(file.duration,4));return true}
const metaStore=async(mode,run)=>{let d=await db;if(!d)throw Error('db');return new Promise((ok,no)=>{let r=run(d.transaction('meta',mode).objectStore('meta'));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function loadOwn(){for(let key of soundKinds)try{let x=await metaStore('readonly',s=>s.get('sound:'+key));if(x){ownSounds[key]=await ctx.decodeAudioData(x.data.slice(0));ownNames[key]=x.name}}catch{}if(Object.keys(ownNames).length)drawSounds()}
async function chooseOwn(key,file){
if(!file)return
if(file.size>3e6)return toast(t('Use um arquivo de até 3 MB.|Usa un archivo de hasta 3 MB.|Use a file of up to 3 MB.'))
try{let data=await file.arrayBuffer(),sound=await ctx.decodeAudioData(data.slice(0));await metaStore('readwrite',s=>s.put({name:file.name.slice(0,60),data},'sound:'+key));ownSounds[key]=sound;ownNames[key]=file.name.slice(0,60);drawSounds();playSound(key,true)}
catch{toast(t('Este navegador não conseguiu abrir o arquivo. Tente MP3 ou WAV.|Este navegador no pudo abrir el archivo. Prueba con MP3 o WAV.|This browser could not open that file. Try MP3 or WAV.'))}}
async function resetOwn(key){try{await metaStore('readwrite',s=>s.delete('sound:'+key))}catch{}delete ownSounds[key];delete ownNames[key];drawSounds()}
const voiceNotice=()=>t('Voz opcional. Se a voz for online, o navegador poderá enviar o comentário ao serviço de voz.|Voz opcional. Si la voz es en línea, el navegador puede enviar el comentario al servicio de voz.|Optional voice. With an online voice the browser may send the comment to the speech service.')
function soundRows(){
let toggle=(key,title)=>'<label class="switch"><input type="checkbox" role="switch" id="audio-'+key+'" '+(prefs[key]?'checked':'')+'><span>'+title+'</span></label>',test=key=>'<button type="button" data-sound="'+key+'">'+t('Testar|Probar|Test')+'</button>'
return soundKinds.map((key,i)=>'<div class="soundRow">'+toggle(key,soundTitles()[i])+test(key)+'<label class="own">'+t('Meu som|Mi sonido|My sound')+'<input type="file" accept="audio/*,.mp3,.wav,.ogg" data-own="'+key+'"></label>'+(ownNames[key]?'<small>'+esc(ownNames[key])+' <button type="button" data-default="'+key+'">'+t('Voltar ao padrão|Volver al original|Back to default')+'</button></small>':'')+'</div>').join('')+
'<div class="soundRow">'+toggle('voice',t('Voz: |Voz: |Voice: ')+coachName())+test('voice')+'<small>'+voiceNotice()+'</small>'+(bestVoice()?'':'<small>'+noVoice()+'</small>')+'</div>'}
function drawSounds(){if($('#soundRows'))html('#soundRows',soundRows())}
function soundSettings(){
return '<fieldset id="soundPrefs"><legend>'+t('Sons e voz|Sonidos y voz|Sounds and voice')+'</legend><button id="testAudioSettings">'+t('Testar som|Probar sonido|Test sound')+'</button><p id="audioStatus" aria-live="polite"></p><label>'+t('Pacote de sons|Paquete de sonidos|Sound pack|Набор звуков')+'<select id="soundPack">'+PACKS.map(k=>'<option value="'+k+'" '+(prefs.pack===k?'selected':'')+'>'+packName(k)+'</option>').join('')+'</select></label>'+packRows()+'<label>'+t('Volume geral|Volumen general|Master volume')+'<input id="volume" type="range" min="0" max="100" value="'+prefs.volume+'"></label><p class="mut">'+t('Troque o pacote e toque em Testar para comparar. Seus arquivos ficam só neste navegador.|Cambia el paquete y pulsa Probar para comparar. Tus archivos quedan solo en este navegador.|Switch packs and press Test to compare. Your files stay in this browser only.')+(ios?' '+t('Sem som no iPhone? Aumente o volume e confira a chave de silêncio na lateral.|¿Sin sonido en el iPhone? Sube el volumen y revisa el interruptor de silencio lateral.|No sound on your iPhone? Turn the volume up and check the silent switch on the side.'):'')+'</p><div id="soundRows">'+soundRows()+'</div></fieldset>'}
function saveSounds(){
if(!$('#soundPack'))return
for(let key of [...soundKinds,'voice'])prefs[key]=$('#audio-'+key).checked
prefs.pack=$('#soundPack').value;prefs.volume=+$('#volume').value;loadPack(prefs.pack).catch(()=>{});markPacks();keepSounds()}
function keepSounds(){prefs.voiceOptIn=prefs.voice;if(output)output.gain.setTargetAtTime(prefs.volume/100,ctx.currentTime,.01);if(!prefs.voice)hush();keep('paw.sound6',JSON.stringify(prefs));soundButtons()}
$('#settings').addEventListener('change',e=>{if(e.target.dataset.own)chooseOwn(e.target.dataset.own,e.target.files[0]);else if(e.target.closest('#soundPrefs'))saveSounds()})
// No iPhone o Web Audio obedece à chave de silêncio. Como sessão de mídia ele segue o volume, como um vídeo.
let mediaLoop=null
function mediaSession(){
if(!prefs.volume)return
try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch{}
if(!ios||mediaLoop&&!mediaLoop.paused)return
if(!mediaLoop){let n=4000,b=new Uint8Array(44+n).fill(128),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0)),d=new DataView(b.buffer)
w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true)
mediaLoop=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));mediaLoop.loop=true;mediaLoop.setAttribute('playsinline','')}
mediaLoop.play().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();mediaLoop?.pause()}})
function testAudio(){
let message=()=>!prefs.volume?t('Volume do app em zero. Ajuste em Ajustes.|Volumen de la aplicación en cero. Ajústalo en Ajustes.|App volume is zero. Adjust it in Settings.'):!ctx||ctx.state!=='running'?t('Som bloqueado. Toque para tentar de novo.|Sonido bloqueado. Toca para reintentar.|Sound blocked. Tap to retry.'):t('Se não ouviu, confira o volume de mídia e o modo silencioso.|Si no oíste nada, comprueba el volumen multimedia y el modo silencio.|If you heard nothing, check media volume and silent mode.')
if(prefs.volume&&ctx)playSound('move',true)
setTimeout(()=>{let el=$('#settings[open] #audioStatus');if(el)el.textContent=message();else toast(message())},350)}
document.addEventListener('click',e=>{if(e.target.closest('#testAudio,#testAudioSettings'))testAudio()})
function checkBlocked(){setTimeout(()=>{
let now=!!ctx&&ctx.state!=='running'&&prefs.volume>0
if(now!==blocked){blocked=now;soundButtons()}
if(now&&!blockedTold){blockedTold=true;toast(t('O navegador bloqueou o som. Toque na tela para liberar.|El navegador bloqueó el sonido. Toca la pantalla para activarlo.|The browser blocked sound. Tap the screen to enable it.'))}},900)}
function soundButtons(){
if(home||!$('#topP .clock'))return
$('#soundButton')?.remove();$('#voiceButton')?.remove()
let on=prefs.volume&&!blocked&&soundKinds.some(k=>prefs[k]),label=blocked?t('Som bloqueado pelo navegador|Sonido bloqueado por el navegador|Sound blocked by the browser'):on?t('Configurar som|Configurar sonido|Sound settings'):t('Som desligado. Configurar|Sonido apagado. Configurar|Sound is off. Settings')
let speak=prefs.voice&&prefs.volume,vlabel=!bestVoice()?noVoice():speak?t('Silenciar a voz|Silenciar la voz|Mute the voice'):t('Ligar a voz|Activar la voz|Turn on the voice')
let icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'
$('#topP').insertAdjacentHTML('beforeend',(custom.pibble===false?'':'<button id="voiceButton" aria-pressed="'+!!speak+'" title="'+vlabel+'" aria-label="'+vlabel+'">'+icon('<path d="M4 4h16v12h-9l-5 4v-4H4z"/><path d="'+(speak?'M8 10h.01M12 10h.01M16 10h.01':'M9 7.500l6 5M15 7.500l-6 5')+'"/>')+'</button>')+'<button id="soundButton" title="'+label+'" aria-label="'+label+'">'+icon('<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(on?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 10l5 5m0-5-5 5')+'"/>')+'</button>')}

// Voz opcional. O catálogo do navegador pode incluir síntese remota.
const speech=()=>window.speechSynthesis,noVoice=()=>t('Este aparelho não tem uma voz disponível em português.|Este dispositivo no tiene una voz disponible en español.|This device has no available English voice.')
function bestVoice(){
let code=LANGS[lang],region=locale(),list=[];try{list=speech()?.getVoices()||[]}catch{}
let like=coachNow().voice.like,score=v=>(like?.test(v.name)?20:0)+(v.localService===false?2:0)+(v.lang.replace('_','-')===region?4:0)+(/premium|enhanced|natural|neural|online/i.test(v.name)?8:0)+(/daniel|antonio|felipe|luciano|jorge|diego|pablo|raul|david|mark|guy|aaron|reed|rocko|eddy/i.test(v.name)?1:0)-(/compact|eloquence|whisper|novelty/i.test(v.voiceURI+v.name)?1:0)
return list.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===code).sort((a,b)=>score(b)-score(a))[0]}
function hush(){
clearTimeout(barkTimer);speechPlace=''
if(utterance){utterance=null;try{speech()?.cancel()}catch{}}}
try{speech()?.addEventListener?.('voiceschanged',()=>{if(!home){soundButtons();talk()}drawSounds()})}catch{}
// troca a notação por palavras, para a voz não soletrar “Cf3”
function spoken(text){
let alphabet=pieceLetters(),letters='(?:'+[...alphabet].sort((a,b)=>b.length-a.length).join('|')+')',word=l=>lang===3?pieceWord('rnbqk'[alphabet.indexOf(l)]):noun('rnbqk'[alphabet.indexOf(l)]).replace(/^(o|a|el|la|the) /,'')
return text.replace(new RegExp('(?:\\d+\\.(?:\\.\\.)?)?(?<![\\p{L}\\d])(?:(O-O-O|O-O)|('+letters+')?([a-h]?[1-8]?)(x?)([a-h])([1-8])(?:=('+letters+'))?)([+#]?)','gu'),(_,castle,p,from,x,file,rank,up,end)=>
(castle?castle.length>3?t('roque grande|enroque largo|castles queenside'):t('roque pequeno|enroque corto|castles kingside'):(p?word(p)+' ':x?t('peão |peón |pawn '):'')+(x?t('captura em |captura en |takes on '):'')+file+' '+rank+(up?t(' e promove a | y corona | promoting to ')+(lang===3?noun('rnbqk'[alphabet.indexOf(up)]):word(up)):''))+(end==='#'?t(', xeque-mate|, jaque mate|, checkmate'):end?t(', xeque|, jaque|, check'):'')).replace(/((?:captura em|captura en|takes on) [a-h] [1-8]) (?:captura com o|captura com a|captura con el|captura con la|captures with the) [^\s.,;]+/g,'$1').replace(/\b[A-E]\d\d\s*·\s*/g,'').replace(/\s*·/g,',')}
function coachText(){
let box=$('#coach>div');if(!box)return ''
let copy=box.cloneNode(true),alphabet=pieceLetters()
for(let e of copy.querySelectorAll('small:not(.drillStory),button,svg,.provTag,.mark'))e.remove()
for(let e of copy.querySelectorAll('piece'))e.replaceWith(alphabet[['rook','knight','bishop','queen','king'].findIndex(x=>e.classList.contains(x))]||'')
return [...copy.querySelectorAll('strong,p,.drillStory')].map(e=>e.textContent.trim()).filter(Boolean).join('. ').replace(/([.!?…])\. /g,'$1 ')}
function say(text,test=false){
let voice=bestVoice()
if(!voiceGesture||!voice||!text||!test&&(!prefs.voice||!prefs.volume)){speechPlace='';return}
if(test)hush()
try{
let u=utterance=new SpeechSynthesisUtterance(spoken(text))
u.voice=voice;u.lang=voice.lang;u.pitch=coachNow().voice.pitch;u.rate=coachNow().voice.rate;u.volume=(test?+($('#volume')?.value||55):prefs.volume)/100
u.onend=u.onerror=()=>{if(utterance===u)utterance=null}
speech().speak(u)
}catch{hush()}}
function primeVoice(){if(voiceReady||!voiceGesture||!prefs.voice||!speech())return;voiceReady=true;try{let u=new SpeechSynthesisUtterance(' ');u.volume=0;speech().speak(u)}catch{}}
function speakCoach(){say(coachText())}
// latido só na vitória de quem usa o app, quando a análise termina
function celebrate(){
let won=h.Result==='1-0'?'w':h.Result==='0-1'?'b':null
if(!me||won!==me||celebrated===original||custom.pibble===false||!prefs.bark)return
celebrated=original;if(coachNow().bark)playSound('bark')}
