import {classify} from './model.js';

function database(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('triagemint-demo',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('tickets',{keyPath:'id'});
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  });
}

export async function handle(req){
  const fail=(error,status)=>Response.json({error},{status});
  const path=new URL(req.url).pathname;
  const match=path.match(/^\/triagemint\/api\/tickets(?:\/([a-f0-9-]{36}))?$/);
  if(!match) return fail('Not found',404);
  const id=match[1], method=req.method;
  let ticket;
  if(!id && method==='POST'){
    const data=await req.json().catch(()=>null);
    const text=typeof data?.text==='string'?data.text.trim():'';
    if(text.length<12 || text.length>1500 || !/[a-z]/i.test(text))return fail('Enter 12-1500 characters including English letters.',400);
    let prediction;
    try {
      const response=await fetch('/api/triagemint',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(6000)});
      if(!response.ok)throw Error();
      prediction=await response.json();
      if(!prediction.category)throw Error();
      prediction.engine='Server';
    }catch{
      prediction={...classify(text),engine:'Local fallback'};
    }
    ticket={id:crypto.randomUUID(),text,created:Date.now(),done:0,...prediction};
  }
  if(!(id?['DELETE','PATCH']:['GET','POST']).includes(method))return fail('Unsupported method',405);
  let db;
  try{
    db=await database();
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('tickets',method==='GET'?'readonly':'readwrite');
      const store=tx.objectStore('tickets');
      let response;
      tx.oncomplete=()=>resolve(response);
      tx.onabort=()=>reject(tx.error);
      if(method==='GET'){
        const rows=store.getAll();
        rows.onsuccess=()=>{response=Response.json(rows.result.sort((a,b)=>b.created-a.created))};
      }else if(method==='POST'){
        store.add(ticket);
        response=Response.json(ticket,{status:201});
      }else{
        const row=store.get(id);
        row.onsuccess=()=>{
          if(!row.result){response=fail('Ticket not found',404);return}
          if(method==='DELETE'){store.delete(id);response=Response.json({})}
          else{
            const updated={...row.result,done:1-row.result.done};
            store.put(updated);
            response=Response.json(updated);
          }
        };
      }
    });
  }catch{return fail('Cannot access local tickets. Enable browser storage and retry.',500)}
  finally{db?.close()}
}

if(typeof window==='undefined' && typeof self!=='undefined'){
  self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
  self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
  self.addEventListener('fetch',event=>{
    const url=new URL(event.request.url);
    if(url.origin===self.location.origin && url.pathname.startsWith('/triagemint/api/tickets')){
      event.respondWith(handle(event.request));
    }
  });
}

