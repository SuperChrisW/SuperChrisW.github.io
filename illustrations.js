// 1UGH has two disjoint strips. Each ring has 16 vertices. The smoothed
// backbone is sampled at ten intervals per residue in the source mesh.
const Illustrations = (() => {
  const tau = 2*Math.PI
  const clamp = x => Math.min(1, Math.max(0,x))
  const ranges = [[0,2221],[2221,3032]]
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

  function build(data) {
    let seed=12845
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    const indices=[], grains=[]
    const chains=ranges.map(([start,end],chain)=>{
      const rings=[]
      for(let j=start;j<end;j++){
        let x=0,y=0,z=0,width=0
        for(let i=0;i<16;i++){
          const v=16*j+i, off=v*8
          x+=data[off]/16; y+=data[off+1]/16; z+=data[off+2]/16
          if(j+1<end){
            const next=i===15?v-15:v+1
            indices.push(v,next,v+16,next+16,next,v+16)
          }
        }
        for(let i=0;i<16;i++){
          const off=(16*j+i)*8
          width=Math.max(width,Math.hypot(data[off]-x,data[off+1]-y,data[off+2]-z))
        }
        rings.push({x,y,z,width})
      }
      const nodes=rings.filter((_,i)=>!(i%10))
      // The supplementary dashed links are illustrative spatial neighbours.
      // They are not a measured contact map or neural network predictions.
      const links=[]
      nodes.forEach((p,i)=>{
        let best=.151, id=-1
        for(let j=i+4;j<nodes.length;j++){
          let d=dist(p,nodes[j])
          if(d<best){best=d;id=j}
        }
        if(id>=0)links.push([i,id])
      })
      return {nodes,rings,links,chain}
    })
    // Stable area-weighted surface samples. Nothing is randomized per frame.
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*8,b=indices[i+1]*8,c=indices[i+2]*8
      const ax=data[b]-data[a],ay=data[b+1]-data[a+1],az=data[b+2]-data[a+2]
      const bx=data[c]-data[a],by=data[c+1]-data[a+1],bz=data[c+2]-data[a+2]
      const area=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx)*.5
      const n=Math.floor(area*52000+random())
      for(let j=0;j<n;j++){
        let u=random(),v=random()
        if(u+v>1){u=1-u;v=1-v}
        // Dense core, fuzzy perimeter and a small long-tailed scattering.
        const chance=random()
        const spray=chance<.085?.12+random()**2*.29:chance<.36?.027+random()*.081:.007+random()*.021
        for(let k=0;k<3;k++)grains.push(data[a+k]+(data[b+k]-data[a+k])*u+(data[c+k]-data[a+k])*v+spray*(random()-.5))
        grains.push(data[a+6]*(.6+.7*random()),data[a+7],.67+random()**3*1.43)
      }
    }
    return {data,indices:new Uint16Array(indices),grains:new Float32Array(grains),chains}
  }
  function projector(p){
    const c=Math.cos(p.a),s=Math.sin(p.a)
    return ({x,y,z,width})=>({
      x:p.x+(c*x+s*z)*p.scale, y:p.y-y*p.scale,
      z:z*c-x*s,width
    })
  }
  function circle(ctx,p,r,color){
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);ctx.fillStyle=color;ctx.fill()
  }
  function graph(ctx,chain,pose){
    const pts=chain.nodes.map(projector(pose))
    const purple=chain.chain
    const scale=pose.scale
    const radius=Math.max(2.5,scale*.009)
    const color=purple?['#a6a0ff','#ddd5ff','#8988ff','#fff2da','#ea9bff']:['#4de0cd','#c4fff3','#36aee7','#ffe0a0','#8bffc5']
    ctx.save()
    ctx.lineCap='round'
    ctx.lineWidth=radius*.23
    ctx.strokeStyle=purple?'#b8a9ff':'#8bdff7'
    ctx.setLineDash([radius*.63,radius*.78])
    ctx.globalAlpha=.51
    ctx.beginPath()
    for(const [a,b] of chain.links){
      ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y)
    }
    ctx.stroke();ctx.setLineDash([])
    ctx.lineWidth=radius*.35
    for(let j=1;j<pts.length;j++){
      const p=pts[j-1],q=pts[j]
      ctx.globalAlpha=clamp(.78+p.z*.43)
      ctx.strokeStyle=color[(j%8<3)?1:0]
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
    }
    // Orthographic flat discs. No lighting or ribbon geometry in this pass.
    pts.forEach((p,i)=>p.idx=i)
    pts.sort((a,b)=>a.z-b.z).forEach(p=>{
      const i=p.idx,mark=i%19===4
      const r=radius*(mark?1.38:1+.22*Math.sin(i*7.42))
      ctx.globalAlpha=clamp(.88+p.z*.35)
      circle(ctx,p,r+radius*.2,'#08142b')
      circle(ctx,p,r,color[mark?3:i%7===0?4:i%3])
      if(mark){
        ctx.strokeStyle=color[3];ctx.lineWidth=radius*.16
        ctx.beginPath();ctx.arc(p.x,p.y,r+radius*.52,0,tau);ctx.stroke()
      }
    })
    ctx.restore()
  }
  function bauhaus(ctx,chain,pose){
    const pts=chain.nodes.map(projector(pose)),u=pose.scale
    const colors=['#ff4936','#ffca32','#2366f9','#fff3d5']
    ctx.save()
    ctx.lineWidth=u*.008;ctx.lineCap='round'
    ctx.strokeStyle=colors[3];ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y)
    for(let i=1;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1]
      ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)
    }
    ctx.stroke()
    // Let projected turns determine the spacing of the screen-printed shapes.
    const group=[]
    for(let i=1;i<pts.length-2;){
      const wide=pts[i].width>.018
      group.push({...pts[i],i,wide})
      i+=wide?4:9
    }
    group.sort((a,b)=>a.z-b.z).forEach(({x,y,z,i,wide})=>{
      const a=pts[i-1],b=pts[i+2]
      ctx.save();ctx.translate(x,y)
      ctx.rotate(Math.round(Math.atan2(b.y-a.y,b.x-a.x)/(tau/8))*tau/8)
      const k=i%7,r=u*(wide?.069:.044)
      if(wide || k<3){
        ctx.fillStyle=colors[2];ctx.fillRect(-r,-.37*r,r*2,.74*r)
      }
      ctx.beginPath()
      if(k===0||k===3||k===6){
        ctx.moveTo(-r,-.68*r);ctx.lineTo(r,-.68*r);ctx.lineTo(r,r*.9)
        ctx.fillStyle=colors[0];ctx.fill()
      }else if(k===2||k===4||wide){
        ctx.arc(0,0,r,Math.PI,tau);ctx.fillStyle=colors[1];ctx.fill()
      }else{
        ctx.lineWidth=r*.28;ctx.arc(0,0,r*.76,0,tau)
        ctx.strokeStyle=colors[k===5?3:0];ctx.stroke()
      }
      ctx.restore()
    })
    ctx.restore()
  }
  // A software path for browsers without WebGL2. Use the same projection,
  // scrolled cut and flat graph. Approximate the lens with a clipped strip.
  function fallback(canvas,mesh,paper){
    const ctx=canvas.getContext('2d')
    const layer=document.createElement('canvas'),pen=layer.getContext('2d')
    const poster=document.querySelector('#preview img')
    function paintSolid(c,poses,style){
      const strips=[]
      for(const [k,chain] of mesh.chains.entries()){
        const pose=poses[k],project=projector(pose)
        let a=project(chain.rings[0])
        for(let j=5;j<chain.rings.length;j+=5){
          const b=project(chain.rings[j])
          strips.push({a,b,z:(a.z+b.z)*.5,width:pose.scale*(a.width+b.width),k})
          a=b
        }
      }
      const print=style===4&&paper.naturalWidth?c.createPattern(paper,'repeat'):null
      if(print)print.setTransform(new DOMMatrix().scale(.44))
      strips.sort((a,b)=>a.z-b.z)
      c.lineCap='round'
      for(const {a,b,z,width,k} of strips){
        const t=clamp(.51+z*.7+.27*Math.sin(Math.atan2(b.y-a.y,b.x-a.x)))
        const ramp=k?['#35316c','#635db7','#a094fb','#eee1ff']:['#0a4361','#008785','#0ed4bf','#baffeb']
        c.lineWidth=Math.max(1,width)
        c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
        c.strokeStyle=print||ramp[Math.min(3,Math.floor(t*4))]
        c.stroke()
      }
    }
    function draw(style,state){
      const {w,h,pose}=state
      const d=style===5?1/Math.max(2,Math.floor(w/320)):canvas.width/w
      const ww=Math.round(w*d),hh=Math.round(h*d)
      if(layer.width!==ww||layer.height!==hh){layer.width=ww;layer.height=hh}
      pen.setTransform(d,0,0,d,0,0)
      pen.clearRect(0,0,w+3,h+3)
      if(style===0&&state.split<.14&&poster.naturalWidth){
        const p=pose[0]
        if(state.split>0)paintSolid(pen,pose,style)
        pen.globalAlpha=1-state.split/.14
        pen.drawImage(poster,p.x-p.scale/2,p.y-p.scale/2,p.scale,p.scale)
        pen.globalAlpha=1
      }else if(style===1){
        const g=mesh.grains
        const project=pose.map(projector)
        pen.globalAlpha=.57
        for(let j=0;j<g.length;j+=18){
          const k=g[j+4]
          const p=project[k]({x:g[j],y:g[j+1],z:g[j+2]})
          pen.fillStyle=k?'#b5a0ff':'#6dfff0'
          pen.fillRect(p.x,p.y,g[j+5],g[j+5])
        }
        pen.globalAlpha=1
      }else if(style===2||style===3){
        for(const [i,chain] of mesh.chains.entries())(style===2?graph:bauhaus)(pen,chain,pose[i])
      }else paintSolid(pen,pose,style)
      ctx.imageSmoothingEnabled=style!==5
      ctx.drawImage(layer,0,0,w,h)
    }
    function shade(gradient,w,h){
      ctx.globalCompositeOperation='destination-out'
      ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
      ctx.globalCompositeOperation='source-over'
    }
    return state=>{
      const {w,h,mobile,split,boundary,graphMix,scene,safeWidth,heroBox}=state
      const d=Math.min(1.4,devicePixelRatio)
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
      }
      ctx.setTransform(d,0,0,d,0,0)
      ctx.clearRect(0,0,w,h)
      ctx.globalAlpha=1-.2*split
      if(boundary<1.4){
        const seam=new Path2D()
        for(let x=0;x<=w+4;x+=4){
          const y=h*Scenery.seam(x/w,boundary,mobile)
          seam.lineTo(x,y)
        }
        for(let i=0;i<2;i++){
          const clip=new Path2D(seam)
          clip.lineTo(w,i*h);clip.lineTo(0,i*h);clip.closePath()
          ctx.save();ctx.clip(clip)
          draw(i?(scene===0?2:scene+1):scene,state)
          ctx.restore()
        }
        ctx.save()
        ctx.strokeStyle='#c4eeff';ctx.shadowBlur=12;ctx.shadowColor='#79aeff';ctx.lineWidth=1.4
        ctx.stroke(seam);ctx.restore()
      }else{
        ctx.globalAlpha*=1-graphMix;draw(scene,state)
        if(graphMix){ctx.globalAlpha=graphMix;draw(2,state)}
      }
      if(split<1){
        ctx.globalAlpha=1-split
        const head=ctx.createLinearGradient(0,0,0,h*.18)
        head.addColorStop(0,'#000f');head.addColorStop(1,'#0000')
        shade(head,w,h)
        if(!mobile){
          const side=ctx.createLinearGradient(w*.41,0,w*.58,0)
          side.addColorStop(0,'#000f');side.addColorStop(1,'#0000')
          shade(side,w,h)
        }else{
          const limit=ctx.createLinearGradient(0,(heroBox[0]-.08)*h,0,heroBox[0]*h)
          limit.addColorStop(0,'#0000');limit.addColorStop(1,'#000f')
          shade(limit,w,h)
        }
      }
      ctx.globalAlpha=split
      if(mobile){
        const mask=ctx.createLinearGradient(0,0,0,h)
        const a=clamp(state.clearTop),b=Math.max(a,clamp(state.clearBottom))
        mask.addColorStop(a,'#000e');mask.addColorStop(Math.min(a+.04,b),'#0000')
        mask.addColorStop(Math.max(b-.04,a),'#0000');mask.addColorStop(b,'#000e')
        shade(mask,w,h)
      }else{
        const mask=ctx.createLinearGradient(0,0,w,0)
        const gap=(1-safeWidth)*.5
        mask.addColorStop(Math.max(0,gap-.09),'#0000');mask.addColorStop(gap,'#000e')
        mask.addColorStop(1-gap,'#000e');mask.addColorStop(1-gap+.09,'#0000')
        shade(mask,w,h)
      }
      if(heroBox[1]>0){
        const fade=ctx.createLinearGradient(0,(heroBox[0]-.09)*h,0,(heroBox[1]+.1)*h)
        fade.addColorStop(0,'#0000');fade.addColorStop(.14,'#000e')
        fade.addColorStop(.86,'#000e');fade.addColorStop(1,'#0000')
        ctx.globalAlpha=1
        ctx.save()
        ctx.beginPath();ctx.rect(0,0,heroBox[2]*w,h);ctx.clip()
        shade(fade,w,h)
        ctx.restore()
      }
    }
  }
  return {build,graph,bauhaus,projector,fallback}
})()
