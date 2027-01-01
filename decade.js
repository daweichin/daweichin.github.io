const $ = query => document.querySelector(query)
const slides = [...document.querySelectorAll('section')]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let current=0, generation=0
function load(index){
  const image=slides[index]?.querySelector('.art')
  if(!image)return
  if(!image.src)image.src=image.dataset.src
  return image.decode().catch(()=>{})
}
const timeline=slides.slice(1).map((slide,i)=>{
  const button=document.createElement('button')
  button.textContent=slide.querySelector('.date').textContent
  button.title=slide.dataset.title
  button.onclick=()=>go(i+1)
  $('.years').append(button)
  return button
})
let ended=false
const autoButton=$('#autoplay')
let automatic=!reduced.matches,remaining=0,started=0,timer
function countdown(reset=false){
  clearTimeout(timer)
  const now=performance.now()
  if(reset){
    remaining=current ? 12000 : 8000
  }else if(started)remaining-=now-started
  started=0
  const last=current===slides.length-1
  const replay=last&&ended
  const seconds=Math.max(0,Math.ceil(remaining/1000))
  autoButton.title=replay?'Replay animation':automatic?'Pause journey':'Resume journey'
  autoButton.setAttribute('aria-label',autoButton.title)
  autoButton.querySelector('span').textContent=replay?'↻':automatic?'Ⅱ':'▶'
  autoButton.querySelector('b').textContent=replay?'Replay':!automatic?'Resume':last?'Pause':'Next in '+seconds+'s'
  autoButton.classList.toggle('soon',!last&&automatic&&seconds<=3)
  if(last||!automatic||document.hidden)return
  if(remaining<=0){go(current+1,'autoplay');return}
  started=now
  timer=setTimeout(()=>countdown(),Math.min(remaining,1000))
}
autoButton.onclick=()=>{
  const replay=current===slides.length-1&&ended
  automatic=replay||!automatic
  window.trackSiteEvent?.('journey_control',{
    chapter:slides[current].id,action:replay?'replay':automatic?'resume':'pause'
  })
  if(replay)ended=false
  syncMotion(replay)
  countdown()
}
function syncMotion(restart=false){
  journeyMotion.update(slides[current].id,automatic&&!document.hidden,ended,restart)
}
$('#motion').addEventListener('settled',()=>{
  ended=true
  if(current===slides.length-1)countdown()
})
reduced.addEventListener('change',()=>{
  automatic=!reduced.matches
  ended=reduced.matches
  countdown(true)
  syncMotion(true)
})
document.addEventListener('visibilitychange',()=>{syncMotion();countdown()})

const seen=new Set()
async function go(index,method='manual'){
  if(index<0||index>=slides.length)return
  clearTimeout(timer)
  const stamp=++generation
  const slide=slides[index]
  await Promise.all([load(index),journeyMotion.prepare(slide.id)])
  if(stamp!==generation)return
  const replay=current===index&&method==='manual'
  current=index
  ended=reduced.matches
  for(const item of slides){
    item.classList.toggle('active',item===slide)
    item.inert=item!==slide
  }
  $('#back').disabled=index===0
  $('#forward').disabled=index===slides.length-1
  timeline.forEach((b,i)=>i+1===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
  if(timeline.includes(document.activeElement)) (timeline[index-1]||$('#begin')).focus({preventScroll:true})
  syncMotion(true)
  countdown(true)
  document.title=slide.dataset.title+' — David Chin'
  history.replaceState(null,'',index?'#'+slide.id:'/')
  const details={chapter:slide.id,navigation_method:method}
  if(replay)window.trackSiteEvent?.('journey_control',{chapter:slide.id,action:'replay'})
  else window.trackSiteEvent?.('journey_view',details)
  if(!index)seen.clear()
  if(index===slides.length-1&&seen.size===slides.length-2&&!seen.has(index)){
    window.trackSiteEvent?.('journey_complete',details)
  }
  if(index)seen.add(index)
  load(index+1)
  load(index-1)
}
function route(){
  const aliases={'#camping':'#bag-drop','#first-year':'#university','#python':'#university','#cycling':'#university','#sorting':'#notebook','#tracker':'#notebook','#bay':'#notebook','#home':'#skiing','#reflection':'#next'}
  const hash=aliases[location.hash]||location.hash
  go(Math.max(0,slides.findIndex(s=>'#'+s.id===hash)),'direct')
}
route()
window.addEventListener('hashchange',route)
$('#back').onclick=()=>go(current-1)
$('#forward').onclick=$('#begin').onclick=()=>go(current+1)
$('#restart').onclick=()=>go(0)
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('main').onclick=event=>{
  if(!event.target.closest('a,button'))go(current+1)
}
window.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey)return
  const key=event.key
  if(key===' '&&event.target.matches('#autoplay'))return
  const forward=['ArrowDown','ArrowRight','PageDown',' '].includes(key)
  if(!forward&&!['ArrowUp','ArrowLeft','PageUp','Home','End'].includes(key))return
  event.preventDefault()
  if(event.repeat)return
  if(key==='Home')go(0)
  else if(key==='End')go(slides.length-1)
  else go(current+(forward&&!event.shiftKey?1:-1))
})
// A trackpad keeps sending small deltas after the fingers lift.
let sum=0,last=0,locked=false
window.addEventListener('wheel',event=>{
  if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return
  event.preventDefault()
  const now=performance.now()
  if(now-last>195){locked=false;sum=0}
  last=now
  if(locked)return
  sum+=event.deltaY*(event.deltaMode===0?1:40)
  if(Math.abs(sum)>=38){locked=true;go(current+Math.sign(sum))}
},{passive:false})
