// Gera ../banco: todos os problemas do Lichess (CC0) que não estão em src/problemas, em pacotes de cerca de mil.
// A pasta tem uns 470 MB, fica fora do git e só entra na publicação. Uso, dentro de src:
//   node --max-old-space-size=12000 banco.cjs caminho/lichess_db_puzzle.csv.zst   (https://database.lichess.org/#puzzles)
const fs=require('fs'),zlib=require('zlib'),rl=require('readline'),IN='problemas/',OUT='../banco/',PER=1000
const T=[['mate1','mateIn1'],['mate2','mateIn2'],['mate3','mateIn3'],['pendurada','hangingPiece'],['garfo','fork'],['cravada','pin'],['espeto','skewer'],['descoberto','discoveredAttack'],['desvio','deflection'],['sacrificio','sacrifice'],['defesa','defensiveMove'],['promocao','promotion'],['torres','rookEndgame'],['peoes','pawnEndgame'],['final','endgame']],B=[1000,1300,1600,2000,9999]
const old={misto:[0,0,0,0,0]};for(let [k] of T)old[k]=B.map((_,b)=>fs.readdirSync(IN).filter(f=>f===k+'-'+b+'.txt'||f.startsWith(k+'-'+b+'-')).length)
const have=new Set(fs.readdirSync(IN).flatMap(f=>fs.readFileSync(IN+f,'utf8').split('\n').filter(Boolean).map(l=>l.slice(0,5)))),inside=have.size
let packs={},n=0,left=new Set(have),seed=2412,rnd=()=>(seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff)/0x7fffffff
const input=rl.createInterface({input:fs.createReadStream(process.argv[2]).pipe(zlib.createZstdDecompress())})
input.on('line',l=>{let a=l.split(',');if(a.length<8||a[0]==='PuzzleId')return;n++;left.delete(a[0]);if(have.has(a[0]))return
let th=a[7].split(' '),rt=+a[3],b=B.findIndex(y=>rt<y),mate=T.slice(0,3).find(t=>th.includes(t[1]))
let ok=mate?[mate[0]]:T.filter(t=>th.includes(t[1])&&!(t[0]==='final'&&T.slice(0,14).some(y=>th.includes(y[1])))).map(t=>t[0]);if(!ok.length)ok=['misto']
// Com vários temas, vai para o que tem menos; cada problema aparece num pacote só.
let k=ok.map(t=>t+'-'+b).sort((x,y)=>(packs[x]?.length||0)-(packs[y]?.length||0))[0]
let row=Buffer.from([a[0],a[1].replace(/ \d+ \d+$/,''),a[2].replace(/([qrbn])( |$)/g,(x,p,e)=>p.toUpperCase()+e).replace(/ /g,''),rt].join(','))
;(packs[k]??=[]).push([+a[5]+Math.min(1,+a[6]/1e5),row])})
input.on('close',()=>{fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT);let total=0,files=0,bytes=0,big=0,now={}
for(let k in old){now[k]=[...old[k]];for(let b=0;b<5;b++){let p=(packs[k+'-'+b]||[]).sort((x,y)=>y[0]-x[0]),m=Math.max(1,Math.round(p.length/PER)),per=Math.ceil(p.length/m)
// Os mais populares primeiro; dentro de cada pacote, em ordem sorteada.
for(let i=0;i*per<p.length;i++){let s=p.slice(i*per,(i+1)*per).map(x=>x[1]);for(let j=s.length-1;j>0;j--){let r=Math.floor(rnd()*(j+1));[s[j],s[r]]=[s[r],s[j]]}
let at=now[k][b]++,txt=s.join('\n');fs.writeFileSync(OUT+k+'-'+b+(at?'-'+at:'')+'.txt',txt);total+=s.length;files++;bytes+=txt.length;big=Math.max(big,txt.length)}}}
let line=(name,o)=>'const '+name+'='+JSON.stringify(o).replace(/"/g,'')+'\n',f='problemas.js',s=fs.readFileSync(f,'utf8')
s=s.replace(/^const PZ_BLOCKS=.*\n(const PZ_OLD=.*\n)?/m,()=>line('PZ_BLOCKS',now)+line('PZ_OLD',old));fs.writeFileSync(f,s)
console.log({base:n,emSrc:inside,foraDaBase:left.size,novos:total,soma:total+inside,files,bytes,big})})
