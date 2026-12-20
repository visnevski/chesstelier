export async function onRequest({request}){
if(request.method!=='GET'||request.headers.get('sec-fetch-site')!=='same-origin')return new Response(null,{status:403})
const path=new URL(request.url).pathname.slice(4)
const response=(body,type)=>new Response(body,{headers:{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
const fail=status=>new Response(null,{headers:{'X-Game-Error':String(status),'Cache-Control':'no-store'}})
// Foto pública do Chess.com: só repassa a imagem, com cache curto no navegador.
const photo=path.match(/^\/avatar\/([a-z0-9_-]{1,40})$/)
if(photo){
const headers={'User-Agent':'ChessReviewBeta/1.0'}
try{
const player=await fetch('https://api.chess.com/pub/player/'+photo[1],{redirect:'manual',headers})
if(!player.ok)return fail(player.status)
const avatar=(await player.json()).avatar
if(!avatar)return fail(404)
const link=new URL(avatar)
if(link.protocol!=='https:'||link.hostname!=='images.chesscomfiles.com')return fail(404)
const image=await fetch(link.href,{redirect:'manual',headers}),type=image.headers.get('content-type')||''
if(!image.ok||!/^image\/(png|jpeg|gif|webp)$/.test(type)||+image.headers.get('content-length')>2e6)return fail(404)
return new Response(image.body,{headers:{'Content-Type':type,'Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})
}catch{return fail(502)}}
const direct=path.match(/^\/chess\/([0-9]{1,18}|[0-9a-fA-F-]{36})$/)
if(direct){

const id=direct[1],opts={redirect:'manual',headers:{'User-Agent':'ChessReviewBeta/1.0',Accept:'application/json'}}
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
if(found?.pgn)return response(JSON.stringify({games:[found]}),'application/json')
}
return fail(404)
}catch{return fail(502)}}

const m=path.match(/^\/games\/(cc|li)\/([a-z0-9_-]{1,40})\/(\d{4})-(0[1-9]|1[012])$/)
const link=path.match(/^\/(export|archives|latest)\/([a-zA-Z0-9_-]{1,40})$/)
if(m||link){

const [,site,u,y,month]=m||[],cc=site==='cc'||link?.[1]==='archives',params='?clocks=true&since='+Date.UTC(+y,+month-1)+'&until='+(Date.UTC(+y,+month)-1)
let url=cc?'https://api.chess.com/pub/player/'+u+'/games/'+y+'/'+month:'https://lichess.org/api/games/user/'+u+params
if(link){const [,kind,x]=link;url=cc?'https://api.chess.com/pub/player/'+x+'/games/archives':kind==='export'?'https://lichess.org/game/export/'+x+'?clocks=true':'https://lichess.org/api/games/user/'+x+'?clocks=true&max=10'}
const options={redirect:'manual',headers:{'User-Agent':'ChessReviewBeta/1.0',Accept:cc?'application/json':'application/x-chess-pgn'},}
try{
let res=await fetch(url,options)
if(!cc&&link?.[1]!=='export'&&res.status===404){await res.body?.cancel();res=await fetch('https://lichess.org/games/export/'+(link?link[2]:u)+(link?'?clocks=true&max=10':params),options);if(res.status===303)return fail(404)}
if(!res.ok)return fail(res.status)
return response(res.body,cc?'application/json':'application/x-chess-pgn')
}catch{return fail(502)}
return}
return fail(404)
}
