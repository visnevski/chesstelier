const http=require('node:http'),fs=require('node:fs'),{execFile}=require('node:child_process')
process.chdir(__dirname)
const server=http.createServer(async(q,r)=>{
const origin='http://127.0.0.1:'+server.address().port
const fail=n=>{r.writeHead(n);r.end()}
if(q.method!=='GET'||'http://'+q.headers.host!==origin)return fail(403)
const direct=q.url.match(/^\/chess\/([0-9]{1,18}|[0-9a-fA-F-]{36})$/)
if(direct){
if(q.headers['sec-fetch-site']!=='same-origin')return fail(403)
const id=direct[1],opts={signal:AbortSignal.timeout(45000),headers:{'User-Agent':'Chesstelier/5.0 (local PGN viewer)',Accept:'application/json'}}
try{
const resp=await fetch('https://www.chess.com/callback/live/game/'+id,opts)
if(!resp.ok)return fail(resp.status)
const game=(await resp.json()).game,h=game?.pgnHeaders,dt=h?.Date?.match(/^(\d{4})\.(\d\d)/)
if(!dt||!game.isFinished)return fail(404)
const months=[dt[1]+'/'+dt[2]]
if(h.Date.endsWith('.01'))months.push(new Date(Date.UTC(+dt[1],+dt[2]-1,0)).toISOString().slice(0,7).replace('-','/'))
if(+h.Date.slice(-2)>=28)months.push(new Date(Date.UTC(+dt[1],+dt[2],1)).toISOString().slice(0,7).replace('-','/'))
for(const month of months)for(const user of [h.White,h.Black]){
if(!/^[a-z0-9_-]{1,40}$/i.test(user))continue
const ar=await fetch('https://api.chess.com/pub/player/'+user.toLowerCase()+'/games/'+month,opts)
if(!ar.ok){if(ar.status===429)return fail(429);continue}
const found=(await ar.json()).games?.find(g=>g.url?.endsWith('/'+game.id)||g.uuid===game.uuid&&game.uuid||game.uuid&&g.pgn?.includes(game.uuid))
if(found?.pgn){r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return r.end(JSON.stringify({games:[found]}))}
}
return fail(404)
}catch{return fail(502)}}

const m=q.url.match(/^\/games\/(cc|li)\/([a-z0-9_-]{1,40})\/(\d{4})-(0[1-9]|1[012])$/)
const link=q.url.match(/^\/(export|archives|latest)\/([a-zA-Z0-9_-]{1,40})$/)
if(m||link){
if(q.headers['sec-fetch-site']!=='same-origin')return fail(403)
const [,site,u,y,month]=m||[],cc=site==='cc'||link?.[1]==='archives',params='?clocks=true&since='+Date.UTC(+y,+month-1)+'&until='+(Date.UTC(+y,+month)-1)
let url=cc?'https://api.chess.com/pub/player/'+u+'/games/'+y+'/'+month:'https://lichess.org/api/games/user/'+u+params
if(link){const [,kind,x]=link;url=cc?'https://api.chess.com/pub/player/'+x+'/games/archives':kind==='export'?'https://lichess.org/game/export/'+x+'?clocks=true':'https://lichess.org/api/games/user/'+x+'?clocks=true&max=10'}
const options={redirect:'error',headers:{'User-Agent':'Chesstelier/1.0 (local PGN viewer)',Accept:cc?'application/json':'application/x-chess-pgn'},signal:AbortSignal.timeout(180000)}
try{
let res=await fetch(url,options)
if(!link&&!cc&&res.status===404)res=await fetch('https://lichess.org/games/export/'+u+params,options)
if(!res.ok)return fail(res.status)
r.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
for await(const chunk of res.body){if(r.destroyed)break;r.write(chunk)}r.end()
}catch{if(r.headersSent)r.destroy();else fail(502)}
return}
const sound=q.url.match(/^\/sounds\/(move|capture|check|castle|end|brilliant|blunder|bark)\.mp3$/)
if(sound){
const f='sounds/'+sound[1]+'.mp3'
if(!fs.existsSync(f))return fail(204)
r.writeHead(200,{'Content-Type':'audio/mpeg','Cache-Control':'no-cache'})
const stream=fs.createReadStream(f);stream.on('error',()=>r.destroy());stream.pipe(r);return}
const path=q.url.split('?')[0];let f=path==='/'?'index.html':path.slice(1)
if(!['index.html','stockfish-19.js','stockfish-19.wasm','openings.json'].includes(f)&&!/^leitor\/(?:[\w-]+\/)?[\w-][\w.-]*$/.test(f)&&!/^fontes\/[\w-]+\.woff2$/.test(f)||!fs.existsSync(f))return fail(404)
r.writeHead(200,{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Content-Type':f.endsWith('wasm')?'application/wasm':/js$/.test(f)?'text/javascript':f.endsWith('json')?'application/json':f.endsWith('woff2')?'font/woff2':f.startsWith('leitor/')?'application/octet-stream':'text/html;charset=utf-8'})
fs.createReadStream(f).pipe(r)})
server.listen(process.argv.includes('--test')?0:17419,'127.0.0.1',()=>{let url='http://127.0.0.1:'+server.address().port;console.log(url);if(process.argv.length===2)execFile('explorer.exe',[url])})



