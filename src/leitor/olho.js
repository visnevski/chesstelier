// ---------- Diagramas, fora da tela. Recebe a página desenhada, acha os tabuleiros e devolve a posição de cada um.
// Reconhecimento: chess-diagram-net (AGPL-3.0-or-later), em ./diagrama. O código deste site é público.
import {fromRGBA} from './diagrama/image.js'
import {findBoard} from './diagrama/locate.js'
import {recognize} from './diagrama/recognize.js'
const casa=(i,or)=>{let r=i>>3,c=i&7;return or==='black'?'abcdefgh'[7-c]+(r+1):'abcdefgh'[c]+(8-r)}
// Procura até 8 tabuleiros na página reduzida; cada um achado é apagado antes da busca seguinte.
function procura(cv){
let k=600/cv.width,s=new OffscreenCanvas(600,Math.round(cv.height*k)),x=s.getContext('2d',{willReadFrequently:true}),out=[];x.drawImage(cv,0,0,s.width,s.height)
let im=fromRGBA(x.getImageData(0,0,s.width,s.height).data,s.width,s.height)
for(let q=0;q<8;q++){
let r=findBoard(im,{skew:0});if(!r?.ok||!(r.score>9||r.checker.z>2.5||r.frame>.8&&r.cov>.5))break
let w=r.xs[8]-r.xs[0],h=r.ys[8]-r.ys[0],p=(w+h)*.025,b={x:r.xs[0]-p,y:r.ys[0]-p,w:w+2*p,h:h+2*p};out.push({x:b.x/k,y:b.y/k,w:b.w/k,h:b.h/k})
for(let y=Math.max(0,Math.floor(b.y));y<Math.min(s.height,Math.ceil(b.y+b.h));y++)im.d.fill(1,y*s.width+Math.max(0,Math.floor(b.x)),y*s.width+Math.min(s.width,Math.ceil(b.x+b.w)))}
return out}
// Escaneado comprimido: casa escura com peça preta pode virar um borrão todo preto. Ali a peça não existe mais na imagem.
function cegas(im,or){
let out=[],{data:p,width:w,height:h}=im,m=.0227
for(let i=0;i<64;i++){let x0=w*(m+(1-2*m)*((i&7)+.2)/8),x1=w*(m+(1-2*m)*((i&7)+.8)/8),y0=h*(m+(1-2*m)*((i>>3)+.2)/8),y1=h*(m+(1-2*m)*((i>>3)+.8)/8),n=0,k=0
for(let y=y0|0;y<y1;y++)for(let x=x0|0;x<x1;x++){let q=(y*w+x)*4;n++;if(p[q]+p[q+1]+p[q+2]<200)k++}
if(k>n*.95)out.push(casa(i,or))}
return out.length<17?out:[]}
async function recorte(cv,x,y,w,h){
let l=Math.min(260,w),c=new OffscreenCanvas(l,Math.round(h*l/w)),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(cv,x,y,w,h,0,0,c.width,c.height)
let b=await c.convertToBlob({type:'image/webp',quality:.6}),u=new Uint8Array(await b.arrayBuffer()),s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192))
return 'data:'+b.type+';base64,'+btoa(s)}
async function pagina({bmp,caixas,escala}){
let cv=new OffscreenCanvas(bmp.width,bmp.height),cx=cv.getContext('2d',{willReadFrequently:true}),out=[];cx.drawImage(bmp,0,0);bmp.close()
let le=async l=>{for(let b of l){
let x=Math.max(0,Math.round(b.x)),y=Math.max(0,Math.round(b.y)),w=Math.min(cv.width-x,Math.round(b.w)),h=Math.min(cv.height-y,Math.round(b.h));if(w<60||h<60)continue
let so=async()=>{if(b.certa)out.push({x:Math.round(x/escala),y:Math.round(y/escala),w:Math.round(w/escala),h:Math.round(h/escala),placement:null,img:await recorte(cv,x,y,w,h)})},im=cx.getImageData(x,y,w,h),r=recognize(fromRGBA(im.data,w,h));if(!r.ok||!/[kK]/.test(r.placement)){await so();continue}
// Retrato ou desenho: metade das “peças” ou mais fica em dúvida.
if(r.uncertain.length>2&&r.uncertain.length>=(r.placement.match(/[a-z]/gi)||[]).length/2){await so();continue}
out.push({x:Math.round(x/escala),y:Math.round(y/escala),w:Math.round(w/escala),h:Math.round(h/escala),placement:r.placement,or:r.orientation,conf:+(r.confidence||0).toFixed(3),...(c=>({duvidosas:[...new Set([...r.uncertain.map(i=>casa(i,r.orientation)),...c])],...(c.length?{cegas:c}:{})}))(cegas(im,r.orientation)),img:await recorte(cv,x,y,w,h)})}}
// Escaneado em ladrilhos: a imagem do PDF pode ser só um pedaço do diagrama (uma fileira a menos, por exemplo). Vale o tabuleiro inteiro achado na página.
if(caixas.length&&!caixas.some(b=>b.certa)){let P=procura(cv).filter(p=>caixas.filter(b=>b.w<p.w*.55&&b.x+b.w/2>p.x&&b.x+b.w/2<p.x+p.w&&b.y+b.h/2>p.y&&b.y+b.h/2<p.y+p.h).length<2),parte=(b,p)=>(p.w*p.h>b.w*b.h*1.5||Math.abs(b.w/b.h-1)>.05)&&Math.max(0,Math.min(b.x+b.w,p.x+p.w)-Math.max(b.x,p.x))*Math.max(0,Math.min(b.y+b.h,p.y+p.h)-Math.max(b.y,p.y))>b.w*b.h*.6
caixas=[...P.filter(p=>caixas.some(b=>parte(b,p))),...caixas.filter(b=>!P.some(p=>parte(b,p)))]}
await le(caixas);if(!out.length)await le(procura(cv))
return out.sort((a,b)=>a.y-b.y||a.x-b.x)}
self.onmessage=async({data})=>{try{self.postMessage({id:data.id,ok:true,v:await pagina(data)})}catch(e){self.postMessage({id:data.id,ok:false,v:String(e?.message||e)})}}
