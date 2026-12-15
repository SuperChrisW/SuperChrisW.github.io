(() => {
  'use strict'
  const settings={antialias:false,alpha:true,depth:false}
  if(typeof document==='undefined'){
    importScripts('illustrations.js','shaders.js?v=8')
    let draw,gl
    self.onmessage=async({data})=>{
      try{
        if(data.canvas){
          gl=data.canvas.getContext('webgl2',settings)
          if(!gl)throw Error('Worker WebGL unavailable')
          data.canvas.addEventListener('webglcontextlost',()=>postMessage('fallback'))
          const texture=fetch('assets/paper.webp').then(r=>r.blob()).then(b=>createImageBitmap(b))
          const mesh=Illustrations.build(new Float32Array(data.buffer))
          draw=webgl(gl,mesh,await texture)
          postMessage('ready')
          return
        }
        draw(data.state,data.pixels)
        // Bound GPU work, too. A queued draw call alone does not mean a
        // frame finished. Never wait on the scrolling thread.
        const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
        gl.flush()
        function complete(){
          if(fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
            setTimeout(complete,4)
            return
          }
          if(fence)gl.deleteSync(fence)
          postMessage('painted')
        }
        setTimeout(complete,0)
      }catch(error){postMessage('fallback')}
    }
    return
  }
  const script=document.currentScript.src
  let canvas=document.querySelector('#protein')
  const poster=document.querySelector('.model')
  const preview=document.querySelector('#preview img')
  const metal=document.querySelector('#metal')
  const copy=document.querySelector('.copy')
  const foot=document.querySelector('.foot')
  const columns=Array.from(document.querySelectorAll('.column'))
  const blocks=Array.from(document.querySelectorAll('main>.section'))
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  const small=matchMedia('(max-width:780px)')
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const lerp=(a,b,x)=>a+(b-a)*x
  const paper=new Image()
  let render,scheduled=false,mesh,lost=false

  // All transforms, samples, camera angles and lighting depend solely on
  // geometry and scroll. No elapsed time, inertia, or idle animation loop.
  function position(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const mobile=small.matches, reduce=quiet.matches
    const rect=poster.getBoundingClientRect()
    const tops=blocks.map(el=>el.getBoundingClientRect().top/h)
    const progress=Math.min(1-tops[0],scrollY/h)
    const content=copy.getBoundingClientRect()
    const rects=columns.map(el=>el.getBoundingClientRect())
    const safeWidth=rects[0].width/w
    const heroBox=[content.top/h,content.bottom/h,content.right/w]
    let scene=0, boundary=2, graphMix=0, split=smooth((progress-.083)/.372)
    // On phones wait until the next gap has entered before sweeping the lens.
    const enterLens=mobile?.72:.89,exitLens=mobile?.23:.11
    for(let i=0;i<tops.length;i++){
      const t=tops[i]
      if(reduce){
        if(t<.50)scene=i+1
        split=scene?1:0
      }else if(i===0){
        if(t<.235){
          scene=1
          graphMix=1-smooth((.235-t)/.19)
        }else if(t<.765){
          boundary=1.23-(.765-t)*1.46/.53
        }
      }else if(t<exitLens){
        scene=i+1;boundary=2
      }else if(t<enterLens){
        scene=i;boundary=1.23-(enterLens-t)*1.46/(enterLens-exitLens)
      }
    }
    const midway=boundary<1.25?Math.sin(Math.PI*clamp(boundary)):0
    const softness=split*(1-midway)*.86
    // Follow the breathing space between consecutive text blocks on small
    // screens. It moves under a single lens, with the screen center kept clear.
    let clearTop=0,clearBottom=1, rowCenter=0
    if(mobile){
      let current=0
      // Finish the outgoing pose above the viewport before re-entering
      // below. Even a single-screen section gets the full exit distance.
      const enter=.79
      while(current+1<tops.length && tops[current+1]<enter)current++
      const prev=current?rects[current-1]:content
      const next=rects[current]
      const atRest=Math.min(.34, .136+66/h)
      const t=tops[current]
      const opening=reduce?0:current===0?smooth((.96-t)/.29):1
      const inset=current===0?.043:.07+.31*smooth((t-.56)/(enter-.56))
      const top=Math.max(atRest,t+inset)
      rowCenter=reduce?(scene===5?.29:atRest):lerp(atRest,top,opening)
      if(current===4&&!reduce)rowCenter+=.063*smooth((.28-t)/.28)
      clearTop=prev.bottom/h
      clearBottom=next.top/h
      // Follow outgoing headings up, then enter from below the next gap.
      if(!reduce&&t<0&&current<4){
        rowCenter-=Math.min(1,-t/(1-enter))*(atRest+.18)
      }
    }
    const drift=reduce?0:scrollY/h
    // The wider axial sweep is local to the graph. Accumulate from the
    // section position, not the event delta, so rewinding gives the same pose.
    const local=-tops[1]
    const graphTurn=reduce?0:(1-smooth((Math.abs(local)-.34)/.60))*1.25*Math.sin(3.33*local)
    const heroScale=mobile?Math.min(w*1.03,rect.width*1.58):Math.min(w*.83,h*1.38)
    const heroX=mobile?rect.left+rect.width/2+.08*w:w*.84
    const heroCY=mobile?rect.top+rect.height*.49:rect.top+rect.height*.51
    const pose=[0,1].map(i=>{
      const angle=reduce?0:.31*Math.sin(2.63*drift)+.13*Math.sin(drift*4.6)
      const turn=(i?-.87:1.)*(angle+graphTurn)
      const margin=w*(1-safeWidth)/2
      let scale=Math.min(margin*1.7,h*.84,820)*(i?1.12:1)
      let x=i?w-margin*.373:margin*.27, y=h*(i?.50:.535)
      if(mobile){
        scale=Math.min(.445*w,.265*h)*(i?1.23:1)
        x=w*(i?.805:.195)
        y=h*rowCenter
      }
      const centerX=(i?-.001:.004)*Math.cos(turn)+(i?.27:-.07)*Math.sin(turn)
      x-=centerX*scale
      y+=scale*(i?-.24:.10)
      const heroY=heroCY
      const startY=reduce?heroY:heroY+scrollY*(mobile?.72:.9)
      return {
        x:lerp(heroX,x,split),
        y:lerp(startY,y,split)+(mobile?0:h*.135)*Math.sin(split*Math.PI),
        a:turn,scale:lerp(heroScale,scale,split)
      }
    })
    return {w,h,mobile,scene,boundary,graphMix,pose,softness,split,
      heroBox,clearTop,clearBottom,safeWidth,progress,reduce,drift,tops}
  }

  const fullPixels=2850000
  let lastY=scrollY,restore,moving=false,motionPixels=840000
  let previous=0,slow=0,fast=0
  function pixelBudget(now){
    if(lastY!==scrollY){
      if(moving){
        const dt=now-previous
        slow=dt>26?slow+1:0
        fast=dt<20?fast+1:0
        if(slow>=2){
          motionPixels=Math.max(220000,Math.round(motionPixels*.55))
          slow=0
        }
      }
      previous=now
      lastY=scrollY
      moving=true
      clearTimeout(restore)
      restore=setTimeout(()=>{
        if(lastY!==scrollY)return
        moving=false
        if(fast>=20)motionPixels=Math.min(1250000,Math.round(motionPixels*1.3))
        slow=fast=0
        schedule()
      },220)
    }
    return moving?motionPixels:fullPixels
  }
  function paint(now){
    scheduled=false
    const state=position()
    Scenery.render(state)
    const fade=state.reduce?0:smooth((state.progress-.08)/.17)
    foot.style.opacity=1-fade
    foot.style.visibility=fade===1?'hidden':'visible'
    metal.style.opacity=1-.91*state.split
    metal.style.transform='scale('+(1+.07*state.split)+')'
    if(!render||lost){
      // Use the same camera and edge fades before the graphics context is ready.
      const {x,y,scale}=state.pose[0]
      const {h,heroBox,split}=state
      const style=preview.style
      style.left=x+'px';style.top=y+'px';style.width=scale+'px'
      style.setProperty('--fade-start',(scale/2-y+.028*h)+'px')
      style.setProperty('--fade-end',(scale/2-y+.185*h)+'px')
      const mask=preview.parentNode.style
      mask.setProperty('--lower',(heroBox[0]-.065)*h+'px')
      mask.setProperty('--end',(heroBox[0]+.024)*h+'px')
      mask.opacity=1-split
    }else{
      const pixels=pixelBudget(now)
      state.dpr=devicePixelRatio
      state.moving=moving
      render(state,pixels)
      if(!worker)document.documentElement.classList.add('rendered')
    }
  }
  function schedule(){
    if(!scheduled){scheduled=true;requestAnimationFrame(paint)}
  }
  for(const e of ['scroll','resize','pageshow','layoutchange'])window.addEventListener(e,schedule,{passive:true})
  document.fonts.ready.then(schedule)
  quiet.addEventListener('change',schedule)
  const observer=new ResizeObserver(schedule)
  observer.observe(poster)
  for(const el of blocks)observer.observe(el)
  schedule()

  function webgl(gl,mesh,paper){
    const canvas=gl.canvas
    function program(vs,fs){
      const program=gl.createProgram()
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const sh=gl.createShader(type)
        gl.shaderSource(sh,src)
        gl.compileShader(sh)
        if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
        gl.attachShader(program,sh)
        gl.deleteShader(sh)
      }
      gl.linkProgram(program)
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
      const uniforms={}
      for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(program,i).name
        uniforms[name.replace('[0]','')]=gl.getUniformLocation(program,name)
      }
      return {program,...uniforms}
    }
    const sh=ProteinShaders
    const model=program(sh.model,sh.surface),fx=program(sh.vertex,sh.finish)
    function vertexArray(data,stride,attributes,index){
      const vao=gl.createVertexArray()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
      for(const [id,n,k] of attributes){
        gl.enableVertexAttribArray(id)
        gl.vertexAttribPointer(id,n,gl.FLOAT,false,stride*4,k*4)
      }
      if(index){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW)
      }
      gl.bindVertexArray(null)
      return vao
    }
    const ribbons=vertexArray(mesh.data,8,[[0,3,0],[1,3,3],[2,2,6]],mesh.indices)
    // Join every third backbone ring while moving. Both chains retain
    // their original profile, ends and normals. Reuse the vertex buffer.
    const quick=[]
    for(const chain of mesh.chains){
      const start=chain.chain?mesh.chains[0].rings.length:0
      const last=start+chain.rings.length-1
      for(let j=start;j<last;j+=3){
        const offset=16*Math.min(3,last-j)
        for(let i=0;i<16;i++){
          const a=16*j+i,b=16*j+(i+1)%16
          quick.push(a,b,a+offset,b+offset,b,a+offset)
        }
      }
    }
    gl.bindVertexArray(ribbons)
    const detail=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING)
    const coarse=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,coarse)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(quick),gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    const grains=vertexArray(mesh.grains,6,[[0,3,0],[2,2,3],[3,1,5]])
    function texture(wrap=gl.CLAMP_TO_EDGE){
      const t=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,t)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
      return t
    }
    const stock=texture(gl.MIRRORED_REPEAT)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,229,209,255]))
    let paperReady=false
    const depth=gl.createRenderbuffer()
    const textures=[texture(),texture()]
    const fbo=gl.createFramebuffer()
    const plate=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
    const ctx=plate.getContext('2d')
    let W,H
    function resize(w,h){
      W=canvas.width=w;H=canvas.height=h

      gl.viewport(0,0,W,H)
      for(const tex of textures){
        gl.bindTexture(gl.TEXTURE_2D,tex)
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      }
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H)
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    function drawLayer(phase,texture,state){
      const {w,h,pose}=state
      if(phase===2||phase===3){
        if(plate.width!==W||plate.height!==H){plate.width=W;plate.height=H}
        ctx.setTransform(W/w,0,0,H/h,0,0)
        ctx.clearRect(0,0,w,h)
        for(const [i,chain] of mesh.chains.entries()){
          if(phase===2)Illustrations.graph(ctx,chain,pose[i])
          else Illustrations.bauhaus(ctx,chain,pose[i])
        }
        gl.bindTexture(gl.TEXTURE_2D,texture)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,plate)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
        return
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
      gl.clearDepth(phase===6?0:1)
      gl.depthFunc(phase===6?gl.GREATER:gl.LESS)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.useProgram(model.program)
      gl.uniform2f(model.size,w,h)
      gl.uniform4fv(model.pose,pose.flatMap(p=>[p.x,p.y,p.scale,p.a]))
      gl.uniform1i(model.style,phase)
      gl.uniform1f(model.density,W/w)
      gl.bindTexture(gl.TEXTURE_2D,phase===0?textures[1]:stock)
      gl.uniform1i(model.material,0)
      if(phase===1){
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
        gl.bindVertexArray(grains)
        gl.drawArrays(gl.POINTS,0,mesh.grains.length/6)
        gl.disable(gl.BLEND)
      }else{
        gl.enable(gl.DEPTH_TEST)
        gl.bindVertexArray(ribbons)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,state.moving?coarse:detail)
        gl.drawElements(gl.TRIANGLES,state.moving?quick.length:mesh.indices.length,gl.UNSIGNED_SHORT,0)
        gl.disable(gl.DEPTH_TEST)
      }
      gl.bindVertexArray(null)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    return (state,pixels)=>{
      const {w,h,scene,boundary,graphMix,mobile,split,softness}=state
      if(!w||!h)return
      // Cap the two colour targets plus the depth and vector surfaces.
      const d=Math.min(Math.max(mobile?2:1.55,state.dpr),2,Math.sqrt(pixels/(w*h)),4096/w,4096/h)
      gl.activeTexture(gl.TEXTURE0)
      if(W!==Math.round(w*d)||H!==Math.round(h*d))resize(Math.round(w*d),Math.round(h*d))
      if(!paperReady&&paper.width&&scene>=3){
        gl.bindTexture(gl.TEXTURE_2D,stock)
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paper)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
        paperReady=true
      }
      // Reuse the second target for the far layer before the crossing pass.
      if(scene===0)drawLayer(6,textures[1],state)
      drawLayer(scene,textures[0],state)
      if(boundary<1.4||graphMix>0)drawLayer(scene===0?2:scene+1,textures[1],state)
      gl.useProgram(fx.program)
      gl.uniform2f(fx.size,w,h)
      gl.uniform1i(fx.scene,scene)
      gl.uniform1f(fx.split,split)
      gl.uniform1f(fx.softness,softness)
      gl.uniform1f(fx.mobile,+mobile)
      gl.uniform1f(fx.safeWidth,state.safeWidth)
      gl.uniform3fv(fx.heroBox,state.heroBox)
      gl.uniform2f(fx.gap,state.clearTop,state.clearBottom)
      gl.uniform1f(fx.boundary,boundary)
      gl.uniform1f(fx.graphMix,graphMix)
      gl.uniform1i(fx.above,0)
      gl.uniform1i(fx.below,1)
      for(let i=0;i<2;i++){
        gl.activeTexture(gl.TEXTURE0+i)
        gl.bindTexture(gl.TEXTURE_2D,textures[i])
      }
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
  }
  // Send at most one frame at a time. A busy worker needs only the latest
  // viewport, never the history of scroll positions it missed.
  let worker=null,busy=false,pending=null
  function submit(state,pixels){
    if(busy){pending={state,pixels};return}
    busy=true
    worker.postMessage({state,pixels})
  }
  function initLocal(buffer){
    if(worker){
      worker.terminate()
      worker=null
      pending=null
      const fresh=canvas.cloneNode(false)
      canvas.replaceWith(fresh)
      canvas=fresh
    }
    mesh=Illustrations.build(new Float32Array(buffer))
    function init(){
      lost=false
      let gl
      try{
        gl=canvas.getContext('webgl2',settings)
        if(gl)render=webgl(gl,mesh,paper)
      }catch(error){console.warn(error)}
      if(!render){
        if(gl){
          const fresh=canvas.cloneNode(false)
          canvas.replaceWith(fresh)
          canvas=fresh
        }
        render=Illustrations.fallback(canvas,mesh,paper)
      }
      schedule()
    }
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();lost=true;render=null
      document.documentElement.classList.remove('rendered')
    })
    canvas.addEventListener('webglcontextrestored',init)
    paper.onload=schedule
    paper.src='assets/paper.webp'
    init()
  }
  async function load(){
    const res=await fetch('assets/1ugh.bin')
    if(!res.ok)throw Error('Missing structure')
    const buffer=await res.arrayBuffer()
    if(buffer.byteLength!==48512*8*4)throw Error('Incomplete mesh')
    if(window.Worker&&canvas.transferControlToOffscreen){
      try{
        worker=new Worker(script)
        const surface=canvas.transferControlToOffscreen()
        worker.onerror=()=>{if(worker){render=null;initLocal(buffer)}}
        worker.onmessage=({data})=>{
          if(!worker)return
          if(data==='fallback'){render=null;initLocal(buffer);return}
          if(data==='ready'){canvas.dataset.renderer='worker';render=submit;schedule();return}
          document.documentElement.classList.add('rendered')
          busy=false
          if(pending){
            const next=pending
            pending=null
            submit(next.state,next.pixels)
          }
        }
        worker.postMessage({canvas:surface,buffer},[surface])
        return
      }catch(error){console.warn(error)}
    }
    initLocal(buffer)
  }
  preview.addEventListener('load',schedule)
  load().catch(error=>console.warn(error))
})()
