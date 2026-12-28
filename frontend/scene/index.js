// 회계법인 메인 화면: 흩어진 숫자가 흐르다가 재무제표, 저울, 그래프, 달력으로 맞춰진다.
import {makeShapes,GLYPHS,INK,RED} from './shapes.js'

const MAX_PIXELS=8e6,REST=14,CELL=128,FONT=104,COLUMNS=8,ROWS=4 // REST: 손대지 않으면 멈추는 시간(초)
const COLORS=[[.09,.075,.04],[.85,.17,.07],[1,1,1]]
const root=document.documentElement,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const HEAD='#version 300 es\nprecision highp float;\n'
const DIGIT_V=HEAD+`
layout(location=0) in vec4 aAt;layout(location=1) in vec4 aLook;
uniform vec2 uSize;uniform float uRatio,uClear;flat out vec4 vLook;out vec3 vColor;out float vA;
uniform vec3 uColors[3];
void main(){
 // 제자리에 멈춘 숫자는 픽셀 눈금에 맞춰 또렷하게 그린다.
 float size=aAt.z*uRatio*${(CELL/FONT).toFixed(4)};vec2 p=aAt.xy*uRatio;
 if(abs(aAt.w)<.01){size=floor(size*.5+.5)*2.;p=floor(p+.5);}
 p/=uSize*uRatio;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
 gl_PointSize=size;
 vLook=vec4(mod(aLook.x,${COLUMNS}.),floor(aLook.x/${COLUMNS}.),cos(aAt.w),sin(aAt.w));
 vColor=uColors[int(aLook.y)];vA=mix(.1,1.,smoothstep(uClear-60.,uClear+10.,aAt.x));
}`
const DIGIT_F=HEAD+`
flat in vec4 vLook;in vec3 vColor;in float vA;uniform sampler2D uAtlas;out vec4 frag;
void main(){
 vec2 p=gl_PointCoord-.5;p=vec2(p.x*vLook.z+p.y*vLook.w,-p.x*vLook.w+p.y*vLook.z);
 if(max(abs(p.x),abs(p.y))>.49)discard;
 float a=texture(uAtlas,(vLook.xy+p+.5)/vec2(${COLUMNS}.,${ROWS}.),-.7).a*vA;frag=vec4(vColor*a,a);
}`
const BOX_V=HEAD+`layout(location=0) in vec2 aAt;uniform vec4 uBox;uniform vec2 uSize;void main(){vec2 p=uBox.xy+aAt*uBox.zw;gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`
const BOX_F=HEAD+`uniform vec4 uColor;out vec4 frag;void main(){frag=vec4(uColor.rgb*uColor.a,uColor.a);}`

function program(gl,vertex,fragment){
 const p=gl.createProgram()
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(p,s)}
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join())
 return {p,at:name=>gl.getUniformLocation(p,name)}
}
function atlas(gl){
 const c=document.createElement('canvas');c.width=CELL*COLUMNS;c.height=CELL*ROWS
 const ctx=c.getContext('2d');ctx.font=`500 ${FONT}px "DM Mono", Consolas, monospace`;ctx.textAlign='center';ctx.textBaseline='middle'
 ;[...GLYPHS].forEach((ch,i)=>ctx.fillText(ch,(i%COLUMNS+.5)*CELL,((i/COLUMNS|0)+.54)*CELL))
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}

async function start(){
 const canvas=document.querySelector('#scene'),stage=document.querySelector('#stage'),gl=canvas.getContext('webgl2',{alpha:true,antialias:false})
 if(!gl)throw Error('WebGL2를 쓸 수 없습니다')
 await Promise.race([document.fonts.load('500 52px "DM Mono"','0123'),new Promise(done=>setTimeout(done,1500))]).catch(error=>console.error(error))
 const digit=program(gl,DIGIT_V,DIGIT_F),box=program(gl,BOX_V,BOX_F)
 atlas(gl)
 const u=Object.fromEntries(['uSize','uRatio','uClear','uColors'].map(n=>[n,digit.at(n)])),b=Object.fromEntries(['uBox','uSize','uColor'].map(n=>[n,box.at(n)]))
 const due={}
 try{for(const {fields} of JSON.parse(document.querySelector('#site-data').textContent).boards.calendar??[]){const day=parseInt(fields.due,10);if(day)due[Number(fields.month)-1]=day}}catch(error){console.error(error)}

 let size={w:1,h:1},area={x:0,y:0,w:1,h:1},shapes=[],count=0,ratio=1,detail=1,clear=0
 let at,look,vel,seed,goal,mark // 점마다: 위치·크기·기울기 / 글자·색 / 속도 / 난수 / 도착 여부
 let current=0,since=0,clock=0,last=0,touched=0,running=false,visible=true,frames=[]
 const hand={x:-999,y:-999,down:0}
 const quad=gl.createVertexArray(),dots=gl.createVertexArray(),atBuffer=gl.createBuffer(),lookBuffer=gl.createBuffer()
 gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.bindVertexArray(dots);[atBuffer,lookBuffer].forEach((buffer,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,0,0)})
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)

 function measure(){
  const host=canvas.getBoundingClientRect(),r=stage.getBoundingClientRect(),before=area
  size={w:canvas.clientWidth||1,h:canvas.clientHeight||1};area={x:r.left-host.left,y:r.top-host.top,w:r.width,h:Math.min(r.height,innerHeight*.8)}
  ratio=Math.max(Math.min(devicePixelRatio,1),Math.min(devicePixelRatio,2,Math.sqrt(MAX_PIXELS/(size.w*size.h)))*detail) // 글자가 흐려지지 않게 화면 픽셀보다 낮추지 않는다
  canvas.width=Math.round(size.w*ratio);canvas.height=Math.round(size.h*ratio)
  clear=area.x>200?area.x-20:-100
  if(!count||Math.abs(before.w-area.w)>1||Math.abs(before.h-area.h)>1){
   shapes=makeShapes(area,due)
   const need=Math.max(...shapes.map(s=>s.points.length))
   if(need!==count){
    count=need;at=new Float32Array(count*4);look=new Float32Array(count*4);vel=new Float32Array(count*3);seed=new Float32Array(count).map(Math.random);goal=new Uint8Array(count)
    for(let i=0;i<count;i++){at.set([area.x+Math.random()*area.w,area.y+Math.random()*area.h,12+seed[i]*22,Math.random()*6],i*4);look.set([Math.random()*10|0,INK],i*4)}
    gl.bindBuffer(gl.ARRAY_BUFFER,atBuffer);gl.bufferData(gl.ARRAY_BUFFER,at,gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,lookBuffer);gl.bufferData(gl.ARRAY_BUFFER,look,gl.DYNAMIC_DRAW)
    since=clock+1.1
   }
   goal.fill(0)
  }
  wake()
 }
 function wake(){touched=clock;if(!running&&visible){running=true;last=performance.now();requestAnimationFrame(frame)}}
 function burst(x,y,force){
  for(let i=0;i<count;i++){
   const dx=at[i*4]-x,dy=at[i*4+1]-y,d=Math.hypot(dx,dy)+30,push=force*(.5+seed[i])*Math.exp(-d/420)
   vel[i*3]+=dx/d*push;vel[i*3+1]+=dy/d*push;vel[i*3+2]+=(seed[i]-.5)*20;goal[i]=0
  }
 }

 function advance(dt){
  const {points,fixes,scan,balance}=shapes[current],t=clock-since
  // 저울은 흔들리다 수평을 찾는다.
  const tilt=balance?.2*Math.cos(t*1.9)*Math.exp(-Math.max(0,t-1)*.42)*clamp(t,0,1)+.012*Math.sin(clock*.9):0,ct=Math.cos(tilt),st=Math.sin(tilt)
  const line=scan?scan.from+(scan.to-scan.from)*clamp((t-2)/2.6,0,1):0
  for(let i=0;i<count;i++){
   const p=points[i%points.length],spare=i>=points.length,a=i*4,v=i*3,k=seed[i]
   let tx=p[0],ty=p[1]
   if(balance&&p[6]){
    const pivot=p[6]===1?null:(p[6]===2?-1:1)*balance.arm
    if(pivot===null){const dx=tx-balance.cx,dy=ty-balance.top;tx=balance.cx+dx*ct-dy*st;ty=balance.top+dx*st+dy*ct}
    else{tx+=pivot*(ct-1);ty+=pivot*st}
   }
   tx+=area.x;ty+=area.y
   const go=t-p[5]*.9-k*.25
   let ax,ay,big=spare?0:p[2],turn
   if(go<0){
    // 아직 차례가 아닌 숫자는 물처럼 흐른다.
    const x=at[a],y=at[a+1],flow=Math.sin(x*.006+clock*.5)+Math.cos(y*.008-clock*.4)
    ax=Math.cos(flow*2.2+k)*150-vel[v]*1.4+(area.x+area.w/2-x)*.25;ay=Math.sin(flow*2.2+k)*150-vel[v+1]*1.4+(area.y+area.h/2-y)*.35
    big=12+k*22;turn=at[a+3]+(k-.5)*dt*3
   }else{
    const stiff=Math.min(1,go*1.6)*(58+k*26),drag=11
    ax=(tx-at[a])*stiff-vel[v]*drag;ay=(ty-at[a+1])*stiff-vel[v+1]*drag
    turn=at[a+3]*(1-Math.min(1,dt*7))
   }
   const hx=at[a]-hand.x,hy=at[a+1]-hand.y,hd=hx*hx+hy*hy
   if(hd<12100){const d=Math.sqrt(hd)+1,f=(110-d)*62/d;ax+=hx*f-hy*f*.35;ay+=hy*f+hx*f*.35;turn+=(k-.5)*dt*9}
   vel[v]+=ax*dt;vel[v+1]+=ay*dt;vel[v+2]*=1-Math.min(1,dt*2.5)
   at[a]+=vel[v]*dt;at[a+1]+=vel[v+1]*dt;at[a+2]+=(big-at[a+2])*Math.min(1,dt*6);at[a+3]=turn+vel[v+2]*dt
   // 움직이는 동안 숫자가 계속 바뀌고, 제자리에 오면 멈춘다.
   const near=go>0&&Math.abs(tx-at[a])+Math.abs(ty-at[a+1])<9
   if(near){if(!goal[i]){goal[i]=1;look[a]=p[3];look[a+1]=p[4]}}
   else{goal[i]=0;if(Math.random()<dt*9){look[a]=Math.random()*10|0;look[a+1]=INK}}
  }
  if(fixes)for(const f of fixes)if(goal[f.at]){const done=line>f.y;look[f.at*4]=done?f.good:points[f.at][3];look[f.at*4+1]=done?INK:RED}
 }

 function draw(){
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
  const {scan,marks}=shapes[current],t=clock-since
  gl.useProgram(box.p);gl.bindVertexArray(quad);gl.uniform2f(b.uSize,size.w,size.h)
  const fill=(x,y,w,h,[r,g,l],alpha)=>{gl.uniform4f(b.uBox,area.x+x,area.y+y,w,h);gl.uniform4f(b.uColor,r,g,l,alpha);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  if(scan&&t>1.8&&t<4.9){const y=scan.from+(scan.to-scan.from)*clamp((t-2)/2.6,0,1);fill(0,scan.from,area.w,y-scan.from,COLORS[2],.28*clamp((4.9-t)/.4,0,1));fill(0,y-scan.height/2,area.w,scan.height,COLORS[2],.95*clamp((t-1.8)/.2,0,1)*clamp((4.9-t)/.3,0,1))}
  if(marks)marks.forEach(([x,y,s],i)=>{const k=clamp((t-1.5-i*.07)*4,0,1);if(k>0)fill(x-s*k/2,y-s*k/2,s*k,s*k,COLORS[RED],1)})
  gl.useProgram(digit.p);gl.bindVertexArray(dots)
  gl.bindBuffer(gl.ARRAY_BUFFER,atBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,at);gl.bindBuffer(gl.ARRAY_BUFFER,lookBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,look)
  gl.uniform2f(u.uSize,size.w,size.h);gl.uniform1f(u.uRatio,ratio);gl.uniform1f(u.uClear,clear);gl.uniform3fv(u.uColors,COLORS.flat())
  gl.drawArrays(gl.POINTS,0,count)
 }
 function frame(time){
  if(!visible){running=false;return}
  const dt=clamp((time-last)/1000,.001,.033);last=time;clock+=dt
  tune(dt);advance(dt);draw()
  if(clock-touched>REST){running=false;return}
  requestAnimationFrame(frame)
 }
 // 느린 기기에서는 해상도를 낮춘다.
 function tune(dt){
  if(!frames)return
  frames.push(dt)
  if(frames.length<60)return
  const usual=frames.slice(15).sort((x,y)=>x-y)[(frames.length-15)>>1]
  if(usual<.024||detail<.6){frames=null;return}
  detail*=.72;frames=[];measure()
 }

 addEventListener('shape',({detail:index})=>{
  if(!shapes[index])return
  burst(area.x+area.w/2,area.y+area.h/2,900);current=index;since=clock+.35;wake()
 })
 const point=event=>{const r=canvas.getBoundingClientRect();return [event.clientX-r.left,event.clientY-r.top]}
 stage.addEventListener('pointermove',event=>{[hand.x,hand.y]=point(event);wake()})
 const away=()=>{hand.x=hand.y=-999}
 stage.addEventListener('pointerleave',away);stage.addEventListener('pointercancel',away);stage.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')away()})
 stage.addEventListener('click',event=>{const [x,y]=point(event);burst(x,y,2600);since=clock+.45;wake()})
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();visible=false;root.classList.remove('live')})
 new ResizeObserver(measure).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()}).observe(canvas)
 measure()
}
if(root.classList.contains('live'))start().catch(error=>{console.error(error);root.classList.remove('live')})
