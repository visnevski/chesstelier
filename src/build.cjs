const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),b64=f=>fs.readFileSync(f).toString('base64')
let css=['base','brown','cburnett'].map(n=>read('node_modules/chessground/assets/chessground.'+n+'.css')).join('\n')
for(let c of ['w','b'])'KQRBNP'.split('').forEach((p,i)=>css+='body[data-pieces=chessnut] .cg-wrap piece.'+(c=='w'?'white':'black')+'.'+['king','queen','rook','bishop','knight','pawn'][i]+'{background-image:url(data:image/svg+xml;base64,'+b64(c+p+'.svg')+')}')
// peças geométricas próprias (GPL-3.0)
const shapes={king:'M22.5 5v9M18 9.500h9M13 34l-3-15 8 4 4.500-9 4.500 9 8-4-3 15z',queen:'M12 34L8 14l8 8 6.500-13 6.500 13 8-8-4 20z',rook:'M13 34V21l-2-3V10h5v4h4v-4h5v4h4v-4h5v8l-2 3v13z',bishop:'M15 34q-1-4 3-7-5-9 4.500-18 9.500 9 4.500 18 4 3 3 7zM22.500 15v8M19 19h7',knight:'M14 34q0-8 7-13l-7 3-4-4 8-11 2-4 4 4q10 4 10 25z',pawn:'M15 34q0-7 4.500-10a6 6 0 1 1 6 0q4.500 3 4.500 10z'}
for(let c of ['white','black'])for(let [p,d] of Object.entries(shapes)){let [fill,line]=c==='white'?['#fffdf6','#26323a']:['#26323a','#f4efe2'];css+='body[data-pieces=geo] .cg-wrap piece.'+c+'.'+p+'{background-image:url(data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="'+fill+'" stroke="'+(c==='white'?line:'#0f161b')+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/><path d="M10 34h25v5H10z"/></g>'+(c==='black'?'<path d="M13 36.500h19" stroke="'+line+'" stroke-width="1.300"/>':'')+'</svg>').toString('base64')+')}'}
// fontes livres empacotadas (SIL OFL 1.1)
const fv='node_modules/@fontsource-variable/',fa='node_modules/@fontsource/atkinson-hyperlegible/'
for(let [family,weight,file] of [['Paw Nunito','200 1000',fv+'nunito/files/nunito-latin-wght-normal.woff2'],['Paw Lora','400 700',fv+'lora/files/lora-latin-wght-normal.woff2'],['Paw Atkinson','400',fa+'files/atkinson-hyperlegible-latin-400-normal.woff2'],['Paw Atkinson','700',fa+'files/atkinson-hyperlegible-latin-700-normal.woff2']])css+='@font-face{font-family:"'+family+'";font-weight:'+weight+';font-display:swap;src:url(data:font/woff2;base64,'+b64(file)+') format("woff2")}'
const licenses=read('node_modules/chess.js/LICENSE')+'\n'+read('node_modules/stockfish/Copying.txt')+['Nunito|'+fv+'nunito/LICENSE','Lora|'+fv+'lora/LICENSE','Atkinson Hyperlegible|'+fa+'LICENSE','Chessnut (Alexis Luengas)|apache-2.0.txt'].map(x=>{let [n,f]=x.split('|');return '\n\n==== '+n+' ====\n'+read(f)}).join('')
let eco={}
for(let n of 'abcde')for(let l of read(n+'.tsv').trim().split('\n').slice(1)){let [code,name,m]=l.split('\t');eco[m.replace(/\d+\. /g,'').trim()]=code+' · '+name}
const out=process.env.OUT||'../outputs'
if(read('novidades.js').match(/\['([^']+)'/)[1]!==JSON.parse(read('package.json')).version)throw Error('novidades.js sem a versão atual')
fs.writeFileSync(out+'/openings.json',JSON.stringify(eco))
let sf='node_modules/stockfish/bin/stockfish-19-lite-single'
let app=require('esbuild').buildSync({stdin:{contents:read('app.js').replace('/*NOVO*/',()=>read('elenco.js')+'\n'+read('novidades.js')+'\n'+read('novo.js')+'\n'+read('resumo.js')+'\n'+read('treinador.js')+'\n'+read('material.js')+'\n'+read('som.js')+'\n'+read('contas.js')+'\n'+read('dados.js')+'\n'+read('caderno.js')+'\n'+read('quintal.js')+'\n'+read('tema.js')+'\n'+read('guia.js')+'\n'+read('navega.js')+'\n'+read('livre.js')+'\n'+read('linhas.js')+'\n'+read('aberturas.js')+'\n'+read('livros.js')+'\n'+read('livros-pdf.js')+'\n'+read('livros-diagramas.js')+'\n'+read('livros-ex.js')+'\n'+read('ia.js')+'\n'+read('conversa.js')+'\n'+read('casa.js')+'\n'+read('inicio.js')+'\n'+read('vida.js')),resolveDir:process.cwd()},bundle:true,write:false,define:Object.fromEntries(Object.entries({ECO:eco,SF:read(sf+'.js'),WASM:b64(sf+'.wasm'),LICENSE:licenses}).map(([k,v])=>[k,JSON.stringify(v)]))}).outputFiles[0].text
// Leitor de PDF: só é baixado por quem abre um livro em PDF.
const pdf='node_modules/pdfjs-dist/',put=(to,from)=>{fs.mkdirSync(require('path').dirname(out+'/leitor/'+to),{recursive:true});fs.copyFileSync(pdf+from,out+'/leitor/'+to)}
fs.rmSync(out+'/leitor',{recursive:true,force:true})
for(let f of ['pdf.min.mjs','pdf.worker.min.mjs'])put(f,'legacy/build/'+f)
for(let f of fs.readdirSync(pdf+'wasm'))if(!/quickjs/i.test(f))put('wasm/'+f,'wasm/'+f)
for(let f of fs.readdirSync(pdf+'standard_fonts'))put('fontes/'+f,'standard_fonts/'+f)
put('LICENSE-pdfjs','LICENSE')
for(let [a,b] of [['trabalho','leitor'],['olho','diagramas']])require('esbuild').buildSync({entryPoints:['leitor/'+a+'.js'],bundle:true,minify:true,charset:'utf8',legalComments:'none',banner:b==='diagramas'?{js:'/* PawChess, GPL-3.0. Includes chess-diagram-net, AGPL-3.0-or-later. Source: /leitor/codigo-fonte.zip */'}:{},outfile:out+'/leitor/'+b+'.js'})
fs.copyFileSync('leitor/diagrama/LICENSE',out+'/leitor/LICENSE-chess-diagram-net')
// Código-fonte completo, oferecido no próprio site (AGPL-3.0, seção 13).
{let {execFileSync}=require('child_process'),path=require('path'),root=path.resolve('..'),files=execFileSync('git',['-c','core.quotepath=off','ls-files','-co','--exclude-standard'],{cwd:root,encoding:'utf8'}).split('\n').filter(f=>f&&!/\.(apk|exe|zip)$/.test(f)&&fs.existsSync(root+'/'+f))
fs.writeFileSync(out+'/leitor/.lista',files.join('\n'));execFileSync(process.platform==='win32'?process.env.SystemRoot+'\\System32\\tar.exe':'zip',process.platform==='win32'?['-a','-cf',path.resolve(out)+'\\leitor\\codigo-fonte.zip','-C',root,'-T',path.resolve(out)+'\\leitor\\.lista']:['-q',path.resolve(out)+'/leitor/codigo-fonte.zip','-@'],process.platform==='win32'?{}:{cwd:root,input:files.join('\n')});fs.rmSync(out+'/leitor/.lista')}
fs.writeFileSync(out+'/index.html',read('page').replace('NOVOCSS',()=>read('novo.css')).replace('LIBCSS',()=>css).replace('APPJS',()=>read('config')+'\n'+app.replace(/<\/script/gi,'<\\/script')))
