// 숫자가 맞춰질 네 가지 모양. 점 하나는 [x, y, 글자 크기, 글자, 색, 늦게 출발하는 정도, 부위].
export const GLYPHS='0123456789,.%₩−=+'
export const INK=0,RED=1,WHITE=2
const EM=.6 // 고정폭 글자의 폭
const code=ch=>GLYPHS.indexOf(ch)
const comma=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',')
function seeded(seed){return ()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}}
function write(out,text,right,y,size,color=INK,delay=0,part=0){
 [...text].forEach((ch,i)=>{if(code(ch)>=0)out.push([right-(text.length-i-.5)*size*EM,y,size,code(ch),color,delay,part])})
}

// 1. 재무제표: 줄마다 더한 값이 아래 합계와 실제로 맞는다. 틀린 숫자는 확인 줄이 지나가면 고쳐진다.
function ledger({w,h}){
 const random=seeded(20261),columns=w>520?3:2,chars=3+columns*13,size=Math.min(w/chars/EM,h/13),gap=size*1.36,rows=Math.min(18,Math.floor((h-size*4.4)/gap))
 const out=[],fixes=[],top=size*.7,left=(w-chars*size*EM)/2
 const totals=Array(columns).fill(0)
 for(let r=0;r<rows;r++){
  const y=top+r*gap,delay=r/rows*.5
  write(out,String(101+r*7),left+3*size*EM,y,size,INK,delay)
  for(let c=0;c<columns;c++){
   const n=Math.round(random()**2*4e5+900)*(random()<.5?100:1000);totals[c]+=n
   write(out,comma(n),left+(3+(c+1)*13)*size*EM,y,size,INK,delay)
   if(random()<.17){const last=out[out.length-1-(random()*5|0)];if(last[3]<10){fixes.push({at:out.indexOf(last),good:last[3],y});last[3]=(last[3]+3)%10;last[4]=RED}}
  }
 }
 const end=top+rows*gap
 write(out,'='.repeat(chars),left+chars*size*EM,end,size,INK,.55)
 totals.forEach((sum,c)=>write(out,comma(sum),left+(3+(c+1)*13)*size*EM,end+gap*1.05,size*1.02,INK,.65))
 return {points:out,fixes,scan:{from:top-gap*.6,to:end+gap*1.6,height:gap}}
}

// 2. 저울: 낼 세금과 덜어 낼 공제를 올려 두면 흔들리다 수평을 찾는다.
function scale({w,h}){
 const out=[],random=seeded(77),u=Math.min(w/1.2,h*1.18),size=Math.max(14,u*.031),cx=w/2,top=(h-u*.8)/2+u*.06,arm=u*.4,drop=u*.36
 const put=(x,y,color=INK,part=0,s=size,delay=random()*.4)=>out.push([x,y,s,random()*10|0,color,delay,part])
 for(let x=-arm;x<=arm;x+=size*.62)for(let k=0;k<2;k++)put(cx+x,top+k*size*.85,INK,1)
 for(let y=0;y<u*.68;y+=size*.88)for(let k=-1;k<=1;k++)put(cx+k*size*.62,top+size+y)
 for(let k=0;k<4;k++){const half=u*(.1+k*.035);for(let x=-half;x<=half;x+=size*.62)put(cx+x,top+size+u*.68+k*size*.85)}
 for(let a=0;a<6.28;a+=.62)put(cx+Math.cos(a)*size*1.3,top-size*1.1+Math.sin(a)*size*1.3)
 for(const side of [-1,1]){
  const part=side<0?2:3,x0=cx+side*arm,pan=u*.19
  for(const s of [-1,1])for(let k=.06;k<1;k+=.062)out.push([x0+s*pan*k,top+drop*k,size*.9,code('.'),INK,random()*.4,part])
  for(let x=-pan;x<=pan;x+=size*.6)for(let k=0;k<3;k++){const bend=Math.sqrt(Math.max(0,1-(x/pan)**2))*size*2.6;if(k*size*.8<=bend+1)put(x0+x,top+drop+k*size*.8,INK,part)}
  const high=Math.min(8,Math.floor(drop*.56/size/.86));for(let k=0;k<high;k++){const half=pan*.86*(1-(k/(high+.4))**1.5);for(let x=-half;x<=half;x+=size*.62)put(x0+x+random()*2,top+drop-size*(k+1)*.86,side<0?RED:WHITE,part,size,.45+k*.05+random()*.1)}
 }
 return {points:out,balance:{cx,top,arm}}
}

// 3. 성장: 해마다 높아지는 막대와 그 위를 지나는 곡선.
function growth({w,h}){
 const out=[],random=seeded(9),bars=w>520?8:6,slot=w/bars,wide=4,size=slot*.78/wide/EM,line=size*.98,base=h-size*.6
 const height=i=>h*(.12+.6*(i/(bars-1))**1.9)
 for(let i=0;i<bars;i++){
  const rows=Math.max(1,Math.round(height(i)/line))
  for(let r=0;r<rows;r++)for(let c=0;c<wide;c++)out.push([slot*(i+.5)+(c-(wide-1)/2)*size*EM,base-r*line,size,random()*10|0,i===bars-1?WHITE:INK,i/bars*.5+r/rows*.35,0])
 }
 for(let k=0;k<=1;k+=1/64){const i=k*(bars-1);out.push([slot*(i+.5),base-height(i)-line*1.35,size*1.5,code('.'),RED,.5+k*.4,0])}
 write(out,'+38%',Math.min(w,slot*(bars-.5)+size*2.6),base-height(bars-1)-line*2.9,size*2,INK,1)
 return {points:out}
}

// 4. 열두 달: 올해 달력. 일정 게시판에 적힌 날짜에 표시한다.
function months({w,h},due){
 const out=[],marks=[],year=new Date().getFullYear(),now=new Date().getMonth(),columns=Math.min(4,Math.max(2,w/158|0)),rows=Math.min(3,Math.max(1,h/170|0)),shown=columns*rows
 const cellW=w/columns,cellH=h/rows,step=Math.min(cellW*.93/7,cellH/8.2),size=step*.68
 for(let k=0;k<shown;k++){
  const m=shown===12?k:(now+k)%12,y=year+(shown<12&&now+k>11?1:0),x0=(k%columns)*cellW+(cellW-step*7)/2,y0=(k/columns|0)*cellH+size
  const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),delay=k/shown*.7
  const title=String(m+1);write(out,title,x0+title.length*size*1.9*EM+size*.1,y0+size*.3,size*1.9,INK,delay)
  for(let d=1;d<=days;d++){
   const at=first+d-1,x=x0+(at%7+.5)*step,yy=y0+step*(1.75+(at/7|0)),text=String(d),hit=due[m]===d
   write(out,text,x+text.length*size*EM/2,yy,hit?size*1.15:size,hit?WHITE:INK,delay+d/days*.2)
   if(hit)marks.push([x,yy,step*.98])
  }
 }
 return {points:out,marks}
}
export const makeShapes=(box,due)=>[ledger(box),scale(box),growth(box),months(box,due)]
