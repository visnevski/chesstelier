// ---------- Trabalho pesado do leitor, fora da tela. Recebe páginas já lidas e devolve capítulos e partidas.
import {montaLivro,diagnostico,confere} from './livro.js'
const faz={
confere,
diagnostico:({pgs})=>diagnostico(pgs),
monta:({pgs,opt})=>montaLivro(pgs,opt)}
self.onmessage=({data:{id,tipo,...dados}})=>{
try{self.postMessage({id,ok:true,v:faz[tipo](dados)})}
catch(e){self.postMessage({id,ok:false,v:String(e?.message||e)})}}
