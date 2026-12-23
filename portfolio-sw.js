// Only the portfolio's own eight routes and versioned preview assets are eligible.
const pages=new Set(['/','/index.html','/resume.html','/1.html','/2.html','/3.html','/4.html','/5.html','/6.html'])
const storeName='fan-yaowen-pages-v1'
const key=p=>p==='/index.html'?'/':p
const valid=u=>u.origin===location.origin&&!u.search
async function remember(cache,path,response){
 if(response.status===200 && response.type==='basic' && !response.redirected &&
   (!pages.has(path)||response.headers.get('content-type')?.includes('text/html'))){
  try{await cache.put(key(path),response)}catch{}
 }
}
// The first page was delivered before this worker was installed. Reuse the HTTP cache.
self.addEventListener('message',e=>{
 if(e.data!=='remember-portfolio-page'||!e.source)return
 const u=new URL(e.source.url)
 if(!valid(u)||!pages.has(u.pathname))return
 e.waitUntil((async()=>{
  const cache=await caches.open(storeName)
  if(!await cache.match(key(u.pathname))){
   const r=await fetch(u.pathname,{cache:'force-cache'})
   await remember(cache,u.pathname,r)
  }
 })().catch(()=>{}))
})
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url),path=u.pathname
 if(req.method!=='GET'||!valid(u)||req.headers.has('range'))return
 const page=pages.has(path)&&req.mode==='navigate'
 const preview=/^\/(?:preview\/(?:index|[1-6])-\d+-[\da-f]{10}\.json|img\/p-(?:hero|wide)[1-3]-[\da-f]{8}\.webp)$/.test(path)
 if(!page&&!preview)return
 const cached=caches.open(storeName).then(async cache=>({cache,hit:await cache.match(key(path))})).catch(()=>({}))
 const update=cached.then(async({cache,hit})=>{
   if(hit&&(!page||req.cache==='only-if-cached'))return null
   const fresh=await fetch(req,{cache:page?'no-cache':'default'})
   return {fresh,save:cache?remember(cache,path,fresh.clone()):null}
 })
 event.waitUntil(update.then(result=>result?.save).catch(()=>{}))
 event.respondWith(cached.then(async({hit})=>{
  const bypass=['reload','no-cache','no-store'].includes(req.cache)
  if(hit&&!bypass)return hit
  try{
   const r=(await update)?.fresh
   return r?.ok?r:hit||r
  }catch(err){if(hit)return hit;throw err}
 }))
})
