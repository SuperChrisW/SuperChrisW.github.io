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
  // Animate the real document so the rail, the lens and WebGL all follow scrollY.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const limit=y=>Math.max(0,Math.min(maximum,y))
  let motion=null,raf=0,precisionUntil=0
  function stop(){
    if(raf)cancelAnimationFrame(raf)
    raf=0
    motion=null
  }
  function write(y){
    window.scrollTo({top:y,behavior:'instant'})
  }
  function tick(now){
    raf=0
    const m=motion
    if(!m)return
    // Yield if the browser or another control moved the viewport independently.
    if(Math.abs(scrollY-m.written)>1.1){stop();return}
    const dt=Math.max(0,now-m.time)
    m.time=Math.max(now,m.time)
    let done
    if(m.wheel){
      // Exact critically damped spring. Keep sub-pixel state across frame rates.
      const omega=.028,offset=m.y-m.to,k=m.v+omega*offset
      const decay=Math.exp(-omega*dt)
      m.y=m.to+(offset+k*dt)*decay
      m.v=(m.v-omega*k*dt)*decay
      done=Math.abs(m.to-m.y)<.55
    }else{
      m.elapsed+=dt
      const t=Math.min(1,m.elapsed/m.duration)
      m.y=m.from+(m.to-m.from)*t*t*(3-2*t)
      done=t>=1
    }
    write(done?m.to:m.y)
    m.written=scrollY
    if(done)motion=null
    else raf=requestAnimationFrame(tick)
  }
  function glide(y,wheel=false){
    const to=limit(y),from=scrollY
    if(reduced.matches||Math.abs(to-from)<.55){
      stop()
      write(to)
      return
    }
    if(wheel&&motion?.wheel&&(motion.to-from)*(to-from)>0){
      motion.to=to
      return
    }
    stop()
    const duration=Math.min(940,180+300*Math.sqrt(Math.abs(to-from)/innerHeight))
    motion={to,from,wheel,duration,elapsed:0,time:performance.now(),written:from,y:from,v:0}
    raf=requestAnimationFrame(tick)
  }
  function onWheel(e){
    if(drag||reduced.matches||e.defaultPrevented||!e.cancelable||
       e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
       !e.deltaY||Math.abs(e.deltaX)>=Math.abs(e.deltaY)){
      stop()
      return
    }
    const mode=e.deltaMode,dy=e.deltaY,now=performance.now()
    // Let a precision gesture keep its native momentum, even at peak speed.
    if(!mode&&(Math.abs(dy)<40||e.deltaX||(!Number.isInteger(dy)&&Math.abs(dy)<80)))
      precisionUntil=now+180
    if((!mode&&now<precisionUntil)||e.target.closest?.('textarea,select,[contenteditable],header.open')){
      stop()
      return
    }
    const delta=dy*(mode===1?32:mode===2?innerHeight:1)
    // A reversal cancels untravelled distance instead of fighting the pointer.
    if(motion?.keyboard||motion?.wheel&&(motion.to-scrollY)*delta<0)stop()
    const base=motion?.wheel?motion.to:scrollY
    const to=limit(base+delta)
    if(!motion&&to===scrollY)return
    e.preventDefault()
    glide(to,true)
  }
  window.addEventListener('wheel',onWheel,{passive:false})
  for(const name of ['pointerdown','touchstart','popstate','hashchange',
                     'pagehide','layoutchange','resize']){
    window.addEventListener(name,stop,{capture:true,passive:true})
  }
  window.addEventListener('keydown',e=>{
    if(!e.defaultPrevented)stop()
  })
  document.addEventListener('visibilitychange',stop)
  reduced.addEventListener('change',stop)
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduced.matches)return
    const a=e.target.closest('a[href^="#"]')
    if(!a||a.target||a.hasAttribute('download'))return
    const section=scenes.find(s=>'#'+s.id===a.hash)
    if(!section)return
    e.preventDefault()
    if(location.hash!==a.hash)history.pushState(null,'',a.hash)
    if(e.detail===0){
      section.setAttribute('tabindex','-1')
      section.focus({preventScroll:true})
      section.addEventListener('blur',()=>section.removeAttribute('tabindex'),{once:true})
    }
    stop()
    section.scrollIntoView({behavior:'smooth',block:'start'})
  })
  function scrub(e){
    if(!drag||drag.id!==e.pointerId)return
    const bounds=track.getBoundingClientRect()
    const y=clamp((e.clientY-bounds.top-drag.dy)/bounds.height)*maximum
    if(e.type==='pointerdown'&&!handle.contains(e.target))glide(y)
    else{
      stop()
      write(y)
    }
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
    if(motion?.key!==e.key)stop()
    const p=(motion?.keyboard?motion.to:scrollY)/maximum
    const keys={ArrowDown:p+.02,ArrowRight:p+.02,ArrowUp:p-.02,ArrowLeft:p-.02,
      Home:0,End:1,PageDown:stops.find(x=>x>p+.002)??1,PageUp:[...stops].reverse().find(x=>x<p-.002)??0}
    if(!Object.hasOwn(keys,e.key))return
    e.preventDefault()
    glide(keys[e.key]*maximum,e.key.startsWith('Arrow'))
    if(motion){motion.keyboard=true;motion.key=e.key}
  })
  rail.hidden=false
  measure()
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true})
  for(const name of ['resize','pageshow','layoutchange'])window.addEventListener(name,measure)
  new ResizeObserver(measure).observe(document.querySelector('main'))
  document.fonts.ready.then(measure)
})()
