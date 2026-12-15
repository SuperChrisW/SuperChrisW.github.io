// Cache the six static backdrops at a bounded pixel density.
const Scenery=(()=>{
  const stage=document.querySelector('#scenery')
  const layers=Array.from({length:6},()=>{
    const frame=document.createElement('div')
    frame.innerHTML='<canvas></canvas><div class="cutouts"><i></i><i></i></div>'
    frame.hidden=true
    stage.append(frame)
    return {frame,canvas:frame.firstChild,paper:frame.lastChild}
  })
  const {sin,cos,PI,abs}=Math
  function draw(layer,n,{w,h,safeWidth,mobile}){
    const {canvas,frame,paper}=layer
    layer.n=n
    frame.dataset.scene=n
    paper.hidden=n!==4
    const margin=mobile?.37*w:w*(1-safeWidth)/2
    const d=Math.min(1.35,devicePixelRatio,Math.sqrt(980000/(w*h)))
    canvas.width=Math.round(w*d)
    canvas.height=Math.round(h*d*1.14)
    const c=canvas.getContext('2d')
    c.setTransform(canvas.width/w,0,0,canvas.height/(h*1.14),0,canvas.height*.07/1.14)
    let seed=2603+n*71
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const normal=()=>(random()+random()+random()+random()-2)*1.73
    function fog(x,y,r,color,alpha){
      const g=c.createRadialGradient(x*w,y*h,0,x*w,y*h,r)
      g.addColorStop(0,color);g.addColorStop(1,color+'00')
      c.globalAlpha=alpha;c.fillStyle=g
      c.fillRect(x*w-r,y*h-r,2*r,2*r)
    }
    function line(x,y,X,Y,color,a,width=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
      c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=a;c.stroke()
    }
    function circle(x,y,r,color,alpha,width=0){
      c.beginPath();c.arc(x,y,r,0,2*PI);c.globalAlpha=alpha
      if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
      else{c.fillStyle=color;c.fill()}
    }
    const cool='#86eeff',violet='#b2a4ff',warm='#fff6d9'
    function stars(count,brightness){
      for(let i=0;i<count;i++){
        const x=random(),y=random()*1.14-.07
        const color=[cool,violet,warm][i%3]
        const a=(.12+.88*random()**3)*brightness
        const r=.36+random()**7*.83
        circle(x*w,y*h,r,color,a)
        if(i%31===0){
          fog(x,y,18,color,a*.27)
          line(x*w-4,y*h,x*w+4,y*h,color,a*.7,.8)
          line(x*w,y*h-6,x*w,y*h+6,color,a*.75,.8)
        }
      }
    }
    const size=Math.min(w,h)
    if(n===0){
      fog(.79,.47,.50*size,'#4e97ff',.17)
      fog(.91,.17,.34*size,'#63ead1',.11)
      stars(w*.16,.59)
      // Off-axis arcs behind the glass, like reflections in a lens.
      c.translate(.88*w,.55*h);c.rotate(-.82)
      c.scale(1,.49)
      for(let i=0;i<3;i++)circle(0,0,size*(.59+i*.041),i?cool:violet,i?.11:.21,1.2)
    }
    if(n===1){
      fog(.04,.28,size*.56,'#136c8d',.29)
      fog(.93,.62,size*.71,'#6546bb',.27)
      stars(w*.95,.81)
      // Dust filaments have a bright core, an uneven fringe and outliers.
      for(let j=0;j<7;j++){
        const right=j%2
        const color=right?violet:cool
        const count=Math.min(4200,w*3.4)
        for(let i=0;i<count;i++){
          const t=random(), phase=j*1.97
          const spread=(.008+.028*(1+sin(t*13+phase)))*(i%6?1:2.7)
          const r=.02+.22*t+.12*cos(t*4+phase)+.048*sin(t*11+phase)+normal()*spread
          const x=right?1-r:r
          const y=1.18*t-.09+.047*sin(13*t+phase)+normal()*spread
          const safety=mobile?.64:r>.23?.38:1
          c.fillStyle=i%4?color:warm
          c.globalAlpha=safety*(.055+random()**2*.38)
          const px=.55+random()**3*1.09
          c.fillRect(w*x,h*y,px,px)
        }
      }
    }
    if(n===2){
      fog(.06,.6,.59*size,'#086573',.32)
      fog(.98,.38,.63*size,'#493099',.33)
      const step=Math.max(24,size*.049)
      c.fillStyle=cool
      for(let i=0;i<w;i+=step)for(let j=0;j<h*1.09;j+=step){
        c.globalAlpha=.047+.23*Math.pow(abs(i/w-.5)*2,2)
        c.fillRect(i,j,1.8,1.8)
      }
      // Faint coarse graphs sit well behind the fine residue graph.
      for(const side of [0,1]){
        const color=side?violet:cool
        const points=Array.from({length:33},()=>[w*side+(side?-1:1)*margin*random()*1.36,(random()*1.16-.08)*h])
        for(const [x,y] of points){
          const near=points.filter(([a,b])=>a!==x).sort(([a,b],[p,q])=>(a-x)**2+(b-y)**2-(p-x)**2-(q-y)**2)
          for(const [a,b] of near.slice(0,3))if(a>x)line(x,y,a,b,color,.17)
          const r=random()*5+2
          circle(x,y,r,color,.17)
          if(r>5.6)circle(x,y,r+5,color,.22,1.2)
          else if(r<3.4){
            line(x-6,y,x+6,y,color,.38);line(x,y-6,x,y+6,color,.38)
          }
        }
      }
    }
    if(n===3){
      const red='#ff5540',yellow='#ffc62d',blue='#3964fb'
      const r=Math.min(margin*.84,.269*h)
      fog(0,.35,size*.57,'#292f79',.3)
      fog(1,.86,size*.61,'#492036',.32)
      circle(.045*w,.14*h,r*.79,blue,.26)
      circle(.045*w,.14*h,r*.93,warm,.24,1)
      circle(.045*w,.14*h,r*1.04,warm,.17,1)
      circle(w-r*.18,h*.87,r*.81,red,.28)
      circle(w-r*.18,h*.87,r*.96,yellow,.41,1)
      circle(w-r*.18,h*.87,r*1.27,warm,.2,1)
      c.globalAlpha=.24;c.fillStyle=yellow
      c.beginPath();c.moveTo(w,h*.15);c.lineTo(w-r,h*.15);c.lineTo(w,h*.15+.68*r);c.fill()
      for(let i=0;i<9;i++){
        const t=r*.064*i
        line(-5,.91*h-t,r*.77,.91*h-t-r*.77,warm,.28,1.5)
        line(w-r*.91+t,.40*h,w+t,.40*h-r*.91,blue,.38,1.5)
      }
      line(0,.91*h,r*1.04,.91*h,yellow,.52,2)
      line(r*.38,h*1.07,r*.38,h*.65,red,.47,2)
      circle(r*.38,h*.91,r*.093,yellow,.74)
      for(let i=0;i<7;i++)for(let j=0;j<4;j++)
        circle(w-r*1.09+i*12,.72*h+j*12,1.9,warm,.28)
    }
    if(n===4){
      fog(.025,.8,size*.57,'#216363',.41)
      fog(.98,.34,size*.58,'#7b4834',.34)
      const mw=Math.min(margin*1.1,h*.47)
      paper.style.setProperty('--paper',mw+'px')
      for(let s=0;s<2;s++){
        const x=s?w+.13*mw:-.13*mw
        const y=h*(s?.71:.21)
        const color=s?'#ee997e':'#81ddcb'
        c.save();c.translate(x,y);c.rotate(s?.22:-.25)
        c.fillStyle=color;c.globalAlpha=.15
        c.beginPath();c.moveTo(-mw,-mw*.13)
        for(let j=0;j<=80;j++)c.lineTo(-mw+j*mw/40,mw*(.12+.05*random()))
        c.lineTo(mw,-mw*.13);c.fill()
        for(let i=-9;i<=9;i++)for(let j=0;j<12;j++)
          circle(mw*i*.049,mw*(j*.042-.31),1.5,color,.35)
        c.restore()
      }
    }
    if(n===5){
      fog(.5,1,.86*size,'#4242ac',.54)
      fog(0,.27,.7*size,'#005e85',.32)
      fog(1,.58,.5*size,'#7645ac',.25)
      const u=Math.max(2,Math.round(size/235))
      const snap=x=>Math.round(x/u)*u
      function sparkle(x,y,color,a){
        c.globalAlpha=a;c.fillStyle=color
        c.fillRect(x-2*u,y,5*u,u);c.fillRect(x,y-2*u,u,5*u)
        c.fillStyle=warm;c.fillRect(x,y,u,u)
      }
      for(let i=0;i<w*.35;i++){
        const x=snap(random()*w),y=snap((random()*1.14-.07)*h)
        if((mobile&&y>h*.43&&y<h*.91)||(!mobile&&abs(x/w-.5)<.26&&y>h*.30&&y<h*.78))continue
        if(i%22===0)sparkle(x,y,i%3?cool:violet,.65)
        else{c.globalAlpha=random()*.42+.09;c.fillStyle=i%2?cool:violet;c.fillRect(x,y,u,u)}
      }
      for(const [x,y,color,len] of [[.09,.33,cool,50],[.31,.21,violet,18],[.73,.28,cool,32],[.85,.79,violet,49],[.18,.86,cool,30],[.66,.84,warm,17]]){
        const X=snap(x*w),Y=snap((mobile&&y>.65?.90:y)*h)
        fog(X/w,Y/h,10*u,color,.26)
        for(let j=0;j<len;j++){
          c.globalAlpha=.87*(1-j/len)**1.6;c.fillStyle=color
          c.fillRect(X+2*u*j,Y-u*j,2*u,u*(j<9?2:1))
          if(j%4===0)c.fillRect(X+2*u*j,Y-u*(j+3),u,u)
        }
        sparkle(X,Y,warm,1)
      }
      // Three depths of low-resolution mountain silhouettes.
      for(let j=0;j<3;j++){
        c.fillStyle=['#383670','#181c50','#080c27'][j];c.globalAlpha=.86
        for(let x=0;x<w;x+=2*u){
          const t=x/w
          const level=.88+.049*j+.085*sin(t*PI)+.022*sin(28*t+j*9)+.008*sin(74*t-j)+.009*random()
          c.fillRect(x,snap(level*h),2*u,h*.4)
        }
      }
    }
  }
  function seam(u,boundary,mobile){
    const wave=.034*sin(6.8*u-.86)+.018*cos(12.4*u)-.072*(u-.5)+.054*sin(24*u+boundary*4)*abs(u-.5)
    return boundary+wave*(mobile?.42:1)
  }
  let lastKey=''
  function warm(state,key){
    if(!window.requestIdleCallback)return
    // Prepare dust and paper outside the first scroll across a seam.
    const queue=[1,2,3,4,5,0]
    function next(deadline){
      if(lastKey!==key||!queue.length)return
      if(deadline.timeRemaining()>8){
        const n=queue.shift(),layer=layers[n]
        if(layer.key!==key){draw(layer,n,state);layer.key=key}
      }
      if(queue.length)requestIdleCallback(next)
    }
    requestIdleCallback(next)
  }
  function render(state){
    const {w,h,scene,boundary,graphMix,mobile,tops,reduce,drift}=state
    if(!w||!h)return
    const crossing=boundary<1.4
    const line=crossing?Array.from({length:65},(_,i)=>
      (100*i/64)+'% '+(100*seam(i/64,boundary,mobile)).toFixed(3)+'%').join(','):''
    const active=[scene]
    if(crossing||graphMix)active.push(scene===0?2:scene+1)
    const key=[w,h,mobile,state.safeWidth].join('/')
    if(lastKey!==key){lastKey=key;warm(state,key)}
    for(const layer of layers)if(!layer.frame.hidden&&!active.includes(layer.n))layer.frame.hidden=true
    for(const [i,n] of active.entries()){
      const layer=layers[n]
      if(layer.n!==n||layer.key!==key){
        draw(layer,n,state);layer.key=key
      }
      const {frame,canvas,paper}=layer
      if(frame.hidden)frame.hidden=false
      const amount=graphMix?(i?graphMix:1-graphMix):1
      frame.style.opacity=amount*(mobile&&n>1?(n===4?.86:.60):1)
      frame.style.clipPath=crossing?'polygon('+line+','+(i?'100% 100%,0 100%':'100% 0,0 0')+')':'none'
      const shift=reduce?0:Math.tanh(n?tops[n-1]:-drift)
      canvas.style.transform='translateY('+Math.round(h*shift*.056)+'px)'
      if(n===4){
        paper.style.setProperty('--shift',shift*h*.12+'px')
        if(mobile){
          const y=state.pose[0].y-.1*state.pose[0].scale
          paper.style.setProperty('--center',y+'px')
          const a=Math.round(state.clearTop*h),b=Math.round(state.clearBottom*h)
          paper.style.maskImage='linear-gradient(transparent '+a+'px,black '+(a+24)+'px,black '+(b-24)+'px,transparent '+b+'px)'
          paper.style.opacity=state.clearBottom-state.clearTop>.1?1:0
        }else{
          paper.style.maskImage='';paper.style.opacity=1
        }
      }
    }
  }
  return {render,seam}
})()
