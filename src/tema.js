// ---------- Personalizar: temas, cores, fontes, tabuleiro e perfis
const LOOKS=['original','current','apple','chess','mare','brasa']
const FONTS={inter:['Inter','-apple-system,BlinkMacSystemFont,"Paw Inter","Segoe UI",system-ui,sans-serif'],archivo:['Archivo','"Paw Archivo","Paw Inter","Segoe UI",sans-serif'],newsreader:['Newsreader','"Paw Newsreader",Georgia,"Times New Roman",serif'],system:['Sistema|Sistema|System','-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif'],nunito:['Nunito','"Paw Nunito","Segoe UI",sans-serif'],atkinson:['Atkinson Hyperlegible','"Paw Atkinson","Segoe UI",sans-serif'],lora:['Lora','"Paw Lora",Georgia,serif'],serif:['Serif','Georgia,"Times New Roman",serif'],source:['Source Sans 3','"Paw Source","Segoe UI",sans-serif'],manrope:['Manrope','"Paw Manrope","Segoe UI",sans-serif'],literata:['Literata','"Paw Literata",Georgia,serif'],noto:['Noto Serif','"Paw Noto",Georgia,serif'],mono:['Mono','ui-monospace,Consolas,"Courier New",monospace']}
const BOARDS={atelier:['Ateliê|Taller|Atelier|Ателье','#e9e4d8','#8a867e'],brown:['Clássico Lichess|Clásico Lichess|Classic Lichess','#f0d9b5','#b58863'],green:['Clássico Chess.com|Clásico Chess.com|Classic Chess.com','#eeeed2','#769656'],blue:['Azul|Azul|Blue','#f2f4f8','#8a9bb5'],sand:['Areia|Arena|Sand','#f2e6cf','#c0a06f'],mint:['Menta|Menta|Mint','#e2f0e6','#6aa287'],graphite:['Grafite|Grafito|Graphite','#c9ccd1','#6d737c'],tide:['Maré|Marea|Tide','#e6ddcb','#41707c'],ember:['Brasa|Brasa|Ember','#ddd0ba','#7d6450'],wood:['Madeira|Madera|Wood|Дерево','#e3c193','#8f5f3a'],marble:['Mármore|Mármol|Marble|Мрамор','#efede8','#9ba1a8'],glass:['Vidro|Vidrio|Glass|Стекло','#dcecf2','#6f9fb3'],neon:['Neon|Neón|Neon|Неон','#d6d2ff','#6a55d8'],paper:['Papel|Papel|Paper|Бумага','#faf7ee','#c9c0ab'],mono:['Monocromático|Monocromo|Monochrome|Чёрно-белая','#ffffff','#949494'],strong:['Alto contraste|Alto contraste|High contrast|Высокий контраст','#ffffff','#565656'],safe:['Daltônico|Daltónico|Colour-blind safe|Для дальтоников','#fbefcf','#3f7ea8']}
const LOOK_BOARD={original:'atelier',current:'brown',apple:'blue',chess:'green',mare:'tide',brasa:'ember'},PIECES={auto:'Automático|Automático|Automatic',cburnett:'Cburnett',chessnut:'Chessnut',geo:'Geométrica|Geométrica|Geometric',cartilha:'Cartilha|Cartilla|Primer|Букварь',livro:'Livro|Libro|Book|Книга',gravura:'Gravura|Grabado|Engraving|Гравюра',pincel:'Pincel|Pincel|Brush|Кисть',diagrama:'Diagrama|Diagrama|Diagram|Диаграмма',facetada:'Facetada|Facetada|Faceted|Гранёные',bloco:'Bloco|Bloque|Block|Блок',traco:'Traço|Trazo|Line|Линия'}
const STYLE_KEYS=['accent','bg','surface','text','font','title','note','radius','graphBg','graphFill','graphLine',...IMG_STYLE]
const COLOR_FIELDS={accent:['Destaque|Acento|Accent','--mint'],bg:['Fundo|Fondo|Background','--canvas'],surface:['Superfície|Superficie|Surface','--panel'],text:['Texto|Texto|Text','--ink']}
const GRAPH_FIELDS={graphBg:['Fundo|Fondo|Background','--graphBg'],graphFill:['Vantagem branca|Ventaja blanca|White advantage','--graphFill'],graphLine:['Linha do meio|Línea central|Center line','--graphLine']}
const SQUARES={light:['Casa clara|Casilla clara|Light square','--light'],dark:['Casa escura|Casilla oscura|Dark square','--dark']}
const PALETTE=['accent','bg','surface','text','light','dark',...Object.keys(GRAPH_FIELDS)]
const HEX=/^#[0-9a-f]{6}$/i,rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),hex=a=>'#'+a.map(n=>Math.round(clamp(n,0,255)).toString(16).padStart(2,'0')).join('')
const lum=s=>rgb(s).map(n=>(n/=255)<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>{let [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
const mix=(a,b,p)=>{let x=rgb(a),y=rgb(b);return hex(x.map((n,i)=>n+(y[i]-n)*p))}
const inkFor=c=>contrast(c,'#ffffff')>=contrast(c,'#101418')?'#ffffff':'#101418'
// leva a cor ao contraste pedido mudando o mínimo; null quando nenhuma cor serve para todos os fundos
function reach(color,backs,ratio=4.5){
let ok=c=>backs.every(b=>contrast(c,b)>=ratio);if(ok(color))return color
for(let p=.04;p<1.04;p+=.04)for(let end of ['#ffffff','#000000']){let c=mix(color,end,Math.min(1,p));if(ok(c))return c}
return null}
function cssColor(name){
let el=document.createElement('i');el.style.cssText='position:absolute;color:var('+name+')';document.body.append(el)
let m=getComputedStyle(el).color.match(/[\d.]+/g)||[0,0,0];el.remove();return hex(m.slice(0,3).map(Number))}
function cleanTheme(x){
let o={};if(!x||typeof x!=='object')return o
for(let k of PALETTE)if(typeof x[k]==='string'&&HEX.test(x[k]))o[k]=x[k].toLowerCase()
for(let [k,set] of [['font',FONTS],['title',FONTS],['note',FONTS],['pieces',PIECES]])if(typeof x[k]==='string'&&Object.hasOwn(set,x[k]))o[k]=x[k]
if([90,100,115,130].includes(+x.size))o.size=+x.size
if(Number.isFinite(x.radius))o.radius=Math.round(clamp(x.radius,0,28))
if(['compact','comfortable'].includes(x.density))o.density=x.density
if(typeof x.pibble==='boolean')o.pibble=x.pibble
if(x.fischer===false)o.fischer=false
if(x.weight==='bold')o.weight='bold'
for(let k in SUIT)if(typeof x[k]==='string'&&HEX.test(x[k])&&x[k].toLowerCase()!==SUIT[k][1])o[k]=x[k].toLowerCase()
// Quem já tinha escolhido cor de roupa passa para a colorida.
if(x.figure==='color'||x.figure!=='plain'&&Object.keys(SUIT).some(k=>o[k]))o.figure='color'
else if(Object.keys(SUIT).some(k=>o[k]))o.figure='plain'
if(['square','circle'].includes(x.markShape))o.markShape=x.markShape
if(x.highMark===true)o.highMark=true
if(x.knightArrow==='L')o.knightArrow='L'
for(let [k,d] of [['markColor',MARK_INK],['arrowColor',ARROW_INK],['lastColor',LAST_INK],['rimColor',RIM_INK],['pickColor',PICK_INK]])if(typeof x[k]==='string'&&HEX.test(x[k])&&x[k].toLowerCase()!==d)o[k]=x[k].toLowerCase()
if(typeof x.coach==='string'&&Object.hasOwn(CAST,x.coach))o.coach=x.coach
return cleanImages(x,o)}
const cleanBoard=b=>typeof b==='string'&&(['auto','custom'].includes(b)||Object.hasOwn(BOARDS,b))?b:'auto'
function cleanFull(x){return {...cleanTheme(x),base:LOOKS.includes(x?.base)?x.base:'original',scheme:['auto','light','dark'].includes(x?.scheme)?x.scheme:'auto',board:cleanBoard(x?.board)}}
// Fischer tem duas versões: preto e branco (o desenho puro) e colorida (tudo em cor). A roupa só tem cor na colorida.
const SUIT={suit:['Terno|Traje|Suit|Костюм','#2f4163'],tie:['Gravata|Corbata|Tie|Галстук','#9c2733'],shirt:['Camisa|Camisa|Shirt|Рубашка','#f6f9ff']}
let custom={},fixes=[],profiles=new Map(),ownStyle=null
try{let x=JSON.parse(localStorage.getItem('paw.meu'));if(x&&typeof x==='object')ownStyle=cleanFull(x)}catch{}
// Original e Meu estilo: sair de Meu estilo guarda as escolhas, voltar as devolve.
const isOriginal=()=>appearance==='original'&&!STYLE_KEYS.some(k=>custom[k]!=null)
function keepMine(){if(isOriginal())return;ownStyle={base:appearance,scheme};for(let k of STYLE_KEYS)if(custom[k]!=null)ownStyle[k]=custom[k];try{localStorage.setItem('paw.meu',JSON.stringify(ownStyle))}catch{}}
function setMode(m){
if(m==='original'){keepMine();appearance='original';for(let k of STYLE_KEYS)delete custom[k]}
else if(isOriginal()){let x=ownStyle||{base:'original',scheme,font:'inter'};appearance=x.base;scheme=x.scheme;for(let k of STYLE_KEYS)if(x[k]!=null)custom[k]=x[k]}
chooseLook();saveTheme();drawCustomize();$('[data-mode="'+m+'"]')?.focus();if(!home)paint()}
try{custom=cleanTheme(JSON.parse(localStorage.getItem('paw.custom')))}catch{}
try{let x=JSON.parse(localStorage.getItem('paw.profiles'));if(Array.isArray(x))for(let [n,p] of x.slice(0,40))profiles.set(String(n).slice(0,40),cleanFull(p))}catch{}

function applyTheme(){
let b=document.body,s=b.style,set=(k,v)=>s.setProperty(k,v)
s.cssText='';fixes=[];b.dataset.look=b.dataset.base=appearance;b.dataset.scheme=scheme;delete b.dataset.tint;boardChoice=cleanBoard(boardChoice)
let full=['bg','surface','text'].some(k=>custom[k])
if(full||custom.accent){
let bg=custom.bg||cssColor('--canvas'),surface=custom.surface||cssColor('--panel'),ink=custom.text||cssColor('--ink'),accent=custom.accent||cssColor('--mint')
let fix=(k,from,to)=>{if(from!==to)fixes.push([k,from,to]);return to}
// fundo claro com superfície escura (ou o contrário) não admite um texto legível nos dois: aproxima a superfície do fundo
let near=surface,want=reach(ink,[bg,near]);for(let p=.1;!want&&p<1.05;p+=.1){near=mix(surface,bg,Math.min(1,p));want=reach(ink,[bg,near])}
surface=fix('surface',surface,near);ink=fix('text',ink,want||inkFor(bg));accent=fix('accent',accent,reach(accent,[bg,surface])||ink)
set('--mint',accent);set('--actionInk',inkFor(accent));if(custom.accent)set('--red',accent)
let picked=mix(surface,accent,.25);set('--picked',picked);set('--pickedInk',reach(ink,[picked])||inkFor(picked))
if(full){
let tone=p=>{let c=mix(surface,ink,p);while(p>.005&&contrast(ink,c)<4.6){p*=.7;c=mix(surface,ink,p)}return p>.005?c:surface}
let control=tone(.11),hover=tone(.18),field=tone(.05),isDark=lum(surface)<.2
if(appearance==='original')for(let k of ['--ui','--title','--note','--radius','--buttonRadius','--red'])if(!s.getPropertyValue(k))set(k,getComputedStyle(b).getPropertyValue(k))
b.dataset.look='custom';b.dataset.tint=lum(surface)<.03?'dark':'plain';s.colorScheme=isDark?'dark':'light'
for(let [k,v] of Object.entries({canvas:bg,panel:surface,ink,control,hover,field,line:mix(surface,ink,.2),mut:reach(mix(ink,surface,.3),[bg,surface,control,field])||ink,bubble:field,bubbleInk:ink,graphBg:mix(surface,ink,.18),graphFill:isDark?'#dde5ef':'#ffffff',graphLine:mix(surface,ink,.5)}))set('--'+k,v)}}
for(let [k,[,v]] of Object.entries(GRAPH_FIELDS))if(custom[k])set(v,custom[k])
let [light,dark]=boardChoice==='custom'?[custom.light||'#e6ddcb',custom.dark||'#41707c']:BOARDS[boardChoice==='auto'?LOOK_BOARD[appearance]:boardChoice].slice(1)
if(contrast(light,dark)<1.35){let d=dark,end=lum(light)>.2?'#000000':'#ffffff';for(let p=.05;contrast(light,d)<1.35&&p<=1;p+=.05)d=mix(dark,end,p);fixes.push(['dark',dark,d]);dark=d}
set('--light',light);set('--dark',dark);applyMarks(set);let photoSquares=[light,dark]
for(let k of ['font','title','note'])if(custom[k])set({font:'--ui',title:'--title',note:'--note'}[k],FONTS[custom[k]][1])
if(custom.radius!=null){set('--radius',custom.radius+'px');set('--buttonRadius',Math.round(custom.radius*.7)+'px')}
set('--zoom',(custom.size||100)/100);b.dataset.density=custom.density||'comfortable';b.classList.toggle('noPup',custom.pibble===false)
b.dataset.pieces=custom.pieces&&custom.pieces!=='auto'?custom.pieces:boardChoice==='green'||boardChoice==='auto'&&appearance==='chess'?'chessnut':'cburnett'
for(let k in SUIT)if(custom[k])set('--f-'+k,custom[k])
b.dataset.fischer=custom.figure==='color'?'cor':'pb'
b.dataset.weight=custom.weight||'normal'
applyImages(set,...photoSquares)
paintPawn()
let bar=$('meta[name=theme-color]');if(bar)bar.content=cssColor('--canvas')
let note=$('#contrast');if(!note)return
note.hidden=!fixes.length
html('#contrast',fixes.length?'<b>'+t('Contraste baixo: ajustado para continuar legível|Contraste bajo: ajustado para seguir legible|Low contrast: adjusted to stay readable')+'</b>'+fixes.map(([k,from,to])=>'<div class="row"><i class="sw" style="background:'+from+'"></i>→<i class="sw" style="background:'+to+'"></i><span class="sp">'+t((COLOR_FIELDS[k]||SQUARES[k])[0])+' '+to+'</span><button data-fix="'+k+'" data-to="'+to+'">'+t('Usar sugestão|Usar sugerencia|Use suggestion')+'</button></div>').join(''):'')}
function saveTheme(){try{localStorage.setItem('paw.custom',JSON.stringify(custom));localStorage.setItem('paw.board',boardChoice);localStorage.setItem('paw.profiles',JSON.stringify([...profiles]))}catch{}}
function currentTheme(){return {...custom,base:appearance,scheme,board:boardChoice}}
function useTheme(x){x=cleanFull(x);appearance=x.base;scheme=x.scheme;boardChoice=x.board;custom=cleanTheme(x);chooseLook();saveTheme();drawCustomize();if(!home)paint()}
function customizeLabels(){applyTheme();if($('#customizeBody'))drawCustomize()}
// Galerias: o automático segue o tema escolhido.
const squaresOf=k=>k==='custom'?[custom.light||cssColor('--light'),custom.dark||cssColor('--dark')]:BOARDS[k==='auto'?LOOK_BOARD[appearance]:k].slice(1)
function boardGallery(){
let names=[['auto','Automático|Automático|Automatic'],...Object.entries(BOARDS).map(([k,b])=>[k,b[0]]),['custom','Cores livres|Colores libres|Custom colors']]
return '<div class="gallery">'+names.map(([k,n])=>{let [a,b]=squaresOf(k);return '<button data-board="'+k+'" aria-pressed="'+(boardChoice===k)+'"><i style="background:conic-gradient('+b+' 25%,'+a+' 0 50%,'+b+' 0 75%,'+a+' 0) 0 0/50% 50%"></i><span>'+t(n)+'</span></button>'}).join('')+'</div>'}
function pieceGallery(){
let [a,b]=squaresOf(boardChoice),auto=boardChoice==='green'||boardChoice==='auto'&&appearance==='chess'?'chessnut':'cburnett'
return '<div class="gallery">'+Object.entries(PIECES).map(([k,n])=>'<button data-piece="'+k+'" aria-pressed="'+((custom.pieces||'auto')===k)+'"><i class="duo" style="background:linear-gradient(90deg,'+b+' 50%,'+a+' 0)">'+pieceArt(k==='auto'?auto:k,'white king')+pieceArt(k==='auto'?auto:k,'black queen')+'</i><span>'+t(n)+'</span></button>').join('')+'</div>'}
// O desenho da peça vem da folha de estilo do conjunto, sem trocar o tabuleiro da página.
function pieceArt(set,kind){
if(!artCache){artCache=new Map()
for(let r of [...document.styleSheets].flatMap(s=>[...s.cssRules]))if(r.style?.backgroundImage&&r.selectorText?.includes('piece.')){let [,pack='cburnett']=r.selectorText.match(/data-pieces="?(\w+)/)||[];artCache.set(pack+r.selectorText.match(/piece\.([\w.]+)/)[1].split('.').sort().join(' '),r.style.backgroundImage)}}
return '<b style="background-image:'+esc(artCache.get(set+kind.split(' ').sort().join(' '))||'none')+'"></b>'}
let artCache
function drawCustomize(){
let pick=(k,title,entries,value)=>'<label>'+t(title)+'<select data-set="'+k+'">'+entries.map(([v,n])=>'<option value="'+v+'" '+(String(v)===String(value)?'selected':'')+'>'+t(n)+'</option>').join('')+'</select></label>'
let colors=set=>'<div class="swatches">'+Object.entries(set).map(([k,[title,v]])=>'<label class="swatch"><input type="color" data-color="'+k+'" value="'+(custom[k]||cssColor(v))+'"><span>'+t(title)+'</span></label>').join('')+'</div>'
let lookNames={original:'Chesstelier',current:t('Clássico escuro|Clásico oscuro|Classic dark|Классический тёмный'),apple:'Apple',chess:'Chess.com',mare:t('Maré|Marea|Tide'),brasa:t('Brasa|Brasa|Ember')},nameHint=t('Nome do perfil|Nombre del perfil|Profile name')
let orig=isOriginal(),fontList=[['auto','Do tema|Del tema|From theme|Из темы'],...Object.entries(FONTS).map(([k,f])=>[k,f[0]])]
html('#customizeBody','<div id="contrast" role="status" hidden></div><h4>'+t('Estilo|Estilo|Style|Стиль')+'</h4><div class="modes" role="group"><button data-mode="original" aria-pressed="'+orig+'" class="'+(orig?'on':'')+'">'+(orig?t('Original|Original|Original|Оригинал'):t('Voltar ao original|Volver al original|Back to original|Вернуть оригинал'))+'</button><button data-mode="meu" aria-pressed="'+!orig+'" class="'+(orig?'':'on')+'">'+t('Meu estilo|Mi estilo|My style|Мой стиль')+'</button></div><p class="mut">'+t('Mude qualquer cor ou fonte e o site passa para Meu estilo. Trocar de modo não apaga as suas escolhas.|Cambia cualquier color o fuente y el sitio pasa a Mi estilo. Cambiar de modo no borra tus elecciones.|Change any color or font and the site switches to My style. Switching modes never erases your choices.|Измените любой цвет или шрифт, и сайт перейдёт в «Мой стиль». Смена режима не стирает ваш выбор.')+'</p><h4>'+t('Temas prontos|Temas listos|Ready themes')+'</h4><div class="themes">'+LOOKS.map(l=>'<button data-look="'+l+'" aria-pressed="'+(l===appearance)+'" class="'+(l===appearance?'on':'')+'"><i class="sample s-'+l+'"></i>'+lookNames[l]+'</button>').join('')+'</div>'+(['apple','original'].includes(appearance)?pick('scheme','Claro ou escuro|Claro u oscuro|Light or dark|Светлая или тёмная',[['auto','Sistema|Sistema|System'],['light','Claro|Claro|Light'],['dark','Escuro|Oscuro|Dark']],scheme):'')+
'<h4>'+t('Cores|Colores|Colors')+'</h4>'+colors(COLOR_FIELDS)+'<div id="imagesPanel"></div>'+
'<h4>'+t('Texto e espaço|Texto y espacio|Text and spacing')+'</h4>'+pick('font','Fonte da interface|Fuente de la interfaz|Interface font|Шрифт интерфейса',fontList,custom.font||'auto')+pick('title','Fonte dos títulos|Fuente de los títulos|Title font|Шрифт заголовков',fontList,custom.title||'auto')+pick('note','Fonte dos comentários|Fuente de los comentarios|Comment font|Шрифт комментариев',fontList,custom.note||'auto')+pick('weight','Peso do texto|Grosor del texto|Text weight|Толщина текста',[['normal','Normal|Normal|Normal|Обычный'],['bold','Negrito|Negrita|Bold|Полужирный']],custom.weight||'normal')+pick('size','Tamanho do texto|Tamaño del texto|Text size',[[90,'Pequeno|Pequeño|Small'],[100,'Normal|Normal|Normal|Обычный'],[115,'Grande|Grande|Large'],[130,'Muito grande|Muy grande|Extra large']],custom.size||100)+pick('density','Densidade|Densidad|Density',[['comfortable','Confortável|Cómoda|Comfortable'],['compact','Compacta|Compacta|Compact']],custom.density||'comfortable')+
'<label>'+t('Arredondamento|Redondeo|Rounding')+'<input type="range" min="0" max="28" data-set="radius" value="'+(custom.radius??(parseInt(getComputedStyle(document.body).getPropertyValue('--radius'))||14))+'"></label>'+
'<h4>'+t('Tabuleiro|Tablero|Board')+'</h4>'+boardGallery()+colors(SQUARES)+'<h4>'+t('Peças|Piezas|Pieces')+'</h4>'+pieceGallery()+
markPanel()+'<h4>'+t('Gráfico de avaliação|Gráfico de evaluación|Evaluation graph')+'</h4>'+colors(GRAPH_FIELDS)+
'<h4>'+t('Treinador|Entrenador|Coach')+'</h4><p class="mut">'+t('Muda o desenho, a voz e o jeito de falar. A análise é a mesma.|Cambia el dibujo, la voz y la forma de hablar. El análisis es el mismo.|Changes the drawing, the voice and the way of speaking. The analysis is the same.')+'</p><div class="cast">'+Object.entries(CAST).filter(([k])=>k!=='fischer'||fischerOn()).map(([k,x])=>'<div class="castOne"><button data-coach="'+k+'" aria-pressed="'+(coachId()===k)+'">'+dog(13,true,k)+'<b>'+x.name+'</b><small>'+t(x.about)+'</small></button><button class="link seePoses" data-poses="'+k+'">'+t('Ver reações|Ver reacciones|See reactions|Все реакции')+' · '+x.name+'</button></div>').join('')+'</div><label>'+t('Mostrar o treinador|Mostrar al entrenador|Show the coach')+'<input type="checkbox" role="switch" data-set="pibble" '+(custom.pibble===false?'':'checked')+'></label><label>'+t('Fischer: treinador, treino e bot|Fischer: entrenador, práctica y bot|Fischer: coach, practice and bot|Фишер: тренер, тренировка и бот')+'<input type="checkbox" role="switch" data-set="fischer" '+(fischerOn()?'checked':'')+'></label>'+(fischerOn()?fiNotice():'')+
(fischerCoach()?'<h4>'+t('Desenho do Fischer|Dibujo de Fischer|Fischer drawing|Рисунок Фишера')+'</h4><div class="suitUp">'+dog(4,true)+'<div class="row wrap">'+[['plain',t('Preto e branco|Blanco y negro|Black and white|Чёрно-белый')],['color',t('Colorido|A color|In color|Цветной')]].map(([k,n])=>'<button data-figure="'+k+'" aria-pressed="'+((custom.figure==='color')===(k==='color'))+'">'+n+'</button>').join('')+'</div>'+(custom.figure!=='color'?'':'<div class="swatches">'+Object.entries(SUIT).map(([k,[n,v]])=>'<label class="swatch"><input type="color" data-suit data-set="'+k+'" value="'+(custom[k]||v)+'"><span>'+t(n)+'</span></label>').join('')+'</div><button id="suitReset">'+t('Cores originais|Colores originales|Original colors|Исходные цвета')+'</button>')+'</div>':'')+
'<h4>'+t('Perfis|Perfiles|Profiles')+'</h4><div class="row"><input type="text" id="profileName" class="sp" maxlength="40" placeholder="'+nameHint+'" aria-label="'+nameHint+'"><button id="saveProfile">'+t('Salvar|Guardar|Save')+'</button></div>'+
[...profiles.keys()].map((n,i)=>'<div class="row profile"><b class="sp cut">'+esc(n)+'</b><button data-profile="'+i+'">'+t('Usar|Usar|Use')+'</button><button data-unprofile="'+i+'" aria-label="'+t('Excluir|Eliminar|Delete')+' '+esc(n)+'">×</button></div>').join('')+
'<div class="row wrap"><button id="exportTheme">'+t('Exportar tema|Exportar tema|Export theme')+'</button><button id="importTheme">'+t('Importar tema|Importar tema|Import theme')+'</button><button id="resetTheme">'+t('Restaurar tudo, com tabuleiro e peças|Restaurar todo, con tablero y piezas|Reset everything, board and pieces too|Сбросить всё, включая доску и фигуры')+'</button></div>')
markPreview();drawImages();applyTheme()}
$('#settings').addEventListener('input',e=>{
let el=e.target,{color,set}=el.dataset;if(!el.closest('#customizeBody'))return
if(color){
if(SQUARES[color]&&boardChoice!=='custom'){for(let k in SQUARES)custom[k]=cssColor(SQUARES[k][1]);boardChoice='custom';for(let x of document.querySelectorAll('[data-board]'))x.setAttribute('aria-pressed',x.dataset.board==='custom')}
custom[color]=el.value}
else if(set==='radius')custom.radius=+el.value
else if(set==='size')custom.size=+el.value
else if(set==='pibble')custom.pibble=el.checked
else if(set==='highMark')custom.highMark=el.checked
else if(set==='fischer'){if(el.checked)delete custom.fischer;else custom.fischer=false}
else if(set==='scheme'){scheme=el.value;chooseLook()}
else if(set)custom[set]=el.value
else return
custom=cleanTheme(custom);applyTheme();saveTheme();{let o=isOriginal(),[a,b]=document.querySelectorAll('[data-mode]');a.className=o?'on':'';b.className=o?'':'on';a.setAttribute('aria-pressed',o);b.setAttribute('aria-pressed',!o);a.textContent=o?t('Original|Original|Original|Оригинал'):t('Voltar ao original|Volver al original|Back to original|Вернуть оригинал')}
for(let x of document.querySelectorAll('#customizeBody [data-color]'))if(!custom[x.dataset.color]||SQUARES[x.dataset.color]&&boardChoice!=='custom')x.value=cssColor({...COLOR_FIELDS,...SQUARES,...GRAPH_FIELDS}[x.dataset.color][1])
if(['markShape','knightArrow','markColor','arrowColor'].includes(set))restyleMarks(document)
if(set==='pickColor')$('#pickReset').disabled=!custom.pickColor
if(set==='fischer'){drawCustomize();drawSounds();$('[data-set=fischer]')?.focus()}
if(!home){if(set==='pibble'||set==='fischer')paint();cg.redrawAll()}})
$('#settings').addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
let d=b.dataset,names=[...profiles.keys()]
if(d.board){if(d.board==='custom'&&boardChoice!=='custom')for(let k in SQUARES)custom[k]=cssColor(SQUARES[k][1]);boardChoice=d.board}
if(d.piece)custom.pieces=d.piece
if(b.id==='suitReset'){for(let k in SUIT){delete custom[k];$('[data-set='+k+']').value=SUIT[k][1]}applyTheme();saveTheme()}
if(d.figure){custom.figure=d.figure;custom=cleanTheme(custom);applyTheme();saveTheme();drawCustomize();$('[data-figure="'+d.figure+'"]')?.focus()}
if(d.coach){custom.coach=d.coach;hush();saveTheme();drawCustomize();drawSounds();$('[data-coach="'+d.coach+'"]')?.focus();if(!home)paint()}
if(d.board||d.piece){applyTheme();saveTheme();drawCustomize();cg.redrawAll()}
if(d.mode)setMode(d.mode)
if(d.look){if(d.look==='original')keepMine();appearance=d.look;for(let k of (d.look==='original'?STYLE_KEYS:['accent','bg','surface','text','radius',...Object.keys(GRAPH_FIELDS)]))delete custom[k];chooseLook();saveTheme();drawCustomize()}
if(d.fix){if(SQUARES[d.fix]&&boardChoice!=='custom'){for(let k in SQUARES)custom[k]=cssColor(SQUARES[k][1]);boardChoice='custom'}custom[d.fix]=d.to;applyTheme();saveTheme();drawCustomize()}
if(b.id==='saveProfile'){let n=$('#profileName').value.trim();if(!n)return $('#profileName').focus()
if(!profiles.has(n)&&profiles.size>=40)return toast(t('Limite de 40 perfis.|Límite de 40 perfiles.|Limit of 40 profiles.'))
profiles.set(n,currentTheme());saveTheme();drawCustomize();toast(t('Perfil salvo|Perfil guardado|Profile saved'))}
if(d.profile)useTheme(profiles.get(names[+d.profile]))
if(d.unprofile){profiles.delete(names[+d.unprofile]);saveTheme();drawCustomize()}
if(b.id==='exportTheme')download(JSON.stringify({type:'chess-review-theme',version:1,...currentTheme()},null,2),APP_NAME+'-'+t('tema|tema|theme')+'.json')
if(b.id==='importTheme')pressIt($('#themeFile'))
if(b.id==='resetTheme'){keepMine();useTheme({})}})
$('#themeFile').onchange=async e=>{
let f=e.target.files[0];if(!f)return
try{if(f.size>20000)throw Error();let x=JSON.parse(await f.text());if(x?.type!=='chess-review-theme')throw Error();useTheme(x);toast(t('Tema importado|Tema importado|Theme imported'))}
catch{toast(t('Este arquivo não é um tema válido.|Este archivo no es un tema válido.|This file is not a valid theme.'))}
e.target.value=''}
matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>applyTheme())
