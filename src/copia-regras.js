// Mesclagem de dois conjuntos de dados. Sem página: testável sozinha. Juntar duas vezes o mesmo arquivo não muda nada.
const isMap=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Qual registro é o mais avançado: a data mais nova; sem data, o que tem mais tentativas. null = não dá para saber.
function newer(a,b){
for(let k of ['at','last','time','day'])if(a[k]!=null&&b[k]!=null&&typeof a[k]===typeof b[k]&&a[k]!==b[k])return a[k]>b[k]?a:b
for(let k of ['seen','n','box','ply','ok'])if(Number.isFinite(a[k])&&Number.isFinite(b[k])&&a[k]!==b[k])return a[k]>b[k]?a:b
return null}
// Objetos com data ou contagem são registros: vale um inteiro, nunca metade de cada. Os outros são pastas: junta chave por chave.
const isRecord=x=>['box','due','last','at','time'].some(k=>x[k]!==undefined&&!isMap(x[k])&&!Array.isArray(x[k]))
export function mergeAny(mine,file,wins='meu'){
if(mine===undefined||mine===null)return file
if(file===undefined||file===null||same(mine,file))return mine
if(Array.isArray(mine)&&Array.isArray(file)){
// Pares [chave, valor] com a mesma chave são o mesmo item.
let pairs=[...mine,...file].every(x=>Array.isArray(x)&&typeof x[0]==='string'&&x.length===2)
if(pairs){let m=new Map(mine);for(let [k,v] of file)if(!m.has(k)||wins==='arquivo')m.set(k,v);return [...m].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
let have=new Set(mine.map(x=>JSON.stringify(x)));return [...mine,...file.filter(x=>!have.has(JSON.stringify(x)))]}
if(isMap(mine)&&isMap(file)){
if(isRecord(mine)&&isRecord(file))return newer(mine,file)||(wins==='arquivo'?file:mine)
let out={...mine};for(let k of Object.keys(file))out[k]=mergeAny(mine[k],file[k],wins);return out}
return wins==='arquivo'?file:mine}
// Partida igual: junta as análises de cada profundidade e fica com a data mais nova.
export function mergeGame(a,b){return {...a,...(b.time>a.time?b:{}),analyses:{...b.analyses,...a.analyses}}}
// Estes itens são um estado só (nota dos Problemas, diagnóstico em andamento): escolhe um lado inteiro nos campos soltos.
export function mergeStore(name,mine,file,wins){
let out=new Map(mine),add=0,changed=0
for(let [k,v] of file){
if(!out.has(k)){out.set(k,v);add++;continue}
if(name==='games'||name==='positions'||name==='attempts')continue
let old=out.get(k),x=name==='history'?mergeGame(old,v):k==='retrato'||k.startsWith('sound:')?(wins==='arquivo'?v:old):mergeAny(old,v,wins)
if(!same(old,x)){out.set(k,x);changed++}}
return {rows:[...out],add,changed}}
