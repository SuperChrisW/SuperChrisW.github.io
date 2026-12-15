// One shared orthographic camera for the solid mesh, surface grains and
// projected vector art. Frame textures contain premultiplied colour.
const ProteinShaders = {
  model: `#version 300 es
  precision highp float;
  precision highp int;
  layout(location=0) in vec3 pos;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 meta;
  layout(location=3) in float grainSize;
  uniform vec2 size;
  uniform vec4 pose[2];
  uniform float density;
  uniform int style;
  out vec3 N;
  out vec3 xyz;
  out float ao;
  out float part;
  out float depth;

  void main(){
    vec4 t=pose[int(meta.y)];
    float c=cos(t.w),s=sin(t.w);
    mat3 turn=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
    vec3 p=turn*pos;
    vec2 screen=t.xy+vec2(p.x,-p.y)*t.z;
    gl_Position=vec4((2.*screen/size-1.)*vec2(1.,-1.),-p.z,1.);
    gl_PointSize=clamp(grainSize*density*(1.08+p.z*.46),1.,4.5);
    N=turn*normal;
    part=meta.y;
    depth=p.z;
    ao=meta.x;
    xyz=pos;

  }`,
  surface: `#version 300 es
  precision highp float;
  precision highp int;
  in vec3 N;
  in vec3 xyz;
  in float ao;
  in float part;
  in float depth;

  uniform int style;
  uniform sampler2D material;
  out vec4 color;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float band(float x, float width){
    float d=x/width;
    return 1./(1.+d*d);
  }
  void main(){
    if(style==1){
      float f=length(gl_PointCoord-.5);
      float opacity=(1.-smoothstep(.27,.51,f))*clamp(.38+depth*.72+ao*.32,.2,.92);
      vec3 pigment=mix(vec3(.18,.95,.93),vec3(.62,.58,1.),part);
      pigment=mix(pigment,vec3(.95,1.,1.),smoothstep(.56,.97,ao)*.93);
      color=vec4(pigment*opacity,opacity);
      return;
    }
    vec3 n=normalize(N);
    if(n.z<0.) n=-n;
    float visibility=clamp(.22+ao*.93+depth*.34,.34,1.17);
    if(style==4){
      vec2 uv=xyz.xy*vec2(1.,-1.)+vec2(.53,.46)*xyz.z+.5;
      vec3 cutout=texture(material,uv*.71).rgb;
      float tear=hash(floor(gl_FragCoord.xy*.56));
      float edge=smoothstep(.02,.21,n.z+tear*.09);
      vec3 wash=mix(vec3(.54,1.,.87),vec3(1.,.64,.58),part);
      float ink=step(.76,fract(xyz.z*5.+xyz.x*2.));
      vec3 pigment=mix(cutout,wash,.46*ink);
      pigment=mix(vec3(.98,.93,.82),pigment,edge);
      color=vec4(pigment*(.62+.32*visibility+.08*tear),1.);
      return;
    }
    // Keep the contact chapter's low-resolution, limited palette lighting.
    if(style==5){
      vec3 ink=mix(vec3(.016,.87,.8),vec3(.62,.52,1.),part);
      float key=dot(n,normalize(vec3(-.48,.74,.54)));
      float t=.23+.92*smoothstep(-.66,.94,key);
      color=vec4((t*ink+.31*pow(1.-n.z,2.))*visibility,1.);
      return;
    }
    // Soft spectral shifts along the fold, keeping a cool/warm distinction.
    float hue=smoothstep(-.32,.32,xyz.x*.71+xyz.y*.48-xyz.z*.18);
    vec3 aqua=mix(vec3(.09,.60,.99),vec3(.05,.94,.82),smoothstep(.03,.57,hue));
    aqua=mix(aqua,vec3(.88,1.,.54),smoothstep(.59,.97,hue));
    vec3 iris=mix(vec3(.41,.34,1.),vec3(.88,.49,.99),smoothstep(-.30,.12,xyz.x));
    iris=mix(iris,vec3(1.,.35,.61),smoothstep(.025,.26,xyz.x));
    vec3 dye=mix(aqua,iris,part);
    vec3 eye=vec3(0.,0.,1.);
    vec3 R=reflect(-eye,n);
    vec3 T=refract(-eye,n,1./1.46);
    float fresnel=.035+.965*pow(1.-clamp(n.z,0.,1.),4.);
    float key=dot(n,normalize(vec3(-.41,.62,.66)));
    float strip=R.y+.45*R.x+.11*R.z;
    float rough=pow(1.-clamp(visibility,0.,1.),2.);
    float sky=smoothstep(-1.,.88,key);
    vec3 wash=mix(dye*dye,vec3(1.),.15+.24*sky);
    if(style==6){
      // Far depth pass used as the refracted environment of the front pass.
      color=vec4((.36+.58*sky)*wash*visibility+vec3(.18,.24,.33)*fresnel,1.);
      return;
    }
    vec2 resolution=vec2(textureSize(material,0));
    vec2 ray=gl_FragCoord.xy/resolution;
    vec2 shift=T.xy*vec2(resolution.y/resolution.x,1.)*(.048+.024*abs(T.z));
    vec4 inner=texture(material,ray+shift);
    inner.r=texture(material,ray+shift*1.052).r;
    inner.b=texture(material,ray+shift*.94).b;
    float softbox=band(strip-.68,.235)+.42*band(R.x+.72+.22*R.y,.15);
    float sliver=band(strip-.70,.034)+band(strip+.82,.021)*.72
       +band(R.x+.73+.22*R.y,.022)*.58;
    float inside=band(R.y+.13-.51*R.x,.08);
    float edge=pow(1.-clamp(n.z,0.,1.),1.82);
    float depthShade=clamp(.80+depth*.64,.43,1.10);
    vec3 transmitted=mix(dye*.17,inner.rgb,inner.a);
    vec3 base=mix(wash*(.25+.56*sky),transmitted,.42);
    base*=.5+visibility*.54;
    base+=dye*(inside*.26+.11)+dye*dye*.115;
    vec3 reflected=vec3(.90,.97,1.)*(.48*softbox+.53*sliver);
    reflected+=mix(dye,vec3(.91,1.,1.),.51)*(.42*edge+.58*fresnel);
    float frost=pow(max(dot(n,normalize(vec3(-.36,.43,.86))),0.),12.);
    vec3 glass=(base+vec3(.83,.95,1.)*.39*frost)*depthShade
          +reflected*(.86-.38*rough)*(.55+.47*visibility);
    float alpha=clamp(.76+edge*.18+softbox*.15+sliver*.32,.71,1.);
    color=vec4(min(glass,vec3(1.))*alpha,alpha);
  }`,
  vertex: `#version 300 es
  out vec2 uv;
  void main(){
    uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0.,1.);
  }`,
  finish: `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 uv;
  out vec4 color;
  uniform sampler2D above,below;
  uniform vec2 size;
  uniform float boundary, split, softness, graphMix, mobile, safeWidth;
  uniform vec3 heroBox;
  uniform vec2 gap;
  uniform int scene;
  vec4 pixelated(sampler2D src,vec2 p){
    vec2 grid=round(size/max(2.,floor(size.x/320.)));
    vec2 cell=floor(p*grid);
    vec2 st=(cell+.5)/grid;
    vec4 x=texture(src,st);
    if(x.a<.3)return vec4(0.);
    float light=dot(x.rgb,vec3(.26,.62,.12))+.065*mod(cell.x+cell.y,2.);
    vec3 a,b,c,d;
    if(p.x<.5){
      a=vec3(.03,.19,.28);b=vec3(.04,.52,.54);c=vec3(.17,.87,.78);d=vec3(.78,1.,.88);
    }else{
      a=vec3(.17,.14,.35);b=vec3(.39,.33,.71);c=vec3(.72,.64,1.);d=vec3(1.,.89,.81);
    }
    vec3 ink=light<.25?a:light<.46?b:light<.69?c:d;
    float inside=min(min(texture(src,st+vec2(1.,0.)/grid).a,texture(src,st-vec2(1.,0.)/grid).a),
                     min(texture(src,st+vec2(0.,1.)/grid).a,texture(src,st-vec2(0.,1.)/grid).a));
    if(inside<.3)ink=mix(ink,a,.68);
    return vec4(ink,1.);
  }
  vec4 sampleStyle(sampler2D src,vec2 p,int phase,float blur){
    if(phase==5)return pixelated(src,p);
    vec4 result=texture(src,p);
    if(blur>.08){
      vec2 d=vec2(blur)/size;
      vec4 soft=texture(src,p+d)+texture(src,p-d)+texture(src,p+d*vec2(-1.,1.))+texture(src,p+d*vec2(1.,-1.));
      result=mix(result,soft*.25,.58);
    }
    return result;
  }
  vec4 refractStyle(sampler2D src,vec2 p,int id,float blur,float dispersion){
    vec4 g=sampleStyle(src,p,id,blur);
    if(abs(dispersion)<.1)return g;
    vec2 offset=dispersion*vec2(.7,1.)/size;
    vec4 r=sampleStyle(src,p+offset,id,0.);
    vec4 b=sampleStyle(src,p-offset,id,0.);
    return vec4(r.r,g.g,b.b,max(g.a,max(r.a,b.a)));
  }
  void main(){
    float u=uv.x;
    float v=1.-uv.y;
    float edge=abs(u-.5)*2.;
    // Outside the lens avoid expensive distortion and RGB taps. The
    // middle is empty once the chains have moved into the side gutters.
    if(boundary>1.4 && split==1. && mobile<.5 && edge<.24){
      color=vec4(0.);
      return;
    }
    // No boundary in view: skip the second sampler and all lens math.
    if(boundary>1.4){
      float blur=softness*(.45+.6*(1.-edge))*(mobile>.5?.4:1.);
      vec4 base=sampleStyle(above,uv,scene,blur);
      if(graphMix>0.)base=mix(base,sampleStyle(below,uv,2,blur),graphMix);
      float light=1.-split*(.095+.18*softness);
      float safe=smoothstep(safeWidth-.025,safeWidth+.13,edge);
      if(scene==5)safe=smoothstep(.33,.58,edge);
      float alpha=mix(1.,mix(.045,light,safe),split);
      if(mobile>.5){
        float band=smoothstep(gap.x-.025,gap.x+.062,v)*(1.-smoothstep(gap.y-.062,gap.y+.025,v));
        alpha=mix(1.,mix(.065,.94,band),split);
      }
      if(scene==4)alpha*=1.-(u<.5?(mobile>.5?.27:.78*smoothstep(.38,.70,v)):.22);
      if(heroBox.y>-.1){
        float vertical=smoothstep(heroBox.x-.09,heroBox.x+.024,v)*(1.-smoothstep(heroBox.y-.065,heroBox.y+.1,v));
        alpha*=1.-.89*vertical*(1.-smoothstep(heroBox.z-.08,heroBox.z+.03,u));
      }
      if(scene==0){
        float side=mobile>.5?1.-smoothstep(heroBox.x-.065,heroBox.x+.024,v):smoothstep(.412,.575,u);
        alpha*=mix(smoothstep(.028,.185,v)*side,1.,split);
      }
      color=base*alpha;
      return;
    }
    float wave=.034*sin(6.8*u-.86)+.018*cos(12.4*u)-.072*(u-.5);
    wave+=.027*sin(24.*u+boundary*4.)*edge;
    if(mobile>.5)wave*=.42;
    float d=(boundary+wave-v)*size.y;
    if(boundary>1.4)d=3000.;
    float thickness=clamp(size.y*(mobile>.5?.039:.072),18.,75.);
    float z=d/thickness;
    float lens=exp(-abs(z)*1.86);
    float hot=exp(-z*z*8.);
    float bulge=sin(19.*u+boundary*5.);
    float strength=lens*(.16+.84*smoothstep(.14,.74,edge));
    vec2 offset=vec2(thickness*.56*bulge*strength,
                   -d*.82*exp(-abs(z)*.9)+thickness*.23*strength);
    vec2 p=uv+offset/size;
    float level=smoothstep(-1.2,1.2,d);
    float blur=softness*(1.-hot)*(.45+.6*(1.-edge))*(mobile>.5?.4:1.);
    float fringe=strength*4.;
    vec4 surf=vec4(0.);
    if(level>0.)surf=level*refractStyle(above,p,scene,blur,fringe);
    if(level<1.){
      vec4 incoming=refractStyle(below,p,scene+1,blur,fringe);
      surf+=(1.-level)*incoming;
    }
    // In the first passage the glass fold crosses directly to a graph.
    // The graph diffuses into the point field as the About section settles.
    if(graphMix>0.)surf=mix(surf,sampleStyle(below,uv,2,blur),graphMix);
    float light=1.-split*(.095+.18*softness);
    float safe=smoothstep(safeWidth-.025,safeWidth+.13,edge);
    if(scene>=4)safe=mix(safe,smoothstep(.33,.58,edge),scene==5?1.:1.-level);
    float attenuation=mix(1.,mix(.045,light,safe),split);
    if(mobile>.5){
      float clearBand=smoothstep(gap.x-.025,gap.x+.062,v)*(1.-smoothstep(gap.y-.062,gap.y+.025,v));
      attenuation=mix(1.,mix(.065,.94,clearBand),split);
    }
    // Alternate strips of paper in front and behind the printed fold.
    float collage=scene==4?level:(scene==3?1.-level:0.);
    float overlap=mobile>.5?.27:.78*smoothstep(.38,.70,v);
    attenuation*=1.-collage*(u<.5?overlap:.22);
    if(heroBox.y>-.1){
      float vertical=smoothstep(heroBox.x-.09,heroBox.x,v)*(1.-smoothstep(heroBox.y,heroBox.y+.1,v));
      float horizontal=1.-smoothstep(heroBox.z-.08,heroBox.z+.03,u);
      attenuation*=1.-.89*vertical*horizontal;
    }
    if(scene==0){
      // Let the macro shot bleed off the right, keeping the title and nav crisp.
      float header=smoothstep(.028,.185,v);
      float side=mobile>.5?1.:smoothstep(.412,.575,u);
      float copyFade=mobile>.5?(1.-smoothstep(heroBox.x-.065,heroBox.x+.024,v)):1.;
      attenuation*=mix(header*side*copyFade,1.,split);
    }
    surf*=attenuation;
    float caustic=exp(-abs(d)*1.38)+.2*exp(-abs(d)*.25);
    float focus=smoothstep(.16,.92,edge);
    float accent=(.041+.63*focus+.46*surf.a)*min(1.,attenuation*2.5);
    float gloss=clamp(caustic*accent+strength*(.067+.38*surf.a),0.,1.);
    vec3 ice=mix(vec3(.28,.61,1.),vec3(1.),hot);
    surf.rgb=surf.rgb*(1.-gloss)+ice*gloss;
    surf.a=surf.a+(1.-surf.a)*gloss;
    color=surf;
  }`
}
