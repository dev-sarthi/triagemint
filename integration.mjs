import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {rmSync} from 'node:fs'
import assert from 'node:assert/strict'
const path='check-'+process.pid+'.sqlite'
let child
async function start(){
 child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:3189,DATABASE_PATH:path},stdio:['ignore','pipe','inherit']})
 await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Startup failed')})])
}
async function stop(){if(child.exitCode===null && !child.killed){child.kill();await once(child,'exit')}}
let cookie=''
async function call(method,status,body,id='',foreign=false){
 const res=await fetch('http://127.0.0.1:3189/api/tickets'+id,{method,headers:{'content-type':'application/json',cookie:foreign?'':cookie},body:body&&JSON.stringify(body)})
 assert.equal(res.status,status)
 if(!cookie)cookie=res.headers.get('set-cookie').split(';')[0]
 return res.json()
}
try{
 await start()
 assert.match(await (await fetch('http://127.0.0.1:3189/')).text(),/TriageMint/i)
 assert.deepEqual(await call('GET',200),[])
 await call('POST',400,{text:'abc'})
 await call('POST',400,{text:'a'.repeat(1501)})
 const ticket=await call('POST',201,{text:'I was charged twice for my subscription and need a refund for the duplicate payment.'})
 assert.equal(ticket.category,'Billing')
 const id='/'+ticket.id
 assert.deepEqual(await call('GET',200,null,'',true),[])
 await call('DELETE',404,null,id,true)
 assert.equal((await call('PATCH',200,null,id)).done,1)
 await stop()
 await start()
 assert.deepEqual(await call('GET',200),[{...ticket,done:1}])
 assert.equal((await call('PATCH',200,null,id)).done,0)
 await call('DELETE',200,null,id)
 assert.deepEqual(await call('GET',200),[])
 console.log('PASS homepage, validation, prediction, isolation, restart persistence, resolve, reopen and delete')
}finally{await stop();rmSync(path,{force:true})}
