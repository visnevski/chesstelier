// Executor próprio das redes do projeto Maia (GPL-3, CSSLab): lê o arquivo original e devolve a chance de cada lance legal. Sem biblioteca, sem busca.
// Rede: entrada 112 planos, convolução 3x3, blocos residuais com squeeze-excite e política convolucional de 80 planos.
function clbParse(buf){
const view=new DataView(buf.buffer,buf.byteOffset,buf.byteLength)
function fields(p,end){let out={};while(p<end){let int=()=>{let r=0,s=1,x;do{x=buf[p++];r+=(x&127)*s;s*=128}while(x>127);return r},key=int(),f=Math.floor(key/8),w=key&7,v
if(w===0)v=int();else if(w===5){v=view.getFloat32(p,true);p+=4}else if(w===1)p+=8;else if(w===2){let n=int();v=[p,p+n];p+=n}else throw Error('rede inválida')
;(out[f]??=[]).push(v)}return out}
const sub=(m,f)=>m[f]?fields(...m[f][0]):null
const layer=m=>{if(!m||!m[3])return null;let lo=m[1]?.[0]??0,hi=m[2]?.[0]??0,[a,b]=m[3][0],n=(b-a)/2,out=new Float32Array(n),k=(hi-lo)/65535;for(let i=0;i<n;i++)out[i]=lo+k*view.getUint16(a+2*i,true);return out}
const conv=m=>{let w=layer(sub(m,1)),b=layer(sub(m,2)),mean=layer(sub(m,3)),va=layer(sub(m,4)),ga=layer(sub(m,5)),be=layer(sub(m,6)),n=(mean||b).length,size=w.length/n,bias=new Float32Array(n)
for(let o=0;o<n;o++){let k=1;if(mean){k=(ga?ga[o]:1)/Math.sqrt(va[o]+1e-5);bias[o]=(be?be[o]:0)+((b?b[o]:0)-mean[o])*k}else bias[o]=b[o]
if(k!==1)for(let i=o*size;i<(o+1)*size;i++)w[i]*=k}
return {w,bias,out:n,inp:size/9}}
let top=fields(0,buf.length),net=fields(...top[10][0])
return {input:conv(sub(net,1)),blocks:net[2].map(r=>{let m=fields(...r),s=sub(m,3);return {a:conv(sub(m,1)),b:conv(sub(m,2)),se:[1,2,3,4].map(i=>layer(sub(s,i)))}}),pre:conv(sub(net,11)),policy:conv(sub(net,3))}}
// Convolução 3x3 em 8x8, com borda de zeros (tabuleiro 10x10 por canal).
function clbConv(x,{w,bias,out,inp},relu){
let pad=new Float32Array(inp*100),y=new Float32Array(out*64)
for(let c=0;c<inp;c++)for(let r=0;r<8;r++)for(let f=0;f<8;f++)pad[c*100+(r+1)*10+f+1]=x[c*64+r*8+f]
for(let o=0;o<out;o++){let at=o*64
for(let c=0;c<inp;c++){let k=(o*inp+c)*9,a=w[k],b=w[k+1],d=w[k+2],e=w[k+3],g=w[k+4],h=w[k+5],l=w[k+6],m=w[k+7],n=w[k+8],p=c*100
for(let r=0;r<8;r++){let q=p+r*10,t=at+r*8
for(let f=0;f<8;f++,q++,t++)y[t]+=a*pad[q]+b*pad[q+1]+d*pad[q+2]+e*pad[q+10]+g*pad[q+11]+h*pad[q+12]+l*pad[q+20]+m*pad[q+21]+n*pad[q+22]}}
let z=bias[o];for(let i=at;i<at+64;i++){let v=y[i]+z;y[i]=relu&&v<0?0:v}}
return y}
function clbRun(net,x){
x=clbConv(x,net.input,true)
for(let {a,b,se:[w1,b1,w2,b2]} of net.blocks){
let y=clbConv(clbConv(x,a,true),b,false),n=b.out,h=b1.length,mid=new Float32Array(h),mean=new Float32Array(n)
for(let c=0;c<n;c++){let s=0;for(let i=c*64;i<c*64+64;i++)s+=y[i];mean[c]=s/64}
for(let i=0;i<h;i++){let s=b1[i];for(let c=0;c<n;c++)s+=w1[i*n+c]*mean[c];mid[i]=s>0?s:0}
for(let c=0;c<n;c++){let g=b2[c],s=b2[c+n];for(let i=0;i<h;i++){g+=w2[c*h+i]*mid[i];s+=w2[(c+n)*h+i]*mid[i]}
g=1/(1+Math.exp(-g));for(let i=c*64;i<c*64+64;i++){let v=y[i]*g+s+x[i];y[i]=v>0?v:0}}
x=y}
return clbConv(clbConv(x,net.pre,true),net.policy,false)}
// fens: posições da partida, da mais antiga à atual. Tudo é visto por quem joga (linhas invertidas para as pretas).
function clbPlanes(fens){
let x=new Float32Array(112*64),cur=fens.at(-1).split(' '),black=cur[1]==='b',key=f=>f.split(' ').slice(0,4).join(' ')
for(let h=0;h<8;h++){let i=fens.length-1-h;if(i<0){if(fens[0].startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'))break;i=0}
let r=7,f=0;for(let ch of fens[i].split(' ')[0]){if(ch==='/'){r--;f=0}else if(ch>'0'&&ch<'9')f+=+ch;else{let low=ch.toLowerCase(),mine=(ch===low)===black;x[(h*13+(mine?0:6)+'pnbrqk'.indexOf(low))*64+(black?7-r:r)*8+f]=1;f++}}
if(fens.slice(0,i).some(o=>key(o)===key(fens[i])))x.fill(1,(h*13+12)*64,(h*13+13)*64)}
let fill=(p,v)=>x.fill(v,(104+p)*64,(105+p)*64),[k,q,K,Q]=black?['k','q','K','Q']:['K','Q','k','q']
if(cur[2].includes(q))fill(0,1);if(cur[2].includes(k))fill(1,1);if(cur[2].includes(Q))fill(2,1);if(cur[2].includes(K))fill(3,1)
if(black)fill(4,1);fill(5,+cur[4]);fill(7,1)
return x}
const CLB_DIR=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]],CLB_KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]
function clbIndex(u,black){
let y=c=>black?8-c:c-1,f=u.charCodeAt(0)-97,r=y(+u[1]),dx=u.charCodeAt(2)-97-f,dy=y(+u[3])-r,from=r*8+f,pr=u[4]
if(pr&&pr!=='n')return (64+(dx+1)*3+'rbq'.indexOf(pr))*64+from
let k=CLB_KN.findIndex(d=>d[0]===dx&&d[1]===dy);if(k>=0)return (56+k)*64+from
let n=Math.max(Math.abs(dx),Math.abs(dy));return (CLB_DIR.findIndex(d=>d[0]===Math.sign(dx)&&d[1]===Math.sign(dy))*7+n-1)*64+from}
// Chance de cada lance legal (UCI), do mais provável ao menos.
function clbMoves(net,fens,legal){
let out=clbRun(net,clbPlanes(fens)),black=fens.at(-1).split(' ')[1]==='b',l=legal.map(u=>out[clbIndex(u,black)]),top=Math.max(...l),e=l.map(v=>Math.exp(v-top)),sum=e.reduce((a,b)=>a+b,0)
return legal.map((u,i)=>[u,e[i]/sum]).sort((a,b)=>b[1]-a[1])}
// Sorteio só entre lances com chance real: varia as partidas sem inventar lance raro.
function clbPick(list,rnd=Math.random()){
let ok=list.filter(x=>x[1]>=Math.min(.08,list[0][1])),sum=ok.reduce((a,x)=>a+x[1],0),n=rnd*sum;for(let x of ok)if((n-=x[1])<=0)return x[0];return ok[0][0]}
