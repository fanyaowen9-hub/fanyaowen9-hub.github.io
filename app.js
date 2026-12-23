const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
all('.controls button').forEach(b=>b.onclick=()=>{
 const next=$('.hero').classList.toggle('swap')?'02':'01'
 $('#caption').textContent=next+' / 02　　国风游戏 '+next
})
$('#copy').onclick=async function(){
 try{await navigator.clipboard.writeText('1016456298@qq.com');this.textContent='已复制'}catch{this.textContent='请长按邮箱复制'}
 setTimeout(()=>this.textContent='复制邮箱',2000)
}
onscroll=()=>$('#meter').style.width=100*scrollY/(document.documentElement.scrollHeight-innerHeight)+'%'

// Keep an already painted preview until its replacement has decoded.
const groups=new Map(), started=new Set()
const slow=navigator.connection?.saveData || /(^|-)2g/.test(navigator.connection?.effectiveType||'')
function swapWhenReady(el,url,priority='low',stillValid=()=>true){
 return new Promise(resolve=>{
  const im=new Image()
  im.fetchPriority=priority
  im.onload=async()=>{
   try {await im.decode()}catch{}
   if(stillValid())el.src=url
   resolve(true)
  }
  im.onerror=()=>resolve(false)
  im.src=url
 })
}
async function single(el){
 if(!el.dataset.thumb||el.dataset.loaded)return
 if(await swapWhenReady(el,el.dataset.thumb))el.dataset.loaded='1'
 else if(!el.hasAttribute('src'))await swapWhenReady(el,el.dataset.full||el.dataset.thumb)
}
async function reveal(el){
 const file=el.dataset.pack
 if(!file)return single(el)
 if(started.has(file))return
 started.add(file)
 const members=groups.get(file)
 if(location.protocol==='file:')return members.forEach(single)
 const abort=new AbortController()
 const timer=setTimeout(()=>abort.abort(),6500)
 try{
  const res=await fetch(file,{signal:abort.signal,cache:'force-cache'})
  if(!res.ok)throw Error('pack')
  const items=await res.json()
  if(items.length!==members.length||items.some(x=>typeof x!=='string'||!x.startsWith('UklGR')))throw Error('format')
  members.forEach((node,i)=>{
   const img='data:image/webp;base64,'+items[i]
   swapWhenReady(node,img).then(ok=>{if(ok)node.dataset.loaded='1';else single(node)})
  })
 }catch{members.forEach(single)}
 finally{clearTimeout(timer)}
}
const previews=all('img[data-thumb]')
for(const el of previews){
 const key=el.dataset.pack
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(el)
}
function enhance(){
 if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    watch.unobserve(e.target)
    if(!slow||!e.target.hasAttribute('src'))reveal(e.target)
   }
  },{rootMargin:slow?'260px 0px':'950px 0px'})
  previews.forEach(el=>watch.observe(el))
 }else previews.forEach(reveal)
}
if(document.readyState==='complete')enhance()
else window.addEventListener('load',enhance,{once:true})
const modal=$('dialog'), pictures=Array.from(all('.gallery img'))
if(modal){
let active=0,startX
function showPicture(i){
 active=(i+pictures.length)%pictures.length
 const source=pictures[active]
 const target=$('dialog img')
 const current=()=>modal.open && pictures[active]===source
 if(source.hasAttribute('src'))target.src=source.src
 else target.removeAttribute('src')
 const full=source.dataset.full
 if(!source.hasAttribute('src')){
  reveal(source)
  swapWhenReady(target,source.dataset.thumb,'high',()=>current()&&target.getAttribute('src')!==full)
 }
 swapWhenReady(target,full,'high',current).then(ok=>{
  if(!ok&&current())setTimeout(()=>{if(current())swapWhenReady(target,full,'high',current)},600)
 })
 $('dialog img').alt=source.alt
 $('.viewer small').textContent=(active+1)+' / '+pictures.length
 if(!modal.open)modal.showModal()
}
pictures.forEach((el,i)=>el.parentElement.onclick=()=>showPicture(i))
$('.viewer button:first-child').onclick=()=>showPicture(active-1)
$('.viewer button:last-child').onclick=()=>showPicture(active+1)
$('dialog>button').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onkeydown=e=>{
 if(e.key==='ArrowLeft')showPicture(active-1)
 if(e.key==='ArrowRight')showPicture(active+1)
}
modal.ontouchstart=e=>{startX=e.touches.length===1?e.touches[0].clientX:null}
modal.ontouchend=e=>{
 if(startX===null)return
 const dx=e.changedTouches[0].clientX-startX
 if(Math.abs(dx)>56)showPicture(active+(dx<0?1:-1))
}


if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
 const enter=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  enter.unobserve(target)
  const frames=target.matches('.plate')?[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}]:[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}]
  target.animate(frames,{duration:target.matches('.plate')?850:640,easing:'cubic-bezier(.2,.73,.2,1)'})
 }),{rootMargin:'0px 0px -4% 0px'})
 all('.plate, .info, .about, .skills, .titlebar, section, .detail, .cvrow, footer h2').forEach(x=>enter.observe(x))
}


}
const motion=$('.motion')
if(motion){
 const scenes=$('.scenes')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function setMotion(paused){
  scenes.classList.toggle('paused',paused)
  motion.classList.toggle('paused',paused)
  motion.title=paused?'播放背景动画':'暂停背景动画'
  motion.setAttribute('aria-label',motion.title)
 }
 setMotion(reduced.matches)
 motion.onclick=()=>setMotion(!motion.classList.contains('paused'))
 reduced.addEventListener('change',e=>setMotion(e.matches))
 const slides=Array.from(scenes.querySelectorAll('img'))
 const upgrade=el=>swapWhenReady(el,matchMedia('(max-width:720px)').matches?el.dataset.mobile:el.dataset.wide)
 let started=false
 async function warmSlides(){
  if(started||scenes.classList.contains('paused')||scenes.classList.contains('offscreen'))return
  started=true
  await Promise.all(slides.slice(1).map(async el=>{
   if(!el.naturalWidth&&!await upgrade(el))await upgrade(el)
  }))
  if(slides.every(el=>el.naturalWidth))scenes.classList.remove('waiting')
  else started=false
 }
 if(!slow)window.addEventListener('load',()=>{
  if(!scenes.classList.contains('offscreen'))upgrade(slides[0])
  setTimeout(warmSlides,1400)
 },{once:true})
 else setMotion(true)
 motion.addEventListener('click',warmSlides)
 reduced.addEventListener('change',warmSlides)
 if('IntersectionObserver' in window){
  const visibility=new IntersectionObserver(entries=>{
   scenes.classList.toggle('offscreen',!entries[0].isIntersecting)
   if(entries[0].isIntersecting && !slow)setTimeout(warmSlides,1700)
  })
  visibility.observe($('.cover'))
 }
}
if(location.protocol!=='file:'&&'serviceWorker' in navigator&&/^\/(?:(?:index|resume|[1-6])\.html)?$/.test(location.pathname)){
 window.addEventListener('load',async()=>{
  try{
   const workers=navigator.serviceWorker
   const current=await workers.getRegistration('/')
   const url=new URL('/portfolio-sw.js',location.origin).href
   if(current&&[current.active,current.waiting,current.installing].some(w=>w&&w.scriptURL!==url))return
   await workers.register(url,{scope:'/'})
   const reg=await workers.ready
   if(!workers.controller&&reg.active?.scriptURL===url)reg.active.postMessage('remember-portfolio-page')
  }catch{}
 },{once:true})
}
