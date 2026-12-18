import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {handle} from './api.js'
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const db=new DatabaseSync(process.env.DATABASE_PATH||'tickets.sqlite')
for(const file of ['0000','0001'])db.exec(read('./drizzle/'+file+'.sql'))
const adapter={prepare(query){
 const stmt=db.prepare(query)
 return {bind(...args){return {
  first:()=>stmt.get(...args),run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})
 }}}
}}
const html=read('./index.html')
createServer(async(req,res)=>{
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){
    body+=chunk
    if(body.length>16384){res.writeHead(413);res.end();return}
  }
  const response=await handle(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),adapter,html)
  res.writeHead(response.status,Object.fromEntries(response.headers))
  res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(400);res.end()}
}).listen(Number(process.env.PORT||3118),process.env.HOST||'127.0.0.1',()=>console.log('Ready on port '+(process.env.PORT||3118)))
