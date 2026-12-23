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
function reveal(el){
 if(!el.dataset.src)return
 el.src=el.dataset.src
 delete el.dataset.src
}
const delayed=all('img[data-src]')
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);reveal(e.target)}
 },{rootMargin:'520px 0px'})
 delayed.forEach(el=>observer.observe(el))
}else delayed.forEach(reveal)
const modal=$('dialog'), pictures=Array.from(all('.gallery img'))
if(modal){
let active=0,startX
function showPicture(i){
 active=(i+pictures.length)%pictures.length
 const source=pictures[active]
 const target=$('dialog img')
 reveal(source)
 target.src=source.src
 const high=new Image()
 high.fetchPriority='high'
 high.onload=()=>{if(modal.open && pictures[active]===source)target.src=high.src}
 high.src=source.dataset.full || source.src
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
 const ready=img=>img.complete?Promise.resolve():new Promise(ok=>{
  img.addEventListener('load',ok,{once:true})
  img.addEventListener('error',ok,{once:true})
 })
 let started=false
 async function warmSlides(){
  if(started||scenes.classList.contains('paused')||scenes.classList.contains('offscreen'))return
  started=true
  for(const el of slides.slice(1)){
   el.srcset=el.dataset.set
   el.src=el.dataset.slide
   await ready(el)
  }
  if(slides.every(s=>s.naturalWidth))scenes.classList.remove('waiting')
 }
 ready(slides[0]).then(()=>setTimeout(warmSlides,1100))
 motion.addEventListener('click',warmSlides)
 reduced.addEventListener('change',warmSlides)
 if('IntersectionObserver' in window){
 const visibility=new IntersectionObserver(entries=>{
  scenes.classList.toggle('offscreen',!entries[0].isIntersecting)
  if(entries[0].isIntersecting && slides[0].complete)setTimeout(warmSlides,1200)
 })
 visibility.observe($('.cover'))
 }
}
