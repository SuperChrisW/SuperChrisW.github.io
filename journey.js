// The sidebar is a continuous, draggable representation of document scroll.
// Each section marker also works as a native anchor, including without a mouse.
(() => {
  const rail=document.getElementById('journey')
  const track=rail.querySelector('.track')
  const handle=rail.querySelector('.traveler')
  const label=rail.querySelector('.bubble')
  const scenes=[...document.querySelectorAll('main > [id]')]
  const items=scenes.map(section=>{
    const anchor=document.createElement('a')
    anchor.href='#'+section.id
    anchor.innerHTML='<span></span>'
    rail.querySelector('.stops').append(anchor)
    return anchor
  })
  const clamp=n=>Math.max(0,Math.min(1,n))
  const colors=['#aef6ef','#4bf1d6','#aaa8ff','#ffce4d','#f4a487','#88effc']
  const titles={
    en:['Home','Page position'],zh:['首页','页面进度'],ja:['ホーム','ページ内の位置']
  }
  let stops=[],arrivals=[],maximum=1,frame=-1,drag=null,pending=false
  let text=[]
  function measure(){
    const [home,description]=titles[document.documentElement.lang.split('-')[0]]||titles.en
    text=[home,...scenes.slice(1).map(section=>section.querySelector('h2').textContent)]
    handle.setAttribute('aria-label',description)
    maximum=Math.max(1,document.documentElement.scrollHeight-innerHeight)
    const offsets=scenes.map(s=>s.getBoundingClientRect().top+scrollY)
    arrivals=offsets.map(y=>(y-innerHeight*.50)/maximum)
    stops=offsets.map((y,i)=>i===scenes.length-1?1:clamp(y/maximum))
    items.forEach((a,i)=>{
      a.setAttribute('aria-label',text[i])
      a.firstElementChild.textContent=text[i]
      a.style.top=stops[i]*100+'%'
    })
    frame=-1
    update()
  }
  function update(){
    pending=false
    const p=clamp(scrollY/maximum)
    track.style.setProperty('--progress',(p*100)+'%')
    const progress=Math.round(p*100)
    handle.setAttribute('aria-valuenow',progress)
    let index=0
    // The moment of crossing coincides with the center of the liquid seam.
    for(let i=1;i<scenes.length;i++){
      if(p>=arrivals[i])index=i
    }
    if(frame!==index){
      frame=index
      rail.style.setProperty('--hue',colors[index])
      handle.style.setProperty('--tile-x',(index%3)*50+'%')
      handle.style.setProperty('--tile-y',index<3?'0%':'100%')
      label.textContent=text[index]
      items.forEach((a,i)=>{
        a.classList.toggle('passed',i<index)
        if(i===index)a.setAttribute('aria-current','location')
        else a.removeAttribute('aria-current')
      })
    }
    handle.setAttribute('aria-valuetext',text[index]+' · '+progress+'%')
  }
  function moveTo(p){
    window.scrollTo({top:clamp(p)*maximum,behavior:'instant'})
  }
  function scrub(e){
    if(!drag||drag.id!==e.pointerId)return
    const bounds=track.getBoundingClientRect()
    moveTo((e.clientY-bounds.top-drag.dy)/bounds.height)
  }
  track.addEventListener('pointerdown',e=>{
    if(e.target.closest('a')||!e.isPrimary||e.button!==0)return
    const box=handle.getBoundingClientRect()
    drag={id:e.pointerId,dy:handle.contains(e.target)?e.clientY-box.top-box.height/2:0}
    handle.focus({preventScroll:true})
    track.setPointerCapture(e.pointerId)
    rail.classList.add('dragging')
    scrub(e)
  })
  track.addEventListener('pointermove',scrub)
  function release(){drag=null;rail.classList.remove('dragging')}
  track.addEventListener('lostpointercapture',release)
  track.addEventListener('pointercancel',release)
  handle.addEventListener('keydown',e=>{
    const p=scrollY/maximum
    const keys={ArrowDown:p+.02,ArrowRight:p+.02,ArrowUp:p-.02,ArrowLeft:p-.02,
      Home:0,End:1,PageDown:stops.find(x=>x>p+.002)??1,PageUp:[...stops].reverse().find(x=>x<p-.002)??0}
    if(!Object.hasOwn(keys,e.key))return
    e.preventDefault()
    moveTo(keys[e.key])
  })
  rail.hidden=false
  measure()
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true})
  for(const name of ['resize','pageshow','layoutchange'])window.addEventListener(name,measure)
  new ResizeObserver(measure).observe(document.querySelector('main'))
  document.fonts.ready.then(measure)
})()
