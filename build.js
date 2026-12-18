import {mkdirSync,readFileSync,writeFileSync,cpSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
mkdirSync('dist/server',{recursive:true})
cpSync('drizzle','dist/drizzle',{recursive:true})
const worker=read('model.js')+'\n'+read('api.js').replace("import {classify} from './model.js'",'')+'\nconst page='+JSON.stringify(read('index.html'))+';\nexport default {fetch(request,env){return handle(request,env.DB,page)}}'
writeFileSync('dist/server/index.js',worker)
