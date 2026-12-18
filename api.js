import {classify} from './model.js'
function unpack(row){
 const {owner,prediction,...fields}=row
 return {...fields,...JSON.parse(prediction)}
}
export async function handle(req,db,html){
 const url=new URL(req.url)
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
 const json=(data,status=200)=>Response.json(data,{status,headers})
 const fail=(error,status)=>json({error},status)
 if(url.pathname==='/')return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
 if(url.pathname==='/favicon.ico')return new Response(null,{status:204})
 const path=url.pathname.match(/^\/api\/tickets(?:\/([a-f0-9-]{36}))?$/)
 if(!path)return fail('Not found',404)
 if(req.headers.get('sec-fetch-site')==='cross-site')return fail('Invalid origin',403)
 let owner=req.headers.get('cookie')?.match(/(?:^|; *)mint=([a-f0-9-]{36})(?:;|$)/)?.[1]
 if(!owner){
   owner=crypto.randomUUID()
   headers['Set-Cookie']='mint='+owner+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000'+(url.protocol==='https:'?'; Secure':'')
 }
 const id=path[1]
 const sql=(stmt,...args)=>db.prepare(stmt).bind(...args)
 try{
   if(!id && req.method==='GET'){
     const rows=await sql('SELECT * FROM tickets WHERE owner=? ORDER BY created DESC',owner).all()
     return json(rows.results.map(unpack))
   }
   if(!id && req.method==='POST'){
     if(!req.headers.get('content-type')?.includes('application/json'))return fail('Expected JSON',415)
     const data=await req.json().catch(()=>null)
     const text=typeof data?.text==='string'?data.text.trim():''
     if(text.length<12||text.length>1500||!/[a-z]/i.test(text))return fail('Enter 12–1500 characters including English letters.',400)
     const ticket={id:crypto.randomUUID(),text,created:Date.now(),done:0}
     const prediction=classify(text)
     await sql('INSERT INTO tickets(id,owner,text,prediction,created) VALUES(?,?,?,?,?)',ticket.id,owner,text,JSON.stringify(prediction),ticket.created).run()
     return json({...ticket,...prediction},201)
   }
   if(id && ['PATCH','DELETE'].includes(req.method)){
     const op=req.method==='PATCH'?'UPDATE tickets SET done=1-done':'DELETE FROM tickets'
     const row=await sql(op+' WHERE id=? AND owner=? RETURNING *',id,owner).first()
     if(!row)return fail('Ticket not found',404)
     return json(req.method==='PATCH'?unpack(row):{})
   }
   return fail('Unsupported method',405)
 }catch{ return fail('Unable to process this ticket. Please retry.',500) }
}
